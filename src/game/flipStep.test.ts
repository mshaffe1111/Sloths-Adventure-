/** THE CRUST: whatever gets landed on, flips (flipStep.ts, pieces/flipPiece.ts; ENG-W5H): its rule, the one-flick thumb, and its toy (9-95) on the real engine at 30 frames */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { FLIP, FlickThumb, FlipWall, FOOT, OUT, fewest, flipFaults, flipNext, type FlipRow } from './flipStep.ts';
import { LAVA_TOY, lavaToyLayout, WALLS95, wallOf } from './direct/lavaHarness.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import type { FlipPiece } from './pieces/flipPiece.ts';

const DT = 1 / 30, UR = [0.66, -0.75] as const, UL = [-0.66, -0.75] as const, DR = [0.66, 0.75] as const, DL = [-0.66, 0.75] as const;
const row = (pic: readonly string[], o: Partial<FlipRow> = {}) => wallOf(pic, 1000, 1000, o);
const run = (w: FlipWall, s: number) => { for (let t = 0; t < s; t += DT) w.step(DT); };
const hop = (w: FlipWall, d: readonly [number, number], wait = FLIP.hop + 0.05) => { w.flick(d[0], d[1]); run(w, wait); };

test('a landing turns a step over: red, black, red again; black holds for ever, red a second, and then it sinks under him; it is back, red', () => {
  const w = new FlipWall(row(WALLS95.five));
  hop(w, UL);
  assert.equal(w.at, 0); assert.ok(!w.steps[0].red);
  run(w, 8); assert.equal(w.at, 0, 'on black he may think as long as he likes');
  hop(w, UR); hop(w, DL);
  assert.ok(w.at === 0 && w.steps[0].red, 'landed on twice: red again');
  run(w, FLIP.hold.normal - 0.2); assert.equal(w.at, 0);
  run(w, 1); assert.equal(w.sank, 1); assert.equal(w.at, FOOT, 'with ground under it he is at the foot'); assert.ok(!w.steps[2].red, 'the rest is as he left it');
  run(w, FLIP.back); assert.ok(w.steps[0].there && w.steps[0].red);
  const easy = new FlipWall(row(WALLS95.five), true);
  hop(easy, UL); hop(easy, UR); hop(easy, DL); run(easy, FLIP.hold.normal + 0.2); assert.equal(easy.at, 0, 'Easy holds longer');
});

test('it sinks: he drops to the step right below, which turns over too; over lava, with none below, it costs a heart', () => {
  const r = row([' #  ', '# # ', ' # #', '^   '], { lava: true }), w = new FlipWall(r);
  hop(w, UR); hop(w, UR); hop(w, UL);
  const top = r.steps.findIndex((q) => q.y === Math.min(...r.steps.map((s) => s.y))), low = r.steps.findIndex((q) => q.x === r.steps[top].x && q.y > r.steps[top].y);
  assert.equal(w.at, top);
  hop(w, DL); hop(w, UR);
  assert.ok(w.steps[top].red); run(w, 1.6);
  assert.equal(w.at, low); assert.ok(w.steps[low].red, 'he landed on it: it turned');
  run(w, 2); assert.ok(w.says.includes('burn')); assert.equal(w.at, FOOT);
});

test('one flick is one step: the nearest way to it is meant; a flick in the air waits for the landing; a level one between two means neither', () => {
  const w = new FlipWall(row(WALLS95.five));
  assert.equal(w.aim(0.95, -0.3), 1, 'askew, and only one step that side');
  hop(w, UL); assert.equal(w.aim(0, -1), 2, 'straight up, with one step up there');
  hop(w, UR); assert.equal(w.at, 2); assert.equal(w.aim(1, 0), 1, 'down right is the only one to that side');
  const m = new FlipWall(row(['# #', ' # ', '# #', ' ^ ']));
  m.flick(...UR); m.step(DT); m.flick(...UL); run(m, 1); assert.equal(m.landed, 2, 'the second waited'); assert.equal(m.at, m.row.steps.findIndex((q) => q.x === 1000 && q.y === 1000 - 2 * FLIP.dy));
  assert.equal(m.aim(1, 0.05), null); assert.notEqual(m.aim(0.9, -0.5), null);
  assert.equal(m.aim(...DR), 1);
});

test('the thumb: a long slide is one flick; turned, it is the next, lifted or not; a rest says nothing', () => {
  const got: string[] = [], t = new FlickThumb((x, y) => got.push(`${x > 0 ? 'r' : 'l'}${y > 0 ? 'd' : 'u'}`));
  t.down(1, 200, 600); for (let i = 1; i <= 20; i++) t.move(1, 200 + i * 8, 600 - i * 9); assert.deepEqual(got, ['ru']);
  for (let i = 1; i <= 6; i++) t.move(1, 360 - i * 8, 420 - i * 9); assert.deepEqual(got, ['ru', 'lu'], 'never lifted: a turn is the next one');
  t.up(1); t.down(2, 100, 100); for (let i = 0; i < 30; i++) t.move(2, 100 + (i % 3), 100 - (i % 2)); assert.equal(got.length, 2);
  t.move(2, 118, 116); assert.deepEqual(got.slice(2), ['rd']);
});

test('all black: the wall is whole, turns no more, and its way out is one flick; every wall of the toy can be done, and the first hop of the second one matters', () => {
  const w = new FlipWall(row(WALLS95.three));
  assert.ok(!flipNext(w.row, 2).includes(OUT));
  hop(w, UR); hop(w, UL); hop(w, UR); run(w, FLIP.whole + 0.1); assert.ok(w.whole);
  hop(w, DL); assert.ok(!w.steps[1].red && w.whole); hop(w, UR); hop(w, UR); assert.equal(w.at, OUT);
  for (const [k, pic] of Object.entries(WALLS95)) { const r = row(pic); assert.deepEqual(flipFaults(r), [], k); assert.equal(fewest(r), r.steps.length, `${k}: once each`); }
  assert.deepEqual([fewest(row(WALLS95.five), 0), fewest(row(WALLS95.five), 1)], [5, 9], 'left first, or right first');
  assert.match(flipFaults(row(['#   ', '    ', '  # ', ' ^  '])).join(), /no way of flicks/);
  assert.match(flipFaults(row(['*   ', '    ', '  # ', ' ^  '])).join(), /no step is one flick from its way out/);
});

for (const s of ['normal', 'easy'] as const) test(`${s}: the toy on the real engine: at the foot his thumb is the wall's, all black brings up the next, and past the last he has it back and goes out`, () => {
  setDifficulty(s); DIRECT_LEVELS[LAVA_TOY] = { id: LAVA_TOY, layouts: [{ normal: lavaToyLayout('normal'), easy: lavaToyLayout('easy') }] };
  try {
    withFixtureConfig(threadFixtureLevel(LAVA_TOY), () => {
      const r = new RealPlay(LAVA_TOY, 1), e = r.e as unknown as { pieces: Array<{ kind: string }>; input: { thumbs: unknown } }, f = e.pieces.find((q) => q.kind === 'flip') as unknown as FlipPiece;
      for (let i = 0; i < 300 && !f.on; i++) r.frame({ right: true });
      assert.ok(f.on && e.input.thumbs === f.thumb);
      const go = (...ways: ReadonlyArray<readonly [number, number]>) => { for (const d of ways) { f.wall.flick(...d); for (let i = 0; i < 14; i++) r.frame({}); } };
      go(UR, UL, UR); for (let i = 0; i < 12; i++) r.frame({});
      assert.ok(f.walls[0].whole); go(UR); assert.equal(f.k, 1); assert.ok(e.input.thumbs === f.thumb, 'one meaning of his thumb all the way up');
      go(UL, UR, DR, UR, UR); for (let i = 0; i < 12; i++) r.frame({}); go(UR);
      assert.ok(f.walls[1].whole && !f.on && e.input.thumbs === null);
      const x = r.p.x; for (let i = 0; i < 14; i++) r.frame({ right: true }); assert.ok(r.p.x > x + 60 && Math.abs(r.p.y - f.rows[1].out!.y) < 2, 'his own legs again');
    });
  } finally { delete DIRECT_LEVELS[LAVA_TOY]; setDifficulty('normal'); }
});
