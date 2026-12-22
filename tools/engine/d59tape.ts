// A bot's thumbs on 5-9 as a tape for the built page (DIRECT-59; the lead's tools/testlink/botTape.ts, with the level's own way handed to the bot, for no tracer
// can follow a way a chair or a light makes). The tape is then played back with no bot at all, and written only if the thumbs alone reach the shrine.
//   npx tsx tools/engine/d59tape.ts <normal|easy> <bot> <seed> <dir>/tape-5-9-<setting>-0.json
//   node tools/testlink/tapeplay.mjs 5-9 <setting> 0 <up|side> <built dist> <dir>/<out>      (the tape beside the out folder)
import '../../src/game/headlessDom.ts';
import fs from 'node:fs';
import { RealPlay, type Pad } from '../../src/game/realPlay.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { build59 } from '../../src/game/direct/level59.ts';
import { route59 } from '../../src/game/direct/level59Harness.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import { packPad, unpackPad } from '../testlink/tapeTrack.ts';
const { CAST_BOTS } = await import('../inspect/castBots.ts');
const { firstTimer } = await import('../inspect/firsttimer.ts');

const [setting, bot, seedArg, out] = process.argv.slice(2) as [Setting, string, string, string];
const seed = Number(seedArg), r1 = (v: number) => Math.round(v * 10) / 10;
/** he waits this long first (frames), so the page is ready when the tape begins; the tape has the last half second of it (the lead's numbers) */
const WAIT = 135, FROM = 120;
interface Run { sim: RealPlay; pads: Pad[]; track: Array<{ f: number; x: number; y: number }>; t0: number }
const runs: Run[] = [], play = RealPlay.prototype.frame;
RealPlay.prototype.frame = function (this: RealPlay, pad: Pad = {}) {
  let r = runs[runs.length - 1];
  const keep = (p: Pad) => { if (r.pads.length % 30 === 0) r.track.push({ f: r.pads.length, x: r1(this.p.x), y: r1(this.p.y) }); r.pads.push({ ...p }); };
  if (r?.sim !== this) {
    runs.push((r = { sim: this, pads: [], track: [], t0: 0 }));
    for (let i = 0; i < WAIT; i++) {
      if (i === FROM) r.t0 = this.t;
      if (i >= FROM) keep({});
      play.call(this, {});
    }
  }
  keep(pad);
  return play.call(this, pad);
};
setDifficulty(setting);
const c = firstTimer('5-9', seed, CAST_BOTS[bot][setting]!, { route: route59(build59(setting).way), cap: 900, dotSetting: true, knows: ['double', 'jump', 'glide'], realInput: true });
RealPlay.prototype.frame = play;
const R = runs.sort((a, b) => b.pads.length - a.pads.length)[0], at = R.sim.p;
console.log(bot, setting, `seed ${seed}:`, c.end, `${c.time.toFixed(1)} s, lifts ${c.rescues}, frames ${R.pads.length}`);
if (c.end !== 'shrine' || c.rescues) throw new Error('no tape: the bot was lifted or did not reach the shrine');
R.track.push({ f: R.pads.length, x: r1(at.x), y: r1(at.y) });

// THE THUMBS ALONE
setDifficulty(setting);
const sim = new RealPlay('5-9', seed);
sim.useRealInput();
for (let i = 0; i < FROM; i++) sim.frame({});
let worst = 0;
R.pads.map(packPad).forEach((p, f) => {
  const q = f % 30 === 0 ? R.track.find((k) => k.f === f) : undefined;
  if (q) worst = Math.max(worst, Math.hypot(sim.p.x - q.x, sim.p.y - q.y));
  sim.frame(unpackPad(p));
});
const there = Math.hypot(sim.p.x - at.x, sim.p.y - at.y);
console.log(`the thumbs alone: off the track ${worst.toFixed(1)} px at worst, ${there.toFixed(1)} px from the bot's place at the end (${Math.round(sim.p.x)}, the shrine at ${build59(setting).layout.exit.x})`);
if (worst > 8 || there > 8) throw new Error('no tape: the thumbs alone go another way');
fs.writeFileSync(out, JSON.stringify({ stage: '5-9', setting, layout: 0, seed, startT: R.t0, frames: R.pads.length, reached: true, seconds: r1(R.pads.length / 30), tape: R.pads.map(packPad), track: R.track }));
