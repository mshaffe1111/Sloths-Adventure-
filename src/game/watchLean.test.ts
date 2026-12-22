/**
 * ENG-WATCH3 (the lead's ruling 12-21 4:37 PM, item 4 of ENG-MIDPLAY-B's REPORT):
 *   - Dot's danger watch (dotGuideWatch.ts inDanger) leans the way he FACES: 212 px ahead of his middle and 168 px behind it, both ways;
 *   - a lesson card's and a story panel's safe-to-stop (engine.ts safeToStop, lessons.ts cardSafe) takes the same lean, so the two agree;
 *   - an animal's middle is its x (watchReach.ts foeMid): the kick reach and the floor under one leaving read half its width too far right.
 * The reach cases go through what the base has too (no new export), so on the base this file loads and is RED by behaviour.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay } from './realPlay.ts';
import { CastPlay } from './castPlay.ts';
import { inDanger } from './dotGuideWatch.ts';
import type { GuideView } from './dotGuideView.ts';

const AHEAD = 212, BEHIND = 168, UP = 150, HAZARD = 240, LEAN = 22;
type Facing = 1 | -1;
type Eng = {
  player: { x: number; y: number; vy: number; width: number; height: number; facing: Facing; grounded: boolean; climbing: boolean; invincibleTimer: number };
  enemies: Array<Record<string, unknown>>;
  hazards: Array<{ x: number; y: number }>;
  platforms: unknown[];
  collectibles: unknown[];
  boss: unknown;
  safeToStop(): boolean;
  somethingToKick(): boolean;
};
const WAYS: ReadonlyArray<[Facing, string]> = [[1, 'facing right'], [-1, 'facing left']];

const view = (facing: Facing, o: { foe?: [number, number]; hazard?: [number, number] }) => ({
  px: 1000, py: 500, pw: 44, ph: 48, facing, hurt: false, grounded: true, climbing: false, swinging: false, hanging: false, gliding: false, vy: 0,
  enemies: o.foe ? [{ x: 1000 + o.foe[0], y: 500 + o.foe[1], defeated: false, type: 'snake', width: 60 }] : [],
  hazards: o.hazard ? [{ x: 1000 + o.hazard[0], y: 500 - 24 + o.hazard[1] }] : [],
}) as unknown as GuideView;

for (const [f, way] of WAYS) {
  test(`Dot's watch, ${way}: an animal is at hand ${AHEAD} px ahead of his middle and ${BEHIND} px behind it`, () => {
    const at = (u: number, dy = 0) => inDanger(view(f, { foe: [u * f, dy] }));
    assert.equal(at(AHEAD - 1), true, 'just inside, ahead');
    assert.equal(at(AHEAD + 1), false, 'just outside, ahead');
    assert.equal(at(-(BEHIND - 1)), true, 'just inside, behind');
    assert.equal(at(-(BEHIND + 1)), false, 'just outside, behind');
    assert.equal(at(100, UP - 1), true);
    assert.equal(at(100, UP + 1), false, 'a storey above or below is not at hand');
  });

  test(`Dot's watch, ${way}: a thing on its way to him counts ${HAZARD} px round a point ${LEAN} px ahead of his middle`, () => {
    const at = (u: number) => inDanger(view(f, { hazard: [u * f, 0] }));
    assert.equal(at(HAZARD + LEAN - 1), true);
    assert.equal(at(HAZARD + LEAN + 1), false);
    assert.equal(at(-(HAZARD - LEAN - 1)), true);
    assert.equal(at(-(HAZARD - LEAN + 1)), false);
  });

  test(`a card's safe-to-stop, ${way}, takes the same lean (the real engine)`, () => {
    const e = new RealPlay('1-1', 1).e as unknown as Eng;
    const p = e.player;
    const safe = (o: { foes?: Array<[number, number]>; hazard?: number }) => {
      Object.assign(p, { facing: f, grounded: true, climbing: false, vy: 0, invincibleTimer: 0 });
      e.enemies = (o.foes ?? []).map(([u, dy]) => ({ x: p.x + u * f, y: p.y + dy, width: 60, height: 30, type: 'snake', defeated: false }));
      e.hazards = o.hazard === undefined ? [] : [{ x: p.x + o.hazard * f, y: p.y }];
      return e.safeToStop();
    };
    assert.equal(safe({}), true, 'nothing near: safe');
    assert.equal(safe({ foes: [[AHEAD - 1, 0]] }), false, 'just inside, ahead');
    assert.equal(safe({ foes: [[AHEAD + 1, 0]] }), true, 'just outside, ahead');
    assert.equal(safe({ foes: [[-(BEHIND - 1), 0]] }), false, 'just inside, behind');
    assert.equal(safe({ foes: [[-(BEHIND + 1), 0]] }), true, 'just outside, behind');
    assert.equal(safe({ hazard: HAZARD + LEAN - 1 }), false);
    assert.equal(safe({ hazard: HAZARD + LEAN + 1 }), true);
    assert.equal(safe({ hazard: -(HAZARD - LEAN + 1) }), true);
    // (the nearest across is on a ledge 300 px below; the one beside him is the one that matters)
    assert.equal(safe({ foes: [[10, 300], [120, 0]] }), false, 'an animal far below does not hide the one 120 px ahead');
  });
}

test("the kick reach is measured to an animal's MIDDLE, its x: a 60 px wide one 250 px ahead is in reach, one 270 px behind is not", () => {
  const e = new RealPlay('1-1', 1).e as unknown as Eng;
  const p = e.player;
  const at = (dx: number) => {
    e.enemies = [{ x: p.x + dx, y: p.y - p.height / 2, width: 60, defeated: false }];
    e.boss = null;
    e.collectibles = [];
    return e.somethingToKick();
  };
  assert.equal(at(250), true, 'x + width / 2 read it 280 px off');
  assert.equal(at(-270), false, 'x + width / 2 read it 240 px off');
  assert.equal(at(-250), true);
  assert.equal(at(270), false);
});

test("an animal leaving sinks to the floor under its MIDDLE: 10 px short of a ledge's end the ledge still holds it", () => {
  const ledge = { x: 0, y: 500, width: 1000, height: 40 }, below = { x: 0, y: 900, width: 3000, height: 40 };
  const s = { x: 990, y: 500, minX: 0, maxX: 1000, facing: -1, asleep: false, phase: 'calm', leaving: true, t: 0.05, stunUntil: 0 };
  const e = { x: 990, y: 480, width: 90, height: 30, state: 'idle', glide: 0 };
  const m = { e, s, def: {}, foot: 20 };
  // (a leaving step late in its glide, straight down: its drop is past the ledge's top, so only the floor stops it)
  Object.assign(s, { t: 1, facing: 0 });
  (CastPlay.prototype as unknown as { sync(m: unknown, t: number, dt: number, easy: boolean): void }).sync.call({ ground: [ledge, below] }, m, 1, 1 / 30, false);
  assert.equal(e.y, 480, 'it stands on the ledge (x + width / 2 looked 35 px past its end and let it sink through)');
});

test("a lesson ABOUT an animal is held back by none; another lesson still is by one at hand (the real engine's lessonTick)", () => {
  const r = new RealPlay('1-1', 1);
  for (let i = 0; i < 100; i++) r.frame();
  const e = r.e as unknown as Eng & { lessonSeen: Set<string>; lessonWaiting: unknown; lessonQuietUntil: number; lessonTick(): void; callbacks: { onLesson?: (id: string) => void } };
  const proto = Object.getPrototypeOf(e) as { lessonTick(): void };
  const p = e.player;
  const sent = (foes: Array<[string, number, number]>, had: string[] = [], left = '') => {
    Object.assign(p, { facing: 1, grounded: true, climbing: false, vy: 0, invincibleTimer: 0 });
    e.enemies = foes.map(([type, dx, dy], id) => ({ id, type, x: p.x + dx, y: p.y + dy, width: 60, height: 30, defeated: false }));
    e.hazards = [];
    e.lessonSeen = new Set(['fruit', 'gap', 'checkpoint', 'climb', 'bounce', 'swing', 'foe', ...had].filter((q) => q !== left));
    e.lessonWaiting = null;
    e.lessonQuietUntil = 0;
    const got: string[] = [];
    e.callbacks.onLesson = (id) => got.push(id);
    for (let i = 0; i < 6; i++) proto.lessonTick.call(e);
    return got;
  };
  assert.deepEqual(sent([['jaguar', 120, 0]]), ['tough'], 'the big one 120 px ahead: its own lesson comes');
  assert.deepEqual(sent([['jaguar', 200, 0], ['snake', 60, 0]]), ['tough'], 'a snake in front of it does not hold it (5-6, 10-1)');
  // (the first animal beaten and the big one known: the checkpoint's lesson, 60 px from the flag he has just passed)
  const cps = (e as unknown as { currentStage: { checkpoints: Array<{ x: number; y: number; reached: boolean }> } }).currentStage;
  cps.checkpoints = [{ x: p.x - 60, y: p.y, reached: true }];
  const flag = (foes: Array<[string, number, number]>) => sent(foes, ['tough'], 'checkpoint');
  assert.deepEqual(flag([]), ['checkpoint']);
  assert.deepEqual(flag([['snake', 60, 0]]), [], 'a snake at his feet still holds any other lesson');
  assert.deepEqual(flag([['snake', 60, 0], ['snake', 10, 300]]), [], 'and one far below does not hide it');
});
