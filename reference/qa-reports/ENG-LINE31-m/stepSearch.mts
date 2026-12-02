// ENG-LINE31-m: the wheelStepOff re-pin search, BY SHAPE (the test's own properties, its own watcher), over 2-6's listed seeds, adult Easy.
// HIT: ON refuses a way +1 step-off, ends at the shrine, no rescue, no life lost; OFF (the plant) rescues, one after a way +1 bucket.
// npx tsx reference/qa-reports/ENG-LINE31-m/stepSearch.mts <from> <to>
import '../../../src/game/headlessDom.ts';
import { castRun } from '../../../tools/inspect/castBots.ts';
import { FirstTimerRun, SKILLS } from '../../../tools/inspect/firsttimer.ts';
import { loadSeedList } from '../../../src/game/gen2/seedList.ts';
await loadSeedList('2-6');
type R = { sim: { platforms: Array<{ id: number; wheel?: { w: { way: number } } }>; standingOn: number | null } };
const P = FirstTimerRun.prototype as unknown as Record<'pad' | 'rescue' | 'stepOffLands', (this: R, ...a: unknown[]) => unknown>;
const run = (seed: number, on: boolean) => {
  const was = SKILLS.stepOff, pad = P.pad, rescue = P.rescue, lands = P.stepOffLands;
  const refusals: number[] = [], rescues: Array<number | null> = [];
  let lastWay: number | null = null;
  P.pad = function (...a) { const q = this.sim.platforms.find((x) => x.id === this.sim.standingOn); if (q?.wheel) lastWay = q.wheel.w.way; return pad.apply(this, a); };
  P.rescue = function (...a) { const ok = rescue.apply(this, a); if (ok) rescues.push(lastWay); return ok; };
  P.stepOffLands = function (...a) { const ok = lands.apply(this, a); if (!ok) refusals.push((a[0] as { way: number }).way); return ok; };
  SKILLS.stepOff = on;
  try { return { ...castRun('adult', 'easy', '2-6', seed), refusals, after: rescues }; } finally { SKILLS.stepOff = was; P.pad = pad; P.rescue = rescue; P.stepOffLands = lands; }
};
const [a, b] = process.argv.slice(2).map(Number);
for (let seed = a; seed <= b; seed++) {
  const on = run(seed, true), off = run(seed, false);
  const hit = on.refusals.includes(1) && on.end === 'shrine' && on.rescues === 0 && on.lives === 0 && off.rescues >= 1 && off.after.includes(1);
  console.log(`${hit ? 'HIT ' : '    '}seed ${seed} | ON ${on.end} ${on.time} s r${on.rescues} l${on.lives} refusals ${on.refusals.length} (+1: ${on.refusals.filter((w) => w === 1).length}) || OFF ${off.end} ${off.time} s r${off.rescues} l${off.lives} after ways ${off.after.map((w) => w ?? 'none').join(',') || '-'}`);
}
