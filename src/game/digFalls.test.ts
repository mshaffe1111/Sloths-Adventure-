/** HE DIGS, AND IT FALLS (7-6): the carved pictures (ENG-W7DIG) joined to the hall that falls where he dug (ENG-W6LIGHTS), on the engine */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { DT, type RealPlay } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { DUG_ROW } from './direct/dugHarness.ts';
import { DIG_TOY, digHallLayout } from './direct/digHarness.ts';
import { DigGame } from './pictures/dig.ts';
import type { PicturePiece } from './pieces/picturePiece.ts';
import type { DugHallPiece } from './pieces/dugHallPiece.ts';
import { BAY, dugRoad, rockAt, type DugNode } from './dugHall.ts';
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

test('his own carving stays up as he is done and grows on to the hall: not a frame without it, from where it stood to where it lies', () => {
  const sim = chairToy(DIG_TOY, (s) => digHallLayout(s, 'dig', 3), 'normal'), W = piece<PicturePiece>(sim, 'picture'), H = piece<DugHallPiece>(sim, 'dugHall');
  for (let i = 0; i < 300 && sim.p.x < DUG_ROW.x0 + BAY.w / 2 - 30; i++) sim.frame({ right: true });
  for (let i = 0; i < 90; i++) sim.frame({});
  const run = W.run!, game = run.game as unknown as { game: DigGame; draw: (c: unknown, cell: number, m: unknown) => void }, host = { view: { x: 900, y: 600, w: 390, h: 844, zoom: 0.85 }, t: 0, player: sim.p } as never;
  let drawn = 0;
  const own = game.draw.bind(game);
  game.draw = (c, cell, m) => { if (cell === 1) drawn++; void own; void c; void m; };
  const at: Array<[number, number, number, number]> = [];
  let m = [0, 0, 1, 1];
  const ctx = new Proxy({} as Record<string, unknown>, { get: (t, k) => (k === 'translate' ? (x: number, y: number) => { m = [x, y, 1, 1]; } : k === 'scale' ? (x: number, y: number) => { m = [m[0], m[1], x, y]; at.push([m[0], m[1], x, y]); } : t[k as string] ?? (() => {})), set: (t, k, v) => { t[k as string] = v; return true; } }) as unknown as CanvasRenderingContext2D;
  for (const b of game.game.beasts) b.state = 'gone';
  let gap = 0, seen = 0;
  for (let i = 0; i < 240 && H.mode !== 'fall'; i++) {
    sim.frame({});
    if (W.run) { assert.ok(W.run.full, 'it does not go back into its wall'); continue; }
    drawn = 0;
    H.draw(ctx, 'screen', host);
    if (drawn) seen++; else if ((H.mode as string) !== 'fall') gap++;
  }
  assert.equal(gap, 0);
  assert.ok(seen > 30);
  const first = at[0], last = at.at(-1)!;
  assert.ok(first[2] === first[3], 'square, as it stood');
  assert.ok(Math.abs(last[2] - BAY.w * 0.85) < 1 && Math.abs(last[3] - BAY.h * 0.85) < 1, `each square on its bay: ${last}`);
  assert.ok(Math.abs(last[0] - (DUG_ROW.x0 - 900) * 0.85) < 1);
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
