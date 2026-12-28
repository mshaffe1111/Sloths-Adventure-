// samePlay.mts <out> <ids> [runs] [secs]: plays levels in the real engine with thumbs drawn from a seed, and writes every step's place and state as one hash a second. The same thumbs on two trees: any difference names the level, the run and the second.
import './src/game/headlessDom.ts'; import fs from 'node:fs'; import { createHash } from 'node:crypto';
import { RealPlay } from './src/game/realPlay.ts'; import { setDifficulty } from './src/game/difficulty.ts';
const [out, ids, runs = '6', secs = '70'] = process.argv.slice(2), rows: Record<string, string[]> = {};
const rnd = (s: number) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
for (const id of ids.split(',')) for (const set of ['normal', 'easy'] as const) for (let k = 1; k <= +runs; k++) {
  setDifficulty(set); let r: RealPlay; try { r = new RealPlay(id, 1); } catch (e) { rows[`${id} ${set} ${k}`] = ['cannot ' + String(e).slice(0, 80)]; continue; } const q = rnd(k * 7919 + id.length), P = r.p as unknown as Record<string, unknown>, all: string[] = []; let pad: Record<string, boolean> = {}, left = 0, buf = '', high = 0;
  // (starts all over the level: on the claw's roots themselves, else on floors)
  const roots = ((r.stage as unknown as { clawRoots?: Array<{ x0: number; x1: number; y: number }> }).clawRoots ?? []); if (roots.length) { const t = roots[Math.floor(q() * roots.length)]; r.stand((t.x0 + t.x1) / 2, t.y); }
  for (let i = 0; i < +secs * 30; i++) {
    if (left-- <= 0) { left = 3 + Math.floor(q() * 26); const u = q(); pad = { right: u < 0.62, left: u > 0.8, down: q() < 0.25, up: q() < 0.12 }; high = q() < 0.5 ? 10 : 0; if (high) pad.press = true; if (q() < 0.2) pad.punch = true; }
    r.frame({ ...pad, jump: high > 0 }); high--; pad.press = pad.punch = false;
    buf += `${(P.x as number).toFixed(3)},${(P.y as number).toFixed(3)},${(P.vx as number).toFixed(2)},${(P.vy as number).toFixed(2)},${P.grounded ? 1 : 0}${P.climbing ? 1 : 0}${P.hanging ? 1 : 0}${P.clawTurn !== undefined ? 2 : 0},${P.hp};`;
    if (i % 30 === 29) { all.push(createHash('sha1').update(buf).digest('hex').slice(0, 10)); buf = ''; }
    if (roots.length && i % 300 === 299) { const t = roots[Math.floor(q() * roots.length)]; r.stand((t.x0 + t.x1) / 2, t.y); }
  }
  rows[`${id} ${set} ${k}`] = all;
}
fs.writeFileSync(out, JSON.stringify(rows)); console.log(Object.keys(rows).length, 'runs');
