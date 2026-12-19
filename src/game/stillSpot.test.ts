// The first-timer bot and the pieces it reads by place (tools/inspect/firsttimer.ts nearPuzzle): a still spot, a puzzle room and Dot's
// knot are read at HIS height, never by x alone (ENG-WIND job 6, the lead 12-15). 4-6 is a climb: its top mist columns stand straight above
// its nest ledges 3000 px below, and read by x alone the bot stood 6 s at a time on a nest ledge under a mist column (expert Normal seed 1:
// 50 s at x 1120 to 1088 on the y 4381 ledge), and REL-41's kid stops on 4-6's floor read "the puzzle pinwheel-lift" 540 px under its
// room. And a still spot's 'still' is used up where he stands for it (stillSpot): takeIn re-reads Dot's last lines every frame, so the
// same line taught it again the next frame and at a real mist column he stood for good (kid Easy seed 8: the 1200 s cap).
// Places are found on the stage as built, never written in; a shape no built stage has any more is its own toy's (REL-45: the room over a floor).
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FirstTimerRun, FT_EXPERT, STILL_SKILL } from '../../tools/inspect/firsttimer.ts';
import type { Platform } from './types.ts';
import { newKnot, type DotKnot } from './w4Kit.ts';
import { withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import type { DirectLayout } from './direct/lay.ts';
import { generateAllLevels } from './worldsData.ts';
import type { LevelConfig } from './types.ts';
import { LIFT_ROW, liftToyLayout, liftToyRooms } from './direct/liftHarness.ts';

type Spot = { kind: string; x0: number; x1: number; y: number };
type Knot = DotKnot;
type Room = { box: { x0: number; x1: number; y0: number; y1: number } };
type Bot = {
  sim: { platforms: Platform[]; p: { x: number; y: number; grounded: boolean }; stand(x: number, y: number): void; frame(p?: object): void;
    e: { proto?: { w4?: { patience?: Spot[]; knots?: Knot[] } }; kit?: { rooms: Room[] } | null } };
  readonly t: number;
  learned: Set<string>;
  stillSpot: { until: number } | null;
  dot: { shown: Array<{ key: string; text: string; kind: string; source: string; t0: number; t1: number | null; move?: string }> };
  pad(): object;
  describe(dir: -1 | 1): { what: string; puzzle: boolean };
};
const STILL_LINE = 'Thick mist! Stand still and it shows the ledges. Remember them.';

/** THE STILL-SPOT TOY (the lead 12-15: these rows pinned 4-6 as built, and 4-6 moves when its climb does; a row's shape is its own toy's):
 *  4-6's shape in small, a mist column on its own thin ledge high over a floor 2360 px under it, the mist's hidden ledge beside it */
const STILLSPOT_TOY = '4-36';
const SS = { width: 3000, height: 3400, low: 3000, high: 640, ledge0: 900, ledge1: 1300, spot0: 1040, spot1: 1160, hid0: 1400, hid1: 1520 } as const;
const stillSpotToy = (): DirectLayout => ({
  width: SS.width, height: SS.height, spawn: { x: 160, floor: SS.low }, exit: { x: 2800, floor: SS.low },
  beats: [{
    name: 'the column', x0: 0, x1: SS.width,
    floors: [{ x0: 0, x1: SS.width, y: SS.low, style: 'branch', thin: 24 }, { x0: SS.ledge0, x1: SS.ledge1, y: SS.high, style: 'branch', thin: 24 }],
    patience: [{ id: 'col', kind: 'mist', x0: SS.spot0, x1: SS.spot1, floor: SS.high, fill: 2.5, hides: [{ x0: SS.hid0, x1: SS.hid1, y: SS.high }] }],
  }],
});
/** the toy's bots, on World 4's own config (4-1's), as the World 4 toy rows are. These rows read the 'still' WORD's stand (stillSpot): the
 *  patience skill's own wait on a spot not yet full (STILL_SKILL.wait, stillPlan) is off while they run, or it takes him first */
function onToy(fn: () => void): void {
  DIRECT_LEVELS[STILLSPOT_TOY] = { id: STILLSPOT_TOY, layouts: [{ normal: stillSpotToy(), easy: stillSpotToy() }] };
  const cfg = { ...generateAllLevels().find((l) => l.id === '4-1')!, id: STILLSPOT_TOY, miniIndex: 9, unlocked: true, asides: false } as LevelConfig;
  const wait = STILL_SKILL.wait;
  STILL_SKILL.wait = false;
  try {
    withFixtureConfig(cfg, fn);
  } finally {
    STILL_SKILL.wait = wait;
    delete DIRECT_LEVELS[STILLSPOT_TOY];
  }
}

const botOn = (id: string, seed: number): Bot => {
  const b = new FirstTimerRun(id, seed, FT_EXPERT) as unknown as Bot;
  // (past the stage's first moments, when he takes nothing in yet)
  for (let f = 0; f < 150; f++) b.sim.frame({});
  return b;
};
const floors = (b: Bot) => b.sim.platforms.filter((q) => q.type === 'solid' && q.height === 24 && q.width >= 120);
/** a floor `minBelow` px or more under a thing spanning x0..x1 at height y, overlapping it 80 px or more: where he stands, at its middle */
function under(b: Bot, x0: number, x1: number, y: number, minBelow: number): { x: number; y: number } | null {
  for (const q of floors(b)) {
    const lo = Math.max(q.x, x0) + 20, hi = Math.min(q.x + q.width, x1) - 20;
    if (q.y - y >= minBelow && hi - lo >= 40) return { x: (lo + hi) / 2, y: q.y };
  }
  return null;
}
/** a still spot's own ledge, at its middle */
function onSpot(b: Bot, s: Spot): { x: number; y: number } | null {
  const x = (s.x0 + s.x1) / 2;
  const q = floors(b).find((f) => Math.abs(f.y - s.y) <= 2 && f.x <= x && f.x + f.width >= x);
  return q ? { x, y: q.y } : null;
}
const standAt = (b: Bot, at: { x: number; y: number }) => {
  b.sim.stand(at.x, at.y);
  b.sim.frame({});
};
const mists = (b: Bot) => (b.sim.e.proto?.w4?.patience ?? []).filter((s) => s.kind === 'mist');

test("a still spot straight above his ledge, 2000 px and more up (4-6's top mist over a nest ledge; the still-spot toy), does not stop him; on its own ledge it does", () => onToy(() => {
  const b = botOn(STILLSPOT_TOY, 1);
  let pair: { s: Spot; at: { x: number; y: number } } | null = null;
  for (const s of mists(b)) {
    const at = under(b, s.x0, s.x1, s.y, 2000);
    if (at) { pair = { s, at }; break; }
  }
  assert.ok(pair, 'the toy has a mist column straight above a floor 2000 px or more below it');
  standAt(b, pair.at);
  assert.ok(b.sim.p.grounded, `he stands on the ledge at ${Math.round(pair.at.x)}, ${pair.at.y}`);
  b.learned.add('still');
  b.pad();
  assert.equal(b.stillSpot, null, `on the ledge ${Math.round(pair.at.y - pair.s.y)} px under the mist column (x ${pair.s.x0}-${pair.s.x1}, y ${pair.s.y}) he does not stand for it`);
  // (and on the mist column's own ledge, told to, he does)
  const c = botOn(STILLSPOT_TOY, 1);
  const own = onSpot(c, pair.s);
  assert.ok(own, "the mist column's own ledge");
  standAt(c, own);
  c.learned.add('still');
  c.pad();
  assert.ok(c.stillSpot, 'on its own ledge, told to stand still, he stands');
}));

test("a still spot's 'still' is used up where he stands for it: the line he stood for does not stop him there again; a line put up after it does (the still-spot toy)", () => onToy(() => {
  const b = botOn(STILLSPOT_TOY, 1);
  const s = mists(b).find((m) => onSpot(b, m));
  assert.ok(s, 'a mist column with its own ledge');
  const own = onSpot(b, s)!;
  standAt(b, own);
  b.dot.shown.push({ key: 'test:mist', text: STILL_LINE, kind: 'engine', source: 'test', t0: b.t - 3, t1: b.t - 1 });
  b.pad();
  assert.ok(b.stillSpot, 'Dot told him, on the spot: he stands');
  let f = 0;
  while (b.stillSpot && f++ < 30 * 8) b.sim.frame(b.pad());
  assert.equal(b.stillSpot, null, 'his stand ends (6 s)');
  const ended = b.t;
  let again = -1;
  for (let k = 0; k < 30 * 3; k++) {
    standAt(b, own);
    b.pad();
    if (b.stillSpot) { again = b.t - ended; break; }
  }
  assert.equal(again, -1, `the same line (still among Dot's last lines) does not stand him there again (it did ${again.toFixed(2)} s after)`);
  // (a line put up after his stand teaches it again)
  b.dot.shown.push({ key: 'test:mist2', text: STILL_LINE, kind: 'engine', source: 'test', t0: b.t - 1.5, t1: null });
  standAt(b, own);
  b.pad();
  assert.ok(b.stillSpot, 'a line put up after his stand: he stands again');
}));

/** THE ROOM-OVER-A-FLOOR TOY (REL-45, the lead's ruling I, 12-19 12:30 PM). The row below read the old 4-6 seed 8: its pinwheel lift room
 *  540 px over his floor was the only puzzle room on any built stage with a floor 200 px and more under it (seeds 1 and 8 of every stage,
 *  probed 12-19). 4-6 is now the direct level 'Mid-Dive' with no room, and no built stage has that shape: the old 4-6 seed 8 is RETIRED
 *  from this row. Its shape in small, made with the builders the stages use: the lift toy's kit room (direct/liftHarness.ts: liftRoom's
 *  knot pulley, laid on the toy's floors by withRooms, the registry's own path) with a floor ROOM_UNDER px under its branch */
const ROOMFLOOR_TOY = '4-37';
const ROOM_UNDER = 540;
const roomFloorToy = (): DirectLayout => {
  const L = liftToyLayout('normal');
  const [branch, ...rest] = L.beats;
  const low = LIFT_ROW.floor + ROOM_UNDER;
  return { ...L, height: low + 400, beats: [{ ...branch, floors: [...(branch.floors ?? []), { x0: 0, x1: branch.x1, y: low, style: 'branch', thin: 24 }] }, ...rest] };
};
function onRoomToy(fn: () => void): void {
  DIRECT_LEVELS[ROOMFLOOR_TOY] = { id: ROOMFLOOR_TOY, layouts: [{ normal: roomFloorToy(), easy: roomFloorToy() }], rooms: liftToyRooms };
  const cfg = { ...generateAllLevels().find((l) => l.id === '4-1')!, id: ROOMFLOOR_TOY, miniIndex: 9, unlocked: true, asides: false } as LevelConfig;
  try {
    withFixtureConfig(cfg, fn);
  } finally {
    delete DIRECT_LEVELS[ROOMFLOOR_TOY];
  }
}
test("a stop on a floor 200 px and more under a puzzle room's box is not \"at the puzzle\" (REL-41's kid on 4-6's floor, 540 px under the pinwheel lift)", () => onRoomToy(() => {
  const b = botOn(ROOMFLOOR_TOY, 1);
  let at: { x: number; y: number } | null = null;
  for (const r of b.sim.e.kit?.rooms ?? []) if ((at = under(b, r.box.x0, r.box.x1, r.box.y1, 200))) break;
  assert.ok(at, 'the room-over-a-floor toy has a floor 200 px or more under its puzzle room');
  standAt(b, at);
  const d = b.describe(1);
  assert.equal(d.puzzle, false, `his stop there reads "${d.what}"`);
  assert.ok(!/pinwheel|puzzle/.test(d.what), `and names no puzzle: "${d.what}"`);
}));

// Dot's knots the same way (ENG-WIND job 6, the lead 12-15): a knot is read where he stands to ask for it (its ground), not by x alone.
// Read by x alone, a knot at another height came first and hid a still spot under it, and named his stop "Dot's knot" (a stop at a
// puzzle is not reported). The knot here is set 3000 px over a mist column's own ledge on 4-6 seed 1, its spot the column's span.
const knotOver = (b: Bot, s: Spot, up: number) => {
  const w4 = b.sim.e.proto!.w4!;
  (w4.knots ??= []).push({ x: (s.x0 + s.x1) / 2, y: s.y - up - 200, x0: s.x0, x1: s.x1, ground: s.y - up, releases: { kind: 'vine', id: -1 } });
  // (and its state in the stage's running World 4 play, which made one per knot as it was built: w4Play.ts)
  (b.sim.e as unknown as { w4: { knots: unknown[] } }).w4.knots.push(newKnot());
};
test("a knot 3000 px straight above a still spot's ledge does not hide the still spot: told to, he stands (the still-spot toy)", () => onToy(() => {
  const b = botOn(STILLSPOT_TOY, 1);
  const s = mists(b).find((m) => onSpot(b, m));
  assert.ok(s, 'a mist column with its own ledge');
  knotOver(b, s, 3000);
  standAt(b, onSpot(b, s)!);
  b.learned.add('still');
  b.pad();
  assert.ok(b.stillSpot, 'on the mist ledge, under a knot 3000 px up, he stands for the mist');
}));
test('a stop on a ledge 3000 px under a knot is not "at Dot\'s knot" (the still-spot toy)', () => onToy(() => {
  const b = botOn(STILLSPOT_TOY, 1);
  const s = mists(b).find((m) => onSpot(b, m));
  assert.ok(s, 'a mist column with its own ledge');
  knotOver(b, s, 3000);
  // (on the column's own ledge: the mist may name the stop, the knot 3000 px up may not)
  const at = onSpot(b, s)!;
  standAt(b, at);
  const d = b.describe(1);
  assert.ok(!/knot/.test(d.what), `his stop there reads "${d.what}"`);
}));
