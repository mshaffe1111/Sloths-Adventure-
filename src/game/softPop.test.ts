/**
 * THE POP OFF SOFT GROUND SETS HIM ON A FLOOR, NEVER INSIDE A BLOCK (ENG-W5T; ENG-W5C's find, 12-22). 5-4's soft floors are pits with a bank a
 * storey high at each end: the pop set him 34 px past the end, inside the bank, and he fell out of the world; 5-2's bed put him inside the
 * log beside it, and 5-1's tossed him into the gap. In the REAL engine, both settings: he is sat at each end and in the middle of the soft,
 * facing each way, and wiggles free.
 *   1 a pit, high banks both ends: he stands up where he sat, is not sat again at once, and walks away    2 one end clear: that end
 *   3 a drop at the end he came from: the other end    4 a wide soft floor: never flung down its length    5 a plain bed: as ever
 *   6 every soft floor and bed of every hand-made World 5 level (a level is read as it joins)
 *   7 a chair, which chooses its own landing, asks the same check: with a wall before it he stands up in his seat
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import type { DirectLayout } from './direct/lay.ts';
import { FALL_TOY } from './direct/fallHarness.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { SOFT } from './w5Kit.ts';
import { CHAIRS, chairParts, type ChairState, type ChairStretch } from './w5Chairs.ts';
import { LADDER_TOY, ladderToyLayout } from './direct/chairsHarness.ts';
import type { Platform } from './types.ts';

type Setting = 'normal' | 'easy';
type W5 = { held: boolean; softNow: { phase: string }; moved: boolean };
type Eng = { w5: W5; platforms: Platform[] };
const E = (sim: RealPlay) => sim.e as unknown as Eng;
const SETTINGS: Setting[] = ['normal', 'easy'];
const Y = 900;

/** one soft floor x 1000 to `x1` between two grounds, whose tops are `left` and `right` px over it (null: nothing there, a drop) */
function bed(x1: number, left: number | null, right: number | null): DirectLayout {
  const floor = (a: number, b: number, up: number) => ({ x0: a, x1: b, y: Y - up, style: 'moss_stone' as const });
  return {
    width: 3400, height: 1500, spawn: { x: 160, floor: Y - (left ?? 0) }, exit: { x: 3200, floor: Y - (right ?? 0) },
    beats: [
      { name: 'A', x0: 0, x1: 1000, floors: [floor(0, left === null ? 880 : 1000, left ?? 0)] },
      { name: 'B the soft', x0: 1000, x1, floors: [{ x0: 1000, x1, y: Y, style: 'moss_stone', soft: true }] },
      { name: 'C', x0: x1, x1: 3400, floors: [floor(right === null ? x1 + 120 : x1, 3400, right ?? 0)] },
    ],
  };
}
function on<T>(L: DirectLayout, s: Setting, fn: () => T): T {
  DIRECT_LEVELS[FALL_TOY] = { id: FALL_TOY, layouts: [{ normal: L, easy: L }] };
  setDifficulty(s);
  try { return withFixtureConfig(threadFixtureLevel(FALL_TOY), fn); } finally { delete DIRECT_LEVELS[FALL_TOY]; setDifficulty('normal'); }
}

const inBlock = (sim: RealPlay) => E(sim).platforms.some((o) => !o.broken && o.type === 'solid' && o.height >= 50 && sim.p.x > o.x - 12 && sim.p.x < o.x + o.width + 12 && o.y < sim.p.y - 3 && o.y + o.height > sim.p.y - 40);

interface Pop { sat: number; y: number; x1: number; y1: number; blocked: boolean; fell: boolean; again: boolean; freed: boolean }
/** sat at x on the soft platform, facing `dir`, he wiggles free: where the pop set him down, and the half second after (null: nothing sat him) */
function pop(id: string, pid: number, at: number, dir: 1 | -1, after?: (sim: RealPlay) => void): Pop | null {
  const sim = new RealPlay(id, 1);
  for (let i = 0; i < 3; i++) sim.frame();
  const q = E(sim).platforms.find((o) => o.id === pid)!;
  if (q.broken) return null;
  sim.stand(q.x + Math.min(24, q.width / 2) + at * (q.width - 2 * Math.min(24, q.width / 2)), q.y);
  sim.frame();
  E(sim).w5.moved = true;
  for (let i = 0; i < 60 && !E(sim).w5.held; i++) { if (E(sim).w5.softNow.phase === 'free') sim.p.facing = dir; sim.frame(); }
  if (!E(sim).w5.held || inBlock(sim)) return null;
  const out: Pop = { sat: sim.p.x, y: sim.p.y, x1: 0, y1: 0, blocked: false, fell: false, again: false, freed: false };
  for (let i = 0; i < 30 * 7 && E(sim).w5.held; i++) sim.frame(Math.floor(i / 4) % 2 ? { left: true } : { right: true });
  out.freed = !E(sim).w5.held;
  out.x1 = sim.p.x; out.y1 = sim.p.y;
  for (let i = 0; i < 20; i++) {
    sim.frame();
    out.blocked ||= inBlock(sim);
    out.fell ||= sim.p.y > Math.max(out.y, out.y1) + 30;
    out.again ||= i < 15 && E(sim).w5.held;
  }
  after?.(sim);
  return out;
}
// (a moonflower's petals are not in it: one folds away under him, and he is meant to be sat again while he stays: w5Moon.test.ts)
const softOf = (id: string) => E(new RealPlay(id, 1)).platforms.filter((q) => q.soft && !q.rises).map((q) => q.id);
const bad = (r: Pop) => !r.freed || r.blocked || r.fell || r.again;

/** every sit on the one soft floor of a layout */
function each(L: DirectLayout, s: Setting, see: (r: Pop, dir: 1 | -1, at: number) => void, after?: (sim: RealPlay) => void) {
  on(L, s, () => {
    let n = 0;
    for (const pid of softOf(FALL_TOY)) for (const at of [0, 0.5, 1]) for (const dir of [1, -1] as const) {
      const r = pop(FALL_TOY, pid, at, dir, after);
      if (!r) continue;
      n++;
      assert.ok(!bad(r), `${s}, sat at ${Math.round(r.sat)} facing ${dir}: ${JSON.stringify(r)}`);
      see(r, dir, at);
    }
    assert.ok(n >= 4, `${n} sits`);
  });
}

test('1 a pit with a high bank at each end: up where he sat, not taken again at once, and he walks away from there', () => {
  for (const s of SETTINGS) for (const [l, r] of [[110, 110], [170, 290], [95, 235]] as const) {
    each(bed(1260, l, r), s, (p) => assert.ok(Math.abs(p.x1 - p.sat) < 1 && Math.abs(p.y1 - Y) < 1, `${s}: ${JSON.stringify(p)}`), (sim) => {
      for (let i = 0; i < 45; i++) sim.frame();
      assert.ok(!E(sim).w5.held, `${s}: standing there a moment, he stays free`);
      const x = sim.p.x, way = x < 1130 ? { right: true } : { left: true };
      for (let i = 0; i < 20; i++) sim.frame(way);
      assert.ok(Math.abs(sim.p.x - x) > 40 && !E(sim).w5.held, `${s}: and he walks (${Math.round(x)} to ${Math.round(sim.p.x)})`);
    });
  }
});

test('2 one end clear: he is set down past that end, whichever way he faced', () => {
  for (const s of SETTINGS) {
    each(bed(1260, 0, 170), s, (p) => assert.ok(Math.abs(p.x1 - (1000 - SOFT.past)) < 4 && Math.abs(p.y1 - Y) < 1, `${s}: ${JSON.stringify(p)}`));
    each(bed(1260, 170, 0), s, (p) => assert.ok(Math.abs(p.x1 - (1260 + SOFT.past)) < 4 && Math.abs(p.y1 - Y) < 1, `${s}: ${JSON.stringify(p)}`));
  }
});

test('3 a drop at the end he came from: never into it, the other end', () => {
  for (const s of SETTINGS) each(bed(1260, null, 0), s, (p) => assert.ok(Math.abs(p.x1 - (1260 + SOFT.past)) < 4, `${s}: ${JSON.stringify(p)}`));
});

test('4 a wide soft floor: never flung down its length', () => {
  for (const s of SETTINGS) each(bed(2000, 0, 0), s, (p) => assert.ok(Math.abs(p.x1 - p.sat) <= SOFT.fling + 4, `${s}: ${JSON.stringify(p)}`));
});

test('5 a plain bed: the way he came, past its end, as ever', () => {
  for (const s of SETTINGS) each(bed(1240, 0, 0), s, (p, dir) => assert.ok(Math.abs(p.x1 - (dir > 0 ? 1000 - SOFT.past : 1240 + SOFT.past)) < 4, `${s} facing ${dir}: ${JSON.stringify(p)}`));
});

test('6 every soft floor and bed of every hand-made World 5 level: no pop into a block, over a drop, or sat again at once', (t) => {
  for (const id of Object.keys(DIRECT_LEVELS).filter((k) => k.startsWith('5-'))) for (const s of SETTINGS) {
    setDifficulty(s);
    const out: string[] = [];
    let n = 0;
    for (const pid of softOf(id)) for (const at of [0, 0.5, 1]) for (const dir of [1, -1] as const) {
      const r = pop(id, pid, at, dir);
      if (!r) continue;
      n++;
      if (bad(r)) out.push(`x ${Math.round(r.sat)} facing ${dir}: ${JSON.stringify(r)}`);
    }
    t.diagnostic(`${id} ${s}: ${n} sits, ${out.length} bad`);
    assert.deepEqual(out, [], `${id} ${s}`);
  }
  setDifficulty('normal');
});

test('7 a chair with a wall before its seat: never into the wall', () => {
  type View = ReadonlyArray<{ row: ChairStretch; st: { chairs: ChairState[] } }>;
  for (const s of SETTINGS) {
    DIRECT_LEVELS[LADDER_TOY] = { id: LADDER_TOY, layouts: [{ normal: ladderToyLayout('normal'), easy: ladderToyLayout('easy') }] };
    setDifficulty(s);
    try {
      withFixtureConfig(threadFixtureLevel(LADDER_TOY), () => {
        const sim = new RealPlay(LADDER_TOY, 1);
        sim.frame();
        const view = () => (E(sim).w5 as unknown as { chairs: { view: View } }).chairs.view, k = view().findIndex((v) => v.row.ladder), row = view()[k].row;
        const x = row.ladder!.x - CHAIRS.w / 2 - 10, { seat } = chairParts(row, { x, face: 1 });
        sim.stand(x, row.y);
        sim.frame();
        for (let i = 0; i < 40 && !E(sim).w5.held; i++) {
          Object.assign(view()[k].st.chairs[0], { x, face: 1, phase: 'stand', t: 0, from: x, to: x });
          Object.assign(sim.p, { x: (seat.x0 + seat.x1) / 2, y: seat.y, vx: 0, vy: 0, grounded: true, facing: -1 });
          E(sim).w5.moved = true;
          sim.frame();
        }
        assert.ok(E(sim).w5.held, `${s}: the chair has him`);
        for (let i = 0; i < 30 * 7 && E(sim).w5.held; i++) sim.frame(Math.floor(i / 4) % 2 ? { left: true } : { right: true });
        for (let i = 0; i < 20; i++) {
          sim.frame();
          assert.ok(!inBlock(sim) && sim.p.y < row.y + 30, `${s}: at ${Math.round(sim.p.x)}, ${Math.round(sim.p.y)} (the wall at ${row.ladder!.x})`);
        }
      });
    } finally {
      delete DIRECT_LEVELS[LADDER_TOY];
      setDifficulty('normal');
    }
  }
});
