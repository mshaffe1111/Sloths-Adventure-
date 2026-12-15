// ENG-WIND job 6: one castBots run (castRun's own call); in T0..T1, every 3rd frame: place, pad, each nearby nest's phase, the bot's
// own waits (puzzleWait, stillSpot, the 'still' word), and every rescue
//   T0=.. T1=.. npx tsx ntrace.ts <stage> <bot> <setting> <seed>
import './src/game/headlessDom.ts';
import { firstTimer, FirstTimerRun } from './tools/inspect/firsttimer.ts';
import { CAST_BOTS } from './tools/inspect/castBots.ts';
import { RealPlay } from './src/game/realPlay.ts';
import { nestAt, nearNest } from './src/game/eaglet.ts';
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
const [stage, bot, setting, seedA] = process.argv.slice(2);
const T0 = Number(process.env.T0 ?? 0), T1 = Number(process.env.T1 ?? 1e9);
let pad: any = {}, k = 0;
const F = RealPlay.prototype.frame;
RealPlay.prototype.frame = function (p: any = {}) { pad = p; return F.call(this, p); };
const R = (FirstTimerRun.prototype as any).rescue;
(FirstTimerRun.prototype as any).rescue = function (...a: any[]) { const p = this.sim.p; console.log(`=== RESCUE at t ${this.t.toFixed(2)} x ${Math.round(p.x)} y ${Math.round(p.y)} stuck ${JSON.stringify(this.stuck?.[this.stuck.length - 1] ?? null)}`); return R.apply(this, a); };
const r = firstTimer(stage, Number(seedA), (CAST_BOTS as any)[bot][setting], {
  cap: Math.min(1200, T1 + 1), dotSetting: true,
  onFrame: (sim: any, run: any) => {
    const p = sim.p, e = sim.e;
    if (run.t < T0 || run.t > T1 || k++ % 3) return;
    const w4 = e.proto?.w4;
    const ns = (w4?.nests ?? []).map((n: any, i: number) => Math.abs(n.y - p.y) < 300 ? `n${i}@${n.x}:${nestAt(n, e.gameTime ?? run.t).phase}${nearNest(n, p.x, p.y) ? '*' : ''}` : '').filter(Boolean).join(' ');
    const ms = (w4?.patience ?? []).map((s: any, i: number) => Math.abs(s.y - p.y) < 400 ? `m${i}@${s.x0}-${s.x1}/${s.y}` : '').filter(Boolean).join(' ');
    console.log(`t ${run.t.toFixed(2)} x ${Math.round(p.x)} y ${Math.round(p.y)} g${+p.grounded} c${+!!p.climbing} vx ${Math.round(p.vx)} vy ${Math.round(p.vy)} on ${e.standingOnId ?? '-'} | pad ${JSON.stringify(pad)} | ${ns} ${ms} | still ${+run.learned.has('still')} sw ${run.stillSpot ? 1 : 0} pw ${run.puzzleWait ? 1 : 0} said ${JSON.stringify((run.said ?? []).slice(-1)[0] ?? '').slice(0, 80)}`);
  },
});
console.log(`END ${stage} ${bot} ${setting} s${seedA}: end ${r.end} time ${Math.round(r.time)} rescues ${r.rescues}`);
