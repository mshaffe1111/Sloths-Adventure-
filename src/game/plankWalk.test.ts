/** THE FLOOR THAT BREAKS and THE HUNG BOARD (plankWalk.ts, pieces/plankPiece.ts; ENG-W6BASKET), on the real engine and its toy (6-84). */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { PLANK_TOY, plankRow, plankToyLayout } from './direct/plankHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { BOARD, dipAt, dropTime, fallenAt, floats, letGo, loadAt, plankAt, plankCount, plankFault, PLANKS, sagAt } from './plankWalk.ts';
import { CRUMBLE_HOLD } from './regrow.ts';
import type { PlankPiece } from './pieces/plankPiece.ts';
import type { PieceHost } from './stagePiece.types.ts';
import type { Platform } from './types.ts';

const T = plankRow(), WALK = { id: 7, x: T.x0, width: T.x1 - T.x0 }, MID = T.x0 + 370, idx = Array.from({ length: plankCount(740) }, (_, i) => i);
const lay = (change: (l: DirectLayout) => DirectLayout = (l) => l) => ({ id: PLANK_TOY, layouts: [{ normal: change(plankToyLayout('normal')), easy: change(plankToyLayout('easy')) }] });
function onToy<T>(fn: () => T, change?: (l: DirectLayout) => DirectLayout): T { DIRECT_LEVELS[PLANK_TOY] = lay(change); try { return withFixtureConfig(threadFixtureLevel(PLANK_TOY), fn); } finally { delete DIRECT_LEVELS[PLANK_TOY]; } }
type Eng = { platforms: Platform[]; pieces: Array<{ kind: string }>; pieceHost: PieceHost; standingOnId: number };
/** him dropped on it at `x`, then `n` frames, each told */
function drop(x: number, n: number, tell: (r: RealPlay, e: Eng, p: Platform, w: PlankPiece, i: number) => void, change?: (l: DirectLayout) => DirectLayout, y = T.y - 90, find = (q: Platform) => q.x === T.x0 && q.type === 'fragile') {
  onToy(() => {
    const r = new RealPlay(PLANK_TOY, 1), e = r.e as unknown as Eng, p = e.platforms.find(find)!, w = e.pieces.find((q) => q.kind === 'planks') as unknown as PlankPiece;
    Object.assign(r.p, { x, y, vx: 0, vy: 0, grounded: false });
    for (let i = 0; i < n; i++) { r.frame({}); tell(r, e, p, w, i); }
  }, change);
}
const plain = (l: DirectLayout): DirectLayout => ({ ...l, beats: l.beats.map((b) => ({ ...b, floors: b.floors!.map(({ planks: _p, hung: _h, ...f }) => f) })) });

test('THE RULE IS THE ENGINE\'S: he, the hold and the break are the same frame for frame with `planks` and without it, and it breaks 1.1 s after he lands', () => {
  const see = (change?: (l: DirectLayout) => DirectLayout) => { const out: string[] = []; drop(MID, 120, (r, _e, p) => out.push([r.p.x, r.p.y, r.p.vy, r.p.grounded, p.broken ? 1 : 0, p.fragileTimer?.toFixed(4)].join(' ')), change); return out; };
  const mine = see();
  assert.deepEqual(mine, see(plain));
  const on = mine.findIndex((q) => q.split(' ')[3] === 'true'), gone = mine.findIndex((q) => q.split(' ')[4] === '1');
  assert.ok(on >= 0 && Math.abs((gone - on) / 30 - CRUMBLE_HOLD) <= 0.07, `${(gone - on) / 30} s`);
});
test('nine or ten planks on 740 px, about 14 px of sag under him and none at the ends, wherever he stands', () => {
  assert.ok(idx.length >= 9 && idx.length <= 10, `${idx.length}`);
  for (const at of [T.x0 + 200, MID, T.x1 - 200]) {
    assert.ok(Math.abs(sagAt(WALK, at, at, 1) - 14) < 0.01);
    assert.ok(sagAt(WALK, T.x0, at, 1) < 0.01 && sagAt(WALK, T.x1, at, 1) < 0.01);
    for (let x = T.x0; x <= T.x1; x += 10) assert.ok(sagAt(WALK, x, at, 1) <= 14.01);
  }
  assert.ok(loadAt(0) === 0 && Math.abs(loadAt(1) - 1) < 1e-9);
});
test('they tip one by one from him outward, after 0.4 s and never before; the one he stands on hardly', () => {
  const lean = (i: number, s: number) => Math.abs(plankAt(WALK, i, s, MID, 1).turn - plankAt(WALK, i, PLANKS.creak2, MID, 1).turn) * (180 / Math.PI), start = (i: number) => { for (let s = 0; s < 1.1; s += 1 / 120) if (lean(i, s) > 2.5 && s > PLANKS.creak2) return s; return Infinity; };
  const mine = Math.floor((MID - T.x0) / (740 / idx.length)), right = idx.slice(mine + 1).map(start), left = idx.slice(0, mine).reverse().map(start);
  for (const row of [right, left]) for (const [k, s] of row.entries()) { assert.ok(s > PLANKS.creak2 && s < 1.0, `${s}`); if (k) assert.ok(s > row[k - 1], `${row}`); }
  assert.ok(lean(mine, 1.05) < 2.5, 'his own plank keeps under his feet');
  for (const i of idx) assert.equal(plankAt(WALK, i, 0.39, MID, 1).turn, plankAt(WALK, i, 0.3, MID, 1).turn, 'nothing tips before the second creak');
});
test('all of it lets go outward from him within a third of a second, and none goes in before him', () => {
  for (const at of [T.x0 + 60, MID, T.x1 - 60]) {
    const by = idx.map((i) => ({ far: Math.abs(T.x0 + ((i + 0.5) * 740) / idx.length - at), t: letGo(WALK, i, at) })).sort((a, b) => a.far - b.far);
    for (const [k, q] of by.entries()) { assert.ok(q.t > 0 && q.t <= PLANKS.let + 1e-9, `${q.t}`); if (k) assert.ok(q.t >= by[k - 1].t); }
  }
  let his = -1, first = -1, planks = 0;
  drop(MID, 110, (r, _e, p, w, i) => { const now = w.walks.find((q) => q.p === p)!; if (his < 0 && r.p.swim) his = i; if (first < 0 && now.splashed.size) first = i; planks = Math.max(planks, now.splashed.size); });
  assert.ok(his > 0 && first >= his && first - his <= 8, `he went in at frame ${his}, the first plank at ${first}`);
  assert.equal(planks, idx.length, 'every plank comes down, and once');
});
test('two or three float afterwards, none over his head; the rest are gone', () => {
  for (const at of [T.x0 + 100, MID, T.x1 - 100]) {
    const up = floats(WALK, at), left = idx.filter((i) => fallenAt(WALK, i, 5, at, 1.1, 485, true).a > 0);
    assert.ok(up.length >= 2 && up.length <= 3); assert.deepEqual(left, [...up].sort((a, b) => a - b));
    for (const i of up) { const q = fallenAt(WALK, i, 6, at, 1.1, 485, true); assert.ok(Math.abs(q.y - 485) < 12 && Math.abs(Math.sin(q.turn)) < 0.1, 'it lies on the water'); assert.ok(Math.abs(q.x - at) > 60); }
  }
  assert.ok(dropTime(485) > 0.4 && dropTime(485) < 0.8);
});
test('he looks down on the first creak, up at us on the second, and as he drops; running, his legs come first', () => {
  const said: Array<string | null> = []; let on = -1, gone = -1;
  drop(MID, 60, (r, e, p, w, i) => { if (on < 0 && r.p.grounded) on = i; if (gone < 0 && p.broken) gone = i; said.push(w.look(e.pieceHost)); });
  assert.equal(said[on + 6], 'down'); assert.equal(said[on + 20], 'us'); assert.equal(said[gone + 4], 'us');
  onToy(() => { const r = new RealPlay(PLANK_TOY, 1), e = r.e as unknown as Eng, w = e.pieces.find((q) => q.kind === 'planks') as unknown as PlankPiece; Object.assign(r.p, { x: T.x0 + 60, y: T.y - 40, vx: 0, vy: 0 }); for (let i = 0; i < 24; i++) { r.frame({ right: true }); if (Math.abs(r.p.vx) > 100 && r.p.grounded) assert.equal(w.look(e.pieceHost), null); } });
});
test('whole again at every set-back (the engine makes it whole): no plank down, no creak left over, and it breaks for him a second time', () => {
  let broke = 0, back = 0;
  drop(MID, 180, (r, _e, p, w, i) => {
    const now = w.walks.find((q) => q.p === p)!;
    if (i === 78) { assert.ok(p.broken && now.splashed.size > 0); broke++; (r.e as unknown as { crumbledWhole(): void }).crumbledWhole(); Object.assign(r.p, { x: MID, y: T.y - 90, vx: 0, vy: 0, grounded: false, swim: undefined }); }
    if (i === 79) { back++; assert.ok(!p.broken); assert.equal(now.s, -1); assert.equal(now.broke, -1); assert.equal(now.splashed.size, 0); assert.equal(plankAt(p, 0, now.s, now.at, now.load).a, 1); }
    if (i === 179) { assert.ok(p.broken && now.splashed.size === idx.length); broke++; }
  });
  assert.deepEqual([broke, back], [2, 1]);
});
test('a hung board always holds him, gives a little in the picture and comes to rest; its lianas run out of sight, or end at the floor over them', () => {
  const at = T.far + 500, down: number[] = [];
  drop(at, 90, (r, e, p, w) => { assert.ok(!p.broken); if (r.p.grounded) { assert.equal(r.p.y, p.y, 'his feet are where the solid is'); down.push(w.sink(e.pieceHost)); } }, undefined, T.sea - 40 - 150 - 60, (q) => q.hung === 'board' && q.x === T.far + 420);
  assert.ok(down.length > 60 && Math.max(...down) > 6 && Math.max(...down) < 12, `${Math.max(...down)}`);
  assert.ok(Math.abs(down.at(-1)! - BOARD.stay) < 0.5 && Math.abs(dipAt(9) - BOARD.stay) < 1e-9);
  const ups = (change?: (l: DirectLayout) => DirectLayout) => { let u: readonly number[] = []; drop(at, 1, (_r, _e, _p, w) => { u = w.boards[0].ups; }, change); return u; };
  assert.deepEqual([...ups()], [-Infinity, -Infinity]);
  assert.deepEqual([...ups((l) => ({ ...l, beats: l.beats.map((b, i) => (i ? { ...b, floors: [...b.floors!, { x0: T.far + 400, x1: T.far + 500, y: T.sea - 900, thin: 60 }] } : b)) }))], [T.sea - 844, -Infinity], 'the left one ends at the floor over it');
});
test('the builder is told in words what is wrong with a row', () => {
  const ok = { x0: 0, x1: 740, thin: 24, crumble: true, planks: true } as const;
  assert.equal(plankFault(ok), null); assert.equal(plankFault({ x0: 0, x1: 200, thin: 24, hung: 'board' }), null);
  for (const [f, say] of [[{ ...ok, crumble: undefined }, /does not break/], [{ ...ok, x1: 100 }, /or more/], [{ ...ok, thin: undefined }, /thin/], [{ x0: 0, x1: 60, thin: 24, hung: 'board' }, /100 to 420/], [{ x0: 0, x1: 200, thin: 24, hung: 'board', crumble: true }, /always holds/], [{ x0: 0, x1: 200, hung: 'board' }, /thin/]] as const) assert.match(plankFault(f) ?? '', say);
  const c = threadFixtureLevel(PLANK_TOY), l = plankToyLayout('normal');
  onToy(() => assert.throws(() => layDirect(c, { ...l, beats: l.beats.map((b) => ({ ...b, floors: b.floors!.map((f) => (f.planks ? { ...f, crumble: undefined } : f)) })) } , 'normal'), /planks on a floor that does not break/));
});
test('its dearest frame, the dust and the rings and all: under 120 small pictures, under half a screen of them, no gradient, filter or clip', () => {
  let most = 0, area = 0, lines = 0;
  const bad: string[] = [];
  let n = 0, a = 0, l = 0, k = 1;
  const stack: number[] = [], ctx = new Proxy({ globalAlpha: 1 } as Record<string, unknown>, {
    get: (o, name: string) => name in o ? o[name] : (...v: unknown[]) => {
      if (name === 'drawImage') { n++; const [w, h] = v.length > 5 ? [v[7], v[8]] : [v[3], v[4]]; a += Math.abs(Number(w) * Number(h)) * k; }
      if (name === 'fillRect') { n++; a += Number(v[2]) * Number(v[3]); }
      if (name === 'stroke' || name === 'fill') l++;
      if (name === 'save') stack.push(k); if (name === 'restore') k = stack.pop() ?? 1; if (name === 'scale') k *= Math.abs(Number(v[0]) * Number(v[1]));
      if (/Gradient|clip/.test(name)) bad.push(name);
    },
    set: (o, name: string, v) => { if (name === 'filter' || name === 'shadowBlur') bad.push(name); o[name] = v; return true; },
  }) as unknown as CanvasRenderingContext2D;
  drop(MID, 110, (_r, e, _p, w) => { n = a = l = 0; w.draw(ctx, 'world', { ...e.pieceHost, view: { x: T.x0 - 40, y: T.y - 400, w: 844, h: 390, zoom: 0.78 }, t: 1 } as unknown as PieceHost); most = Math.max(most, n); area = Math.max(area, a); lines = Math.max(lines, l); });
  assert.deepEqual(bad, []);
  assert.ok(most > 20 && most < 120, `${most} pictures`);
  assert.ok(area < 0.5 * (844 / 0.78) * (390 / 0.78), `${Math.round(area)} px`);
  assert.ok(lines <= 8, `${lines} strokes`);
  console.log(`    its dearest frame: ${most} pictures, ${(area / ((844 / 0.78) * (390 / 0.78))).toFixed(2)} of a sideways screen, ${lines} strokes`);
});
