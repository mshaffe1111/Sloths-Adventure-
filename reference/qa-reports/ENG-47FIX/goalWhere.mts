/**
 * ENG-47FIX job 2: where the goal lesson ("Reach the shrine to finish the stage.") shows on every stage. A fresh save per stage, the kid
 * first-timer (tools/inspect/firsttimer.ts FirstTimerRun: the engine's own lessons and camera, a phone sideways or upright), seed 1;
 * prints when and where the engine asks the goal lesson, when he reaches the shrine, and the gap. Up >= 1.5 s (GUIDE.minShowMs) before
 * the reach = WHOLE; under it = BLINK; not asked = NONE.
 *   npx tsx <root>/reference/qa-reports/ENG-47FIX/goalWhere.mts <root> [normal|easy] [ids,comma] [portrait]
 */
const root = process.argv[2];
await import(root + '/src/game/headlessDom.ts');
const { setDifficulty } = await import(root + '/src/game/difficulty.ts');
const { generateAllLevels } = await import(root + '/src/game/worldsData.ts');
const ft = await import(root + '/tools/inspect/firsttimer.ts');
const setting = (process.argv[3] ?? 'normal') as 'normal' | 'easy';
const portrait = process.argv[5] === 'portrait';
setDifficulty(setting);
const ids: string[] = process.argv[4] && process.argv[4] !== 'all' ? process.argv[4].split(',') : generateAllLevels().filter((l: any) => !l.secret).map((l: any) => l.id);
let whole = 0, blink = 0, none = 0, notReached = 0;
for (const id of ids) {
  try { localStorage.clear(); } catch { /* none */ }
  let row = '';
  try {
    const r = new ft.FirstTimerRun(id, 1, { ...ft.FT_KID, setting }, { portrait });
    const e = r.e as any;
    let ask: { t: number; x: number; d: number } | null = null, reach: { t: number; x: number } | null = null;
    const was = e.callbacks.onLesson;
    e.callbacks.onLesson = (lid: string, x?: number) => {
      if (lid === 'shrine' && !ask) ask = { t: +e.gameTime.toFixed(2), x: Math.round(e.player.x), d: Math.round(Math.hypot(e.currentStage.exitTotemX - e.player.x, (e.currentStage.exitTotemY ?? e.player.y) - e.player.y)) };
      return was(lid, x);
    };
    r.opts.onFrame = () => { if (!reach && e.exitTotemReached) reach = { t: +e.gameTime.toFixed(2), x: Math.round(e.player.x) }; };
    (r.opts as any).cap = 420;
    r.play();
    const a = ask as any, re = reach as any;
    if (!re) notReached++;
    const gap = a && re ? +(re.t - a.t).toFixed(1) : null;
    const verdict = !a ? 'NONE' : gap === null ? 'ASKED (no reach)' : gap >= 1.5 ? 'WHOLE' : 'BLINK';
    if (verdict === 'WHOLE') whole++; else if (verdict === 'BLINK') blink++; else if (verdict === 'NONE') none++;
    row = `${id}\t${verdict}\tasked ${a ? `${a.t}s x${a.x} ${a.d}px from the door` : '-'}\treach ${re ? `${re.t}s x${re.x}` : 'NOT REACHED'}\tgap ${gap ?? '-'} s`;
  } catch (err) { row = `${id}\tERR ${String(err).slice(0, 100)}`; }
  console.log(row);
}
console.log(`COUNTS ${setting} ${portrait ? 'upright' : 'sideways'}: WHOLE ${whole}, BLINK ${blink}, NONE ${none}, not reached ${notReached}, of ${ids.length}`);
