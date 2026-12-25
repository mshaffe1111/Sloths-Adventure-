import './headlessDom.ts';
/** THE HOUR A STAGE STANDS IN (skyHours.ts, ENG-W6A): every hour is whole; clear water and gray are never taken for each other; the world's sets each have one. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { hourDone, layHour, setSkyHour, SKY_HOURS, skyHour, skyHourKey, type Rgba } from './skyHours.ts';
import { setLean } from './lean.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { V_TOY, vToyLayout } from './direct/theVHarness.ts';
import { MUD_TOY, mudToyLayout } from './direct/swimHarness.ts';
import { FAR_BY_STAGE, stageBackdropStem } from './stageBackdrops.ts';

const rgb = (h: string): number[] => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
/** CIELAB, for how far apart two colours look */
function lab(h: string): number[] {
  const [r, g, b] = rgb(h).map((v) => { const u = v / 255; return u > 0.04045 ? ((u + 0.055) / 1.055) ** 2.4 : u / 12.92; });
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047), y = f(0.2126 * r + 0.7152 * g + 0.0722 * b), z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const apart = (a: string, b: string): number => { const p = lab(a), q = lab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };

test('in every hour clear water is far from gray where they meet his eye, at the top and a little way down, and the lighter of the two', () => {
  for (const [name, h] of Object.entries(SKY_HOURS)) {
    assert.ok(lab(h.clear[1])[0] - lab(h.gray[0])[0] >= 18, `${name}: the clear is ${(lab(h.clear[1])[0] - lab(h.gray[0])[0]).toFixed(0)} lighter`);
    assert.ok(apart(h.clear[1], h.gray[0]) >= 32, `${name}: ${apart(h.clear[1], h.gray[0]).toFixed(0)} apart at the top`);
    assert.ok(apart(h.clear[2], h.gray[1]) >= 18, `${name}: ${apart(h.clear[2], h.gray[1]).toFixed(0)} apart lower down`);
    // (nor is it taken for the bank beside it: at night, upright, it was the earth's own dark to a step, and nearly black: DIRECT-58, 12-23. The earth stands at 14 to 24 there)
    assert.ok(lab(h.gray[1])[0] >= 31, `${name}: the gray's middle is ${lab(h.gray[1])[0].toFixed(0)} light, near the earth's dark`);
    // (gray is the world's one danger sign: it says GRAY at every hour. In the honey hour it had gone brown: the lead, 12-23)
    for (const c of h.gray) assert.ok(Math.hypot(lab(c)[1], lab(c)[2]) < 6.5 && lab(c)[2] < 4, `${name}: gray with a colour, ${c}`);
  }
});

test('the light along the top he walks on is lighter than the earth under it, and the soft light behind him lighter than he is', () => {
  const l = (c: Rgba) => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
  for (const [name, h] of Object.entries(SKY_HOURS)) {
    assert.ok(l(h.edge) - l(h.earth) > 40, name);
    assert.ok(h.earth[3] <= 0.46 && h.edge[3] <= 0.6, `${name}: the paint still shows`);
    assert.ok(lab(h.pool.col)[0] > 74, `${name}: a light behind him, never a smudge`);
  }
});

test('the hour goes with the sky: each of the world of nine hours has one, a stage of another set has none', () => {
  for (const s of Object.values(FAR_BY_STAGE[6])) assert.ok(SKY_HOURS[s], s);
  setSkyHour(stageBackdropStem('6-4'));
  assert.equal(skyHourKey(), 'w6copper');
  setSkyHour(stageBackdropStem('1-1'));
  assert.ok(skyHour() === null && skyHourKey() === '');
  setSkyHour(null);
});

test('a level with gray water, clear water, mud, roots and marked roots starts and runs with no screen in every hour (DIRECT-65: no bot could play 6-5)', () => {
  for (const stem of Object.keys(SKY_HOURS)) for (const [id, lay] of [[V_TOY, vToyLayout], [MUD_TOY, mudToyLayout]] as const) {
    const n = Number(id.split('-')[1]);
    FAR_BY_STAGE[6][n] = stem;
    DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
    try {
      withFixtureConfig(threadFixtureLevel(id), () => {
        const r = new RealPlay(id, 1);
        assert.equal(skyHourKey(), stem, 'it stands in its hour');
        for (let i = 0; i < 5; i++) r.frame({ right: true });
      });
    } finally { delete DIRECT_LEVELS[id]; delete FAR_BY_STAGE[6][n]; }
  }
});

/** the canvas's own rules for the three calls layHour makes, one row of px, alpha only: what is half clear must come out half clear */
test('an hour laid in strips (drawn lean) keeps and cuts each strip alone: soft edges stay soft, and nothing outside the strip is copied', () => {
  const N = 48, H = 24, soft = 0.5;
  type C = { width: number; height: number; a: Float64Array; copied: number; getContext: () => unknown };
  const canvas = (w: number, h: number): C => {
    const c: C = { width: w, height: h, a: new Float64Array(4096), copied: 0, getContext: () => g };
    let clip: [number, number] = [0, 4096]; const m = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
    const g = {
      canvas: c, globalCompositeOperation: 'source-over', fillStyle: '', getTransform: () => m, setTransform() {}, save() {}, restore() { clip = [0, 4096]; }, beginPath() {}, clip() {},
      rect(_x: number, y: number, _w: number, hh: number) { clip = [y, y + hh]; },
      clearRect(_x: number, y: number, _w: number, hh: number) { c.a.fill(0, y, y + hh); },
      fillRect(_x: number, y: number, _w: number, hh: number) { if (g.globalCompositeOperation === 'color') for (let r = y; r < y + hh; r++) c.a[r] = 0.9 + c.a[r] * 0.1; },
      drawImage(s: C, ...q: number[]) {
        const [sy, sh, dy] = q.length > 2 ? [q[1], q[3], q[5]] : [0, s.height, q[1]]; c.copied += sh;
        for (let r = 0; r < c.height; r++) { const inside = r >= dy && r < dy + sh, v = inside ? s.a[r - dy + sy] : 0; if (r < clip[0] || r >= clip[1]) continue; if (g.globalCompositeOperation === 'destination-in') c.a[r] *= v; else if (inside) c.a[r] = v; }
      },
    };
    return c;
  };
  const was = document.createElement, made: C[] = [];
  hourDone();
  (document as { createElement: unknown }).createElement = () => { const c = canvas(1, 1); made.push(c); return c; };
  try {
    setLean(true);
    const c = canvas(N, H); c.a.fill(soft, 0, H);
    for (let r = 0; r < H; r++) layHour(c.getContext() as CanvasRenderingContext2D, [20, 40, 60, 0.6], 0, r, N, 1);
    for (let r = 0; r < H; r++) assert.ok(Math.abs(c.a[r] - soft) < 0.03, `row ${r}: ${c.a[r]} of ${soft}`);
    assert.equal(c.copied, H, 'each strip cut once'); assert.equal(made[0].copied, H, 'and kept once');
  } finally { setLean(false); hourDone(); (document as { createElement: unknown }).createElement = was; }
});
