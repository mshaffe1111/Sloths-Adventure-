/**
 * THE STONE SHELVES (R-165.629, KIT-W3b-e): World 3's first LEVEL floating brick (w3.ts w3Shelves / w3ShelvesDark, in W3_LEVEL) on 3-2's
 * REAL row (DRAFT_TABLE '3-2', kit 'w3-32', its node string's n7 'Pf1<', beat 6): every roll of seeds 1-4 on both settings lays n7 as a
 * shelves section; its three shelves stand free (nothing under them but the cave floor, SHELF.first or more below), each SHELF.rise over
 * the last, and the exit bank stands out of reach from the floor (over ROOT_UP's 190 px caught jump), so the shelves are the way.
 * PLANT: the pool without the shelves -> 'pool short ... asks 'f' (floating): no f section in the pool' on every roll (the R1 family
 * box 4 and box 5 counted 16/16 before the brick).
 */
import '../../headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { generateAllLevels } from '../../worldsData.ts';
import { buildGen2Stage } from '../pipeline.ts';
import { LISTED } from '../listed.ts';
import { SHELF, STAGE_32 } from './w3.ts';
import type { WorldKit } from '../types.ts';

if (readied !== STAGE_32) readyDraft(STAGE_32);
const cfg = { ...generateAllLevels().find((c) => c.id === STAGE_32 && !c.secret)!, unlocked: true };
const SEEDS = [1, 2, 3, 4];
const roll = (kit: WorldKit, seed: number, difficulty: 'normal' | 'easy') => buildGen2Stage({ config: cfg, kit, seed, difficulty });

test("3-2's n7 'Pf1<' lays the stone shelves on every roll: three free shelves rising SHELF.rise each, the exit out of the floor's reach", () => {
  const kit = LISTED[STAGE_32].kit();
  const bad: string[] = [];
  for (const seed of SEEDS) for (const d of ['normal', 'easy'] as const) {
    const st = roll(kit, seed, d);
    const sec = st.gen2.sections.find((s) => /^w3-shelves/.test(s.template));
    if (!sec) { bad.push(`${d} ${seed}: no shelves section (laid ${st.gen2.codeString})`); continue; }
    const inSec = st.platforms.filter((p) => p.x >= sec.x0 - 2 && p.x + p.width <= sec.x1 + 2);
    // (a shelf is a thin free ledge: Easy widens them, so they are read by build, never by Normal's width)
    const shelves = inSec.filter((p) => p.height <= 30 && p.width >= SHELF.w[0] - 2).sort((a, b) => a.x - b.x);
    if (shelves.length !== 3) { bad.push(`${d} ${seed}: ${shelves.length} shelves in ${Math.round(sec.x0)}-${Math.round(sec.x1)}`); continue; }
    const floor = inSec.filter((p) => !shelves.includes(p)).sort((a, b) => b.y - a.y)[0];
    for (let i = 0; i < 3; i++) {
      const s = shelves[i];
      const under = inSec.filter((p) => p !== s && p.y > s.y && p.y - s.y < SHELF.first - 2 && p.x < s.x + s.width && p.x + p.width > s.x);
      if (under.length) bad.push(`${d} ${seed}: shelf ${i} at x ${Math.round(s.x)} has a piece ${Math.round(under[0].y - s.y)} px under it (not free)`);
      if (i && Math.abs(shelves[i - 1].y - s.y - SHELF.rise) > 2) bad.push(`${d} ${seed}: shelf ${i} rises ${Math.round(shelves[i - 1].y - s.y)} px, not ${SHELF.rise}`);
    }
    const out = inSec.filter((p) => p.x > shelves[2].x && !shelves.includes(p)).sort((a, b) => a.y - b.y)[0];
    if (!out || floor.y - out.y <= 190) bad.push(`${d} ${seed}: exit bank ${out ? Math.round(floor.y - out.y) : '-'} px over the floor (must be out of a 190 px jump)`);
  }
  assert.deepEqual(bad, []);
});

test("PLANT: 3-2's pool without the shelves -> every roll refuses n7 'pool short ... no f section in the pool'", () => {
  const k = LISTED[STAGE_32].kit();
  const kit: WorldKit = { ...k, manifest: { ...k.manifest, sections: k.manifest.sections.filter((s) => !/^w3-shelves/.test(s.id)) } };
  const missed = SEEDS.filter((seed) => !(roll(kit, seed, 'normal').gen2.errors ?? []).some((e) => /asks 'f' \(floating\): no f section in the pool/.test(e)));
  assert.deepEqual(missed, []);
});
