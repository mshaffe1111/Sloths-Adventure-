/** THE HAND HOLDS WHAT HE DUG (dugHall.ts, ENG-W6LIGHTS): every corner a dig can have, both ways round, on the real engine by thumb alone; and no dig traps him. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { DUG_ROW, DUG_TOY, dugLayout, FALLEN_TOY, fallLayout, FIRST_FALLS } from './direct/dugHarness.ts';
import type { DugHallPiece } from './pieces/dugHallPiece.ts';
import { BAY, dugGrab, dugStep, HEAP, holeFaults, DUG, dugFaults, dugRoad, fallen, FALLS, hallOf, rockAt, SILL, thinOf, wholeHall, without, type DugFalls, leftOf, nodeKey, topOf, type DugHall, type DugHold, type DugNode } from './dugHall.ts';
import { HAND_REACH } from './rope.ts';
import { HANG_DROP } from './rope.ts';
import { setDifficulty } from './difficulty.ts';
import { playStep, roadTo, whereNow } from '../../tools/inspect/dugPlay.ts';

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
  const lay = fallLayout(falls);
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
  // (he is set down once, in the dark, beside his first shaft: dugHall.ts FALLS.beside)
  let f = 0, x = r.p.x, set = 0;
  for (; f < 400 && mode(w) !== 'open'; f++) { r.frame({ right: f % 20 > 3, press: f === 9, jump: f === 9 }); if (Math.abs(r.p.x - x) > 3) { x = r.p.x; set++; } assert.ok(r.p.grounded, 'he stands while it falls'); }
  assert.ok(set <= 1, `he stands still while it falls (${set})`);
  assert.ok(Math.abs(leftOf(w.hall, w.hall.rows[1].indexOf('.')) - r.p.x - FALLS.beside) < 6, 'beside his first shaft');
  return f / 30;
}
test('he steps out on the sill: whole till then; a breath, and it falls out where he dug, and nowhere else; he is held under 5 s and no thumb shortens it; both settings', () => {
  for (const set of ['normal', 'easy'] as const) falling(FIRST_FALLS, (r, w) => {
    assert.deepEqual([...w.hall.rows], wholeHall(9, 8));
    const s = stepOut(r, w);
    assert.ok(s >= FALLS.still.first - 0.1 && s < 5, `${set}: ${s.toFixed(1)} s`);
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
  falling({ ...thinFalls, squares: [...thinFalls.squares!, { x: 2, y: 1 }] }, (r, w) => { stepOut(r, w); const t = things0(r).filter((q) => q.type === 'flower' || q.type === 'heart').map((q) => [Math.floor((q.x - w.hall.x0) / 320), q.collected]); assert.deepEqual(t, [[2, true], [3, false], [5, false]]); });
});
test('no fall inside his own hall costs a heart, however deep, seen or not, on either setting; the rock that goes from under his hand lets him go', () => {
  const deep: DugFalls = { squares: xy([[1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [1, 7], [1, 8], [2, 6]]), door: { c: 2, r: 6 } };
  for (const set of ['normal', 'easy'] as const) for (const sees of [true, false]) falling(deep, (r, w) => {
    stepOut(r, w);
    // (as the phone is held: his landing in the view as he leaps, or far under it)
    const cam = (r.e as unknown as { camera: { y: number; viewportHeight: number } }).camera;
    cam.y = w.hall.y - 400; cam.viewportHeight = sees ? 2000 : 700;
    r.frame({});
    r.safe = false; r.p.invincibleTimer = 0;
    const hp = r.p.hp;
    Object.assign(r.p, { x: leftOf(w.hall, 1) + 160, y: w.hall.y - 40, vx: 0, vy: 0, grounded: false }); // (off a hop)
    for (let i = 0; i < 90; i++) r.frame({});
    assert.ok(r.p.grounded && r.p.y > w.hall.y + 7 * 140, `${set}: he is down, all eight rows`);
    assert.equal(r.p.hp, hp, `${set}, ${sees}`);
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

test('the law of the hole: nothing of a level may lie under the hall\'s floor but what he can pick up, whatever kind it is; what stands on it, beside it and far under it may', () => {
  const h: DugHall = { x0: 900, y: 1000, rows: wholeHall(9, 8), falls: { door: { c: 7, r: 6 } }, blocks: [7] }, inHole = { x: 1500, y: 1500 };
  const bad = (stage: object) => holeFaults(h, stage).length;
  for (const [what, stage] of Object.entries({
    enemy: { enemies: [{ id: 1, ...inHole, width: 40, height: 40 }] }, thorn: { platforms: [{ id: 3, type: 'fragile', ...inHole, width: 90, height: 20 }] }, box: { zones: [{ x0: 1400, x1: 1600, y0: 1200, y1: 1400 }] },
    'by its floor': { somethingNew: [{ x: 1500, floor: 1700 }] }, 'far inside a row': { proto: { w9: { rows: [{ at: { x: 1500, y: 1200 } }] } } }, 'reaches in from over it': { hang: [{ x: 1500, y: 700, h: 600 }] }, water: { waterY: 1900 },
  })) assert.equal(bad(stage), 1, what);
  assert.equal(bad({ collectibles: [inHole], enemies: [{ x: 1500, y: 990 }, { x: 800, y: 1500 }, { x: 5000, y: 1500 }, { x: 1500, y: 2400 }], platforms: [{ id: 7, ...inHole, width: 320, height: 140 }], waterY: 2600 }), 0);
  // (and a level that breaks it is not laid at all)
  const lay = fallLayout(FIRST_FALLS), broken = { ...lay, beats: lay.beats.map((b) => ({ ...b, floors: [...b.floors!, { x0: 1500, x1: 1600, y: 1400, thin: 20, style: 'moss_stone' as const }] })) };
  DIRECT_LEVELS[FALLEN_TOY] = { id: FALLEN_TOY, layouts: [{ normal: broken, easy: broken }] };
  try { assert.throws(() => withFixtureConfig(threadFixtureLevel(FALLEN_TOY), () => new RealPlay(FALLEN_TOY, 1)), /nothing may stand under its floor/); } finally { delete DIRECT_LEVELS[FALLEN_TOY]; }
});

test('there is always a floor: a hall dug out to its last square, he lands in every column of it, and is not hurt', () => {
  const all: DugFalls = { squares: xy(Array.from({ length: 72 }, (_, i) => [i % 9, 1 + Math.floor(i / 9)] as const)), door: { c: 7, r: 6 } };
  falling(all, (r, w) => {
    stepOut(r, w); r.safe = false;
    const cam = (r.e as unknown as { camera: { y: number; viewportHeight: number } }).camera; cam.y = w.hall.y - 400; cam.viewportHeight = 700; r.frame({});
    for (let c = 1; c < 9; c++) {
      const hp = r.p.hp;
      Object.assign(r.p, { x: leftOf(w.hall, c) + 160, y: w.hall.y - 40, vx: 0, vy: 0, grounded: false, invincibleTimer: 0 });
      for (let i = 0; i < 100; i++) r.frame({});
      assert.ok(r.p.grounded && r.p.y <= topOf(w.hall, 9) + 1 && r.p.y > w.hall.y + 200, `column ${c}: ${r.p.y - w.hall.y}`);
      assert.equal(r.p.hp, hp);
    }
  });
});

test('who digs everything gets steps: what fell lies in a heap at the foot of his great rooms, no higher than leaves him room, never in the way out, and every road is still there; shafts and tunnels stay his', () => {
  const at = (rows: string[], door = { c: 7, r: 2 }) => fallen({ x0: 0, y: 0, rows: wholeHall(9, 8), falls: { squares: xy(rows.flatMap((q, r) => [...q].flatMap((s, c) => (s === '.' ? [[c, r + 1] as const] : [])))), door } }).hall;
  const room = at(['#.....###', '#........', '#.....###', '#.....###', '#.....###', '#.....###', '#.....###', '#########']), n = (room.rubble ?? []).length;
  assert.ok(n >= 6, `${n} stones`);
  const high = [1, 2, 3, 4, 5].map((c) => room.rubble!.filter((q) => q.x === c).length);
  assert.ok(high[2] > high[0] && high[2] > high[4] && high[2] <= HEAP.most, `a heap: ${high}`);
  for (const q of room.rubble!) assert.ok(rockAt(room, q.x, q.y) && rockAt(room, q.x, q.y + 1), 'rock, and it lies on something');
  assert.equal(dugRoad(room, { c: 9, r: 2 }), '');
  const more = at(['#.......#', '#........', '#.......#', '#.......#', '#.......#', '#.......#', '#.......#', '#########']);
  assert.ok(more.rubble!.length > n, 'more dug, more steps');
  for (const own of [['#.#######', '#........', '#.#######', '#.#######', '#.#######', '#.#######', '#########', '#########'], ['#..######', '#........', '#..######', '#..######', '#..######', '#..######', '#########', '#########']]) assert.equal(at(own).rubble, undefined);
});

test('round the foot of a wall by steering toward the rock, as by thumb down; higher up on it the same thumb does nothing', () => {
  const h: DugHall = { x0: 0, y: 0, rows: ['....', '#.##', '#.##', '#..#', '####'] }, at = (hy: number): DugHold => ({ on: 'wall', d: 1, hx: leftOf(h, 2), hy, fresh: true });
  const go = (s: DugHold, x: -1 | 0 | 1) => { for (let i = 0; i < 40; i++) dugStep(h, s, { x, y: 0, jump: false, lean: 0 }, 1 / 30); return s; };
  assert.equal(go(at(topOf(h, 3) - 20), 1).on, 'roof', 'round it, under the rock');
  assert.equal(go(at(topOf(h, 3) - 90), 1).on, 'wall'); assert.equal(go(at(topOf(h, 3) - 20), 0).on, 'wall'); assert.equal(go(at(topOf(h, 3) - 20), -1).on, 'wall');
});

test('down his own shaft he slides: thumb down held, quicker the longer it goes, slow again at the foot, and there he is where climbing would have brought him; let go, he stops; a short wall he climbs', () => {
  const shaft = (deep: number, foot: boolean): DugHall => ({ x0: 0, y: 0, rows: ['...', ...Array.from({ length: deep }, () => '#.#'), ...(foot ? ['...', '###'] : ['###'])] }), dt = 1 / 30;
  for (const foot of [false, true]) {
    const h = shaft(6, foot), s: DugHold = { on: 'wall', d: -1, hx: leftOf(h, 1), hy: 20, fresh: true }, v: number[] = [];
    let n = 0, was = s.hy, off: string | null = null;
    for (; n < 300 && !off && s.on === 'wall' && !s.turn; n++) { off = dugStep(h, s, { x: 0, y: 1, jump: false, lean: 0 }, dt).off; v.push((s.hy - was) / dt); was = s.hy; }
    assert.ok(Math.max(...v) > 400 && Math.max(...v) <= DUG.slide.v + 1, `as fast as ${Math.max(...v).toFixed(0)} px/s`);
    assert.ok(n * dt < 3.2, `down six squares in ${(n * dt).toFixed(1)} s, climbing takes ${((6 * BAY.h - 20) / DUG.climb).toFixed(1)}`);
    if (foot) assert.ok(s.turn?.then === 'roof' && s.hy === topOf(h, 7), 'round its foot, as ever'); else assert.equal(off, 'floor');
    if (foot) { dugStep(h, s, { x: 0, y: 1, jump: false, lean: 0 }, dt); assert.equal(s.slide, undefined, 'round the corner his paws go again'); }
    assert.ok(v.at(-2)! < 300, `slow at its end (${v.at(-2)!.toFixed(0)})`);
  }
  const h = shaft(6, false), s: DugHold = { on: 'wall', d: -1, hx: leftOf(h, 1), hy: 20, fresh: true }, go = (y: -1 | 0 | 1) => { const a = s.hy; dugStep(h, s, { x: 0, y, jump: false, lean: 0 }, dt); return (s.hy - a) / dt; };
  for (let k = 0; k < 7; k++) assert.ok(Math.abs(go(1) - DUG.climb) < 1, 'a tap down is a climb');
  for (let k = 0; k < 15; k++) go(1); assert.ok(go(1) > 300);
  assert.equal(go(0), 0, 'thumb off: he holds'); assert.ok(Math.abs(go(1) - DUG.climb) < 1, 'and begins again');
  const k = shaft(1, true), q: DugHold = { on: 'wall', d: -1, hx: leftOf(k, 1), hy: 20, fresh: true };
  for (let i = 0; i < 40 && !q.turn; i++) { const a = q.hy; dugStep(k, q, { x: 0, y: 1, jump: false, lean: 0 }, dt); if (!q.turn) assert.ok(q.hy - a <= DUG.climb * dt + 0.01, 'a short one he climbs'); }
});

test('letting go of a roof (READ-1 hung there for half a minute): any jump does it, so does a fresh thumb down, and so does the one that took him round the corner if it stays down; a hop to the side never takes one', () => {
  const h: DugHall = { x0: 0, y: 0, rows: ['...', '#.#', '...', '###'] }, dt = 1 / 30, still = { x: 0, y: 0, jump: false, lean: 0 } as const, on = (): DugHold => ({ on: 'roof', d: 1, hx: leftOf(h, 0) + 160, hy: topOf(h, 2), fresh: true });
  for (const lean of [-1, 0, 1] as const) { const s = on(); dugStep(h, s, still, dt); assert.equal(dugStep(h, s, { ...still, jump: true, lean }, dt).off, 'drop', `a jump ${lean}`); }
  const held = on(); held.fresh = false; let n = 0; while (!dugStep(h, held, { ...still, y: 1 }, dt).off && n++ < 90); assert.ok(Math.abs(n * dt - DUG.down) < 0.07, `held on, after ${(n * dt).toFixed(2)} s`);
  const s = on(); s.fresh = false; for (let k = 0; k < 10; k++) assert.equal(dugStep(h, s, { ...still, y: 1 }, dt).off, null); dugStep(h, s, still, dt); assert.equal(dugStep(h, s, { ...still, y: 1 }, dt).off, 'drop', 'off and down again: at once');
  // (his hands come up to the roof of the tunnel)
  const x = 160, y = topOf(h, 2) + HAND_REACH, up = { up: true, down: 0, grounded: false };
  assert.equal(dugGrab(h, x, y, { x, y: y + 12 }, { x: 0, ...up })?.on, 'roof', 'straight up he takes it');
  for (const d of [-1, 1] as const) assert.equal(dugGrab(h, x, y, { x, y: y + 12 }, { x: d, ...up }), null);
});

test('in the corner of a wall and a roof the thumb away from the wall takes him along the roof: from a little under it as from the corner itself, with up held as well as without; from half a wall down it takes him nowhere', () => {
  // (ENG-W6MUD's film of 7-6: "left" and up together, or "left" a few px too soon, and he hung there 20 s)
  const rows = ['....', '#..#', '....', '####'], h = { x0: 0, y: 0, rows } as DugHall, X = leftOf(h, 3) + BAY.w;
  assert.ok(rockAt(h, 3, 1) && !rockAt(h, 3, 2));
  for (const y of [0, -1] as const) for (const below of [0, 3, 7, 14, DUG.corner, 60]) {
    const s: DugHold = { on: 'wall', d: 1, hx: X, hy: topOf(h, 2) + below, fresh: true }; let off: string | null = null;
    for (let f = 0; f < 45 && !off; f++) off = dugStep(h, s, { x: -1, y, jump: false, lean: 0 } as Parameters<typeof dugStep>[2], 1 / 30).off;
    const takes = below <= DUG.corner || y < 0;
    assert.deepEqual([s.on, off, takes ? s.hx < X - 60 : s.hx], takes ? ['roof', null, true] : ['wall', null, X], `${below} px under it, ${y ? 'up too' : 'the thumb away alone'}`);
  }
});

test('wherever he hangs in whatever he dug, a natural thumb moves him: up, up leaning the way the road goes, or a flick that leans there; and up from the corner of a wall and a roof comes out on top wherever that roof leads up at all (DIRECT-64\'s two dead corners; the lead, 12-24)', () => {
  let n = 12, holds = 0, corners = 0, shut = 0; const dt = 1 / 30, rnd = () => { n = (n * 1103515245 + 12345) & 0x7fffffff; return n / 0x7fffffff; };
  // (his tunnels: walks through the rock from a shaft at the top, so all he hangs from he can have come to)
  const dig = (): DugHall => { const g = Array.from({ length: 9 }, (_, r) => Array.from({ length: 9 }, () => (r ? '#' : '.'))); for (let k = 0; k < 2; k++) { let c = Math.floor(rnd() * 9), r = 1; g[1][c] = '.'; for (let i = 0; i < 16; i++) { const q = Math.floor(rnd() * 4), x = c + [0, 0, 1, -1][q], y = r + [1, -1, 0, 0][q]; if (x < 0 || x > 8 || y < 1 || y > 7) continue; c = x; r = y; g[r][c] = '.'; } } return { x0: 0, y: 0, rows: g.map((q) => q.join('')) }; };
  const go = (h: DugHall, s: DugHold, road: -1 | 1, how: 'up' | 'up over' | 'flick', secs: number) => {
    let top = Infinity, p = { x: 0, y: 0 }, far = 0; const x0 = s.hx, y0 = s.hy;
    for (let i = 0; i < secs * 30; i++) { const c = i % 45, q = dugStep(h, s, { x: how === 'up' ? 0 : road, y: how === 'flick' && c >= 12 ? 0 : -1, jump: how === 'flick' && c === 0, lean: how === 'flick' ? road : 0 }, dt); p = q; top = Math.min(top, q.y); far = Math.max(far, Math.abs(s.hx - x0), Math.abs(s.hy - y0)); if (q.off) return { off: q.off, top, far: Infinity, lean: q.lean }; }
    return { off: null, top, far, p };
  };
  for (let k = 0; k < 300; k++) {
    const h = dig();
    for (let r = 1; r < 9; r++) for (let c = 0; c < 9; c++) {
      if (rockAt(h, c, r)) continue;
      const at: DugHold[] = [];
      for (const d of [-1, 1] as const) if (rockAt(h, c + d, r)) for (const below of [0, 20, 60, 120]) at.push({ on: 'wall', d, hx: leftOf(h, d > 0 ? c + 1 : c), hy: topOf(h, r) + below, fresh: true });
      if (rockAt(h, c, r - 1)) at.push({ on: 'roof', d: 1, hx: leftOf(h, c) + BAY.w / 2, hy: topOf(h, r), fresh: true });
      for (const s of at) for (const road of [-1, 1] as const) {
        holds++;
        const moved = (['up', 'up over', 'flick'] as const).filter((how) => go(h, { ...s }, road, how, 3).far > 20);
        assert.ok(moved.length, `${s.on} ${s.d} at ${c},${r} +${s.hy - topOf(h, r)}, the road to the ${road > 0 ? 'right' : 'left'}: up, up over and a flick there are all dead\n${h.rows.join('\n')}`);
        // (in the corner itself, its roof open at the other end: up, leaning into the wall or not, has him over that roof before long)
        if (s.on !== 'wall' || s.hy > topOf(h, r) || !rockAt(h, c, r - 1)) continue;
        let e = c; while (e >= 0 && e < 9 && !rockAt(h, e, r) && rockAt(h, e, r - 1)) e -= s.d;
        if (e < 0 || e > 8 || rockAt(h, e, r)) { shut++; continue; }
        corners++;
        for (const how of ['up', ...(road === s.d ? ['up over'] : [])] as const) { const q = go(h, { ...s }, road, how as 'up', 16); assert.ok(q.off === 'floor' || q.top < topOf(h, r) - 40, `${how} from the corner ${c},${r} (${s.d}): no higher than ${q.top.toFixed(0)} of ${topOf(h, r)}\n${h.rows.join('\n')}`); }
      }
    }
  }
  console.log(`# ${holds} holds in 300 halls, a natural thumb for each; ${corners / 2} corners whose roof leads up, ${shut / 2} whose roof does not`);
  assert.ok(corners > 200 && shut > 20, 'enough of both');
});
