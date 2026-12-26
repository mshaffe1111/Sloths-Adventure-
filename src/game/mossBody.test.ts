/**
 * THE ROCK UNDER A MOSS RUN IS ROCK TO HIM (ENG-MOSSBODY, the lead's brief 12-19; found by DIRECT-47's castBots on 4-7: expert Normal
 * seed 6 died 8 times at lip E, x 43073 y 9239 -> 42722 y 10411, walking left inside the painted rock).
 *
 * A run's rock body is drawn under its surface (pieces/mossPiece.ts drawBody): straight down at a ground end, a rough undercut face at a
 * lip end (breakFace). From the side and from below it was air. Here, on toy rows in the real engine on the InputEngine (the touch
 * layer, RealPlay.useRealInput), both settings: walking, falling and jumping at a face, he stays out of the drawn rock; a floor that meets
 * a lip's undercut stops at the face as at a wall (he stands there, he never falls into the slot); thrown slowly off a lip and steering
 * back under it he slides down the corner onto the catch ledge; the same mirrored (a run's left lip). Then every place on 4-7 where a
 * floor meets a run's body, by the same shape. And the face is the drawn face: the same numbers, the same points.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig, type Pad } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { MOSS_TOY } from './direct/mossHarness.ts';
import { mossAt, mossPath, type MossRide, type MossRun } from './mossSlide.ts';
import { MOSS_FACE, mossFaceIn, mossFaceOut, mossFaces, mossFaceX, mossFills, type MossFace } from './mossBody.ts';
import { MOSS_LAY } from './pieces/mossPiece.ts';
import { MOSS_ART } from './mossArt.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const HALF = 19;
type Eng = { mossRide: MossRide | null; standingOnId: number; mossPaths: ReturnType<typeof mossPath>[]; platforms: Array<{ id: number; x: number; y: number; width: number }> };

/** a toy row: a floor, a run down to a LIP, and a catch ledge under the lip starting at the lip's own x (4-7's lips D and E, moved) */
const W = 3200, DROP = 400;
const RIGHT_LIP: MossRun = { pts: [{ x: 400, y: 600 }, { x: 1400, y: 1000 }, { x: 1600, y: 960 }], r: 90, ends: ['ground', 'lip'] };
/** the same, mirrored: the run's LEFT end is the lip, the catch ledge left of it ends at the lip's x */
const LEFT_LIP: MossRun = { pts: [{ x: W - 1600, y: 960 }, { x: W - 1400, y: 1000 }, { x: W - 400, y: 600 }], r: 90, ends: ['lip', 'ground'] };
function layout(run: MossRun): DirectLayout {
  const P = run.pts, a = P[0], b = P[P.length - 1];
  const right = run.ends[1] === 'lip';
  const lip = right ? b : a;
  return {
    width: W, height: 2000, spawn: right ? { x: lip.x + 300, floor: lip.y + DROP } : { x: lip.x - 300, floor: lip.y + DROP },
    exit: right ? { x: W - 200, floor: lip.y + DROP } : { x: 200, floor: lip.y + DROP },
    beats: right
      ? [
        { name: 'A floor', x0: 0, x1: a.x, floors: [{ x0: 0, x1: a.x, y: a.y, style: 'moss_stone' }] },
        { name: 'B the run', x0: a.x, x1: b.x, moss: [run] },
        { name: 'C the catch ledge', x0: b.x, x1: W, floors: [{ x0: b.x, x1: W, y: b.y + DROP, style: 'moss_stone' }] },
      ]
      : [
        { name: 'A the catch ledge', x0: 0, x1: a.x, floors: [{ x0: 0, x1: a.x, y: a.y + DROP, style: 'moss_stone' }] },
        { name: 'B the run', x0: a.x, x1: b.x, moss: [run] },
        { name: 'C floor', x0: b.x, x1: W, floors: [{ x0: b.x, x1: W, y: b.y, style: 'moss_stone' }] },
      ],
  };
}

type Rec = { x: number; y: number; vx: number; vy: number; g: boolean; on: boolean; top: number };
/** the row in the real engine on the InputEngine: `start` puts him somewhere, then `pad(i)` each frame for `secs` */
function play(run: MossRun, s: Setting, start: (r: RealPlay, e: Eng) => void, pad: (i: number) => Pad, secs: number): { rows: Rec[]; faces: MossFace[] } {
  setDifficulty(s);
  const L = layout(run);
  DIRECT_LEVELS[MOSS_TOY] = { id: MOSS_TOY, layouts: [{ normal: L, easy: L }] };
  try {
    return withFixtureConfig(threadFixtureLevel(MOSS_TOY), () => {
      const r = new RealPlay(MOSS_TOY, 1);
      r.useRealInput();
      const e = r.e as unknown as Eng;
      start(r, e);
      const rows: Rec[] = [];
      for (let i = 0; i < secs * 30; i++) {
        r.frame(pad(i));
        rows.push({ x: r.p.x, y: r.p.y, vx: r.p.vx, vy: r.p.vy, g: r.p.grounded, on: !!e.mossRide, top: r.p.y - r.p.height });
      }
      return { rows, faces: mossFaces(e.mossPaths) };
    });
  } finally {
    setDifficulty('normal');
  }
}

/** how far into the drawn rock of any face he got, the most over the rows (px; 0.5 px of rounding allowed by the callers) */
const deepest = (rows: Rec[], faces: MossFace[]) => Math.max(0, ...rows.flatMap((q) => faces.map((f) => {
  const F = mossFaceOut(f, q.top, q.y);
  if (F === null || (q.x - F) * f.out < -HALF) return 0;
  return mossFaceIn(f, q.x, HALF, q.top, q.y);
})));

/** walking off the catch ledge's end toward the run (under the lip): he stops at the rock's face, standing on the ledge's line */
function walkOff(run: MossRun, s: Setting) {
  const right = run.ends[1] === 'lip', P = run.pts, lip = right ? P[P.length - 1] : P[0], dir = right ? -1 : 1;
  const ledge = lip.y + DROP;
  const { rows, faces } = play(run, s, (r) => r.stand(lip.x - dir * 40, ledge), () => (dir < 0 ? { left: true } : { right: true }), 2.5);
  const where = `${right ? 'a right' : 'a left'} lip, ${s}`;
  const low = rows.reduce((m, q) => Math.max(m, q.y), -Infinity);
  assert.ok(low <= ledge + 0.01, `${where}: walked off the catch ledge toward the run and fell into the rock (to y ${low.toFixed(0)}, the ledge ${ledge})`);
  const last = rows[rows.length - 1];
  assert.ok(last.g && Math.abs(last.y - ledge) < 0.01, `${where}: not standing on the ledge's line at the end (y ${last.y.toFixed(1)}, grounded ${last.g})`);
  const f = faces.find((q) => q.lip && q.out === -dir)!;
  const F = mossFaceOut(f, last.top, last.y)!;
  assert.ok(Math.abs(last.x - (F - dir * HALF)) < 1, `${where}: not standing against the rock's face (x ${last.x.toFixed(1)}, the face ${F.toFixed(1)})`);
  assert.ok(deepest(rows, faces) < 0.5, `${where}: into the drawn rock by ${deepest(rows, faces).toFixed(1)} px`);
}

test('walking off a catch ledge that starts at a lip\'s x, toward the run: he stops at the rock\'s face and stands there (both settings)', () => {
  for (const s of SETTINGS) walkOff(RIGHT_LIP, s);
});

test('the same mirrored: a run\'s LEFT end a lip, its catch ledge left of it (both settings)', () => {
  for (const s of SETTINGS) walkOff(LEFT_LIP, s);
});

test('thrown slowly off a lip and steering back under it (expert Normal s6 at 4-7\'s lip E): he slides down the corner onto the catch ledge, never into the rock', () => {
  for (const s of SETTINGS) {
    const P = RIGHT_LIP.pts, lip = P[P.length - 1];
    // (on the run near the lip, slowly: the up-ramp carries him to the lip at a crawl, it throws him, he holds Left from then on)
    const { rows, faces } = play(RIGHT_LIP, s, (r, e) => {
      const m = e.mossPaths[0], sAt = m.len - 30, at = mossAt(m, sAt);
      r.stand(at.x, at.y);
      e.mossRide = { run: 0, s: sAt, v: 230 };
    }, (i) => (i > 3 ? { left: true } : {}), 4);
    const off = rows.findIndex((q) => !q.on);
    assert.ok(off > 0, `${s}: never left the moss at the lip`);
    const low = rows.reduce((m, q) => Math.max(m, q.y), -Infinity);
    assert.ok(low <= lip.y + DROP + 0.01, `${s}: fell into the rock under the lip (to y ${low.toFixed(0)})`);
    const last = rows[rows.length - 1];
    assert.ok(last.g && Math.abs(last.y - (lip.y + DROP)) < 0.01, `${s}: not on the catch ledge at the end (${last.x.toFixed(0)}, ${last.y.toFixed(0)})`);
    // (what he overlapped as he came down past the corner (the frame his feet first went under the face's solid top) only shrank after:
    //  never further into the rock; and that overlap is less than half of him: his middle was never over the rock)
    const f = faces.find((q) => q.lip && q.out > 0)!;
    let was = 0, came = 0;
    for (let k = off; k < rows.length; k++) {
      const q = rows[k];
      // (his body over the frame, as the engine holds it: from his head at the higher of his feet then and now, to the lower)
      const y0 = Math.min(rows[k - 1].y, q.y) - (q.y - q.top), y1 = Math.max(rows[k - 1].y, q.y);
      const F = mossFaceOut(f, y0, y1);
      const ov = F === null ? 0 : Math.max(0, mossFaceIn(f, q.x, HALF, y0, y1));
      if (rows[k - 1].y < f.y + MOSS_FACE.clear) { was = ov; came = Math.max(came, ov); continue; }
      assert.ok(ov <= was + 0.5, `${s}: further into the rock at (${q.x.toFixed(0)}, ${q.y.toFixed(0)}): ${ov.toFixed(1)} px after ${was.toFixed(1)}`);
      was = ov;
    }
    assert.ok(came <= HALF + 0.01, `${s}: came down past the corner ${came.toFixed(1)} px over the rock (his middle over it)`);
  }
});

test('jumping up under the lip\'s undercut from the catch ledge, steering into the rock: never into it from below or the side', () => {
  for (const s of SETTINGS) {
    const P = RIGHT_LIP.pts, lip = P[P.length - 1];
    const { rows, faces } = play(RIGHT_LIP, s, (r) => r.stand(lip.x + 20, lip.y + DROP),
      (i) => ({ left: true, press: i === 10 || i === 22, jump: (i >= 10 && i < 20) || (i >= 22 && i < 34) }), 3);
    assert.ok(rows.some((q) => q.y < lip.y + DROP - 100), `${s}: never rose (the jump not flown)`);
    assert.ok(deepest(rows, faces) < 0.5, `${s}: into the drawn rock by ${deepest(rows, faces).toFixed(1)} px`);
    const low = rows.reduce((m, q) => Math.max(m, q.y), -Infinity);
    assert.ok(low <= lip.y + DROP + 0.01, `${s}: fell under the ledge's line (to y ${low.toFixed(0)})`);
  }
});

test('the face is the drawn face: the drawing reads the same numbers; the top is the crust\'s half; the points are breakFace\'s', () => {
  assert.equal(MOSS_LAY.face, MOSS_FACE, 'mossPiece.ts draws its lip faces from MOSS_FACE');
  assert.equal(MOSS_FACE.top, MOSS_ART.crust.h / 2, 'the face starts at the crust\'s half height under the end (drawBody\'s d)');
  const f: MossFace = { run: 0, x: 1000, y: 500, out: 1, lip: true };
  const top = f.y + MOSS_FACE.top;
  for (let i = 0; i < 20; i++) {
    const inset = Math.min(MOSS_FACE.max, MOSS_FACE.jag[i % MOSS_FACE.jag.length] + i * MOSS_FACE.slant);
    assert.ok(Math.abs(mossFaceX(f, top + i * MOSS_FACE.step)! - (f.x - inset)) < 1e-9, `point ${i}`);
    assert.ok(Math.abs(mossFaceX({ ...f, out: -1 }, top + i * MOSS_FACE.step)! - (f.x + inset)) < 1e-9, `point ${i}, mirrored`);
  }
  // (a ground end: straight down at the end's x; above the clear, no face)
  assert.equal(mossFaceX({ ...f, lip: false }, 900), 1000);
  assert.equal(mossFaceX(f, f.y + MOSS_FACE.clear - 1), null);
});

test('4-7: every floor that meets a run\'s body (the lips\' catch ledges, the basins, the pipe step): walked toward the rock, he stands against its face (both settings)', () => {
  for (const s of SETTINGS) {
    setDifficulty(s);
    try {
      const probe = new RealPlay('4-7', 1);
      const pe = probe.e as unknown as Eng;
      const fills = mossFills(mossFaces(pe.mossPaths), pe.platforms as never);
      // (every lip end with a floor under it is one of them: none left out)
      const lipsOver = mossFaces(pe.mossPaths).filter((f) => f.lip && pe.platforms.some((q) => q.y > f.y + MOSS_FACE.clear && (f.out > 0 ? q.x : q.x + q.width) >= (mossFaceX(f, q.y) ?? NaN) - (f.out > 0 ? 1 : -1) && (f.out > 0 ? q.x <= f.x + 1 : q.x + q.width >= f.x - 1)));
      assert.ok(fills.length >= 6, `${s}: ${fills.length} floors meet a run's body on 4-7 (lips A, B, D, E, the basins, the pipe step)`);
      assert.equal(fills.length, lipsOver.length, `${s}: every lip with a floor meeting its undercut is carried to the face`);
      for (const { floor } of fills) {
        const faces = mossFaces(pe.mossPaths);
        const f = faces.find((q) => q.lip && Math.abs((q.out > 0 ? floor.x : floor.x + floor.width) - q.x) <= 91 && floor.y > q.y)!;
        const dir = -f.out;
        const r = new RealPlay('4-7', 1);
        r.useRealInput();
        r.stand((dir < 0 ? floor.x : floor.x + floor.width) - dir * 40, floor.y);
        const rows: Rec[] = [];
        for (let i = 0; i < 75; i++) {
          r.frame(dir < 0 ? { left: true } : { right: true });
          rows.push({ x: r.p.x, y: r.p.y, vx: r.p.vx, vy: r.p.vy, g: r.p.grounded, on: false, top: r.p.y - r.p.height });
        }
        // (within 1 px of the face: the frame's fall, before the floor sets his feet back on its top, is in the band the engine holds out)
        const where = `${s}: the floor at x ${floor.x}..${floor.x + floor.width} y ${floor.y} under the lip at (${f.x}, ${f.y})`;
        const low = rows.reduce((m, q) => Math.max(m, q.y), -Infinity);
        assert.ok(low <= floor.y + 0.01, `${where}: fell into the rock (to y ${low.toFixed(0)})`);
        const last = rows[rows.length - 1];
        const F = mossFaceOut(f, last.top, last.y)!;
        assert.ok(last.g && Math.abs(last.x - (F - dir * HALF)) < 1, `${where}: not standing against the face (x ${last.x.toFixed(1)}, the face ${F.toFixed(1)}, grounded ${last.g})`);
        assert.ok(deepest(rows, faces) < 0.5, `${where}: into the drawn rock by ${deepest(rows, faces).toFixed(1)} px`);
      }
    } finally {
      setDifficulty('normal');
    }
  }
});
