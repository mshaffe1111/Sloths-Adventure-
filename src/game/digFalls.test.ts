/** HE DIGS, AND IT FALLS (7-6): the carved pictures (ENG-W7DIG) joined to the hall that falls where he dug (ENG-W6LIGHTS), on the engine */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { GameEngine } from './engine.ts';
import { setLean } from './lean.ts';
import { DT, type RealPlay } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { DUG_ROW } from './direct/dugHarness.ts';
import { DIG_TOY, digHallLayout } from './direct/digHarness.ts';
import { DigGame } from './pictures/dig.ts';
import type { Collectible } from './types.ts';
import type { PictureLook } from './pictures/picture.ts';
import type { PicturePiece } from './pieces/picturePiece.ts';
import type { DugHallPiece } from './pieces/dugHallPiece.ts';
import { BAY, DUG, dugRoad, FALLS, rockAt, thinAt, topOf, type DugNode } from './dugHall.ts';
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

test('he digs, and it falls: every square he hollowed is air out there but where what fell lies, every other is rock; it falls without a step from him, and there is a road out', () => {
  for (const [kind, way] of [['dig', 'short'], ['dig-second', 'short'], ['dig-deep', 'short'], ['dig-deep', 'greedy']] as const) for (const setting of ['normal', 'easy'] as const) {
    const { sim, H, g, until } = dug(kind, 'ordinary', 3, setting, way);
    assert.ok(H.mode === 'whole' || H.mode === 'breath');
    until(() => H.mode === 'open', () => ({}), 12, 'it falls');
    assert.ok(sim.p.grounded && Math.abs(sim.p.y - DUG_ROW.y) < 4, 'he stands on the hall\'s floor');
    assert.ok(!H.opened, 'the road is his own');
    const his = new Set(g.squares.map((q) => `${q.x},${q.y}`)), door = H.hall.falls!.door;
    for (let y = 1; y < 9; y++) for (let c = 0; c < 9; c++) { const way0 = y === door.r && c > door.c; const lies = !!H.hall.rubble?.some((q) => q.x === c && q.y === y); if (!way0) assert.equal(rockAt(H.hall, c, y), lies || !his.has(`${c},${y}`), `${kind}: ${c},${y}`); }
    assert.equal(dugRoad(H.hall, { c: 9, r: door.r }), '');
  }
});

/** the first dig done by a set road */
function set(setting: 'normal' | 'easy') {
  const sim = chairToy(DIG_TOY, (s) => digHallLayout(s, 'dig', 3), setting), W = piece<PicturePiece>(sim, 'picture'), H = piece<DugHallPiece>(sim, 'dugHall');
  const again = () => {
    for (let i = 0; i < 300 && sim.p.x < DUG_ROW.x0 + BAY.w / 2 - 30; i++) sim.frame({ right: true });
    for (let i = 0; i < 90; i++) sim.frame({});
    const g = (W.run!.game as unknown as { game: DigGame }).game;
    g.squares.push(...[[3, 1], [3, 2], [4, 2], [5, 2], [5, 3], [5, 4], [5, 5], [5, 6], [6, 6], [7, 6]].map(([x, y]) => ({ x, y })));
    for (const b of g.beasts) b.state = 'gone';
    for (let i = 0; i < 60 && !g.done; i++) sim.frame({});
    assert.ok(g.done);
  };
  again();
  return { sim, W, H };
}

for (const [name, w, h, zoom] of [['upright', 390, 844, 0.85], ['sideways', 844, 390, 0.72]] as const) test(`${name}: it falls in the carving, where he dug it and as big, all dark round it, one shaft after another; then the view goes in till the little shaft is the big one, and opens on him; one of him, never two`, () => {
  const cover: number[] = [], hims: Array<number[] | null> = [], where: string[] = [], { sim, W, H } = set('normal'), T = H as unknown as { look: PictureLook | null; went: Map<number, number>; long: number };
  // (as the engine gives it: the view's size in the stage's px, the layer drawn at the stage's scale)
  const view = { get x() { return sim.p.x - 120; }, y: 500, w: w / zoom, h: h / zoom, zoom }, host = { view, get t() { return sim.e.gameTime; }, player: sim.p, platforms: [] } as never;
  // a canvas that knows where it stands, how much of it is covered, and what hole there is in that
  let m = { a: zoom as number, e: 0, f: 0 }, hid = 0, hole = 0, dark = 0, bad = 0, frames = 0, first: PictureLook | null = null;
  const kept: Array<typeof m> = [], state: Record<string, unknown> = { globalAlpha: 1 }, holes: number[] = [], went: number[] = [], drawn: number[][] = [], can: Record<string, unknown> = {
    save: () => { kept.push({ ...m, ...{ alpha: state.globalAlpha } } as never); }, restore: () => { const q = kept.pop()! as typeof m & { alpha: number }; m = { a: q.a, e: q.e, f: q.f }; state.globalAlpha = q.alpha; },
    scale: (k: number) => { m = { ...m, a: m.a * k }; }, translate: (x: number, y: number) => { m = { a: m.a, e: m.e + m.a * x, f: m.f + m.a * y }; },
    arc: (_x: number, _y: number, r: number) => { hole = r; },
    fillRect: (x: number, y: number, a: number, b: number) => { if (first && Math.abs(a - first.rect(w, h).w / 9 - 0.5) < 0.01) cover[frames] = (cover[frames] ?? 0) + 1; if (state.fillStyle === first?.round && m.e + m.a * x <= 0.01 && m.f + m.a * y <= 0.01 && m.a * a >= w - 0.01 && m.a * b >= h - 0.01) dark = state.globalAlpha as number; },
  };
  const ctx = new Proxy(can, { get: (t, k) => t[k as string] ?? state[k as string] ?? (() => {}), set: (_t, k, v) => { state[k as string] = v; return true; } }) as unknown as CanvasRenderingContext2D;
  for (let i = 0; i < 200 && H.mode !== 'open'; i++) {
    sim.frame({});
    if (W.run) { assert.ok(W.run.full, 'it does not go back into its wall'); continue; }
    if (T.look && T.look !== first) { const own: PictureLook = T.look; first = { round: own.round, rect: own.rect, draw: (_c, x, y, a, b) => { drawn.push([m.e + m.a * x, m.f + m.a * y, m.a * a, m.a * b]); }, him: (_c, at) => { hims.push(at ? [m.e, m.f, m.a] : null); } }; T.look = first; }
    if ((H.mode as string) === 'open') break;
    const n = drawn.length; hole = dark = 0; hims.length = 0;
    H.draw(ctx, 'screen', host);
    assert.deepEqual([kept.length, m, state.globalAlpha], [0, { a: zoom, e: 0, f: 0 }, 1], 'and it leaves the canvas as it was');
    frames++;
    const R = first!.rect(w, h), at = drawn.at(-1) ?? [];
    if (drawn.length !== n + 1 || dark !== 1) bad++;
    if (H.t < T.long * FALLS.open) { if (Math.hypot(at[0] - R.x, at[1] - R.y) > 6 || Math.abs(at[2] - R.w) + Math.abs(at[3] - R.h) > 0.01) bad++; }
    else assert.ok(at[2] >= drawn[n - 1][2] - 0.01 && at[3] >= drawn[n - 1][3] - 0.01, 'then it only grows');
    assert.ok(hims.length <= 1, 'one of him');
    where.push(!hims.length ? '-' : hims[0] ? 'top' : 'there');
    for (const c of T.went.keys()) if (!went.includes(c)) { went.push(c); assert.equal(hole, 0, 'every shaft goes while the picture is whole'); }
    if ((H.mode as string) === 'breath') assert.equal(hole, 0);
    holes.push(hole);
    // (ENG-LIGHT: a lean level draws nothing under it, just as long as it lies whole over the view; any other level draws it all as ever)
    const seen = { x0: 0, x1: 9, y0: 0, y1: 9 };
    assert.equal(H.hides(seen), null, 'not lean: nothing is left out');
    setLean(true); try { assert.equal(!!H.hides(seen), hole === 0 && dark === 1, `lean, frame ${frames}: hidden while it covers, and not a frame longer`); } finally { setLean(false); }
    if (hole === 0) hid++;
  }
  assert.equal(H.mode, 'open');
  assert.ok(hid > 30, `${hid} frames of it lie whole over the stage`);
  assert.ok(frames > 60, `${frames}`);
  assert.equal(bad, 0, 'till then in every frame of it: at its place, at its size, and nothing of the stage beside it');
  // (at the last each square of it lies on its bay, and he stands in it where he stands in the stage)
  const end = drawn.at(-1)!, him = hims[0]!, X = (x: number) => (x - view.x) * zoom, Y = (y: number) => (y - view.y) * zoom;
  assert.ok(Math.abs(end[0] - X(DUG_ROW.x0)) < 1 && Math.abs(end[1] + end[3] / 9 - Y(DUG_ROW.y)) < 1 && Math.abs(end[2] / 9 - BAY.w * zoom) < 0.1 && Math.abs(end[3] / 9 - BAY.h * zoom) < 0.1, `the little shaft is the big one: ${end}`);
  assert.ok(Math.abs(him[0] - X(sim.p.x)) < 1 && Math.abs(him[1] - Y(sim.p.y - 42)) < 1, `and he is he: ${him}`);
  assert.deepEqual(where.filter((q, i) => q !== where[i - 1]), ['there', '-', 'top'], 'rubbed out where he was, then drawn again on the top line');
  assert.deepEqual(went, [3, 4, 5, 6, 7], 'one shaft after another, from the first he dug to the way out');
  assert.ok(cover[1] === 10 && (cover[frames - 1] ?? 0) === 0 && cover.every((q, i) => !i || q <= (cover[i - 1] ?? 10)), `what goes is white again, and stays it: ${cover}`);
  const open = holes.filter((r) => r > 0);
  assert.ok(open.length > 5 && open.every((r, i) => !i || r >= open[i - 1]) && open.at(-1)! > 0.9 * Math.hypot(w - 120 * zoom, h / 2), `it opens, and all the way: ${open.at(-1)}`);
});

test('from his last square to his hands: 3 s the first time, 2 s after that, Easy a half more; and no thumb makes it shorter', () => {
  for (const [setting, most] of [['normal', [3, 2]], ['easy', [4.5, 3]]] as const) {
    const { sim, H } = set(setting);
    for (const want of most) {
      let f = 0;
      for (; f < 300 && H.mode !== 'open'; f++) sim.frame({ right: f % 20 > 3, press: f % 9 === 0, jump: f % 9 === 0 });
      assert.ok(Math.abs(f * DT - want) < 0.1, `${setting}: ${(f * DT).toFixed(2)} s, not ${want}`);
      // (another hall of his, the same game: as a level with three of them lays it)
      Object.assign(H, { mode: 'whole', t: 0 }); (H as unknown as { drops: unknown[] }).drops.length = 0; (H as unknown as { handed: boolean }).handed = false;
      Object.assign(sim.p, { x: DUG_ROW.x0 + 100, y: DUG_ROW.y, vx: 0, vy: 0, grounded: true });
    }
  }
});

test('he comes out where he went down: the first shaft right beside him and in his view, on floor that holds, and the last of it goes down before his eyes', () => {
  for (const [kind, who, seed] of [['dig', 'ordinary', 1], ['dig', 'child', 2], ['dig-second', 'ordinary', 1], ['dig-deep', 'ordinary', 1], ['dig-deep', 'child', 3]] as const) {
    const { sim, H, until } = dug(kind, who, seed), T = H as unknown as { drops: Array<{ c: number; y: number; at: number }> };
    until(() => H.mode === 'open', () => ({}), 6, 'it falls');
    const c = H.hall.rows[1].indexOf('.'), edge = DUG_ROW.x0 + c * BAY.w, cam = sim.e.camera, say = `${kind} ${who} ${seed}`;
    assert.ok(edge - sim.p.x > 30 && edge - sim.p.x < 250, `${say}: ${edge - sim.p.x} px from it`);
    assert.ok(edge + 60 < cam.x + cam.viewportWidth, `${say}: the hole is in his view`);
    assert.equal(sim.p.facing, 1);
    const left = T.drops.filter((d) => sim.e.gameTime - d.at < 0.6);
    assert.ok(left.length && left.every((d) => d.c === c), `${say}: some of it still going`);
    for (let i = 0; i < 90; i++) sim.frame({});
    assert.ok(sim.p.grounded && Math.abs(sim.p.y - DUG_ROW.y) < 4, `${say}: the floor he was set on holds`);
    assert.equal(T.drops.filter((d) => sim.e.gameTime - d.at < 0.6).length, 0);
  }
});

test('a hollow right under the bay he is set down on: that bay is not cracked, however long he stands there', () => {
  const { sim, H, W } = set('normal'), g = (W.run!.game as unknown as { game: DigGame }).game;
  g.squares.push({ x: 2, y: 2 });
  for (let i = 0; i < 300 && (H.mode as string) !== 'open'; i++) sim.frame({});
  assert.ok(!rockAt(H.hall, 2, 2) && rockAt(H.hall, 2, 1) && !H.thin.has(2) && H.thin.size > 0);
  for (let i = 0; i < 120; i++) sim.frame({});
  assert.ok(sim.p.grounded && Math.abs(sim.p.y - DUG_ROW.y) < 4);
});

test('no leap is blind: beside his shaft the view sinks till where he would land is in it, upright all seven rows down, sideways more than three; he stays whole in it; away from the edge it comes back', () => {
  for (const [w, h, rows] of [[390, 844, 7], [844, 390, 3.5]] as const) {
    const { sim, W, H } = set('normal'), cam = sim.e.camera, e = sim.e as unknown as { updateCamera: () => void; introT: number; viewCssW: number; viewCssH: number; applyZoom(): void };
    // (the real camera: a played test holds it still)
    e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e);
    e.viewCssW = w; e.viewCssH = h; e.introT = 99; e.applyZoom();
    (W.run!.game as unknown as { game: DigGame }).game.squares.push(...[3, 4, 5, 6, 7].map((y) => ({ x: 3, y })));
    for (let i = 0; i < 300 && H.mode !== 'open'; i++) sim.frame({});
    const foot = () => cam.y + cam.viewportHeight, low = foot() - DUG_ROW.y;
    for (let i = 0; i < 45; i++) sim.frame({});
    assert.ok(foot() - DUG_ROW.y > rows * BAY.h, `${w}: ${((foot() - DUG_ROW.y) / BAY.h).toFixed(1)} rows`);
    assert.ok(low > rows * BAY.h - 160, 'and nearly so the moment it opens');
    assert.ok(cam.y < sim.p.y - 125, 'his head is in it');
    // (and as he hangs over it on his own wall)
    for (let i = 0; i < 90; i++) sim.frame({ right: i < 40 });
    assert.ok((sim.e as unknown as { dugHold: unknown }).dugHold && foot() - DUG_ROW.y > rows * BAY.h, `${w}, hanging: ${((foot() - DUG_ROW.y) / BAY.h).toFixed(1)} rows`);
    for (let i = 0; i < 40; i++) sim.frame({ up: true });
    for (let i = 0; i < 60; i++) sim.frame({ left: true });
    for (let i = 0; i < 90; i++) sim.frame({});
    assert.ok(foot() - DUG_ROW.y < low - 100, `it comes back (${foot() - DUG_ROW.y} of ${low})`);
  }
});

test('his thumb still held right as the hall falls takes him to the edge of his shaft and keeps him there a moment; held on it takes him over; so does pressing anew, and a jump, at once', () => {
  for (const how of ['held', 'anew', 'jump'] as const) {
    const { sim, W, H } = set('normal'), edge = DUG_ROW.x0 + 3 * BAY.w;
    sim.useRealInput();
    // (a thumb held on from the picture is not his any more, inputEngine.ts takeThumbs: this one came down while it fell)
    for (let i = 0; i < 30 && W.run; i++) sim.frame({});
    for (let i = 0; i < 200 && H.mode !== 'open'; i++) sim.frame({ right: true });
    // (there he sees where he stands before anything can happen to him)
    let there = 0; for (let i = 0; i < 90 && there < FALLS.lip * 30 - 4; i++) { sim.frame({ right: true }); assert.ok(sim.p.grounded && sim.p.x < edge, `frame ${i}: ${edge - sim.p.x}`); if (edge - sim.p.x < 18) there++; }
    assert.ok(there > 15, `right at it: ${edge - sim.p.x}, ${sim.p.vx}`);
    if (how === 'anew') sim.frame({});
    for (let i = 0; i < (how === 'held' ? 50 : 14); i++) sim.frame({ right: true, jump: how === 'jump' && i < 12, press: how === 'jump' && i === 0 });
    assert.ok(sim.p.x > edge + 6 || !sim.p.grounded, `${how}: over it (${sim.p.x - edge})`);
  }
});

test('wherever he was let in, the hall falls when he is done: at the carving\'s left edge as at its right', () => {
  for (const x of [DUG_ROW.x0 + 42, DUG_ROW.x0 + 270]) {
    const sim = chairToy(DIG_TOY, (s) => digHallLayout(s, 'dig', 3), 'normal'), W = piece<PicturePiece>(sim, 'picture'), H = piece<DugHallPiece>(sim, 'dugHall');
    Object.assign(sim.p, { x, y: DUG_ROW.y, vx: 0, vy: 0, grounded: true });
    for (let i = 0; i < 60 && !W.run?.full; i++) sim.frame({});
    assert.ok(W.run?.full && Math.abs(sim.p.x - x) < 2, `let in at ${x - DUG_ROW.x0}`);
    const g = (W.run.game as unknown as { game: DigGame }).game;
    g.squares.push(...[[3, 1], [3, 2], [4, 2], [5, 2], [5, 3], [5, 4], [5, 5], [5, 6], [6, 6], [7, 6]].map(([a, b]) => ({ x: a, y: b })));
    for (const b of g.beasts) b.state = 'gone';
    for (let i = 0; i < 180 && H.mode !== 'open'; i++) sim.frame({});
    assert.equal(H.mode, 'open', `in at ${x - DUG_ROW.x0}`);
  }
});

test('walked off a deep edge he dug, he turns and holds his own wall: no heart, whichever way; off a low one he only steps down; a leap is a leap', () => {
  const { sim, W, H } = set('normal'), g = (W.run!.game as unknown as { game: DigGame }).game, hold = () => (sim.e as unknown as { dugHold: { on: string; d: number } | null }).dugHold;
  g.squares.push(...[3, 4, 5, 6, 7].map((y) => ({ x: 3, y })), { x: 7, y: 1 });
  for (let i = 0; i < 300 && H.mode !== 'open'; i++) sim.frame({});
  sim.useRealInput(); sim.safe = false;
  const hp = sim.p.hp, edge = DUG_ROW.x0 + 3 * BAY.w;
  sim.frame({});
  for (let i = 0; i < 60 && !hold(); i++) sim.frame({ right: true });
  assert.deepEqual([hold()?.on, hold()?.d], ['wall', -1], 'his hands on the wall he came over');
  sim.frame({});
  for (let i = 0; i < 60; i++) sim.frame({});
  assert.ok(hold() && Math.abs(sim.p.x - edge) < 60 && sim.p.y < DUG_ROW.y + 200, 'the thumb lifted, he hangs on');
  // (the thumb let go of just as he runs off it)
  Object.assign(sim.p, { x: edge - 150, y: DUG_ROW.y - 2, vx: 0, vy: 0, grounded: false, climbing: false, hanging: false }); (sim.e as unknown as { dugHold: unknown }).dugHold = null;
  for (let i = 0; i < 90 && sim.p.x < edge + 6; i++) sim.frame({ right: true });
  for (let i = 0; i < 30; i++) sim.frame({});
  assert.ok(hold() || (sim.p.grounded && sim.p.y < DUG_ROW.y + 4), 'he slides off and catches it, or stops at the end');
  // (standing with his toes over it, no thumb down: he stands)
  Object.assign(sim.p, { x: edge + 10, y: DUG_ROW.y - 2, vx: 0, vy: 0, grounded: false, climbing: false, hanging: false }); (sim.e as unknown as { dugHold: unknown }).dugHold = null;
  for (let i = 0; i < 40; i++) sim.frame({});
  assert.ok(sim.p.grounded && !hold(), 'toes over the edge, he stands');
  // (a leap from the same edge)
  Object.assign(sim.p, { x: edge - 60, y: DUG_ROW.y - 2, vx: 0, vy: 0, grounded: false, climbing: false, hanging: false }); (sim.e as unknown as { dugHold: unknown }).dugHold = null;
  for (let i = 0; i < 10; i++) sim.frame({});
  for (let i = 0; i < 14; i++) sim.frame({ right: true, jump: true, press: i === 0 });
  assert.ok(!hold() && sim.p.x > edge + 40, 'over it, free');
  // (column 7: one row)
  Object.assign(sim.p, { x: DUG_ROW.x0 + 7 * BAY.w - 60, y: DUG_ROW.y - 2, vx: 0, vy: 0, grounded: false, climbing: false, hanging: false }); (sim.e as unknown as { dugHold: unknown }).dugHold = null;
  for (let i = 0; i < 10; i++) sim.frame({});
  for (let i = 0; i < 25; i++) { sim.frame({ right: true }); assert.ok(!hold(), 'one row down: he steps'); }
});

test('a thumb always does something: held on the way he walked off, he hangs half a second and drops, and is not hurt; lifted he hangs; down drops at once; up held climbs; pressed anew away he hangs till he jumps', () => {
  for (const setting of ['normal', 'easy'] as const) for (const how of ['held', 'lifted', 'down', 'up', 'anew'] as const) {
    const { sim, W, H } = set(setting), g = (W.run!.game as unknown as { game: DigGame }).game, hold = () => (sim.e as unknown as { dugHold: { turn?: unknown } | null }).dugHold, say = `${setting}, ${how}`;
    g.squares.push(...[3, 4, 5, 6, 7].map((y) => ({ x: 3, y })));
    for (let i = 0; i < 300 && H.mode !== 'open'; i++) sim.frame({});
    sim.useRealInput(); sim.safe = false; sim.p.invincibleTimer = 0; sim.frame({});
    const hp = sim.p.hp;
    for (let i = 0; i < 90 && (!hold() || hold()!.turn); i++) sim.frame({ right: true });
    assert.ok(hold(), say);
    if (how === 'anew') sim.frame({});
    let n = 0;
    for (; n < 90 && hold(); n++) sim.frame(how === 'down' ? { down: true } : how === 'up' ? { up: true } : how === 'lifted' ? {} : { right: true });
    if (how === 'held') assert.ok(Math.abs(n * DT - DUG.hang) < 0.1, `${say}: he lets go after ${(n * DT).toFixed(2)} s`);
    else if (how === 'lifted' || how === 'anew') { assert.equal(n, 90, `${say}: he hangs on`); if (how === 'anew') { sim.frame({ right: true, press: true, jump: true }); assert.ok(!hold() && sim.p.vx > 0 && sim.p.vy < 0, 'and jumps'); } continue; }
    else if (how === 'up') { assert.ok(sim.p.y <= DUG_ROW.y + 2 && sim.p.x < DUG_ROW.x0 + 3 * BAY.w, `${say}: up on the floor again`); continue; }
    else assert.ok(n <= 2, `${say}: at once (${n})`);
    for (let i = 0; i < 90 && !sim.p.grounded; i++) sim.frame({});
    assert.ok(sim.p.grounded && sim.p.y > DUG_ROW.y + 6 * BAY.h && sim.p.hp === hp, `${say}: down at the foot of it, unhurt (${sim.p.y - DUG_ROW.y})`);
  }
});

test('a jump at his own deep edge is a jump whenever it comes: just before the end, forgiven just after it, as he turns to the wall and hanging on it; a flick of up is no climb; both settings', () => {
  for (const setting of ['normal', 'easy'] as const) for (const off of [-2, 0, 1, 2, 3, 4, 6, 8, 11, 14, 20, 40]) for (const flick of [0, 2, 4]) for (const thumb of ['held', 'new'] as const) {
    const { sim, W, H } = set(setting), g = (W.run!.game as unknown as { game: DigGame }).game, edge = DUG_ROW.x0 + 3 * BAY.w, say = `${setting}, ${off} frames past it, up for ${flick} first, thumb ${thumb}`;
    g.squares.push(...[3, 4, 5, 6, 7].map((y) => ({ x: 3, y })));
    for (let i = 0; i < 300 && H.mode !== 'open'; i++) sim.frame({});
    sim.useRealInput(); sim.frame({});
    // (he runs at it; `off` counts from the frame he is off the floor)
    let k = 0; while (sim.p.x < edge - (off < 0 ? 30 : 0) || (off >= 0 && sim.p.grounded)) { sim.frame({ right: true }); assert.ok(++k < 90, say); }
    for (let i = 0; i < off - flick; i++) sim.frame({ right: true });
    if (thumb === 'new' && off - flick > 3) sim.frame({});
    for (let i = 0; i < Math.min(flick, Math.max(0, off)); i++) sim.frame({ right: thumb === 'held', up: true });
    sim.frame({ right: true, press: true, jump: true });
    let top = sim.p.y, far = sim.p.x, back = false;
    for (let i = 0; i < 24; i++) { sim.frame({ right: true, jump: i < 8 }); top = Math.min(top, sim.p.y); far = Math.max(far, sim.p.x); back ||= sim.p.grounded && sim.p.x < edge + 20; }
    assert.ok(!back && far > edge + 100, `${say}: over it, not back on top (${Math.round(far - edge)})`);
    // (late but forgiven: the whole jump of the floor)
    if (off <= 3) assert.ok(top < DUG_ROW.y - 60, `${say}: ${Math.round(DUG_ROW.y - top)} px up`);
  }
});

test('he leapt at the far wall, so he grips it, thumb or no thumb; a thumb the other way, or down, takes that back; a jump off the floor, or a drop, grips nothing by itself', () => {
  for (const setting of ['normal', 'easy'] as const) for (const [then, grips] of [['nothing', true], ['right', true], ['left', false], ['down', false]] as const) {
    const { sim, W, H } = set(setting), g = (W.run!.game as unknown as { game: DigGame }).game, hold = () => (sim.e as unknown as { dugHold: { d: number; turn?: unknown } | null }).dugHold, far = DUG_ROW.x0 + 4 * BAY.w;
    g.squares.splice(0, g.squares.length, ...[1, 2, 3, 4, 5, 6].map((y) => ({ x: 3, y })), ...[4, 5, 6, 7].map((x) => ({ x, y: 6 })));
    for (let i = 0; i < 300 && H.mode !== 'open'; i++) sim.frame({});
    sim.useRealInput(); sim.frame({});
    for (let i = 0; i < 90 && (!hold() || hold()!.turn); i++) sim.frame({ right: true });
    for (let i = 0; i < 12; i++) sim.frame({}); // (he hangs)
    sim.frame({ press: true, jump: true });
    // (the other thumbs: one touch, just before he is there)
    let got = false, said = false;
    for (let i = 0; i < 60 && !got && !sim.p.grounded; i++) { const by: boolean = then === 'right' || (then !== 'nothing' && !said && far - sim.p.x < 70); said ||= by; sim.frame(by ? { [then]: true } : {}); got = hold()?.d === 1 && Math.abs(sim.p.x - far) < 60; }
    assert.equal(got, grips, `${setting}, then ${then}: x ${Math.round(sim.p.x - far)}, y ${Math.round(sim.p.y - DUG_ROW.y)}`);
    if (then === 'nothing') { for (let i = 0; i < 60; i++) sim.frame({}); assert.ok(hold(), 'and hangs there'); }
  }
  // (from the floor, no thumb after: he flies past it as ever)
  const { sim, H } = set('normal');
  for (let i = 0; i < 300 && H.mode !== 'open'; i++) sim.frame({});
  assert.equal((sim.e as unknown as { dugLeap: number }).dugLeap, 0);
});

test('he rides it down: a floor with his own tunnel over it and under it is cracked, goes a breath after his tread, sets him down on the next row whole, and is there again when he is put back; the deep one has none', () => {
  let rides = 0;
  for (const [kind, seed] of [['dig', 1], ['dig', 4], ['dig-second', 1], ['dig-second', 2]] as const) {
    const { sim, H, until } = dug(kind, 'ordinary', seed), h = H.hall;
    until(() => H.mode === 'open', () => ({}), 6, 'it falls');
    for (const k of [...H.thin.keys()].filter((q) => thinAt(h, q).r > 1)) {
      const { c, r } = thinAt(h, k), y = topOf(h, r), hp = sim.p.hp, q = H.thin.get(k)!;
      assert.ok(!rockAt(h, c, r - 1) && rockAt(h, c, r) && !rockAt(h, c, r + 1), 'his tunnels over it and under it');
      if (rockAt(h, c, r + 2) && !H.thin.has(k + 18)) {
        Object.assign(sim.p, { x: DUG_ROW.x0 + (c + 0.5) * BAY.w, y: y - 2, vx: 0, vy: 0, grounded: false, invincibleTimer: 0 });
        for (let i = 0; i < 30; i++) sim.frame({});
        assert.ok(sim.p.grounded && Math.abs(sim.p.y - y) < 3 && !q.gone, 'it holds a breath');
        // (with it, his feet on it all the way, till it lands)
        for (let i = 0; i < 60 && !q.gone; i++) sim.frame({});
        const D = (H as unknown as { drops: Array<{ y: number; at: number; land: number }> }).drops.at(-1)!;
        let with_ = 0;
        for (let i = 0; i < 16; i++) { sim.frame({}); const slab = Math.min(D.land, D.y + 750 * (sim.e.gameTime - D.at) ** 2); assert.ok(sim.p.grounded && Math.abs(sim.p.y - slab) < 14, `${kind} ${seed}, frame ${i}: he at ${sim.p.y - y}, the slab at ${slab - y}`); with_++; }
        assert.equal(with_, 16);
        for (let i = 0; i < 60; i++) sim.frame({});
        assert.ok(q.gone && sim.p.grounded && Math.abs(sim.p.y - y - 2 * BAY.h) < 4, `${kind} ${seed}: down one row with it (${sim.p.y - y})`);
        assert.equal(sim.p.hp, hp, 'and it costs him nothing');
        rides++;
      }
      H.respawn();
      assert.ok(rockAt(h, c, r) && !q.gone && q.t < 0, 'put back, it is whole');
    }
  }
  assert.ok(rides >= 4, `${rides} rides`);
  const { H, until } = dug('dig-deep', 'ordinary', 1, 'normal', 'greedy');
  until(() => H.mode === 'open', () => ({}), 6, 'it falls');
  assert.ok([...H.thin.keys()].every((k) => k < 9), 'the deep one keeps its inner floors');
});

test('dig under a petal, lose the petal: what stands on the third hall is on the picture\'s top line, and what goes down his hole in there is what is gone out here', () => {
  const lost = new Set<string>();
  for (const [who, seed, way] of [['ordinary', 1, 'neat'], ['ordinary', 2, 'greedy'], ['child', 3, 'greedy']] as const) {
    const { sim, H, g, until } = dug('dig-deep', who, seed, 'normal', way), fell = g.stands.filter((s) => s.fell >= 0).map((s) => s.x), under = g.squares.filter((q) => q.y === 1).map((q) => q.x);
    assert.deepEqual(g.stands.map((s) => `${s.x} ${s.what}`), ['1 petal', '2 petal', '3 petal', '4 petal', '5 heart', '6 petal']);
    assert.deepEqual(fell, g.stands.map((s) => s.x).filter((x) => under.includes(x)));
    const things = () => sim.e.collectibles.filter((q: Collectible) => !q.collected && !(H.hall.finds ?? []).includes(q.id) /* (the seeds he dug up: dugFinds.test.ts) */ && (q.type === 'flower' || q.type === 'heart')).map((q: Collectible) => Math.round((q.x - DUG_ROW.x0) / BAY.w - 0.5)).sort();
    assert.deepEqual(things(), [1, 2, 3, 4, 5, 6], 'all of it stands till the hall falls');
    until(() => H.mode === 'open', () => ({}), 12, 'it falls');
    // (at once: it went down in the picture, and goes once)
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
