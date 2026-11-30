// KIT-W3b-e: where does each tier end on the call toy (3-2's draft, lureHarness built()) and the bait toy? (R-165.628 follow-up)
import '../../../../../src/game/headlessDom.ts';
import { built, baitBuilt, DRAFT } from '../../../../../src/game/gen2/lureHarness.ts';
import { keptFoes } from '../../../../../src/game/gen2/pipeline.ts';
import { LISTED } from '../../../../../src/game/gen2/listed.ts';
import { packPlan, plantSeedList } from '../../../../../src/game/gen2/seedList.ts';
import { firstTimer, FT_CHILD, FT_KID, FT_EXPERT } from '../../../../../tools/inspect/firsttimer.ts';
for (const [toy, b] of [['call', built], ['bait', baitBuilt]] as const) {
  const { st, kit, seed } = b();
  const dict: string[] = [];
  const packed = packPlan({ seed: st.gen2.seed, rerolls: st.gen2.rerolls, plan: st.gen2.plan, foes: [...keptFoes(st)] }, dict);
  const toyX = toy === 'call' ? st.proto!.cast!.sounds![0].x : st.proto!.cast!.lures![0].x;
  for (const [n, w] of [['child', FT_CHILD], ['kid', FT_KID], ['expert', FT_EXPERT]] as const) {
    const row = LISTED[DRAFT] as { kit: () => typeof kit }, real = row.kit; row.kit = () => kit;
    const undo = plantSeedList(DRAFT, { dict, seeds: [seed], plans: [packed] });
    try {
      const r = firstTimer(DRAFT, seed, { ...w, setting: 'normal' }, { cap: 240 });
      console.log(`${toy} seed ${seed} toy x ${Math.round(toyX)} stage w ${Math.round(st.width ?? 0)} | ${n}: end ${r.end} t ${r.time.toFixed(1)} x ${Math.round(r.x)} harms ${r.harms.length} ${r.harms.slice(0, 3).map((h: any) => `${h.cause ?? h.kind ?? ''}@${Math.round(h.x)}`).join(' ')}`);
    } finally { undo(); row.kit = real; }
  }
}
