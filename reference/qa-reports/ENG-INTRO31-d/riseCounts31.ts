// ENG-INTRO31-d step 3: on the fix, the 3-1 draft's raw rolls (seeds 1-24 x both settings): way-down trunks FULL (risen TOWER.rise),
// CAPPED (BODY_H <= risen < TOWER.rise) and FLUSH (a trunk riseTrunks would rise, left unrisen: its room is under BODY_H), the smallest
// capped rise and where it is, clean rolls, and any towerLids line over a risen top. Read-only. Run from the repo root of the tree judged:
//   npx tsx reference/qa-reports/ENG-INTRO31-d/riseCounts31.ts
import '../../../src/game/headlessDom.ts';
import { readyDraft } from '../../../tools/engine/draft.ts';
import { generateAllLevels } from '../../../src/game/worldsData.ts';
import { buildGen2Stage } from '../../../src/game/gen2/pipeline.ts';
import { LISTED } from '../../../src/game/gen2/listed.ts';
import { hopRooms, inRoom, riseTrunks, TOWER } from '../../../src/game/gen2/tower.ts';
import type { Platform, Vine } from '../../../src/game/types.ts';

const DRAFT = '3-1';
readyDraft(DRAFT);
const cfg = generateAllLevels().find((c) => c.id === DRAFT && !c.secret)!;
for (const d of ['normal', 'easy'] as const) {
  let full = 0, capped = 0, flush = 0, clean = 0, roofs = 0, intro = 0;
  let least: { rise: number; seed: number; vine: number; x: number; floor: number } | undefined;
  for (let seed = 1; seed <= 24; seed++) {
    const st = buildGen2Stage({ config: cfg, kit: LISTED[DRAFT].kit(), seed, difficulty: d }) as unknown as { platforms: Platform[]; vines: Vine[]; gen2: { errors?: string[]; tower?: { intro?: { vine: number } } } };
    if (!(st.gen2.errors ?? []).length) clean++;
    if (st.gen2.tower?.intro) intro++;
    for (const v of st.vines) {
      if (v.vineType !== 'tree_climb') continue;
      if (v.risen && v.risen >= TOWER.rise) full++;
      else if (v.risen) { capped++; if (!least || v.risen < least.rise) least = { rise: v.risen, seed, vine: v.id, x: Math.round(v.x), floor: Math.round(v.topY + v.risen) }; }
    }
    flush += riseTrunks(st.vines.map((v) => ({ ...v })), st.platforms).length;
    const rooms = hopRooms(st.platforms, st.vines.filter((v) => v.risen));
    const r = st.platforms.filter((q) => q.type === 'solid' && inRoom(rooms, q.x, q.x + q.width, q.y)).length;
    roofs += r;
    console.log(`${d} seed ${seed}: errors ${(st.gen2.errors ?? []).length}${(st.gen2.errors ?? []).length ? ` (first: ${st.gen2.errors![0].slice(0, 180)})` : ''}; risen ${st.vines.filter((v) => v.risen).map((v) => `${v.id}:${v.risen}`).join(' ') || 'none'}; wood over a risen top ${r}; intro ${st.gen2.tower?.intro?.vine ?? 'none'}`);
  }
  console.log(`TOTAL ${d}: clean ${clean} of 24; trunks full ${full}, capped ${capped}, flush ${flush}; smallest capped rise ${least ? `${least.rise} (seed ${least.seed}, vine ${least.vine} at x ${least.x}, floor y ${least.floor})` : 'none'}; wood over a risen top ${roofs}; rolls marking an introduce ${intro}`);
}
