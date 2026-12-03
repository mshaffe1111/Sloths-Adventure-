// R-165.684 (ENG-WALL31-b; the lead's plan B and margin, 12-03): the wrong-OPEN band. walledEnd reads the fewest walls (HANG.fall), but
// the engine holds him further out on Easy, with the early help and just after a switch from Easy (3-1 layout 96 Normal: a 90 px block
// 33 px off drops a fresh Normal player and holds one just off Easy, flown: reference/qa-reports/ENG-WALL31-b/logs/
// bandfly-L96-after-easy-MERGE-3c3e152.txt), and wood 23-28 px past an end 9-12 px up catches his feet in his first falling frames. The
// lay keeps every end OUT of the band: a catch bough is trimmed or slid until the cause is clear by the band's edge plus one 30 fps frame
// of his top run speed, or the roll is refused by name. The toys are the two shapes of the 7 band ends found on 3-1 (a section's 90 px
// block beside a lay's catch bough: logs/whose-3-1-MERGE-3c3e152.txt), asserted by property, never by roll number (D151).
//   npx tsx --test src/game/gen2/towerBandEnds.test.ts
import test from 'node:test';
import assert from 'node:assert/strict';
import '../headlessDom.ts';
import type { Platform } from '../types.ts';
import { PHYS } from '../physics.ts';
import { BAND, HANG, walledEnd, bandEndMisses, mendBandEnds, type Catch } from './tower.ts';
import { WALL_HALF } from './landings.ts';

const FRAME = PHYS.maxRun / 30; // one 30 fps frame of his top run speed: 9.5 px (the lead's margin, 12-03)
const WALL_EDGE = WALL_HALF.px + HANG.off + FRAME; // a wall face nearer than this may hold him on some setting or help level: 44.3 px
// step-on wood nearer than its reach by rise may catch him (ENG-WALL31-e, the lead's ruling 3: was 2 x HANG.off + a frame, 41.2 px, for wood
// within 14 px up; now BAND.step by rise, the flown physics: wider at every rise and up to 20 px up, so these toys are TIGHTER, law 22)
const stepEdge = (q: Platform, y: number): number => (q.height >= 50
  ? (q.y + q.height > y + 2.8 - 44 ? Math.max(WALL_EDGE, BAND.step(y - q.y, true)) : BAND.step(y - q.y, true)) : BAND.step(y - q.y));
const block = (id: number, x0: number, x1: number, y: number): Platform => ({ id, x: x0, y, width: x1 - x0, height: 90, type: 'solid', style: 'moss_stone' }) as Platform;
const W = 1280;
/** the property: an end is OPEN on every setting (no wall face within WALL_EDGE over his body, no step-on wood within stepEdge) or
 *  WALLED on every setting (walledEnd at HANG.fall). Anything else is in the band */
const inBand = (P: readonly Platform[], end: number, dir: -1 | 1, y: number) => !walledEnd(P, end, dir, y)
  && P.some((q) => q.y < y - 8 && stepEdge(q, y) > 0 && (dir < 0 ? q.x + q.width > end - stepEdge(q, y) && q.x < end : q.x < end + stepEdge(q, y) && q.x + q.width > end));

// L55's shape: a section block 290-507 @10481 (90 px), the lay's catch bough's left end 34 px off it at 541 @10594
const P55 = [block(63, 290, 507, 10481)];
test('RED: a catch bough whose end stops 34 px from a 90 px block is in the band, named', () => {
  const cs: Catch[] = [{ x: 541, y: 10594, w: 180, level: 0 }];
  const m = bandEndMisses(P55, cs, W);
  assert.equal(m.length, 1, JSON.stringify(m));
  assert.match(m[0].line, /x 541 .*34 px/);
});
test('GREEN: the mend trims the bough until the block is WALL_EDGE clear; the other end and every other catch stay', () => {
  const cs: Catch[] = [{ x: 541, y: 10594, w: 180, level: 0 }, { x: 100, y: 10300, w: 120, level: 0 }];
  const out = mendBandEnds(P55, cs, W, []);
  const c = out[0];
  assert.equal(c.x + c.w, 721, 'the far end stays');
  assert.ok(c.x - 507 >= WALL_EDGE && c.x - 507 < WALL_EDGE + 3, `face ${c.x - 507} px`);
  assert.deepEqual(out[1], cs[1]);
  const built = [...P55, { id: -1, x: c.x, y: c.y, width: c.w, height: 24, type: 'solid' } as Platform];
  assert.equal(inBand(built, c.x, -1, c.y), false);
});
// L49's shape: a section block's right end 770 @7778, the lay's bough 23 px past it, 9 px up (793-973 @7769): the step-on band
const P49 = [block(52, 615, 770, 7778)];
test('RED then GREEN: a bough 23 px past a block end, 9 px up: named, then slid or trimmed its step reach by rise clear', () => {
  const cs: Catch[] = [{ x: 793, y: 7769, w: 180, level: 0 }];
  assert.equal(bandEndMisses(P49, cs, W).length, 1);
  const c = mendBandEnds(P49, cs, W, [])[0];
  assert.ok(c.x - 770 >= stepEdge({ ...P49[0], y: c.y, height: 24 } as Platform, 7778), `bough ${c.x - 770} px off, edge ${stepEdge({ ...P49[0], y: c.y, height: 24 } as Platform, 7778)}`);
});
// The 0-edge (ENG-WALL31-e, the lead's ask 12-03): wood his reach cannot catch (BAND.step 0: over CATCH_DROP + ASSIST.catchDrop up) is no
// cause, even lying over the end. The shape is the real one the first edit named (3-1 L2 Easy: a run end x 1051 @927, a catch bough 939-1119
// @753, 174 px over it): RED on a272ba7e1 (past by 0 matched it), GREEN on d581d2576.
test('RED then GREEN: a catch bough 174 px over a run end is no band cause (its step reach is 0), the lay unchanged', () => {
  const run = { id: 7, x: 800, y: 927, width: 251, height: 24, type: 'solid', style: 'moss_stone' } as Platform;
  const cs: Catch[] = [{ x: 939, y: 753, w: 180, level: 0 }];
  assert.equal(BAND.step(927 - 753), 0, 'the reach 174 px up');
  assert.deepEqual(bandEndMisses([run], cs, W), []);
  assert.equal(mendBandEnds([run], cs, W, [])[0], cs[0], 'the bough is returned unchanged');
});
