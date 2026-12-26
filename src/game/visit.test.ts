/** SOMEBODY WHO KNOCKS (visit.ts; World 9's 9-9; ENG-W5D). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Visit, VISIT, visitFaults, type VisitEvent, type VisitHim, type VisitRow } from './visit.ts';

const F = 1000, ROW: VisitRow = { door: { x: 2000, top: F - 176 }, floor: F, guest: { x: 700, past: 900 }, twig: 1100, table: 1450 };
const him = (x: number, o: Partial<VisitHim> = {}): VisitHim => ({ x, y: F, facing: 1, grounded: true, ...o });
const play = () => { const v = new Visit(ROW), all: VisitEvent[] = []; return { v, all, at: (h: VisitHim, s = 1 / 30) => { for (let k = 0; k < Math.round(s * 30); k++) v.step(1 / 30, h, all); }, walk: (a: number, z: number) => { for (let x = a; x !== z; x += Math.sign(z - a) * Math.min(9, Math.abs(z - x))) v.step(1 / 30, him(x), all); v.step(1 / 30, him(z), all); }, tap: (h: VisitHim) => v.tap(h, all) }; };

test('a page comes out as he comes near; he walks over it and has it; a tap at the door gives it back, and nothing opens yet', () => {
  const p = play(); p.walk(1300, 1550); assert.equal(p.v.page, 'no'); p.at(him(1600), 1); assert.equal(p.v.page, 'lies');
  p.walk(1600, 1930); assert.equal(p.v.page, 'held');
  assert.equal(p.tap(him(1930)), true, 'no fist goes out'); p.at(him(1930), 1);
  assert.ok(p.v.page === 'in' && p.v.knocked < 0 && p.v.opened === 0);
});
test('WITH EMPTY HANDS HE KNOCKS: the speech falls down, it is quiet, and only then the door goes open; anywhere else, and with the page in his hand, a tap is no knock', () => {
  const p = play(); p.at(him(1600), 1); assert.equal(p.tap(him(1600)), false); assert.equal(p.v.knocked, -1);
  p.walk(1600, 1880); assert.equal(p.tap(him(1800)), true); assert.ok(p.v.page === 'lies' && p.v.count.puts === 1, 'laid down');
  p.at(him(1800), 1); assert.equal(p.v.page, 'lies', 'and not taken up again where he stands');
  // (it lies there, and he may knock all the same)
  p.v.pageX = 1700; assert.equal(p.tap(him(1930)), false, 'his own fist'); assert.equal(p.v.knocked, 0);
  p.at(him(1930), VISIT.opens - 0.2); assert.equal(p.v.opened, 0); assert.ok(p.all.includes('speech'));
  p.at(him(1930), 1); assert.equal(p.v.opened, 1);
  p.tap(him(1930)); assert.equal(p.v.count.knocks, 1, 'once');
});
const is = (v: Visit): string => v.guest.is;
test('THE ONE IN THE SOCK gets down once he is past, comes along, and at the door hops against it and looks at him, again and again, as long as his hands are empty; the door opens, and it is in his hand', () => {
  const p = play(); p.walk(600, 880); assert.equal(is(p.v), 'wall');
  p.walk(880, 1930); p.at(him(1930), 1); assert.ok(is(p.v) === 'comes' && Math.abs(p.v.guest.x - 1930) < 110, `${p.v.guest.x}`);
  p.at(him(1930), 6); assert.equal(p.v.count.butts, 0, 'not while he holds the page');
  p.tap(him(1930)); p.at(him(1930), 9); assert.ok(p.v.count.butts >= 3 && p.v.opened === 0, `${p.v.count.butts}, and that opens nothing`);
  p.tap(him(1930)); p.at(him(1930), 4); assert.equal(is(p.v), 'hand');
});
test('a row that cannot be played is said', () => {
  assert.deepEqual(visitFaults(ROW), []);
  assert.equal(visitFaults({ ...ROW, door: { x: 2000, top: F - 40 }, guest: { x: 700, past: 1990 }, table: 1900 }).length, 3);
});
