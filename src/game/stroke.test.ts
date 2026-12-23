/**
 * HIS CLIMB PAINTS THE PICTURE (ENG-W6STROKE): what a row may not say, his line (never cut, never broken by stopping, small), the blots, the paper the
 * forest may be left out under, and that none of it touches him.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { LOOK_BACK, lookBackSecs, PaperGrid, STROKE, StrokeLine, strokeFaults, wideAt, type StrokeRow } from './stroke.ts';
import { StrokePiece } from './pieces/strokePiece.ts';
import { inkPieces, type Inked } from './strokeArt.ts';
import { strokeRoad, strokeToyLayout, STROKE_TOY } from './direct/strokeHarness.ts';
import { layDirect } from './direct/lay.ts';
import { threadFixtureConfig, threadFixtureLevel } from './threadFixtureStage.ts';
import { BIRD, BIRD_UP, birdNow, flight, PaperBirds } from './strokeBirds.ts';
import { regrowDelay } from './regrow.ts';
import type { OpenWaterRow } from './openWater.ts';
import type { Platform } from './types.ts';
import type { PieceHost } from './stagePiece.types.ts';

const WORLD = { width: 2300, height: 4240, spawn: { x: 200, floor: 3980 }, exit: { x: 2060, floor: 700 } };
const ROW: StrokeRow = { x0: 0, x1: 2300, top: 280, foot: 4160 };
type P = { x: number; y: number; vx: number; vy: number; grounded: boolean; climbing: boolean; hanging: boolean };
const hero = (x: number, y: number): P => ({ x, y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false });
const host = (player: P) => ({ player, easy: false, view: { x: 0, y: 0, w: 440, h: 952, zoom: 0.886 } }) as unknown as PieceHost;
const DT = 1 / 30;

test('a good row is laid, and each bad one is refused in words', () => {
  assert.deepEqual(strokeFaults(ROW, WORLD), []);
  const bad: Array<[Partial<StrokeRow>, Partial<typeof WORLD>, RegExp]> = [
    [{ x1: 0 }, {}, /has no size/], [{ x1: 2400 }, {}, /runs out of the world/], [{}, { height: 40000 }, /kept in whole numbers/],
    [{ top: 3400 }, { exit: { x: 2060, floor: 3500 } }, /nothing to look back at/],
    [{ x0: 100, x1: 1500 }, { exit: { x: 900, floor: 700 } }, /times as tall as it is wide/], [{ top: 2600 }, { exit: { x: 2060, floor: 2700 } }, /this is for a climb/],
    [{ x0: 300 }, {}, /the start \(200, 3980\) is outside/], [{ top: 800, foot: 4160 }, {}, /the door \(2060, 700\) is outside/], [{}, { exit: { x: 2060, floor: 3990 } }, /no higher than the start/],
    [{ roots: [{ x0: 10, x1: 60, y: 900 }] }, {}, /under 90 px wide/], [{ roots: [{ x0: 10, x1: 400, y: 90 }] }, {}, /ink root .* outside the picture/],
    [{ roots: [{ x0: 100, x1: 400, y: 900, creak: 0.4 }] }, {}, /creaking branch .* under 0.8/], [{ lianas: [{ x: 500, top: 900, bottom: 1000 }] }, {}, /ink liana at x 500/], [{ sun: { x: 2250, y: 900, r: 200 } }, {}, /its sun/],
    [{ climbs: [{ x: 90, top: 900, bottom: 960 }] }, {}, /under 120 px tall/], [{ climbs: [{ x: 90, top: 100, bottom: 960 }] }, {}, /ink climb .* outside the picture/],
  ];
  for (const [r, w, say] of bad) assert.match(strokeFaults({ ...ROW, ...r }, { ...WORLD, ...w }).join('; '), say);
  const cfg = threadFixtureLevel(STROKE_TOY), lay = strokeToyLayout('normal');
  assert.throws(() => layDirect(cfg, { ...lay, stroke: { ...lay.stroke!, x1: 9000 } }, 'normal'), /stroke: its picture .* runs out of the world/);
  assert.equal(threadFixtureConfig('stroke'), null, 'the shipped game has no toy');
});

test('the bed of the water it stands in is never drawn as ground: a floor at or under the picture\'s foot', () => {
  const st = layDirect(threadFixtureLevel(STROKE_TOY), strokeToyLayout('normal'), 'normal'), foot = st.stroke!.foot, bed = st.platforms.filter((p) => p.y >= foot);
  assert.ok(bed.length >= 1);
  for (const p of st.platforms) assert.equal(p.art === 'hidden', p.y >= foot, `${p.x},${p.y}`);
});

test('clear water never has the gray\'s ink over it: gone within half a second of turning clear, and back when it turns gray', () => {
  const row = { kind: 'gray', x0: 0, x1: 2300, y: 3990, bed: 4200 } as unknown as OpenWaterRow, p = hero(200, 3980), h = host(p), q = new StrokePiece(ROW, WORLD, [], [row]), on = () => (q as unknown as { inkOn: Map<OpenWaterRow, number> }).inkOn.get(row);
  q.step(DT, h); assert.equal(on(), 1);
  (row as { kind: string }).kind = 'clear'; for (let i = 0; i < 6; i++) q.step(DT, h); assert.ok(on()! > 0.3 && on()! < 0.8, 'softly');
  for (let i = 0; i < 12; i++) q.step(DT, h); assert.equal(on(), 0);
  (row as { kind: string }).kind = 'gray'; for (let i = 0; i < 18; i++) q.step(DT, h); assert.equal(on(), 1);
});

test('a paper bird: refused without its breath or too wide; it holds always the same long, flies up and away, and is never in colour', () => {
  const cfg = threadFixtureLevel(STROKE_TOY), lay = strokeToyLayout('normal'), bad = (q: object) => () => layDirect(cfg, { ...lay, stroke: { ...lay.stroke!, roots: [...lay.stroke!.roots!, { x0: 1000, x1: 1120, y: 3000, look: 'heron', ...q }] as never } }, 'normal');
  assert.throws(bad({}), /holds for ever/); assert.throws(bad({ creak: 1.2, x1: 1300 }), /300 px wide/); assert.doesNotThrow(bad({ creak: 1.2 }));
  // (a line may wait on the first one getting up, and only where there is one)
  const says = (roots: unknown) => () => layDirect(cfg, { ...lay, stroke: { ...lay.stroke!, roots: roots as never }, beats: lay.beats.map((b) => ({ ...b, says: [{ x: 420, text: 'It flew off.', on: BIRD_UP }] })) } as never, 'normal');
  assert.doesNotThrow(says(lay.stroke!.roots)); assert.throws(says(lay.stroke!.roots!.filter((r) => r.look !== 'heron')), /heron:up/);
  const f = { id: 7, hold: 1.2, fragileTimer: undefined, broken: false } as never as Platform;
  assert.equal(birdNow(f, 5).breath, 0);
  f.fragileTimer = 0.6; assert.ok(Math.abs(birdNow(f, 5).breath - 0.5) < 1e-9 && Number.isNaN(birdNow(f, 5).flown));
  f.broken = true; f.regrowAt = 5 + regrowDelay(7); assert.ok(Math.abs(birdNow(f, 5.5).flown - 0.5) < 1e-6);
  for (let s = 0.05; s < BIRD.gone; s += 0.05) assert.ok(flight(s, -1).y < flight(s - 0.05, -1).y && flight(s, -1).x < 0, 'up, and the way it looks');
  assert.ok(flight(BIRD.gone, 1).y < -1000, 'out of the picture');
  assert.ok(!inkPieces(lay.stroke!.roots!, []).some((q) => lay.stroke!.roots!.some((r) => r.look === 'heron' && q.my === r.y && q.mx0 >= r.x0 && q.mx1 <= r.x1)), 'the brush never colours one');
});

test('a fall from the paper birds puts him back on the ground he left for them; no other fall does, and nobody on the way over is touched', () => {
  const R = strokeRoad('normal'), st = layDirect(threadFixtureLevel(STROKE_TOY), strokeToyLayout('normal'), 'normal'), birds = R.roots.filter((q) => q.look === 'heron'), said: string[] = [];
  const at = (x: number, y: number) => ({ x, y, grounded: true }), Y = birds[0].y, low = R.roots.find((q) => q.y === Y + 200)!, k = new PaperBirds(R.roots, st.platforms, R.climbs), step = (x: number, y: number) => k.step(at(x, y), st.platforms, (n) => said.push(n));
  assert.equal(k.birds.length, 3);
  assert.deepEqual(k.birds.map((b) => b.dir), [-1, -1, -1], 'all look the way he goes');
  // (he leaves it from its very rim)
  assert.equal(step(birds[2].x1 + 120, Y), null);
  const ledge = R.roots.find((q) => q.y === Y && q.x0 > birds[2].x1)!;
  assert.equal(step(ledge.x0 + 4, Y), null);
  for (const b of [...birds].reverse()) assert.equal(step((b.x0 + b.x1) / 2, b.y), null, 'on a bird');
  const back = step(birds[1].x0, low.y);
  assert.ok(back && back.y === Y && back.x >= ledge.x0 + 30, 'back on the ledge he came from, clear of its rim');
  // (the first leap missed, no bird touched)
  step(ledge.x0 + 60, Y); assert.equal(step(birds[1].x0, low.y)?.y, Y, 'back too');
  assert.equal(step(birds[0].x0 - 120, Y), null, 'over them');
  // (off a bird's back any lower floor is a fall, however far he flew; and once he is over, a way down is only a way down)
  const wide = { x: -900, y: low.y, width: 300, height: 26, type: 'solid', id: 9001 } as Platform, far0 = [...st.platforms, wide];
  assert.equal(k.step(at(-700, low.y), far0), null, 'he walked down there');
  step(ledge.x0 + 60, Y); step(birds[1].x0 + 9, birds[1].y); assert.ok(k.step(at(-700, low.y), far0), 'he flew there off a bird');
  k.birds[1].floor.broken = true; step(birds[0].x0 - 120, Y); step(birds[0].x0 - 120, Y);
  assert.deepEqual(said, [BIRD_UP], 'said once');
  // (far under the birds he falls from something else: a liana, two storeys down)
  const far = R.roots.filter((q) => q.y > low.y + 300 && q.x0 < 900 && q.x1 > 700).sort((a, b) => a.y - b.y);
  for (const q of far) assert.equal(step((q.x0 + q.x1) / 2, q.y), null, `${q.y}`);
  assert.equal(st.platforms.filter((p) => p.flies).length, 3);
});

test('its pictures are made however late their sheets come: none at the start, all of them the frame after they are in', () => {
  const g = globalThis as Record<string, unknown>, was = g.Image, wasDoc = g.document, asked: Array<{ onload?: () => void }> = [];
  const ctx: unknown = new Proxy(function () {}, { get: (_t, k) => (k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : ctx), apply: () => ctx, set: () => true });
  g.Image = class { onload?: () => void; constructor() { asked.push(this); } };
  g.document = { ...(wasDoc as object), createElement: () => ({ getContext: () => ctx, style: {}, width: 0, height: 0 }) };
  try {
    const R = strokeRoad('normal'), p = new StrokePiece({ ...ROW, roots: R.roots, climbs: R.climbs }, WORLD), all = p as unknown as { baked: boolean };
    const host = { view: { x: 0, y: 3500, w: 800, h: 500, zoom: 1 }, t: 0, player: hero(200, 3980) } as unknown as PieceHost;
    p.draw(ctx as CanvasRenderingContext2D, 'far', host);
    assert.ok(asked.length >= 2, 'its sheets are asked for as the stage is built');
    assert.equal(all.baked, false);
    for (const im of asked) im.onload?.();
    p.draw(ctx as CanvasRenderingContext2D, 'far', host);
    assert.equal(all.baked, true);
  } finally { g.Image = was; g.document = wasDoc; }
});

test('the toy: every ink root is a floor and every ink climb a climb, on both settings; Easy hops are never wider', () => {
  for (const s of ['normal', 'easy'] as const) {
    const st = layDirect(threadFixtureLevel(STROKE_TOY), strokeToyLayout(s), s), R = strokeRoad(s);
    for (const q of R.roots) assert.ok(st.platforms.some((p) => p.x === q.x0 && p.y === q.y && p.width === q.x1 - q.x0 && p.type === (q.creak ? 'fragile' : 'solid') && (!q.creak || p.hold === q.creak)), `${q.x0},${q.y}`);
    for (const c of R.climbs) assert.ok(st.vines.some((v) => v.x === c.x && v.topY === c.top && v.vineType === 'tree_climb'), `${c.x}`);
    assert.ok(inkPieces(R.roots, R.climbs).length < 200);
  }
  const gap = (s: 'normal' | 'easy') => Math.max(...strokeRoad(s).roots.flatMap((a) => strokeRoad(s).roots.filter((b) => b.y === a.y && b.x0 > a.x1).map((b) => b.x0 - a.x1).sort((p, q) => p - q).slice(0, 1)));
  assert.ok(gap('easy') < gap('normal'));
});

/** how far the kept line is from (x, y) */
const off = (l: StrokeLine, x: number, y: number) => {
  let best = Infinity;
  for (let i = 1; i < l.n; i++) {
    if (l.start[i]) continue;
    const ax = l.xy[i * 2 - 2], ay = l.xy[i * 2 - 1], bx = l.xy[i * 2], by = l.xy[i * 2 + 1], dx = bx - ax, dy = by - ay, u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(ax + dx * u - x, ay + dy * u - y));
  }
  return best;
};
test('his line follows a run, a hop and a climb to within half its own width, and a straight run costs next to nothing', () => {
  const l = new StrokeLine(), way: Array<[number, number]> = [];
  for (let x = 0; x <= 1200; x += 9.5) way.push([x, 1000]);
  for (let u = 0; u <= 1; u += 1 / 24) way.push([1200 + 228 * u, 1000 - 110 * Math.sin(Math.PI * u)]);
  for (let y = 1000; y > 600; y -= 7) way.push([1428, y]);
  for (const [x, y] of way) l.add(x, y);
  assert.ok(l.n < 45, `${l.n} places`);
  const far = Math.max(...way.slice(0, -14).map(([x, y]) => off(l, x, y)));
  assert.ok(far <= STROKE.wide / 2 + 2, `${far.toFixed(1)} px off`);
});
test('stopping never breaks it: a minute stood still keeps nothing and starts nothing', () => {
  const l = new StrokeLine();
  for (let x = 0; x < 400; x += 9) l.add(x, 500);
  const n = l.n;
  for (let i = 0; i < 1800; i++) l.add(396 + (i % 3), 500);
  // (and stood on the very place that was kept last)
  for (let i = 0; i < 1800; i++) l.add(l.xy[l.n * 2 - 2], 500);
  assert.equal(l.n, n);
  l.add(430, 480);
  assert.equal([...l.start.subarray(0, l.n)].reduce((a, b) => a + b, 0), 1, 'one run');
});
test('it is never cut: an hour of climbing thins it, both ends stay, the runs stay, and it never grows past its bytes', () => {
  const l = new StrokeLine();
  let last = [0, 0];
  for (let i = 0; i < 60 * 60 * 30; i++) {
    const a = i * 0.05;
    if (i && i % 9000 === 0) l.up();
    last = [4000 + 1500 * Math.cos(a / 9) + 200 * Math.cos(a), 4000 + 1500 * Math.sin(a / 9) + 200 * Math.sin(a)];
    l.add(last[0], last[1]);
    assert.ok(l.n <= STROKE.most);
  }
  assert.ok(l.thinned > 0, 'it was put to it');
  assert.deepEqual([l.xy[0], l.xy[1]], [5700, 4000], 'the first claw');
  assert.ok(Math.hypot(l.xy[l.n * 2 - 2] - last[0], l.xy[l.n * 2 - 1] - last[1]) < STROKE.far * 2 ** l.thinned);
  assert.equal(l.start.subarray(0, l.n).reduce((a, b) => a + b, 0), 12);
  assert.ok(l.bytes <= 22000, `${l.bytes} bytes`);
});

test('a put-back leaves a blot and lifts the brush; a deep fall leaves one; a hop does not', () => {
  const p = hero(300, 3000), h = host(p), q = new StrokePiece(ROW, WORLD);
  const run = (n: number, dx: number, dy: number, g = true) => { for (let i = 0; i < n; i++) { p.x += dx; p.y += dy; p.grounded = g; q.step(DT, h); } };
  run(30, 9, 0); run(10, 6, -10, false); run(10, 6, 10, false); run(1, 0, 0);
  assert.equal(q.line.blots.length, 0, 'a hop');
  run(20, 2, 20, false); run(1, 0, 0);
  assert.equal(q.line.blots.length, 1, 'a fall of 400');
  assert.equal(q.line.start.subarray(0, q.line.n).reduce((a, b) => a + b, 0), 1, 'and it is still one line');
  p.x = 900; p.y = 2600; q.step(DT, h); run(20, 9, 0);
  assert.equal(q.line.blots.length, 2);
  assert.equal(q.line.start.subarray(0, q.line.n).reduce((a, b) => a + b, 0), 2, 'the brush lifted');
});

test('the paper: the box said to be solid never holds a square a dab reached, and it is the largest there is', () => {
  const g = new PaperGrid(2300, 4240);
  let s = 7;
  const r = () => ((s = (s * 48271) % 2147483647) / 2147483647);
  for (let k = 0; k < 24; k++) {
    g.touch(r() * 2300, 2600 + r() * 1500, 290);
    const x0 = r() * 1800, y0 = 1900 + r() * 1300, b = g.box(x0, x0 + 440, y0, y0 + 952), C = STROKE.cell;
    let most = 0;
    const a0 = Math.floor(x0 / C), a1 = Math.min(g.cols - 1, Math.floor((x0 + 439) / C)), c0 = Math.floor(y0 / C), c1 = Math.min(g.rows - 1, Math.floor((y0 + 951) / C));
    const free = (i0: number, i1: number, j0: number, j1: number) => { for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (g.touched[j * g.cols + i]) return false; return true; };
    for (let i0 = a0; i0 <= a1; i0++) for (let i1 = i0; i1 <= a1; i1++) for (let j0 = c0; j0 <= c1; j0++) for (let j1 = j0; j1 <= c1; j1++) if (free(i0, i1, j0, j1)) most = Math.max(most, (i1 - i0 + 1) * (j1 - j0 + 1));
    const got = b ? ((b.x1 - b.x0) / C) * ((b.y1 - b.y0) / C) : 0;
    assert.equal(got, most);
    if (b) assert.ok(free(b.x0 / C, b.x1 / C - 1, b.y0 / C, b.y1 / C - 1));
  }
});
test('no forest is left out where a dab let it be seen, and the paper over him is', () => {
  const p = hero(200, 3980), q = new StrokePiece(ROW, WORLD), h = host(p), seen: Array<[number, number]> = [];
  for (let i = 0; i < 200; i++) { p.x += 9; q.step(DT, h); seen.push([p.x, p.y - STROKE.up]); }
  const b = q.hides({ x0: 1500, x1: 2300, y0: 3000, y1: 3952 });
  assert.ok(b, 'the paper over him is solid');
  for (const [x, y] of seen) assert.ok(Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.y0 - y, 0, y - b.y1)) >= STROKE.round + 16, `hidden at ${x}, ${y}`);
  assert.equal(q.colourAt(1000, 3950), 1);
  assert.equal(q.colourAt(1000, 3000), 0);
});

test('it asks nothing of him: he is never moved, hurt or held, on either setting', () => {
  for (const easy of [false, true]) {
    const q = new StrokePiece(ROW, WORLD);
    for (let i = 0; i < 90; i++) { const p = Object.freeze(hero(200 + i * 9, 3980)); q.step(DT, { ...host(p), easy } as PieceHost); }
    const s = q as { hurts?: unknown; carry?: unknown; respawn?: unknown };
    assert.ok(!s.hurts && !s.carry && !s.respawn);
  }
});
test('the look back: the card waits for it, under 8 s, and a tap ends it at once', () => {
  assert.ok(lookBackSecs < 8, `${lookBackSecs}`);
  assert.ok(LOOK_BACK.line >= 4 && LOOK_BACK.line <= 5, 'the lead: 4 to 5 s');
  const doc = (globalThis as unknown as { document: { documentElement: { dataset: Record<string, string> } } }).document.documentElement.dataset;
  for (const tap of [false, true]) {
    const p = hero(200, 3980), h = host(p), q = new StrokePiece(ROW, WORLD);
    for (let i = 0; i < 60; i++) { p.x += 9; q.step(DT, h); }
    assert.equal(q.exitHolds(), false);
    let hushed = 0;
    q.exit({ ...h, hush: () => void hushed++ } as PieceHost);
    assert.ok(hushed === 1 && doc.lookBack === '1', 'no line over it, and the bar and the hearts away');
    let n = 0;
    while (q.exitHolds() && n < 999) { q.step(DT, h); if (tap && ++n === 20) q.skip(); else if (!tap) n++; }
    assert.ok(tap ? n === 20 : n * DT >= lookBackSecs - 0.05 && n * DT < lookBackSecs + 0.3, `${n}`); // (the picture is made a part a step first)
    q.step(DT, h);
    assert.equal(doc.lookBack, undefined, 'and back');
  }
});
test('what it holds: the paper under 2 MB, his line 21 KB, the picture nothing until the door', () => {
  const p = hero(200, 3980), h = host(p), q = new StrokePiece(ROW, WORLD);
  for (let i = 0; i < 400; i++) { p.y -= 8; q.step(DT, h); }
  assert.equal(q.memory().picture, 0);
  q.exit(h);
  const m = q.memory();
  assert.ok(m.picture > 1e6 && m.picture < 5.5e6 && m.paper < 2e6 && m.line <= 21000, JSON.stringify(m));
});
test('the brush: thin when he is fast, thick when he is slow, thickest where he comes down, dry at the end of a leap', () => {
  assert.ok(wideAt(0) > wideAt(100) && wideAt(100) > wideAt(285) && wideAt(285) > wideAt(600) && wideAt(600) >= wideAt(2000));
  const p = hero(300, 3000), h = host(p), q = new StrokePiece(ROW, WORLD), at = (f: (i: number) => boolean) => [...q.line.wet.subarray(0, q.line.n)].filter((_, i) => f(i)), x = (i: number) => q.line.xy[i * 2];
  const run = (n: number, dx: number, dy: (i: number) => number, g: boolean) => { for (let i = 0; i < n; i++) { p.x += dx; p.y += dy(i); p.grounded = g; q.step(DT, h); } };
  run(60, 9.5, () => 0, true); // to 870
  run(24, 9.5, (i) => -14 + i * (28 / 23), false); // a leap to 1098
  run(40, 9.5, () => 0, true); // to 1478
  run(40, 2, () => 0, true); // slow
  run(30, 0, () => 0, true); // still
  const runs = at((i) => x(i) > 600 && x(i) < 860), end = q.line.wet[q.line.n - 1];
  assert.ok(runs.length && runs.every((w) => w < 90), `at a run ${runs}`);
  assert.ok(Math.max(...at((i) => x(i) > 1080 && x(i) < 1130)) >= 100 * STROKE.land - 1, 'where he came down');
  assert.ok(end > 120, `slow, then still: ${end}`);
  const dry = [...q.line.dry.subarray(0, q.line.n)].flatMap((d, i) => (d ? [x(i)] : []));
  assert.ok(dry.length >= 1 && dry.every((v) => v > 980 && v < 1110), `dry at ${dry}`);
});
test('any piece asks one question and is drawn in ink or in colour, and stands in the look back; the picture is made a part a step', () => {
  const p = hero(200, 3980), h = host(p), q = new StrokePiece(ROW, WORLD), pic = document.createElement('canvas');
  for (let i = 0; i < 100; i++) { p.x += 9; q.step(DT, h); }
  assert.equal(q.colourAt(600, 3940), 1, 'where he has been a while');
  assert.equal(q.colourAt(600, 3000), 0);
  const rim = [...Array(12)].map((_, i) => q.colourAt(600, 3940 - 30 * i));
  assert.ok(rim.every((v, i) => !i || v <= rim[i - 1]) && rim.filter((v) => v > 0.05 && v < 0.95).length >= 3, `soft at its rim: ${rim.map((v) => v.toFixed(2))}`);
  pic.width = 100; pic.height = 60;
  const asked: number[] = [], ctx = new Proxy({}, { get: (_t, k) => (k === 'drawImage' ? (...a: unknown[]) => void asked.push(a.length) : k === 'globalAlpha' ? 1 : () => {}), set: () => true }) as unknown as CanvasRenderingContext2D;
  assert.equal(q.inked(ctx, pic, 500, 3900, 200, 60), true);
  assert.equal(asked.length, 1, 'all painted: one picture');
  asked.length = 0;
  q.inked(ctx, pic, 700, 3500, 400, 400);
  assert.equal(asked.length, 1, 'half and half: still one picture');
  const others = (q as unknown as { others: Inked }).others, half = [...others.all.values()];
  assert.deepEqual(half.map((z) => !!z.mix), [false, true], 'only the one at the rim is kept half inked');
  // (two in the view are shown anew together, never one alone: they would meet in a line)
  const two = () => { q.step(DT, h); q.inked(ctx, pic, 700, 3500, 400, 400); q.inked(ctx, pic, 1100, 3500, 400, 400); };
  two();
  const [a, b] = [half[1], [...others.all.values()][2]];
  p.x = 1000; p.y = 3900;
  let turns = 0, both = 0;
  for (let i = 0; i < 60; i++) { const was = [a.sum, b.sum]; two(); const now = [a.sum !== was[0], b.sum !== was[1]]; if (now[0] || now[1]) turns++; if (now[0] && now[1]) both++; p.x += 4; }
  assert.ok(turns >= 3 && both >= turns / 2, `${both} of ${turns} looks changed both`);
  const last = [a.sum, b.sum];
  for (let i = 0; i < 60; i++) two();
  const still = [a.sum, b.sum], looks = (others as unknown as { turn: number }).turn;
  for (let i = 0; i < 30; i++) two();
  assert.deepEqual([a.sum, b.sum, (others as unknown as { turn: number }).turn], [...still, looks], `he stands: nothing is made, the paper is not looked at (${last})`);
  for (let i = 0; i < 40; i++) q.step(DT, h);
  others.step(DT, true);
  assert.ok(!a.mix && !b.mix, 'long out of the view: let go');
  assert.equal(others.all.size, 3);
  q.exit(h);
  let n = 0;
  while (q.back === 0 && n < 50) { q.step(DT, h); n++; }
  assert.ok(n >= 3 && n <= 10, `${n} steps`);
});
test('the sun: the row\'s, or low behind the crown on the side the door is not', () => {
  const at = (x: number) => new StrokePiece(ROW, WORLD, [], [], [], { x, y: 700 }).sun;
  assert.ok(at(2060).x < 1150 && at(300).x > 1150);
  assert.deepEqual(new StrokePiece({ ...ROW, sun: { x: 900, y: 900, r: 100 } }, WORLD).sun, { x: 900, y: 900, r: 100 });
  for (const s of [at(2060), at(300)]) assert.deepEqual(strokeFaults({ ...ROW, sun: s }, WORLD), []);
});
