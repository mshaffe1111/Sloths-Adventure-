/** THE HAND HOLDS WHAT HE DUG (dugHall.ts, ENG-W6LIGHTS): every corner a dig can have, both ways round, on the real engine by thumb alone; and no dig traps him. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { DUG_ROW, DUG_TOY, dugLayout, FALLEN_TOY, fallLayout, FIRST_FALLS, DEEP_FALLS, JOIN_TOY, joinLayout } from './direct/dugHarness.ts';
import type { DugHallPiece } from './pieces/dugHallPiece.ts';
import { DUG, dugFaults, dugRoad, fallen, FALLS, hallOf, SILL, thinOf, wholeHall, without, type DugFalls, leftOf, nodeKey, topOf, type DugHall, type DugHold, type DugNode } from './dugHall.ts';
import { HANG_DROP } from './rope.ts';
import { setDifficulty } from './difficulty.ts';
import { playStep, roadTo, whereNow } from '../../tools/inspect/dugPlay.ts';
import { DIG_PLANS, digThen, pieceOf } from '../../tools/inspect/digThen.ts';
import { play } from '../../tools/difficulty/digHand.ts';
import { fallsOf, joinFaults } from './dugFrom.ts';
import { DIG_DEEP, DIG_FIRST, DIG_SECOND } from './pictures/dig.ts';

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
  assert.match(dugRoad(hall(['.....', '#.###', '#...#', '##..#', '#...#', '#.###', '#####']), undefined, { wall: true, roof: false, inner: true, outer: true }), /no way back to the sill/);
});

// ───────────── the hall that falls where he dug (pieces/dugHallPiece.ts)
const xy = (list: ReadonlyArray<readonly [number, number]>) => list.map(([x, y]) => ({ x, y }));
const falling = <T>(falls: DugFalls, fn: (r: RealPlay, w: DugHallPiece) => T, set: 'normal' | 'easy' = 'normal'): T => {
  setDifficulty(set);
  const lay = falls.squares ? fallLayout(falls) : joinLayout();
  DIRECT_LEVELS[FALLEN_TOY] = { id: FALLEN_TOY, layouts: [{ normal: lay, easy: lay }] };
  try { return withFixtureConfig(threadFixtureLevel(FALLEN_TOY), () => { const r = new RealPlay(FALLEN_TOY, 1); return fn(r, (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'dugHall') as unknown as DugHallPiece); }); } finally { delete DIRECT_LEVELS[FALLEN_TOY]; setDifficulty('normal'); }
};
const mode = (w: DugHallPiece): string => w.mode;
const things0 = (r: RealPlay): Array<{ type: string; x: number; y: number; collected: boolean }> => (r.e as unknown as { currentStage: { collectibles: Array<{ type: string; x: number; y: number; collected: boolean }> } }).currentStage.collectibles;
/** onto the sill and through the fall */
function stepOut(r: RealPlay, w: DugHallPiece): number {
  Object.assign(r.p, { x: w.hall.x0 - 60, y: w.hall.y - 4, vx: 0, vy: 0, grounded: false });
  for (let i = 0; i < 120 && mode(w) === 'whole'; i++) r.frame({ right: true });
  assert.equal(mode(w), 'breath');
  let f = 0; const x = r.p.x;
  for (; f < 400 && mode(w) !== 'open'; f++) { r.frame({ right: f % 20 > 3, press: f === 9, jump: f === 9 }); assert.ok(Math.abs(r.p.x - x) < 3 && r.p.grounded, `he stands still while it falls (${r.p.x - x})`); }
  return f / 30;
}
test('he steps out on the sill: whole till then; a breath, and it falls out where he dug, and nowhere else; he is held under 5 s and no thumb shortens the breath; both settings', () => {
  for (const set of ['normal', 'easy'] as const) falling(FIRST_FALLS, (r, w) => {
    assert.deepEqual([...w.hall.rows], wholeHall(9, 8));
    const s = stepOut(r, w);
    assert.ok(s >= FALLS.breath[set] - 0.1 && s < 5, `${set}: ${s.toFixed(1)} s`);
    const want = hallOf([...FIRST_FALLS.squares!, { x: 8, y: 6 }], 9, 9); // (and the way out, through the last bay)
    assert.deepEqual([...w.hall.rows], want);
    assert.equal(w.opened, false);
    // (the stage's own blocks are that hall: every square asked at its middle)
    const solid = (x: number, y: number) => r.platforms.some((q) => q.type === 'solid' && !q.broken && x > q.x && x < q.x + q.width && y > q.y && y < q.y + q.height);
    for (let c = 0; c < 9; c++) for (let k = 1; k < 9; k++) assert.equal(solid(leftOf(w.hall, c) + 160, topOf(w.hall, k) + 70), want[k][c] === '#', `square ${c}, ${k}`);
  }, set);
});
test('the first hall by thumb alone: from the sill down his own shaft and along his own tunnel to the door, and it is the way out', () => {
  falling(FIRST_FALLS, (r, w) => {
    r.useRealInput();
    stepOut(r, w);
    const { c, r: row } = FIRST_FALLS.door, road = roadTo(w.hall, whereNow(w.hall, r)!, (q) => q.c === c && q.r === row && q.s === 'F', false)!;
    for (const s of road) { const g = playStep(w.hall, r, s.to); assert.ok(g.ok, g.why); }
    let won = false; for (let i = 0; i < 400 && !won; i++) { r.frame({ right: true }); won = (r.e as unknown as { exitOn: boolean }).exitOn; }
    assert.ok(won, 'out by the door');
  });
});
test('a thin bay: whole till he treads on it; a breath after, it goes, blocks and all, and what stood on it; a hand that keeps going is over it in time; put back, it is there again, and what fell is lost', () => {
  const thinFalls: DugFalls = { squares: xy([[1, 1], [1, 2], [2, 2], [3, 2], [4, 2], [4, 3]]), door: { c: 4, r: 3 }, stands: [null, null, 'petal', 'heart', null, 'petal', null, null, null] };
  falling(thinFalls, (r, w) => {
    const things = things0(r).filter((q) => q.type === 'flower' || q.type === 'heart'), at = (c: number) => things.find((q) => Math.abs(q.x - leftOf(w.hall, c) - 160) < 2)!;
    assert.equal(things.length, 3);
    stepOut(r, w);
    assert.deepEqual([...w.thin.keys()], [2, 3, 4]);
    assert.ok(!at(2).collected && !at(3).collected && !at(5).collected, 'nothing stood on what went');
    // (he runs over all three)
    r.safe = true;
    put(w.hall, r, { c: 5, r: 0, s: 'F' }); at(5).collected = false;
    for (let i = 0; i < 240 && r.p.x > leftOf(w.hall, 2) + 20; i++) { r.frame({ left: true }); assert.ok(r.p.y <= w.hall.y + 2, `running he is never dropped (x ${Math.round(r.p.x)})`); }
    for (let i = 0; i < 90; i++) r.frame({});
    assert.ok([...w.thin.values()].every((q) => q.gone), 'all three went, each a breath after his tread');
    assert.equal(w.hall.rows[1], '#....####');
    assert.ok(r.p.y > w.hall.y + 100, 'he stopped, and went down with it');
    w.respawn();
    assert.equal(w.hall.rows[1], '#.#######', 'put back, the thin floor is whole');
    assert.deepEqual([...w.thin.values()].map((q) => q.t), [-1, -1, -1]);
  });
  // (what stands on a bay he hollowed is lost as it falls; one he left alone is not)
  falling({ ...thinFalls, squares: [...thinFalls.squares!, { x: 2, y: 1 }] }, (r, w) => { stepOut(r, w); for (let i = 0; i < 45; i++) r.frame({}); const t = things0(r).filter((q) => q.type === 'flower' || q.type === 'heart').map((q) => [Math.floor((q.x - w.hall.x0) / 320), q.collected]); assert.deepEqual(t, [[2, true], [3, false], [5, false]]); });
});
test('a fall of more than three rows costs a heart on Normal and nothing on Easy; three rows cost nothing; the rock that goes from under his hand lets him go', () => {
  const deep: DugFalls = { squares: xy([[1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [2, 6], [3, 1], [3, 2], [3, 3], [2, 3]]), door: { c: 2, r: 6 } };
  for (const set of ['normal', 'easy'] as const) for (const [c, costs] of [[1, set === 'normal' ? 1 : 0], [3, 0]] as const) falling(deep, (r, w) => {
    stepOut(r, w);
    r.safe = false; r.p.invincibleTimer = 0;
    const hp = r.p.hp;
    Object.assign(r.p, { x: leftOf(w.hall, c) + 160, y: w.hall.y - 40, vx: 0, vy: 0, grounded: false }); // (off a hop)
    for (let i = 0; i < 90; i++) r.frame({});
    assert.ok(r.p.grounded, `${set}, column ${c}: he is down`);
    assert.equal(hp - r.p.hp, costs, `${set}, column ${c}`);
  }, set);
  // (he hangs under a thin bay as it goes)
  falling({ squares: xy([[1, 1], [1, 2], [2, 2]]), door: { c: 2, r: 2 } }, (r, w) => {
    stepOut(r, w);
    put(w.hall, r, { c: 2, r: 2, s: 'C' });
    for (let i = 0; i < 5; i++) r.frame({});
    assert.equal(r.p.hanging, true);
    w.thin.get(2)!.t = FALLS.breath.normal;
    for (let i = 0; i < 3; i++) r.frame({});
    assert.equal(!!r.p.hanging, false, 'nothing to hold any more');
  });
});
test('whatever he dug, the hall it leaves has a road, before its thin floor goes and after; one that had none is opened down the door\'s own column, and says so', () => {
  let x = 7; const rnd = () => (x = (x * 48271) % 2147483647) / 2147483647;
  for (let k = 0; k < 400; k++) {
    let c = Math.floor(rnd() * 8) + 1, r = 1; const sq: Array<[number, number]> = [[c, 1]];
    for (let i = 0; i < 10 + rnd() * 60; i++) { const [a, b] = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const)[Math.floor(rnd() * 4)]; if (c + a < 0 || c + a > 8 || r + b < 1 || r + b > 8 || (c + a === SILL && r + b === 1)) continue; c += a; r += b; sq.push([c, r]); }
    const h: DugHall = { x0: 0, y: 0, rows: wholeHall(9, 8), falls: { squares: xy(sq), door: { c, r } } }, g = fallen(h);
    if (g.opened) assert.match(g.why, /no way to the door/, 'only a door in mid-air, off every wall');
    for (const q of [g.hall, without(g.hall, thinOf(g.hall))]) assert.doesNotMatch(dugRoad(q), /./, `dig ${k}`);
  }
  // (its thin floor goes at both sides of the middle, and that hangs free with the door's square on it: the way out is still his, from its other end)
  const rows = ['.........', '#.#######', '...#####.', '##.###...', '##..#....', '##.......', '##..###..', '######...', '#######..'], sq = rows.flatMap((q, r) => (r ? [...q].flatMap((k, c) => (k === '.' ? [[c, r] as const] : [])) : []));
  const free = fallen({ x0: 0, y: 0, rows: wholeHall(9, 8), falls: { squares: xy(sq), door: { c: 6, r: 3 } } });
  assert.deepEqual([free.opened, thinOf(free.hall)], [false, [2, 8]]);
  assert.match(dugRoad(without(free.hall, [2, 8]), { c: 6, r: 3 }), /no way to the door/);
  assert.equal(dugRoad(without(free.hall, [2, 8]), { c: 9, r: 3 }), '');
  // (the sill is rock, dig it or not)
  assert.equal(fallen({ x0: 0, y: 0, rows: wholeHall(9, 8), falls: { squares: xy([[0, 1], [1, 1], [1, 2], [0, 2]]), door: { c: 1, r: 2 } } }).hall.rows[1][SILL], '#');
  // (a door his dig never came to)
  const off = fallen({ x0: 0, y: 0, rows: wholeHall(9, 8), falls: { squares: xy([[1, 1]]), door: { c: 6, r: 4 } } });
  assert.ok(off.opened && /not in his dig/.test(off.why) && dugRoad(off.hall, { c: 6, r: 4 }) === '');
});
test('no list yet: the hall stands, however often he treads on the sill; the picture hands his squares over, and it falls by them; a list that comes late changes nothing; a room beside the door never opened: its column is opened down to it', () => {
  falling({ rock: FIRST_FALLS.rock, door: FIRST_FALLS.door }, (r, w) => {
    Object.assign(r.p, { x: w.hall.x0 - 60, y: w.hall.y - 4, vx: 0, vy: 0, grounded: false });
    for (let i = 0; i < 150; i++) r.frame({ right: i < 40 });
    assert.equal(mode(w), 'whole');
    assert.ok(r.p.x > w.hall.x0 + 100, 'he walks about on it');
    // (he left the right hand room shut: H6 is in no list)
    w.give(FIRST_FALLS.squares!.filter((q) => !(q.y === 6 && q.x > 5)));
    stepOut(r, w);
    assert.equal(w.opened, true);
    assert.deepEqual([1, 2, 3, 4, 5, 6].map((k) => w.hall.rows[k][7]), ['.', '.', '.', '.', '.', '.']);
    const is = [...w.hall.rows];
    w.give([{ x: 1, y: 1 }]);
    for (let i = 0; i < 90; i++) r.frame({});
    assert.deepEqual([...w.hall.rows], is);
  });
});
test('he comes out of the picture standing still on the sill: handed the list there, it falls without a step from him', () => {
  for (const at of [70, 250]) falling({ rock: FIRST_FALLS.rock, door: FIRST_FALLS.door }, (r, w) => {
    Object.assign(r.p, { x: w.hall.x0 + at, y: w.hall.y - 4, vx: 0, vy: 0, grounded: false });
    for (let i = 0; i < 30; i++) r.frame({});
    assert.equal(mode(w), 'whole');
    w.give(FIRST_FALLS.squares!);
    for (let i = 0; i < 3; i++) r.frame({});
    assert.equal(mode(w), 'breath', `${at} px into the sill`);
    for (let i = 0; i < 300 && mode(w) !== 'open'; i++) r.frame({});
    assert.equal(mode(w), 'open');
  });
});

// ───────────── dig, then walk what you dug (dugFrom.ts, with ENG-W7DIG's carvings)
test('he digs it, and it falls: the three real carvings by thumb on the engine; the hall is what he dug, square by square; his hands are his again in time; by thumb alone back to his carving and out by the door', () => {
  for (const { name, kind, plan } of DIG_PLANS) for (const set of ['normal', 'easy'] as const) {
    setDifficulty(set);
    const lay = joinLayout(kind);
    DIRECT_LEVELS[JOIN_TOY] = { id: JOIN_TOY, layouts: [{ normal: lay, easy: lay }] };
    try {
      withFixtureConfig(threadFixtureLevel(JOIN_TOY), () => {
        const r = new RealPlay(JOIN_TOY, 1), g = digThen(r, plan), w = pieceOf<DugHallPiece>(r, 'dugHall'), h = w.hall, f = h.falls!;
        assert.equal(g.why, '', `${name}, ${set}`);
        assert.ok(g.held < 5, `${name}, ${set}: ${g.held.toFixed(1)} s from his last square till he may go`);
        assert.ok(g.held > FALLS.breath[set] + FALLS.near + FALLS.go + FALLS.hold + FALLS.back - 0.15, `${name}, ${set}: ${g.held.toFixed(1)} s: a whole breath and the whole fall, his picture grown onto the hall`);
        assert.equal(w.opened, false);
        const his = new Set(g.game.squares.map((q) => `${q.x},${q.y}`));
        for (let c = 0; c < 9; c++) for (let k = 1; k < 9; k++) if (!(k === f.door.r && c > f.door.c)) assert.equal(h.rows[k][c] === '.', his.has(`${c},${k}`) && !(c === SILL && k === 1), `${name}: square ${c}, ${k}`);
        r.safe = true; r.useRealInput();
        const go = (goal: (q: DugNode) => boolean, where: string) => {
          // (a thin bay may go from under him on the way: he plans again from where he is)
          let why = 'never there';
          for (let n = 0; n < 12 && why; n++) {
            for (let k = 0; k < 60 && !whereNow(h, r); k++) r.frame({});
            const road = roadTo(h, whereNow(h, r)!, goal)!;
            assert.ok(road, `${name}: no road to ${where} from ${whereNow(h, r) ? nodeKey(whereNow(h, r)!) : "the air"} (${Math.round(r.p.x)}, ${Math.round(r.p.y)})\n${h.rows.join("\n")}`);
            why = ''; for (const s of road) if (!s.drop) { const q = playStep(h, r, s.to); if (!q.ok) { why = q.why ?? '?'; break; } } else for (let k = 0; k < 200; k++) { const q = whereNow(h, r); if (q && nodeKey(q) === nodeKey(s.to)) break; r.frame(q && q.s === 'C' ? { down: k % 6 < 3 } : q && q.s !== 'F' ? { press: k % 10 === 0, jump: true, ...(q.s === 'R' ? { left: true } : { right: true }) } : {}); }
          }
          assert.equal(why, '', `${name}, to ${where}`);
        };
        go((q) => q.c === 9 && q.r === f.door.r, 'the way out');
        go((q) => q.c === SILL && q.r === 0, 'his carving');
        go((q) => q.c === 9 && q.r === f.door.r, 'the way out, again');
        let won = false; for (let i = 0; i < 500 && !won; i++) { const q = whereNow(h, r); r.frame(q && q.s === 'C' ? { down: i % 6 < 3 } : { right: true }); won = (r.e as unknown as { exitOn: boolean }).exitOn; }
        assert.ok(won, `${name}: out by the door`);
      });
    } finally { delete DIRECT_LEVELS[JOIN_TOY]; setDifficulty('normal'); }
  }
});
test('whatever a human hand digs in the three carvings, the hall it leaves has a road to the door and back to the carving, thin floor or none; and a carving and its hall that do not belong together are refused in words', () => {
  let n = 0;
  for (const [kind, spec, how] of [['dig', DIG_FIRST, 'short'], ['dig-second', DIG_SECOND, 'short'], ['dig-deep', DIG_DEEP, 'short'], ['dig-deep', DIG_DEEP, 'neat'], ['dig-deep', DIG_DEEP, 'greedy']] as const) for (const who of ['sure', 'ordinary', 'child'] as const) for (let k = 1; k <= 20; k++) {
    const p = play(spec, who, k, 240, how);
    if (!p.done) continue;
    const g = fallen({ x0: 0, y: 0, rows: wholeHall(9, 8), falls: { ...fallsOf(kind), squares: p.squares } });
    n++; assert.equal(g.why, '', `${kind}, ${who} ${k}\n${g.hall.rows.join('\n')}`);
  }
  assert.ok(n > 280, `${n} digs`);
  const h: DugHall = { x0: 0, y: 1000, rows: wholeHall(9, 8), falls: fallsOf('dig-deep') }, row = { x: 160, floor: 1000, kind: 'dig-deep', hall: true as const };
  assert.deepEqual(joinFaults([row], h), []);
  assert.deepEqual(fallsOf('dig-deep').door, DEEP_FALLS.door);
  assert.match(joinFaults([{ ...row, kind: 'dig' }], h).join(), /door or rock is not the carving's/);
  assert.match(joinFaults([{ ...row, kind: 'cross' }], h).join(), /no carving that is dug/);
  assert.match(joinFaults([{ ...row, x: 480 }], h).join(), /over the middle of the sill/);
  assert.match(joinFaults([row], undefined).join(), /no hall that falls/);
  assert.match(joinFaults([], h).join(), /it would stand for ever/);
  assert.match(joinFaults([row], { ...h, falls: { ...h.falls!, squares: [] } }).join(), /has its squares already/);
});
