/** THE DUG CARVING (ENG-W7DIG): its rules (pictures/dig.ts), its frame (pictures/pictureRun.ts), the thumb's four ways, and all of it on the engine */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { DT } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { DIG_ROW, DIG_TOY, digToyLayout } from './direct/digHarness.ts';
import { DIG, DigGame, type DigEvent } from './pictures/dig.ts';
import { WAYS, type Way } from './pictures/picture.ts';
import { FRAME, PictureRun, pictureRect } from './pictures/pictureRun.ts';
import { PICTURE_KINDS } from './pictures/kinds.ts';
import { WALL, type PicturePiece } from './pieces/picturePiece.ts';
import { TouchGestures } from './touchGestures.ts';
import { InputEngine } from './inputEngine.ts';
import { FourWay, type ThumbReader } from './thumbs.ts';
import { play } from '../../tools/difficulty/digHand.ts';

const run = (g: DigGame, way: Way | null, s: number): DigEvent[] => { const out: DigEvent[] = []; for (let i = 0; i < Math.round(s / DT); i++) out.push(...g.step(DT, way)); return out; };
/** a picture of a test's own */
const own = (rows: string[], end: 'either' | 'beasts' | 'seeds' = 'beasts') => new DigGame('tall', 1, end, rows);

for (const shape of ['tall', 'wide'] as const) test(`${shape}: the first ten seconds teach themselves: he digs under the first stone, and it comes down once he has gone by, never on him`, () => {
  const g = new DigGame(shape, 5);
  let wobbled = 0, fell = 0;
  for (let i = 0; i < 300; i++) for (const e of g.step(DT, i < 40 ? 'right' : null)) {
    if (e === 'wobble' && !wobbled) { wobbled = i; assert.ok(g.him.x >= 2.97, `it wobbles with him at ${g.him.x}`); }
    if (e === 'fall' && !fell) { fell = i; assert.ok(g.him.x > 3.5); }
  }
  assert.ok(wobbled && fell, 'it falls');
  assert.ok(Math.abs((fell - wobbled) * DT - DIG.wobble) < 0.1, 'a breath later');
  assert.equal(g.rubs, 0);
  assert.equal(g.seeds.filter((s) => s.got).length, 1, 'and he has the first seed');
  // (and there is no other way in: hard rock over it and under it)
  const f = new DigGame(shape, 5);
  assert.deepEqual(WAYS.filter((w) => f.free(f.start.x, f.start.y, w)), ['right']);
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

test('touched he is rubbed out and drawn again at the edge, his tunnels kept; three times, and one beast stays away', () => {
  const g = own(['P....', '.....', '.....', '..=B=']);
  run(g, 'right', 0.6);
  run(g, null, 0.4);
  const dug = [...g.dug];
  for (let k = 1; k <= DIG.mercy; k++) {
    g.him.safe = 0;
    Object.assign(g.beasts[0], { x: g.him.x, y: g.him.y, way: null });
    const out = [...g.step(DT, null)];
    assert.ok(out.includes('rub'));
    assert.equal(out.includes('away'), k === DIG.mercy, `after ${k}`);
    Object.assign(g.beasts[0], { x: 3, y: 3, way: null });
    run(g, null, DIG.rub + DIG.drawn + 0.1);
    if (!g.done) assert.deepEqual([g.him.state, g.him.x, g.him.y], ['in', 0, 0]);
  }
  dug.forEach((d, i) => { if (d) assert.equal(g.dug[i], 1); });
  assert.ok(g.done, 'both gone, or stayed away: done');
});

test('a way out is always there: pushed on out of the edge for a moment he leaves; a slip does not; no stone and no rock ever shuts him in', () => {
  const g = new DigGame('tall', 2);
  run(g, 'left', DIG.leave - 0.1);
  assert.ok(!g.leaving);
  run(g, null, 0.1); run(g, 'left', DIG.leave + 0.05);
  assert.ok(g.leaving);
  // (a wild thumb, five minutes a seed: he is never where no way is free)
  for (const shape of ['tall', 'wide'] as const) for (let seed = 1; seed <= 6; seed++) {
    const d = new DigGame(shape, seed, 'seeds');
    let r = seed; const rnd = () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296;
    let way: Way = 'right', shut = 0;
    for (let i = 0; i < 9000 && !d.done; i++) {
      if (rnd() < 0.08) way = WAYS[Math.floor(rnd() * 4)];
      d.step(DT, way);
      const h = d.him;
      assert.ok(d.inside(Math.round(h.x), Math.round(h.y)) && Number.isFinite(h.x + h.y));
      assert.ok(h.state !== 'in' || !d.rock[d.at(Math.round(h.x), Math.round(h.y))], 'never in rock');
      shut = h.state === 'in' && WAYS.every((w) => !d.free(Math.round(h.x), Math.round(h.y), w)) ? shut + 1 : 0;
      assert.ok(shut * DT < 3, `${shape} ${seed}: shut in at ${h.x},${h.y}`);
      for (const b of d.beasts) if (b.state === 'walk' && b.under < 0) assert.ok(d.dug[d.at(Math.round(b.x), Math.round(b.y))], 'a beast walks only in tunnels');
    }
  }
});

test('the phone turned: the picture starts again in its other shape, and what he has finished stays finished', () => {
  const p = new PictureRun(PICTURE_KINDS['dig-seeds'], 1, 'tall', undefined, () => {});
  for (let i = 0; i < 80; i++) p.step(DT, 'right', 'tall');
  const had = p.game.keep() as { seeds: boolean[] };
  assert.equal(had.seeds.filter(Boolean).length, 1);
  p.step(DT, null, 'wide');
  assert.ok(p.game.cols > p.game.rows);
  assert.deepEqual((p.game.keep() as { seeds: boolean[] }).seeds, had.seeds);
});

test('a cell is a thumb wide on every phone, both ways up, clear of the edges', () => {
  for (const [w, h] of [[320, 782], [390, 844], [412, 915], [844, 390], [782, 288]]) for (const hud of [false, true]) {
    const g = new DigGame(h > w ? 'tall' : 'wide'), r = pictureRect(g.cols, g.rows, w, h, hud);
    assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.w <= w && r.y + r.h <= h, `${w}x${h}`);
    assert.ok(r.cell >= (h < 300 ? 24 : 34), `${w}x${h}${hud ? ' with the HUD' : ''}: a cell is ${r.cell}`);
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
  e.takeThumbs(null);
  assert.equal(e.thumbs, null);
});

test('on the engine: he stands at the wall and is in it, the stage holds still, and when it is done the real stone falls and is his step', () => {
  const sim = chairToy(DIG_TOY, (s) => digToyLayout(s, 'dig-seeds'), 'normal'), W = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'picture') as unknown as PicturePiece, T = DIG_ROW;
  const until = (fn: () => boolean, pad: () => Parameters<typeof sim.frame>[0] = () => ({}), s = 20) => { const n = Math.round(s / DT); for (let i = 0; i < n && !fn(); i++) sim.frame(pad()); assert.ok(fn(), `x ${Math.round(sim.p.x)} y ${Math.round(sim.p.y)}`); };
  // (run past, it does not take him)
  until(() => sim.p.x > T.wall + 160, () => ({ right: true }));
  assert.equal(W.run, null);
  until(() => sim.p.x < T.wall + 20, () => ({ left: true }));
  until(() => !!W.run);
  const held = { t: sim.e.gameTime, x: sim.p.x };
  // (his thumb is the picture's now; left out of the edge he is out again, where he stood)
  until(() => W.run === null, () => ({ left: true }));
  assert.ok(Math.abs(sim.p.x - held.x) < 12 && sim.e.gameTime - held.t < 0.2, 'the stage stood still');
  assert.ok(!W.walls[0].done && W.walls[0].stone === 'up');
  sim.wait(2);
  assert.equal(W.run, null, 'and it does not take him again till he has gone away from it');
  until(() => sim.p.x < T.wall - 170, () => ({ left: true }));
  until(() => sim.p.x > T.wall - 20, () => ({ right: true }));
  until(() => !!W.run);
  const g = (W.run as unknown as { game: { game: DigGame } }).game.game;
  for (const s of g.seeds) s.got = true;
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

test('a human hand finishes it by the seeds, both shapes; by the beasts, mostly, and never stuck where no way is free', () => {
  for (const shape of ['tall', 'wide'] as const) for (const who of ['sure', 'ordinary', 'child'] as const) for (let s = 1; s <= 5; s++) assert.ok(play(shape, 'seeds', 'seeds', who, s).done, `${shape} ${who} ${s}`);
  assert.ok(FRAME.grow < 0.6);
});
