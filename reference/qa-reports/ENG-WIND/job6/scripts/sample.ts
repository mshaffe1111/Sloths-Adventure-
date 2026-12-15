// ENG-WIND job 6: one castBots run (castRun's own call); every 5 s his place and best height; every fall of 300+ px (from, to, time)
//   npx tsx ytrace.ts <stage> <bot> <setting> <seed>
import './src/game/headlessDom.ts';
import { firstTimer } from './tools/inspect/firsttimer.ts';
import { CAST_BOTS } from './tools/inspect/castBots.ts';
import { FirstTimerRun } from './tools/inspect/firsttimer.ts';
// PATCH=1: the proposed fix, tried by hand: nearPuzzle reads a room or a still spot at his own height, not by x alone
if (process.env.PATCH === '1') (FirstTimerRun.prototype as any).nearPuzzle = function (x: number, within: number): string | null {
  const e = this.e, y = this.sim.p.y;
  for (const room of e.kit?.rooms ?? []) if (x > room.box.x0 - within && x < room.box.x1 + within && y > room.box.y0 - 40 && y < room.box.y1 + 40) return `the puzzle "${room.spec.id.replace(/-\d+$/, '')}"`;
  const w4 = e.proto?.w4;
  for (const k of w4?.knots ?? []) if (x > k.x0 - within && x < k.x1 + within) return "Dot's knot";
  for (const s of w4?.patience ?? []) if (x > s.x0 - within && x < s.x1 + within && Math.abs(s.y - y) < 60) return `a still spot (${s.kind})`;
  for (const q of this.sim.platforms as any[]) if ((q.push || q.pushSaved) && x > q.x - within && x < q.x + q.width + within) return 'a thing to push';
  for (const m of w4?.monkeys ?? []) if (m.job === 'trade' && Math.abs(m.x - x) < within) return "the capuchin's trade";
  return null;
};

// PATCH2=1: a still spot's 'still' stays used up: after he has stood at one, only a line put up after that re-teaches it (takeIn re-reads
// the last 4 lines every frame, so the delete at the spot was undone the next frame)
if (process.env.PATCH2 === '1') {
  const TI = (FirstTimerRun.prototype as any).takeIn;
  const STILL = /\b(stand still|stay still|keep still|wait (here|for|under|on)|stand (on|under|here))\b/;
  (FirstTimerRun.prototype as any).takeIn = function () {
    if (this.stillSpot && this._spot !== this.stillSpot) { this._spot = this.stillSpot; this._usedAt = this.t; }
    TI.call(this);
    if (this._usedAt !== undefined) {
      const fresh = [...this.dot.up(), ...this.dot.shown.slice(-4)].some((s: any) => s.t0 > this._usedAt && (s.move === 'still' || STILL.test(s.text.toLowerCase())));
      if (!fresh) this.learned.delete('still');
    }
  };
}
const [stage, seedsA] = process.argv.slice(2);
const [s0, s1] = seedsA.split('-').map(Number);
for (const [bot, sets] of Object.entries(CAST_BOTS as any)) for (const [setting, who] of Object.entries(sets as any)) for (let s = s0; s <= s1; s++) {
  const r: any = firstTimer(stage, s, who as any, { cap: 1200, dotSetting: true });
  console.log(`${bot} ${setting} s${s}: end ${r.end} time ${Math.round(r.time)} rescues ${r.rescues} lives ${r.harms.filter((h: any) => h.kind === 'life').length} patch ${process.env.PATCH ?? 0}${process.env.PATCH2 ?? 0}`);
}
console.log('DONE');
