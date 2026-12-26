/**
 * The lead's play tool (12-22): one of our test players plays a stage headless through the game's real touch input, and its thumbs are
 * written as a tape for tapeplay.mjs, which plays the same thumbs on the BUILT page with a still every 3 s. For hand-made (direct)
 * levels, which have no proven plan for tapeTrack.ts. Run inside the branch's own worktree, after tools/testlink/build.py:
 *   npx tsx tools/testlink/botTape.ts 5-4 normal adult 1 <dir>/tape-5-4-normal-0.json
 *   node tools/testlink/tapeplay.mjs 5-4 normal 0 up tools/testlink/dist <dir>/up      (the tape must lie beside the out folder)
 * A puzzle room is not solved by our players: they are PUT past it, and the tape carries that (`put`: frame, place), so the page is put there too and
 * says how often. Such a play proves the ways between the rooms, never the rooms.
 * The player waits 4.5 s at the start, so the page is ready when the tape begins. Lessons are off on the page (tapeplay's own setting).
 */
import '../../src/game/headlessDom.ts';
import fs from 'node:fs';
import { RealPlay } from '../../src/game/realPlay.ts';
import { castRun } from '../inspect/castBots.ts';
import { packPad } from './tapeTrack.ts';
const [stage, setting, bot, seed, out] = process.argv.slice(2);
const F = RealPlay.prototype.frame; let who: any = null; let pads: any[] = [], track: any[] = [], put: any[] = [], t0 = 0, n = 0; const runs: any[] = [];
let at: { x: number; y: number } | null = null;
const r1 = (v: number) => Math.round(v * 10) / 10;
(RealPlay.prototype as any).frame = function (p: any, ...a: any[]) {
  if (who !== this) { at = null; if (who) runs.push({ pads, track, put, t0 }); who = this; pads = []; track = []; put = []; n = 0; for (let i = 0; i < 135; i++) { if (i === 120) { t0 = this.t; } if (i >= 120) { if (n % 30 === 0) track.push({ f: n, x: r1(this.p.x), y: r1(this.p.y) }); pads.push({}); n++; } F.call(this, {}, ...a); } }
  // (PUT, not played: past a puzzle room our players do not solve, firsttimer.ts placeAt: no thumb did it, so the tape says it and the page does the same)
  if (at && Math.hypot(this.p.x - at.x, this.p.y - at.y) > 0.01) put.push({ f: n, x: this.p.x, y: this.p.y, from: r1(at.x) });
  if (n % 30 === 0) track.push({ f: n, x: r1(this.p.x), y: r1(this.p.y) });
  pads.push({ ...(p ?? {}) }); n++;
  const r = F.call(this, p, ...a);
  at = { x: this.p.x, y: this.p.y };
  return r;
};
const r: any = castRun(bot, setting as any, stage, Number(seed), 'touch', false);
runs.push({ pads, track, put, t0 });
runs.sort((a, b) => b.pads.length - a.pads.length);
const R = runs[0]; const p = who.p;
console.log(bot, setting, 'pass', r.pass, 'time', r.time, 'frames', R.pads.length, 't0', R.t0, 'runs', runs.map((q) => q.pads.length), 'start', JSON.stringify(R.track[0]), 'put', R.put.length, 'end', r.end, 'goal', JSON.stringify(r.goal), 'rescues', r.rescues);
R.track.push({ f: R.pads.length, x: r1(p.x), y: r1(p.y) });
fs.writeFileSync(out, JSON.stringify({ stage, setting, layout: 0, seed: Number(seed), startT: R.t0, frames: R.pads.length, reached: r.pass, seconds: r1(R.pads.length / 30), put: R.put, tape: R.pads.map(packPad), track: R.track }));
