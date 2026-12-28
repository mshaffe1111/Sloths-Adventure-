/** WORLD 2'S LOGS: WHAT IT COSTS to stand on a log and only press toward the bank, never jumping (ENG-BOTS2, 12-27; a measurement, nothing changed). The game's own loseLife.
 *  After his body is in the bank he presses on for 6 s: up on the bank, a splash with a heart, a life, set back free, or still inside; and after how long.
 *  `jump`: the same, but as he touches the bank he flicks once, as a player does.      npx tsx tools/inspect/logcost.ts [--jump] */
import '../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { RealPlay } from '../../src/game/realPlay.ts';
const flick = process.argv.includes('--jump'), at = new Map<string, { n: number; how: Record<string, number>; secs: number[] }>(), sum: Record<string, Record<string, number>> = {};
for (const id of generateAllLevels().map((c) => c.id).filter((i) => i.startsWith('2-'))) for (const s of ['normal', 'easy'] as const) {
  setDifficulty(s); const logs = new RealPlay(id, 1).platforms.filter((q) => q.type === 'drift' && q.drift).map((q) => q.id); if (!logs.length) continue;
  for (const L of logs) { let r = new RealPlay(id, 1), fresh = true; for (const right of [true, false]) for (let k = 0; k < 16; k++) {
    if (!fresh) r = new RealPlay(id, 1); fresh = false; const e = r.e as { loseLife?: unknown; lives: number }; delete e.loseLife; r.safe = false; r.t = k * 0.7; r.frame({}); const p = r.p, q = r.platforms.find((o) => o.id === L)!, D = q.drift!; r.stand(Math.max(D.x0 + 4, Math.min(D.x1 - 4, q.x + q.width / 2)), q.y); r.frame({}); if (r.standingOn !== L) continue; const hp = p.hp, lives = e.lives; let bank: { id: number; x: number } | null = null, t0 = 0, how = 'still inside after 6 s', secs = 6, flicked = false;
    for (let i = 0; i < 90 + 180; i++) { const px = p.x, press = flick && !flicked && !!bank; if (press) flicked = true; r.frame({ ...(right ? { right: true } : { left: true }), ...(press ? { press: true } : {}), jump: flicked }); const b = r.inRock(p.x, p.y);
      const lost = e.lives < lives ? 'a life' : p.hp < hp ? 'a heart' : Math.abs(p.x - px) > 90 ? 'set back, free' : '';
      if (!bank) { if (lost) { how = `(never in it) ${lost}`; break; } if (b && b.id !== L && (right ? p.x - b.x : b.x + b.width - p.x) > -12) { bank = { id: b.id, x: Math.round(right ? b.x : b.x + b.width) }; t0 = i; } else if (p.grounded && r.standingOn !== L && r.platforms.find((o) => o.id === r.standingOn)?.type !== 'drift') { how = '(never in it) up on the bank'; break; } else if (i >= 90) { how = '(never in it) waits on the log'; break; } continue; }
      if (lost) { how = lost; secs = (i - t0) / 30; break; } if (!b && p.grounded && r.platforms.find((o) => o.id === r.standingOn)?.type !== 'drift') { how = 'up on the bank'; secs = (i - t0) / 30; break; } if (i - t0 >= 180) break; }
    (sum[s] ??= {})[how] = (sum[s][how] ?? 0) + 1; if (bank) { const w = `${id} ${s} x ${bank.x}`, o = at.get(w) ?? { n: 0, how: {}, secs: [] }; o.n++; o.how[how] = (o.how[how] ?? 0) + 1; o.secs.push(secs); at.set(w, o); } } }
}
console.log(flick ? 'he flicks once as he touches the bank' : 'he only presses', JSON.stringify(sum, null, 1)); for (const [w, o] of [...at].sort((a, b) => b[1].n - a[1].n).slice(0, 10)) { o.secs.sort((a, b) => a - b); console.log(`${w}: ${o.n} times in; ${Object.entries(o.how).map(([h, n]) => `${h} ${n}`).join(', ')}; after ${o.secs[o.secs.length >> 1].toFixed(1)} s (most ${o.secs.at(-1)!.toFixed(1)})`); }
