// ENG-LINE31-q probe (from ENG-LINE31-p's bait171.mts) for lureBots :186: adds, every 0.2 s from t 200, the ocelot (x, phase) and the
// spore patch's clock (phase, untilActive, u) and his walk speed, to read whether he drops late in the glow or the animal is slow.
// (was ENG-LINE31-p's: lureBots :186 (was :171): the child on Normal on the bait toy (lureHarness.ts baitBuilt, seed 1), as baitRun
// plays it, logging every bait decision change (baitPlan's pad and whether he is baiting), every glowWait stop (glowStop set/cleared),
// where he stands, and every harm. Run from a checkout root: npx tsx reference/qa-reports/ENG-LINE31-p/probe/bait171.mts
import '../../../../src/game/headlessDom.ts';
import { readyDraft } from '../../../../tools/engine/draft.ts';
import { buildGen2Stage, keptFoes } from '../../../../src/game/gen2/pipeline.ts';
import { LISTED } from '../../../../src/game/gen2/listed.ts';
import { packPlan, plantSeedList } from '../../../../src/game/gen2/seedList.ts';
import { DRAFT } from '../../../../src/game/gen2/lureHarness.ts';
import { baitBuilt } from '../../../../src/game/gen2/lureHarness.ts';
import { zoneState } from '../../../../src/game/zones.ts';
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
  const k = bot.glowStop ? `stop rim ${bot.glowStop.rim.x}` : 'none';
  const c = (sim.e as unknown as { cast: { lures?: Array<{ x: number; y: number }>; members: Array<{ cleared: boolean; s: { x: number; phase: string; beatenBy?: string } }> } | null }).cast;
  if (c && sim.t >= 200 && Math.round(sim.t * 30) % 6 === 0) {
    const post = c.lures?.[0];
    const z = post ? ((sim.stage as unknown as { zones?: Array<{ kind: string; x0: number; x1: number; active: number; warn: number; period: number }> }).zones ?? []).find((q) => q.kind === 'spore' && q.x0 <= post.x && post.x <= q.x1) : undefined;
    const zs = z ? zoneState(z as never, (sim.e as unknown as { gameTime: number }).gameTime) : null;
    const vx = (sim.p as unknown as { vx: number }).vx;
    log.push(`t ${sim.t.toFixed(2)} x ${sim.p.x.toFixed(0)} y ${sim.p.y.toFixed(0)} vx ${vx.toFixed(0)} gr ${sim.p.grounded} | ${c.members.map((m) => `oc x ${m.s.x.toFixed(0)} ${m.s.phase}${m.cleared ? ' CLEARED ' + (m.s.beatenBy ?? '') : ''}`).join(', ')} | patch ${zs ? `${zs.phase} untilActive ${zs.untilActive.toFixed(2)} u ${zs.u.toFixed(2)}` : '-'}${z ? ` (period ${z.period} warn ${z.warn} active ${z.active}, x ${z.x0}-${z.x1}, post ${post!.x})` : ''}`);
  }
  if (k !== lastStop) { log.push(`t ${sim.t.toFixed(2)} x ${sim.p.x.toFixed(0)} y ${sim.p.y.toFixed(0)} glowStop ${k}`); lastStop = k; }
} });
undo();
for (const l of log) console.log(l);
console.log('harms', JSON.stringify(r.harms.map((h) => ({ t: (h as { t?: number }).t, x: Math.round(h.x), kind: h.kind, cause: h.cause }))));
console.log('end', r.end, r.time);
