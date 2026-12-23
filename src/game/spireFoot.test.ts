/**
 * The foot of a turning spire (spire/spireFoot.ts; ENG-SPIREFOOT; "THE FOOT, out of the mist"): the wall never ends in the picture. The real
 * draw (spireArt.ts drawSpire, clipOutsideRock) on a canvas that writes down every call, over 4-9's own spire, at every height the foot can
 * be on screen, both shapes, all the way round:
 *   - the rock goes on down to where the bank of cloud in front of it is solid in every column (read from its own pixels), and the bank, laid
 *     after it, runs from there to the view's foot, the whole view wide with no gap between two copies, wherever he is round the spire: no
 *     line, no corner, no backdrop under it (tools/corners.mjs looks at both corners on the real painting, a full turn);
 *   - no two rows of the bank have a puff at the same place along;
 *   - with the foot off screen, not one call of it is made;
 *   - until the cloud's picture is in, the rock runs on down out of the view.
 * And the wall over it (spireArt.ts drawWall, ENG-SPIREFOOT job 3): one tile of it laid round, copied down the view: every copy on whole px,
 * exactly the tile's height from the next, its rows one to one, from the view's top (or the rock's) to its foot with no px missed or laid
 * twice; a hop or a climb on one spot lays nothing round again, a step round does.
 * And its crown (drawCrown, job 4): behind the crown's ragged foot stands the wall's own stone, so no sky shows through at the join
 * (tools/join.mjs looks for it on the real paintings, a full turn).
 * Plants (reference/qa-reports/ENG-SPIREFOOT/logs): the old cut (the rock stopped at the spec's foot); the bank left out; a copy off by
 * 1 px; no stone behind the crown's foot.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { spire49 } from './direct/level49.ts';

interface Call { what: 'draw' | 'fill'; img?: unknown; /** the picture's own rows drawn (its top, its height) */ sy?: number; sh?: number; x0: number; x1: number; y0: number; y1: number }
/** a canvas that remembers its size; read back, it lets light through down to row CLEAR (the bank's solid row is read from its own pixels) */
const CLEAR = 170;
class Cv {
  width = 0; height = 0;
  /** how many pictures were laid on it, and each since it was last cleared: the picture, and the rows it fills (at its left side) */
  laid = 0;
  log: Array<{ img: unknown; y0: number; y1: number }> = [];
  private ty = 0;
  getContext() {
    const cv = this;
    return { drawImage(img: unknown, ...a: number[]) { cv.laid++; const d = a.length === 8 ? a.slice(4) : a; cv.log.push({ img, y0: cv.ty + d[1], y1: cv.ty + d[1] + d[3] }); },
      clearRect() { cv.log = []; }, setTransform(...m: number[]) { cv.ty = m[5]; }, set globalAlpha(_v: number) {}, fillRect() {}, save() {}, restore() {}, scale() {}, createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), set fillStyle(_v: unknown) {},
      set globalCompositeOperation(_v: string) {}, set imageSmoothingQuality(_v: string) {},
      getImageData(_x: number, y0: number, w: number, h: number) {
        const d = new Uint8ClampedArray(w * h * 4).fill(240);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d[(y * w + x) * 4 + 3] = y + y0 < CLEAR || (cv.height === 384 && y + y0 >= 305) ? 100 : 255;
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
    drawImage: (img: unknown, ...a: number[]) => { const d = a.length === 8 ? a.slice(4) : a.length === 2 ? [...a, (img as Cv).width, (img as Cv).height] : a; calls.push({ what: 'draw', img, sy: a[1], sh: a[3], ...box(d[0], d[1], d[2], d[3]) }); },
  } as unknown as CanvasRenderingContext2D };
}
const isBank = (c: Call) => c.what === 'draw' && c.img instanceof Cv && c.img.height === FOOT_MIST.h * FOOT_MIST.px;
/** the wall's stamps on the view: a copy of its round tile (spireArt.ts drawWall: WALL_H at K device px), or a slice of the baked band (where
 *  the rock's own top is in the view) */
const isCopy = (c: Call) => c.what === 'draw' && c.img instanceof Cv && c.img.height === WALL_H * K;
const isSlice = (c: Call) => c.what === 'draw' && c.img instanceof Cv && c.img.height === ROCK_BAND.tiles * WALL_H * 2 + ROCK_BAND.over;
const isRock = (c: Call) => isCopy(c) || isSlice(c);

const s = spire49(), K = 2, C = 2 * Math.PI * s.r;
const SHAPES = [[440, 952], [1169, 540]] as const;
const { drawSpire, clipOutsideRock, copyTop, CROWN, ROCK_BAND, WALL_H } = await import('./spire/spireArt.ts');
const { solidY, solidRow, FOOT_MIST } = await import('./spire/spireFoot.ts');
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
  assert.equal(solid, s.foot + FOOT_MIST.top + CLEAR / FOOT_MIST.px, 'solid from the row its own pixels say');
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
    // (the bank: its copies side by side from the view's left to its right, down to the view's foot or its own, the last colour under it)
    const over = calls.slice(last + 1), copies = over.filter(isBank).sort((a, b) => a.x0 - b.x0);
    let x = 0;
    for (const c of copies) {
      assert.ok(c.x0 <= x + 0.01, `${where}: a gap in the cloud at x ${x / K}`);
      assert.ok(c.y0 <= end && Math.abs(c.y0 - copies[0].y0) < 0.01, `${where}: the cloud starts at ${c.y0 / K}, the rock ends at ${end / K}`);
      x = Math.max(x, c.x1);
    }
    assert.ok(x >= vw * K - 0.01, `${where}: the cloud ends at x ${x / K}`);
    const under = over.filter((c) => c.what === 'fill' && c.x0 <= 0 && c.x1 >= vw * K);
    const down = Math.max(copies[0].y1, ...under.filter((c) => c.y0 <= copies[0].y1 + 0.01).map((c) => c.y1));
    assert.ok(down >= vh * K - 0.01, `${where}: the white stops at ${down / K}`);
  }
  assert.ok(seen > 40, `${seen} views held the white`);
});

test('with the foot off the screen the cloud costs nothing: not one call; and the backdrop is never drawn under the solid white', () => {
  for (const [vw, vh] of SHAPES) {
    const calls = draw(2600, s.foot + FOOT_MIST.top - vh, vw, vh);
    assert.deepEqual([calls.filter(isBank).length, calls.filter((c) => c.what === 'fill').length], [0, 0], `${vw}x${vh}`);
    const sh = sheet(), camY = s.foot - vh / 2;
    clipOutsideRock(sh.ctx, s, vw / 2, camY, vw, vh);
    const low = Math.max(...sh.clip.map(([, y, , h]) => y + h)), side = sh.clip.filter(([, , w, h]) => w > 0 && h > 0);
    assert.ok(Math.abs(low - (solidY(s) - camY)) <= 1.01, `${vw}x${vh}: the backdrop is drawn down to ${low}`);
    assert.ok(side.some(([x]) => x === 0) && side.some(([x, , w]) => x + w === vw), `${vw}x${vh}: both sides of the rock`);
  }
});

test('no two rows of the bank have a puff at the same place along; the solid row is the one under the last px that lets anything through', () => {
  const R = FOOT_MIST.rows, apart = (a: number, b: number) => { const d = Math.abs(a - b) % 1; return Math.min(d, 1 - d); };
  for (let i = 0; i < R.length; i++) for (let j = 0; j < i; j++) for (const k of ['at', 'mirror'] as const) assert.ok(apart(R[i][k], R[j][k]) >= 0.1, `rows ${j} and ${i}: ${k} ${R[j][k]} and ${R[i][k]}`);
  const px = new Uint8ClampedArray(4 * 6 * 4).fill(255);
  assert.equal(solidRow(px, 4, 6), 0);
  px[(3 * 4 + 2) * 4 + 3] = 120;
  assert.equal(solidRow(px, 4, 6), 4, 'one thin px in one column is enough');
});

test('the wall is one tile laid round and copied down: whole px, one tile from copy to copy, its rows one to one, nothing missed or laid twice', () => {
  let copies = 0;
  for (const [vw, vh] of SHAPES) for (let n = 0; n < 60; n++) {
    const camY = 60 + n * 41.3, where = `${vw}x${vh}, the view's top at ${camY}`, calls = draw(900 + n * 13.7, camY, vw, vh), cs = calls.filter(isCopy).sort((a, b) => a.y0 - b.y0);
    if (!cs.length) continue;
    const h = WALL_H * K, phase = (c: Call) => (((c.y0 - c.sy!) % h) + h) % h;
    for (const [i, c] of cs.entries()) {
      copies++;
      assert.ok(Number.isInteger(c.y0) && Number.isInteger(c.x0) && c.y1 - c.y0 === c.sh, `${where}: a copy at ${c.y0} of ${c.sh} rows on ${c.y1 - c.y0}`);
      assert.equal(phase(c), phase(cs[0]), `${where}: copy ${i} is off the wall's line by ${phase(c) - phase(cs[0])} px`);
      if (i) assert.equal(c.y0, cs[i - 1].y1, `${where}: copies ${i - 1} and ${i} do not meet`);
    }
    // (from the view's top, or from the slices laid round the rock's own curved top, down to the view's foot or the solid cloud)
    const slices = calls.filter(isSlice);
    if (slices.length) assert.ok(s.top > camY && Math.max(...slices.map((c) => c.y1)) >= cs[0].y0 && cs[0].y0 >= (s.top - camY) * K, `${where}: the rock's top does not meet its copies`);
    else assert.equal(cs[0].y0, 0, `${where}: the wall starts at ${cs[0].y0}`);
    assert.ok(cs[cs.length - 1].y1 >= Math.min(vh, solidY(s) - camY) * K - 1, `${where}: the wall ends at ${cs[cs.length - 1].y1}`);
  }
  assert.ok(copies > 150, `${copies} copies looked at`);
});

test('a hop or a climb on one spot lays nothing round again; a step round does; and the copies move with the view, never a px apart from its line', () => {
  const tile = () => (draw(2000, 1000, 440, 952).find(isCopy)!.img as Cv);
  const t = tile(), was = t.laid;
  for (let i = 0; i < 20; i++) draw(2000, 1000 + i * 7.3, 440, 952);
  assert.equal(t.laid, was, 'the view moved up and down: the tile is as it was');
  draw(2001, 1000, 440, 952);
  assert.ok(t.laid > was + 5, 'a step round: laid again');
  const H = Math.round(WALL_H * 1.7727);
  for (let y = 0; y < 400; y += 0.37) {
    const top = copyTop(s.ringY, 900 + y, 952, 1.7727, H, 0), line = s.ringY + Math.round((900 + y + 476 - s.ringY) / WALL_H) * WALL_H, at = (line - 900 - y) * 1.7727;
    const off = (((top - at) % H) + H) % H;
    assert.ok(top <= 0 && top > -H && Math.min(off, H - off) <= 0.5 + 1e-6, `the copies are ${off} px off the wall's line`);
  }
});

test("behind the crown's ragged foot stands the wall's own stone, laid first, from the wall's top up past where the crown is whole, at every turn; one strip shades both", () => {
  // (the painted crown is whole down to its row 395 of 427 at 2x: 16 px over its foot, 5 over the wall's top; measured on w4-49/crown-band.webp)
  const RAGGED = 16;
  for (const [vw, vh] of SHAPES) for (let n = 0; n < 24; n++) {
    const camY = s.top - 260, calls = draw(300 + (n / 24) * C, camY, vw, vh), at = calls.filter((c) => c.img instanceof Cv && c.img.log.some((q) => q.img instanceof Cv && q.img.height === 427));
    assert.equal(at.length, 1, `the crown is one picture on the view (${at.length})`);
    const cv = at[0].img as Cv, wallTop = (s.top - camY) * K - at[0].y0, stone = cv.log.filter((q) => q.img instanceof Cv && q.img.height === ROCK_BAND.tiles * WALL_H * 2 + ROCK_BAND.over), crown = cv.log.filter((q) => q.img instanceof Cv && q.img.height === 427);
    assert.ok(Number.isInteger(at[0].y0) && stone.length > 5 && crown.length > 5, `turn ${n}: ${stone.length} slices of stone, ${crown.length} of the crown`);
    assert.ok(cv.log.indexOf(stone[stone.length - 1]) < cv.log.indexOf(crown[0]), 'the stone is behind the crown');
    // (each slice's own top and foot, its side lifted by the look down on the spire; the front's, the lowest)
    const low = Math.max(...stone.map((q) => q.y0)), foot = Math.max(...stone.map((q) => q.y1));
    assert.ok(low <= wallTop - (RAGGED - CROWN.foot + 4) * K + 1.5, `turn ${n}: the stone starts ${(wallTop - low) / K} px over the wall's top; the crown is whole from ${RAGGED - CROWN.foot}`);
    assert.ok(foot >= wallTop, `turn ${n}: the stone stops ${(wallTop - foot) / K} px over the wall's top`);
    assert.equal(cv.log.length, stone.length + crown.length + 1, 'and one strip of shade over them');
  }
});
