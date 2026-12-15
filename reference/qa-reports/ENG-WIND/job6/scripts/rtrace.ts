// ENG-WIND j2 day: one castBots run (castRun's own call), the frames before every rescue (a ring of the last 4 s): pad, jumpHeld, leaf, place
//   npx tsx rtrace.ts <stage> <bot> <setting> <seed> [ring seconds]
import './src/game/headlessDom.ts';
import { firstTimer, FirstTimerRun } from './tools/inspect/firsttimer.ts';
import { CAST_BOTS } from './tools/inspect/castBots.ts';
import { RealPlay } from './src/game/realPlay.ts';
const [stage, bot, setting, seedA, ringA] = process.argv.slice(2);
const seed = Number(seedA), RING = Math.round(Number(ringA ?? 4) * 30);
let pad: any = {};
const F = RealPlay.prototype.frame;
RealPlay.prototype.frame = function (p: any = {}) { pad = p; return F.call(this, p); };
const ring: string[] = [];
let cur: any = null;
const R = (FirstTimerRun.prototype as any).rescue;
(FirstTimerRun.prototype as any).rescue = function (...a: any[]) {
  const p = this.sim.p;
  console.log(`=== RESCUE at t ${this.t.toFixed(2)} x ${Math.round(p.x)} y ${Math.round(p.y)} stuck ${JSON.stringify(this.stuck?.[this.stuck.length - 1] ?? null)}`);
  for (const l of ring) console.log(l);
  ring.length = 0;
  return R.apply(this, a);
};
const who = (CAST_BOTS as any)[bot][setting];
const r = firstTimer(stage, seed, who, {
  cap: 1200, dotSetting: true,
  onFrame: (sim: any, run: any) => {
    const p = sim.p, e = sim.e;
    ring.push(`t ${run.t.toFixed(2)} x ${Math.round(p.x)} y ${Math.round(p.y)} g${+p.grounded} vx ${Math.round(p.vx)} vy ${Math.round(p.vy)} jl ${p.jumpsLeft} on ${e.standingOnId ?? '-'} | pad ${JSON.stringify(pad)} | held ${+!!e.input.state.jumpHeld} leaf ${+!!e.glide?.on} fallT ${(e.glide?.fallT ?? 0).toFixed(2)} learned ${+run.learned.has('glide')}`);
    if (ring.length > RING) ring.shift();
  },
});
console.log(`END ${stage} ${bot} ${setting} s${seed}: end ${r.end} time ${Math.round(r.time)} rescues ${r.rescues} lives ${r.harms.filter((h: any) => h.kind === 'life').length}`);
