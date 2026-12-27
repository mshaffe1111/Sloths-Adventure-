/** THE DUG CARVING (ENG-W7DIG): its rules (pictures/dig.ts), its frame (pictures/pictureRun.ts), the thumb's four ways, and all of it on the engine */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { DT } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { DIG_ROW, DIG_TOY, digToyLayout } from './direct/digHarness.ts';
import { DIG, DIG_DEEP, DIG_FIRST, DIG_SECOND, DIG_SHORT, DigGame, type DigEvent, type DigSpec } from './pictures/dig.ts';
import { BOARD, WAYS, type Way } from './pictures/picture.ts';
import { FRAME, PictureRun, pictureRect } from './pictures/pictureRun.ts';
import { MATERIALS } from './pictures/materials.ts';
import { PICTURE_KINDS } from './pictures/kinds.ts';
import { WALL, type PicturePiece } from './pieces/picturePiece.ts';
import { TouchGestures } from './touchGestures.ts';
import { InputEngine } from './inputEngine.ts';
import { FourWay, type ThumbReader } from './thumbs.ts';
import { digHand, play } from '../../tools/difficulty/digHand.ts';

const run = (g: DigGame, way: Way | null, s: number): DigEvent[] => { const out: DigEvent[] = []; for (let i = 0; i < Math.round(s / DT); i++) out.push(...g.step(DT, way)); return out; };
/** a picture of a test's own */
const own = (rows: string[], end: DigSpec['end'] = 'beasts', keep = 2) => new DigGame({ rows, end, keep, yawn: 1 }, 1);
const dugIn = (p: PicturePiece) => (p.run as unknown as { game: { game: DigGame } }).game.game;

test('a stone he only runs across under shivers a good breath, and comes down once he has gone by, never on him', () => {
  const g = own(['##O##....', 'P........', '##=##....', '##=##...Z']);
  let wobbled = 0, fell = 0;
  for (let i = 0; i < 300; i++) for (const e of g.step(DT, i < 40 ? 'right' : null)) {
    if (e === 'wobble' && !wobbled) { wobbled = i; assert.ok(g.him.x >= 2.97, `it wobbles with him at ${g.him.x}`); }
    if (e === 'fall' && !fell) { fell = i; assert.ok(g.him.x > 3.5); }
  }
  assert.ok(wobbled && fell, 'it falls');
  assert.ok(Math.abs((fell - wobbled) * DT - DIG.wobble) < 0.1, 'a breath later');
  // (and there is no other way in: hard rock over it and under it)
  assert.deepEqual(WAYS.filter((w) => g.free(g.start.x, g.start.y, w)), ['right']);
});

test('his tunnels stay, and he turns only at a middle: a turn asked a little late is still taken', () => {
  const g = own(['P....', '.....', '.....', '....B']);
  run(g, 'right', 2 / DIG.dig + 0.05);
  const x = g.him.x;
  assert.ok(x > 2 && x < 2 + DIG.late, `just past the middle: ${x}`);
  run(g, 'down', 0.5);
  assert.equal(Math.round(g.him.x), 2, 'he went back to it and down');
  assert.ok(g.him.y > 0.8);
  assert.ok(g.open(0, 0, 'right') && g.open(1, 0, 'right') && g.open(2, 0, 'down') && !g.open(1, 0, 'down'));
});

test('a stone waits while he is under it, wobbles a breath, falls down his tunnel and is gone; two beasts under it count as two', () => {
  const g = own(['P#O..', '.#...', '.#...', '.#BB.', '.....']);
  const S = g.stones[0];
  run(g, null, 3);
  assert.equal(S.state, 'still', 'nothing under it is dug');
  // (dug by hand: the shaft under it)
  for (const y of [1, 2]) { g.dug[g.at(2, y)] = 1; g.down[g.at(2, y)] = 1; }
  g.beasts[0].x = 2; g.beasts[1].x = 2; g.beasts[0].y = g.beasts[1].y = 3;
  Object.assign(g.him, { x: 2, y: 1 });
  g.him.safe = 99;
  run(g, null, 0.3);
  assert.equal(S.state, 'still', 'not with him under it');
  Object.assign(g.him, { x: 0, y: 0 });
  for (const b of g.beasts) Object.assign(b, { x: 2, y: 3, way: null, state: 'walk', until: 1e9 });
  const out: DigEvent[] = [];
  for (let i = 0; i < 90; i++) { for (const b of g.beasts) if (b.under < 0 && b.state === 'walk') { b.x = 2; b.y = 3; } out.push(...g.step(DT, null)); }
  assert.deepEqual(out.filter((e) => ['wobble', 'fall', 'land', 'one', 'two'].includes(e)), ['wobble', 'fall', 'land', 'two']);
  assert.deepEqual([g.sent, g.pairs, g.left, g.done], [2, 1, 0, true]);
});

test('he holds a stone up: it never falls while he stands under it; it comes down half a second after he steps out, and a beast two squares off is under it', () => {
  // (a shaft with the stone at its head, and a beast coming up it, `d` squares off as he steps aside)
  const caught: number[] = [];
  for (const d of [1, 1.5, 2, 2.5, 3, 3.5, 4]) {
    const g = own(['.....', '..O..', '..=..', '..=..', '..=..', '..=..', '..=..', '..B..', 'P....']), b = g.beasts[0];
    Object.assign(g.him, { x: 2, y: 2, safe: 99 });
    Object.assign(b, { y: 7, until: 1e9, homeX: 2, homeY: 7 });
    assert.equal(g.holding, g.stones[0]);
    for (let i = 0; i < 150; i++) { b.x = 2; b.y = 7; b.way = null; g.step(DT, null); }
    assert.equal(g.stones[0].state, 'still', 'five seconds under it');
    b.y = 2 + d; b.way = 'up'; g.him.safe = 0;
    let out = 0, fell = 0;
    for (let i = 1; i < 60 && !g.sent && !g.rubs; i++) for (const e of g.step(DT, i < 9 ? 'right' : null)) { if (e === 'wobble') out = i; if (e === 'fall') fell = i; }
    assert.ok(!fell || Math.abs((fell - out) * DT - DIG.let) < 0.05, `${(fell - out) * DT}`);
    if (g.sent) caught.push(d);
  }
  // (nearer than that it is past the stone and after him: he stepped too late)
  assert.deepEqual([2, 2.5, 3, 3.5].filter((d) => !caught.includes(d)), [], `caught from ${caught}`);
});

test('touched he is rubbed out and drawn again at the edge, his tunnels kept; the beasts go home and yawn once more; where he only has to get past them, three times and one stays away', () => {
  const g = own(['P....', '.....', '.....', '..=B=', '=@...'], 'face');
  run(g, 'right', 0.6);
  run(g, null, 0.4);
  const dug = [...g.dug];
  for (let k = 1; k <= DIG.mercy; k++) {
    g.him.safe = 0;
    Object.assign(g.beasts[0], { x: g.him.x, y: g.him.y, way: null, state: 'walk' });
    const out = [...g.step(DT, null)];
    assert.ok(out.includes('rub'));
    assert.equal(out.includes('away'), k === DIG.mercy, `after ${k}`);
    if (k === DIG.mercy) break;
    assert.equal(g.beasts[0].state, 'home');
    run(g, null, DIG.rub + DIG.drawn + 0.1);
    assert.deepEqual([g.him.state, g.him.x, g.him.y], ['in', 0, 0]);
    assert.deepEqual([g.beasts[0].state, g.beasts[0].x, g.beasts[0].y], ['yawn', 3, 3]);
  }
  dug.forEach((d, i) => { if (d) assert.equal(g.dug[i], 1); });
  // (the last one goes, by a stone, just as he is caught: done only when he is drawn again)
  const w = own(['P....', '.....', '.....', '..=B=']); run(w, 'right', 0.6); run(w, null, 0.4); w.him.safe = 0; Object.assign(w.beasts[0], { x: w.him.x, y: w.him.y, way: null, state: 'walk' });
  assert.ok(w.step(DT, null).includes('rub')); w.beasts[0].state = 'gone'; run(w, null, 0.3);
  assert.ok(!w.done, 'not while he is rubbed out');
  run(w, null, DIG.rub + DIG.drawn);
  assert.ok(w.done, 'drawn again, and nobody is left: done');
  // (a turn asked in the middle of a square, and then he is caught: forgotten, he does not walk off by himself)
  const q = own(['P....', '.....', '.....', '..=B=']);
  run(q, 'right', 0.1); q.step(DT, 'down');
  Object.assign(q.beasts[0], { x: q.him.x, y: q.him.y, way: 'right' });
  assert.ok(q.step(DT, null).includes('rub'));
  run(q, null, 2);
  assert.deepEqual([q.him.x, q.him.y], [0, 0]);
});

test('rubbed out with the thumb still held left, he stays in the picture; not moving at the edge, he is not touched again at once', () => {
  let most = 0;
  for (let s = 1; s <= 20; s++) {
    const g = small(s);
    road(g, [[3, 0], [3, 6], [3, 7], [5, 7], [5, 6]], 0);
    for (let i = 0; i < 600 && !g.rubs; i++) g.step(DT, null);
    assert.equal(g.rubs, 1);
    // (drawn again, and he does not move for twenty seconds, his thumb hard left all the time)
    const ev = run(g, 'left', 20);
    assert.ok(!ev.includes('leave'));
    const at = ev.filter((e) => e === 'rub').length;
    most = Math.max(most, at);
    const quiet = small(s);
    run(quiet, null, 0.2);
    assert.ok(run(quiet, 'left', DIG.leave + 0.1).includes('leave'), 'a new push from the edge does take him out');
  }
  assert.ok(most <= 2, `touched ${most} times more in twenty seconds`);
});

test('a way out is always there: pushed on out of the edge for a moment he asks to leave; a slip does not; no stone and no rock ever shuts him in', () => {
  const g = new DigGame(DIG_SECOND, 2);
  run(g, null, 0.1);
  assert.ok(!run(g, 'left', DIG.leave - 0.1).includes('leave'));
  run(g, null, 0.1);
  assert.equal(run(g, 'left', DIG.leave + 0.05).filter((e) => e === 'leave').length, 1);
  // (a wild thumb, five minutes a seed: he is never where no way is free, whatever has been dug)
  for (const spec of [DIG_FIRST, DIG_SHORT, DIG_SECOND, DIG_DEEP]) for (let seed = 1; seed <= 6; seed++) {
    const d = new DigGame(spec, seed);
    let r = seed; const rnd = () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296;
    let way: Way = 'right', shut = 0;
    for (let i = 0; i < 9000 && !d.done; i++) {
      if (rnd() < 0.08) way = WAYS[Math.floor(rnd() * 4)];
      d.step(DT, way);
      const h = d.him;
      assert.ok(d.inside(Math.round(h.x), Math.round(h.y)) && Number.isFinite(h.x + h.y));
      assert.ok(h.state !== 'in' || !d.rock[d.at(Math.round(h.x), Math.round(h.y))], 'never in rock');
      shut = h.state === 'in' && WAYS.every((w) => !d.free(Math.round(h.x), Math.round(h.y), w)) ? shut + 1 : 0;
      assert.ok(shut * DT < 3, `${seed}: shut in at ${h.x},${h.y}`);
      for (const b of d.beasts) if (b.state === 'walk' && b.under < 0) assert.ok(d.dug[d.at(Math.round(b.x), Math.round(b.y))], 'a beast walks only in tunnels');
    }
  }
});

// (9 by 9; the four-row dig alone is 9 by 6: the lead, 12-23, 6:18 PM)
test('every picture is the one board, and hands back one thing: the squares he dug, in order, each once', () => {
  for (const [id, k] of Object.entries(PICTURE_KINDS)) { const g = k.make(1); assert.deepEqual([g.cols, g.rows, g.squares.length], [BOARD, id === 'dig-short' ? 6 : BOARD, 0], id); }
  const g = new DigGame(DIG_FIRST, 1), was = [...g.dug];
  road(g, [[3, 0], [3, 2], [1, 2], [3, 2], [3, 4]], 0);
  assert.deepEqual(g.squares.map((q) => `${q.x},${q.y}`), ['3,1', '3,2', '2,2', '1,2', '3,3', '3,4']);
  // (up through the earth into the open air he came in by: that was never his)
  const up = new DigGame(DIG_FIRST, 1);
  road(up, [[3, 0], [3, 2], [5, 2], [5, 0]], 0);
  assert.deepEqual(up.squares.map((q) => `${q.x},${q.y}`), ['3,1', '3,2', '4,2', '5,2', '5,1']);
  // (a room he opens is his too, every square of it; one he never opened is not)
  const r = new DigGame(DIG_FIRST, 1);
  road(r, [[3, 0], [3, 6]], 0);
  assert.deepEqual(r.squares.map((q) => `${q.x},${q.y}`), ['3,1', '3,2', '3,3', '3,4', '3,5', '3,6', '2,6', '1,6']);
  // (through the wall into a square he had dug before: open now, and not handed back again)
  const n = g.squares.length;
  road(g, [[2, 4], [2, 2]], 0);
  assert.ok(g.open(2, 3, 'up'));
  assert.equal(g.squares.length, n + 2);
  assert.deepEqual([...g.dug].flatMap((d, i) => (d && !was[i] ? [i] : [])).sort(), g.squares.map((q) => g.at(q.x, q.y)).sort());
});

test('a flick says a turn once: let go in the middle of a square he takes it at the next, one square; the way he was going, let go, is only let go', () => {
  const g = new DigGame(DIG_FIRST, 1);
  run(g, 'right', 0.1); g.step(DT, 'down'); run(g, null, 1.5);
  assert.deepEqual([g.him.x, g.him.y], [1, 1]);
  run(g, 'right', 0.1); run(g, null, 1.5);
  assert.deepEqual([g.him.x, g.him.y], [2, 1]);
});

test('the picture on every phone: upright under the hearts with the foot of the screen free, sideways with both sides free; turned, only its place moves', () => {
  // (SCOUT-W7's table, w7-carvings/: [screen], a square, free for the thumb)
  for (const [w, h, cell, free] of [[390, 844, 42, 330], [320, 782, 34, 340], [412, 915, 44, 380], [844, 390, 41, 230], [782, 288, 30, 250]]) {
    const r = pictureRect(BOARD, BOARD, w, h, true);
    assert.equal(r.cell, cell, `${w}x${h}`);
    assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.w <= w && r.y + r.h <= h);
    if (h > w) assert.ok(r.y >= FRAME.tall.hud && h - r.y - r.h >= free, `${w}x${h}: ${h - r.y - r.h} px under it`);
    else assert.ok(r.x >= free && w - r.x - r.w >= free, `${w}x${h}: ${r.x} px beside it`);
  }
  // (a shorter phone keeps the foot free and lets the squares be a little smaller)
  const short = pictureRect(BOARD, BOARD, 375, 667, true);
  assert.ok(short.cell >= 36 && 667 - short.y - short.h >= 195, `${short.cell}, ${667 - short.y - short.h} px under it`);
  // (a short old phone gives a little of the foot up before the squares go under 28 px)
  const old = pictureRect(BOARD, BOARD, 320, 568, false);
  assert.ok(old.cell >= 28 && 568 - old.y - old.h >= 160, `${old.cell}`);
});

test('round the picture lies the hall he stands in, dimmed: upright it slides down till he stands whole under the picture, sideways it stays', () => {
  const run = new PictureRun(PICTURE_KINDS['dig'].make(1), MATERIALS.stone, () => {}), back = { cv: { back: true } as unknown as CanvasImageSource, feet: 500, z: 0.9 };
  for (let i = 0; i < 40; i++) run.step(DT, null);
  assert.ok(run.full);
  for (const [w, h] of [[390, 844], [844, 390]]) {
    const at: number[] = [], none = () => {}, ctx = new Proxy({} as Record<string, unknown>, { get: (t, k) => (k === 'drawImage' ? (cv: unknown, _x: number, y: number) => { if (cv === back.cv) at.push(y); } : t[k as string] ?? none), set: (t, k, v) => { t[k as string] = v; return true; } }) as unknown as CanvasRenderingContext2D;
    run.draw(ctx, w, h, { x: 100, y: 300, w: 200, h: 200 }, false, back);
    const r = pictureRect(BOARD, BOARD, w, h, false);
    assert.equal(at[0], 0);
    if (h > w) assert.ok(at.length === 2 && back.feet + at[1] - 104 * back.z >= r.y + r.h, `his head is clear of it: ${at}`);
    else assert.equal(at.length, 1);
  }
});

const fingers = (owner: ThumbReader | null) => {
  const said: string[] = [], note = (s: string) => () => { said.push(s); }, own = { now: owner };
  const g = new TouchGestures({ move: (d: string) => said.push(`move ${d}`), climb: () => said.push('climb'), duck: (on: boolean) => { if (on) said.push('duck'); }, jumpPress: note('jump'), jumpRelease: () => {}, punch: note('punch'), punchCancel: () => {}, kick: note('kick'), mega: note('mega'), feedback: () => {} } as never,
    () => 390, { assist: () => true, air: () => false, refined: () => true, thumbs: () => own.now } as never);
  let t = 1000, x = 200, y = 600;
  return { g, said, own, down: () => g.down(1, x, y, t), up: () => { t += 16; g.up(1, x, y, t); }, slide: (dx: number, dy: number, n = 10, each?: () => void) => { for (let i = 0; i < n; i++) { t += 16; x += dx / n; y += dy / n; g.tick(t); g.move(1, x, y, t); each?.(); } } };
};
test('the thumb has four ways: every corner is said without lifting, right, up, right again too, and a flick up is only up', () => {
  const four = new FourWay(), f = fingers(four), ways: string[] = [];
  f.down();
  for (const [dx, dy] of [[60, 0], [0, -60], [60, 0], [0, 60], [-60, 0]]) { f.slide(dx, dy); ways.push(four.way!); }
  assert.deepEqual(ways, ['right', 'up', 'right', 'down', 'left']);
  f.up();
  assert.equal(four.way, null, 'lifted, he stops');
  f.down(); f.slide(20, -60, 5); assert.equal(four.way, 'up'); f.up();
  assert.deepEqual(f.said, [], 'and the usual slides, flicks and taps say nothing');
  // (wherever the last look left off, straight back or aside is said within a step and a bit of travel; a slanted slide stays one way)
  for (let far = 24; far < 80; far += 3) for (const [dx, dy, w] of [[-1, 0, 'left'], [0, 1, 'down'], [0, -1, 'up']] as const) {
    f.down(); f.slide(far, 0, far); assert.equal(four.way, 'right');
    f.slide(dx * 28, dy * 28, 28); assert.equal(four.way, w, `${far} px right, then 28 ${w}`);
    f.up();
  }
  // (a flick is believed at 12 px when its way is plain, at 24 when it is not)
  f.down(); f.slide(0, -13, 4); assert.equal(four.way, 'up'); f.up();
  f.down(); f.slide(14, -12, 4); assert.equal(four.way, null, 'which way?'); f.slide(12, 0, 4); assert.equal(four.way, 'right'); f.up();
  f.down(); f.slide(300, 120, 60, () => { if (four.way) assert.equal(four.way, 'right'); }); f.up();
});
test('the thumbs owned: any reader gets every finger, two at once; with no owner the touch layer is as it was; a finger the owner had is dead till it lifts', () => {
  const got: string[] = [], both: ThumbReader = { down: (id) => got.push(`down ${id}`), move: (id) => { if (got.at(-1) !== `move ${id}`) got.push(`move ${id}`); }, up: (id) => got.push(`up ${id}`), reset: () => {} };
  const f = fingers(both);
  f.g.down(1, 80, 600, 1000); f.g.down(2, 300, 600, 1010); f.g.move(1, 80, 560, 1030); f.g.move(2, 300, 640, 1040); f.g.up(1, 80, 560, 1060); f.g.cancelFinger(2, 1080);
  assert.deepEqual(got, ['down 1', 'down 2', 'move 1', 'move 2', 'up 1', 'up 2']);
  const off = fingers(null);
  off.down(); off.slide(60, 0);
  assert.deepEqual(off.said, ['move right']);
  // (somebody takes them with his thumb down: it is theirs from its next move; and given back, it does not run him)
  const four = new FourWay();
  off.own.now = four; off.slide(0, -40); assert.equal(four.way, 'up');
  off.own.now = null; off.said.length = 0; off.slide(60, 0); off.up();
  assert.deepEqual(off.said, []);
  off.down(); off.slide(60, 0); assert.deepEqual(off.said, ['move right'], 'put down again it is his thumb');
});
test('the keys have the same four ways, the newest one held first; the thumb goes before them; every input dropped, both forget', () => {
  const e = new InputEngine(), S = e.state, four = new FourWay();
  e.takeThumbs(four);
  S.right = true; assert.equal(e.pictureWay(four), 'right');
  S.up = true; assert.equal(e.pictureWay(four), 'up');
  S.up = false; assert.equal(e.pictureWay(four), 'right');
  four.down(1, 0, 0); four.move(1, 0, 40); assert.equal(e.pictureWay(four), 'down');
  e.clearAll();
  assert.deepEqual([e.pictureWay(four), four.way, e.thumbs === four], [null, null, true]);
  // (a flick over before anybody looked is said once)
  four.down(1, 0, 0); four.move(1, 30, 0); four.up(1);
  assert.deepEqual([four.way, e.pictureWay(four), e.pictureWay(four)], [null, 'right', null]);
  e.takeThumbs(null);
  assert.equal(e.thumbs, null);
});

test('on the engine: he stands at the wall and is in it, the stage holds still, and when it is done the real stone falls and is his step', () => {
  const sim = chairToy(DIG_TOY, (s) => digToyLayout(s, 'dig'), 'normal'), W = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'picture') as unknown as PicturePiece, T = DIG_ROW;
  const until = (fn: () => boolean, pad: () => Parameters<typeof sim.frame>[0] = () => ({}), s = 20) => { const n = Math.round(s / DT); for (let i = 0; i < n && !fn(); i++) sim.frame(pad()); assert.ok(fn(), `x ${Math.round(sim.p.x)} y ${Math.round(sim.p.y)}`); };
  // (run past, it does not take him)
  until(() => sim.p.x > T.wall + 160, () => ({ right: true }));
  assert.equal(W.run, null);
  until(() => sim.p.x < T.wall + 20, () => ({ left: true }));
  until(() => !!W.run);
  const held = { t: sim.e.gameTime, x: sim.p.x }, first = dugIn(W);
  sim.wait(0.6);
  until(() => first.him.x > 1.9, () => ({ right: true }));
  until(() => first.him.y > 1.9, () => ({ down: true }));
  until(() => first.him.y === 0, () => ({ up: true }));
  const dug = first.squares.length;
  assert.ok(dug >= 1);
  // (his thumb is the picture's now; left out of the edge he is out again, where he stood)
  until(() => first.him.x === 0, () => ({ left: true }));
  sim.wait(0.6);
  assert.ok(W.run, 'come back to the edge he is still in it');
  until(() => W.run === null, () => ({ left: true }));
  assert.ok(Math.abs(sim.p.x - held.x) < 12 && sim.e.gameTime - held.t < 0.2, 'the stage stood still');
  assert.equal(first.squares.length, dug);
  assert.ok(!W.walls[0].done && W.walls[0].stone === 'up');
  sim.wait(2);
  assert.equal(W.run, null, 'and it does not take him again while he stands there');
  const stood = sim.p.x;
  until(() => sim.p.x < stood - WALL.away - 5, () => ({ left: true }));
  until(() => !!W.run);
  const g = dugIn(W);
  assert.equal(g, first, 'the same picture, as he left it');
  for (const b of g.beasts) b.state = 'gone';
  until(() => W.run === null, () => ({}), 4);
  assert.ok(W.walls[0].done);
  const stone = sim.platforms.find((q) => q.id === W.walls[0].row.plat)!;
  assert.equal(stone.y, T.floor - T.hang - WALL.stone, 'it hangs');
  sim.wait(WALL.wobble - 0.2);
  assert.equal(W.walls[0].stone, 'wobble');
  until(() => W.walls[0].stone === 'down');
  assert.equal(stone.y, T.floor - WALL.stone);
  // (up on it and up the ledge; the ledge is over his double jump from the floor)
  sim.stand(T.stone, T.floor - WALL.stone);
  sim.frame({ right: true, press: true, jump: true });
  for (let i = 0; i < 60 && !(sim.p.grounded && sim.p.y < T.floor - T.rise + 2); i++) sim.frame({ right: true, jump: true, press: i === 9 });
  assert.equal(Math.round(T.floor - sim.p.y), T.rise);
  sim.wait(3);
  assert.equal(W.run, null, 'done with, it is only a wall');
});

/** the way to a place in line with him; let go in the last cell, so he stops in its middle */
const toPlace = (g: DigGame, x: number, y: number): Way | null => {
  const dx = x - g.him.x, dy = y - g.him.y;
  if (g.him.way && Math.abs(dx) + Math.abs(dy) < 0.97) return null;
  return dx > 1e-6 ? 'right' : dx < -1e-6 ? 'left' : dy > 0 ? 'down' : 'up';
};
/** he walks a road of places (each in line with the last), waiting `slow` s at each and `under` s at the last but two; what happened on it */
const road = (g: DigGame, places: Array<[number, number]>, slow: number, under = slow) => {
  const out: DigEvent[] = [];
  places.forEach(([x, y], k) => {
    for (let i = 0; i < 90 && g.him.state === 'in' && !g.done && (Math.abs(g.him.x - x) > 1e-6 || Math.abs(g.him.y - y) > 1e-6); i++) out.push(...g.step(DT, toPlace(g, x, y)));
    out.push(...run(g, null, k === places.length - 3 ? under : slow));
  });
  return out;
};
const small = (seed: number) => new DigGame(DIG_FIRST, seed);

test('the small carving: they sleep till their room is opened, yawn, then come; asleep or yawning they never touch him', () => {
  const g = small(1);
  run(g, null, 20);
  assert.deepEqual(g.beasts.map((b) => b.state), ['sleep', 'sleep']);
  assert.ok(road(g, [[3, 0], [3, 5]], 0).every((e) => e !== 'wake'), 'digging near it wakes nobody');
  assert.deepEqual(road(g, [[3, 6]], 0).filter((e) => e === 'wake'), ['wake'], 'beside it, its room is open: that one, only once');
  assert.ok(g.open(2, 6, 'right') && !g.free(3, 6, 'left'), 'open, and he cannot get past it');
  assert.deepEqual(g.beasts.map((b) => b.state), ['yawn', 'sleep']);
  run(g, null, DIG_FIRST.yawn - 0.3);
  assert.equal(g.beasts[0].state, 'yawn');
  assert.equal(g.rubs, 0, 'he stood beside it all that time');
  run(g, null, 1);
  assert.deepEqual([g.rubs, g.beasts[0].state, g.beasts[1].state], [1, 'home', 'sleep'], 'up, it has him; and the other sleeps on');
});

test('the small carving: the road it teaches, by a quick thumb and a slow one, each stepping aside when one is close, brings the stone down on them', () => {
  // (each corner `slow` s late; under the stone he steps out when a beast is `near` squares off)
  let two = 0, none = 0, rubs = 0, n = 0;
  for (const slow of [0, 0.15, 0.3]) for (const near of [2, 3]) for (let s = 1; s <= 25; s++, n++) {
    const g = small(s);
    road(g, [[3, 0], [3, 6], [3, 7], [5, 7], [5, 6], [4, 6], [4, 4]], slow);
    for (let i = 0; i < 300 && g.beasts.every((b) => b.state !== 'walk' || Math.hypot(b.x - g.him.x, b.y - g.him.y) > near); i++) g.step(DT, null);
    road(g, [[5, 4]], 0);
    rubs += +(g.rubs > 0);
    run(g, null, 1.5);
    two += +(g.pairs > 0); none += +(g.sent === 0);
  }
  console.log(`# the small carving's road, ${n} plays: both ${two}, one ${n - two - none}, none ${none}; touched on the way in ${rubs}`);
  assert.ok(none <= n * 0.1, `${none} of ${n} catch nobody`);
  assert.ok(rubs <= n * 0.1);
});

test('dug hollow, there is still a stone to use, soon: with no whole earth left one is carved in a tunnel and the square under it closes; and nobody ever goes home by himself (the lead, 12-23)', () => {
  // (all open but one cell with whole earth under it; he stays where they cannot come)
  const rows = ['P.=======', '.########', '=========', '=========', '==B===B==', '=========', '=========', '.........', '.........'];
  const g = own(rows);
  run(g, null, DIG.recarve + 4);
  assert.ok(g.stones.length > 0, 'one is carved in the tunnel');
  // (his own tunnels everywhere: each square dug by him)
  const all = own(['P........', '.........', '.........', '.........', '.........', '=Z#######'], 'beasts', 0); all.him.safe = 1e9;
  for (let y = 1; y < 5; y++) road(all, y % 2 ? [[Math.round(all.him.x), y], [8, y]] : [[8, y], [0, y]], 0);
  const n = all.squares.length, home = { x: all.him.x, y: all.him.y }; all.stones.length = 0; (all.spec as { keep: number }).keep = 2;
  let t = 0; while (all.stones.filter((q) => q.state === 'still').length < 2 && t < 10) { all.step(DT, null); t += DT; }
  assert.ok(t < 2 * DIG.recarve + 0.2, `two stones after ${t.toFixed(1)} s`);
  for (const q of all.stones) { assert.ok(!all.dug[all.at(q.x, q.y + 1)], 'whole earth under it'); assert.ok(!all.squares.some((k) => k.x === q.x && k.y === q.y + 1), 'and that square is no more his'); assert.ok(Math.hypot(q.x - home.x, q.y - home.y) > 1.5); }
  assert.ok(all.squares.length < n);
  // (none at all may be carved, and he only stands there: they tire, and stay)
  const none = own(['P.=======', '.########', '=========', '==B===B==', '=========', '=========']), ev = run(none, null, 3 * DIG.together);
  assert.equal(none.left, 2); assert.ok(!none.done && !ev.includes('away') && ev.filter((e) => e === 'tired').length >= 2);
});

test('the lesson is always had: by every hand every cat of the first picture goes by a stone, however often he is caught, and there is never long no stone to use', () => {
  for (const spec of [DIG_SHORT, DIG_FIRST]) for (const who of ['sure', 'ordinary', 'child'] as const) for (let k = 1; k <= 60; k++) {
    const g = new DigGame(spec, k), hand = digHand(g, who, k, 'short'); let bare = 0;
    for (let i = 0; i < 240 * 30 && !g.done; i++) { assert.ok(!g.step(DT, hand(DT)).includes('away')); bare = g.stones.some((q) => q.state === 'still') ? 0 : bare + DT; assert.ok(bare < 3.6, `${who} ${k}: ${bare.toFixed(1)} s`); }
    assert.ok(g.done, `${who} ${k}: not done`); assert.equal(g.sent, 2, `${who} ${k}`);
  }
});

test('a beast is never stopped for good: behind a stone in the tunnel it comes through the earth instead, and next door to him it comes out on him', () => {
  const g = own(['P........', '.........', '.........', '=B.......'], 'beasts', 0); g.him.safe = 1e9; g.beasts[0].until = 0;
  road(g, [[0, 0], [4, 0], [4, 3]], 0); g.him.safe = 1e9;
  // (one tunnel between them, and a stone in it)
  for (const x of [2, 3]) { g.dug[g.at(x, 3)] = 1; } for (const x of [1, 2, 3]) g.right[g.at(x, 3)] = 1;
  Object.assign(g.beasts[0], { x: 0, y: 3, state: 'walk', way: null }); g.stones.push({ x: 2, y: 3, state: 'still', t: 0, hit: 0, hold: 0, wait: 0 });
  assert.ok(run(g, null, 9).includes('eyes'), 'through the earth');
  const n = own(['P........', '.........', '=B.......'], 'beasts', 0); road(n, [[0, 0], [2, 0], [2, 1]], 0); n.him.safe = 1e9;
  Object.assign(n.beasts[0], { x: 1, y: 2, state: 'eyes', fromX: 1, fromY: 2, way: null });
  const ev = run(n, null, 4); assert.ok(ev.includes('out'), 'it does not sit on him as a pair of eyes');
});

test('the face in the wall sleeps, is never dug, and opens its eyes when the picture is done', () => {
  const g = new DigGame(DIG_FIRST, 1);
  assert.deepEqual(g.face, { x: 8, y: 6 });
  assert.ok(!g.free(7, 6, 'right') && !g.free(8, 5, 'down') && !g.free(8, 7, 'up'));
});

/** the road by letters, L R U D a square each and `.` a quarter second's wait, each corner `late` s late: the scout's own (w7-carvings/) */
const letters = (spec: DigSpec, plan: string, late: number, after = 2) => {
  const g = new DigGame(spec, 1), V: Record<string, Way> = { L: 'left', R: 'right', U: 'up', D: 'down' };
  let was = '';
  for (const c of plan) {
    if (c === '.') { run(g, null, 0.25); continue; }
    if (c !== was) run(g, null, late);
    was = c;
    const x = Math.round(g.him.x), y = Math.round(g.him.y), gone = () => Math.hypot(g.him.x - x, g.him.y - y);
    for (let i = 0; i < 20 && !g.rubs && !g.done && !(g.him.way === null && gone() > 0.5); i++) g.step(DT, gone() > 0.5 ? null : V[c]);
    if (g.rubs || g.done || gone() < 0.5) break;
  }
  run(g, null, after);
  return g;
};
const PAIR = (wait: number, side = 'R') => `DDDDDDDRUU${'.'.repeat(wait)}${side}UUUUU`, ONE = `RRRDDDDDDLUU${'.'.repeat(3)}LUUUU`;

test('the second carving: nobody passes a sleeper; held about a second the stone takes both of the pair, let go at once neither; the face ends it', () => {
  // (straight at the face past the pair: he stops at the first of them)
  const g = letters(DIG_SECOND, 'RRRRDDDDDDDRRR', 0, 1);
  assert.deepEqual([g.him.x, g.him.y, g.done], [5, 7, false]);
  for (const late of [0.05, 0.15, 0.35]) {
    assert.equal(letters(DIG_SECOND, 'RRRR' + PAIR(late > 0.3 ? 2 : 4), late).pairs, 1, `held a second, ${late}`);
  }
  assert.equal(letters(DIG_SECOND, 'RRRR' + PAIR(0), 0.05).sent, 0);
  const all = letters(DIG_SECOND, ONE + 'RRR' + PAIR(4) + 'LLDDDDDDDRRR', 0.15);
  assert.deepEqual([all.sent, all.done, all.rubs, all.stones.filter((q) => q.state !== 'gone').length], [3, true, 0, 0]);
  // (no new stone ever comes, and nobody is sent home to end it)
  const idle = new DigGame(DIG_SECOND, 1);
  idle.him.safe = 1e9;
  road(idle, [[3, 0], [3, 6], [2, 6], [4, 6]], 0);
  const ev = run(idle, null, 200);
  assert.ok(idle.beasts.some((b) => b.state === 'walk'));
  assert.deepEqual([ev.filter((e) => e === 'away' || e === 'carve').length, idle.left, idle.done], [0, 3, false]);
});

test('the deep carving: the stone he drops is the lock, and it drops on whoever came in behind him: the short road, the neat one and the greedy one', () => {
  const F = 'RRRDDDLR', M = 'DDDDDDRD', L = 'RRUUUR', OUT = '....LUU';
  const greedy = F + 'UUURRRDULLLLLDDDDDDDLRUURRURDDRD' + L + OUT;
  for (const [name, plan, sent, seeds] of [['short', 'RRRR' + M + L + OUT, 2, 2], ['neat', F + 'UUUR' + M + L + OUT, 3, 2], ['greedy', greedy, 3, 5]] as const) for (const late of [0, 0.1, 0.2]) {
    const g = letters(DIG_DEEP, plan, late);
    assert.deepEqual([g.done, g.sent, g.rubs, g.seeds.filter((q) => q.got).length], [true, sent, 0, seeds], `${name}, ${late}`);
    assert.ok(g.squares.some((q) => q.x === 7 && q.y === 3) && g.squares.some((q) => q.x === 7 && q.y === 2), 'the lock\'s own square and the hole are his');
  }
  // (the hole beside the face cannot be come at but through the lock)
  const d = new DigGame(DIG_DEEP, 1);
  assert.deepEqual([d.door, WAYS.filter((w) => d.free(7, 2, w))], [{ x: 7, y: 2 }, []]);
});

test('awake, a beast always comes the shortest road he has dug, turning round if that is shorter; he never holds a stone for nobody', () => {
  // (the lead's play: he stood under a stone with a short road to him, and it walked off the other way round)
  for (let s = 1; s <= 20; s++) {
    const g = new DigGame({ rows: ['P........', '.........', '.........', '.........', '.........', '.........', '=B.......', '.........', '.........'], end: 'beasts', keep: 0, yawn: 1 }, s), b = g.beasts[0];
    g.him.safe = 999;
    road(g, [[0, 0], [2, 0], [2, 3], [3, 3], [2, 3], [2, 6], [3, 6], [3, 8], [2, 8], [2, 7]], 0);
    Object.assign(g.him, { x: 3, y: 3, way: null, state: 'in', safe: 99 });
    Object.assign(b, { x: 3, y: 7, way: 'down', state: 'walk', until: 1e9 });
    const far = () => g.reach()[g.at(Math.round(b.x), Math.round(b.y))];
    const need = far() / DIG.beast;
    run(g, null, need + 0.7);
    assert.ok(Math.hypot(b.x - 3, b.y - 3) < 0.7, `${s}: ${b.x},${b.y} after ${need.toFixed(1)} s`);
  }
});

test('a human hand finishes every one of them; on the first, most plays send both beasts under a stone, in 25 to 40 s', () => {
  for (const who of ['sure', 'ordinary', 'child'] as const) for (let k = 1; k <= 15; k++) assert.ok(play(DIG_SECOND, who, k).done, `the second, ${who} ${k}`);
  // (the lock: straight to it, a stone on each sleeper first, or every seed first)
  for (const kind of ['short', 'neat', 'greedy'] as const) for (const who of ['sure', 'ordinary', 'child'] as const) {
    let seeds = 0, sent = 0;
    for (let k = 1; k <= 15; k++) { const p = play(DIG_DEEP, who, k, 240, kind); assert.ok(p.done, `the lock, ${kind} ${who} ${k}`); seeds += p.seeds; sent += p.sent; }
    if (kind === 'greedy') assert.ok(seeds / 15 > 4, `greedy, ${who}: ${seeds / 15} seeds`);
    // (a child's hand is caught too often for so few plays to say more than that it gets there)
    if (who !== 'child') assert.ok(sent / 15 > 1.8, `${kind} ${who}: ${sent / 15} sent off`);
  }
  for (const [who, most] of [['sure', 30], ['ordinary', 40], ['child', 50]] as const) {
    const q = Array.from({ length: 50 }, (_, k) => play(DIG_FIRST, who, k + 1)), t = q.map((p) => p.seconds).sort((a, b) => a - b);
    assert.ok(q.every((p) => p.done));
    const both = q.filter((p) => p.sent >= 2).length;
    console.log(`# the first picture, ${who}: both under a stone in ${both} of 50, half the plays under ${t[25].toFixed(0)} s`);
    assert.ok(both > 25 && t[25] <= most, `${who}: ${both} of 50, ${t[25]} s`);
  }
});

// ───────────── what a hand met (DIRECT-52's play by touch, 12-23)
test('the face answers whoever pushes at it, from every side: it opens an eye for a moment, once a push, and the picture goes on', () => {
  for (const [rows, way] of [[['P=@======', '........Z'], 'right'], [['P========', '.@.......', '........Z'], 'down'], [['.@.......', 'P========', '........Z'], 'up']] as Array<[string[], Way]>) {
    const g = own(rows);
    run(g, 'right', 0.2); run(g, null, 0.3);
    assert.equal(g.him.x, 1);
    assert.deepEqual(run(g, way, 1).filter((e) => e === 'face'), ['face'], `${way}: it answers, and does not chatter`);
    assert.ok(g.t - g.asked < DIG.answer && !g.done && g.rubs === 0);
    run(g, null, 1); assert.ok(g.t - g.asked > DIG.answer, 'and sleeps again');
    assert.deepEqual(run(g, way, 0.2).filter((e) => e === 'face'), ['face']);
  }
});

test('those under the stone he held stop, draw in under it and look up, and it gets every one of them; none of them touches him in that last moment; a stone he only ran by under stops nobody', () => {
  for (const held of [true, false]) {
    const g = own(['####O####', 'P========', '####=####', '####=####', '#########']), s = g.stones[0];
    Object.assign(g.him, { x: 4.6, y: 1, way: 'right' }); g.him.safe = 0; // (still on his way out from under it)
    g.beasts.push(...([[4.3, 1], [4, 1], [4, 2]] as const).map(([x, y]) => ({ x, y, way: (x > 4 ? 'right' : y > 1 ? 'up' : null) as Way | null, state: 'walk' as const, until: 1e9, fromX: 4, fromY: 1, homeX: 4, homeY: 1, under: -1 })));
    Object.assign(s, { state: 'wobble', t: 0, wait: DIG.let, hold: held ? 1 : 0 });
    const ev = run(g, null, 0.2);
    assert.equal(ev.includes('rub'), !held, held ? 'he is let be' : 'as ever: it has him');
    if (!held) continue;
    assert.ok(g.beasts.every((b) => b.look && Math.abs(b.x - 4) < 1e-6), 'under it, all of them, looking up');
    assert.ok(run(g, null, 1.2).includes('two')); assert.deepEqual([g.sent, g.left, g.rubs], [3, 0, 0]);
  }
});

test('let go a little late as he runs on under a stone, he stands under it; a flick aside from there still takes him out', () => {
  const at = (go: number) => { const g = own(['####O####', 'P........', '.........', '........Z'], 'beasts', 0); run(g, 'right', go / DIG.dig); run(g, null, 0.6); return g; };
  assert.equal(at(4.3).him.x, 4, 'a third of a square late'); assert.ok(at(4.3).holding);
  assert.equal(at(3.3).him.x, 4); assert.equal(at(4.7).him.x, 5, 'most of a square: he meant it'); assert.equal(at(5.3).him.x, 6, 'nowhere else is it taken back');
  const g = at(4); run(g, 'right', 0.04); run(g, null, 0.6);
  assert.equal(g.him.x, 5, 'a flick is a step');
});

test('three times caught, the one that caught him is tired: slower, and longer about its yawn, the more so after three more, and never gone; pushed at, a stone shrugs', () => {
  const g = own(['P========', '.........', '........Z', '........Z']), b = { x: 0, y: 0, way: null, state: 'walk' as const, until: 1e9, fromX: 0, fromY: 0, homeX: 0, homeY: 0, under: -1 };
  g.beasts.push(b);
  Object.assign(g.beasts[0], { state: 'walk', until: 1e9 }); // (one that is up too, and first of them, but far off)
  g.rubs = DIG.mercy - 1; g.him.safe = 0;
  assert.ok(run(g, null, DT).includes('tired'));
  assert.deepEqual(g.beasts.map((q) => [q.state as string, q.tired]), [['home', undefined], ['sleep', undefined], ['home', 1]]);
  const pace = (tired?: number) => { const t = own(['P========', '.........', '=B======='], 'beasts', 0); Object.assign(t.beasts[0], { state: 'walk', until: 1e9, x: 0, y: 2, way: 'right', ...(tired ? { tired } : {}) }); t.him.safe = 1e9; for (let i = 0; i < 9; i++) t.step(DT, null); return t.beasts[0].x; };
  assert.ok(pace(1) < pace() * 0.8 && pace(2) < pace(1) && pace(3) > pace() * 0.35, `${[pace(), pace(1), pace(2), pace(3)].map((q) => q.toFixed(2))}`);
  const k = own(['P========', 'O........', '#.......Z']);
  assert.deepEqual(run(k, 'down', 0.5), ['bump']); assert.equal(k.shrug.s, k.stones[0]); assert.equal(k.him.y, 0);
});

test('the first dig four rows deep: it is done by every hand, about as kind as the deeper one, and nobody gets under its fourth row but one', () => {
  for (const [who, most] of [['sure', 0.05], ['ordinary', 0.4], ['child', 1.3]] as const) {
    const q = Array.from({ length: 60 }, (_, k) => play(DIG_SHORT, who, k + 1)), rubs = q.reduce((a, p) => a + p.rubs, 0) / 60, t = q.map((p) => p.seconds).sort((a, b) => a - b);
    assert.ok(q.every((p) => p.done), who);
    assert.ok(rubs <= most, `${who}: put out ${rubs.toFixed(2)} times`);
    assert.ok(t[30] < 27, `${who}: half are done in ${t[30].toFixed(0)} s`);
  }
  const g = new DigGame(DIG_SHORT, 1);
  assert.equal(g.rows, 6); assert.ok([...Array(9)].every((_, x) => !g.rock[g.at(x, 5)]));
});

test('he calls: a tap with a stone held over his head ends their yawning, and they come; anywhere else, and to one asleep behind its earth, it is nothing', () => {
  const under = () => { const g = new DigGame(DIG_SHORT, 1); road(g, [[2, 0], [2, 4], [2, 5], [4, 5], [4, 3]], 0); return g; };
  const g = under(), left = g.beasts[0], right = g.beasts[1];
  assert.ok(g.holding); assert.deepEqual([left.state, right.state], ['yawn', 'sleep']);
  const was = left.until; assert.ok(was - g.t > 0.5, 'it would yawn on');
  g.call(); assert.ok(g.step(DT, null).includes('call'));
  assert.ok(left.until <= g.t + DIG.heard); assert.equal(right.state, 'sleep');
  run(g, null, 0.4); assert.equal(left.state, 'walk');
  // (not twice in a breath)
  g.call(); assert.ok(!g.step(DT, null).includes('call')); run(g, null, 0.4); g.call(); assert.ok(g.step(DT, null).includes('call'));
  // (walking in his tunnels: a tap is a tap)
  const h = new DigGame(DIG_SHORT, 1); road(h, [[2, 0], [2, 4]], 0);
  const y = h.beasts[0].until; h.call(); assert.ok(!h.step(DT, null).includes('call')); assert.equal(h.beasts[0].until, y);
  // (and one tapped there is not saved up for the stone)
  const k = under(); assert.ok(!k.step(DT, null).includes('call'));
});

test('the thumb: down and up at once is a tap, a flick and a held thumb are not, and a tap says no way', () => {
  const t = new FourWay();
  t.down(1, 100, 100, 0); t.move(1, 103, 98); t.up(1, 120); assert.equal(t.read(), null); assert.equal(t.readTap(), true); assert.equal(t.readTap(), false);
  t.down(1, 100, 100, 1000); t.move(1, 100, 60); t.up(1, 1080); assert.equal(t.read(), 'up'); assert.equal(t.readTap(), false);
  t.down(1, 100, 100, 2000); t.up(1, 2600); assert.equal(t.readTap(), false);
  t.down(1, 100, 100, 3000); t.reset(); t.up(1, 3050); assert.equal(t.readTap(), false);
});

test('caught once, by a cat or by a stone, he is shown the two together at once: the earth under the nearest stone is scratched open, dig here; not while he holds one up, never in a picture that wants nobody gone (READ-1; the lead, 12-24)', () => {
  const g = new DigGame(DIG_SHORT, 1); for (let i = 0; i < 12; i++) g.step(1 / 30, 'right'); for (let i = 0; i < 30; i++) g.step(1 / 30, 'down');
  assert.deepEqual([g.rubs, g.scratched], [0, []], 'nothing before he is caught');
  g.him.safe = 0; Object.assign(g.beasts[0], { x: g.him.x, y: g.him.y, way: null, state: 'walk' }); g.step(1 / 30, null);
  assert.equal(g.rubs, 1); assert.equal(g.beasts.some((b) => b.tired), false, 'and nobody is the slower for it yet: that is the third time');
  const [m, ...rest] = g.scratched; assert.ok(m && !rest.length); assert.ok(g.stones.some((q) => q.state === 'still' && q.x === m.x && q.y === m.y - 1), 'right under a stone');
  for (const b of g.beasts) b.state = 'gone'; assert.deepEqual(g.scratched, [], 'nobody left to send home');
  const h = new DigGame(DIG_SECOND, 1); for (let i = 0; i < 12; i++) h.step(1 / 30, 'right'); for (let i = 0; i < 30; i++) h.step(1 / 30, 'down'); h.rubs = 1; assert.deepEqual(h.scratched, []);
});

test('what it shows without a word: where he may begin, till he has dug; what the face waits for, a mark for each, out when that one is gone; pushed too early it frowns, and never opens an eye', () => {
  const g = new DigGame(DIG_SHORT, 1);
  assert.deepEqual(g.scratched, [{ x: 1, y: 1 }, { x: 1, y: 2 }], 'beside him and down');
  assert.deepEqual(g.marks, [{ who: 'beast', left: true }, { who: 'beast', left: true }]); assert.equal(g.frown, 1);
  g.beasts[0].state = 'gone'; assert.deepEqual(g.marks.map((m) => m.left), [false, true]);
  for (let i = 0; i < 12; i++) g.step(1 / 30, 'right'); assert.equal(g.scratched.length, 2, 'along the open top he has dug nothing');
  for (let i = 0; i < 30; i++) g.step(1 / 30, 'down'); assert.ok(g.squares.length > 0); assert.deepEqual(g.scratched, []);
  g.asked = g.t; g.step(1 / 30, null); assert.ok(g.frown < 0.1); for (let i = 0; i < DIG.answer * 30 + 2; i++) g.step(1 / 30, null); assert.equal(g.frown, 1);
  for (const spec of [DIG_SECOND, DIG_DEEP]) { const h = new DigGame(spec, 1); assert.deepEqual(h.marks, [{ who: 'him', left: true }], 'there it is him it waits for'); assert.ok(h.scratched.length >= 1); }
});
test('he leaps into it: the one in the hall goes dark, he flies small into his own square, and only then can he be moved', () => {
  const run = new PictureRun(PICTURE_KINDS['dig-short'].make(1), MATERIALS.stone, () => {}); let n = 0;
  while (run.phase === 'in' && n++ < 100) run.step(1 / 30, 'down');
  assert.ok(Math.abs(n / 30 - FRAME.leap) < 0.05); assert.equal((run.game as unknown as { game: DigGame }).game.t, 0);
  assert.deepEqual(run.game.place!(), { x: 0.5, y: 0.5 });
});
