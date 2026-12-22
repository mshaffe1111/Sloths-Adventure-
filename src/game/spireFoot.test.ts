/**
 * The foot of a turning spire (spire/spireFoot.ts; ENG-SPIREFOOT; "THE FOOT, out of the mist"): the wall never ends in the picture. The real
 * draw (spireArt.ts drawSpire, clipOutsideRock) on a canvas that writes down every call, over 4-9's own spire, at every height the foot can
 * be on screen, both shapes, all the way round:
 *   - the rock goes on down to where the cloud in front of it is solid, and that white, laid after it, runs from there to the view's foot,
 *     the whole view wide: no line, no corner, no backdrop under it;
 *   - a row of cloud covers the whole width wherever he is round the spire (no gap between two copies);
 *   - with the foot off screen, not one call of it is made;
 *   - until the cloud's picture is in, the rock runs on down out of the view.
 * Plants (reference/qa-reports/ENG-SPIREFOOT/logs): the rock stopped at the spec's foot; the white left out.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { spire49 } from './direct/level49.ts';

interface Call { what: 'draw' | 'fill'; img?: unknown; x0: number; x1: number; y0: number; y1: number }
/** a canvas that remembers its size; the cloud's picture read back as it is painted (clear at its top, solid rows 215..304, then its fade) */
class Cv {
  width = 0; height = 0;
  getContext() {
    const cv = this;
    return { drawImage() {}, fillRect() {}, set fillStyle(_v: string) {}, set globalCompositeOperation(_v: string) {}, set imageSmoothingQuality(_v: string) {},
      getImageData() {
        const d = new Uint8ClampedArray(cv.width * cv.height * 4).fill(240);
        for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) d[(y * cv.width + x) * 4 + 3] = y < 215 ? 100 : y < 305 ? 255 : 20;
        return { data: d };
      } };
  }
}
const imgs: Array<{ src: string; naturalWidth: number; naturalHeight: number; onload?: () => void }> = [];
const SIZE: Array<[string, number, number]> = [['mist-band', 1321, 384], ['spire-wall', 718, 720], ['crown-band', 1424, 427], ['her-ledge', 900, 390], ['lip-mid', 480, 92], ['lip-cap', 48, 92]];
(globalThis as { Image?: unknown }).Image = class {
  src = ''; onload?: () => void;
  constructor() { imgs.push(this as never); }
  get naturalWidth() { return SIZE.find(([n]) => this.src.includes(n))?.[1] ?? 100; }
  get naturalHeight() { return SIZE.find(([n]) => this.src.includes(n))?.[2] ?? 100; }
};
(globalThis as unknown as { document: { createElement: unknown } }).document.createElement = () => new Cv();
const load = (name: string) => imgs.filter((i) => i.src.includes(name)).forEach((i) => i.onload?.());

/** a context that writes every draw and fill down where it lands (device px, by the transform in force) */
function sheet() {
  let m = [1, 0, 0, 1, 0, 0];
  const calls: Call[] = [], clip: Array<[number, number, number, number]> = [];
  const box = (x: number, y: number, w: number, h: number) => {
    const xs = [x, x + w], ys = [x, x + w].flatMap((q) => [m[1] * q + m[3] * y + m[5], m[1] * q + m[3] * (y + h) + m[5]]);
    return { x0: Math.min(...xs) * m[0] + m[4], x1: Math.max(...xs) * m[0] + m[4], y0: Math.min(...ys), y1: Math.max(...ys) };
  };
  return { calls, clip, ctx: {
    save() {}, restore() {}, beginPath() {}, clip() {}, rect: (x: number, y: number, w: number, h: number) => { clip.push([x, y, w, h]); },
    setTransform: (...a: number[]) => { m = a; }, globalAlpha: 1, imageSmoothingQuality: 'low', fillStyle: '',
    fillRect: (x: number, y: number, w: number, h: number) => { calls.push({ what: 'fill', ...box(x, y, w, h) }); },
    drawImage: (img: unknown, ...a: number[]) => { const d = a.length === 8 ? a.slice(4) : a; calls.push({ what: 'draw', img, ...box(d[0], d[1], d[2], d[3]) }); },
  } as unknown as CanvasRenderingContext2D };
}
const isMist = (c: Call) => c.what === 'draw' && !!(c.img as { src?: string }).src?.includes('mist-band');
/** the rock's own stamps: the one picture baked wider than tall enough to be the wall's band (spireArt.ts ROCK_BAND) */
const isRock = (c: Call) => c.what === 'draw' && c.img instanceof Cv && c.img.height === 5 * 720 + 32;

const s = spire49(), K = 2, C = 2 * Math.PI * s.r;
const SHAPES = [[440, 952], [1169, 540]] as const;
const { drawSpire, clipOutsideRock } = await import('./spire/spireArt.ts');
const { solidY, FOOT_MIST } = await import('./spire/spireFoot.ts');
const draw = (centre: number, camY: number, vw: number, vh: number, t = 0) => {
  const sh = sheet();
  drawSpire(sh.ctx, s, { centre, camY, axis: vw / 2, vw, vh, k: K, t }, []);
  return sh.calls;
};

test('until the cloud is in, the rock runs on down out of the view: no cut then either', () => {
  draw(500, 0, 440, 952); // (asks for the pictures)
  load('w4-49');
  assert.equal(solidY(s), Infinity);
  const camY = s.foot - 400, calls = draw(500, camY, 440, 952), low = Math.max(...calls.filter(isRock).map((c) => c.y1));
  assert.ok(low >= 952 * K, `the rock's lowest px ${low} of ${952 * K}`);
});

test("wherever the foot is on screen the rock goes on into the cloud and ends only under solid white, laid after it to the view's foot", () => {
  load('mist-band');
  const solid = solidY(s);
  assert.ok(solid > s.foot + 60 && solid < s.foot + 200, `the cloud is solid ${solid - s.foot} px under the foot`);
  let seen = 0;
  for (const [vw, vh] of SHAPES) for (let foot = 0; foot <= vh + 60; foot += 45) for (const at of [0, 0.3, 0.6, 0.9]) {
    const camY = s.foot - foot, centre = 700 + at * C, where = `${vw}x${vh}, the foot ${foot} px down the view, ${at} round`;
    const calls = draw(centre, camY, vw, vh, at * 90);
    const rock = calls.filter(isRock);
    if (!rock.length) { assert.ok(solid - camY <= 0, `${where}: no rock drawn`); continue; }
    // (each column's own lowest px, its sheared side lifted by the look down on the spire: the front's is the lowest)
    const low = Math.max(...rock.map((c) => c.y1)), end = Math.min(solid - camY, vh) * K;
    assert.ok(low >= end - 1, `${where}: the rock ends at ${low / K} and the white is solid only from ${end / K}: a cut line`);
    const last = calls.lastIndexOf(rock[rock.length - 1]);
    if (solid - camY >= vh) continue;
    seen++;
    const white = calls.findIndex((c, i) => i > last && c.what === 'fill' && c.x0 <= 0 && c.x1 >= vw * K && c.y0 <= end + 1 && c.y1 >= vh * K - 1);
    assert.ok(white >= 0, `${where}: no solid white after the rock, from ${end / K} to the view's foot`);
    // (the rows of cloud over it: each the whole view wide, the first over the rock's end)
    const rows = calls.slice(white).filter(isMist), tops = [...new Set(rows.map((c) => c.y0))].sort((a, b) => a - b);
    assert.ok(Math.abs(tops[0] / K - (s.foot + FOOT_MIST.front.top - camY)) < 1 || tops[0] <= 0, `${where}: the first row's top ${tops[0] / K}`);
    for (const y of tops) {
      let x = 0;
      for (const c of rows.filter((q) => q.y0 === y).sort((a, b) => a.x0 - b.x0)) { assert.ok(c.x0 <= x + 0.01, `${where}: a gap in the cloud at x ${x / K}`); x = Math.max(x, c.x1); }
      assert.ok(x >= vw * K - 0.01, `${where}: the cloud ends at x ${x / K}`);
    }
  }
  assert.ok(seen > 40, `${seen} views held the white`);
});

test('with the foot off the screen the cloud costs nothing: not one call; and the backdrop is never drawn under the solid white', () => {
  for (const [vw, vh] of SHAPES) {
    const calls = draw(2600, s.foot + FOOT_MIST.back.top - vh, vw, vh);
    assert.deepEqual([calls.filter(isMist).length, calls.filter((c) => c.what === 'fill').length], [0, 0], `${vw}x${vh}`);
    const sh = sheet(), camY = s.foot - vh / 2;
    clipOutsideRock(sh.ctx, s, vw / 2, camY, vw, vh);
    const low = Math.max(...sh.clip.map(([, y, , h]) => y + h)), side = sh.clip.filter(([, , w, h]) => w > 0 && h > 0);
    assert.ok(Math.abs(low - (solidY(s) - camY)) <= 1.01, `${vw}x${vh}: the backdrop is drawn down to ${low}`);
    assert.ok(side.some(([x]) => x === 0) && side.some(([x, , w]) => x + w === vw), `${vw}x${vh}: both sides of the rock`);
  }
});
