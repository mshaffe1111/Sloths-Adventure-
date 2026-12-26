/**
 * A narrow bank keeps its own grass, and a gap's shade has no level lines (5-1 at x 5220, 12-22): each end piece is some 170 long, so on a
 * bank narrower than that the far part of one end's turf hung in the air past the other side, and the walls' shade was laid in three flat
 * bands. Judged on the ground's own draw calls (a canvas that records each picture with its transform and the clip in force):
 *   npx tsx --test src/game/narrowBank.test.ts
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';

// (every sheet arrives the moment it is asked for; set before the game loads)
(globalThis as Record<string, unknown>).Image = class {
  onload: null | (() => void) = null; onerror: null | (() => void) = null;
  width = 2048; height = 2048; naturalWidth = 2048; naturalHeight = 2048; complete = true;
  set src(_u: string) { this.onload?.(); }
  decode() { return { then: (ok: () => void) => ok() }; }
};
const { setSkyHour } = await import('./skyHours.ts');
const { bankOpen, drawBankArt, floorThrough, protoArtReady, setKitWorld, shadeSteps, GAPS_MENDED, pillarHold, pitsOf, setOpenWaterBanks, soilOutline } = await import('./protoArt.ts');
const { END_H, END_TURF, endFace, endPieceIn, warmGround } = await import('./groundPaint.ts');
type Platform = import('./types.ts').Platform;
type Box = [number, number, number, number];

/** a 2D context that keeps each picture's box and the clips it was drawn under (a clip: its rects, any one of which lets it show) */
function recorder() {
  const draws: Array<{ box: Box; clips: Box[][] }> = [];
  let m = [1, 0, 0, 1, 0, 0], clips: Box[][] = [], path: Box[] = [], open = false;
  const kept: Array<{ m: number[]; clips: Box[][] }> = [];
  const at = (x: number, y: number) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  const box = (x: number, y: number, w: number, h: number): Box => {
    const a = at(x, y), b = at(x + w, y + h);
    return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])];
  };
  const mul = (a: number, b: number, c: number, d: number, e: number, f: number) => {
    const [x0, y0] = at(e, f);
    m = [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * d, m[1] * c + m[3] * d, x0, y0];
  };
  const point = (x: number, y: number) => {
    const [a, b] = at(x, y);
    if (!open) { path.push([a, b, a, b]); open = true; return; }
    const q = path[path.length - 1];
    path[path.length - 1] = [Math.min(q[0], a), Math.min(q[1], b), Math.max(q[2], a), Math.max(q[3], b)];
  };
  const fns: Record<string, unknown> = {
    save: () => kept.push({ m: [...m], clips: [...clips] }),
    restore: () => { const k = kept.pop(); if (k) { m = k.m; clips = k.clips; } },
    translate: (x: number, y: number) => mul(1, 0, 0, 1, x, y), scale: (x: number, y: number) => mul(x, 0, 0, y, 0, 0), transform: mul,
    beginPath: () => { path = []; open = false; }, moveTo: (x: number, y: number) => { open = false; point(x, y); }, lineTo: point,
    quadraticCurveTo: (_a: number, _b: number, x: number, y: number) => point(x, y), bezierCurveTo: (_a: number, _b: number, _c: number, _d: number, x: number, y: number) => point(x, y),
    rect: (x: number, y: number, w: number, h: number) => { path.push(box(x, y, w, h)); open = false; },
    clip: () => { clips = [...clips, path]; },
    drawImage: (...a: number[]) => {
      const [x, y, w, h] = a.length >= 9 ? a.slice(5) : a.slice(1);
      draws.push({ box: box(x, y, w ?? 0, h ?? 0), clips });
    },
    createLinearGradient: () => ({ addColorStop: () => {} }), createPattern: () => ({}),
  };
  const ctx = new Proxy({ globalAlpha: 1 } as Record<string, unknown>, { get: (t, k) => (k in fns ? fns[k as string] : k in t ? t[k as string] : () => {}) });
  const has = (b: Box, x: number, y: number) => x > b[0] && x < b[2] && y > b[1] && y < b[3];
  return { ctx: ctx as unknown as CanvasRenderingContext2D, shows: (x: number, y: number, tall = 0) => draws.filter((d) => (!tall || Math.abs(d.box[3] - d.box[1] - tall) < 0.01) && has(d.box, x, y) && d.clips.every((c) => c.some((b) => has(b, x, y)))).length };
}
const bank = (width: number): Platform => ({ x: 5000, y: 1000, width, height: 900 }) as Platform;
/** the pictures over a spot `OUT` past each side of a bank, less those over the same spot of a wide one (an end's own rim and jelly) */
const OUT = 60, WIDE = 900;
function past(world: number, width: number, open: Record<string, number>, y: number, seen: { n?: ReturnType<typeof recorder>; w?: ReturnType<typeof recorder> }): number {
  const n = bank(width), w = bank(WIDE);
  setKitWorld(world);
  if (!seen.n) { seen.n = recorder(); drawBankArt(seen.n.ctx, n, { left: true, right: true, ...open }, false); }
  if (!seen.w) { seen.w = recorder(); drawBankArt(seen.w.ctx, w, { left: true, right: true, ...open }, false); }
  const both = (r: ReturnType<typeof recorder>, p: Platform) => r.shows(p.x - OUT, y) + r.shows(p.x + p.width + OUT, y);
  return both(seen.n, n) - both(seen.w, w);
}

test("World 5: no end's turf hangs in the air past a narrow bank's other side, at every width, beside every step", () => {
  protoArtReady(); warmGround(5);
  const reach = endPieceIn(5, 5000);
  assert.ok(reach > 120 && reach < 260, `an end piece runs ${reach.toFixed(0)} in`);
  for (const width of [64, 80, 96, 120, 150, Math.floor(reach) - 1]) for (const step of [undefined, 20, 40, 58, 90]) for (const side of ['leftStep', 'rightStep'] as const) {
    const p = bank(width), seen: { n?: ReturnType<typeof recorder> } = {}, open = step === undefined ? {} : { [side]: p.y + step };
    for (let y = p.y - 20; y < p.y + END_TURF - 1; y += 3) {
      assert.ok(past(5, width, open, y, seen) <= 0, `width ${width}, ${side} ${step}: turf at ${y - p.y} under the line, ${OUT} past the bank`);
    }
    // the bank itself is covered across, every row: no gap between the two pieces (a thin line of soil showed beside a low step)
    const r = seen.n!;
    for (let y = p.y + 8.5; y < p.y + 60; y += 1) for (const x of [p.x + 6, p.x + width / 2 - 1, p.x + width / 2 + 1, p.x + width - 6]) {
      const lone = step !== undefined && step < 60 && y > p.y + step && (side === 'leftStep' ? x < p.x + width / 2 : x > p.x + width / 2);
      // (two: the step's own piece, faded out to nothing there, and the other side's rock over it)
      if (lone) assert.ok(r.shows(x, y, END_H) >= 2, `width ${width}, ${side} ${step}: only the soil at ${x - p.x}, ${y - p.y}`);
    }
  }
});

test('a bank as wide as its end pieces, and every world not yet mended, is drawn as it was', () => {
  assert.deepEqual([...GAPS_MENDED], [5]);
  for (const w of [1, 2, 3, 4, 6, 7, 8, 9, 10]) {
    warmGround(w);
    assert.ok(past(w, 80, {}, 1020, {}) > 0, `World ${w}: its pieces run on as before (and this test can see turf in the air)`);
  }
});

test("a gap's shade comes in and goes out with no level line, and is whole between", () => {
  for (const deep of [40, 90, 150, 154, 300, 1200]) {
    const rows = shadeSteps(1000, 1000 + deep);
    assert.equal(rows[0][0], 1000); assert.equal(rows[rows.length - 1][1], 1000 + deep);
    let was = 0;
    for (const [i, [a, b, k]] of rows.entries()) {
      if (i) assert.equal(a, rows[i - 1][1], 'no row missing');
      assert.ok(b > a && k >= 0 && k <= 1);
      assert.ok(Math.abs(k - was) <= 0.2, `${deep} deep: a step of ${(k - was).toFixed(2)} at ${a - 1000}`);
      was = k;
    }
    assert.ok(was <= 0.2, 'it ends in nothing');
    if (deep > 150) assert.ok(rows.some((r) => r[2] === 1), 'whole between');
    assert.ok(rows.length <= 80, `${rows.length} rows`);
  }
});

test("World 5: a step set into a floor laid right through under it ends at that floor, on either side (5-4, the pit at x 1700 to 2200)", () => {
  // (5-4's own banks there, and their mirror)
  const pit = [[1550, 150, 865], [1700, 500, 1035], [2130, 70, 950], [2200, 130, 865]].map(([x, width, y]) => ({ x, y, width, height: 1750 - y }) as Platform);
  const turned = pit.map((q) => ({ ...q, x: 4000 - q.x - q.width }));
  setKitWorld(5);
  assert.equal(bankOpen(pit[2], pit)!.open.leftStep, 1035);
  assert.equal(bankOpen(turned[2], turned)!.open.rightStep, 1035);
  // (a floor far under p's own bottom, open space between; one that ends at p; p's own floor: none is a floor run through under it)
  const low = [{ x: 2130, y: 950, width: 70, height: 60 }, { x: 1700, y: 1200, width: 500, height: 400 }] as Platform[];
  assert.equal(floorThrough(low[0], low, 'l'), undefined, 'open space under it');
  assert.equal(floorThrough(pit[1], pit, 'l'), undefined);
  // (a higher step against the same side is the one its face ends at)
  assert.equal(bankOpen(pit[2], [...pit, { x: 2100, y: 1000, width: 30, height: 750 } as Platform])!.open.leftStep, 1000);
  // (one standing under SHORT_STEP on its floor is no plinth: cut clean at the floor's top it stood on a straight-edged box of soil)
  const pot = [{ x: 12168, y: 1310, width: 902, height: 440 }, { x: 12396, y: 1255, width: 90, height: 495 }] as Platform[];
  assert.deepEqual([bankOpen(pot[1], pot)!.open.leftStep, bankOpen(pot[1], pot)!.open.rightStep], [1315, 1315]);
  setKitWorld(1);
  assert.equal(bankOpen(pit[2], pit)!.open.leftStep, undefined, 'World 1 as it was');
});

/** a bank's soil across at each depth, from its turf's foot down (its outline as drawBankArt cuts it) */
function across(world: number, width: number, x = 5000): number[] {
  const p = { ...bank(width), x }, { pts } = soilOutline(world, p, { left: true, right: true } as never, p.y + 900), out: number[] = [];
  for (let y = p.y + END_TURF + 2; y < p.y + 890; y += 5) {
    const xs: number[] = [];
    for (let i = 0; i < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length]; if ((ay > y) !== (by > y)) xs.push(ax + ((bx - ax) * (y - ay)) / (by - ay)); }
    out.push(Math.max(...xs) - Math.min(...xs));
    assert.equal(xs.length, 2, `World ${world}, ${width} wide: its two edges cross at ${y - p.y}`);
  }
  return out;
}
test('World 5: a narrow bank is one solid pillar, never a ribbon under its rock (5-4 x 6777, 124 wide, came to 18)', () => {
  for (let width = 50; width < 240; width += 6) for (const x of [5000, 6777, 1640, 9013]) {
    const a = across(5, width, x), least = Math.min(...a);
    assert.ok(least >= width * 0.55, `${width} wide at ${x}: ${least.toFixed(0)} across at its narrowest`);
    // (nor does it pinch and swell: nowhere much wider than somewhere over it)
    let min = Infinity;
    for (const v of a) { assert.ok(v - min < 4 + width * 0.12, `${width} wide at ${x}: from ${min.toFixed(0)} back out to ${v.toFixed(0)}`); min = Math.min(min, v); }
  }
  // (no other world's, no bank with ground on a side, none of 240 or more)
  assert.equal(pillarHold(1, bank(80), { left: true, right: true }), undefined);
  assert.equal(pillarHold(5, bank(80), { left: true, right: false }), undefined);
  assert.equal(pillarHold(5, bank(240), { left: true, right: true }), undefined);
  assert.ok(Math.min(...across(4, 124)) < 60, 'World 4 as it was (and this test can see a ribbon)');
});
test("World 5: a narrow bank hung over open space has one round foot, its middle the lowest (5-9 x 1720's two horns)", () => {
  for (const width of [40, 68, 102, 180]) {
    const p = { ...bank(width), height: 249 }, { under } = soilOutline(5, p, { left: true, right: true, underside: true } as never, 0);
    assert.ok(under, 'it has an underside');
    const at = (t: number) => under!.edge(under!.xl + (under!.xr - under!.xl) * t), mid = at(0.5);
    assert.ok(mid > at(0) + 8 && mid > at(1) + 8, `${width} wide: its middle at ${(mid - p.y).toFixed(0)}, its sides at ${(at(0) - p.y).toFixed(0)} and ${(at(1) - p.y).toFixed(0)}`);
  }
});
test("World 5: a pillar's edges are never ruled lines under its rock: each wanders at least 8 px in any 260 px of its way down, both alike (5-1 upright)", () => {
  setKitWorld(5);
  for (const width of [64, 85, 102, 124, 200]) for (const x of [3475, 4698, 10764, 15810, 21186]) {
    const p = { ...bank(width), x }, { pts } = soilOutline(5, p, { left: true, right: true } as never, p.y + 1000);
    for (const right of [false, true]) {
      const edge = pts.filter((q) => (right ? q[0] > x + width / 2 : q[0] < x + width / 2) && q[1] > p.y + 330 && q[1] < p.y + 990);
      for (let y = p.y + 330; y < p.y + 720; y += 30) {
        const xs = edge.filter((q) => q[1] >= y && q[1] <= y + 260).map((q) => q[0]);
        assert.ok(Math.max(...xs) - Math.min(...xs) >= 8, `${width} wide at ${x}, ${right ? 'right' : 'left'}, ${y - p.y} down: ${(Math.max(...xs) - Math.min(...xs)).toFixed(1)}`);
      }
    }
  }
});

test('in an hour of its own (World 6, banks alone in deep gray water) no bank gets thinner than half its own top, at any width or depth; with none it is drawn as it was', () => {
  const least = (width: number): number => {
    let worst = Infinity;
    for (let x = 1000; x < 6000; x += 137) {
      const p = { ...bank(width), x }, { pts } = soilOutline(6, p, { left: true, right: true } as never, p.y + 900);
      for (let y = p.y + END_TURF + 2; y < p.y + 890; y += 6) {
        const xs: number[] = [];
        for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if (a[1] > y !== b[1] > y) xs.push(a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1])); }
        worst = Math.min(worst, (Math.max(...xs) - Math.min(...xs)) / width);
      }
    }
    return worst;
  };
  protoArtReady(); warmGround(6); setKitWorld(6);
  try {
    assert.ok(least(130) < 0.1, 'as painted it ends in a string (and this test can see it)');
    // (and where the stage lays open water, in whatever hour or none: toy 6-87, two roots over the gray under no hour of its own, hung on ribbons)
    setOpenWaterBanks(true);
    for (const width of [50, 70, 90, 100, 116, 130, 180, 240, 280, 319, 321, 400]) assert.ok(least(width) >= 0.5, `open water, ${width} wide: ${least(width).toFixed(2)} of its top`);
    setOpenWaterBanks(false);
    assert.ok(least(130) < 0.1, 'with neither it is drawn as it was');
    for (const stem of ['w6noon', 'w6copper', 'w6night']) {
      setSkyHour(stem);
      for (const width of [50, 70, 90, 130, 180, 240, 280, 319, 321, 400]) assert.ok(least(width) >= 0.5, `${stem}, ${width} wide: ${least(width).toFixed(2)} of its top`);
    }
  } finally { setSkyHour(null); setOpenWaterBanks(false); }
});

test('in an hour of its own, no pit is seen between a ledge and a pillar that hang in the air over a far floor (6-4: a brown block smeared across its sky); a real pit still is', () => {
  const at = (x: number, y: number, width: number, height: number): Platform => ({ id: x, x, y, width, height, type: 'solid' }) as unknown as Platform;
  // (6-4's own: the ledge and its step, the pillar, the sea's bed far under)
  const air = [at(2420, 690, 120, 290), at(2540, 788, 110, 192), at(2890, 450, 240, 730), at(2150, 980, 630, 140), at(2840, 1310, 290, 400)];
  const pit = [at(0, 800, 500, 900), at(500, 1000, 260, 700), at(760, 800, 500, 900)];
  setKitWorld(6);
  const across = (banks: Platform[]) => [...pitsOf(banks, []).values()].filter((o) => o.x0 < 2800 && o.x1 > 2700).length;
  assert.ok(across(air) > 0, 'without the hour it is (and this test can see it)');
  try {
    setSkyHour('w6copper');
    assert.equal(across(air), 0);
    assert.equal(pitsOf(pit, []).size, 1, 'a floor sunk between two banks is a pit');
  } finally { setSkyHour(null); }
});

test("World 6's held pier has no corners under its rock: its edge turns a little at a time", () => {
  protoArtReady(); warmGround(6); setKitWorld(6);
  setOpenWaterBanks(true);
  try {
    for (const width of [60, 100, 116, 180, 240]) for (let x = 1000; x < 3000; x += 137) {
      const p = { ...bank(width), x }, R = endFace(6, p.x + width, p.y, p.y + 900, true, p.x, pillarHold(6, p, { left: true, right: true })), slope = (i: number) => (R[i + 1][0] - R[i][0]) / (R[i + 1][1] - R[i][1]);
      for (let i = R.findIndex((q) => q[1] >= p.y + 250); i < R.length - 2; i++) assert.ok(R[i + 1][1] - R[i][1] <= 7 && Math.abs(slope(i + 1) - slope(i)) < 1, `${width} at ${x}: a corner at ${Math.round(R[i][1] - p.y)}`);
    }
  } finally { setOpenWaterBanks(false); }
});

test("World 6's held rock is slid by where its paint really ends, so its earth meets it: laid by the frame's `face` the rock stood out past it, a ledge at its foot", () => {
  protoArtReady(); warmGround(6); setKitWorld(6);
  // (how far back from its end the rock's own edge is painted, at some depths under the walking line: src/assets/ground/w6.webp)
  const hold = 34, p = { ...bank(300), x: 2000 }, R = endFace(6, p.x + 300, p.y, p.y + 900, true, p.x, hold);
  for (const [d, painted] of [[52.6, 11.5], [90.1, 24.5], [140.1, 27.6], [190.1, 45.3], [215.1, 42.2]] as const) {
    const q = R.reduce((a, b) => (Math.abs(b[1] - p.y - d) < Math.abs(a[1] - p.y - d) ? b : a)), held = p.x + 300 - q[0] - 1.2;
    assert.ok(Math.abs(-hold * Math.log(1 - held / hold) - painted) < 3.5, `${d} down: taken as ${(-hold * Math.log(1 - held / hold)).toFixed(1)} back, painted ${painted}`);
  }
});

test("in World 7 no floor lies in a pit's shade for a wall that hangs in the air beside it (7-3: its gate, hung high over the court, laid a blue shade over the whole floor and the lit flag); a real pit still does", () => {
  const at = (x: number, y: number, width: number, height: number): Platform => ({ id: x, x, y, width, height, type: 'solid' }) as unknown as Platform;
  // (7-3's own: the court, the gate over it, the wall of the ten)
  const court = [at(2160, 2000, 952, 100), at(3112, 1700, 640, 400), at(3106, 940, 100, 530), at(3752, 1220, 1200, 880)], pit = [at(0, 800, 500, 900), at(500, 1000, 260, 700), at(760, 800, 500, 900)];
  try {
    setKitWorld(8); assert.equal(pitsOf(court, []).size, 1, 'where it is not ruled it is one (and this test can see it)');
    setKitWorld(7); assert.equal(pitsOf(court, []).size, 0); assert.equal(pitsOf(pit, []).size, 1, 'a floor sunk between two banks is a pit');
  } finally { setKitWorld(1); }
});
