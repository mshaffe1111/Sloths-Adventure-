/**
 * 3-1's TEST brick w3-31-thorn-gaps (beat 4 'Xg1>', reference/design/3-1.md :26 "a dark floor with two gaps (thorns in them)") lays BOTH
 * its gaps as hurt places on the REAL row (level.md rule 23, buildStage, never a toy): on Normal each gap is a hollow with World 3's
 * thorn bed (hurtFloor.art 'w3-thorn', a heart), on Easy the same hollow with moss (hurtLooks.easy 'w3-moss', soft). KIT-W3a box z, the
 * commit that puts `hurt: true` on the gaps (the lead's ruling 11-28 on box o's PUSHBACK: in the commit that merges R-165.604 (a)).
 * PLANT: `hurt: true` taken off either gap -> fewer than 2 hurt hollows inside the brick -> red.
 *   npx tsx --test src/game/gen2/worlds/w3ThornGaps31.test.ts
 */
import '../../headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { STAGE_31, w3ThornGaps31 } from './w3.ts';

type Hole = { pit?: string; x: number; width: number; floorArt?: string };
type Fall = { x0: number; x1: number; soft?: boolean };

if (readied !== STAGE_31) readyDraft(STAGE_31);

test("w3-31-thorn-gaps declares both its gaps as hurt jump places", () => {
  const gaps = w3ThornGaps31.pieces.filter((p) => p.place.kind === 'jump');
  assert.equal(gaps.length, 2, 'two gaps');
  for (const p of gaps) assert.ok(p.place.kind === 'jump' && p.place.hurt === true, `gap '${p.key}' is not a hurt place`);
});

test("on the real row both gaps build as hurt hollows: thorns (a heart) on Normal, moss (soft) on Easy", () => {
  const counts: string[] = [];
  for (const seed of [1, 2]) for (const [d, art, soft] of [['normal', 'w3-thorn', false], ['easy', 'w3-moss', true]] as const) {
    const st = buildStage(STAGE_31, seed, d);
    const sec = st.gen2!.sections.find((s: { template: string; x0: number; x1: number }) => s.template === w3ThornGaps31.id);
    assert.ok(sec, `${d} ${seed}: the test brick is laid`);
    const holes = (st.platforms as Hole[]).filter((p) => p.pit === 'hurt' && p.x >= sec.x0 - 1 && p.x + p.width <= sec.x1 + 1);
    counts.push(`${d} ${seed}: ${holes.length} hurt hollows in [${Math.round(sec.x0)}, ${Math.round(sec.x1)}] ${holes.map((h) => `${Math.round(h.x)}+${Math.round(h.width)} ${h.floorArt}`).join(', ')}`);
    assert.equal(holes.length, 2, `${d} ${seed}: ${holes.length} hurt hollows inside the test brick (want both gaps)`);
    for (const h of holes) {
      assert.equal(h.floorArt, art, `${d} ${seed}: the hollow at x ${Math.round(h.x)} paints ${h.floorArt}`);
      const z = ((st.heartFalls ?? []) as Fall[]).find((q) => q.x0 === h.x && q.x1 === h.x + h.width);
      assert.ok(z && !!z.soft === soft, `${d} ${seed}: the hollow at x ${Math.round(h.x)} has zone ${JSON.stringify(z)} (want soft ${soft})`);
    }
  }
  console.log(`THORNGAPS31 counts: ${counts.length} builds\n  ${counts.join('\n  ')}`);
});
