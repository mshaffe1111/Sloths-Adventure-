/**
 * THE BOTS IN ROOMS THAT TURN BACK ON THEMSELVES (ENG-BOTS2, 12-22; found on DIRECT-59's 5-9). Three rooms of its kind, in the real engine:
 *   flowers  three petals up to a door past any jump, the last on a second flower half a breath later
 *   last     over a cookie to a post, a web's three leaves back left, up; the cookie's low floor is UNDER the room's foot, a miss
 *   leap     the same leaves the other way, then the one leap only the leaf crosses, 274 across and 125 up
 * What went wrong, one test each: he watched one flower and then the other till he was put past them; he walked down onto the floor under the
 * foot, every try; he hopped at shut leaves as at steps; and on a way that is LAID he knew of no leap, and flew it short, 158 s, not one miss.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { withFixtureConfig, type RealPlay } from './realPlay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import type { DirectLayout, Floor, Setting } from './direct/lay.ts';
import type { W5Play } from './w5Play.ts';
import { EYE } from '../../tools/inspect/timingEye.ts';
import { LAID_WAYS } from '../../tools/inspect/laidWays.ts';

const { CAST_BOTS } = await import('../../tools/inspect/castBots.ts');
const { firstTimer, FirstTimerRun } = await import('../../tools/inspect/firsttimer.ts');
const ID = '5-98', W = 440, FOOT = 1700;
type P = [number, number];
const f = (x: number, y: number) => (x0: number, x1: number, up: number, thin = 24): Floor => ({ x0: x + x0, x1: x + x1, y: y - up, style: 'moss_stone', thin });

/** the foot, then the rooms, then the way home; `way`: the way up, laid by hand as 5-9 lays its own */
function level(): { layout: DirectLayout; way: Array<{ x: number; y: number }> } {
  const X1 = 700, X2 = X1 + W, y1 = FOOT, y2 = FOOT - 226, y3 = y2 - 336, out = y3 - 325;
  const a = f(X1, y1), b = f(X2, y2), c = f(X2, y3), up = (x: number, y: number, q: P[]) => q.map(([dx, u]) => ({ x: x + dx, y: y - u }));
  const box = (id: string, x: number, y: number, top: number, low: number, door: number, o: P) => [{ id, x0: x, x1: x + W, top: y - top, bottom: y + low, door: { x: x + door, floor: y }, out: { x: x + o[0], floor: y - o[1] } }];
  return {
    layout: {
      width: 2700, height: 2000, spawn: { x: 160, floor: FOOT }, exit: { x: 2400, floor: out - 120 },
      beats: [
        { name: 'the foot', x0: 0, x1: X1, floors: [{ x0: 0, x1: X1, y: FOOT, style: 'moss_stone' }], flags: [{ x: 500, floor: FOOT }] },
        {
          name: 'flowers', x0: X1, x1: X2, floors: [a(0, 102, 0, 150), a(372, W, 226, 150)], rooms: box('flowers', X1, y1, 331, 60, 30, [400, 226]),
          moons: [
            { x: X1 + 76, floor: y1, pool: { x0: X1 + 90, x1: X1 + 290 }, steps: [{ x: X1 + 148, y: y1 - 56, w: 76, only: 'light' }, { x: X1 + 238, y: y1 - 112, w: 76, only: 'light' }] },
            { x: X1 + 428, floor: y2, phase: 0.5, pool: { x0: X1 + 280, x1: X2 }, steps: [{ x: X1 + 328, y: y1 - 168, w: 76, only: 'light' }] },
          ],
        },
        {
          name: 'last', x0: X2, x1: X2 + W, floors: [b(0, 95, 0), b(95, 360, -60), b(364, 446, 36), b(0, 90, 232)], rooms: box('last', X2, y2, 329, 4, 45, [40, 232]),
          cookies: [{ x0: X2 + 150, y: y2, n: 1 }], pads: [{ id: 'last', at: [314, 226, 138].map((x, i) => ({ x: X2 + x, y: y2 - 86 - 50 * i, n: [2, 4, 5][i] })) }],
        },
        { name: 'round', x0: X2 - 290, x1: X2, floors: [f(X2, y2)(-150, 0, 232), f(X2, y2)(-250, -150, 284, 76), f(X2, y2)(-140, 0, 336), f(X2, y2)(-290, -250, 520, 288)], flags: [{ x: X2 - 60, floor: y2 - 232 }] },
        {
          name: 'leap', x0: X2, x1: X2 + W, floors: [c(0, 90, 0), c(364, 446, 200), c(0, 90, 325)], rooms: box('leap', X2, y3, 422, 2, 45, [40, 325]),
          pads: [{ id: 'mirror', echo: 'last', at: [138, 226, 314].map((x, i) => ({ x: X2 + x, y: y3 - 50 * (i + 1) })) }],
        },
        { name: 'home', x0: X2 - 290, x1: 2700, floors: [f(X2, out)(-140, 0, 0), f(X2, out)(-250, -140, 60), f(X2, out)(-60, 1560, 120), f(X2, out)(-290, -250, 300, 300)], flags: [{ x: X2 - 60, floor: out }] },
      ],
    },
    way: [
      { x: 160, y: FOOT }, ...up(X1, y1, [[30, 0], [148, 56], [238, 112], [328, 168], [400, 226]]),
      ...up(X2, y2, [[45, 0], [215, 0], [400, 36], [314, 86], [226, 136], [138, 186], [50, 232], [-60, 232], [-200, 284], [-90, 336]]),
      ...up(X2, y3, [[45, 0], [138, 50], [226, 100], [314, 150], [405, 200], [240, 365], [40, 325], [-60, 325], [-190, 385], [0, 445]]), { x: 2400, y: out - 120 },
    ],
  };
}
interface Run { who: string; end: string; rescues: string; tries: number[]; secs: number[] }
/** every bot, both settings, two seeds: his tries and seconds room by room, as d59bar.ts counts them, judging the timed pieces as a person does */
let runs: Run[] | null = null;
const played = (): Run[] => (runs ??= playThem(level()));
function playThem(L: ReturnType<typeof level>): Run[] {
  const out: Run[] = [], eye = EYE.on;
  const route = L.way.slice(1).flatMap((b, i) => { const a = L.way[i], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 24)); return Array.from({ length: n }, (_, j) => ({ x: a.x + ((b.x - a.x) * j) / n, y: a.y + ((b.y - a.y) * j) / n })); });
  DIRECT_LEVELS[ID] = { id: ID, layouts: [{ normal: L.layout, easy: L.layout }] };
  EYE.on = 'all';
  try {
    withFixtureConfig(threadFixtureLevel(ID), () => {
      for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Setting[]) for (const seed of [1, 2, 3, 4]) {
        setDifficulty(s);
        const secs = [0, 0, 0];
        let tries: number[] = [];
        const r = firstTimer(ID, seed, CAST_BOTS[bot][s]!, { route, cap: 240, dotSetting: true, knows: ['double', 'jump', 'glide'], onFrame: (sim: RealPlay) => {
          const q = (sim.e as unknown as { w5: W5Play | null }).w5?.rooms;
          if (!q) return;
          if (q.at >= 0) secs[q.at] += 1 / 30;
          tries = [...q.count];
        } });
        out.push({ who: `${bot} ${s} ${seed}`, end: r.end, rescues: r.rescueXs.join(' '), tries, secs: secs.map(Math.round) });
      }
    });
  } finally { delete DIRECT_LEVELS[ID]; EYE.on = eye; setDifficulty('normal'); }
  return out;
}
const bad = (f: (r: Run) => boolean) => played().filter((r) => !f(r)).map((r) => `${r.who}: ${r.end}, put past at [${r.rescues}], tries ${r.tries}, seconds ${r.secs}`);

test('every bot, both settings, seeds 1 to 4: up through all three to the shrine, put past nothing', () => assert.deepEqual(bad((r) => r.end === 'shrine' && !r.rescues && r.tries.length === 3 && r.tries.every((n) => n > 0)), []));
test('two flowers on one crossing: watched together, and a miss teaches him both (four tries at most)', () => assert.deepEqual(bad((r) => r.tries[0] <= 4), []));
test('the low floor under the room\'s foot is no step of his: the adult never walks down onto it', () => assert.deepEqual(bad((r) => !r.who.startsWith('adult') || r.tries[1] <= 2), []));
test('a web\'s leaves are no plain steps, and a laid leap is a leap: nobody is in the last room 45 s', () => assert.deepEqual(bad((r) => r.secs[2] < 45), []));

test('a laid way names its leap, and only that: not the cookie\'s room, not the leaves', () => {
  const L = level();
  DIRECT_LEVELS[ID] = { id: ID, layouts: [{ normal: L.layout, easy: L.layout }] };
  setDifficulty('normal');
  try {
    withFixtureConfig(threadFixtureLevel(ID), () => {
      const r = new FirstTimerRun(ID, 1, CAST_BOTS.adult.normal!, { route: L.way, cap: 1, dotSetting: true }) as unknown as { leaps: Array<{ x0: number; x1: number; y0: number; y1: number }> };
      assert.deepEqual(r.leaps.map((q) => [q.x0 - q.x1, q.y0 - q.y1]), [[274, 125]]);
    });
  } finally { delete DIRECT_LEVELS[ID]; }
});

test('a flowers\' room that goes back left, the shrine to the right of it: every bot gets up it (his way on is the room\'s, not the shrine\'s)', () => {
  const X = 700, y = FOOT, m = (dx: number) => X + W - dx, fl = (d0: number, d1: number, up: number, thin?: number): Floor => ({ x0: m(d1), x1: m(d0), y: y - up, style: 'moss_stone', ...(thin ? { thin } : {}) });
  const layout: DirectLayout = {
    width: 2600, height: 2000, spawn: { x: 1500, floor: y }, exit: { x: 2300, floor: y - 346 },
    beats: [
      { name: 'the steps round', x0: 0, x1: X, floors: [{ x0: 0, x1: 380, y, style: 'moss_stone' }, fl(W, W + 260, 226, 24), fl(W + 270, W + 400, 286, 24), fl(200, W + 240, 346, 24)] },
      {
        name: 'flowers', x0: X, x1: X + W, floors: [fl(0, 102, 0), fl(372, W, 226, 24)],
        rooms: [{ id: 'back', x0: X, x1: X + W, top: y - 331, bottom: y + 60, door: { x: m(30), floor: y }, out: { x: X + 40, floor: y - 226 } }],
        moons: [{ x: m(76), floor: y, pool: { x0: m(400), x1: m(90) }, steps: [[148, 56], [238, 112], [328, 168]].map(([dx, up]) => ({ x: m(dx), y: y - up, w: 76, only: 'light' as const })) }],
      },
      { name: 'the start', x0: X + W, x1: 1900, floors: [{ x0: X + W, x1: 1900, y, style: 'moss_stone' }], flags: [{ x: 1650, floor: y }] },
      { name: 'home, over it all', x0: 900, x1: 2600, floors: [{ x0: m(200), x1: 2600, y: y - 346, style: 'moss_stone', thin: 24 }] },
    ],
  };
  const way = [{ x: 1500, y }, { x: m(30), y }, { x: m(148), y: y - 56 }, { x: m(238), y: y - 112 }, { x: m(328), y: y - 168 }, { x: X + 40, y: y - 226 }, { x: X - 150, y: y - 226 }, { x: X - 330, y: y - 286 }, { x: X - 180, y: y - 346 }, { x: 2300, y: y - 346 }];
  const route = way.slice(1).flatMap((b, i) => { const a = way[i], n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 24); return Array.from({ length: n }, (_, j) => ({ x: a.x + ((b.x - a.x) * j) / n, y: a.y + ((b.y - a.y) * j) / n })); });
  // (with the leaf and without: with it he sailed off the step where the way turns back, 300 px the wrong way)
  const out: string[] = [];
  DIRECT_LEVELS[ID] = { id: ID, layouts: [{ normal: layout, easy: layout }] };
  try {
    withFixtureConfig(threadFixtureLevel(ID), () => {
      for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Setting[]) for (const seed of [1, 2]) for (const knows of [['double', 'jump'], ['double', 'jump', 'glide']]) {
        setDifficulty(s);
        const r = firstTimer(ID, seed, CAST_BOTS[bot][s]!, { route, cap: 120, dotSetting: true, knows });
        if (r.end !== 'shrine' || r.rescues) out.push(`${bot} ${s} ${seed} ${knows.length > 2 ? 'with the leaf' : ''}: ${r.end}, put past at [${r.rescueXs.join(' ')}] ${r.rescueWhat.join('; ')}`);
      }
    });
  } finally { delete DIRECT_LEVELS[ID]; setDifficulty('normal'); }
  assert.deepEqual(out, []);
});

/** three more of 5-9's: OFF one petal by two jumps to a door 166 over it; two pourers turn about over one table; the long leap ONTO a petal, and a hop off it */
function second(): { layout: DirectLayout; way: Array<{ x: number; y: number }> } {
  const X = [700, 1140, 1580].map((x, i) => ({ x, y: [FOOT, FOOT - 226, FOOT - 226][i] })), [a, b, c] = X.map((q) => f(q.x, q.y)), end = FOOT - 226 - 150;
  const box = (id: string, i: number, top: number, low: number, up: number) => [{ id, x0: X[i].x, x1: X[i].x + W, top: X[i].y - top, bottom: X[i].y + low, door: { x: X[i].x + 30, floor: X[i].y }, out: { x: X[i].x + 400, floor: X[i].y - up } }];
  return {
    layout: {
      width: 2900, height: 2000, spawn: { x: 160, floor: FOOT }, exit: { x: 2600, floor: end },
      beats: [
        { name: 'the foot', x0: 0, x1: 700, floors: [{ x0: 0, x1: 700, y: FOOT, style: 'moss_stone' }], flags: [{ x: 500, floor: FOOT }] },
        { name: 'off', x0: X[0].x, x1: X[1].x, floors: [a(0, 102, 0, 150), a(372, W, 226, 150)], rooms: box('off', 0, 331, 60, 226), moons: [{ x: X[0].x + 60, floor: FOOT, pool: { x0: X[0].x + 90, x1: X[1].x }, steps: [{ x: X[0].x + 246, y: FOOT - 60, w: 72, only: 'light' }] }] },
        {
          name: 'pair', x0: X[1].x, x1: X[2].x, floors: [b(0, W, 0)], rooms: box('pair', 1, 325, 10, 0), cloths: [{ x0: X[1].x + 110, x1: X[1].x + 330, floor: X[1].y, id: 'under' }],
          butlers2: (['left', 'right'] as const).map((stands, i) => ({ kind: 'pour' as const, x0: X[1].x + 110, x1: X[1].x + 330, floor: X[1].y, perch: X[1].y - 200, stands, start: 1.65 * i, id: `over${i}` })),
        },
        { name: 'onto', x0: X[2].x, x1: X[2].x + W, floors: [c(0, 102, 0), c(394, W, 150)], rooms: box('onto', 2, 300, 60, 150), moons: [{ x: X[2].x + 420, floor: end, pool: { x0: X[2].x + 262, x1: X[2].x + W }, steps: [{ x: X[2].x + 342, y: X[2].y - 90, w: 72, only: 'light' }] }] },
        { name: 'home', x0: X[2].x + W, x1: 2900, floors: [f(0, end)(X[2].x + W, 2900, 0)], flags: [{ x: 2200, floor: end }] },
      ],
    },
    way: [{ x: 160, y: FOOT }, { x: 730, y: FOOT }, { x: 946, y: FOOT - 60 }, { x: 1100, y: FOOT - 226 }, { x: 1610, y: FOOT - 226 }, { x: 1922, y: FOOT - 316 }, { x: 1980, y: end }, { x: 2600, y: end }],
  };
}
let more: Run[] | null = null;
const bad2 = (g: (r: Run) => boolean) => (more ??= playThem(second())).filter((r) => !g(r)).map((r) => `${r.who}: ${r.end}, put past at [${r.rescues}], tries ${r.tries}, seconds ${r.secs}`);

test('off a petal by two jumps, over a table two of them pour on, and the long leap onto a petal: every bot, both settings, seeds 1 to 4, put past nothing', () => assert.deepEqual(bad2((r) => r.end === 'shrine' && !r.rescues && r.tries.length === 3 && r.tries.every((n) => n > 0)), []));
test('two pourers turn about: he looks for a moment clear of BOTH (the expert, who never waits to watch, is through in two)', () => assert.deepEqual(bad2((r) => r.tries[1] <= (r.who.startsWith('expert') ? 2 : 3)), []));
test('the leap onto the petal: he waits for it, and knows it for a leap (nobody is in that room 45 s)', () => assert.deepEqual(bad2((r) => r.secs[2] < 45), []));

/** the web's three leaves up to a far bark, and off it the long leap back onto a petal, a hop from the door (5-9's room 13) */
function third(): { layout: DirectLayout; way: Array<{ x: number; y: number }> } {
  const X = 700, a = f(X, FOOT), top = FOOT - 350;
  return {
    layout: {
      width: 2400, height: 2000, spawn: { x: 160, floor: FOOT }, exit: { x: 2100, floor: top - 120 },
      beats: [
        { name: 'the foot', x0: 0, x1: X, floors: [{ x0: 0, x1: X, y: FOOT, style: 'moss_stone' }], flags: [{ x: 500, floor: FOOT }] },
        {
          name: 'web', x0: X, x1: X + W, floors: [a(0, 90, 0), a(364, 446, 200), a(0, 58, 350)], pads: [{ id: 'up', at: [138, 226, 314].map((x, i) => ({ x: X + x, y: FOOT - 50 * (i + 1), n: i })) }],
          rooms: [{ id: 'web', x0: X, x1: X + W, top: FOOT - 447, bottom: FOOT + 2, door: { x: X + 45, floor: FOOT }, out: { x: X + 40, floor: top } }],
          moons: [{ x: X + 20, floor: top, pool: { x0: X, x1: X + 184 }, steps: [{ x: X + 124, y: FOOT - 290, w: 72, only: 'light' }] }],
        },
        { name: 'home', x0: X - 290, x1: 2400, floors: [a(-140, 0, 350), a(-250, -140, 410), a(-290, -250, 650, 300), a(-60, 1700, 470)], flags: [{ x: X - 60, floor: top }] },
      ],
    },
    way: [{ x: 160, y: FOOT }, { x: X + 45, y: FOOT }, { x: X + 138, y: FOOT - 50 }, { x: X + 226, y: FOOT - 100 }, { x: X + 314, y: FOOT - 150 }, { x: X + 405, y: FOOT - 200 }, { x: X + 240, y: top }, { x: X + 124, y: FOOT - 290 }, { x: X + 40, y: top }, { x: X - 60, y: top }, { x: X - 190, y: top - 60 }, { x: X, y: top - 120 }, { x: 2100, y: top - 120 }],
  };
}
test('off the web\'s far bark onto a petal: the leaf he came by is no way on, and he leaps for the petal in its light (nobody is in the room 45 s)', () => {
  const slow = playThem(third()).filter((r) => r.end !== 'shrine' || r.rescues || r.secs[0] >= 45).map((r) => `${r.who}: ${r.end}, put past at [${r.rescues}], tries ${r.tries}, seconds ${r.secs}`);
  assert.deepEqual(slow, []);
});

test('a level that marks its own way: a run told of no route goes by it (laidWays.ts)', () => {
  const L = level();
  DIRECT_LEVELS[ID] = { id: ID, layouts: [{ normal: L.layout, easy: L.layout }] };
  setDifficulty('normal');
  try {
    withFixtureConfig(threadFixtureLevel(ID), () => {
      const own = L.way.map((q) => ({ ...q })), pts = () => (new FirstTimerRun(ID, 1, CAST_BOTS.adult.normal!, { cap: 1, dotSetting: true }) as unknown as { prog: { pts: Array<{ x: number; y: number }> } }).prog.pts.map((q) => [q.x, q.y]);
      const traced = pts();
      LAID_WAYS[ID] = () => own;
      assert.deepEqual(pts(), own.map((q) => [q.x, q.y]));
      assert.notDeepEqual(traced, pts(), 'without its row he traced one');
    });
  } finally { delete DIRECT_LEVELS[ID]; delete LAID_WAYS[ID]; }
});
