/**
 * R-165.668 (KIT-W3a-ak 12-02; ENG-EASY31-a): on Easy, 3-1's thorn storey's exit was a blind running walk-off. Easy's wider pads left the
 * bank's end 146 px from the tower's side (Normal 115), past rule 1's reach (wall+40: an end run on into the wall), and the bank's body
 * under it cramped every catch, so the end stayed open (511 px blind). Rule 4d (tower.ts toWall): an end no bough fits under, within a
 * catch's width of the side it faces, runs on into that wall at its own height.
 * TWO fixtures, each the REAL input of towerCatches dumped by hand from the pipeline, each also seen in a mirror (the same shape on the
 * left side):
 *   'kit Easy 2'   the kit's 3-1 Easy roll 2 (origin/t-kit-w3a 708789804 + t-eng-w3 1451a3bfa, the call that refused it): the old
 *                  WALLED thorn storey, its banks stretched 254 px down to a block bed. RED from ENG-THORN 34861eb7c to ENG-31FIX: with
 *                  a hurt floor no bridge's anchor the lay answered the end with a 975 px bridge x 281-1256 at y 2948, 33 px under the
 *                  banks' undersides (y 2905-2915), because tower.ts `cramped` read a piece by its top alone. The engine walls him on a
 *                  block 50 px+ tall (physics.ts blockBeside), so that wood was a pocket. GREEN with the head-room rule (`under`).
 *   'list entry 79' 3-1's list entry 79 on Easy (t-eng-reds 8ca5ae19, ENG-REDS 12-04): today's shelf thorn storey, where rule 4d runs
 *                  the bank (piece #18, x 893-1133 at y 2679, 147 px from the right side) on into the wall. The lead's ruling 12-04:
 *                  the second case, beside the first, never in its place.
 * The bank and its distance from the side are each fixture's own facts (CASES).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import '../headlessDom.ts';
import type { Platform, Vine } from '../types.ts';
import { openEnds, TOWER, towerCatches, type Catch } from './tower.ts';

interface Fix { platforms: Platform[]; vines: Vine[]; floorY: number; width: number; gaps: Array<{ x0: number; x1: number; y: number }>; levels: number[]; sealed: number[]; keepOut: Array<{ x0: number; x1: number; y0: number; y1: number }>; turns: Array<{ id: number; from: number; to: number }> }
const read = (file: string): Fix => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));
/** each fixture, its bank's top and how far the bank's end lies from the side it faces */
const CASES: ReadonlyArray<{ name: string; fix: Fix; bankY: number; fromSide: number }> = [
  { name: "the kit's 3-1 Easy 2", fix: read('./towerWallOn.fixture.json'), bankY: 2661, fromSide: 146 },
  { name: "3-1's list entry 79, Easy", fix: read('./towerWallOn.entry79.fixture.json'), bankY: 2679, fromSide: 147 },
];
/** the same tower seen in a mirror: every piece, vine and gap reflected across the middle */
const mirror = (d: Fix): Fix => ({
  ...d,
  platforms: d.platforms.map((p) => ({ ...p, x: d.width - p.x - p.width })),
  vines: d.vines.map((v) => ({ ...v, x: d.width - v.x })),
  gaps: d.gaps.map((g) => ({ ...g, x0: d.width - g.x1, x1: d.width - g.x0 })),
  keepOut: d.keepOut.map((k) => ({ ...k, x0: d.width - k.x1, x1: d.width - k.x0 })),
});
const lay = (d: Fix): Catch[] => {
  const lv = new Map(d.platforms.map((p, k) => [p.id, d.levels[k]]));
  const sealed = new Set(d.sealed);
  return towerCatches('down', d.platforms, d.vines, d.floorY, d.width, d.gaps, (p) => lv.get(p.id) ?? 0, (p) => sealed.has(p.id), d.keepOut, d.turns, 'easy');
};

for (const { name: fixture, fix: FIX, bankY: BANK_Y, fromSide: FROM_SIDE } of CASES) {
  for (const [name, d, side] of [['right', FIX, 1], ['left (mirrored)', mirror(FIX), -1]] as const) {
    test(`going down, an end no catch fits under, ${FROM_SIDE} px from the ${name} side, runs on into that wall (R-165.668, ${fixture})`, () => {
      const bank = d.platforms.find((p) => p.y === BANK_Y && p.width > 200 && (side > 0 ? d.width - (p.x + p.width) : p.x) === FROM_SIDE);
      assert.ok(bank, `the fixture holds the bank ${FROM_SIDE} px from the side`);
      // (the shape the defect is: past rule 1's reach (wall+40), and its end open before any catch)
      assert.ok(FROM_SIDE > TOWER.wall + 40 - 24 && FROM_SIDE <= TOWER.catchW);
      assert.ok(openEnds(d.platforms, d.floorY, TOWER.see, d.width).some((o) => o.p === bank && (side > 0 ? o.x > bank.x + bank.width : o.x < bank.x)), 'the bank end is open on the raw lay');
      let cs: Catch[] = [];
      assert.doesNotThrow(() => { cs = lay(d); }, 'the lay refuses the roll for a blind end');
      // (the run-on: level with the bank, from its end to the wall)
      const on = cs.find((c) => c.y === BANK_Y && (side > 0 ? c.x <= bank!.x + bank!.width && c.x + c.w >= d.width : c.x <= 0 && c.x + c.w >= bank!.x));
      assert.ok(on, `the bank's end runs on into the ${name} wall at its own height; laid at y ${BANK_Y}: ${JSON.stringify(cs.filter((c) => c.y === BANK_Y))}`);
    });
  }

  test(`an end further than a catch's width from the side is never run on into the wall by rule 4d (the reach is TOWER.catchW; ${fixture})`, () => {
    // (the same tower with the bank pulled 40 px further from the side than a catch's width: no run-on of more than TOWER.catchW is laid
    //  level with it to the wall)
    const d: Fix = JSON.parse(JSON.stringify(FIX));
    const bank = d.platforms.find((p) => p.y === BANK_Y && p.width > 200 && d.width - (p.x + p.width) === FROM_SIDE)!;
    bank.width -= TOWER.catchW + 40 - FROM_SIDE;
    let cs: Catch[] = [];
    try { cs = lay(d); } catch { /* (refused by name is allowed: the rule only must not lay the long run-on) */ }
    assert.ok(!cs.some((c) => c.y === BANK_Y && c.x <= bank.x + bank.width + 1 && c.x + c.w >= d.width && c.w > TOWER.catchW), 'no run-on longer than a catch reaches the wall');
  });

  // THE HEAD-ROOM RULE, DIRECT (ENG-REDS 12-04, landed ENG-31FIX 12-05): no catch may lie closer than his body under a tall piece's
  // underside (tower.ts cramped, `under`). On the kit's fixture the base lay bridged 975 px of wood x 281-1256 at y 2948, 33 px under
  // the banks' undersides; both fixtures hold tall pieces (the old banks 254 px, today's 90 px).
  for (const [name, d] of [['as dumped', FIX], ['mirrored', mirror(FIX)]] as const) {
    test(`no catch is laid closer than his body under a tall piece's underside (${fixture}, ${name})`, () => {
      const cs = lay(d);
      const tall = d.platforms.filter((p) => p.type === 'solid' && p.height > 24);
      assert.ok(tall.length >= 3, 'the fixture holds its tall banks');
      const BODY = 48 + 12; // (tower.ts BODY_H and its 12 px of air: HEAD less a bough's own 24 px)
      const bad = cs.flatMap((c) => tall.filter((p) => p.x < c.x + c.w && p.x + p.width > c.x && c.y > p.y + 1 && c.y - (p.y + p.height) < BODY).map((p) => `catch x ${c.x}-${c.x + c.w} y ${c.y} under piece #${p.id} (underside y ${p.y + p.height})`));
      assert.deepEqual(bad, []);
    });
  }
}
