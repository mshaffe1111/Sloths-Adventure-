// npx tsx --test src/game/groundEnd.test.ts
/**
 * The bank end's rock is solid (ENG-24h, R-165.323 2c): groundPaint.ts solidEndAlpha on a made-up piece shaped like the sheets' (a rim
 * along the face fading inward over 50 px, its last 120 rows faded out, a hanging root off its face, a crack in it), and the face line the
 * soil is cut to lying on or inside the rock (groundAtlasData face, tools/art/hfground/endface.py). The real pieces are checked on the page
 * by tools/perf/endcheck.mjs.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { END_SOLID, endFaded, endSolid, solidEndAlpha } from './groundPaint.ts';
import { GROUND_FRAMES } from './groundAtlasData.ts';

const W = 200, H = 300, EDGE = 160;
function piece(): Uint8ClampedArray {
  const a = new Uint8ClampedArray(W * H);
  for (let y = 0; y < H; y++) {
    const footFade = Math.max(0, Math.min(1, (H - 1 - y) / 120));
    for (let x = 0; x <= EDGE; x++) {
      const rim = Math.max(0, Math.min(1, 1 - (EDGE - x - 40) / 50));
      a[y * W + x] = Math.round(255 * rim * footFade);
    }
    // (a root hanging off the face, 4 px wide, 10 px out)
    for (let x = EDGE + 10; x < EDGE + 14; x++) a[y * W + x] = Math.round(255 * footFade);
  }
  // (a crack in the rock, clear, 6 px wide, rows 100-110)
  for (let y = 100; y < 110; y++) for (let x = EDGE - 20; x < EDGE - 14; x++) a[y * W + x] = 0;
  return a;
}

test('2c: the rock is solid from its face in to the rim, down to its last rows; it is only ever raised', () => {
  const a = piece();
  const s = solidEndAlpha(a, W, H);
  const at = (arr: ArrayLike<number>, x: number, y: number) => arr[y * W + x];
  // (the made-up piece is see-through inside its rock today: the plant)
  assert.ok(at(a, EDGE - 60, 150) < 250 && at(a, EDGE - 5, H - 40) < 250, 'the made-up piece is see-through in its rock (the plant)');
  for (let y = 0; y < H - END_SOLID.foot; y++) {
    for (let x = EDGE - Math.min(60, END_SOLID.rim); x <= EDGE; x++) assert.equal(at(s, x, y), 255, `solid at ${x},${y}`);
  }
  // (the crack: solid; the root: the paint's own; outside the rock and its root: clear)
  assert.equal(at(s, EDGE - 17, 105), 255, 'a crack in the rock is made solid');
  assert.equal(at(s, EDGE + 11, 150), at(a, EDGE + 11, 150), 'a hanging root keeps its own alpha');
  assert.equal(at(s, EDGE + 5, 150), 0, 'the gap between the rock and its root stays clear');
  // (it hands over to the soil inward within the feather, and fades at its foot)
  assert.ok(at(s, EDGE - END_SOLID.rim - END_SOLID.feather - 4, 150) === at(a, EDGE - END_SOLID.rim - END_SOLID.feather - 4, 150), 'past the feather: the paint\'s own');
  assert.ok(at(s, EDGE - 5, H - 1) === at(a, EDGE - 5, H - 1), 'its very last row: the paint\'s own');
  for (let i = 0; i < a.length; i++) assert.ok(s[i] >= a[i], `never lowered (${i})`);
});

test('the open air behind a hanging root or between the corner\'s plants is never filled as a crack: no black slab (ENG-STEPFOOT, every world)', () => {
  const a = piece(), set = (x0: number, x1: number, y0: number, y1: number, v: number) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) a[y * W + x] = v; };
  // (a notch in the rock open to the air, with a wide plant out past it: the row's face is then the plant's, and the notch lies inside it)
  set(EDGE - 30, W, 150, 180, 0);
  set(EDGE + 2, EDGE + 20, 158, 172, 255);
  const s = solidEndAlpha(a, W, H);
  for (let y = 160; y < 170; y++) for (let x = EDGE - 28; x < EDGE; x++) assert.equal(s[y * W + x], 0, `air filled at ${x},${y}`);
  assert.equal(s[105 * W + EDGE - 17], 255, 'a crack shut in by rock is still made solid');
  for (let y = 0; y < H - END_SOLID.foot; y++) if (y < 148 || y > 182) assert.equal(s[y * W + EDGE - 40], 255, `the rock is solid beside it (${y})`);
});

test('the clear side toward the soil, shut in under the turf (Worlds 3 and 5), is not filled as one great crack (ENG-STEPFOOT)', () => {
  const a = piece();
  // (paint right across the top and the last rows, to both borders: the clear inner side between no longer meets the air round the piece)
  for (const [y0, y1] of [[0, 30], [H - 4, H]]) for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) a[y * W + x] = 255;
  const s = solidEndAlpha(a, W, H);
  for (let y = 40; y < H - 4; y += 10) for (let x = 0; x < EDGE - END_SOLID.rim - END_SOLID.feather - 4; x++) assert.equal(s[y * W + x], a[y * W + x], `the soil side at ${x},${y}`);
});

test('2c: every world\'s face line (the soil\'s and the river\'s cut) has 25 points (World 1: its old 9), starting at the corner or in', () => {
  for (const [w, g] of Object.entries(GROUND_FRAMES)) {
    for (const e of g.ends ?? [g.end]) {
      assert.equal(e.face.length, w === '1' ? 9 : 25, `w${w}: ${w === '1' ? '9 (World 1 keeps pack.py\'s line, endface.py KEEP)' : '25'} face points`);
      assert.ok(e.face[0] <= e.cx + 1e-9, `w${w}: the face starts at the corner or in`);
      for (const f of e.face) assert.ok(f > 0.2 && f < 1, `w${w}: face share ${f} on the piece`);
    }
  }
});

/** a canvas that records its bakes and can report a 2D context loss (canvasLost.ts asks isContextLost) */
function bakeable(made: unknown[]) {
  let lost = false;
  const cv = {
    width: 0, height: 0,
    getContext: () => ({
      isContextLost: () => lost, drawImage() {}, putImageData() {}, fillRect() {}, createLinearGradient: () => ({ addColorStop() {} }),
      getImageData: () => ({ data: new Uint8ClampedArray(cv.width * cv.height * 4) }),
      set globalCompositeOperation(_v: string) {}, set fillStyle(_v: unknown) {},
    }),
    addEventListener() {},
    lose() { lost = true; },
  };
  made.push(cv);
  return cv;
}

test('2c: the solid bank end and its step copies are baked again when the phone takes their canvas back (LESSONS D6)', () => {
  const g = globalThis as { document?: unknown };
  const doc = g.document;
  const made: Array<ReturnType<typeof bakeable>> = [];
  g.document = { createElement: () => bakeable(made) };
  try {
    const img = {} as HTMLImageElement;
    const e = { ...GROUND_FRAMES[2].end, x: 1, y: 7 };
    const a = endSolid(img, e, 2);
    assert.ok(a, 'baked');
    assert.equal(endSolid(img, e, 2), a, 'kept while it holds its picture');
    const s1 = endFaded(img, e, 2, 120);
    assert.ok(s1, 'a step copy cut from it');
    assert.equal(endFaded(img, e, 2, 120), s1, 'the step copy kept');
    (made[0] as ReturnType<typeof bakeable>).lose();
    const b = endSolid(img, e, 2);
    assert.ok(b && b !== a, 'a new solid copy after the loss');
    const s2 = endFaded(img, e, 2, 120);
    assert.ok(s2 && s2 !== s1, 'the step is cut again from the new solid copy');
    (made[made.length - 1] as ReturnType<typeof bakeable>).lose();
    const s3 = endFaded(img, e, 2, 120);
    assert.ok(s3 && s3 !== s2, 'a lost step copy is cut again');
  } finally {
    g.document = doc;
  }
});
