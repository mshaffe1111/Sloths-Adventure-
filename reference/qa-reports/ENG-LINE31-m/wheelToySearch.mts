// ENG-LINE31-m, the lead's ruling (b): find a WHEEL TOY row (wheelFixtureStage.ts: the tower toy 2-95, way -1, and the RUN toy 2-96, laid
// right, its wheel turned the other way) where the stepOff property holds BY SHAPE: ON refuses a way +1 step-off, shrine, no rescue, no
// life; OFF (the plant) a rescue after a way +1 bucket. The adult on Easy, as castBots plays (cap 1200).
// npx tsx reference/qa-reports/ENG-LINE31-m/wheelToySearch.mts <run|tower> <row> <from> <to>
import '../../../src/game/headlessDom.ts';
import { withTestStage } from '../../../src/game/gen2/listed.ts';
import { buildGen2Stage, keptFoes } from '../../../src/game/gen2/pipeline.ts';
import { packPlan, plantSeedList } from '../../../src/game/gen2/seedList.ts';
import { withFixtureConfig } from '../../../src/game/realPlay.ts';
import { w2Finish } from '../../../src/game/gen2/worlds/w2.ts';
import { cfg, ID, kitFor, RUN_ID, runCfg, runKitFor, type WheelToy } from '../../../src/game/wheelFixtureStage.ts';
import { CAST_BOTS } from '../../../tools/inspect/castBots.ts';
import { firstTimer, FirstTimerRun, SKILLS } from '../../../tools/inspect/firsttimer.ts';
type R = { sim: { platforms: Array<{ id: number; wheel?: { w: { way: number } } }>; standingOn: number | null } };
const P = FirstTimerRun.prototype as unknown as Record<'pad' | 'rescue' | 'stepOffLands', (this: R, ...a: unknown[]) => unknown>;
const [mode, row, a, b] = process.argv.slice(2) as [string, WheelToy, string, string];
const id = mode === 'run' ? RUN_ID : ID, conf = mode === 'run' ? runCfg : cfg, kit = (mode === 'run' ? runKitFor : kitFor)(row);
function play(seed: number, on: boolean) {
  const st = buildGen2Stage({ config: conf, kit, seed, difficulty: 'normal' });
  const dict: string[] = [];
  const packed = packPlan({ seed: st.gen2.seed, rerolls: st.gen2.rerolls, plan: st.gen2.plan, foes: [...keptFoes(st)] }, dict);
  const was = SKILLS.stepOff, pad = P.pad, rescue = P.rescue, lands = P.stepOffLands;
  const refusals: number[] = [], after: Array<number | null> = [];
  let lastWay: number | null = null;
  P.pad = function (...x) { const q = this.sim.platforms.find((p) => p.id === this.sim.standingOn); if (q?.wheel) lastWay = q.wheel.w.way; return pad.apply(this, x); };
  P.rescue = function (...x) { const ok = rescue.apply(this, x); if (ok) after.push(lastWay); return ok; };
  P.stepOffLands = function (...x) { const ok = lands.apply(this, x); if (!ok) refusals.push((x[0] as { way: number }).way); return ok; };
  SKILLS.stepOff = on;
  try {
    return withTestStage({ [id]: { kit: () => kit, world: (s, _sq, d) => w2Finish(s as never, d) as typeof s, seeds: [] } }, () => {
      const undo = plantSeedList(id, { dict, seeds: [seed], plans: [packed] });
      try { const r = withFixtureConfig(conf, () => firstTimer(id, seed, CAST_BOTS.adult.easy!, { cap: 1200, dotSetting: true })); return { end: r.end, time: r.time, rescues: r.rescues, lives: r.harms.filter((h) => h.kind === 'life').length, refusals, after }; } finally { undo(); }
    });
  } finally { SKILLS.stepOff = was; P.pad = pad; P.rescue = rescue; P.stepOffLands = lands; }
}
for (let seed = Number(a); seed <= Number(b); seed++) {
  let on, off;
  try { on = play(seed, true); off = play(seed, false); } catch (e) { console.log(`    seed ${seed} | error ${(e as Error).message.slice(0, 120)}`); continue; }
  const hit = on.refusals.includes(1) && on.end === 'shrine' && on.rescues === 0 && on.lives === 0 && off.rescues >= 1 && off.after.includes(1);
  console.log(`${hit ? 'HIT ' : '    '}${mode} ${row} seed ${seed} | ON ${on.end} ${on.time} s r${on.rescues} l${on.lives} refusals ${on.refusals.length} (+1: ${on.refusals.filter((w) => w === 1).length}) || OFF ${off.end} ${off.time} s r${off.rescues} l${off.lives} after ways ${off.after.map((w) => w ?? 'none').join(',') || '-'}`);
}
