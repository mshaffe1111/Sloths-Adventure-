/**
 * World 1's ground seams (RF2, the lead 2026-11-12): the soil fills are sampled clear of the dark their lossy sheet bled into their edges,
 * on the exact brick lattice (ENG-SOILSEAM), the lip's band takes the soil's darkening, and a floor's lip runs on under a short raised
 * bank between two floors.
 *   npx tsx --test src/game/groundSeams.test.ts
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { APART, mostApart, planted, type Grid } from './headlessStamps.ts';
import { BAND_FEATHER, FILL_INSET, FRINGE_WARM, LIP_MAT, LIP_W, cleanCopyOrigin, despillLip, featherLipBand, fillCopies, isCleanCopy, lipShadeRows } from './groundPaint.ts';
import { FILL_TRIM } from './groundTrimData.ts';
import { GROUND_FRAMES } from './groundAtlasData.ts';
import { LIP_UNDER, faceCut, lipUnder, stepDownTo, stepFootLips } from './protoArt.ts';
import { paintedBank } from './w1Pits.ts';
import { RealPlay } from './realPlay.ts';
import type { Platform } from './types.ts';

test("every soil fill, in every world, is drawn whole on the exact brick lattice: a fill its sheet bled into is made clean once, each cut edge copied 1:1 from a clean fill's same edge (ENG-SOILSEAM: FILL_INSET on every edge, stretched, jogged every soil row seam ~1.8 units sideways; R-165.146 / R-165.129: the bleed)", () => {
  let n = 0, cut = 0;
  for (const [ws, g] of Object.entries(GROUND_FRAMES)) {
    const w = Number(ws), tr = FILL_TRIM[w];
    assert.ok(tr && tr.length === g.fills.length, `world ${w}: every fill has its measured cuts (python3 tools/art/hfground/filltrim.py)`);
    g.fills.forEach((f, v) => {
      const where = `world ${w} fill ${v}`;
      const [t, r, b, l] = tr[v];
      for (const e of [t, r, b, l]) assert.ok(e === 0 || (e >= FILL_INSET && e <= 6), `${where}: a cut edge loses the bleed's 3-6 px, an uncut one none (${tr[v]})`);
      const plan = fillCopies(w, v);
      if (!(t || r || b || l)) { assert.equal(plan, null, `${where}: clean, drawn from the sheet as it is`); n++; return; }
      assert.ok(plan, `${where}: made clean`);
      // (the fill whole first, 1:1 at its own place)
      assert.deepEqual(plan[0], [f.x, f.y, f.w, f.h, 0, 0, f.w, f.h], `${where}: the fill whole first`);
      // (then each cut edge, exactly its cut band, 1:1 from a fill whose same edge is whole, from that edge)
      const bands: Array<[number, number, number, number, number]> = [];
      if (l) bands.push([3, 0, 0, l, f.h]);
      if (r) bands.push([1, f.w - r, 0, r, f.h]);
      if (t) bands.push([0, 0, 0, f.w, t]);
      if (b) bands.push([2, 0, f.h - b, f.w, b]);
      assert.equal(plan.length, 1 + bands.length, `${where}: one copy a cut edge`);
      bands.forEach(([side, bx, by, bw, bh], i) => {
        const [sx, sy, sw, sh, dx, dy, dw, dh] = plan[1 + i];
        assert.deepEqual([dx, dy, dw, dh], [bx, by, bw, bh], `${where}: edge ${side} copied over exactly its cut band`);
        assert.ok(sw === dw && sh === dh, `${where}: edge ${side} copied 1:1`);
        const j = g.fills.findIndex((o) => sx >= o.x && sy >= o.y && sx + sw <= o.x + o.w && sy + sh <= o.y + o.h);
        assert.ok(j >= 0 && j !== v, `${where}: edge ${side} from inside another fill`);
        const o = g.fills[j];
        assert.ok(sx - o.x === dx && sy - o.y === dy, `${where}: edge ${side} from the same place in fill ${j}`);
        assert.equal(FILL_TRIM[w][j][side], 0, `${where}: edge ${side} from fill ${j}, whose same edge is whole`);
        cut++;
      });
      n++;
    });
  }
  assert.ok(n >= 40 && cut >= 20, `${n} fills checked, ${cut} cut edges made clean`);
});

test("the lip's band takes the soil's darkening only under its moss: none at LIP_MAT, whole where its bottom starts to fade (BAND_FEATHER rows over LIP_BAND, row 80 of 160 in every world's lip), none again just past its bottom, where the soil shows (ENG-SOILSEAM)", () => {
  for (const [ws, g] of Object.entries(GROUND_FRAMES)) {
    const w = Number(ws), y = 1000;
    const rows = lipShadeRows(w, y)!;
    const h = (LIP_W * g.lip.h) / g.lip.w, top = y - g.lip.surf * h, r = h / g.lip.h;
    assert.ok(Math.abs(rows[0] - (top + LIP_MAT * h)) < 1e-9, `world ${w}: from LIP_MAT ${rows}`);
    assert.ok(Math.abs(rows[1] - (top + (0.5 * g.lip.h - BAND_FEATHER) * r)) < 1e-9, `world ${w}: whole where the fade starts ${rows}`);
    assert.ok(Math.abs(rows[2] - (top + (0.5 * g.lip.h + 2) * r)) < 1e-9, `world ${w}: none past the band's bottom ${rows}`);
    assert.ok(rows[0] > top + 0.3 * h && rows[0] < rows[1] && rows[1] < rows[2], `world ${w}: the ramp ${rows} under the moss`);
  }
});

const P = (x: number, x1: number, y: number, extra: Partial<Platform> = {}): Platform => ({ id: x, x, y, width: x1 - x, height: 90, type: 'solid', ...extra }) as Platform;

test("a floor's lip runs on under a short raised bank between two floors, and only there (R-165.146: W1C's 1-3 box under the bank)", () => {
  // the 1-3 case: a moss stone 38 above the log floor either side
  assert.deepEqual(stepFootLips([P(7991, 8308, 580), P(8308, 8473, 542), P(8473, 9118, 580)]), [{ x0: 8308, x1: 8473, y: 580 }]);
  // a run of two raised pieces at different heights, still under SHORT_STEP: one lip under the whole run
  assert.deepEqual(stepFootLips([P(0, 500, 580), P(500, 560, 545), P(560, 620, 530), P(620, 900, 580)]), [{ x0: 500, x1: 620, y: 580 }]);
  // a run that ends at a drop (no floor beyond it) keeps its own painted end: no lip
  assert.deepEqual(stepFootLips([P(0, 500, 580), P(500, 660, 542), P(800, 900, 580)]), []);
  // a tall step (SHORT_STEP or more) has its full end face, faded: no lip
  assert.deepEqual(stepFootLips([P(0, 500, 580), P(500, 660, 500), P(660, 900, 580)]), []);
  // floors at different heights either side: no lip (which floor's would it be)
  assert.deepEqual(stepFootLips([P(0, 500, 580), P(500, 660, 542), P(660, 900, 570)]), []);
  // a pit's low steps (soil) and a hollow's hurt floor are not floors
  assert.deepEqual(stepFootLips([P(0, 500, 580, { soil: true }), P(500, 660, 542), P(660, 900, 580, { soil: true })]), []);
  assert.deepEqual(stepFootLips([P(0, 500, 580), P(500, 660, 542, { soil: true }), P(660, 900, 580)]), []);
});

test("on 1-3's designed roll, every short raised bank between two floors gets the floor's lip under it", () => {
  const r = new RealPlay('1-3', 1);
  const banks: Platform[] = (r.e.platforms as Platform[]).filter(paintedBank);
  const lips = stepFootLips(banks);
  let raised = 0;
  for (const p of banks) {
    if (p.soil) continue;
    const L = banks.find((q) => !q.soil && Math.abs(q.x + q.width - p.x) < 2 && q.y > p.y + 2 && q.y - p.y < 60);
    const R = banks.find((q) => !q.soil && Math.abs(q.x - (p.x + p.width)) < 2 && L && Math.abs(q.y - L.y) < 2);
    if (!L || !R) continue;
    raised++;
    assert.ok(lips.some((f) => f.x0 <= p.x + 1 && f.x1 >= p.x + p.width - 1 && Math.abs(f.y - L.y) < 2), `the bank at ${Math.round(p.x)} (${Math.round(L.y - p.y)} up) has no floor lip under it`);
  }
  assert.ok(raised >= 10, `${raised} raised banks found on 1-3`);
});

test("a backdrop strip's foot (below its painted bottom, over a chasm) is its bottom edge averaged into soft columns and darkened downward, never its last rows stretched into streaks (R-165.129: 1-1's low log)", async () => {
  const { stripFoot, FOOT_W, FOOT_H, FOOT_DARK } = await import('./scenery.ts');
  const calls: Array<{ src: unknown; a: number[] }> = [];
  const stops: string[] = [];
  const doc = (globalThis as { document: { createElement: unknown } }).document;
  const was = doc.createElement;
  doc.createElement = () => {
    const cv = { width: 0, height: 0, getContext: () => g };
    const g = {
      canvas: cv, imageSmoothingEnabled: false, imageSmoothingQuality: 'low', globalCompositeOperation: 'source-over', fillStyle: '',
      drawImage: (src: unknown, ...a: number[]) => void calls.push({ src: src === cv ? 'self' : 'strip', a }),
      createLinearGradient: () => ({ addColorStop: (_o: number, c: string) => void stops.push(c) }),
      fillRect: () => {},
    };
    return cv;
  };
  try {
    const strip = {} as CanvasImageSource;
    const foot = stripFoot(strip, 0, 970, 2000, 30);
    assert.ok(foot && foot.width === FOOT_W && foot.height === FOOT_H, 'a foot of FOOT_W x FOOT_H');
    const fromStrip = calls.filter((c) => c.src === 'strip');
    assert.equal(fromStrip.length, 1, 'the strip is read once');
    // (its bottom rows, averaged down to FOOT_W columns and one row: no line of it is stretched down the screen)
    assert.deepEqual(fromStrip[0].a, [0, 970, 2000, 30, 0, 0, FOOT_W, 1]);
    assert.ok(FOOT_W <= 64, `${FOOT_W} columns: few enough that no painted mark survives as a streak`);
    assert.ok(stops.some((c) => c.includes(`${FOOT_DARK})`)) && FOOT_DARK >= 0.3, 'darker with depth by the bottom');
  } finally {
    doc.createElement = was;
  }
});

// (pictures that load at once, and canvases whose 2D context records each picture drawn into it; `restore` puts the real ones back)
type Rec = { into: string; src: unknown; a: number[] };
// (every ground sheet the stubs made: groundPaint keeps the first it loaded for the rest of the file)
const sheets: object[] = [];
function stubArt() {
  const G = globalThis as unknown as Record<string, unknown>;
  const doc = G.document as { createElement: unknown };
  const wasImage = G.Image, wasCreate = doc.createElement;
  G.Image = class {
    onload: (() => void) | null = null;
    width = 2048;
    height = 2944;
    naturalWidth = 2048;
    naturalHeight = 2944;
    complete = true;
    set src(u: string) { if (u.includes('/ground/')) sheets.push(this); setTimeout(() => this.onload?.(), 0); }
    decode() { return Promise.resolve(); }
  };
  const recs: Rec[] = [];
  const ctx2d = (name: string, cv: object) => {
    let m = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
    const stack: Array<typeof m & { mode: unknown }> = [];
    const g: Record<string, unknown> = {
      canvas: cv, globalAlpha: 1, globalCompositeOperation: 'source-over', fillStyle: '', strokeStyle: '', imageSmoothingEnabled: true, imageSmoothingQuality: 'high', lineWidth: 1,
      drawImage: (src: unknown, ...a: number[]) => void recs.push({ into: name, src, a }),
      getTransform: () => ({ ...m }),
      setTransform: (a: number, b: number, c: number, d: number, e: number, f: number) => void (m = { a, b, c, d, e, f }),
      translate: (x: number, y: number) => void (m = { ...m, e: m.e + m.a * x, f: m.f + m.d * y }),
      scale: (x: number, y: number) => void (m = { ...m, a: m.a * x, d: m.d * y }),
      // (the painting mode goes back too, as a real canvas does it: left at 'source-atop' the ink map took the next bank for no paint)
      save: () => void stack.push({ ...m, mode: g.globalCompositeOperation }),
      restore: () => { const was = stack.pop(); if (was) { const { mode, ...t } = was; m = t; g.globalCompositeOperation = mode; } },
      createLinearGradient: () => ({ addColorStop: () => {} }),
      createRadialGradient: () => ({ addColorStop: () => {} }),
      createPattern: () => ({}),
      getImageData: () => ({ data: new Uint8ClampedArray(4) }),
      measureText: () => ({ width: 10 }),
    };
    return new Proxy(g, { get: (t, k) => (k in t ? t[k as string] : () => {}), set: (t, k, v) => ((t[k as string] = v), true) });
  };
  let n = 0;
  doc.createElement = () => {
    const cv: Record<string, unknown> = { width: 0, height: 0, style: {} };
    const c = ctx2d(`square${n++}`, cv);
    cv.getContext = () => c;
    return cv;
  };
  const restore = () => {
    G.Image = wasImage;
    doc.createElement = wasCreate;
  };
  return { recs, sheets, ctx2d, restore };
}

test("a dip pocket's soil (gen2 World 1) is painted into the ground's squares with its banks, never live over them: live, laid from the view, it stood as a lighter box between 1-1's earth pillars (R-165.129)", async () => {
  const { recs, sheets, ctx2d, restore } = stubArt();
  try {
    const { drawProtoScene, protoArtReady, setKitWorld } = await import('./protoArt.ts');
    const { warmGround } = await import('./groundPaint.ts');
    setKitWorld(1);
    warmGround(1);
    protoArtReady();
    for (let i = 0; i < 20 && !(protoArtReady() && warmGround(1)); i++) await new Promise((r) => setTimeout(r, 5));
    assert.ok(protoArtReady() && warmGround(1), 'the stubbed sheets loaded');
    // (1-1's case: an 82-wide pocket 68 down between two earth pillars, the floor below)
    const plats = [
      P(9819, 10210, 1390, { height: 445 }),
      P(10210, 10540, 1145, { height: 690 }),
      P(10540, 10622, 1213, { height: 120, ownLook: true } as Partial<Platform>),
      P(10622, 10971, 1145, { height: 690 }),
    ];
    const main = ctx2d('main', { width: 800, height: 450 }) as unknown as CanvasRenderingContext2D;
    main.setTransform(2, 0, 0, 2, -10240 * 2, -1280 * 2);
    const view = { x0: 10240, x1: 10495, y0: 1280, y1: 1535 };
    const st = { brokeAt: new Map(), movedAt: new Map() };
    for (let i = 0; i < 4; i++) drawProtoScene(main, plats, [], [], 0, view, st);
    const fill = GROUND_FRAMES[1].fills;
    // (a soil tile: from a fill on the sheet, or from a fill made clean once, ENG-SOILSEAM)
    const soil = (r: Rec) => (sheets.includes(r.src as object) && r.a.length === 8 && fill.some((f) => r.a[0] >= f.x && r.a[0] < f.x + f.w && r.a[1] >= f.y && r.a[1] < f.y + f.h)) || (r.a.length === 8 && isCleanCopy(r.src) && fill.some((f) => { const o = cleanCopyOrigin(r.src)!; return o.x === f.x && o.y === f.y; }));
    assert.ok(recs.some((r) => r.into !== 'main' && soil(r)), 'the ground squares were painted with soil');
    const live = recs.filter((r) => r.into === 'main' && soil(r));
    assert.equal(live.length, 0, `${live.length} soil tiles drawn live over the ground's squares (the pocket's: laid from the view, a lighter box)`);
  } finally {
    restore();
  }
});

// THE FIRST FRAME HAS ITS GROUND (the lead, 12-30, 9-6 on a slow phone: grass, petals and mud in the air over the lava, and the ground came in square by square under them as he played)
test("the ground's own picture comes last: the very next frame has every square of the view with its soil, not one more a frame; upright (lean) too", async () => {
  const { recs, sheets, ctx2d, restore } = stubArt();
  const { setLean } = await import('./lean.ts');
  try {
    const { drawProtoScene, protoArtReady, releaseGroundChunks, setKitWorld } = await import('./protoArt.ts');
    const { groundSheetIn, warmGround } = await import('./groundPaint.ts');
    const { releaseSheets } = await import('./atlasLoader.ts'); const { groundUrl } = await import('./groundPaint.ts');
    for (const lean of [false, true]) {
      setKitWorld(1); setLean(lean); releaseGroundChunks(); releaseSheets([groundUrl(1)]); assert.equal(groundSheetIn(1), false, 'its ground is not in');
      for (let i = 0; i < 20 && !protoArtReady(); i++) await new Promise((r) => setTimeout(r, 5));
      const plats = [P(10000, 10700, 1400, { height: 600 }), P(10700, 11400, 1450, { height: 600 })];
      const main = ctx2d('main', { width: 1100, height: 540 }) as unknown as CanvasRenderingContext2D;
      main.setTransform(2, 0, 0, 2, -10240 * 2, -1280 * 2);
      const view = { x0: 10240, x1: 11263, y0: 1280, y1: 1791 }, st = { brokeAt: new Map(), movedAt: new Map() }, fill = GROUND_FRAMES[1].fills;
      const soil = (r: Rec) => (sheets.includes(r.src as object) && r.a.length === 8 && fill.some((f) => r.a[0] >= f.x && r.a[0] < f.x + f.w && r.a[1] >= f.y && r.a[1] < f.y + f.h)) || (r.a.length === 8 && isCleanCopy(r.src));
      // (the first frames, under the card: nothing of the ground can be drawn)
      drawProtoScene(main, plats, [], [], 0, view, st);
      warmGround(1); for (let i = 0; i < 40 && !groundSheetIn(1); i++) await new Promise((r) => setTimeout(r, 5));
      assert.ok(groundSheetIn(1), 'and now it is');
      recs.length = 0; drawProtoScene(main, plats, [], [], 0, view, st);
      const into = new Set(recs.filter((r) => r.into !== 'main' && soil(r)).map((r) => r.into));
      assert.ok(into.size >= 8, `${lean ? 'lean' : 'as ever'}: ${into.size} of 8 squares have their soil in the first frame after it`);
    }
  } finally { setLean(false); restore(); }
});

// (REL-52's read of the cure above, 12-30: World 9's open rock waits for a second picture, its sides' columns, and what was painted between the two was taken for ground)
test("World 9's open rock waits for two pictures: whichever comes last, and when the second will not come at all, no square painted before that counts, and the next frame has the soil of all of them", async () => {
  const { recs, ctx2d, restore } = stubArt(); const { setLean } = await import('./lean.ts'), { setOpenRock, setRockSides } = await import('./openRock.ts');
  const G = globalThis as unknown as Record<string, unknown>, Stub = G.Image as new () => { onload: (() => void) | null; onerror?: (() => void) | null }, held = new Map<string, { onload: (() => void) | null; onerror?: (() => void) | null }>(), wasTimer = globalThis.setTimeout;
  // (the two pictures come when they are told to; every other one at once)
  G.Image = class extends Stub { set src(u: string) { const n = u.split('/').pop()!; if (u.includes('/ground/w9')) held.set(n, this); else wasTimer(() => this.onload?.(), 0); } };
  // (a picture that failed is asked for again after 4 s: here at once)
  globalThis.setTimeout = ((fn: () => void, ms = 0, ...r: unknown[]) => wasTimer(fn, ms > 1000 ? 0 : ms, ...(r as []))) as typeof setTimeout;
  const soon = () => new Promise((r) => wasTimer(r, 12));
  try {
    const { drawProtoScene, protoArtReady, releaseGroundChunks, setKitWorld } = await import('./protoArt.ts'), { groundSheetIn, groundUrl, warmGround } = await import('./groundPaint.ts'), { releaseSheets } = await import('./atlasLoader.ts');
    const side = new URL('../assets/ground/w9side.webp', import.meta.url).href, fill = GROUND_FRAMES[9].fills;
    setKitWorld(9); setOpenRock(true); setRockSides(true); setLean(true); for (let i = 0; i < 20 && !protoArtReady(); i++) await soon();
    const plats = [P(10000, 10700, 1400, { height: 600 }), P(10700, 11400, 1450, { height: 600 })], main = ctx2d('main', { width: 1100, height: 540 }) as unknown as CanvasRenderingContext2D; main.setTransform(2, 0, 0, 2, -10240 * 2, -1280 * 2);
    const view = { x0: 10240, x1: 11263, y0: 1280, y1: 1791 }, st = { brokeAt: new Map(), movedAt: new Map() }; let ground: unknown = null;
    const frame = () => { recs.length = 0; drawProtoScene(main, plats, [], [], 0, view, st); return new Set(recs.filter((r) => r.into !== 'main' && r.a.length === 8 && ((r.src === ground && fill.some((f) => r.a[0] >= f.x && r.a[0] < f.x + f.w && r.a[1] >= f.y && r.a[1] < f.y + f.h)) || isCleanCopy(r.src))).map((r) => r.into)).size; };
    const comes = async (n: string) => { if (n === 'w9.webp') ground = held.get(n); held.get(n)!.onload!(); await soon(); }, fails = async (n: string) => { held.get(n)!.onerror!(); await soon(); };
    for (const [name, first, last] of [
      ['the ground, then its sides', () => comes('w9.webp'), () => comes('w9side.webp')],
      ['its sides, then the ground', () => comes('w9side.webp'), () => comes('w9.webp')],
      ['the ground, and its sides fail twice', async () => { await comes('w9.webp'); await fails('w9side.webp'); assert.equal(groundSheetIn(9), false, 'once is not given up'); warmGround(9); }, () => fails('w9side.webp')],
      ['its sides are given up, then the ground', async () => {}, () => comes('w9.webp')],
    ] as Array<[string, () => Promise<void>, () => Promise<void>]>) {
      releaseGroundChunks(); releaseSheets([groundUrl(9), side]); held.clear(); warmGround(9); await soon();
      assert.equal(groundSheetIn(9), false, name); frame(); await first(); assert.equal(groundSheetIn(9), false, `${name}: half of it`); assert.equal(frame(), 0, `${name}: nothing of it yet`);
      await last(); assert.ok(groundSheetIn(9), `${name}: now it can be drawn`); assert.equal(warmGround(9), groundSheetIn(9), 'one answer'); const n = frame(); assert.ok(n >= 8, `${name}: ${n} of 8 squares have their soil in the first frame after it`);
    }
  } finally { setOpenRock(false); setLean(false); globalThis.setTimeout = wasTimer; restore(); }
});

// FIX-22b (0.9.9's drawcheck, 2-2 sideways at the spur: 8.18 screens a frame > 7.5): a sheet arriving in play (the pads' ripple, the
// first time a pad sank) was in the ground squares' key, so every square was thrown away at once and the whole ground drawn live, soil
// tile by tile and the blob darkening, for the frames it took to paint them again: 5.7 screens a frame became 10.7.
test('a sheet arriving in play never throws the painted ground away: the squares already painted are drawn while they are painted again, a few a frame (FIX-22b)', async () => {
  const { recs, sheets, ctx2d, restore } = stubArt();
  try {
    const { drawProtoScene, protoArtReady, setKitWorld } = await import('./protoArt.ts');
    const { warmGround } = await import('./groundPaint.ts');
    const { sheetEpoch } = await import('./atlasLoader.ts');
    setKitWorld(1);
    warmGround(1);
    protoArtReady();
    for (let i = 0; i < 20 && !(protoArtReady() && warmGround(1)); i++) await new Promise((r) => setTimeout(r, 5));
    assert.ok(protoArtReady() && warmGround(1), 'the stubbed sheets loaded');
    // (a view of 4 x 2 squares over two banks: more squares than a frame paints)
    const plats = [P(10000, 10700, 1400, { height: 600 }), P(10700, 11400, 1450, { height: 600 })];
    const main = ctx2d('main', { width: 1100, height: 540 }) as unknown as CanvasRenderingContext2D;
    main.setTransform(2, 0, 0, 2, -10240 * 2, -1280 * 2);
    const view = { x0: 10240, x1: 11263, y0: 1280, y1: 1791 };
    const st = { brokeAt: new Map(), movedAt: new Map() };
    const fill = GROUND_FRAMES[1].fills;
    // (a soil tile: from a fill on the sheet, or from a fill made clean once, ENG-SOILSEAM)
    const soil = (r: Rec) => (sheets.includes(r.src as object) && r.a.length === 8 && fill.some((f) => r.a[0] >= f.x && r.a[0] < f.x + f.w && r.a[1] >= f.y && r.a[1] < f.y + f.h)) || (r.a.length === 8 && isCleanCopy(r.src) && fill.some((f) => { const o = cleanCopyOrigin(r.src)!; return o.x === f.x && o.y === f.y; }));
    const square = (r: Rec) => r.into === 'main' && typeof r.src === 'object' && r.src !== null && 'getContext' in (r.src as object) && !isCleanCopy(r.src);
    for (let i = 0; i < 6; i++) drawProtoScene(main, plats, [], [], 0, view, st);
    recs.length = 0;
    drawProtoScene(main, plats, [], [], 0, view, st);
    const whole = recs.filter(square).length;
    assert.equal(whole, 8, 'all 8 squares painted and drawn before the sheet arrives');
    // (a sheet nothing in the ground uses arrives)
    sheetEpoch.n++;
    // (the 8 in view are painted again in three frames, 3 a frame; then the ring of squares kept painted just outside the view
    //  (drawGroundChunks: 16 here) follows with the same budget, and once it is whole nothing is painted again)
    const paintedAt: number[] = [];
    for (let f = 0; f < 14; f++) {
      recs.length = 0;
      drawProtoScene(main, plats, [], [], 0, view, st);
      const live = recs.filter((r) => r.into === 'main' && soil(r)).length;
      assert.equal(live, 0, `frame ${f} after the sheet: ${live} soil tiles drawn live (the squares were thrown away)`);
      assert.equal(recs.filter(square).length, 8, `frame ${f} after the sheet: every square still drawn`);
      const painted = recs.filter((r) => r.into !== 'main' && soil(r)).length;
      paintedAt.push(painted);
      if (f < 2) assert.ok(painted > 0, `frame ${f}: squares painted again (with the sheet)`);
    }
    // (8 in view and 16 around them at 3 a frame is 8 frames at the most; the last frames paint nothing)
    assert.ok(paintedAt.slice(9).every((n) => n === 0), `all painted again within nine frames, then left alone: soil draws into squares a frame ${paintedAt.join(' ')}`);
  } finally {
    restore();
  }
});

// ENG-DRAW31 (the draw check on 3-1's listed layout 6, the sky, sideways: 10 gradients a frame > 2 and 8.34 screens > 7.5): a row of
// squares is wider than the 3 a frame may paint, so a row that scrolled into view unpainted put the WHOLE ground on the screen live for
// that frame, every time the view crossed a row. The squares just outside the view are painted ahead of it now.
test('THE RING: the squares just outside the view are painted ahead of it, so a row that scrolls in is drawn from its squares, never live; and a jump of the view past the ring paints all it needs at once', async () => {
  const { recs, sheets, ctx2d, restore } = stubArt();
  try {
    const { drawProtoScene, protoArtReady, setKitWorld } = await import('./protoArt.ts');
    const { warmGround } = await import('./groundPaint.ts');
    setKitWorld(1);
    warmGround(1);
    protoArtReady();
    for (let i = 0; i < 20 && !(protoArtReady() && warmGround(1)); i++) await new Promise((r) => setTimeout(r, 5));
    assert.ok(protoArtReady() && warmGround(1), 'the stubbed sheets loaded');
    // (a view of 4 x 2 squares over two deep banks: a row is 4 squares, one more than a frame paints)
    const plats = [P(10000, 10700, 1400, { height: 3000 }), P(10700, 11400, 1450, { height: 3000 })];
    const main = ctx2d('main', { width: 1100, height: 540 }) as unknown as CanvasRenderingContext2D;
    const st = { brokeAt: new Map(), movedAt: new Map() };
    const fill = GROUND_FRAMES[1].fills;
    // (a soil tile: from a fill on the sheet, or from a fill made clean once, ENG-SOILSEAM)
    const soil = (r: Rec) => (sheets.includes(r.src as object) && r.a.length === 8 && fill.some((f) => r.a[0] >= f.x && r.a[0] < f.x + f.w && r.a[1] >= f.y && r.a[1] < f.y + f.h)) || (r.a.length === 8 && isCleanCopy(r.src) && fill.some((f) => { const o = cleanCopyOrigin(r.src)!; return o.x === f.x && o.y === f.y; }));
    const square = (r: Rec) => r.into === 'main' && typeof r.src === 'object' && r.src !== null && 'getContext' in (r.src as object) && !isCleanCopy(r.src);
    /** one frame with the view's top at `y0` (world): the soil tiles drawn live, the squares drawn, the soil painted into squares */
    const frame = (y0: number) => {
      main.setTransform(2, 0, 0, 2, -10240 * 2, -y0 * 2);
      recs.length = 0;
      drawProtoScene(main, plats, [], [], 0, { x0: 10240, x1: 11263, y0, y1: y0 + 511 }, st);
      return { live: recs.filter((r) => r.into === 'main' && soil(r)).length, squares: recs.filter(square).length, painted: recs.filter((r) => r.into !== 'main' && soil(r)).length };
    };
    // (he stands: the view's 8 squares, then its ring, are painted, and then nothing more)
    const still: number[] = [];
    for (let f = 0; f < 14; f++) still.push(frame(1280).painted);
    assert.ok(still[3] > 0, `the ring is painted after the view's own squares: soil painted into squares a frame ${still.join(' ')}`);
    assert.ok(still.slice(9).every((n) => n === 0), `a whole ring is not painted again: ${still.join(' ')}`);
    // (the view scrolls DOWN a row at a time, a frame apart: every row comes in already painted)
    let rows = 0;
    for (let y0 = 1280 + 256; y0 <= 1280 + 256 * 6; y0 += 256) {
      for (let f = 0; f < 3; f++) {
        const r = frame(y0);
        assert.equal(r.live, 0, `the view's top at ${y0}, frame ${f}: ${r.live} soil tiles drawn live (a row scrolled in unpainted)`);
        assert.equal(r.squares, 8, `the view's top at ${y0}, frame ${f}: ${r.squares} of 8 squares drawn`);
      }
      rows++;
    }
    assert.equal(rows, 6);
    // (a JUMP of the view past its ring, into the next hall or a put-back: all its squares are painted in that frame, once; three a frame, and the whole ground live round them, were
    //  20 to 37 screens of picture a frame for five frames, 7-9: ENG-W6BASKET 12-24)
    const jump = frame(1280 + 256 * 12);
    assert.ok(jump.live === 0 && jump.squares === 8 && jump.painted > 0, `a jump of six rows: ${jump.live} soil tiles live, ${jump.squares} squares drawn`);
    assert.equal(frame(1280 + 256 * 12).live, 0);
  } finally {
    restore();
  }
});

test("a floor's lip runs LIP_UNDER on under a higher bank beside it, so the bank's end face, curving back in above the floor, never shows the backdrop as a box (W1C's 91-up bank, 1-3's 76-up banks)", () => {
  const floor = P(0, 500, 580), hi = P(500, 660, 489), lo = P(660, 900, 640);
  assert.equal(lipUnder(floor, [floor, hi, lo], true), LIP_UNDER);
  assert.ok(LIP_UNDER >= 40, 'past the most a World 1 end face curves back in near the floor (20)');
  assert.equal(lipUnder(floor, [floor, hi, lo], false), 0, 'no bank on its left');
  assert.equal(lipUnder(hi, [floor, hi, lo], true), 0, 'a lower bank is not run under');
  assert.equal(lipUnder(lo, [floor, hi, lo], false), LIP_UNDER, 'the bank on its left is higher');
  assert.equal(lipUnder(floor, [floor, P(500, 530, 489)], true), 30, 'never past a narrow bank');
  assert.equal(lipUnder(P(0, 500, 580, { soil: true }), [P(0, 500, 580, { soil: true }), hi], true), 0, "a pit's low step keeps its own ends");
});

test("a wall's end face stops at the step that stands against it, not at the floor under that step: no grass tab hangs under a painted block in front of the wall, and nothing see-through where the floor's lip run filled the notch (R-165.344, FIX-TAB: 1-6's stairs of stones, 100 tabs in World 1)", () => {
  // the 1-6 L0 Normal seed 1 x5977 spot: wall 22, floor 36 at its foot, step banks 39 and 38 standing on the floor flush against the wall
  const wall = P(5567, 5827, 818, { height: 491 }), floor = P(5827, 6376, 1058, { height: 120 });
  const step = P(5827, 5927, 878, { height: 180 }), step2 = P(5827, 6027, 938, { height: 120 });
  // (the floor's lip still runs on under the wall: the notch between the face's curve and the wall's end is where it showed)
  assert.equal(lipUnder(floor, [wall, floor, step2, step], false), LIP_UNDER);
  // the painted block (stone 38's art, in front of the wall) ends at the floor's top + SINK; the floor's lip band is ~23 units deep (40 here)
  const foot = floor.y + 3, LIP_BAND = 40;
  // every order the stage may list them in (the floor first is 1-6's)
  for (const banks of [[wall, floor, step2, step], [wall, step, step2, floor], [floor, step, wall, step2]]) {
    const at = stepDownTo(wall, banks, 'r');
    // the wall's soil is cut back along its face only down to `cut`; below it, straight down at its end, over the notch
    const cut = faceCut(wall.y, at!);
    let tab = 0;
    for (let y = foot; y < floor.y + LIP_BAND; y++) if (y < cut) tab++;
    assert.equal(tab, 0, `visible lip rows under the block in the notch (the first lower bank, the floor, gave ${floor.y + 24 - foot})`);
    assert.equal(at, step.y, 'the step against the face, the highest lower bank there');
    // (the hole check: from the block's foot down the notch is the wall's soil, so with or without the lip run nothing shows through)
    assert.ok(cut <= foot, `the face stops at ${cut}, above the block's foot ${foot}`);
  }
  // a plain step down to one floor still steps to that floor, either side; no lower bank beside it: none
  assert.equal(stepDownTo(wall, [wall, floor], 'r'), floor.y);
  const left = P(5000, 5567, 1000);
  assert.equal(stepDownTo(wall, [left, wall, P(5467, 5567, 900)], 'l'), 900);
  assert.equal(stepDownTo(wall, [wall, P(5827, 6000, 700)], 'r'), undefined, 'a higher bank is no step down');
  // (a short step, a plinth, under SHORT_STEP: the face stops at its top; a taller one 24 under it)
  assert.equal(faceCut(818, 860), 860);
  assert.equal(faceCut(818, 878), 902);
});

test('the ring is painted at his pace: one square a frame at a run, never a square missing at any speed, and as fast as the budget lets it after a jump (ENG-STEPFOOT: three in one frame, a hitch every 256 units)', async () => {
  const { recs, ctx2d, restore } = stubArt();
  try {
    const { drawProtoScene, groundSquaresInk, protoArtReady, releaseGroundChunks, ringQuota, setKitWorld } = await import('./protoArt.ts');
    const { warmGround } = await import('./groundPaint.ts');
    setKitWorld(1);
    for (let i = 0; i < 20 && !(protoArtReady() && warmGround(1)); i++) await new Promise((r) => setTimeout(r, 5));
    const plats = [P(0, 30000, 1400, { height: 30000 })];
    const main = ctx2d('main', { width: 1100, height: 540 }) as unknown as CanvasRenderingContext2D;
    const st = { brokeAt: new Map(), movedAt: new Map() };
    const run = (dx: number, dy: number, frames: number, jump = 0) => {
      releaseGroundChunks();
      let x = 8000, y = 3000, most = 0, holes = 0;
      const seen = new Set<unknown>();
      const frame = () => {
        main.setTransform(2, 0, 0, 2, -x * 2, -y * 2);
        const had = new Set(groundSquaresInk().map((q) => q.k));
        recs.length = 0;
        drawProtoScene(main, plats, [], [], 0, { x0: x, x1: x + 1023, y0: y, y1: y + 511 }, st);
        for (let cy = Math.floor(y / 256); cy <= Math.floor((y + 511) / 256); cy++) for (let cx = Math.floor(x / 256); cx <= Math.floor((x + 1023) / 256); cx++) if (!had.has(cx + ',' + cy)) holes++;
        let made = 0;
        for (const q of groundSquaresInk()) if (!seen.has(q.cv)) { seen.add(q.cv); made++; }
        return made;
      };
      for (let i = 0; i < 30; i++) frame();
      x += jump;
      for (let i = 0; jump && i < 15; i++) frame();
      holes = 0;
      for (let i = 0; i < frames; i++) { x += dx; y += dy; most = Math.max(most, frame()); }
      return { most, holes };
    };
    // (300 units a second at 30 frames, either way and down a slope; then a roll, a fling and a long fall)
    for (const [dx, dy] of [[10, 0], [-10, 0], [10, 6]]) assert.deepEqual(run(dx, dy, 120), { most: 1, holes: 0 }, `a run of ${dx},${dy} a frame`);
    for (const [dx, dy] of [[20, 0], [32, 12], [0, 40], [25, 40], [0, 60]]) assert.equal(run(dx, dy, 100).holes, 0, `at ${dx},${dy} a frame no square the view reaches is missing`);
    // (put back far away, as a respawn, then a run: the jump is no speed)
    assert.deepEqual(run(10, 0, 60, 6000), { most: 1, holes: 0 }, 'a run after a respawn far off');
    // (a zoom easing while he rolls, in or out, 4-3's and 6-1's: a column that comes in is painted before it shows, as on a held zoom)
    for (const [from, to] of [[1.64, 1.77], [1.77, 1.5], [1.5, 1.85]]) for (const dx of [20, -20]) {
      releaseGroundChunks();
      let x = 8000, holes = 0, most = 0;
      const seen = new Set<unknown>();
      for (let i = 0; i < 100; i++) {
        const k = i < 40 ? from : to + (from - to) * 0.94 ** (i - 40);
        if (i >= 40) x += dx;
        const w = 900 / k, h = 900 / k;
        main.setTransform(k, 0, 0, k, -x * k, -3000 * k);
        const had = new Set(groundSquaresInk().map((q) => q.k));
        recs.length = 0;
        drawProtoScene(main, plats, [], [], 0, { x0: x, x1: x + w, y0: 3000, y1: 3000 + h }, st);
        let made = 0;
        for (const q of groundSquaresInk()) if (!seen.has(q.cv)) { seen.add(q.cv); made++; }
        if (i < 40) continue;
        most = Math.max(most, made);
        for (let cy = Math.floor(3000 / 256); cy <= Math.floor((3000 + h) / 256); cy++) for (let cx = Math.floor(x / 256); cx <= Math.floor((x + w) / 256); cx++) if (!had.has(cx + ',' + cy)) holes++;
      }
      assert.equal(holes, 0, `zoom ${from} to ${to}, ${dx} a frame: squares missing`);
      assert.ok(most <= 2, `zoom ${from} to ${to}, ${dx} a frame: ${most} squares in a frame`);
    }
    // (put somewhere and off again: the ring's squares ahead of him are painted before those behind, however near the view those are)
    for (const dx of [2, -2]) {
      releaseGroundChunks();
      let x = 31 * 256 + (dx > 0 ? 10 : 246), looked = 0;
      for (let i = 0; i < 14; i++) {
        x += dx;
        main.setTransform(2, 0, 0, 2, -x * 2, -3100 * 2);
        recs.length = 0;
        drawProtoScene(main, plats, [], [], 0, { x0: x, x1: x + 1023, y0: 3100, y1: 3500 }, st);
        const has = new Set(groundSquaresInk().map((q) => q.k)), l = Math.floor(x / 256) - 1, r = Math.floor((x + 1023) / 256) + 1, [ahead, behind] = dx > 0 ? [r, l] : [l, r];
        if (![12, 13].some((cy) => has.has(behind + ',' + cy))) continue;
        looked++;
        assert.ok([12, 13].every((cy) => has.has(ahead + ',' + cy)), `off at ${dx} a frame: a square behind him painted before those ahead`);
      }
      assert.ok(looked > 0, 'the ring was painted behind him too');
    }
    // (the quota on its own: one when he stands or there is time, more only as the view closes in, never past the budget)
    assert.equal(ringQuota([200, 200, 200], 0, 3), 1);
    assert.equal(ringQuota([250, 250, 250, 250], 10, 3), 1);
    assert.equal(ringQuota([250, 250, 250, 250, 250, 250], 60, 3), 2);
    assert.equal(ringQuota([20, 20, 20, 20], 60, 3), 3);
  } finally {
    restore();
  }
});

// R-165.243 (the lead's 1-1 x11560 / 1-7 stills, 11-14): a thin dark line straight across World 1's backdrop, one device row, at the
// top of every ground lip. Lips 0 and 1 are packed right under the soil fills (the sheet row above each is opaque soil in every world:
// tools in POLISH-10's REPORT), and drawn to their frame's top edge the filter pulled that row in: a ground square's row went from clear
// to the soil's colour at alpha 95 for its whole width, 30-40 units above the bank. The lip is sampled LIP_INSET rows in from its top and
// bottom (clear rows in every world), drawn where those rows sat, so the art is where it was.
test('every ground lip, in every world, is sampled clear of the soil row packed above it, and drawn where its frame puts it (R-165.243)', async () => {
  const { LIP_INSET, LIP_W, lipSrc, drawLip, warmGround } = await import('./groundPaint.ts');
  assert.ok(LIP_INSET >= 4, `LIP_INSET ${LIP_INSET}: the soil row is pulled in over 2 rows at half size (a 1x phone), 4 at a quarter`);
  let n = 0;
  for (const [w, g] of Object.entries(GROUND_FRAMES)) {
    for (const l of g.lips ?? [g.lip]) {
      const [sx, sy, sw, sh] = lipSrc(l);
      const where = `world ${w} lip at ${l.x},${l.y}`;
      assert.ok(sy >= l.y + LIP_INSET && sy + sh <= l.y + l.h - LIP_INSET, `${where}: sampled from its top or bottom edge rows`);
      // (its full width: the lips share their ends, so the one beside it in the sheet is its own continuation, and a cut would show at
      // every repeat)
      assert.ok(sx === l.x && sw === l.w, `${where}: cut at its sides`);
      // (and only the clear rows: the walking line, surf of the way down, is inside what is drawn)
      assert.ok(sh >= l.h - 2 * LIP_INSET && l.surf * l.h > LIP_INSET, `${where}: cut more than its clear rows`);
      n++;
    }
  }
  assert.ok(n >= 30, `${n} lips checked`);
  // drawLip draws through it, at the same place: the art does not move
  const G = globalThis as unknown as { Image?: unknown };
  const wasImage = G.Image;
  class Img {
    onload: null | (() => void) = null;
    onerror: null | (() => void) = null;
    naturalWidth = 2048;
    naturalHeight = 2944;
    width = 2048;
    height = 2944;
    set src(_v: string) {
      queueMicrotask(() => this.onload?.());
    }
  }
  G.Image = Img;
  try {
    warmGround(1);
    for (let i = 0; i < 20 && !warmGround(1); i++) await new Promise((r) => setTimeout(r, 5));
    assert.ok(warmGround(1), 'the stubbed sheet loaded');
    const calls: number[][] = [];
    // (a lip drawn from its despilled copy, lipTile, is read at the sheet frame the copy holds)
    const ctx = { drawImage: (...a: unknown[]) => { const o = cleanCopyOrigin(a[0]) ?? { x: 0, y: 0 }; const r = a.slice(1) as number[]; calls.push([r[0] + o.x, r[1] + o.y, ...r.slice(2)]); } } as unknown as CanvasRenderingContext2D;
    const y = 1322;
    drawLip(ctx, 1, 0, 3 * LIP_W, y);
    assert.equal(calls.length, 3, 'one draw a repeat');
    const f = GROUND_FRAMES[1].lip;
    const h = (LIP_W * f.h) / f.w;
    const top = y - f.surf * h;
    for (const [sx, sy, sw, sh, , dy, , dh] of calls) {
      const l = (GROUND_FRAMES[1].lips ?? [f]).find((q) => q.x === sx && sy >= q.y && sy < q.y + q.h)!;
      assert.ok(l, `drawn from a lip's frame (${sx},${sy})`);
      assert.ok(sy >= l.y + LIP_INSET && sy + sh <= l.y + l.h - LIP_INSET && sw === l.w, `drawn from ${sx},${sy} ${sw}x${sh}: its edge rows sampled`);
      // (each sheet row lands where it did when the whole frame was drawn from `top`)
      assert.ok(Math.abs(dy - (top + ((sy - l.y) * h) / l.h)) < 1e-9 && Math.abs(dh - (sh * h) / l.h) < 1e-9, `row ${sy} drawn at ${dy}, ${dh} tall: the art moved`);
    }
  } finally {
    G.Image = wasImage;
  }
});

// R-165.650 (ENG-W3LOOK-e's skydraw: 3-1's glowworm sky, upright, 23.8 gradients a frame against 2): the ground's and the bank wall's squares
// were keyed on the screen scale, so an eased zoom threw every square away each frame and the code painter drew the whole ground live.
// Across any scale change, a square that has a tile at any scale is drawn from it (scaled), never by the code painter; the squares are
// painted again at the new scale within the budget once the zoom holds.
test('a zooming camera keeps the painted ground: across a scale change no square with an older tile is drawn by the code painter, and the squares are painted again at the new scale once the zoom holds (R-165.650)', async () => {
  const { recs, sheets, ctx2d, restore } = stubArt();
  try {
    const { drawProtoScene, protoArtReady, setKitWorld, setDepthView } = await import('./protoArt.ts');
    const { warmGround } = await import('./groundPaint.ts');
    setKitWorld(1);
    warmGround(1);
    protoArtReady();
    for (let i = 0; i < 20 && !(protoArtReady() && warmGround(1)); i++) await new Promise((r) => setTimeout(r, 5));
    assert.ok(protoArtReady() && warmGround(1), 'the stubbed sheets loaded');
    const plats = [P(20240, 20940, 1400, { height: 600 }), P(20940, 21640, 1450, { height: 600 })];
    const main = ctx2d('main', { width: 1100, height: 540 }) as unknown as CanvasRenderingContext2D;
    const view = { x0: 20480, x1: 21503, y0: 1280, y1: 1791 };
    const st = { brokeAt: new Map(), movedAt: new Map() };
    const fill = GROUND_FRAMES[1].fills;
    // (a soil tile: from a fill on the sheet, or from a fill made clean once, ENG-SOILSEAM)
    const soil = (r: Rec) => (sheets.includes(r.src as object) && r.a.length === 8 && fill.some((f) => r.a[0] >= f.x && r.a[0] < f.x + f.w && r.a[1] >= f.y && r.a[1] < f.y + f.h)) || (r.a.length === 8 && isCleanCopy(r.src) && fill.some((f) => { const o = cleanCopyOrigin(r.src)!; return o.x === f.x && o.y === f.y; }));
    const square = (r: Rec) => r.into === 'main' && typeof r.src === 'object' && r.src !== null && 'getContext' in (r.src as object) && !isCleanCopy(r.src);
    // (as the engine draws: the view's height in world units, the soil's darkening laid out for it, follows the zoom: engine.ts setDepthView)
    const at = (s: number) => {
      main.setTransform(s, 0, 0, s, -20480 * s, -1280 * s);
      setDepthView(1080 / s);
    };
    at(2);
    for (let i = 0; i < 6; i++) drawProtoScene(main, plats, [], [], 0, view, st);
    recs.length = 0;
    drawProtoScene(main, plats, [], [], 0, view, st);
    assert.equal(recs.filter(square).length, 8, 'all 8 squares painted and drawn at 2x');
    assert.equal(recs.filter((r) => r.into === 'main' && soil(r)).length, 0, 'nothing live at 2x once painted');
    // (the sky's pull: an eased zoom, a new scale every frame for 12 frames, then held for 12)
    for (let f = 0; f < 24; f++) {
      const s = f < 12 ? 2 + 0.3 * Math.sin((Math.PI / 2) * ((f + 1) / 12)) : 2.3;
      at(s);
      recs.length = 0;
      drawProtoScene(main, plats, [], [], 0, view, st);
      const live = recs.filter((r) => r.into === 'main' && soil(r)).length;
      assert.equal(live, 0, `zoom frame ${f} (scale ${s.toFixed(4)}): ${live} soil tiles drawn live by the code painter over squares that have a tile`);
      assert.equal(recs.filter(square).length, 8, `zoom frame ${f}: every square drawn from its tile`);
      // (picture against picture, through the whole zoom, old squares drawn at a scale not their own among them: headlessStamps.ts, ENG-W6LEAF)
      const grid: Grid = { a: s, e: -20480 * s, f: -1280 * s, x0: Math.round(370 * s), y0: Math.round(90 * s), x1: Math.round(560 * s), y1: Math.round(290 * s) }, bank = (x: number, y: number) => (y > (x < 20940 ? 1400 : 1450) ? 1 : 0), now = recs.filter(square), most = mostApart(now, grid, bank);
      assert.ok(most <= APART, `zoom frame ${f} (scale ${s.toFixed(4)}): cut to its paint the ground is up to ${most.toFixed(1)} of 255 from the whole one`);
      if (f % 11 === 5) for (const [name, bad] of Object.entries(planted)) assert.ok(mostApart(bad(now, s), grid, bank, now) > APART, `zoom frame ${f}, ${name}: not seen (${mostApart(bad(now, s), grid, bank, now).toFixed(1)})`);
      if (f === 23) {
        // (held for 12 frames: every square painted again at 2.3, its source rect at 2.3)
        const sq = recs.filter(square);
        for (const r of sq) assert.ok(Math.abs(r.a[2] / r.a[6] - 2.3) < 1e-6, `a square drawn from a tile of scale ${(r.a[2] / r.a[6]).toFixed(4)} after the zoom held`);
      }
    }
    // (zooming out shows 8 new squares, more than a frame paints: the 8 painted ones are still drawn from their tiles, only the new ones live)
    at(1.6);
    recs.length = 0;
    drawProtoScene(main, plats, [], [], 0, { x0: 20480 - 512, x1: 21503 + 512, y0: 1280, y1: 1791 }, st);
    const kept = recs.filter(square).filter((r) => r.a[4] >= 20480 && r.a[4] < 21504).length;
    assert.equal(kept, 8, `the frame the view widened past the budget: ${kept} of the 8 painted squares drawn from their tiles (the rest drawn live)`);
  } finally {
    restore();
  }
});

test("a zooming camera keeps the painted bank wall (2-6's): across a scale change no square with an older tile is drawn by the code painter (R-165.650)", async () => {
  const { recs, sheets, ctx2d, restore } = stubArt();
  try {
    const { drawEarthWall, protoArtReady, setKitWorld } = await import('./protoArt.ts');
    const { warmGround } = await import('./groundPaint.ts');
    setKitWorld(2);
    warmGround(2);
    protoArtReady();
    for (let i = 0; i < 20 && !(protoArtReady() && warmGround(2)); i++) await new Promise((r) => setTimeout(r, 5));
    assert.ok(protoArtReady() && warmGround(2), 'the stubbed sheets loaded');
    const wall = { x0: 30000, x1: 32000, top: 1000, bottom: 3000 };
    const main = ctx2d('main', { width: 1100, height: 540 }) as unknown as CanvasRenderingContext2D;
    const view = { x0: 30240, x1: 31263, y0: 1280, y1: 1791 };
    const fill = GROUND_FRAMES[2].fills;
    // (a soil tile: from a fill on the sheet, or from a fill made clean once, ENG-SOILSEAM)
    const soil = (r: Rec) => (sheets.includes(r.src as object) && r.a.length === 8 && fill.some((f) => r.a[0] >= f.x && r.a[0] < f.x + f.w && r.a[1] >= f.y && r.a[1] < f.y + f.h)) || (r.a.length === 8 && isCleanCopy(r.src) && fill.some((f) => { const o = cleanCopyOrigin(r.src)!; return o.x === f.x && o.y === f.y; }));
    const square = (r: Rec) => r.into === 'main' && typeof r.src === 'object' && r.src !== null && 'getContext' in (r.src as object) && !isCleanCopy(r.src);
    const at = (s: number) => main.setTransform(s, 0, 0, s, -30240 * s, -1280 * s);
    at(2);
    for (let i = 0; i < 6; i++) drawEarthWall(main, wall, view);
    recs.length = 0;
    drawEarthWall(main, wall, view);
    const whole = recs.filter(square).length;
    assert.ok(whole >= 8, `${whole} wall squares drawn at 2x`);
    assert.equal(recs.filter((r) => r.into === 'main' && soil(r)).length, 0, 'nothing live at 2x once painted');
    for (let f = 0; f < 24; f++) {
      const s = f < 12 ? 2 + 0.3 * Math.sin((Math.PI / 2) * ((f + 1) / 12)) : 2.3;
      at(s);
      recs.length = 0;
      drawEarthWall(main, wall, view);
      const live = recs.filter((r) => r.into === 'main' && soil(r)).length;
      assert.equal(live, 0, `zoom frame ${f} (scale ${s.toFixed(4)}): ${live} soil tiles drawn live by the code painter over wall squares that have a tile`);
      assert.equal(recs.filter(square).length, whole, `zoom frame ${f}: every wall square drawn from its tile`);
      if (f === 23) for (const r of recs.filter(square)) assert.ok(Math.abs(r.a[2] - 256 * 2.3) < 1e-6, `a wall square drawn from a tile of scale ${(r.a[2] / 256).toFixed(4)} after the zoom held`);
    }
  } finally {
    restore();
  }
});

test("the lip's keying fringe is found from each column's own alpha edge and recoloured to the band above, alpha kept; a root, a clean edge and a lip with no fringe are left as painted (ENG-SOILSEAM: World 4's warm hairline along the band's bottom)", () => {
  const W = 6, H = 40;
  const band = [66, 96, 103] as const;
  const lipOf = (fringed: number[]) => {
    const px = new Uint8ClampedArray(W * H * 4);
    const set = (x: number, y: number, r: number, g: number, b: number, a: number) => px.set([r, g, b, a], (y * W + x) * 4);
    for (let y = 5; y <= 24; y++) for (let x = 0; x < W; x++) set(x, y, ...band, 255);
    // (fringed columns: World 4's warm last rows and the edge under them; column 4: an edge no warmer; column 5: a brown root on to row 38)
    for (const x of fringed) { set(x, 23, 96, 94, 96, 254); set(x, 24, 96, 94, 96, 250); set(x, 25, 93, 86, 84, 111); set(x, 26, 74, 61, 55, 29); }
    set(4, 24, 60, 90, 99, 252); set(4, 25, 58, 88, 97, 120);
    for (let y = 25; y <= 38; y++) set(5, y, 90, 60, 40, 255);
    return px;
  };
  const warm = (a: Uint8ClampedArray, x: number, y: number) => a[(y * W + x) * 4] - a[(y * W + x) * 4 + 2];
  const px = lipOf([0, 1, 2, 3]), before = Uint8ClampedArray.from(px);
  assert.ok(warm(before, 0, 24) - (band[0] - band[2]) > 30, 'the fringe is warm before');
  const n = despillLip(px, W, H);
  for (const x of [0, 1, 2, 3]) for (const y of [23, 24, 25, 26]) {
    assert.ok(warm(px, x, y) - (band[0] - band[2]) <= FRINGE_WARM, `(${x}, ${y}): the fringe takes the band's colour (warmth ${warm(px, x, y)})`);
    assert.equal(px[(y * W + x) * 4 + 3], before[(y * W + x) * 4 + 3], `(${x}, ${y}): its alpha kept`);
  }
  assert.equal(n, 16, `${n} pixels changed: the fringe's sixteen`);
  for (let i = 0; i < px.length; i += 4) if ((i / 4) % W >= 4) assert.equal(px[i] + px[i + 1] + px[i + 2], before[i] + before[i + 1] + before[i + 2], `pixel ${i / 4}: the clean edge and the root as painted`);
  // (a lip whose edge is warm in one column only has no fringe: nothing changes)
  const one = lipOf([0]), oneBefore = Uint8ClampedArray.from(one);
  assert.equal(despillLip(one, W, H), 0, 'a lip with no fringe along most of it: no pixel changed');
  assert.deepEqual(one, oneBefore);
});

test("the lip band's straight bottom is faded out at each column's own edge, over BAND_FEATHER rows: whole above, nothing past it; a root and the moss keep their alpha (ENG-SOILSEAM: the band's bottom read as a straight line along every bank)", () => {
  const W = 6, H = 80, top = 10, edge = [44, 45, 44, 46, 45];
  const px = new Uint8ClampedArray(W * H * 4);
  const set = (x: number, y: number, a: number) => px.set([66, 96, 103, a], (y * W + x) * 4);
  // (moss tufts above the band, partly see-through; the band; one edge row under it; column 5 a root running on to row 75)
  for (let x = 0; x < W; x++) { set(x, top - 2, 101); set(x, top - 1, 180); }
  for (let x = 0; x < 5; x++) { for (let y = top; y <= edge[x]; y++) set(x, y, 255); set(x, edge[x] + 1, 111); }
  for (let y = top; y <= 75; y++) set(5, y, 255);
  const before = Uint8ClampedArray.from(px);
  const a = (x: number, y: number, d = px) => d[(y * W + x) * 4 + 3];
  const n = featherLipBand(px, W, H);
  assert.ok(n > 0, 'the band faded');
  for (let x = 0; x < 5; x++) {
    const e = edge[x];
    assert.equal(a(x, e - BAND_FEATHER), 255, `column ${x}: whole above the fade`);
    for (let y = e - BAND_FEATHER + 1; y <= e + 1; y++) assert.ok(a(x, y) <= a(x, y - 1), `column ${x}, row ${y}: no step back up`);
    assert.ok(a(x, e) < 40 && a(x, e + 1) < 20, `column ${x}: nothing left at its edge (${a(x, e)}, ${a(x, e + 1)})`);
    assert.ok(a(x, e - BAND_FEATHER / 2) > 80 && a(x, e - BAND_FEATHER / 2) < 200, `column ${x}: half way, half (${a(x, e - BAND_FEATHER / 2)})`);
  }
  for (let y = 0; y < H; y++) assert.equal(a(5, y), a(5, y, before), `the root, row ${y}: its own alpha`);
  for (let x = 0; x < W; x++) for (const y of [top - 2, top - 1, top]) assert.equal(a(x, y), a(x, y, before), `the moss (${x}, ${y}): its own alpha`);
});

test('a view that stands off and comes back paints no square of the ground twice in an hour of its own; anywhere else they are painted for the new view as ever (restView.ts, ENG-LIGHT)', async () => {
  const { ctx2d, restore } = stubArt();
  const { setSkyHour } = await import('./skyHours.ts'), { setRestView } = await import('./restView.ts');
  try {
    const { drawProtoScene, groundSquaresInk, protoArtReady, releaseGroundChunks, setDepthView, setKitWorld } = await import('./protoArt.ts');
    const { warmGround } = await import('./groundPaint.ts');
    setKitWorld(6);
    for (let i = 0; i < 20 && !(protoArtReady() && warmGround(6)); i++) await new Promise((r) => setTimeout(r, 5));
    const plats = [P(0, 30000, 1400, { height: 30000 })], main = ctx2d('main', { width: 780, height: 1688 }) as unknown as CanvasRenderingContext2D, st = { brokeAt: new Map(), movedAt: new Map() };
    const twice = (hour: string | null) => {
      setSkyHour(hour);
      releaseGroundChunks();
      const rest = 780 / 440, made = new Map<string, Set<unknown>>(), scales = new Set<number>();
      for (let i = 0; i < 160; i++) {
        // (the intro's dolly in, at rest to frame 40, 20 out to a view 1.45 times as wide, held, and eased back)
        const u = i < 20 ? 0.25 * 0.8 ** i : i < 40 ? 0 : i < 60 ? (i - 40) / 20 : i < 100 ? 1 : i < 155 ? 0.8 ** (i - 100) : 0, k = rest / (1 + 0.45 * u), w = 780 / k, h = 1688 / k, x = 8000 - w / 2, y = 3000 - h / 2;
        setRestView(rest, k);
        setDepthView(h);
        // (the page's own transform is read back in single precision)
        const f = Math.fround(k);
        main.setTransform(f, 0, 0, f, -x * k, -y * k);
        drawProtoScene(main, plats, [], [], 0, { x0: x, x1: x + w, y0: y, y1: y + h }, st);
        for (const q of groundSquaresInk()) { if (!made.has(q.k)) made.set(q.k, new Set()); made.get(q.k)!.add(q.cv); scales.add(+q.s.toFixed(4)); }
      }
      return { most: Math.max(...[...made.values()].map((q) => q.size)), scales: scales.size };
    };
    assert.deepEqual(twice('w6noon'), { most: 1, scales: 1 });
    assert.ok(twice(null).most > 1, 'a live world paints them for the view it has');
  } finally { setRestView(1, 1); setSkyHour(null); (await import('./protoArt.ts')).setDepthView(900); restore(); }
});

test('drawn lean (lean.ts, ENG-LIGHT) a view that creeps to its new size has its squares painted once, when it is there, one a frame; a level that does not ask paints them as ever', async () => {
  const { ctx2d, restore } = stubArt(), { setLean } = await import('./lean.ts');
  try {
    const { drawProtoScene, groundSquaresInk, protoArtReady, releaseGroundChunks, setDepthView, setKitWorld } = await import('./protoArt.ts');
    const { warmGround } = await import('./groundPaint.ts');
    setKitWorld(7);
    for (let i = 0; i < 20 && !(protoArtReady() && warmGround(7)); i++) await new Promise((r) => setTimeout(r, 5));
    const plats = [P(0, 30000, 1400, { height: 30000 })], main = ctx2d('main', { width: 780, height: 1688 }) as unknown as CanvasRenderingContext2D, st = { brokeAt: new Map(), movedAt: new Map() };
    const play = (lean: boolean) => {
      setLean(lean);
      releaseGroundChunks();
      const rest = 780 / 440, seen = new Set<unknown>(), made = new Map<string, number>();
      let most = 0, last = 0;
      for (let i = 0; i < 400; i++) {
        // (40 frames at rest, then out to 1.4 times as wide, a twentieth of what is left each frame, and there at last by a snap)
        const u = i < 40 ? 0 : i < 200 ? 1 - 0.95 ** (i - 40) : 1, k = rest / (1 + 0.4 * u), w = 780 / k, h = 1688 / k, x = 8000 - w / 2, y = 3000 - h / 2;
        setDepthView(h);
        main.setTransform(k, 0, 0, k, -x * k, -y * k);
        drawProtoScene(main, plats, [], [], 0, { x0: x, x1: x + w, y0: y, y1: y + h }, st);
        let n = 0;
        for (const q of groundSquaresInk()) if (!seen.has(q.cv)) { seen.add(q.cv); made.set(q.k, (made.get(q.k) ?? 0) + 1); n++; }
        if (i > 205) most = Math.max(most, n);
        last = k;
      }
      const late = groundSquaresInk().filter((q) => { const [cx, cy] = q.k.split(',').map(Number), w = 780 / last, h = 1688 / last; return cx * 256 < 8000 + w / 2 && (cx + 1) * 256 > 8000 - w / 2 && cy * 256 < 3000 + h / 2 && (cy + 1) * 256 > 3000 - h / 2 && Math.abs(q.s - last) > 1e-6; }).length;
      return { times: Math.max(...made.values()), most, late };
    };
    const lean = play(true), plain = play(false);
    assert.deepEqual(lean, { times: 2, most: 1, late: 0 }, 'once for the view it had, once for the one it comes to; at the end all of them are for that one');
    assert.ok(plain.times > 2 && plain.late === 0, `as ever: ${JSON.stringify(plain)}`);
  } finally { setLean(false); (await import('./protoArt.ts')).setDepthView(900); restore(); }
});

test('A FLOOR COMES, GOES OR MOVES: the squares it stands in are painted at once, those near it a few a frame with the old ones drawn meanwhile, all others stay the very same; nothing is drawn live (ENG-W6BASKET, 12-24)', async () => {
  const { recs, sheets, ctx2d, restore } = stubArt();
  try {
    const { drawProtoScene, groundSquaresInk, groundTouched, protoArtReady, releaseGroundChunks, setKitWorld } = await import('./protoArt.ts'), { warmGround } = await import('./groundPaint.ts');
    setKitWorld(1); for (let i = 0; i < 20 && !(protoArtReady() && warmGround(1)); i++) await new Promise((r) => setTimeout(r, 5));
    // (eight banks side by side with gaps of 100; the one at 2560 goes, comes back, and moves)
    const all = Array.from({ length: 8 }, (_, i) => P(i * 1280, i * 1280 + 1180, 1400, { height: 3000 })), gone = all.filter((_, i) => i !== 2), moved = all.map((q, i) => (i === 2 ? { ...q, y: 1500 } : q)), main = ctx2d('main', { width: 1100, height: 540 }) as unknown as CanvasRenderingContext2D, st = { brokeAt: new Map(), movedAt: new Map() }, fill = GROUND_FRAMES[1].fills;
    const live = () => recs.filter((r) => r.into === 'main' && r.a.length === 8 && (sheets.includes(r.src as object) || isCleanCopy(r.src)) && fill.some((f) => r.a[0] >= f.x && r.a[0] < f.x + f.w && r.a[1] >= f.y && r.a[1] < f.y + f.h)).length;
    const frame = (plats: Platform[], x0 = 2048) => { main.setTransform(2, 0, 0, 2, -x0 * 2, -1280 * 2); recs.length = 0; drawProtoScene(main, plats, [], [], 0, { x0, x1: x0 + 1023, y0: 1280, y1: 1791 }, st); assert.equal(live(), 0, 'nothing live'); return new Map(groundSquaresInk().map((q) => [q.k, q.cv])); };
    releaseGroundChunks(); for (let i = 0; i < 20; i++) frame(all, 7000); let was = new Map<string, unknown>(); for (let i = 0; i < 20; i++) was = frame(all); const far = [...was.keys()].filter((k) => Number(k.split(',')[0]) * 256 > 6800); assert.ok(far.length > 3, 'some far off are kept too');
    let before = was;
    for (const next of [gone, all, moved]) {
      const one = frame(next), col = (k: string) => Number(k.split(',')[0]) * 256, view = [...before.keys()].filter((k) => col(k) >= 2048 && col(k) < 3072);
      for (const k of view) if (one.has(k) && col(k) >= 2560) assert.notEqual(one.get(k), before.get(k), `${k}: where it stood, at once`);
      let end = one; for (let i = 0; i < 24; i++) end = frame(next);
      for (const k of far) assert.equal(end.get(k), was.get(k), `${k}: far off it is the very same`); before = end;
    }
    // (a new list of the same floors, as a broken ledge leaves behind: nothing is painted)
    const same = frame(moved.slice()); for (const [k, cv] of same) assert.equal(cv, before.get(k));
    // (the rule alone)
    const R = (x: number, w: number, y = 0) => ({ x, y, w, h: 100, is: `${x},${y},${w}` }); assert.equal(groundTouched([R(0, 100)], [R(0, 100)]), null);
    assert.deepEqual(groundTouched([R(0, 1000), R(1100, 200), R(1400, 900), R(5000, 100)], [R(0, 1000), R(1400, 900), R(5000, 100)]), { at: [[1040, 1360]], near: [[-Infinity, 5300]] }, 'the two beside it whole, and on to the next one over the gap');
    assert.deepEqual(groundTouched([R(0, 100), R(2000, 100), R(4000, 100)], [R(0, 100), R(2000, 100, 40), R(4000, 100)])!.near, [[-200, 4300], [-200, 4300]]);
    // (1-6: a floor, five raised steps, the floor again: its lip runs under them all; the last of them sinks, and the lip under the first is gone, 900 px off)
    const { stepFootLips } = await import('./protoArt.ts'), row = (last: number) => [P(0, 1000, 800), ...[0, 1, 2, 3, 4].map((i) => P(1000 + 240 * i, 1240 + 240 * i, i === 4 ? last : 750)), P(2200, 3200, 800)], rects = (q: Platform[]) => q.map((o) => R(o.x, o.width, o.y));
    const lips = { was: stepFootLips(row(750)), now: stepFootLips(row(840)) }; assert.equal(lips.was.length, 1); const hit = groundTouched(rects(row(750)), rects(row(840)), lips)!; assert.ok(hit.near.some(([l, r]) => l <= 1000 && r >= 2200), JSON.stringify(hit.near));
  } finally { restore(); }
});

test('A FLOOR THAT IS ABOUT TO GO (groundGoes; 7-4\'s, that cracks for a second): on a lean level its squares are painted without it one a frame meanwhile, and the frame it goes paints none of them; if it is not what was said, or the level is not lean, all as ever (ENG-LIGHT, 12-25)', async () => {
  const { recs, sheets, ctx2d, restore } = stubArt(), { setLean } = await import('./lean.ts');
  try {
    const { drawProtoScene, groundGoes, groundReady, groundSquaresInk, protoArtReady, releaseGroundChunks, setKitWorld } = await import('./protoArt.ts'), { warmGround } = await import('./groundPaint.ts');
    setKitWorld(1); for (let i = 0; i < 20 && !(protoArtReady() && warmGround(1)); i++) await new Promise((r) => setTimeout(r, 5));
    const all = Array.from({ length: 8 }, (_, i) => ({ ...P(i * 1280, i * 1280 + 1180, 1400, { height: 3000 }), id: 500 + i })), gone = all.filter((_, i) => i !== 2), two = gone.filter((q) => q.id !== 503), main = ctx2d('main', { width: 1100, height: 540 }) as unknown as CanvasRenderingContext2D, st = { brokeAt: new Map(), movedAt: new Map() }, fill = GROUND_FRAMES[1].fills;
    // (how many squares a frame painted soil into)
    const soil = () => new Set(recs.filter((r) => r.into !== 'main' && r.a.length === 8 && (sheets.includes(r.src as object) || isCleanCopy(r.src)) && fill.some((f) => r.a[0] >= f.x && r.a[0] < f.x + f.w && r.a[1] >= f.y && r.a[1] < f.y + f.h)).map((r) => r.into)).size;
    const frame = (plats: Platform[]) => { main.setTransform(2, 0, 0, 2, -2048 * 2, -1280 * 2); recs.length = 0; drawProtoScene(main, plats, [], [], 0, { x0: 2048, x1: 3071, y0: 1280, y1: 2815 }, st); return soil(); };
    const squares = () => new Map(groundSquaresInk().map((q) => [q.k, q.cv]));
    /** the floor goes after `n` frames of it being said; what the frame it goes paints, and whether every square it stood in is another */
    const run = (lean: boolean, said: boolean, next: Platform[]) => {
      setLean(lean); releaseGroundChunks(); for (let i = 0; i < 40; i++) frame(all);
      assert.equal(frame(all), 0, 'the view stands, and is whole'); const was = squares();
      if (said) groundGoes([502]);
      for (let i = 0; i < 20; i++) frame(all);
      for (const [k, cv] of squares()) if (was.has(k)) assert.equal(cv, was.get(k), `${k}: till it goes the ground is drawn as it is`);
      const ready = groundReady(), paints = frame(next), col = (k: string) => Number(k.split(',')[0]) * 256;
      for (const [k, cv] of squares()) if (was.has(k) && col(k) >= 2560 && col(k) < 3072) assert.notEqual(cv, was.get(k), `${k}: another one the frame it goes`);
      assert.equal(groundReady(), 0, 'nothing is kept past it');
      return { ready, paints };
    };
    const old = run(true, false, gone); assert.ok(old.ready === 0 && old.paints >= 5, `not said: ${JSON.stringify(old)}`);
    const now = run(true, true, gone); assert.ok(now.ready >= 10 && now.paints <= 1, `said (one beside it is painted in its turn, as ever): ${JSON.stringify(now)}`);
    const other = run(true, true, two); assert.ok(other.paints >= old.paints, `another floor went with it, so what was painted ahead is wrong and is not used: ${JSON.stringify(other)}`);
    const plain = run(false, true, gone); assert.ok(plain.ready === 0 && plain.paints > 0, `a level that is not lean: ${JSON.stringify(plain)}`);
  } finally { setLean(false); (await import('./protoArt.ts')).groundGoes(null); restore(); }
});

test('UNDER THE BLACK a jump of the view is painted a few squares a frame, the nearest to the opening iris first: what the circle touches is there at once, the rest before four frames are over, the same squares as ever, and nothing live (ENG-W6BASKET, the lead, 12-24)', async () => {
  const { recs, sheets, ctx2d, restore } = stubArt();
  try {
    const { drawProtoScene, groundSquaresInk, protoArtReady, releaseGroundChunks, setGroundSeen, setKitWorld } = await import('./protoArt.ts'), { warmGround } = await import('./groundPaint.ts');
    setKitWorld(1); for (let i = 0; i < 20 && !(protoArtReady() && warmGround(1)); i++) await new Promise((r) => setTimeout(r, 5));
    // (5 x 4 squares, all of them ground)
    const plats = [P(0, 90000, 1000, { height: 9000 })], main = ctx2d('main', { width: 1300, height: 1100 }) as unknown as CanvasRenderingContext2D, st = { brokeAt: new Map(), movedAt: new Map() }, fill = GROUND_FRAMES[1].fills;
    const live = () => recs.filter((r) => r.into === 'main' && r.a.length === 8 && (sheets.includes(r.src as object) || isCleanCopy(r.src)) && fill.some((f) => r.a[0] >= f.x && r.a[0] < f.x + f.w && r.a[1] >= f.y && r.a[1] < f.y + f.h)).length;
    const inView = (x0: number) => { const have = new Set(groundSquaresInk().map((q) => q.k)), out: string[] = []; for (let cy = 8; cy < 12; cy++) for (let cx = x0 / 256; cx < x0 / 256 + 5; cx++) if (have.has(`${cx},${cy}`)) out.push(`${cx},${cy}`); return out; };
    const frame = (x0: number, seen: { x: number; y: number; r: number } | null) => { main.setTransform(1, 0, 0, 1, -x0, -2048); recs.length = 0; setGroundSeen(seen); drawProtoScene(main, plats, [], [], 0, { x0, x1: x0 + 1279, y0: 2048, y1: 3071 }, st); assert.equal(live(), 0, 'nothing live'); return inView(x0); };
    releaseGroundChunks(); assert.equal(frame(2560, null).length, 20, 'all is seen: all at once');
    // (a piece has it all dark: five a frame, and it is whole on the fourth)
    const dark = [0, 1, 2, 3].map(() => frame(12800, { x: 0, y: 0, r: 0 }).length); assert.deepEqual(dark, [5, 10, 15, 20]);
    // (the iris opens round him: in each frame every square it touches is there, whatever the count; all of them once it is gone)
    const far = (k: string, x: number, y: number) => { const [cx, cy] = k.split(',').map((q) => Number(q) * 256); return Math.hypot(Math.max(cx - x, 0, x - cx - 256), Math.max(cy - y, 0, y - cy - 256)); };
    let was = 0; for (const r of [30, 60, 120, 700]) { const at = { x: 25600 + 500, y: 2048 + 600, r }, have = frame(25600, at); for (let cy = 8; cy < 12; cy++) for (let cx = 100; cx < 105; cx++) if (far(`${cx},${cy}`, at.x, at.y) <= r) assert.ok(have.includes(`${cx},${cy}`), `iris ${r}: ${cx},${cy} is seen and not there`); if (r < 200) assert.ok(have.length - was <= 5 && have.length > was, `iris ${r}: ${have.length} after ${was}`); was = have.length; }
    // (it is wide open in the very frame of a jump: far more than five, and all of them there)
    const wide = { x: 51200 + 500, y: 2048 + 600, r: 450 }, have = frame(51200, wide); let seen = 0; for (let cy = 8; cy < 12; cy++) for (let cx = 200; cx < 205; cx++) if (far(`${cx},${cy}`, wide.x, wide.y) <= wide.r) { seen++; assert.ok(have.includes(`${cx},${cy}`), `wide open: ${cx},${cy} is seen and not there`); } assert.ok(seen > 8 && seen < 20, `${seen}`);
    assert.equal(frame(25600, null).length, 20); assert.equal(frame(38400, { x: 0, y: 0, r: 0 }).length, 5); assert.equal(frame(38400, null).length, 20, 'the light comes sooner: all of them are there');
  } finally { (await import('./protoArt.ts')).setGroundSeen(null); restore(); }
});
