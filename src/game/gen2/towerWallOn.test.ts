/**
 * R-165.668 (KIT-W3a-ak 12-02; ENG-EASY31-a): on Easy, 3-1's thorn storey's exit was a blind running walk-off. Easy's wider pads left the
 * bank's end 146 px from the tower's side (Normal 115), past rule 1's reach (wall+40: an end run on into the wall), and the bank's body
 * under it cramped every catch, so the end stayed open (511 px blind). Rule 4d (tower.ts toWall): an end no bough fits under, within a
 * catch's width of the side it faces, runs on into that wall at its own height.
 * The fixture is the REAL input of towerCatches on the kit's 3-1 Easy roll 2 (origin/t-kit-w3a 708789804 + t-eng-w3 1451a3bfa, the call
 * that refused it), dumped by hand from the pipeline; mirrored, it is the same shape on the left side.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import '../headlessDom.ts';
import type { Platform, Vine } from '../types.ts';
import { openEnds, TOWER, towerCatches, type Catch } from './tower.ts';

interface Fix { platforms: Platform[]; vines: Vine[]; floorY: number; width: number; gaps: Array<{ x0: number; x1: number; y: number }>; levels: number[]; sealed: number[]; keepOut: Array<{ x0: number; x1: number; y0: number; y1: number }>; turns: Array<{ id: number; from: number; to: number }> }
const FIX: Fix = JSON.parse(readFileSync(new URL('./towerWallOn.fixture.json', import.meta.url), 'utf8'));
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
/** the bank: the piece whose end was left open, and that end */
const BANK_Y = 2661;

for (const [name, d, side] of [['right', FIX, 1], ['left (mirrored)', mirror(FIX), -1]] as const) {
  test(`going down, an end no catch fits under, 146 px from the ${name} side, runs on into that wall (R-165.668, the kit's 3-1 Easy 2)`, () => {
    const bank = d.platforms.find((p) => p.y === BANK_Y && p.width > 200 && (side > 0 ? d.width - (p.x + p.width) : p.x) === 146);
    assert.ok(bank, 'the fixture holds the bank 146 px from the side');
    // (the shape the defect is: past rule 1's reach (wall+40), and its end open before any catch)
    assert.ok(146 > TOWER.wall + 40 - 24 && 146 <= TOWER.catchW);
    assert.ok(openEnds(d.platforms, d.floorY, TOWER.see, d.width).some((o) => o.p === bank && (side > 0 ? o.x > bank.x + bank.width : o.x < bank.x)), 'the bank end is open on the raw lay');
    let cs: Catch[] = [];
    assert.doesNotThrow(() => { cs = lay(d); }, 'the lay refuses the roll for a blind end');
    // (the run-on: level with the bank, from its end to the wall)
    const on = cs.find((c) => c.y === BANK_Y && (side > 0 ? c.x <= bank!.x + bank!.width && c.x + c.w >= d.width : c.x <= 0 && c.x + c.w >= bank!.x));
    assert.ok(on, `the bank's end runs on into the ${name} wall at its own height; laid at y ${BANK_Y}: ${JSON.stringify(cs.filter((c) => c.y === BANK_Y))}`);
  });
}

test('an end further than a catch\'s width from the side is never run on into the wall by rule 4d (the reach is TOWER.catchW)', () => {
  // (the same tower with the bank pulled 40 px further from the side than a catch's width: no run-on of more than TOWER.catchW is laid
  //  level with it to the wall)
  const d: Fix = JSON.parse(JSON.stringify(FIX));
  const bank = d.platforms.find((p) => p.y === BANK_Y && p.width > 200 && d.width - (p.x + p.width) === 146)!;
  bank.width -= TOWER.catchW + 40 - 146;
  let cs: Catch[] = [];
  try { cs = lay(d); } catch { /* (refused by name is allowed: the rule only must not lay the long run-on) */ }
  assert.ok(!cs.some((c) => c.y === BANK_Y && c.x <= bank.x + bank.width + 1 && c.x + c.w >= d.width && c.w > TOWER.catchW), 'no run-on longer than a catch reaches the wall');
});
