/**
 * A GROUND END REACHED ON A SLOPE (ENG-MOSSEND, the lead's brief 12-19; found by DIRECT-47 on 4-7's draft run): a moss run's ground end
 * hands him to the floor that meets it whatever the slope it is reached on, at any speed, going either way; his speed carries on.
 *
 * The fault: the run's table (mossSlide.ts mossPath) is sampled every MOSS.ds px and its LAST row is nearer than that (the run's length
 * is not a whole number of rows), but `at` lerped it as a full row, so `mossAt(m, m.len)` stopped short of the run's end: on a level end
 * the same height (harmless), on a slope a fraction of a px ABOVE the floor. Handed off there, his feet were over the floor, the floor
 * did not take him, and the moss (mossLand, walking into a slope from its ground end) caught him straight back, every frame, for ever.
 *
 * Every case on toy rows in the real engine (RealPlay, 4-95's fixture config with these layouts), nothing pressed after he is on the
 * moss, both settings; and the slide's own table, pure.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout, type Setting } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { MOSS_TOY } from './direct/mossHarness.ts';
import { MOSS, mossAt, mossFaults, mossPath, mossS, mossStep, type MossRide, type MossRun } from './mossSlide.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
type Eng = { mossRide: MossRide | null; standingOnId: number };
import { PHYS } from './physics.ts';

/** a toy row: one run between two floors (each floor meets its end at the end's own height, `under` px lower if given) */
interface Row {
  run: MossRun;
  /** the floor left of the run and the floor right of it (y), each `ends at` the run's end */
  left: number;
  right: number;
  /** where he starts, on which floor, and which way he walks onto the moss */
  dir: 1 | -1;
}
const W = 3000;
function layout(row: Row): DirectLayout {
  const P = row.run.pts, a = P[0], b = P[P.length - 1];
  const start = row.dir > 0 ? { x: a.x - 60, floor: row.left } : { x: b.x + 60, floor: row.right };
  return {
    width: W, height: 1400, spawn: start, exit: row.dir > 0 ? { x: W - 200, floor: row.right } : { x: 200, floor: row.left },
    beats: [
      { name: 'A left floor', x0: 0, x1: a.x, floors: [{ x0: 0, x1: a.x, y: row.left, style: 'moss_stone' }] },
      { name: 'B the run', x0: a.x, x1: b.x, moss: [row.run] },
      { name: 'C right floor', x0: b.x, x1: W, floors: [{ x0: b.x, x1: W, y: row.right, style: 'moss_stone' }] },
    ],
  };
}

type Rec = { x: number; y: number; vx: number; vy: number; on: boolean; v: number; standing: number; g: boolean };
/** the row in the real engine: he walks onto the moss (the row's way), then nothing pressed (or `hold` the row's way) for `secs`; or
 *  `put` on the run already, `s` along it at speed `v` */
function ride(row: Row, s: Setting, secs: number, hold = false, put?: { s: number; v: number }, then = 0): Rec[] {
  setDifficulty(s);
  const L = layout(row);
  DIRECT_LEVELS[MOSS_TOY] = { id: MOSS_TOY, layouts: [{ normal: L, easy: L }] };
  try {
    return withFixtureConfig(threadFixtureLevel(MOSS_TOY), () => {
      const r = new RealPlay(MOSS_TOY, 1);
      r.useRealInput();
      const e = r.e as unknown as Eng & { mossPaths: ReturnType<typeof mossPath>[] };
      if (put) {
        const at = mossAt(e.mossPaths[0], put.s);
        r.stand(at.x, at.y);
        e.mossRide = { run: 0, s: put.s, v: put.v };
      } else r.stand(L.spawn.x, L.spawn.floor);
      const key = row.dir > 0 ? { right: true } : { left: true };
      const out: Rec[] = [];
      let on = false;
      for (let i = 0; i < secs * 30; i++) {
        r.frame(!on || hold ? key : {});
        on ||= !!e.mossRide;
        out.push({ x: r.p.x, y: r.p.y, vx: r.p.vx, vy: r.p.vy, on: !!e.mossRide, v: e.mossRide?.v ?? NaN, standing: e.standingOnId, g: r.p.grounded });
      }
      // (then `then` s with the row's way held: he walks on along the floor)
      for (let i = 0; i < then * 30; i++) {
        r.frame(key);
        out.push({ x: r.p.x, y: r.p.y, vx: r.p.vx, vy: r.p.vy, on: !!e.mossRide, v: e.mossRide?.v ?? NaN, standing: e.standingOnId, g: r.p.grounded });
      }
      return out;
    });
  } finally {
    setDifficulty('normal');
  }
}

/** he rode the run and left it at its far end onto the floor there, and walks on along it: never back on the moss, never frozen */
function handedOn(rows: Rec[], row: Row, what: string) {
  const P = row.run.pts, end = row.dir > 0 ? P[P.length - 1] : P[0];
  const floorY = row.dir > 0 ? row.right : row.left;
  const first = rows.findIndex((q) => q.on);
  assert.ok(first >= 0, `${what}: he never got on the moss`);
  const off = rows.findIndex((q, i) => i > first && !q.on);
  const last = rows[rows.length - 1];
  assert.ok(off > 0, `${what}: still on the moss after ${rows.length / 30} s, at (${last.x.toFixed(1)}, ${last.y.toFixed(1)}) v ${last.v.toFixed(1)}`);
  assert.ok(rows.slice(off).every((q) => !q.on), `${what}: caught back on the moss after the hand-off`);
  const at = rows[off];
  assert.ok(Math.abs(at.x - end.x) < 30, `${what}: left the run at x ${at.x.toFixed(1)}, not at its end ${end.x}`);
  assert.ok(at.vx * row.dir > 0, `${what}: handed off with no speed on (vx ${at.vx.toFixed(1)})`);
  // (his speed carried: the slide's own speed along the floor's line, v cos a, as at a level end where a = 0; within the one step's pull)
  const before = rows[off - 1], a = Math.atan(before.vy / before.vx);
  assert.ok(Math.abs(at.vx - before.v * Math.cos(a)) < 25, `${what}: handed off at vx ${at.vx.toFixed(1)}, not the slide's v cos a ${(before.v * Math.cos(a)).toFixed(1)}`);
  // (on the floor within a few frames, and on along it as on any ground: at least most of the way his speed carries him, v² / 2 groundDec
  //  after the first frame's braking; at a crawl that braking stops him at the floor's very end, standing on it, as at a level end)
  const vOn = Math.max(0, Math.abs(at.vx) - PHYS.groundDec / 30), carry = 0.7 * (vOn * vOn) / (2 * PHYS.groundDec);
  const down = rows.findIndex((q, i) => i >= off && q.g && q.standing >= 0 && Math.abs(q.y - floorY) < 0.01);
  assert.ok(down >= off && down - off <= 3, `${what}: not standing on the floor at the end within 3 frames of the hand-off`);
  assert.ok((last.x - end.x) * row.dir >= carry - 0.01, `${what}: did not carry on along the floor (x ${last.x.toFixed(1)}, the end ${end.x})`);
}

// DIRECT-47's run (12-19 2:44 PM ET), moved to the toy's origin: pts (10000,2560) -> (10600,2780) -> (11000,2900), r 400, both ends
// ground; its ground end reached on a 16.7° slope, the floor at the end's height
const SLOPE_END: Row = {
  run: { pts: [{ x: 400, y: 500 }, { x: 1000, y: 720 }, { x: 1400, y: 840 }], r: 400, ends: ['ground', 'ground'] },
  left: 500, right: 840, dir: 1,
};
// the run's FIRST end (its left end), reached on a slope, going LEFT
const LEFT_END: Row = {
  run: { pts: [{ x: 400, y: 840 }, { x: 1000, y: 620 }, { x: 1400, y: 500 }], r: 400, ends: ['ground', 'ground'] },
  left: 840, right: 500, dir: -1,
};
test('the slide\'s table ends exactly at the run\'s ends: mossAt at 0 and at its length is its first and last point; mossS agrees', () => {
  for (const row of [SLOPE_END, LEFT_END]) {
    const m = mossPath(row.run);
    const P = row.run.pts, a = P[0], b = P[P.length - 1];
    assert.ok(m.len / MOSS.ds % 1 !== 0, 'the run\'s length is not a whole number of rows (the short last row is the case)');
    assert.deepEqual([mossAt(m, 0).x, mossAt(m, 0).y], [a.x, a.y]);
    assert.deepEqual([mossAt(m, m.len).x, mossAt(m, m.len).y], [b.x, b.y], 'mossAt at the run\'s length is its last point');
    // (the stretch inside the short last row: x by distance and distance by x are one table, both ways)
    for (const d of [0.01, 0.25, 0.5, 1]) {
      const p = mossAt(m, m.len - d);
      assert.ok(p.x < b.x && b.x - p.x < d + 1e-9 && b.x - p.x > d * 0.9, `${d} px short of the end: x ${p.x}`);
      assert.ok(Math.abs(mossS(m, p.x) - (m.len - d)) < 1e-6, `mossS back from x ${p.x}: ${mossS(m, p.x)}, not ${m.len - d}`);
    }
  }
});

test('the slide hands him to the ground at the run\'s own end point (pure): either end, any speed', () => {
  for (const row of [SLOPE_END, LEFT_END]) {
    const m = mossPath(row.run);
    const P = row.run.pts;
    for (const [s, v, end] of [[m.len - 0.3, 30, P[P.length - 1]], [m.len - 1, 600, P[P.length - 1]], [0.3, -30, P[0]], [1, -600, P[0]]] as const) {
      const r: MossRide = { run: 0, s, v };
      const o = mossStep([m], r, { dir: 0, easy: false }, 1 / 30);
      assert.equal(o.kind, 'ground');
      if (o.kind !== 'ground') continue;
      assert.deepEqual([o.x, o.y], [end.x, end.y]);
    }
  }
});

for (const s of SETTINGS) {
  test(`${s}: a ground end reached on a slope (DIRECT-47's run) hands him to the floor; his speed carries on (nothing pressed, and Right held)`, () => {
    handedOn(ride(SLOPE_END, s, 8), SLOPE_END, 'nothing pressed');
    handedOn(ride(SLOPE_END, s, 8, true), SLOPE_END, 'Right held');
  });

  test(`${s}: the run's FIRST end, reached going LEFT on a slope, hands him to the floor there`, () => {
    handedOn(ride(LEFT_END, s, 8), LEFT_END, 'going left');
  });

  test(`${s}: a ground end whose floor lies a hair under it (the builder's check allows 1 px) hands him down onto that floor`, () => {
    const row: Row = { ...SLOPE_END, right: SLOPE_END.right + 0.5 };
    assert.deepEqual(mossFaults([row.run], (x, y) => (Math.abs(y - row.right) < 1 && x >= 1399) || (Math.abs(y - row.left) < 1 && x <= 401)), [], 'the check lets it lay');
    handedOn(ride(row, s, 8), row, 'a floor 0.5 px under the end');
    const left: Row = { ...LEFT_END, left: LEFT_END.left + 0.5 };
    handedOn(ride(left, s, 8), left, 'going left, a floor 0.5 px under the end');
  });

  test(`${s}: a ground end reached at a CRAWL hands him to the floor: down a slope, and up one (just making it over the top)`, () => {
    const crawl = (row: Row, put: { s: number; v: number }, what: string) => {
      const rows = ride(row, s, 4, false, put);
      // (3 px from the end, a frame in: at a crawl)
      assert.ok(rows[0].on && Math.abs(rows[0].v) < 45, `${what}: not a crawl, ${rows[0].v.toFixed(1)} px/s a frame in`);
      handedOn(rows, row, what);
      // (stopped at the floor's end, he is on the floor, not stuck: the way on held, he walks on along it, never back onto the moss)
      const on = ride(row, s, 4, false, put, 1);
      const end = row.run.pts[row.run.pts.length - 1];
      assert.ok(on.slice(4 * 30).every((q) => !q.on && q.g) && on[on.length - 1].x - end.x > 150, `${what}: Right held after the stop, he did not walk on (x ${on[on.length - 1].x.toFixed(1)})`);
    };
    const down = mossPath(SLOPE_END.run), up = mossPath(LEFT_END.run);
    crawl(SLOPE_END, { s: down.len - 3, v: 20 }, 'down a slope at a crawl');
    crawl({ ...LEFT_END, dir: 1 }, { s: up.len - 3, v: 55 }, 'up a slope at a crawl');
  });
}
