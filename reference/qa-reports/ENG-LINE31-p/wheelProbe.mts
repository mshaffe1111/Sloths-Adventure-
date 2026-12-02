// ENG-LINE31-p probe: the hand-built wheel toy (ruling (b)). The RUN toy 2-96 (wheel way +1), adult Easy. When the step-off window first
// opens with him in a way +1 bucket, he is set at the bucket's TRAILING end; the street's near end is trimmed by `cut` px.
// npx tsx reference/qa-reports/ENG-LINE31-p/wheelProbe.mts <row> <seed> <cut...>
import '../../../src/game/headlessDom.ts';
import { withTestStage } from '../../../src/game/gen2/listed.ts';
import { buildGen2Stage, keptFoes } from '../../../src/game/gen2/pipeline.ts';
import { packPlan, plantSeedList } from '../../../src/game/gen2/seedList.ts';
import { withFixtureConfig } from '../../../src/game/realPlay.ts';
import { w2Finish } from '../../../src/game/gen2/worlds/w2.ts';
import { RUN_ID, runCfg, runKitFor, type WheelToy } from '../../../src/game/wheelFixtureStage.ts';
import { CAST_BOTS } from '../../../tools/inspect/castBots.ts';
import { firstTimer, FirstTimerRun, SKILLS } from '../../../tools/inspect/firsttimer.ts';
type Q = { id: number; x: number; y: number; width: number; wheel?: { w: { way: number; lay?: { streetId?: number } } } };
type R = { sim: { platforms: Q[]; standingOn: number | null } };
const P = FirstTimerRun.prototype as unknown as Record<'pad' | 'rescue' | 'stepOffLands', (this: R, ...a: unknown[]) => unknown>;
const [row, s, ...cuts] = process.argv.slice(2) as [WheelToy, string, ...string[]];
const seed = Number(s), kit = runKitFor(row);
function play(on: boolean, cut: number, set: boolean) {
  const st = buildGen2Stage({ config: runCfg, kit, seed, difficulty: 'normal' });
  const dict: string[] = [];
  const packed = packPlan({ seed: st.gen2.seed, rerolls: st.gen2.rerolls, plan: st.gen2.plan, foes: [...keptFoes(st)] }, dict);
  const was = SKILLS.stepOff, pad = P.pad, rescue = P.rescue, lands = P.stepOffLands;
  const refusals: number[] = [], after: Array<number | null> = [], log: string[] = [];
  let lastWay: number | null = null, done = false, trimmed = false;
  P.pad = function (...x) { const q = this.sim.platforms.find((p) => p.id === this.sim.standingOn); if (q?.wheel) lastWay = q.wheel.w.way; return pad.apply(this, x); };
  P.rescue = function (...x) { const ok = rescue.apply(this, x); if (ok) after.push(lastWay); return ok; };
  P.stepOffLands = function (...x) { const ok = lands.apply(this, x); if (!ok) refusals.push((x[0] as { way: number }).way); return ok; };
  SKILLS.stepOff = on;
  try {
    return withTestStage({ [RUN_ID]: { kit: () => kit, world: (s2, _sq, d) => w2Finish(s2 as never, d) as typeof s2, seeds: [] } }, () => {
      const undo = plantSeedList(RUN_ID, { dict, seeds: [seed], plans: [packed] });
      try {
        const r = withFixtureConfig(runCfg, () => firstTimer(RUN_ID, seed, CAST_BOTS.adult.easy!, { cap: 1200, dotSetting: true, onFrame(sim, b) {
          const bot = b as unknown as { wheelSeen: number }, sm = sim as unknown as R['sim'] & { p: { x: number; y: number; grounded: boolean }; e: { gameTime: number } };
          const q = sm.platforms.find((p) => p.id === sm.standingOn);
          if (!trimmed && q?.wheel?.w.lay?.streetId !== undefined) {
            const st2 = sm.platforms.find((p) => p.id === q.wheel!.w.lay!.streetId)!;
            st2.x += cut; st2.width -= cut; trimmed = true; log.push(`street ${st2.x}-${st2.x + st2.width} y ${st2.y}`);
          }
          if (!done && q?.wheel && q.wheel.w.way === 1 && bot.wheelSeen >= 0) {
            done = true;
            log.push(`window at ${sm.e.gameTime.toFixed(2)}: bucket ${q.x.toFixed(0)}-${(q.x + q.width).toFixed(0)} y ${q.y.toFixed(0)}, he ${sm.p.x.toFixed(0)}`);
            if (set) sm.p.x = q.x + 6;
          }
        } }));
        return { end: r.end, time: r.time, rescues: r.rescues, lives: r.harms.filter((h) => h.kind === 'life').length, refusals, after, log };
      } finally { undo(); }
    });
  } finally { SKILLS.stepOff = was; P.pad = pad; P.rescue = rescue; P.stepOffLands = lands; }
}
for (const c of cuts) {
  const cut = Number(c);
  const on = play(true, cut, true), off = play(false, cut, true);
  const hit = on.refusals.includes(1) && on.end === 'shrine' && on.rescues === 0 && on.lives === 0 && off.rescues >= 1 && off.after.includes(1);
  console.log(`${hit ? 'HIT ' : '    '}${row} seed ${seed} cut ${cut} | ON ${on.end} ${on.time} r${on.rescues} l${on.lives} ref ${on.refusals.length} (+1 ${on.refusals.filter((w) => w === 1).length}) ${on.log.join('; ')} || OFF ${off.end} ${off.time} r${off.rescues} l${off.lives} after ${off.after.join(',') || '-'} ${off.log.join('; ')}`);
}
