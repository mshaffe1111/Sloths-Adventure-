/**
 * ENG-47FIX job 1: where (and whether) a lesson is asked on a stage, in play: a fresh save, the kid first-timer (the engine's own
 * lessons and camera), seed 1. Prints each ask of the lesson with his x, y and game time, and the trunk he stands at the top of.
 *   npx tsx <root>/reference/qa-reports/ENG-47FIX/lessonWhere.mts <root> <lesson> [normal|easy] <ids,comma> [portrait]
 */
const root = process.argv[2];
await import(root + '/src/game/headlessDom.ts');
const { setDifficulty } = await import(root + '/src/game/difficulty.ts');
const ft = await import(root + '/tools/inspect/firsttimer.ts');
const [lesson, setting = 'normal', idsArg = '', shape = ''] = process.argv.slice(3);
setDifficulty(setting as 'normal' | 'easy');
for (const id of idsArg.split(',')) {
  try { localStorage.clear(); } catch { /* none */ }
  const r = new ft.FirstTimerRun(id, 1, { ...ft.FT_KID, setting }, { portrait: shape === 'portrait' });
  const e = r.e as any;
  const asks: string[] = [];
  const was = e.callbacks.onLesson;
  e.callbacks.onLesson = (lid: string, x?: number) => {
    if (lid === lesson) asks.push(`${e.gameTime.toFixed(1)}s x${Math.round(e.player.x)} y${Math.round(e.player.y)} (its thing x${x === undefined ? '-' : Math.round(x)})`);
    return was(lid, x);
  };
  let reach = '';
  r.opts.onFrame = () => { if (!reach && e.exitTotemReached) reach = `${e.gameTime.toFixed(1)}s`; };
  (r.opts as any).cap = 420;
  r.play();
  console.log(`${id} ${setting} ${shape || 'sideways'}: ${lesson} asked ${asks.length ? asks.join('; ') : 'NEVER'}; shrine ${reach || 'not reached'}`);
}
