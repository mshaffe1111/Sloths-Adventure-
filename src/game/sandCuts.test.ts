/** No strip of sand in World 6 ends on a ruled upright line (the lead, 12-23): the check over every level and toy it has, and the shapes that did. */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cutsOf, laidStages, sandCuts, sandSmears, smears } from '../../tools/engine/sandCuts.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { toyLayoutOf } from './threadFixtureStage.ts';
import { bedsOf, fitBeds } from './pieces/openWaterPiece.ts';
import { drawMudLaps, drawSand, sandPast, sandTail, WATER_FRAMES, type Bed } from './openWaterArt.ts';
import { mudStart } from './openWater.ts';
import { setKitWorld } from './protoArt.ts';
import { setSkyHour } from './skyHours.ts';

test('every World 6 level and toy, every layout, both settings: no ruled cut in the sand', () => {
  const ids = [...Object.keys(DIRECT_LEVELS).filter((id) => /^6-/.test(id)), ...Array.from({ length: 90 }, (_, i) => `6-${10 + i}`).filter((id) => !DIRECT_LEVELS[id] && toyLayoutOf(id))], bad: string[] = [];
  assert.ok(ids.length > 10, `only ${ids.length} laid`);
  let sand = 0;
  for (const id of ids) for (const q of laidStages(id)) {
    sand += (q.stage.openWater ?? []).length;
    for (const c of sandCuts(q.stage, q.width, id)) bad.push(`${id} ${q.setting} layout ${q.layout}: x ${c.x} y ${c.y}, the ${c.end} end of the sand over ${c.bed[0]} to ${c.bed[1]}`);
  }
  assert.ok(sand > 20, `only ${sand} waters read`);
  assert.deepEqual(bad, []);
});

test('every World 6 level and toy, both settings: no sand lies on the painted rock beside its floor (the lead and READ-2: a soft gray smear on the roots at the foot of every pool)', () => {
  const ids = [...Object.keys(DIRECT_LEVELS).filter((id) => /^6-/.test(id)), ...Array.from({ length: 90 }, (_, i) => `6-${10 + i}`).filter((id) => !DIRECT_LEVELS[id] && toyLayoutOf(id))], bad: string[] = [];
  for (const id of ids) for (const q of laidStages(id)) for (const c of sandSmears(q.stage, id)) bad.push(`${id} ${q.setting} layout ${q.layout}: x ${c.x} y ${c.y}, ${c.on} px on the rock at its ${c.end} end`);
  assert.deepEqual(bad, []);
});

type P = [number, number, number, number, object?];
const W = 3000;
function beds(at: P[], row: { x0: number; x1: number; y: number; bed: number }, back: boolean): Bed[] {
  const turn = (x: number, w = 0) => (back ? W - x - w : x);
  const platforms = at.map(([x, y, width, height, more], id) => ({ id, x: turn(x, width), y, width, height, type: 'solid', style: 'log', ...more }));
  const r = { kind: 'clear', ...row, x0: back ? W - row.x1 : row.x0, x1: back ? W - row.x0 : row.x1 } as never;
  setKitWorld(6); setSkyHour('w6copper');
  try { const all = bedsOf(r, platforms as never); fitBeds(r, all, platforms as never); return all; } finally { setSkyHour(null); setKitWorld(1); }
}

test('a hill of its own ground under a ship\'s hull is worn off at both sides, and the sand goes on past its foot (6-4, x 9,076); both ways round', () => {
  // (the floors and the hull as 6-4 lays them, 8,000 less)
  const at: P[] = [[0, 820, 730, 900], [726, 1400, 350, 300], [1076, 1320, 170, 380], [1246, 1390, 900, 310], [726, 970, 800, 150, { hull: true }], [2146, 820, 854, 900]];
  for (const back of [false, true]) {
    const all = beds(at, { x0: 730, x1: 2146, y: 900, bed: 1560 }, back), hill = all.find((b) => b.y === 1320)!, low = all.filter((b) => !b.bare && (b.y === 1400 || b.y === 1390)).sort((a, b) => a.w0 - b.w0);
    assert.deepEqual([hill.endL, hill.endR], ['open', 'open'], 'a brick on a hill');
    assert.deepEqual(cutsOf(all), []);
    const [l, r] = low, m = (hill.w0 + hill.w1) / 2, w = WATER_FRAMES.sandUnder.w;
    assert.ok(Math.abs(l.x1 - w - m) < 6 && Math.abs(r.x0 + w - m) < 6, `whole to the middle of its foot: ${l.x1 - w} and ${r.x0 + w}, the middle ${m}`);
  }
});

test('a stair up and down again: each step a cushion of its own, none run through under the top (6-4, x 10,365); a narrow thing on a floor: one sand past its foot', () => {
  const stair: P[] = [[0, 500, 300, 1200], [300, 1390, 300, 310], [600, 1210, 110, 490], [710, 1120, 110, 580], [820, 1030, 140, 670], [960, 1120, 110, 580], [1070, 1210, 110, 490], [1180, 1390, 700, 310], [1880, 500, 400, 1200]];
  const post: P[] = [[0, 500, 300, 1200], [300, 1390, 600, 310], [900, 1310, 190, 390], [1090, 1390, 790, 310], [1880, 500, 400, 1200]];
  for (const back of [false, true]) {
    const all = beds(stair, { x0: 300, x1: 1880, y: 820, bed: 1560 }, back), steps = all.filter((b) => !b.bare && b.y < 1390);
    assert.equal(steps.length, 5);
    for (const b of steps) assert.deepEqual([b.endL, b.endR, b.x0, b.x1], ['open', 'open', b.w0, b.w1], `the step at ${b.w0}, ${b.y}`);
    assert.deepEqual(cutsOf(all), []);
    const on = beds(post, { x0: 300, x1: 1880, y: 820, bed: 1560 }, back), low = on.filter((b) => !b.bare && b.y === 1390).sort((a, b) => a.w0 - b.w0);
    assert.deepEqual([low.length, low[0].endR, low[1].endL, low[0].x1 >= low[1].x0], [2, undefined, undefined, true]);
    assert.deepEqual(cutsOf(on), []);
  }
});

test('a shelf\'s sand at a tall wall with something hanging over it thins out under the wall (6-4, x 360); both ways round', () => {
  const at: P[] = [[0, 530, 360, 1170], [360, 1010, 506, 690], [200, 500, 700, 120], [866, 1296, 1200, 400]];
  for (const back of [false, true]) {
    const all = beds(at, { x0: 360, x1: 1900, y: 820, bed: 1560 }, back), b = all.find((q) => !q.bare && q.y === 1010)!;
    assert.deepEqual(back ? [b.endR, b.endL] : [b.endL, b.endR], ['under', 'open']);
  }
});

test('the check sees a brick, and lets sand that is carried on be', () => {
  const b = (x0: number, x1: number, y: number, endL?: 'open' | 'under', endR?: 'open' | 'under'): Bed => ({ x0, x1, y, w0: x0, w1: x1, endL, endR });
  assert.deepEqual(cutsOf([b(0, 500, 900, 'under'), b(500, 700, 820), b(700, 900, 900, undefined, 'under')]).map((c) => [c.x, c.y, c.end]), [[500, 900, 'right'], [500, 820, 'left'], [700, 820, 'right'], [700, 900, 'left']]);
  assert.deepEqual(cutsOf([b(0, 500, 900, 'under'), b(500, 900, 900, undefined, 'under')]), []);
  assert.deepEqual(cutsOf([b(0, 500, 900, 'under'), b(500, 900, 900, 'open', 'under')]).map((c) => c.x), [500], 'the next one\'s worn end carries nothing on');
  assert.deepEqual(cutsOf([b(0, 500, 900)], [0, 500]), [], 'the level\'s own sides');
  assert.equal(cutsOf([b(0, 500, 900)], [0, 600]).length, 1);
});

test('an end that runs in under a face is cut from the sand of its own place, so ripples, dune and light go on over the join (6-1, x 21,444)', () => {
  const real = document.createElement, W0 = WATER_FRAMES.sand.w, w = WATER_FRAMES.sandUnder.w;
  let shots: number[][] = [];
  (document as { createElement: unknown }).createElement = () => {
    const g: unknown = new Proxy({}, { get: (_t, k) => (k === 'createImageData' || k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(1 << 18) }) : k === 'drawImage' ? (_c: unknown, ...q: number[]) => { if (q.length === 8) shots.push(q); } : () => ({ addColorStop() {} })), set: () => true });
    return { width: 0, height: 0, getContext: () => g };
  };
  try {
    setSkyHour('w6honey');
    for (const x of [21444, 700.5, 512, 90]) for (const dir of [1, -1] as const) {
      sandTail(x + 7, dir); shots = [];
      sandTail(x, dir);
      const left = dir === 1 ? x : x - w, from = ((left % W0) + W0) % W0;
      assert.deepEqual(shots.map((q) => q[4]), [0 - from, W0 - from], `at ${x}, ${dir}: the sand laid from its own place`);
      shots = [];
      sandTail(x, dir);
      assert.equal(shots.length, 0, 'cut once');
    }
  } finally { setSkyHour(null); (document as { createElement: unknown }).createElement = real; }
});

test('where mud comes over a clear water, the sand that runs in under the banks at its two ends goes with it, and the mud laps on over the foot there: neither stands cut on its side (6-1, x 21,424)', () => {
  const real = document.createElement, soft = { addColorStop() {} };
  (document as { createElement: unknown }).createElement = () => ({ width: 0, height: 0, getContext: () => new Proxy({}, { get: (_t, k) => (k === 'createImageData' || k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(1 << 18) }) : k === 'getTransform' ? () => ({ a: 1, d: 1, e: 0, f: 0 }) : () => soft), set: () => true }) });
  try {
    for (const from of ['left', 'right'] as const) {
      const r = { kind: 'clear', x0: 1000, x1: 2600, y: 600, bed: 850, mud: { from } } as never, left = from === 'left', view = { x0: 0, x1: 4000, y0: 0, y1: 2000 };
      const all: Bed[] = [{ x0: 916, x1: 2684, y: 850, w0: 1000, w1: 2600, endL: 'under', endR: 'under' }];
      /** how far out past the water's two ends anything is drawn, and how strongly */
      const seen = (f: number | undefined, draw: 'sand' | 'lap') => {
        const past = sandPast(r, f, left), out = { l: 0, r: 0 };
        let sx = 1, tx = 0; const kept: number[][] = [];
        const ctx = { globalAlpha: 1, save() { kept.push([sx, tx, this.globalAlpha]); }, restore() { [sx, tx, this.globalAlpha] = kept.pop()! as [number, number, number]; }, translate(x: number) { tx += x * sx; }, scale(x: number) { sx *= x; }, getTransform: () => ({ a: 1, d: 1, e: 0, f: 0 }), drawImage(_c: unknown, ...q: number[]) { const [x, , w] = q.length === 8 ? q.slice(4) : q, p = [tx + sx * x, tx + sx * (x + w)], a = Math.min(...p), b = Math.max(...p); if (a < 999) out.l = Math.max(out.l, this.globalAlpha); if (b > 2601) out.r = Math.max(out.r, this.globalAlpha); } };
        if (draw === 'sand') drawSand(ctx as never, r, all, 0, view, undefined, past); else drawMudLaps(ctx as never, r, past, view);
        return out;
      };
      const start = mudStart(r), end = left ? 2600 : 1000, mid = 1800;
      for (const f of [undefined, start]) { const s = seen(f, 'sand'), m = seen(f, 'lap'); assert.deepEqual([s.l, s.r, m.l, m.r], [1, 1, 0, 0], `${from}, before it comes`); }
      const s = seen(mid, 'sand'), m = seen(mid, 'lap');
      assert.deepEqual(left ? [s.l, s.r, m.l, m.r] : [s.r, s.l, m.r, m.l], [0, 1, 1, 0], `${from}, half way: gone at the end it came from, whole at the other`);
      const s1 = seen(end, 'sand'), m1 = seen(end, 'lap');
      assert.deepEqual([s1.l, s1.r, m1.l, m1.r], [0, 0, 1, 1], `${from}, all of it gray`);
    }
  } finally { (document as { createElement: unknown }).createElement = real; }
});

test('a pool between two banks: its sand is whole up to each bank\'s painted face and stops there; the check sees sand laid without it (6-6, x 4,650 and 6,620); both ways round', () => {
  const at: P[] = [[0, 770, 700, 900], [700, 1044, 1300, 620], [2000, 718, 500, 950]], as = (back: boolean) => at.map(([x, y, width, height], id) => ({ id, x: back ? W - x - width : x, y, width, height, type: 'solid', style: 'log' })) as never;
  for (const back of [false, true]) {
    const [b] = beds(at, { x0: 700, x1: 2000, y: 784, bed: 1044 }, back).filter((q) => !q.bare);
    assert.deepEqual([b.endL, b.endR], ['under', 'under']);
    setKitWorld(6); setSkyHour('w6copper');
    try {
      assert.deepEqual(smears([b], as(back)), []);
      for (const [face, end, dir] of [[b.faceL!, b.x0, -1], [b.faceR!, b.x1, 1]] as const) {
        assert.ok(face.least >= 0 && face.most < 84 && (end - face.from) * dir > face.most, `its picture reaches the rock, ${face.most} px in`);
        assert.ok((end - face.from) * dir - face.wide! < face.least - 16, 'and begins on whole sand');
      }
      // (the plant: the same sand with no word of the rock, as it was)
      assert.equal(smears([{ ...b, faceL: undefined, faceR: undefined }], as(back)).length, 2);
    } finally { setSkyHour(null); setKitWorld(1); }
  }
});
