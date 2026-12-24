/** THE HAND HOLDS WHAT HE DUG (dugHall.ts, ENG-W6LIGHTS): every corner a dig can have, both ways round, on the real engine by thumb alone; and no dig traps him. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { DUG_ROW, DUG_TOY, dugLayout } from './direct/dugHarness.ts';
import { DUG, dugFaults, dugRoad, leftOf, nodeKey, topOf, type DugHall, type DugHold, type DugNode } from './dugHall.ts';
import { HANG_DROP } from './rope.ts';
import { setDifficulty } from './difficulty.ts';
import { playStep, whereNow } from '../../tools/inspect/dugPlay.ts';

function onHall<T>(rows: readonly string[], fn: (h: DugHall) => T): T {
  const lay = dugLayout(rows);
  DIRECT_LEVELS[DUG_TOY] = { id: DUG_TOY, layouts: [{ normal: lay, easy: lay }] };
  try { return withFixtureConfig(threadFixtureLevel(DUG_TOY), () => fn({ x0: DUG_ROW.x0, y: DUG_ROW.y, rows })); } finally { delete DIRECT_LEVELS[DUG_TOY]; }
}
/** set on a side of the hall, `off` px from its middle, as the engine itself has him there */
function put(h: DugHall, r: RealPlay, q: DugNode, off = 0) {
  const X = leftOf(h, q.c), Y = topOf(h, q.r), p = r.p, e = r.e as unknown as { dugHold: DugHold | null; dugFrom: unknown; standingOnId: number };
  Object.assign(p, { vx: 0, vy: 0, grounded: false, climbing: false, hanging: false });
  e.dugHold = null; e.dugFrom = null;
  if (q.s === 'F') { p.x = X + 160 + off; p.y = Y + 139; for (let i = 0; i < 4; i++) r.frame({}); return; }
  const d = q.s === 'R' ? 1 : -1, s: DugHold = q.s === 'C' ? { on: 'roof', d: 1, hx: X + 160 + off, hy: Y, fresh: true } : { on: 'wall', d, hx: d > 0 ? X + 320 : X, hy: Y + 20, fresh: true };
  e.dugHold = s;
  p.x = q.s === 'C' ? s.hx : s.hx - d * DUG.body; p.y = s.hy + HANG_DROP;
  p.hanging = q.s === 'C'; p.climbing = q.s !== 'C';
  e.dugFrom = { x: p.x, y: p.y };
}
/** the four squares at a corner, each grown to nine, in a hall whose side shafts and foot join every hollow to the air: UL UR / LL LR, '.' or '#' */
const cornerHall = (q: string): string[] => ['........', ...[0, 1, 2].map(() => `.${q[0].repeat(3)}${q[1].repeat(3)}.`), ...[0, 1, 2].map(() => `.${q[2].repeat(3)}${q[3].repeat(3)}.`), '........'];
/** the ways past the corner in one air: each run of hollow squares round it, from the side it begins at to the side it ends at */
function arcs(q: string): Array<[DugNode, DugNode]> {
  // (round the corner clockwise: UL, UR, LR, LL; the corner is where columns 3|4 and rows 3|4 meet)
  const sq = [{ c: 3, r: 3, k: 0 }, { c: 4, r: 3, k: 1 }, { c: 4, r: 4, k: 3 }, { c: 3, r: 4, k: 2 }], air = sq.map((s) => q[s.k] === '.'), out: Array<[DugNode, DugNode]> = [];
  // (the side of square i that faces the square before it, and the one that faces the next)
  const before = ['F', 'L', 'C', 'R'] as const, after = ['R', 'F', 'L', 'C'] as const;
  for (let i = 0; i < 4; i++) {
    if (!air[i] || air[(i + 3) % 4]) continue;
    let j = i; while (air[(j + 1) % 4]) j = (j + 1) % 4;
    out.push([{ c: sq[i].c, r: sq[i].r, s: before[i] }, { c: sq[j].c, r: sq[j].r, s: after[j] }]);
  }
  return out;
}
test('every corner there can be: the four squares that meet there, all sixteen, each way past it walked both ways round on the real engine by thumb alone, both settings, through the phone\'s own touch layer and without it', () => {
  let walks = 0;
  const bad: string[] = [];
  for (const [set, touch] of [['normal', true], ['easy', true], ['normal', false]] as const) {
    setDifficulty(set);
    for (let m = 0; m < 16; m++) {
      const q = [0, 1, 2, 3].map((k) => (m >> k & 1 ? '#' : '.')).join('');
      onHall(cornerHall(q), (h) => {
        assert.deepEqual(dugFaults(h), []);
        for (const [a, b] of arcs(q)) for (const [from, to] of [[a, b], [b, a]]) {
          const r = new RealPlay(DUG_TOY, 1);
          if (touch) r.useRealInput();
          put(h, r, from);
          assert.equal(nodeKey(whereNow(h, r) ?? { c: -9, r: 0, s: 'F' }), nodeKey(from), `${q}: he begins on ${nodeKey(from)}`);
          const g = playStep(h, r, to);
          walks++;
          if (!g.ok) bad.push(`${set}${touch ? ' touch' : ''} ${q}: ${nodeKey(from)} to ${nodeKey(to)}: ${g.why}`);
        }
      });
    }
  }
  setDifficulty('normal');
  assert.equal(walks, 96, 'sixteen ways past a corner, both ways round, three times');
  assert.deepEqual(bad, []);
});

test('at a floor\'s very end, his heels alone on it, the thumb down takes him over; under a low roof he walks along as ever, and only a flick up has him take it; let go, it does not take him back', () => {
  setDifficulty('normal');
  onHall(['.........', '.########', '...######', '##.....##', '#########', '#########'], (h) => {
    const r = new RealPlay(DUG_TOY, 1), hold = () => (r.e as unknown as { dugHold: DugHold | null }).dugHold;
    r.useRealInput();
    // (square 1,2 has a floor and a roof; its floor ends where column 2 goes on down)
    put(h, r, { c: 1, r: 2, s: 'F' }, 60);
    for (let i = 0; i < 40; i++) { r.frame({ left: i > 20, right: i <= 20 }); assert.equal(hold(), null, 'walking under it he holds nothing'); }
    put(h, r, { c: 1, r: 2, s: 'F' });
    r.frame({ press: true, jump: true });
    for (let i = 0; i < 12 && !hold(); i++) r.frame({ jump: true });
    assert.equal(hold()?.on, 'roof', 'a flick up, and he has it');
    for (let i = 0; i < 12; i++) r.frame({});
    for (let i = 0; i < 40 && !r.p.grounded; i++) r.frame({ down: i < 5 });
    assert.ok(r.p.grounded && !hold(), 'let go, he is on the floor');
    for (let i = 0; i < 10; i++) { r.frame({}); assert.equal(hold(), null); }
    // (his hands come up to a roof with the thumb off the glass, off some other jump: it is not taken)
    Object.assign(r.p, { y: topOf(h, 2) + 100, vy: -260, grounded: false });
    for (let i = 0; i < 10; i++) { r.frame({}); assert.equal(hold(), null, 'nobody asked for the roof'); }
    // (a leap off a wall and the thumb straight back toward it: he is off it, and comes back to it only when it has let him go)
    put(h, r, { c: 6, r: 3, s: 'R' });
    r.frame({ right: true }); for (let i = 0; i < 10; i++) r.frame({ right: true });
    r.frame({});
    r.frame({ press: true, jump: true });
    let off = 0; while (off < 60 && !hold()) { off++; r.frame({ right: true, jump: off < 4 }); }
    assert.ok(off >= 9, `off the wall ${off} frames`);
    put(h, r, { c: 1, r: 2, s: 'F' });
    const lip = leftOf(h, 2);
    r.p.x = lip + 12; for (let i = 0; i < 3; i++) r.frame({});
    assert.ok(r.p.grounded, 'his middle is over the hole, his heels on the floor');
    for (let i = 0; i < 30 && !hold(); i++) r.frame({ down: true });
    assert.equal(hold()?.on, 'wall', 'over the end, onto its side');
  });
});
test('a hall that cannot be is refused in words; the check on his dig says where a dig would trap a hand that cannot hold a roof, or two pieces', () => {
  const hall = (rows: string[]): DugHall => ({ x0: 0, y: 0, rows });
  assert.match(dugFaults(hall(['...', '###', '#.#', '###'])).join(), /column 1, row 2 is joined to nothing he dug from/);
  assert.match(dugFaults(hall(['..#', '###'])).join(), /row 0 is the hall's own air/);
  assert.match(dugFaults(hall(['...', '#x#'])).join(), /rows of the same length/);
  // (down a shaft and along under the hall, the shaft's own floor gone from under it: only the roof leads back)
  const h = hall(['....', '#.##', '#..#', '#..#', '#..#', '####']);
  assert.equal(dugRoad(h, { c: 2, r: 4 }), '');
  assert.match(dugRoad(hall(['.....', '#.###', '#...#', '##..#', '#...#', '#.###', '#####']), undefined, { wall: true, roof: false, inner: true, outer: true }), /no way back to the hall/);
});
