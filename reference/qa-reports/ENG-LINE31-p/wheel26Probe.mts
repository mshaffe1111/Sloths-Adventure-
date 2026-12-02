// ENG-LINE31-p probe: the hand-built step-off on 2-6's own stage (no toy lays a way +1 wheel: the tower's is always way -1 on 1-30, the
// run lays none on 1-60). Adult Easy as castBots plays it; when a way +1 bucket's step-off window first opens (bot.wheelSeen set), he is
// set at the bucket's TRAILING end (way +1: its left end, +`inset` px). npx tsx .../wheel26Probe.mts <seed> [inset] [nth]
import '../../../src/game/headlessDom.ts';
import { CAST_BOTS } from '../../../tools/inspect/castBots.ts';
import { firstTimer, FirstTimerRun, SKILLS } from '../../../tools/inspect/firsttimer.ts';
type Q = { id: number; x: number; y: number; width: number; wheel?: { w: { way: number; lay?: { streetId?: number } } } };
type R = { sim: { platforms: Q[]; standingOn: number | null } };
const P = FirstTimerRun.prototype as unknown as Record<'pad' | 'rescue' | 'stepOffLands', (this: R, ...a: unknown[]) => unknown>;
const [s, ins = '6', nth = '1', ct = '0'] = process.argv.slice(2);
function play(seed: number, on: boolean, inset: number, n: number, cut: number) {
  const was = SKILLS.stepOff, pad = P.pad, rescue = P.rescue, lands = P.stepOffLands;
  const refusals: number[] = [], after: Array<number | null> = [], log: string[] = [];
  let lastWay: number | null = null, seen = 0, prev = -1;
  P.pad = function (...x) { const q = this.sim.platforms.find((p) => p.id === this.sim.standingOn); if (q?.wheel) lastWay = q.wheel.w.way; return pad.apply(this, x); };
  P.rescue = function (...x) { const ok = rescue.apply(this, x); if (ok) { after.push(lastWay); log.push(`rescue`); } return ok; };
  P.stepOffLands = function (...x) { const ok = lands.apply(this, x); if (!ok) refusals.push((x[0] as { way: number }).way); return ok; };
  SKILLS.stepOff = on;
  try {
    const r = firstTimer('2-6', seed, CAST_BOTS.adult.easy!, { cap: 1200, dotSetting: true, onFrame(sim, b) {
      const bot = b as unknown as { wheelSeen: number }, sm = sim as unknown as R['sim'] & { p: { x: number }; e: { gameTime: number } };
      const q = sm.platforms.find((p) => p.id === sm.standingOn);
      if (q?.wheel && q.wheel.w.way === 1 && bot.wheelSeen >= 0 && prev < 0) {
        seen++;
        if (seen === n) { log.push(`window #${seen} t ${sm.e.gameTime.toFixed(2)} bucket ${q.id} ${q.x.toFixed(0)}-${(q.x + q.width).toFixed(0)} he ${sm.p.x.toFixed(0)} -> ${(q.x + inset).toFixed(0)}`); sm.p.x = q.x + inset; const st = sm.platforms.find((p) => p.id === q.wheel!.w.lay?.streetId); if (st) { st.x += cut; st.width -= cut; log.push(`street ${st.id} now ${st.x.toFixed(0)}-${(st.x + st.width).toFixed(0)} y ${st.y.toFixed(0)}`); } }
      }
      prev = bot.wheelSeen;
    } });
    return { end: r.end, time: r.time, rescues: r.rescues, lives: r.harms.filter((h) => h.kind === 'life').length, refusals, after, log };
  } finally { SKILLS.stepOff = was; P.pad = pad; P.rescue = rescue; P.stepOffLands = lands; }
}
const seed = Number(s);
const on = play(seed, true, Number(ins), Number(nth), Number(ct)), off = play(seed, false, Number(ins), Number(nth), Number(ct));
const hit = on.refusals.includes(1) && on.end === 'shrine' && on.rescues === 0 && on.lives === 0 && off.rescues >= 1 && off.after.includes(1);
console.log(`${hit ? 'HIT ' : '    '}2-6 seed ${seed} inset ${ins} nth ${nth} cut ${ct} | ON ${on.end} ${on.time} r${on.rescues} l${on.lives} ref ${on.refusals.length} (+1 ${on.refusals.filter((w) => w === 1).length}) ${on.log.join('; ')} || OFF ${off.end} ${off.time} r${off.rescues} l${off.lives} after ${off.after.join(',') || '-'} ${off.log.join('; ')}`);
