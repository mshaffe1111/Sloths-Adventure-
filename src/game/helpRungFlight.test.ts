// The help ladder's first rung OFF 1-1 (ENG-HL1; help.md §4's 3 row), flown in the real engine at 30 fps on real stages: three put-backs
// at one piece and Dot says, once, the line the game already teaches for that piece's move, in the player's control shape; a 4th says
// nothing; standing past the piece resets its count; a piece with no taught line for the shape says nothing (logged `untaught`); 1-1
// keeps its own ladder (no rung there). Every put-back here is a real one: a let-go off the liana toy's liana into the water (a life lost, the
// respawn at the flag), a drop off 3-2's root into its teaching water (back on the bank), a fall into a 1-2 gap (a soft fall on Easy, a
// life lost to the pit on Normal). The words are read from the game's own data here, never copied: dotLinesData.ts, LESSON_DOT, MOVE_LINES.
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { recorder } from './playRecorder.ts';
import { setControlStyle } from './controlPrefs.ts';
import { dotText } from './dotLines.ts';
import { LESSON_DOT } from './lessons.ts';
import { MOVE_LINES, helpLineOnScreen } from './helpLadder.ts';
import { stuckLine } from './stuckHelper.ts';
import { dotHelp, setDotHelp } from './dotGuideHelp.ts';
import type { Platform, Rope, Vine } from './types.ts';
import { withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { LIANA_TOY, lianaToyLayout } from './direct/lianaHarness.ts';

type Shape = 'screen' | 'pad' | 'keys';
type Setting = 'easy' | 'normal';
type Eng = {
  platforms: Platform[];
  vines: Vine[];
  ropes: Rope[];
  lives: number;
  maxLives: number;
  isGameOver: boolean;
  player: { x: number; y: number };
  currentStage: { waterY?: number; spawnX: number };
  rung?: unknown;
  help?: unknown;
  stop(): void;
};

/** the player's controls, as lessonInputMode reads them: a touch screen (thumb gestures or the pad) or a keyboard */
function shape(s: Shape) {
  const w = globalThis as unknown as { window: { matchMedia?: unknown }; navigator?: { maxTouchPoints?: number } };
  w.window.matchMedia = () => ({ matches: s !== 'keys' });
  setControlStyle(s === 'pad' ? 'pad' : 'screen');
}

function open(id: string, setting: Setting, s: Shape) {
  setDifficulty(setting);
  shape(s);
  const events: string[] = [];
  const was = recorder.event;
  recorder.event = function (this: typeof recorder, what: string, detail?: string | number) {
    events.push(`${what} ${detail ?? ''}`.trim());
    return was.call(this, what, detail);
  } as typeof recorder.event;
  // (a toy row: laid as a direct level and found by its id while the run is built, as dotLamp.test.ts flies its toy)
  const toy = id === LIANA_TOY;
  if (toy) DIRECT_LEVELS[id] = { id, layouts: [{ normal: lianaToyLayout('normal'), easy: lianaToyLayout('easy') }] };
  const r = toy ? withFixtureConfig(threadFixtureLevel(id), () => new RealPlay(id, 1)) : new RealPlay(id, 1);
  const e = r.e as unknown as Eng;
  // (the engine's own loseLife, not RealPlay's stub: a splash is a real lost life and a respawn at the flag; lives enough for the flight)
  delete (r.e as unknown as { loseLife?: unknown }).loseLife;
  e.lives = e.maxLives = 12;
  const puts = () => events.filter((v) => /^(softFall|lostLife (water|pit))/.test(v)).length;
  const helps = () => events.filter((v) => v.startsWith('help '));
  return {
    r, e, events, puts, helps,
    done() {
      recorder.event = was;
      if (toy) delete DIRECT_LEVELS[id];
      setDifficulty('normal');
      shape('keys');
      e.stop();
    },
  };
}
type Flight = ReturnType<typeof open>;

/** frames until the put-back count moves (8 s at most), then 3 s more for the beat, the respawn and his line */
function settle(f: Flight, n0: number) {
  for (let i = 0; i < 240 && f.puts() === n0; i++) f.r.frame();
  assert.equal(f.puts(), n0 + 1, 'one real put-back');
  for (let i = 0; i < 90; i++) f.r.frame();
}

// ───────────── the pieces, read from the stages as laid ─────────────
/** the liana toy's liana over its water, and the ledge before it (direct/lianaHarness.ts, 3-84): deadly water under a liana (a let-go is
 *  a lost life), read from the stage as laid. Was 3-8's GENERATED roll 1 (ENG-36R, 12-10), and 3-6's before that; moved to its own toy
 *  row before the hand-made 3-8 replaces the roll (ENG-38A P0). Not 3-4: its one liana over water is teaching water (safeWater) */
function lianaOverWater(e: Eng): { v: Vine; from: Platform } {
  const water = e.currentStage.waterY!;
  for (const v of e.vines) {
    if (v.vineType !== 'swing_liana' && !v.isSwingingVine) continue;
    if (e.platforms.some((q) => q.x < v.x + 40 && q.x + q.width > v.x - 40 && q.y > v.bottomY && q.y < water)) continue;
    const from = e.platforms.filter((q) => q.type === 'solid' && q.x + q.width < v.x && q.x + q.width > v.x - 260 && q.width >= 60).sort((a, b) => b.x + b.width - (a.x + a.width))[0];
    if (from) return { v, from };
  }
  throw new Error('no liana over water');
}
/** a let-go swinging backward: he flies back short of the ledge, into the water */
function lianaFail(f: Flight, p: { v: Vine; from: Platform }) {
  const n0 = f.puts();
  f.r.stand(p.from.x + p.from.width - 30, p.from.y);
  for (let i = 0; i < 6; i++) f.r.frame();
  f.r.swing(p.v, { angle: 0.1, omega: -1.2, len: 120 });
  f.r.frame();
  f.r.frame({ press: true });
  settle(f, n0);
}
/** 3-2's root over its teaching water, and the bank before it */
function rootOverWater(e: Eng): { rope: Rope; from: Platform } {
  for (const rope of e.ropes) {
    const from = e.platforms.find((q) => q.type === 'solid' && Math.abs(q.x + q.width - rope.x0) < 80 && Math.abs(q.y - rope.g0) < 10);
    if (rope.required && from) return { rope, from };
  }
  throw new Error('no root over water');
}
/** a let-go (pad down) halfway along the root */
function rootFail(f: Flight, p: { rope: Rope; from: Platform }) {
  const n0 = f.events.length;
  f.r.stand(p.from.x + p.from.width - 20, p.from.y);
  for (let i = 0; i < 6; i++) f.r.frame();
  f.r.hang(p.rope, (p.rope.x0 + p.rope.x1) / 2, p.rope.y + 40);
  for (let i = 0; i < 4; i++) f.r.frame();
  for (let i = 0; i < 6; i++) f.r.frame({ down: true });
  // (the teaching water sets him back on the bank with no recorder moment of its own: he is back on the bank when it has)
  for (let i = 0; i < 150; i++) f.r.frame();
  assert.ok(Math.abs(f.e.player.x - p.from.x - p.from.width) < 400 && f.events.length >= n0, 'back on the bank');
}
/** 1-2's first open gap past the start: a ledge with nothing under its lip */
function gapAhead(e: Eng): Platform {
  for (const P of e.platforms) {
    if (P.type !== 'solid' || P.width < 120 || P.catch) continue;
    const edge = P.x + P.width;
    if (edge < e.currentStage.spawnX + 300) continue;
    if (e.platforms.some((q) => q !== P && q.x < edge + 60 && q.x + q.width > edge + 20 && q.y > P.y - 40)) continue;
    return P;
  }
  throw new Error('no gap');
}
/** a press too late: off the lip, too slow to make it */
function gapFail(f: Flight, P: Platform) {
  const n0 = f.puts();
  f.r.stand(P.x + P.width - 40, P.y);
  for (let i = 0; i < 8; i++) f.r.frame();
  f.r.fly(P.x + P.width + 40, P.y - 30, 60, 0, 0);
  settle(f, n0);
}
const said = (f: Flight, text: string) => f.r.said.filter((s) => s.text === text).length;

// ───────────── the words each piece should get (the game's own) ─────────────
const LEAP: Record<Shape, string> = { screen: dotText('lesson.swing.leap'), pad: LESSON_DOT.swing.padHeld!, keys: LESSON_DOT.swing.keysHeld! };
const SINGLE: Record<Shape, string> = { screen: MOVE_LINES.single.touch, pad: MOVE_LINES.single.pad, keys: MOVE_LINES.single.pad };
const CREEP = dotText('lesson.rope.creep');

for (const setting of ['easy', 'normal'] as const) {
  for (const s of ['screen', 'pad', 'keys'] as const) {
    test(`liana toy ${setting}, ${s}: three splashes off the liana over the water, Dot's let-go line once, at the 3rd; a 4th says nothing`, () => {
      const f = open(LIANA_TOY, setting, s);
      try {
        const p = lianaOverWater(f.e);
        const line = LEAP[s];
        assert.ok(line, 'a taught let-go line');
        for (let k = 1; k <= 2; k++) {
          lianaFail(f, p);
          assert.equal(said(f, line), 0, `nothing at put-back ${k}`);
        }
        lianaFail(f, p);
        assert.equal(said(f, line), 1, 'her let-go line at the 3rd');
        assert.deepEqual(f.helps(), [`help move liana:${p.v.id} 3 ${setting === 'easy' ? 'E' : 'N'} leap`], 'the recorder: the line given, its piece key, the count');
        lianaFail(f, p);
        assert.equal(said(f, line), 1, 'a 4th put-back says nothing');
        assert.equal(f.helps().length, 1, 'and logs nothing');
      } finally {
        f.done();
      }
    });
  }
}

for (const setting of ['easy', 'normal'] as const) {
  test(`3-2 ${setting}, touch: three drops off the root into the water, the creep line once, at the 3rd`, () => {
    const f = open('3-2', setting, 'screen');
    try {
      const p = rootOverWater(f.e);
      rootFail(f, p);
      rootFail(f, p);
      assert.equal(said(f, CREEP), 0, 'nothing before the 3rd');
      rootFail(f, p);
      assert.equal(said(f, CREEP), 1, 'the creep line at the 3rd');
      assert.deepEqual(f.helps(), [`help move root:${p.rope.id} 3 ${setting === 'easy' ? 'E' : 'N'} creep`]);
      rootFail(f, p);
      assert.equal(said(f, CREEP), 1, 'never again');
    } finally {
      f.done();
    }
  });
}

for (const s of ['pad', 'keys'] as const) {
  test(`3-2 easy, ${s}: the root's creep has no taught words for a ${s}: three drops say nothing, logged untaught`, () => {
    const f = open('3-2', 'easy', s);
    try {
      const p = rootOverWater(f.e);
      const before = f.r.said.length;
      for (let k = 0; k < 4; k++) rootFail(f, p);
      assert.equal(said(f, CREEP), 0, 'no touch words on a pad or keys');
      assert.deepEqual(f.r.said.slice(before).map((l) => l.text).filter((t) => t === LESSON_DOT.rope.pad || t === CREEP), [], 'no help line at all');
      assert.deepEqual(f.helps(), [`help untaught root:${p.rope.id} 3 E creep`], 'the recorder says none was taught');
    } finally {
      f.done();
    }
  });
}

for (const setting of ['easy', 'normal'] as const) {
  for (const s of ['screen', 'pad', 'keys'] as const) {
    test(`1-2 ${setting}, ${s}: three falls short at a gap, the jump line once, at the 3rd`, () => {
      const f = open('1-2', setting, s);
      try {
        const P = gapAhead(f.e);
        gapFail(f, P);
        gapFail(f, P);
        assert.equal(said(f, SINGLE[s]), 0, 'nothing before the 3rd');
        gapFail(f, P);
        assert.equal(said(f, SINGLE[s]), 1, 'the jump line at the 3rd');
        assert.deepEqual(f.helps(), [`help move gap:${P.id}:r 3 ${setting === 'easy' ? 'E' : 'N'} single`]);
        gapFail(f, P);
        assert.equal(said(f, SINGLE[s]), 1, 'never again');
      } finally {
        f.done();
      }
    });
  }
}

test('1-2 easy: standing past the piece resets its count; time and a pause between put-backs do not', () => {
  const f = open('1-2', 'easy', 'screen');
  try {
    const P = gapAhead(f.e);
    const L = f.e.platforms.filter((q) => q.type === 'solid' && q.x >= P.x + P.width && Math.abs(q.y - P.y) < 200).sort((a, b) => a.x - b.x)[0];
    assert.ok(L, 'a landing past the gap');
    gapFail(f, P);
    gapFail(f, P);
    // (he passes it: stands on the landing past the gap)
    f.r.stand(L.x + 40, L.y);
    for (let i = 0; i < 6; i++) f.r.frame();
    gapFail(f, P);
    assert.equal(said(f, SINGLE.screen), 0, 'past it and back: the count began again (1, not 3)');
    gapFail(f, P);
    // (20 s of standing about, and a pause, before the 3rd since he passed: neither resets)
    f.r.wait(20);
    (f.r.e as unknown as { pause(): void; resume(): void }).pause();
    (f.r.e as unknown as { pause(): void; resume(): void }).resume();
    assert.equal(said(f, SINGLE.screen), 0, '2');
    gapFail(f, P);
    assert.equal(said(f, SINGLE.screen), 1, '3 since he passed: the line');
    assert.deepEqual(f.helps(), [`help move gap:${P.id}:r 3 E single`]);
  } finally {
    f.done();
  }
});

test("1-2 easy: Dot never says two help lines at once: the stuck helper's line waits while the rung's is up, and comes after", () => {
  const f = open('1-2', 'easy', 'screen');
  try {
    const P = gapAhead(f.e);
    for (let k = 0; k < 3; k++) gapFail(f, P);
    assert.equal(said(f, SINGLE.screen), 1, "the rung's line is up");
    // (his wall hops have earned the stuck helper's line: its watch says so every frame from now)
    const e = f.r.e as unknown as { stuck: { tick(): boolean; told(): void }; helpLine: unknown; watchForStuck: unknown };
    e.stuck = { tick: () => true, told() {} };
    // (RealPlay leaves the stuck watch out as cosmetic: here it is the engine's own)
    e.watchForStuck = Object.getPrototypeOf(e).watchForStuck;
    const stuck = stuckLine('screen');
    let up = 0;
    for (let i = 0; i < 30 * 40 && e.helpLine; i++) {
      f.r.frame();
      if (!e.helpLine) break;
      up++;
      assert.equal(said(f, stuck), 0, 'no stuck line while the rung line is up');
    }
    assert.ok(up > 30 * 4, `the rung line stayed up a while (${up} frames)`);
    assert.ok(!e.helpLine, 'the rung line came down');
    // (in the frame it comes down, or the next: the stuck helper speaks, after it, never beside it)
    f.r.frame();
    assert.ok(said(f, stuck) >= 1, 'then the stuck helper speaks');
  } finally {
    f.done();
  }
});

/** her card busy for good (an unread card ahead): the engine's lines are said, never reported on screen (RealPlay reports each at once) */
function cardBusy(f: Flight) {
  const e = f.r.e as unknown as { guide: (text: string, s: number, o?: unknown) => void; player: { x: number; y: number }; gameTime: number };
  const own = Object.getPrototypeOf(e).guide as (text: string, s: number, o?: unknown) => void;
  e.guide = function (text, s, o) {
    f.r.said.push({ text, x: e.player.x, y: e.player.y, t: e.gameTime });
    own.call(this, text, s, o);
  };
}
const helpUp = (f: Flight) => (f.r.e as unknown as { helpLine: { text: string; shown: boolean } | null }).helpLine;

test('1-2 easy: a rung line still waiting for her card is dropped the moment he stands past its piece, and is not said', () => {
  const f = open('1-2', 'easy', 'screen');
  try {
    cardBusy(f);
    const P = gapAhead(f.e);
    const L = f.e.platforms.filter((q) => q.type === 'solid' && q.x >= P.x + P.width && Math.abs(q.y - P.y) < 200).sort((a, b) => a.x - b.x)[0];
    for (let k = 0; k < 3; k++) gapFail(f, P);
    assert.equal(said(f, SINGLE.screen), 1, 'sent at the 3rd');
    assert.ok(helpUp(f) && !helpUp(f)!.shown, 'waiting, not on her card');
    f.r.stand(L.x + 40, L.y);
    f.r.frame();
    f.r.frame();
    assert.equal(helpUp(f), null, 'dropped once he stood past the piece');
    assert.ok(f.r.passed.some((p) => p.text === SINGLE.screen), 'taken out of her queue');
    assert.deepEqual(f.helps(), [`help move gap:${P.id}:r 3 E single`, `help unseen gap:${P.id}:r 0 E`]);
  } finally {
    f.done();
  }
});

test('1-2 easy: a rung line dropped unseen (45 s and never on her card) is not said: the next put-back there says it again; once seen, never again', () => {
  const f = open('1-2', 'easy', 'screen');
  try {
    cardBusy(f);
    const P = gapAhead(f.e);
    for (let k = 0; k < 3; k++) gapFail(f, P);
    assert.equal(said(f, SINGLE.screen), 1, 'sent at the 3rd');
    f.r.wait(46);
    assert.equal(helpUp(f), null, 'gone after 45 s unseen');
    assert.ok(f.helps().includes(`help unseen gap:${P.id}:r 3 E`), f.helps().join(' | '));
    gapFail(f, P);
    assert.equal(said(f, SINGLE.screen), 2, 'the 4th says it again');
    // (this time it reaches her card)
    helpLineOnScreen(SINGLE.screen);
    f.r.frame();
    assert.ok(helpUp(f)?.shown, 'on her card');
    gapFail(f, P);
    gapFail(f, P);
    assert.equal(said(f, SINGLE.screen), 2, 'said once seen: never again');
    assert.deepEqual(f.helps(), [`help move gap:${P.id}:r 3 E single`, `help unseen gap:${P.id}:r 3 E`, `help move gap:${P.id}:r 4 E single`]);
  } finally {
    f.done();
  }
});

test('1-2 easy on Quiet: the line she will never show keeps its mark when it is dropped: not sent again at later put-backs', () => {
  const f = open('1-2', 'easy', 'screen');
  const was = dotHelp();
  setDotHelp('quiet');
  try {
    cardBusy(f);
    const P = gapAhead(f.e);
    for (let k = 0; k < 3; k++) gapFail(f, P);
    f.r.wait(46);
    gapFail(f, P);
    gapFail(f, P);
    assert.equal(said(f, SINGLE.screen), 1, 'sent once (Dot drops it on Quiet), never again');
    assert.deepEqual(f.helps(), [`help move gap:${P.id}:r 3 E single`]);
  } finally {
    setDotHelp(was);
    f.done();
  }
});

test('1-1 keeps its own ladder: no rung there', () => {
  const f = open('1-1', 'easy', 'screen');
  try {
    assert.ok(f.e.help, "1-1's ladder is on");
    assert.ok(!f.e.rung, 'and the rung is not');
  } finally {
    f.done();
  }
});
