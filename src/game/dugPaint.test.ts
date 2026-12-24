/** digPaint, dugPaint, bowArt, the painted roofs: 7-6 in stone and earth. They are looks: what is rock, open, shut or cracked stays the rule's, and nothing he can touch moves. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import DIG from '../assets/w7/dig.json' with { type: 'json' };
import AT from '../assets/w7/hall76.json' with { type: 'json' };
import { CEIL, fallWide, kindsOf, newStone, type CeilingRow } from './ceilingStone.ts';
import { DIG_SHORT, DigGame } from './pictures/dig.ts';
import { setSkyHour } from './skyHours.ts';
import { layBeam } from './pieces/beamPiece.ts';

type Stamp = { n: string; x: number; y: number; w: number; h: number };
const name = (sx: number, sy: number, w: number, h: number) => [...Object.entries(AT), ...Object.entries(DIG)].find(([, p]) => p[0] === sx && p[1] === sy && p[2] === w && p[3] === h)?.[0] ?? '';
let dyes = 0;
class Cv { width = 0; height = 0; of = ''; private readonly g = pen(this).g; getContext() { return this.g; } }
function pen(cv?: Cv) {
  const out: Stamp[] = []; let m = [1, 1, 0, 0], fills = 0; const kept: number[][] = [];
  const g: Record<string, unknown> = {
    canvas: cv, globalAlpha: 1, save() { kept.push([...m]); }, restore() { m = kept.pop()!; }, scale(a: number, b: number) { m = [m[0] * a, m[1] * b, m[2], m[3]]; }, translate(x: number, y: number) { m = [m[0], m[1], m[2] + x * m[0], m[3] + y * m[1]]; },
    createLinearGradient: () => ({ addColorStop() {} }), getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }), fillRect() { fills++; if (cv?.of) dyes++; },
    drawImage(c: { of?: string }, ...q: number[]) {
      if (cv && !c.of && q.length === 8) { cv.of ||= name(q[0], q[1], q[2], q[3]); return; }
      const [x, y, w, h] = q.length === 8 ? q.slice(4) : q; const X = x * m[0] + m[2], W = (w ?? 0) * m[0];
      out.push({ n: c.of || '', x: Math.min(X, X + W), y: y * m[1] + m[3], w: Math.abs(W), h: (h ?? 0) * m[1] });
    },
  };
  const any = new Proxy(g, { get: (t, k) => (k in t ? t[k as string] : () => {}), set: (t, k, v) => { t[k as string] = v; return true; } });
  return { g: any as unknown as CanvasRenderingContext2D, out, get fills() { return fills; } };
}
class Pic { onload: (() => void) | null = null; onerror: (() => void) | null = null; set src(_: string) { queueMicrotask(() => this.onload?.()); } }
Object.assign(globalThis, { Image: Pic, document: { createElement: () => new Cv() } });
const { HALL, JOIN, claws, crust, heap, joinOn, sides } = await import('./dugPaint.ts'), { DIG_SHEET, drawBoard, drawGoing } = await import('./pictures/digPaint.ts');
const { drawCeiling, drawFallen } = await import('./ceilingArt.ts'), { drawBow } = await import('./bowArt.ts');
const row: CeilingRow = { x: 100, y: 500, stones: 'pcp' }, him = { x: 0, y: 0 };

test('every part of both sheets lies inside its picture', () => {
  for (const [file, at] of [['dig', DIG], ['hall76', AT]] as const) {
    const b = readFileSync(new URL(`../assets/w7/${file}.webp`, import.meta.url)), i = b.indexOf('VP8X'), w = 1 + b.readUIntLE(i + 12, 3), h = 1 + b.readUIntLE(i + 15, 3);
    for (const [n, [x, y, pw, ph]] of Object.entries(at)) assert.ok(x >= 0 && y >= 0 && x + pw <= w && y + ph <= h, `${file} ${n}`);
  }
});
test('while they are not in, each says so and stamps nothing: the plain look stands', () => {
  const p = pen(); assert.equal(drawBoard(p.g, new DigGame(DIG_SHORT)), false); assert.equal(crust(p.g, 0, 0, 320, 140, 0.5, 1), false); assert.equal(drawGoing(p.g, 1, 1, 0, 0, 9, 9, 1), false);
  drawCeiling(p.g, row, kindsOf(row).map(newStone), 1, him); assert.equal(p.out.length, 0); assert.ok(p.fills > 0);
  HALL.load(); DIG_SHEET.load();
});
test('the stones in the open wear the hour, laid on once and again only when it is another; the dark behind the hall never does', async () => {
  await new Promise((r) => setTimeout(r, 5)); assert.ok(HALL.load() && DIG_SHEET.load());
  setSkyHour('w7dust'); dyes = 0; HALL.load(); const one = dyes; assert.ok(one > 0); for (let i = 0; i < 5; i++) HALL.load(); assert.equal(dyes, one);
  setSkyHour(null); HALL.load(); assert.equal(dyes, one); setSkyHour('w7dust'); HALL.load(); assert.equal(dyes, one * 2); setSkyHour(null); HALL.load();
});
test('a roof: each stone over its own place, the cracked one cracked, and gone from its place once it is down, where it lies as wide as he can stand on', () => {
  const stones = kindsOf(row).map(newStone), see = () => { const p = pen(); drawCeiling(p.g, row, stones, 1, him); return p.out; }, all = see();
  assert.deepEqual(all.map((s) => s.n === 'roofCrack'), [false, true, false]); all.forEach((s, i) => assert.ok(Math.abs(s.x + s.w / 2 - (row.x + (i + 0.5) * CEIL.w)) < 0.01 && s.y <= row.y && s.y + s.h >= row.y + CEIL.thick, `stone ${i}`));
  Object.assign(stones[1], { phase: 'breath', t: CEIL.crack / 2 }); assert.equal(see().filter((s) => s.n === 'roofGoes').length, 1);
  Object.assign(stones[1], { phase: 'open', fall: { y: 700, vy: 0, lies: true } }); assert.equal(see().length, 2);
  const p = pen(); drawFallen(p.g, 240, stones[1]); const [s] = p.out, k = fallWide(stones[1]) / 120; assert.equal(s.n, 'roofDown'); assert.ok(Math.abs(s.x + s.w / 2 - (240 + CEIL.w / 2)) < 0.01 && Math.abs(s.w - AT.roofDown[6] * k) < 0.01);
});
test('an open square of the hall: floor, roof and walls where it has them, and none where it runs on', () => {
  const of = (o: Parameters<typeof sides>[3]) => { const p = pen(); sides(p.g, 0, 0, o); return p.out.map((s) => s.n).sort(); };
  assert.deepEqual(of({ floor: true, roof: true, left: true, right: true }), ['lip', 'side', 'side', 'under']); assert.deepEqual(of({ floor: true, roof: false, left: false, right: false }), ['lip']); assert.deepEqual(of({ floor: false, roof: false, left: false, right: false }), []);
  const p = pen(); claws(p.g, 0, 0, 'roof', true); heap(p.g, 0, 0, 1); assert.deepEqual(p.out.map((s) => s.n), ['clawLit', 'clawLit', 'clawLit', 'heap1']);
});
test('beside the hall its earth goes on over the ragged edge of the ground, from the hall\'s own edge outward, never into the hall', () => {
  const v = { x0: -999, y0: 0, x1: 9999, y1: 900 }, of = (side: 'l' | 'r', x: number) => { const p = pen(); joinOn(p.g, side, x, 100, 700, 0, 0, v); return p.out; };
  const r = of('r', 2880), l = of('l', 0); assert.ok(r.length > 0 && l.length > 0);
  for (const s of r) assert.deepEqual([s.x, s.w], [2880, JOIN.wide]); for (const s of l) assert.deepEqual([s.x, s.w], [-JOIN.wide, JOIN.wide]);
  assert.equal(Math.min(...r.map((s) => s.y)), 100); assert.equal(Math.max(...r.map((s) => s.y + s.h)), 800); assert.equal(r.reduce((a, s) => a + s.h, 0), 700);
});
test('his board is laid once and stamped, and laid anew only as he digs', () => {
  const q = new DigGame(DIG_SHORT, 1), see = () => { const p = pen(); assert.ok(drawBoard(p.g, q)); assert.equal(p.out.length, 1); return p.out[0]; }, s = see();
  assert.deepEqual([s.x, s.y, s.w, s.h], [-0.5, -0.5, q.cols, q.rows]); see();
});
test('Dot\'s ribbon is one picture, no larger than its place, in the carving and in the hall', () => {
  for (const r of [0.4, 30]) { const p = pen(); drawBow(p.g, r, '#000'); assert.deepEqual(p.out.map((s) => s.n), ['bow']); assert.ok(p.out[0].w <= 2.6 * r && p.out[0].w > r, `${p.out[0].w} at ${r}`); }
});
test('a beam of old court stone is the same box as a plain one: looks only', () => {
  const put = (stone?: 'court') => { let was: Record<string, unknown> = {}; layBeam({ x0: 10, x1: 36, y: 5, thick: 400, ...(stone ? { stone } : {}) }, (p) => { was = { ...p }; return 1; }); const { stone: s, ...box } = was; return { s, box }; };
  assert.deepEqual(put().box, put('court').box); assert.deepEqual([put().s, put('court').s], [undefined, 'court']);
});
test('the old building behind a roof: its windows stand whole inside it, and none in one too narrow', async () => {
  const { HOUSE, windowsOf } = await import('./oldHouse.ts'), W = HOUSE.window;
  for (const w of [164, 318, 512, 868]) for (const h of [619, 645]) { const at = windowsOf({ x0: 0, x1: w, y0: 0, y1: h, legs: [], foot: h }); assert.equal(at.length > 0, w >= W.w + 2 * HOUSE.side, `${w}`); for (const q of at) assert.ok(q.x >= HOUSE.side - 1 && q.x + W.w <= w - HOUSE.side + 1 && q.y > 60 && q.y + W.h < h - 60, `${w} x ${h}: ${q.x}, ${q.y}`); }
});
test('no stone of the old building stands in the air: each broken one lies on stones that are left', async () => {
  const { standing } = await import('./oldHouse.ts'), { wallStones } = await import('./courtWall.ts');
  for (const [w, h, seed] of [[318, 619, 8536], [512, 645, 4354], [868, 576, 8880]] as const) {
    let k = seed; const all = wallStones(w, h, seed), left = standing(all, () => (k = (k * 9301 + 49297) % 233280) / 233280), ys = [...new Set(all.map((s) => s.y))].sort((a, b) => a - b);
    assert.ok(left.length < all.length); assert.equal(left.filter((s) => s.y >= ys[2]).length, all.filter((s) => s.y >= ys[2]).length);
    for (const s of left) { const j = ys.indexOf(s.y); if (j < 2) for (const q of all) if (q.y === ys[j + 1] && q.x < s.x + s.w - 2 && q.x + q.w > s.x + 2) assert.ok(left.includes(q), `${w} x ${h}: ${s.x}, ${s.y}`); }
  }
});
test('7-6: whatever hangs over his road stands on something: a leg under it on ground, or rock beside it', async () => {
  const { level76Layout } = await import('./direct/level76.ts'), { thickOf } = await import('./beam.ts'), { LEG } = await import('./oldHouse.ts');
  for (const set of ['normal', 'easy'] as const) {
    const L = level76Layout(set), floors = L.beats.flatMap((b) => b.floors ?? []), beams = L.beats.flatMap((b) => b.beams ?? []), houses = L.beats.flatMap((b) => b.houses ?? []), legs = houses.flatMap((h) => h.legs.map((x) => ({ x, top: h.y1, foot: h.foot, deep: h.deep })));
    for (const q of legs) if (!q.deep) assert.ok(floors.some((f) => Math.abs(f.y - q.foot) < 1 && f.x0 <= q.x - LEG.w / 2 && f.x1 >= q.x + LEG.w / 2), `${set}: the column at ${q.x} stands on no floor at ${q.foot}`);
    const under = (x0: number, x1: number, y: number) => legs.some((q) => q.x > x0 - 8 && q.x < x1 + 8 && Math.abs(q.top - y) < 60);
    for (const b of beams) if (thickOf(b) > 60) assert.ok(under(b.x0, b.x1, b.y + thickOf(b)), `${set}: the wall at ${b.x0} hangs`);
    for (const f of floors) if (f.thin && f.x1 - f.x0 < 60) assert.ok(under(f.x0, f.x1, f.y + f.thin), `${set}: the wall at ${f.x0} hangs`);
    for (const h of houses) assert.ok(h.legs.length ? h.foot > h.y1 : floors.some((f) => Math.abs(f.y - h.y1) < 1 && f.x0 <= h.x0 && f.x1 >= h.x1), `${set}: the building at ${h.x0}`);
  }
});
test('what these two paint behind him they paint behind the flags too', async () => {
  const { COURT_WALL_PIECE } = await import('./pieces/courtWallPiece.ts'), { DugHallPiece } = await import('./pieces/dugHallPiece.ts'), { seenAfter } = await import('./pieces/index.ts');
  const wall = COURT_WALL_PIECE.start({ platforms: [{ id: 1, x: 0, y: 0, width: 100, height: 100, type: 'solid', stone: 'court' }] } as never, {} as never)!;
  assert.equal(seenAfter([wall]), 'back'); assert.ok(/readonly paintsOver = 'back'/.test(readFileSync(new URL('./pieces/dugHallPiece.ts', import.meta.url), 'utf8')) && DugHallPiece);
});
test('every carving stands on its ground: a low one no higher over it than a whole one (7-6, its first)', async () => {
  const { PicturePiece, WALL } = await import('./pieces/picturePiece.ts');
  for (const [cols, rows] of [[9, 9], [9, 6], [6, 9]]) { const r = PicturePiece.rect({ row: { x: 500, floor: 1000 }, game: { cols, rows } } as never); assert.equal(1000 - r.y - r.h, WALL.up - WALL.long / 2, `${cols} by ${rows}`); }
});
