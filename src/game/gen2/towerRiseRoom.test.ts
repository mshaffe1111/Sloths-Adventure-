/**
 * R-165.663 rulings (2)(3), 12-03: a risen way-down trunk's top keeps his climb-off room. b's rise (TOWER.rise 110 px, tower.ts
 * riseTrunks) ran AFTER the lay, so the catch boughs towerCatches laid sat 83-171 px over the risen tops, inside his climb-off (ROOF):
 * towerLids refused every 3-1 draft roll ("a roof over a vine's top"), w3.test #4/#5/#10 RED. The fix rises the trunks BEFORE the lay,
 * keeps each risen top's hop room out of the lay (its keepOut), and caps a rise by the room any wood already there leaves.
 * L1, found by PROPERTY on the public build path (D151: no roll number pinned): on the readied 3-1 draft, every raw roll on both settings,
 * no wood lies in the climb-off room of a RISEN top (the room towerLids reads: tower.ts hopRooms), and no towerLids line names one.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import '../headlessDom.ts';
import { readyDraft } from '../../../tools/engine/draft.ts';
import { generateAllLevels } from '../worldsData.ts';
import { buildGen2Stage } from './pipeline.ts';
import { LISTED } from './listed.ts';
import { hopRooms, inRoom } from './tower.ts';
import type { Platform, Vine } from '../types.ts';

const DRAFT = '3-1';
const SEEDS = [1, 2, 3, 4, 5, 6];
const BOTH = ['normal', 'easy'] as const;

test('L1: on every 3-1 draft roll, both settings, no wood lies in a risen trunk top\'s climb-off room', () => {
  readyDraft(DRAFT);
  const cfg = generateAllLevels().find((c) => c.id === DRAFT && !c.secret)!;
  const misses: string[] = [];
  let risenTops = 0;
  for (const d of BOTH) for (const seed of SEEDS) {
    const st = buildGen2Stage({ config: cfg, kit: LISTED[DRAFT].kit(), seed, difficulty: d }) as unknown as { platforms: Platform[]; vines: Vine[]; gen2: { errors?: string[] } };
    const risen = st.vines.filter((v) => v.vineType === 'tree_climb' && v.risen);
    risenTops += risen.length;
    const rooms = hopRooms(st.platforms, risen);
    for (const q of st.platforms) {
      if (q.type !== 'solid') continue;
      const r = inRoom(rooms, q.x, q.x + q.width, q.y);
      if (r) misses.push(`${d} ${seed}: wood at x ${Math.round(q.x)}-${Math.round(q.x + q.width)}, y ${Math.round(q.y)} lies ${Math.round(r.y - q.y)} px over the risen top at x ${Math.round(r.at)} (y ${Math.round(r.y)})`);
    }
    for (const e of st.gen2.errors ?? []) if (/a roof over a vine's top/.test(e) && risen.some((v) => e.includes(`top of the vine at x ${Math.round(v.x)} (y ${Math.round(v.topY)})`))) misses.push(`${d} ${seed}: refused: ${e}`);
  }
  assert.ok(risenTops > 0, 'the draft rises trunks (else this proves nothing)');
  assert.deepEqual(misses, [], `${misses.length} roofs over a risen top`);
});
