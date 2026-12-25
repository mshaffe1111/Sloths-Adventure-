/**
 * THE REAL-REACH SEARCH'S LESSONS FOR WORLD 5'S SECOND HALF (ENG-W5D, 12-22; realReach.ts REACH_W5): each one planted off, and the level it was
 * learned on is RED: what lies past that piece is never got to. With all of them on, w5RealReach.test.ts and w5RealReachEasy.test.ts play
 * every World 5 level whole.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { REACH_W5, RealReach } from './realReach.ts';
import { setDifficulty } from './difficulty.ts';
import { build59 } from './direct/level59.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import type { DirectLayout } from './direct/lay.ts';
import { SOFT_TOY } from './direct/softHarness.ts';
import { withFixtureConfig } from './realPlay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';

const STOPS: ReadonlyArray<readonly [keyof typeof REACH_W5, string, string]> = [
  ['pot', '5-5', 'the shrine'], ['tug', '5-6', 'the shrine'], ['rail', '5-6', 'the shrine'], ['creep', '5-6', 'a find'],
  ['moon', '5-8', 'the shrine'], ['rooms', '5-9', 'the shrine'],
];
for (const [piece, id, what] of STOPS) test(`planted: '${piece}' off, and ${id} is RED: ${what} is never got to`, (t) => {
  setDifficulty('normal');
  REACH_W5[piece] = false;
  // (5-9 with each room's floors its own: since they are laid as one floor from door to door, 12-22, the search gets from room to room along it, the lesson
  //  off or on)
  const was = DIRECT_LEVELS[id];
  if (piece === 'rooms') DIRECT_LEVELS[id] = { ...was, layouts: [{ normal: build59('normal', undefined, false).layout, easy: build59('easy', undefined, false).layout }] };
  try {
    const r = new RealReach(id, 1, { traps: false }).search();
    t.diagnostic(`shrine ${r.exitReached}, missed ${r.missed.map((c) => `${c.type}@${Math.round(c.x)}`).slice(0, 4).join(' ')}`);
    if (what === 'the shrine') assert.equal(r.exitReached, false);
    else assert.deepEqual(r.missed.map((c) => c.type), ['find']);
  } finally {
    REACH_W5[piece] = true;
    DIRECT_LEVELS[id] = was;
  }
});

/** `fn` with a small level of the test's own laid in the toy's place: no change to a real level can take the example away */
function onToy<T>(layout: DirectLayout, fn: (id: string) => T): T {
  const id = SOFT_TOY, was = DIRECT_LEVELS[id];
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: layout, easy: layout }] };
  try { return withFixtureConfig(threadFixtureLevel(id), () => fn(id)); } finally {
    if (was) DIRECT_LEVELS[id] = was;
    else delete DIRECT_LEVELS[id];
  }
}

test("planted: 'whole' off, and a crumbling step an earlier try broke is never stood on; on, it is (a toy of its own: no level of today has the fault, ENG-W5JOIN 12-23)", () => {
  setDifficulty('normal');
  // (bark, a crumbling step up beside a boulder-high ledge, and home: the step is the only way up)
  const y = 900, layout: DirectLayout = {
    width: 2400, height: 1300, spawn: { x: 160, floor: y }, exit: { x: 2200, floor: y - 220 },
    beats: [{ name: 'toy', x0: 0, x1: 2400, floors: [{ x0: 0, x1: 900, y, style: 'moss_stone' }, { x0: 960, x1: 1040, y: y - 100, style: 'moss_stone', thin: 30, crumble: true }, { x0: 1110, x1: 2400, y: y - 220, style: 'moss_stone' }] }],
  };
  /** the search, the step left as an earlier try leaves it: broken, and he has not stood on it yet */
  const play = (whole: boolean): { step: boolean; home: boolean } => {
    REACH_W5.whole = whole;
    return onToy(layout, (id) => {
      const rr = new RealReach(id, 1, { traps: false }), step = rr.sim.platforms.find((q) => q.type === 'fragile')!;
      step.broken = true;
      const r = rr.search();
      return { step: r.platforms.has(step.id), home: r.exitReached };
    });
  };
  try {
    assert.deepEqual(play(true), { step: true, home: true });
    assert.deepEqual(play(false), { step: false, home: false });
  } finally { REACH_W5.whole = true; }
});

test("planted: 'note' off, and the note on an empty chair he can walk by is never got to; on, he stands still there and it is (a toy of its own: 5-7's chair sits him down by itself, 12-23)", () => {
  setDifficulty('normal');
  const y = 900, layout: DirectLayout = {
    width: 2400, height: 1300, spawn: { x: 160, floor: y }, exit: { x: 2200, floor: y },
    beats: [{ name: 'toy', x0: 0, x1: 2400, floors: [{ x0: 0, x1: 2400, y, style: 'moss_stone' }], sleepers: [{ x: 1200, floor: y, face: 'left', note: 'w5_note' }] }],
  };
  const missed = (note: boolean): { missed: string[]; home: boolean } => {
    REACH_W5.note = note;
    return onToy(layout, (id) => { const r = new RealReach(id, 1, { traps: false }).search(); return { missed: r.missed.map((c) => c.type), home: r.exitReached }; });
  };
  try {
    assert.deepEqual(missed(true), { missed: [], home: true });
    assert.deepEqual(missed(false), { missed: ['find'], home: true });
  } finally { REACH_W5.note = true; }
});
