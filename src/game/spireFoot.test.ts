/**
 * The foot of a turning spire (spire/spireFoot.ts; ENG-SPIREFOOT; "THE FOOT, out of the mist"): the wall never ends in the picture. The real
 * draw (spireArt.ts drawSpire, clipOutsideRock) on a canvas that writes down every call, over 4-9's own spire, at every height the foot can
 * be on screen, both shapes, all the way round:
 *   - the rock goes on down to where the bank of cloud in front of it is solid in every column (read from its own pixels), and the bank, laid
 *     after it, runs from there to the view's foot, the whole view wide with no gap between two copies, wherever he is round the spire: no
 *     line, no corner, no backdrop under it (tools/corners.mjs looks at both corners on the real painting, a full turn);
 *   - the far bank behind the tower: no row of the backdrop it hides is painted, and none that can show is left out;
 *   - no two rows of the bank have a puff at the same place along;
 *   - with the foot off screen, not one call of it is made;
 *   - until the cloud's picture is in, the rock runs on down out of the view.
 * And the wall over it (spireArt.ts drawWall, ENG-SPIREFOOT 2; the lead, 8:19 PM 12-22): the tower's own skin laid round once, straight onto the
 * view, only the rows in it, no px missed and none laid twice but where one part runs on under the next, every row on the wall's own line
 * (whole px, never half a px from its place); then one strip of the round's shade over all of it. The same way as he turns and as he stands,
 * so nothing shifts by a px when he stops.
 * And its crown (drawCrown, job 4): behind the crown's ragged foot stands the wall's own stone, so no sky shows through at the join
 * (tools/join.mjs looks for it on the real paintings, a full turn).
 * Plants (reference/qa-reports/ENG-SPIREFOOT-2/tools/plants.py): the old cut (the rock stopped at the spec's foot); the bank left out; the wall
 * a px off its line; a part laid without the one under it; a second shade; no stone behind the crown's foot.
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
  /** how many pictures were laid on it, and each since it was last cleared: the picture, its rows drawn, where its left side stands and the
   *  rows it fills there */
  laid = 0;
  log: Array<{ img: unknown; sx: number; x0: number; y0: number; y1: number; sy: number; sh: number }> = [];
  private ty = 0;
  private tx = 0;
  getContext() {
    const cv = this;
    return { drawImage(img: unknown, ...a: number[]) { cv.laid++; const d = a.length === 8 ? a.slice(4) : a; cv.log.push({ img, sx: a[0], x0: cv.tx + d[0], y0: cv.ty + d[1], y1: cv.ty + d[1] + d[3], sy: a[1], sh: a[3] }); },
      clearRect() { cv.log = []; }, setTransform(...m: number[]) { cv.tx = m[4]; cv.ty = m[5]; }, set globalAlpha(_v: number) {}, fillRect() {}, save() {}, restore() {}, scale() {}, createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), set fillStyle(_v: unknown) {},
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
/** a part of the tower's skin (spireArt.ts bakeSkin): as wide as the picture C round, and not the crown (427 px tall) */
const isSkin = (img: unknown): boolean => img instanceof Cv && img.width === Math.round(C * 2) && img.height !== 427;
/** the wall's stamps on the view: slices of its skin; and its shade, one row of px */
const isRock = (c: Call) => c.what === 'draw' && isSkin(c.img);
const isShade = (c: Call) => c.what === 'draw' && c.img instanceof Cv && c.img.height === 1;

const s = spire49(), K = 2, C = 2 * Math.PI * s.r;
const SHAPES = [[440, 952], [1169, 540]] as const;
const { drawSpire, clipOutsideRock, wallLine, COURSE, CROWN, ROCK_BAND, SPIRE_TILT, WALL_H } = await import('./spire/spireArt.ts');
const { solidY, solidRow, drawFarCloud, farCloudShows, FOOT_MIST } = await import('./spire/spireFoot.ts');
const TILT_SIN = Math.sin(SPIRE_TILT), rise = (r: number, a: number) => r * (1 - Math.cos(a)) * TILT_SIN;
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

test('what the far bank hides is not painted, and nothing that can show is left out: every row cut is solid in one copy of the bank as it is drawn', () => {
  let cut = 0, views = 0;
  for (const [vw, vh] of SHAPES) for (const k of [1.7727, 2]) for (let foot = 40; foot <= vh + 80; foot += 13.3) {
    const shows = farCloudShows(foot, vh), sh = sheet(), where = `${vw}x${vh} at ${k}, the strips' foot at ${foot.toFixed(1)}`;
    drawFarCloud(sh.ctx, 1234.5, vw, vh, 77, k, foot);
    // (each copy down the view: its top, the first row of it no px lets anything through, its foot; the fake bank is clear down to its row CLEAR)
    const copies = [...new Map(sh.calls.map((c) => [c.y0, c])).values()].map((c) => ({ solid: c.y0 + ((c.y1 - c.y0) * CLEAR) / c.sh!, foot: c.y1 }));
    const hidden = (y: number) => copies.some((c) => y > c.solid && y < c.foot);
    views++;
    let last = 0;
    for (const [a, b] of shows) { assert.ok(a >= last && b > a && b <= vh, `${where}: ${JSON.stringify(shows)}`); last = b; }
    for (let y = 0.5; y < vh; y++) {
      if (shows.some(([a, b]) => y > a && y < b)) continue;
      cut++;
      assert.ok(hidden(y - 1.5) && hidden(Math.min(vh - 0.5, y + 1.5)), `${where}: row ${y} is not painted and shows`);
    }
    // (and it is worth it: of what is hidden no more is painted than the 3 px kept at each edge of a copy and the edge's own rounding to a whole px)
    const over = Array.from({ length: Math.floor(vh) }, (_, y) => y + 0.5).filter((y) => hidden(y) && shows.some(([a, b]) => y > a && y < b)).length;
    assert.ok(over <= 2 * (3 + 1) * copies.length, `${where}: ${over} hidden rows are painted: ${JSON.stringify(shows)} by ${JSON.stringify(copies)}`);
  }
  assert.ok(views > 200 && cut > 30000, `${views} views, ${cut} rows cut`);
  // (the clip itself: the backdrop's rects are inside the stretches, each stretch covered on both sides of the rock, above its top whole)
  for (const [vw, vh] of SHAPES) for (const camY of [s.top - 300, s.top - 40, 900, 1500]) {
    const shows = [[0, 200], [310.5, 330]] as const, sh = sheet(), r = s.r;
    clipOutsideRock(sh.ctx, s, vw / 2, camY, vw, vh, shows);
    const at = (x: number, y: number) => sh.clip.filter(([X, Y, W, H]) => x > X && x < X + W && y > Y && y < Y + H).length;
    for (let y = 0.25; y < Math.min(vh, 400); y += 3) for (const x of [2, vw / 2 - r - 2, vw / 2, vw / 2 + r + 2, vw - 2]) {
      const want = shows.some(([a, b]) => y > a && y < b) && y < solidY(s) - camY + 1 && (Math.abs(x - vw / 2) > r || y < s.top - camY + 1) ? 1 : 0;
      assert.equal(at(x, y), want, `${vw}x${vh}, camera ${camY}: ${x}, ${y}`);
    }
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

test("the wall is the tower's skin laid round once, straight on the view: only the rows in it, each on the wall's own line, nothing missed or laid twice; then one shade over it all", () => {
  let views = 0, met = 0;
  const lift = s.r * TILT_SIN * K, over = ROCK_BAND.over;
  for (const [vw, vh] of SHAPES) for (let n = 0; n < 60; n++) {
    const camY = 60 + n * 41.3, where = `${vw}x${vh}, the view's top at ${camY}`, calls = draw(900 + n * 13.7, camY, vw, vh), rock = calls.filter(isRock);
    if (!rock.length) { assert.ok(solidY(s) <= camY, `${where}: no wall`); continue; }
    views++;
    const { at } = wallLine(s.ringY, camY, vh, K), L = (vw / 2 - s.r) * K, R = (vw / 2 + s.r) * K, foot = Math.min(vh, solidY(s) - camY) * K, top = Math.max(0, (s.top - camY) * K);
    const cols = new Map<number, Call[]>();
    for (const c of rock) { if (!cols.has(c.x0)) cols.set(c.x0, []); cols.get(c.x0)!.push(c); }
    let x = Math.round(L);
    for (const [x0, cs] of [...cols].sort((a, b) => a[0] - b[0])) {
      assert.equal(x0, x, `${where}: the slices do not meet at x ${x0}`);
      x = cs[0].x1;
      // (down one column: the parts in their own order from the view's top, or the rock's, to its foot; each runs on `over` px under the next)
      const least = (c: Call) => c.y1 - c.sh!; // (a slice's own top at its lower side: a px of the skin is a px here)
      for (const [i, c] of cs.entries()) {
        assert.equal(c.x1, x, `${where}: a column of two widths`);
        if (!i) assert.ok(least(c) <= (top ? top + 0.5 : 0) + 1e-6, `${where}: the wall starts at ${least(c)}, the view (or the rock) at ${top}`);
        else { met++; assert.ok(Math.abs(cs[i - 1].y1 - least(c) - Math.min(over, c.sh!)) < 1e-6, `${where}: parts ${i - 1} and ${i} overlap by ${cs[i - 1].y1 - least(c)} px`); assert.equal(c.sy, 0, `${where}: part ${i} is not laid from its own top`); }
        // (its rows on the wall's line: the parts start on a course, so a row's place in its course is the same in every part)
        //  (toward the edge the curve falls away under a slice's whole-px side: there the next column's own meeting says it)
        const from = [x0, x].map((q) => q - (vw / 2) * K).sort((p, q) => Math.abs(q) - Math.abs(p))[1] / (s.r * K);
        const off = (((least(c) + rise(s.r, Math.asin(from)) * K - c.sy! - at) % (COURSE * K)) + COURSE * K) % (COURSE * K);
        if (Math.abs(from) < 0.9) assert.ok(Math.min(off, COURSE * K - off) <= 0.25, `${where}, x ${x0}: a row is ${Math.min(off, COURSE * K - off)} px off the wall's line`);
      }
      const end = cs[cs.length - 1].y1, tall = cs.reduce((h, c) => h + c.sh!, 0) - cs.slice(1).reduce((h, c) => h + Math.min(over, c.sh!), 0);
      assert.ok(end - lift >= foot - 1e-6 || end >= foot - 1e-6, `${where}: the wall ends at ${end} of ${foot}`);
      assert.ok(tall <= foot - top + lift + 3 * K, `${where}: ${tall} px laid down a column for ${foot - top} in view: rows nobody sees`);
    }
    assert.equal(x, Math.round(R), `${where}: the wall ends at x ${x}`);
    // (one shade, over all of the wall, after the last of it)
    const last = calls.lastIndexOf(rock[rock.length - 1]), shade = calls.filter((c) => isShade(c) && c.x1 - c.x0 === R - L);
    assert.equal(shade.length, 1, `${where}: ${shade.length} shades over the wall`);
    assert.equal(calls.indexOf(shade[0]), last + 1, `${where}: the shade is not laid right after the wall`);
    assert.ok(shade[0].x0 === L && shade[0].y0 <= Math.max(0, top - lift) + 0.5 && shade[0].y1 >= Math.min(foot, vh * K) - 1, `${where}: the shade is over ${shade[0].y0}..${shade[0].y1}`);
  }
  assert.ok(views > 90 && met > 300, `${views} views, ${met} joints between two parts`);
  // (and at a phone's own scales, where a slice at the edge can be under a px wide: no slice stands out past the rock, where no shade is)
  for (const k of [1.7727, 1.8727, 1.91, 2]) for (let n = 0; n < 50; n++) {
    const sh = sheet(), vw = 440;
    drawSpire(sh.ctx, s, { centre: 900 + n * 23.7, camY: 1000, axis: vw / 2, vw, vh: 952, k, t: 0 }, []);
    const rock = sh.calls.filter(isRock), L = Math.round((vw / 2 - s.r) * k), R = Math.round((vw / 2 + s.r) * k);
    assert.ok(rock.length > 10);
    assert.deepEqual([Math.min(...rock.map((c) => c.x0)), Math.max(...rock.map((c) => c.x1))].map((x) => +x.toFixed(6)), [L, R], `k ${k}, turn ${n}: the wall's sides`);
  }
});

test('he stops and nothing shifts: standing still the same rows of the skin are at the same px as turning, from a sheet laid once; and the wall is never half a px from its place', () => {
  /** what row of which part of the skin is at each px down each column (its left side), the last laid on top */
  type Lay = Array<{ img: unknown; sx: number; x0: number; y0: number; y1: number; sy: number; sh: number }>;
  const rows = (lay: Lay, dx: number, dy: number, vh: number): Map<number, string[]> => {
    const cols = new Map<number, Lay>(), out = new Map<number, string[]>();
    for (const c of lay) { const x = c.x0 + dx; if (!cols.has(x)) cols.set(x, []); cols.get(x)!.push(c); }
    for (const [x, cs] of cols) out.set(x, Array.from({ length: Math.floor((vh * K) / 61) }, (_, i) => { const y = i * 61 + 0.5, c = cs.filter((q) => q.y0 + dy <= y && q.y1 + dy > y).at(-1); return c ? `${ids.indexOf(c.img) < 0 ? ids.push(c.img) - 1 : ids.indexOf(c.img)}:${(c.sy + ((y - c.y0 - dy) / (c.y1 - c.y0)) * c.sh).toFixed(3)} from ${c.sx.toFixed(3)}` : '-'; }));
    return out;
  };
  const ids: unknown[] = [];
  // (a stamp's left side, on the view: its box's own corner is the higher of its two sides)
  const slices = (centre: number, camY: number, vw: number, vh: number): Lay => { const got: Lay = [], sh = sheet(), was = sh.ctx.setTransform, d = sh.ctx.drawImage as (...a: unknown[]) => void; let m = [1, 0, 0, 1, 0, 0];
    Object.assign(sh.ctx, { setTransform: (...a: number[]) => { m = a; (was as (...a: number[]) => void)(...a); }, drawImage: (img: unknown, ...a: number[]) => { if (isSkin(img)) got.push({ img, sx: a[0], x0: m[4] + a[4], y0: m[5] + a[5], y1: m[5] + a[5] + a[7], sy: a[1], sh: a[3] }); d(img, ...a); } });
    drawSpire(sh.ctx, s, { centre, camY, axis: vw / 2, vw, vh, k: K, t: 0 }, []); return got; };
  for (const [vw, vh] of SHAPES) for (const at of [2000, 9000.5, 24310.25]) {
    const cams = [1000, 1003.3, 1030, 1077.7, 1150, 1300, 1290, 990.4, 700], turning = cams.map((y) => { draw(at - 7, y, vw, vh); return rows(slices(at, y, vw, vh), 0, 0, vh); });
    draw(at, 1000, vw, vh);
    let sheetPic: Cv | null = null, lays = 0;
    for (const [i, y] of cams.entries()) {
      const was = sheetPic?.laid ?? 0, calls = draw(at, y, vw, vh), copy = calls.filter((c) => c.what === 'draw' && c.img instanceof Cv && c.img.log.length > 5 && c.img.log.every((q) => isSkin(q.img)));
      assert.equal(calls.filter(isRock).length, 0, `${vw}x${vh}, ${at}, ${y}: laid round again on the view`);
      assert.equal(copy.length, 1, `${copy.length} copies of the sheet`);
      const c = copy[0];
      sheetPic = c.img as Cv;
      if (sheetPic.laid !== was) lays++;
      assert.ok([c.x0, c.y0, c.sy!].every(Number.isInteger) && c.y1 - c.y0 === c.sh, `the sheet is copied from ${c.sy} (${c.sh} rows) to ${c.y0}..${c.y1}`);
      assert.deepEqual([...rows(sheetPic.log, c.x0, c.y0 - c.sy!, vh)], [...turning[i]], `${vw}x${vh}, ${at}, the view at ${y}: not the same rows at the same px`);
    }
    assert.ok(lays >= 2 && lays <= 5, `the sheet was laid ${lays} times over ${cams.length} heights`);
    // (a few steps on he stands again, the view as high as it was: the sheet is of the new place, not the last)
    const y = cams[cams.length - 1], there = rows(slices(at + 60, y, vw, vh), 0, 0, vh), c = draw(at + 60, y, vw, vh).find((q) => q.img === sheetPic)!;
    assert.deepEqual([...rows(sheetPic!.log, c.x0, c.y0 - c.sy!, vh)], [...there], `${vw}x${vh}, ${at + 60}: the sheet of the last place he stood`);
  }
  for (const k of [1.7727, 1.8727, 2]) for (let y = 0; y < 1500; y += 0.37) {
    const { line, at, per } = wallLine(s.ringY, 300 + y, 952, k), rows = WALL_H * per;
    assert.ok(Number.isInteger(at) && Math.abs(rows - Math.round(rows)) < 1e-9 && (line - s.ringY) % WALL_H === 0, `the line ${line} at ${at}, ${rows} px a tile`);
    assert.ok(Math.abs(at - (line - 300 - y) * k) <= 0.5 + 1e-6, `the wall is ${at - (line - 300 - y) * k} px off its place`);
  }
});

test("behind the crown's ragged foot stands the wall's own stone, laid first, from the wall's top up past where the crown is whole, at every turn; one strip shades both", () => {
  // (the painted crown is whole down to its row 395 of 427 at 2x: 16 px over its foot, 5 over the wall's top; measured on w4-49/crown-band.webp)
  const RAGGED = 16;
  for (const [vw, vh] of SHAPES) for (let n = 0; n < 24; n++) {
    const camY = s.top - 260, calls = draw(300 + (n / 24) * C, camY, vw, vh), at = calls.filter((c) => c.img instanceof Cv && c.img.log.some((q) => q.img instanceof Cv && q.img.height === 427));
    assert.equal(at.length, 1, `the crown is one picture on the view (${at.length})`);
    const cv = at[0].img as Cv, wallTop = (s.top - camY) * K - at[0].y0, stone = cv.log.filter((q) => isSkin(q.img)), crown = cv.log.filter((q) => q.img instanceof Cv && q.img.height === 427);
    assert.ok(Number.isInteger(at[0].y0) && stone.length > 5 && crown.length > 5, `turn ${n}: ${stone.length} slices of stone, ${crown.length} of the crown`);
    assert.ok(cv.log.indexOf(stone[stone.length - 1]) < cv.log.indexOf(crown[0]), 'the stone is behind the crown');
    // (each slice's own top and foot, its side lifted by the look down on the spire; the front's, the lowest)
    const low = Math.max(...stone.map((q) => q.y0)), foot = Math.max(...stone.map((q) => q.y1));
    assert.ok(low <= wallTop - (RAGGED - CROWN.foot + 4) * K + 1.5, `turn ${n}: the stone starts ${(wallTop - low) / K} px over the wall's top; the crown is whole from ${RAGGED - CROWN.foot}`);
    assert.ok(foot >= wallTop, `turn ${n}: the stone stops ${(wallTop - foot) / K} px over the wall's top`);
    assert.equal(cv.log.length, stone.length + crown.length + 1, 'and one strip of shade over them');
  }
});
