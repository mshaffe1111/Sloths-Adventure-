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
const [stage, bot, setting, seedA] = process.argv.slice(2);
const who = (CAST_BOTS as any)[bot][setting];
let best = Infinity, lastT = -5, top = Infinity, topT = 0, lastY = 0;
const r = firstTimer(stage, Number(seedA), who, {
  cap: 1200, dotSetting: true,
  onFrame: (sim: any, run: any) => {
    const p = sim.p;
    if (Math.abs(p.y - lastY) > 400) console.log(`  jump in place t ${run.t.toFixed(1)} y ${Math.round(lastY)} -> ${Math.round(p.y)} x ${Math.round(p.x)}`);
    lastY = p.y;
    if (p.y < best) best = p.y;
    if (p.grounded || p.climbing) { if (p.y - top > 300) console.log(`  FALL t ${topT.toFixed(1)}-${run.t.toFixed(1)} from (${Math.round(p.x)}, ${Math.round(top)}) to y ${Math.round(p.y)}: ${Math.round(p.y - top)} px`); top = p.y; topT = run.t; }
    else if (p.y < top) { top = p.y; topT = run.t; }
    if (run.t - lastT >= 5) { lastT = run.t; console.log(`t ${run.t.toFixed(0)} x ${Math.round(p.x)} y ${Math.round(p.y)} best ${Math.round(best)} rescues ${run.rescues ?? ''}`); }
  },
});
console.log(`END ${stage} ${bot} ${setting} s${seedA}: end ${r.end} time ${Math.round(r.time)} rescues ${r.rescues} best ${Math.round(best)}`);
