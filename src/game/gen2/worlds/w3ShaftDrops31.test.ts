/**
 * 3-1's COMBINE brick w3-31-shaft-drops (beat 10 'Cg1>', reference/design/3-1.md :30 "2 of 7 dark shelves have thorns (Easy 0: moss)")
 * lays its gap, the level jump b to c, as a hurt place on the REAL row (level.md rule 23, buildStage, never a toy): on Normal a hollow
 * with World 3's thorn bed (hurtFloor.art 'w3-thorn', a heart), on Easy the same hollow with moss (hurtLooks.easy 'w3-moss', soft). Its
 * two walk-off drops (a to b, c to d) stay plain: a fall in the dark never hurts (3-1.md "What a wrong drop costs"). KIT-W3a box aa, the
 * lead's packet (w3.ts's combine note and 3-1.md :30: `hurt: true` on its gap with R-165.604 (a)), as box z's w3ThornGaps31.test.
 * PLANT (reference/qa-reports/KIT-W3a/boxaa/): `hurt: true` taken off the gap -> no hurt hollow inside the brick -> red.
 *   npx tsx --test src/game/gen2/worlds/w3ShaftDrops31.test.ts
 */
import '../../headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildListed, listedEntries } from '../../../../tools/engine/libstage.ts';
import { STAGE_31, w3ShaftDrops31 } from './w3.ts';

type Hole = { pit?: string; x: number; y: number; width: number; floorArt?: string };
type Fall = { x0: number; x1: number; soft?: boolean };


test("w3-31-shaft-drops declares its level jump as a hurt place and its two walk-off drops plain", () => {
  const hurt = w3ShaftDrops31.pieces.filter((p) => p.place.kind === 'jump' && p.place.hurt === true).map((p) => p.key);
  assert.deepEqual(hurt, ['c'], 'the level jump b to c, alone, is the hurt gap');
});

test("on the real row the combine's gap builds as one hurt hollow: thorns (a heart) on Normal, moss (soft) on Easy", () => {
  const counts: string[] = [];
  // (KIT-W3a-am, the lead's ruling (A)(i): the list's first 2 entries (the rolls Play plays), both settings; were raw seeds 1-2; the bar unchanged)
  for (const { i: at, seed } of listedEntries(STAGE_31, 2)) for (const [d, art, soft] of [['normal', 'w3-thorn', false], ['easy', 'w3-moss', true]] as const) {
    const st = buildListed(STAGE_31, at, d);
    // (a DOWN tower stacks its storeys, so a brick's x span holds other storeys' hollows too (box aa: with the combine's gap hurt, the
    // test brick's x span held 3 on Normal 1, one 2,800 px lower). The brick's own storey is its route leg's (leg i is section i): from
    // its entry/exit height to 200 px under the lower one (a built hollow's top sits 147-170 px under its banks on seeds 1-2, boxaa/hurtin.txt))
    const secs = st.gen2!.sections as Array<{ template: string; x0: number; x1: number }>, legs = st.gen2!.tower?.route?.legs ?? [];
    assert.equal(legs.length, secs.length, `${d} ${seed}: one route leg per section`);
    const i = secs.findIndex((s) => s.template === w3ShaftDrops31.id), sec = secs[i], leg = legs[i];
    const yTop = leg ? Math.min(leg.entry.y, leg.exit.y) : NaN, yBot = leg ? Math.max(leg.entry.y, leg.exit.y) + 200 : NaN;
    assert.ok(sec, `${d} ${seed}: the combine brick is laid`);
    const holes = (st.platforms as Hole[]).filter((p) => p.pit === 'hurt' && p.x >= sec.x0 - 1 && p.x + p.width <= sec.x1 + 1 && p.y >= yTop && p.y <= yBot);
    counts.push(`${d} ${seed}: ${holes.length} hurt hollows in x [${Math.round(sec.x0)}, ${Math.round(sec.x1)}] y [${Math.round(yTop)}, ${Math.round(yBot)}] ${holes.map((h) => `${Math.round(h.x)}+${Math.round(h.width)} y${Math.round(h.y)} ${h.floorArt}`).join(', ')}`);
    assert.equal(holes.length, 1, `${d} ${seed}: ${holes.length} hurt hollows inside the combine brick (want its one gap)`);
    for (const h of holes) {
      assert.equal(h.floorArt, art, `${d} ${seed}: the hollow at x ${Math.round(h.x)} paints ${h.floorArt}`);
      const z = ((st.heartFalls ?? []) as Fall[]).find((q) => q.x0 === h.x && q.x1 === h.x + h.width);
      assert.ok(z && !!z.soft === soft, `${d} ${seed}: the hollow at x ${Math.round(h.x)} has zone ${JSON.stringify(z)} (want soft ${soft})`);
    }
  }
  console.log(`SHAFTDROPS31 counts: ${counts.length} builds\n  ${counts.join('\n  ')}`);
});
