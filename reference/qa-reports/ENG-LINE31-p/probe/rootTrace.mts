// ENG-LINE31-p root-take trace: bait171.mts plus, t 228.3-229.0, the engine input state, vine cooldown/lastReleased/swungOff/knocked,
// every vine within 60 px and p.climbing (logs/rootTrace-head.txt is its run on 358994613; the same frames before fix (ii) read the same: climbing true at 228.60). Run from a checkout root.
// ENG-LINE31-p probe for lureBots :186 (was :171): the child on Normal on the bait toy (lureHarness.ts baitBuilt, seed 1), as baitRun
// plays it, logging every bait decision change (baitPlan's pad and whether he is baiting), every glowWait stop (glowStop set/cleared),
// where he stands, and every harm. Run from a checkout root: npx tsx reference/qa-reports/ENG-LINE31-p/probe/bait171.mts
import '../../../../src/game/headlessDom.ts';
import { readyDraft } from '../../../../tools/engine/draft.ts';
import { buildGen2Stage, keptFoes } from '../../../../src/game/gen2/pipeline.ts';
import { LISTED } from '../../../../src/game/gen2/listed.ts';
import { packPlan, plantSeedList } from '../../../../src/game/gen2/seedList.ts';
import { DRAFT } from '../../../../src/game/gen2/lureHarness.ts';
import { baitBuilt } from '../../../../src/game/gen2/lureHarness.ts';
import { firstTimer, FirstTimerRun, FT_CHILD } from '../../../../tools/inspect/firsttimer.ts';
readyDraft('3-1');
const P = FirstTimerRun.prototype as unknown as Record<string, (...a: unknown[]) => unknown>;
const { st, kit, seed } = baitBuilt();
const dict: string[] = [];
const packed = packPlan({ seed: st.gen2.seed, rerolls: st.gen2.rerolls, plan: st.gen2.plan, foes: [...keptFoes(st)] }, dict);
void buildGen2Stage;
const row = LISTED[DRAFT] as { kit: () => typeof kit };
row.kit = () => kit;
const undo = plantSeedList(DRAFT, { dict, seeds: [seed], plans: [packed] });
const log: string[] = [];
let last = '', lastStop = '';
const bp = P.baitPlan;
P.baitPlan = function (this: { t: number; sim: { p: { x: number; y: number } }; bait: unknown; glowStop: unknown }, ...a: unknown[]) {
  const out = bp.apply(this, a);
  const bb = this.bait as { root: { x: number } } | null, pw = (this.sim.p as unknown as { width: number }).width; const k = `${JSON.stringify(out)} bait=${!!this.bait} climbing=${(this.sim.p as unknown as { climbing: boolean }).climbing} grounded=${(this.sim.p as unknown as { grounded: boolean }).grounded}${bb ? ` root.x ${bb.root.x} p.width ${pw} mid ${(this.sim.p.x + pw / 2).toFixed(0)}` : ""}`;
  if (k !== last) { log.push(`t ${this.t.toFixed(2)} x ${this.sim.p.x.toFixed(0)} y ${this.sim.p.y.toFixed(0)} baitPlan ${k}`); last = k; }
  return out;
};
const r = firstTimer(DRAFT, seed, { ...FT_CHILD, setting: 'normal' }, { cap: 240, onFrame(sim, b) {
  const bot = b as unknown as { glowStop: { rim: { x: number }; since: number } | null };
  if (sim.t >= 228.3 && sim.t <= 229.0 && Math.round(sim.t * 30) % 3 === 0) { const e = sim.e as any; const v = (e.vines ?? []).filter((q: any) => Math.abs(q.x - sim.p.x) < 60).map((q: any) => `${q.id}:${q.vineType}@${q.x},${q.topY}-${q.bottomY}${q.pair ? "p" + q.pair : ""}`).join(" ") + ` swim ${!!(sim.p as any).swim} climbing ${(sim.p as any).climbing}`; log.push(`  t ${sim.t.toFixed(2)} x ${sim.p.x.toFixed(0)} vx ${sim.p.vx.toFixed(0)} in ${JSON.stringify(e.input?.state)} cd ${e.vineCooldownTimer?.toFixed?.(2)} last ${e.lastReleasedVineId} swungOff ${e.swungOff} knocked ${e.knocked} vines ${v}`); }
  const k = bot.glowStop ? `stop rim ${bot.glowStop.rim.x}` : 'none';
  if (k !== lastStop) { log.push(`t ${sim.t.toFixed(2)} x ${sim.p.x.toFixed(0)} y ${sim.p.y.toFixed(0)} glowStop ${k}`); lastStop = k; }
} });
undo();
for (const l of log) console.log(l);
console.log('harms', JSON.stringify(r.harms.map((h) => ({ t: (h as { t?: number }).t, x: Math.round(h.x), kind: h.kind, cause: h.cause }))));
console.log('end', r.end, r.time);
