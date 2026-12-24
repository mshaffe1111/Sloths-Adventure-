/** 7-4's slide as one row of a level laid by hand (w7Slide.ts SlideRow, direct/lay.ts Beat.slide; ENG-W5D, 12-23): the slide is Matt's, to the frame; the row only says where. */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { GameEngine } from './engine.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import type { DirectLayout, Floor } from './direct/lay.ts';
import { SLIDE_TOY, slideToyLayout, TODAYS_SLIDE } from './direct/slideHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { buildCourse, checkSlide, SLIDE, SlideSim, type SlideRow } from './w7Slide.ts';
import { digest, slideTape, type SlideHand } from './slideTape.ts';

type S = 'normal' | 'easy';
/** taken on World 7's base fa69c7ebd6b1 (12-23, 7:07 PM ET), before a line of the slide was touched: frames on the slide, its own steps, and the whole run from the hall's first step to two
 *  seconds in the chamber. Flags are not in it. NEVER take it again to make this pass: the slide is Matt's */
const BOOK: Record<string, readonly [frames: number, slide: string, all: string]> = {
  'normal sure': [3343, '8858d7ddc93dadf8', '357c0a7f44a4eea1'], 'normal idle': [3285, '8800733d98aba561', '2c826bf1a5fffa9c'], 'normal steers': [3285, '6d53f2e176222910', 'e7d071d1b5261976'],
  'easy sure': [3364, 'f0befc64cb17e337', 'f07122395a7f4749'], 'easy idle': [3321, 'd16988c196f789ad', 'ef71ae35ba5bec5e'], 'easy steers': [3321, 'e81d0b2f48896d41', 'bc1baff132fc34cd'],
};
const COURSES = 'f659e01868ce2bf8';
const HANDS: readonly SlideHand[] = ['sure', 'idle', 'steers'];

/** a layout played as a toy, on the slide toy's config */
function laid(s: S, L: DirectLayout): RealPlay {
  setDifficulty(s);
  DIRECT_LEVELS[SLIDE_TOY] = { id: SLIDE_TOY, layouts: [{ normal: L, easy: L }] };
  try { return withFixtureConfig(threadFixtureLevel(SLIDE_TOY), () => new RealPlay(SLIDE_TOY, 1)); } finally { delete DIRECT_LEVELS[SLIDE_TOY]; }
}
const old = (s: S) => { setDifficulty(s); return new RealPlay('7-4', 1); };
type Inside = { slideRun: { phase: string; sim: SlideSim; say: { text: string } | null }; checkpoint: { x: number; y: number }; lives: number };
const inside = (sim: RealPlay) => sim.e as unknown as Inside;
/** DIRECT-58's place for 7-4: today's hall high in a level 5,300 deep, a shaft beside it, the flag on a ledge under the chute's mouth */
const TALL: SlideRow = { breaks: { x0: 3300, x1: 3700, y: 580 }, out: { x: 5236, y: 300 }, flag: { x: 5278, floor: 510 } };
const f = (x0: number, x1: number, y: number, thin?: number): Floor => ({ x0, x1, y, style: 'moss_stone', ...(thin ? { thin } : {}) });
const tall = (slide = TALL): DirectLayout => ({
  width: 6400, height: 5300, spawn: { x: 220, floor: 580 }, exit: { x: 6100, floor: 5000 },
  beats: [{ name: 'the hall', x0: 0, x1: 5000, floors: [f(0, 3300, 580, 200), f(3700, 4700, 580, 200)], slide }, { name: 'the shaft', x0: 5000, x1: 6400, floors: [f(5180, 5330, 510, 40), f(5330, 6400, 700, 60), f(0, 6400, 5000)] }],
});

test('the slide is the one it was, to the frame: its own stage, both settings, one who does it all right, one who does nothing, one who only steers', () => {
  for (const s of ['normal', 'easy'] as const) for (const h of HANDS) {
    const t = slideTape(old(s), h), [frames, slide, all] = BOOK[`${s} ${h}`];
    assert.deepEqual([t.slide.length, digest(t.slide), digest(t.all)], [frames, slide, all], `${s} ${h}`);
  }
});

test('laid as a row in a level it is the same slide, every step of it: in its own hall, and high in a level 5,300 deep', () => {
  for (const s of ['normal', 'easy'] as const) for (const h of HANDS) {
    const a = slideTape(old(s), h);
    for (const [name, L, row] of [['its own hall', slideToyLayout(s), TODAYS_SLIDE], ['a tall level', tall(), TALL]] as const) {
      const b = slideTape(laid(s, L), h), at = a.slide.findIndex((q, i) => q !== b.slide[i]);
      assert.equal(at, -1, `${s} ${h}, ${name}: other at frame ${at}: ${a.slide[at]} | ${b.slide[at]}`);
      assert.equal(b.slide.length, a.slide.length);
      assert.deepEqual(b.flags, a.flags);
      assert.ok(Math.abs(b.out.x - a.out.x - (row.out.x - TODAYS_SLIDE.out.x)) < 1e-6 && Math.abs(b.out.y - a.out.y - (row.out.y - TODAYS_SLIDE.out.y)) < 1e-6, 'he comes out where the row says');
      assert.deepEqual([b.out.vx, b.out.vy, b.out.hp], [a.out.vx, a.out.vy, a.out.hp]);
    }
  }
});

test('one more flag, 1.2 s before the climax, and nothing else in the course: 40 rolls of each setting', () => {
  const h = createHash('sha1');
  for (const easy of [false, true]) for (let seed = 1; seed <= 40; seed++) {
    const { flags, ...c } = buildCourse(seed, easy), t = (z: number) => z / c.speed;
    h.update(JSON.stringify([c, flags.slice(0, 3)]));
    assert.equal(flags.length, 4);
    const before = Math.max(...c.obstacles.filter((o) => o.z < flags[3]).map((o) => o.z + o.len)), after = Math.min(...c.obstacles.filter((o) => o.z > flags[3]).map((o) => o.z));
    assert.ok(Math.abs(t(flags[3]) - 80.8) < 0.4, `roll ${seed}: at ${t(flags[3])}`);
    assert.ok(t(flags[3] - before) >= 0.8 && t(after - flags[3]) >= 1.15, `roll ${seed}: ${t(flags[3] - before).toFixed(2)} s after the last thing, ${t(after - flags[3]).toFixed(2)} s before the next`);
    assert.deepEqual(checkSlide({ ...c, flags }), []);
  }
  assert.equal(h.digest('hex').slice(0, 16), COURSES, 'the course itself, and its first three flags');
});

test('a life lost in the climax comes back to that flag', () => {
  for (const s of ['normal', 'easy'] as const) {
    const sim = laid(s, tall()), e = inside(sim), run = e.slideRun;
    sim.stand(3280, 580);
    for (let k = 0; k < 300 && run.phase !== 'slide'; k++) sim.frame({ right: true });
    assert.equal(run.phase, 'slide');
    const c = run.sim.c;
    run.sim.z = 95 * c.speed; run.sim.flagZ = c.flags[3];
    const lives = e.lives;
    // (the engine's own: RealPlay's ends the run instead)
    sim.p.hp = 0; (GameEngine.prototype as unknown as { loseLife(how: string): void }).loseLife.call(sim.e, 'hurt');
    for (let k = 0; k < 120 && run.sim.z > c.flags[3] + 1; k++) sim.frame();
    assert.ok(e.lives < lives, 'a life went');
    assert.ok(run.phase === 'slide' && run.sim.z < c.flags[3] + 3 * c.speed && run.sim.z >= c.flags[3], `${s}: back at ${(run.sim.z / c.speed).toFixed(1)} s`);
  }
});

test('out of the slide the row\'s flag is his, and the slide does not begin again wherever the level sets him down', () => {
  const sim = laid('normal', tall()), t = slideTape(sim, 'sure'), e = inside(sim);
  assert.ok(t.secs > 110 && t.secs < 112);
  assert.deepEqual({ x: e.checkpoint.x, y: e.checkpoint.y }, { x: 5278, y: 510 });
  // (set down in the shaft before he ever slid, as a level's own tests and its flags do)
  const two = laid('normal', tall());
  two.stand(5250, 510);
  for (let k = 0; k < 90; k++) two.frame();
  assert.equal(inside(two).slideRun.phase, 'hall');
  assert.ok(two.stage.checkpoints!.some((q) => q.x === 5278 && q.y === 510), 'and it stands there to be seen');
});

test('what the row refuses, in words', () => {
  const no = (L: DirectLayout, why: RegExp) => assert.throws(() => laid('normal', L), why);
  const T = tall(), hall = (floors: Floor[]): DirectLayout => ({ ...T, beats: [{ ...T.beats[0], floors }, T.beats[1]] });
  no(tall({ ...TALL, breaks: { x0: 3300, x1: 3500, y: 580 } }), /breaks over 200 px/);
  no(hall([f(0, 3200, 580, 200), f(3700, 4700, 580, 200)]), /no floor at y 580 up to x 3300/);
  no(hall([f(0, 3300, 580, 200), f(3700, 3900, 580, 200)]), /does not run on/);
  no(hall([f(0, 3300, 580, 200), f(3700, 4700, 580, 200), f(3400, 3500, 700, 40)]), /something solid stands in the break/);
  no(tall({ ...TALL, flag: { x: 5278, floor: 540 } }), /no floor under its flag/);
  no(tall({ ...TALL, out: { x: 5236, y: 530 } }), /comes out inside something solid/);
  no({ ...T, beats: [T.beats[0], { ...T.beats[1], slide: TALL }] }, /two slides/);
});

test('his slide is as long as ever: 110 s of it, the light at its end after that', () => {
  for (const easy of [false, true]) { const c = buildCourse(1, easy); assert.ok(Math.abs(c.length / c.speed - 110.4) < 0.5, `${c.length / c.speed}`); }
  assert.equal(SLIDE.outro, 1.4);
});
