/** HE DIGS, AND IT FALLS (7-6): the carved pictures (ENG-W7DIG) joined to the hall that falls where he dug (ENG-W6LIGHTS), on the engine */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { DT, type RealPlay } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { DUG_ROW } from './direct/dugHarness.ts';
import { DIG_TOY, digHallLayout } from './direct/digHarness.ts';
import { DigGame } from './pictures/dig.ts';
import { drawDig } from './pictures/digArt.ts';
import { MATERIALS } from './pictures/materials.ts';
import type { Collectible } from './types.ts';
import type { PictureLook } from './pictures/picture.ts';
import type { PicturePiece } from './pieces/picturePiece.ts';
import type { DugHallPiece } from './pieces/dugHallPiece.ts';
import { BAY, dugRoad, FALLS, rockAt, type DugNode } from './dugHall.ts';
import { digHand, type Kind } from '../../tools/difficulty/digHand.ts';
import { nodeKey } from './dugHall.ts';
import { playStep, roadTo, whereNow } from '../../tools/inspect/dugPlay.ts';

const HAND = { left: { left: true }, right: { right: true }, up: { up: true }, down: { down: true } } as const;
const piece = <T,>(sim: RealPlay, kind: string): T => (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === kind) as unknown as T;

/** he walks up, goes in, a hand plays the dig on the engine by his thumb, and he comes out */
function dug(kind: string, who: 'sure' | 'ordinary' | 'child', seed: number, setting: 'normal' | 'easy' = 'normal', way: Kind = 'short') {
  const sim = chairToy(DIG_TOY, (s) => digHallLayout(s, kind, seed), setting), W = piece<PicturePiece>(sim, 'picture'), H = piece<DugHallPiece>(sim, 'dugHall');
  const until = (fn: () => boolean, pad: () => Parameters<RealPlay['frame']>[0], s: number, why: string) => { for (let i = 0; i < s / DT && !fn(); i++) sim.frame(pad()); assert.ok(fn(), `${kind} ${who} ${seed}: ${why}`); };
  until(() => sim.p.x > DUG_ROW.x0 + BAY.w / 2 - 30, () => ({ right: true }), 10, 'he walks up');
  assert.equal(H.mode, 'whole', 'he treads on the sill, and it stands');
  until(() => !!W.run?.full, () => ({}), 5, 'and is in it');
  const g = (W.run as unknown as { game: { game: DigGame } }).game.game, hand = digHand(g, who, seed, way);
  until(() => W.run === null, () => { const w = hand(DT); return w ? HAND[w] : {}; }, 240, 'he digs it to its end');
  assert.ok(g.done);
  return { sim, W, H, g, until };
}

test('he digs, and it falls: every square he hollowed is air out there, every other is rock; it falls without a step from him, and there is a road out', () => {
  for (const [kind, way] of [['dig', 'short'], ['dig-second', 'short'], ['dig-deep', 'short'], ['dig-deep', 'greedy']] as const) for (const setting of ['normal', 'easy'] as const) {
    const { sim, H, g, until } = dug(kind, 'ordinary', 3, setting, way), x = sim.p.x;
    assert.ok(H.mode === 'whole' || H.mode === 'breath');
    until(() => H.mode === 'open', () => ({}), 12, 'it falls');
    assert.ok(Math.abs(sim.p.x - x) < 2 && sim.p.grounded, 'he stands where he stood');
    assert.ok(!H.opened, 'the road is his own');
    const his = new Set(g.squares.map((q) => `${q.x},${q.y}`)), door = H.hall.falls!.door;
    for (let y = 1; y < 9; y++) for (let c = 0; c < 9; c++) { const way0 = y === door.r && c > door.c; if (!way0) assert.equal(rockAt(H.hall, c, y), !his.has(`${c},${y}`), `${kind}: ${c},${y}`); }
    assert.equal(dugRoad(H.hall, { c: 9, r: door.r }), '');
  }
});

for (const [name, w, h, zoom] of [['upright', 390, 844, 0.85], ['sideways', 844, 390, 0.72]] as const) test(`${name}: his own carving stays up as he is done, and the view draws back till all of it lies on all of the hall; the first shaft goes first; then in again to where the stage is framed`, () => {
  const sim = chairToy(DIG_TOY, (s) => digHallLayout(s, 'dig', 3), 'normal'), W = piece<PicturePiece>(sim, 'picture'), H = piece<DugHallPiece>(sim, 'dugHall');
  for (let i = 0; i < 300 && sim.p.x < DUG_ROW.x0 + BAY.w / 2 - 30; i++) sim.frame({ right: true });
  for (let i = 0; i < 90; i++) sim.frame({});
  const g = (W.run!.game as unknown as { game: DigGame }).game, T = H as unknown as { look: PictureLook | null; drops: Array<{ c: number; at: number }>; now: number };
  g.squares.push(...[[3, 1], [3, 2], [4, 2], [5, 2], [5, 3], [5, 4], [5, 5], [5, 6], [6, 6], [7, 6]].map(([x, y]) => ({ x, y })));
  for (const b of g.beasts) b.state = 'gone';
  // (as the engine gives it: the view's size in the stage's px, the layer drawn at the stage's scale)
  const view = { x: 860, y: 500, w: w / zoom, h: h / zoom, zoom }, host = { view, get t() { return sim.e.gameTime; }, player: sim.p, platforms: [] } as never;
  const drawn: Array<[number, number, number, number]> = [], frame: Array<{ z: number; x: number; y: number }> = [];
  // a canvas that knows only where it stands
  let m: { a: number; e: number; f: number } = { a: zoom, e: 0, f: 0 };
  const kept: Array<typeof m> = [], can: Record<string, unknown> = {
    save: () => { kept.push({ ...m }); }, restore: () => { m = kept.pop()!; }, scale: (k: number) => { m = { ...m, a: m.a * k }; },
    translate: (x: number, y: number) => { m = { a: m.a, e: m.e + m.a * x, f: m.f + m.a * y }; if (kept.length === 2) frame.push({ z: m.a, x: -m.e / m.a, y: -m.f / m.a }); },
  };
  const ctx = new Proxy(can, { get: (t, k) => t[k as string] ?? (() => {}), set: (t, k, v) => { t[k as string] = v; return true; } }) as unknown as CanvasRenderingContext2D;
  let whole = true, gap = 0, seen = 0, down = 9, first: PictureLook | null = null, last = drawn[0], went: number[] = [];
  for (let i = 0; i < 400 && H.mode !== 'open'; i++) {
    sim.frame({});
    if (W.run) { assert.ok(W.run.full, 'it does not go back into its wall'); continue; }
    if (T.look && T.look !== first) { const own: PictureLook = T.look; first = { round: own.round, dim: own.dim, rect: own.rect, draw: (_c, x, y, a, b) => { drawn.push([m.e + m.a * x, m.f + m.a * y, m.a * a, m.a * b]); } }; T.look = first; }
    const n = drawn.length;
    H.draw(ctx, 'screen', host);
    assert.deepEqual([kept.length, m], [0, { a: zoom, e: 0, f: 0 }], 'and it leaves the canvas as it was');
    // (from the moment it leaves the wall until the last shaft has fallen: on the screen, and all of it)
    if ((H.mode as string) === 'breath' || ((H.mode as string) === 'fall' && H.t <= FALLS.go + FALLS.hold)) {
      if (drawn.length === n) gap++; else last = drawn.at(-1)!;
      seen += DT;
      whole &&= last[0] >= -1 && last[1] >= -1 && last[0] + last[2] <= w + 1 && last[1] + last[3] <= h + 1;
    }
    if ((H.mode as string) === 'fall' && H.t > FALLS.go + FALLS.hold) down = Math.min(down, ...T.drops.map((d) => T.now - d.at));
    if ((H.mode as string) === 'fall') { const gone = [...new Set(T.drops.filter((d) => d.at <= T.now).map((d) => d.c))]; went = [...went, ...gone.filter((c) => !went.includes(c))]; }
  }
  assert.equal(H.mode, 'open');
  assert.equal(gap, 0, 'not a frame without it, until the last shaft has fallen');
  assert.ok(seen > 3 && seen < 5.5, `long enough to read, and no longer: ${seen.toFixed(1)} s`);
  const r = first!.rect(w, h), at = drawn[0];
  assert.ok(Math.hypot(at[0] - r.x, at[1] - r.y, at[2] - r.w, at[3] - r.h) < 2, `it stands where it stood: ${at}`);
  assert.ok(last[0] >= 0 && last[1] >= 0 && last[0] + last[2] <= w && last[1] + last[3] <= h, `all of it is in the picture: ${last}`);
  assert.ok(Math.abs(last[2] / 9 / (last[3] / 9) - BAY.w / BAY.h) < 0.01 && last[2] > (h > w ? 0.85 : 0.5) * w, `lying on the hall, square on bay: ${last}`);
  assert.ok(down > 0.8, `the last shaft is down before the view goes: ${down.toFixed(2)} s`);
  assert.deepEqual(went, [3, 4, 5, 6, 7, 8], 'one column after another, from the first he dug to the way out');
  assert.ok(whole, 'and never a corner of it off the screen');
  const f = frame.at(-1)!;
  assert.ok(Math.abs(f.z - zoom) < 0.001 && Math.abs(f.x - view.x) < 0.5 && Math.abs(f.y - view.y) < 0.5, `it lets go where the stage is framed: ${JSON.stringify(f)}`);
});

test('what lies on the hall is what falls: his own squares and the air he starts in; a den he never opened is not on it', () => {
  let dens = 0;
  for (const [kind, seed] of [['dig', 3], ['dig-second', 3], ['dig-deep', 1], ['dig-deep', 2], ['dig-deep', 3]] as const) {
    const { g } = dug(kind, 'ordinary', seed), at = (bare: boolean) => {
      const on = new Set<string>(), ctx = new Proxy({} as Record<string, unknown>, { get: (_t, k) => (k === 'lineTo' ? (x: number, y: number) => { if (Math.abs(x % 1 - 0.001) < 1e-6 && Number.isInteger(y)) on.add(`${Math.floor(x)},${y}`); } : () => {}), set: () => true });
      drawDig(ctx as unknown as CanvasRenderingContext2D, g, 1, MATERIALS.stone, bare);
      return on;
    };
    const his = new Set([...g.squares.map((q) => `${q.x},${q.y}`), ...Array.from({ length: 9 }, (_, x) => `${x},0`)]);
    assert.deepEqual([...at(true)].sort(), [...his].sort(), kind);
    dens += [...at(false)].filter((q) => !his.has(q)).length;
  }
  assert.ok(dens > 0, 'some hand left a den shut');
});

test('dig under a petal, lose the petal: what stands on the third hall is on the picture\'s top line, and what goes down his hole in there is what is gone out here', () => {
  const lost = new Set<string>();
  for (const [who, seed, way] of [['ordinary', 1, 'neat'], ['ordinary', 2, 'greedy'], ['child', 3, 'greedy']] as const) {
    const { sim, H, g, until } = dug('dig-deep', who, seed, 'normal', way), fell = g.stands.filter((s) => s.fell >= 0).map((s) => s.x), under = g.squares.filter((q) => q.y === 1).map((q) => q.x);
    assert.deepEqual(g.stands.map((s) => `${s.x} ${s.what}`), ['1 petal', '2 petal', '3 petal', '4 petal', '5 heart', '6 petal']);
    assert.deepEqual(fell, g.stands.map((s) => s.x).filter((x) => under.includes(x)));
    const things = () => sim.e.collectibles.filter((q: Collectible) => !q.collected && (q.type === 'flower' || q.type === 'heart')).map((q: Collectible) => Math.round((q.x - DUG_ROW.x0) / BAY.w - 0.5)).sort();
    assert.deepEqual(things(), [1, 2, 3, 4, 5, 6], 'all of it stands till the hall falls');
    until(() => H.mode === 'open', () => ({}), 12, 'it falls');
    assert.deepEqual(things(), [1, 2, 3, 4, 5, 6].filter((x) => !fell.includes(x)), `${who} ${seed} ${way}`);
    // (and they are seen there, not only laid: each at its place, on the stage's own layer)
    const seen: number[] = [], ctx = new Proxy({} as Record<string, unknown>, { get: (_t, k) => (k === 'translate' ? (x: number, y: number) => { if (Math.abs(y - (H.hall.y - 34)) < 1) seen.push(Math.round((x - DUG_ROW.x0) / BAY.w - 0.5)); } : () => {}), set: () => true }) as unknown as CanvasRenderingContext2D;
    H.draw(ctx, 'world', { view: { x: 0, y: 0, w: 9000, h: 9000, zoom: 1 }, t: sim.e.gameTime, player: sim.p, platforms: [] } as never);
    assert.deepEqual(seen.sort(), things(), 'seen where they stand');
    lost.add(fell.join());
  }
  assert.ok(lost.size > 1 && ![...lost].includes(''), `it is his to choose, and never nothing: ${[...lost].join(' | ')}`);
});

test('and he gets out by it: down his own shaft and along his own tunnels, by thumb alone, out at the door of each of the three', () => {
  for (const kind of ['dig', 'dig-second', 'dig-deep']) {
    const { sim, H, until } = dug(kind, 'sure', 5);
    until(() => H.mode === 'open', () => ({}), 12, 'it falls');
    // (the way OUT is what he must get to, dugHall.ts `fallen`: beside a wide dig he may pass the door's own square by)
    const row = H.hall.falls!.door.r, out = (q: DugNode) => q.c === 9 && q.r === row;
    for (let k = 0; k < 90; k++) {
      const at = whereNow(H.hall, sim);
      if (!at) { sim.frame({}); continue; }
      if (out(at)) break;
      const road = roadTo(H.hall, at, out, false);
      assert.ok(road, `${kind}: no road from ${nodeKey(at)}`);
      const r = playStep(H.hall, sim, road[0].to);
      assert.ok(r.ok, `${kind}: ${r.why}`);
    }
    until(() => (sim.e as unknown as { exitOn: boolean }).exitOn, () => ({ right: true }), 15, 'out');
  }
});

test('whatever a hand digs, there is a road: every kind of play, and he leaves it unfinished: the hall stands', () => {
  for (const [kind, way] of [['dig', 'short'], ['dig-second', 'short'], ['dig-deep', 'neat'], ['dig-deep', 'greedy']] as const) for (const who of ['ordinary', 'child'] as const) for (const seed of [1, 2]) {
    const { H, until } = dug(kind, who, seed, 'normal', way);
    until(() => H.mode === 'open', () => ({}), 12, 'it falls');
    const door = H.hall.falls!.door;
    assert.equal(dugRoad(H.hall, { c: 9, r: door.r }), '', `${kind} ${who} ${seed}`);
  }
  const sim = chairToy(DIG_TOY, (s) => digHallLayout(s, 'dig'), 'normal'), W = piece<PicturePiece>(sim, 'picture'), H = piece<DugHallPiece>(sim, 'dugHall');
  for (let i = 0; i < 300 && sim.p.x < DUG_ROW.x0 + BAY.w / 2 - 30; i++) sim.frame({ right: true });
  for (let i = 0; i < 90; i++) sim.frame({});
  assert.ok(W.run?.full);
  for (let i = 0; i < 90 && W.run; i++) sim.frame({ left: true });
  assert.equal(W.run, null);
  for (let i = 0; i < 150; i++) sim.frame({});
  assert.equal(H.mode, 'whole');
});
