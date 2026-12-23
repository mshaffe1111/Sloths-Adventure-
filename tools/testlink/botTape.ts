/**
 * The lead's play tool (12-22): one of our test players plays a stage headless through the game's real touch input, and its thumbs are
 * written as a tape for tapeplay.mjs, which plays the same thumbs on the BUILT page with a still every 3 s. For hand-made (direct)
 * levels, which have no proven plan for tapeTrack.ts. Run inside the branch's own worktree, after tools/testlink/build.py:
 *   npx tsx tools/testlink/botTape.ts 5-4 normal adult 1 <dir>/tape-5-4-normal-0.json
 *   node tools/testlink/tapeplay.mjs 5-4 normal 0 up tools/testlink/dist <dir>/up      (the tape must lie beside the out folder)
 * The player waits 4.5 s at the start, so the page is ready when the tape begins. Lessons are off on the page (tapeplay's own setting).
 */
import '../../src/game/headlessDom.ts';
import fs from 'node:fs';
import { RealPlay } from '../../src/game/realPlay.ts';
import { castRun } from '../inspect/castBots.ts';
import { packPad } from './tapeTrack.ts';
const [stage, setting, bot, seed, out] = process.argv.slice(2);
const F = RealPlay.prototype.frame; let who: any = null; let pads: any[] = [], track: any[] = [], t0 = 0, n = 0; const runs: any[] = [];
const r1 = (v: number) => Math.round(v * 10) / 10;
(RealPlay.prototype as any).frame = function (p: any, ...a: any[]) {
  if (who !== this) { if (who) runs.push({ pads, track, t0 }); who = this; pads = []; track = []; n = 0; for (let i = 0; i < 135; i++) { if (i === 120) { t0 = this.t; } if (i >= 120) { if (n % 30 === 0) track.push({ f: n, x: r1(this.p.x), y: r1(this.p.y) }); pads.push({}); n++; } F.call(this, {}, ...a); } }
  if (n % 30 === 0) track.push({ f: n, x: r1(this.p.x), y: r1(this.p.y) });
  pads.push({ ...(p ?? {}) }); n++;
  return F.call(this, p, ...a);
};
const r: any = castRun(bot, setting as any, stage, Number(seed), 'touch', false);
runs.push({ pads, track, t0 });
runs.sort((a, b) => b.pads.length - a.pads.length);
const R = runs[0]; const p = who.p;
console.log(bot, setting, 'pass', r.pass, 'time', r.time, 'frames', R.pads.length, 't0', R.t0, 'runs', runs.map((q) => q.pads.length), 'start', JSON.stringify(R.track[0]), Object.keys(r).join(','));
R.track.push({ f: R.pads.length, x: r1(p.x), y: r1(p.y) });
fs.writeFileSync(out, JSON.stringify({ stage, setting, layout: 0, seed: Number(seed), startT: R.t0, frames: R.pads.length, reached: r.pass, seconds: r1(R.pads.length / 30), tape: R.pads.map(packPad), track: R.track }));
