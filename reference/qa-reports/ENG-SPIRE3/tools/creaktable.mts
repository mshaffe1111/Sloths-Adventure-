// ENG-SPIRE3 job 3 (measure and show only): every vineTopFaults find on 1-5 (layouts 1..N, both settings, built as the game builds it),
// the bough's time to give way (its creak, crumbleAfter or hold; the engine's 1.1 s when it names none) beside the time from the vault's
// landing to solid wood at the top's height (a walk at full run, 285 px/s, plus a jump's air time over a gap; GEOMETRY, NOT A FLIGHT),
// or "no solid wood in reach", with the drop back down to the solid floor under the bough as the other way off.
// npx tsx reference/qa-reports/ENG-SPIRE3/tools/creaktable.mts [layouts]
import '../../../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '../../../../src/game/stageGenerator.ts';
import { easyStage } from '../../../../src/game/easyMode.ts';
import { withGoals } from '../../../../src/game/goals.ts';
import { vaultWood } from '../../../../src/game/vineTop.ts';
import { PHYS, reachJump } from '../../../../src/game/physics.ts';
import type { Platform } from '../../../../src/game/types.ts';
const N = Number(process.argv[2] ?? 1);
const c = generateAllLevels().find((l) => l.id === '1-5')!;
const RUN = PHYS.maxRun, G = PHYS.gravDown;
let n = 0, none = 0;
for (const setting of ['normal', 'easy'] as const) for (let lv = 1; lv <= N; lv++) {
  setLayoutVariant(lv);
  const st = setting === 'easy' ? easyStage(withGoals(generateStage({ ...c, unlocked: true }, 'easy'))) : withGoals(generateStage({ ...c, unlocked: true }, 'normal'));
  setLayoutVariant(null);
  const P = st.platforms as Platform[];
  for (const v of st.vines) {
    if (v.vineType !== 'tree_climb') continue;
    for (const dir of [-1, 1] as const) for (const q of vaultWood(v, P, dir)) {
      if (q.type !== 'fragile') continue;
      n++;
      const give = (q as any).creak ?? (q as any).crumbleAfter ?? (q as any).hold ?? 1.1;
      // (the vault lands him on the wood just past the vine: about 40 px out, VAULT_GAP)
      const land = Math.max(q.x, Math.min(q.x + q.width, v.x + dir * 40));
      let best = Infinity, how = '';
      for (const s of P) {
        if (s.type !== 'solid' || s.broken || Math.abs(s.y - q.y) > 30) continue;
        const gapR = s.x - (q.x + q.width), gapL = q.x - (s.x + s.width);
        for (const [gap, end] of [[gapR, q.x + q.width], [gapL, q.x]] as const) {
          if (gap < -4) continue;
          const dyUp = q.y - s.y;
          const reach = Math.max(reachJump(dyUp, false), reachJump(dyUp, true)) * 0.97;
          if (gap > 4 && !(reach >= gap)) continue;
          const t = Math.abs(end - land) / RUN + (gap > 4 ? gap / RUN + 0.3 : 0);
          if (t < best) { best = t; how = `${gap > 4 ? `a jump of ${Math.round(gap)} px` : 'a walk'} onto p${s.id} (x ${s.x}..${s.x + s.width}, y ${s.y})`; }
        }
      }
      if (!isFinite(best)) none++;
      // the other way off: walk off the bough's nearer end and fall to the solid floor under it
      const ends = [q.x, q.x + q.width].map((e) => ({ e, d: Math.abs(e - land) })).sort((a, b) => a.d - b.d)[0];
      const floor = P.filter((s) => s.type === 'solid' && !s.broken && s.y > q.y + 10 && s.x <= ends.e + 21 && s.x + s.width >= ends.e - 21).sort((a, b) => a.y - b.y)[0];
      const drop = floor ? `${(ends.d / RUN + Math.sqrt((2 * (floor.y - q.y)) / G)).toFixed(2)} s (walk ${Math.round(ends.d)} px off its ${ends.e === q.x ? 'left' : 'right'} end, fall ${Math.round(floor.y - q.y)} px to p${floor.id})` : 'no floor under';
      console.log(`${setting} L${lv} vine x ${Math.round(v.x)} top ${Math.round(v.topY)} -> bough p${q.id} x ${q.x}..${q.x + q.width} y ${q.y}: gives way ${give} s; to solid wood at its height: ${isFinite(best) ? `${best.toFixed(2)} s by ${how}` : 'no solid wood in reach'}; drop back: ${drop}`);
    }
  }
}
console.log(`creaktable: 1-5 layouts 1..${N} both settings: ${n} finds; no solid wood in reach at the top's height: ${none}`);
