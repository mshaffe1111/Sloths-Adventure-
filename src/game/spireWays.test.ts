/**
 * WHERE TO CLIMB AND WHAT STOPS HIM, SEEN (ENG-SPIREFOOT 2; Matt on the live 4-9, 12-22: "Dont know where to climb", the bridges not drawn
 * right): what a turning spire's level lays is on the screen. The engine's own spire frame (engine.ts renderSpire) on a canvas that writes
 * every picture down where it lands, over the real 4-9, both settings:
 *   - every climb (the ways up and the back-up ways) is drawn, from over the ledge it leads to down to the ledge it stands on, where he takes it
 *     (spire/spireClimb.ts);
 *   - every wall (a pillar, a door's buttress) is drawn over the whole of what stops him, standing on the ledge he meets it on, its foot stone
 *     over that ledge's front (spire/spireArt.ts spireColumns);
 *   - the ledges are drawn as they are walked: pieces on one floor that meet are one ledge, no drawn end but where the floor ends, and an end's
 *     stone goes on from the ledge's own (lipAt);
 *   - at the tower's edge a wall is the same stone seen from the side, from the rock out to its face, its cap and foot in profile, on the ledge's
 *     own end; and no lit hair of its front down that edge;
 *   - the painted backdrop's foot is in cloud, wherever he is on the spire and in both shapes (spire/spireFoot.ts drawFarCloud);
 *   - the look down near the top shows the rings he climbed, and in play no ring is drawn where no floor is;
 *   - each ring has a face of its own, built into the wall (SpireSpec.faces): at least two big things and nothing the tower has twice (but the
 *     carved course), all of it between that ring's floor and the next ring's slab, never across a door, in the tower's own skin and under every
 *     ledge, wall and way up; and the painted wall's stones are not the same from one ring to the next;
 *   - the fern's deck is as long as its gap at any length (spire/spireFern.ts).
 * Plants (reference/qa-reports/ENG-SPIREFOOT-2/logs/plants.txt): the climbs not drawn; one climb left out; the walls not drawn; a wall that
 * runs on down past its ledge; the feet left out; a ledge cut at a pillar.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import type { SpireSpec } from './spire/spire.ts';
import type { Platform, Vine } from './types.ts';

/** a canvas that remembers which pictures were laid on it, and each where (from: its own px; to: the canvas's) */
class Cv {
  width = 0; height = 0; style = {};
  from = new Set<string>();
  log: Array<{ of: string; from: number[]; to: number[]; at: number }> = [];
  getContext() {
    const cv = this;
    return new Proxy({}, { set: () => true, get: (_t, k) => {
      if (k === 'drawImage') return (im: { src?: string; from?: Set<string> }, ...a: number[]) => { if (im?.src) cv.from.add(im.src); for (const f of im?.from ?? []) cv.from.add(f); if (im?.src && a.length === 8) cv.log.push({ of: im.src, from: a.slice(0, 4), to: a.slice(4), at: cv.log.length }); };
      if (k === 'getImageData') return (_x: number, _y: number, w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4).fill(255) });
      if (k === 'measureText') return () => ({ width: 10 });
      if (k === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
      return () => ({ addColorStop() {} });
    } });
  }
}
const SIZE: Array<[string, number, number]> = [['mist-band', 1321, 384], ['spire-wall', 718, 720], ['crown-band', 1424, 427], ['her-ledge', 1077, 390], ['lip-mid', 480, 92], ['lip-cap', 48, 92], ['climb-ladder', 168, 517], ['buttress', 440, 720], ['w4-49/faces', 2040, 1272], ['fern-deck', 456, 116]];
const imgs: Array<{ src: string; onload?: () => void }> = [];
(globalThis as { Image?: unknown }).Image = class {
  src = ''; onload?: () => void; decoding = ''; complete = false;
  constructor() { imgs.push(this as never); }
  get naturalWidth() { return SIZE.find(([n]) => this.src.includes(n))?.[1] ?? 100; }
  get naturalHeight() { return SIZE.find(([n]) => this.src.includes(n))?.[2] ?? 100; }
  get width() { return this.naturalWidth; }
  get height() { return this.naturalHeight; }
  addEventListener() {}
};
(globalThis as { HTMLCanvasElement?: unknown }).HTMLCanvasElement = Cv;
(globalThis as unknown as { document: { createElement: unknown } }).document.createElement = () => new Cv();
const load = () => imgs.filter((i) => i.src.includes('w4-49') || i.src.includes('mist-band')).forEach((i) => i.onload?.());

/** a picture as it landed (screen px): the files it is made of, its box, the box's lift at its two sides, and when */
interface Laid { of: string; w: number; h: number; x0: number; x1: number; y0: number; y1: number; at: number; /** the px of it drawn, and the canvas itself */ from?: number[]; im?: Cv }
function screen() {
  let m = [1, 0, 0, 1, 0, 0];
  const laid: Laid[] = [], stack: number[][] = [];
  const ctx = new Proxy({ canvas: { width: 880, height: 1904 } } as Record<string | symbol, unknown>, { set: () => true, get: (t, k) => {
    if (k === 'canvas') return t.canvas;
    if (k === 'save') return () => { stack.push(m); };
    if (k === 'restore') return () => { m = stack.pop() ?? m; };
    if (k === 'setTransform') return (...a: number[]) => { m = a.length === 6 ? a : [1, 0, 0, 1, 0, 0]; };
    if (k === 'getTransform') return () => ({ a: m[0], b: m[1], c: m[2], d: m[3], e: m[4], f: m[5] });
    if (k === 'translate') return (x: number, y: number) => { m = [m[0], m[1], m[2], m[3], m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; };
    if (k === 'scale') return (x: number, y: number) => { m = [m[0] * x, m[1] * x, m[2] * y, m[3] * y, m[4], m[5]]; };
    if (k === 'measureText') return () => ({ width: 10 });
    if (k === 'drawImage') return (im: { src?: string; from?: Set<string>; width: number; height: number }, ...a: number[]) => {
      const d = a.length === 8 ? a.slice(4) : a.length === 2 ? [...a, im.width, im.height] : a, [x, y, w, h] = d;
      const xs = [x, x + w].map((q) => m[0] * q + m[4]), ys = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([q, r]) => m[1] * q + m[3] * r + m[5]);
      laid.push({ of: im.src ?? [...(im.from ?? [])].join(' '), w: im.width, h: im.height, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), at: laid.length, ...(a.length === 8 ? { from: a.slice(0, 4) } : {}), ...(im instanceof Cv ? { im } : {}) });
    };
    return () => ({ addColorStop() {} });
  } });
  return { ctx: ctx as unknown as CanvasRenderingContext2D, laid };
}

const { RealPlay } = await import('./realPlay.ts');
const { setDifficulty } = await import('./difficulty.ts');
const { drawnLedges, lipAt, spireColumns, COURSE, LEDGE_FACE, SPIRE_TILT, WALL_H } = await import('./spire/spireArt.ts');
const { FACES } = await import('./spire/spireFacesData.ts');
const { circ, stripU } = await import('./spire/spire.ts');
const { DOOR } = await import('./spire/spireDoor.ts');
const { FERN, fernParts } = await import('./spire/spireFern.ts');
const { stripsFoot } = await import('./scenery.ts');
const { PORTRAIT_VIEW_W, WORLD_VIEW_H } = await import('./cameraFollow.ts');
const { WORLDS_DATA } = await import('./worldsData.ts');

const K = 2, VW = 440, VH = 952;
interface Eng { spire: SpireSpec; vines: Vine[]; platforms: Platform[]; camera: { x: number; y: number; viewportWidth: number; viewportHeight: number }; zoom: number; panelLook: unknown;
  renderSpire(ctx: CanvasRenderingContext2D, dpr: number, world: unknown, s: SpireSpec): void }
/** the engine's own spire frame with flat (x, y) in the middle of an upright phone's view */
function frame(e: Eng, x: number, y: number, vw = VW, vh = VH): Laid[] {
  Object.assign(e.camera, { x: x - vw / 2, y: y - vh / 2, viewportWidth: vw, viewportHeight: vh });
  e.zoom = 1;
  const go = () => { const s = screen(); s.ctx.setTransform(K, 0, 0, K, 0, 0); e.renderSpire(s.ctx, K, WORLDS_DATA.find((w) => w.id === 4)!, e.spire); return s.laid; };
  // (asks for the pictures; and from a step to its side, so the frame looked at is one that turns the tower)
  e.camera.x -= 7;
  go();
  load();
  go();
  e.camera.x += 7;
  return go();
}
const stage = (s: 'normal' | 'easy') => { setDifficulty(s); try { return new RealPlay('4-9', 1).e as unknown as Eng; } finally { setDifficulty('normal'); } };
/** how high a point at the ledges' fronts is lifted at the turn a (world px), and where it is across the view (screen px) */
const lift = (e: Eng, a: number) => (e.spire.r + e.spire.depth) * (1 - Math.cos(a)) * Math.sin(SPIRE_TILT), at = (e: Eng, a: number) => (VW / 2 + (e.spire.r + e.spire.depth) * Math.sin(a)) * K;

for (const s of ['normal', 'easy'] as const) {
  const e = stage(s);
  test(`${s}: every climb on 4-9 is drawn, from over the ledge it leads to down to the ledge it stands on`, () => {
    const climbs = e.vines.filter((v) => v.vineType === 'tree_climb');
    assert.ok(climbs.length >= 7, `${climbs.length} climbs laid`);
    for (const v of climbs) {
      const mid = (v.topY + v.bottomY!) / 2, laid = frame(e, v.x, mid).filter((l) => l.of.includes('climb-ladder'));
      const here = laid.filter((l) => l.x0 < VW * K / 2 + 40 && l.x1 > VW * K / 2 - 40);
      assert.ok(here.length > 0, `the climb at ${v.x} (${v.topY}..${v.bottomY}) is not drawn`);
      const y = (w: number) => (w - mid + VH / 2) * K, x0 = Math.min(...here.map((l) => l.x0)), x1 = Math.max(...here.map((l) => l.x1));
      assert.ok(x1 - x0 >= 60 * K, `the climb at ${v.x} drawn ${(x1 - x0) / K} px wide`);
      for (const l of here) assert.ok(l.y0 <= y(v.topY) && l.y1 >= y(v.bottomY!) - 1, `the climb at ${v.x} drawn ${l.y0}..${l.y1}, its ledges at ${y(v.topY)} and ${y(v.bottomY!)}`);
    }
  });

  test(`${s}: every wall is drawn whole, standing on the ledge he meets it on, its foot over the ledge's front`, () => {
    const walls = e.platforms.filter((p) => p.type !== 'fragile' && p.width <= 100 && p.height > 120), cols = spireColumns(e.platforms);
    assert.ok(walls.length >= 20 && cols.length === walls.length, `${walls.length} walls laid, ${cols.length} drawn`);
    for (const w of walls) {
      const c = cols.find((q) => q.x === w.x && q.y === w.y)!;
      // (the ledge he meets it on: the highest floor under its top that comes up to one of its sides)
      const meets = e.platforms.filter((p) => p !== w && !walls.includes(p) && p.type !== 'fragile' && p.y > w.y + 120 && p.x <= w.x + w.width + 2 && p.x + p.width >= w.x - 2).map((p) => p.y);
      assert.equal(c.floor, meets.length ? Math.min(...meets) : null, `the wall at ${w.x}: its ledge`);
      if (c.floor === null) continue;
      const mid = (c.floor + w.y) / 2, x = w.x + w.width / 2, all = frame(e, x, mid), laid = all.filter((l) => l.of.includes('buttress') && Math.abs((l.x0 + l.x1) / 2 - VW * K / 2) < 60 * K), y = (q: number) => (q - mid + VH / 2) * K;
      const shaft = laid.filter((l) => l.w === 150), foot = laid.filter((l) => l.w === 180), cap = laid.filter((l) => l.w === 196);
      assert.ok(shaft.length && foot.length && cap.length, `the wall at ${w.x}: ${shaft.length} shaft, ${foot.length} foot, ${cap.length} cap pieces drawn`);
      const top = Math.min(...cap.map((l) => l.y0)), end = Math.max(...shaft.map((l) => l.y1)), x0 = Math.min(...shaft.map((l) => l.x0)), x1 = Math.max(...shaft.map((l) => l.x1));
      // (its top: his way is stopped there; or, under a ledge it carries, inside that ledge's front)
      assert.ok(top <= y(w.y + (c.free ? 0 : LEDGE_FACE.h)) + 1 && Math.abs(end - y(c.floor)) <= 3 * K, `the wall at ${w.x}: drawn ${top}..${end}, it stands ${y(w.y)}..${y(c.floor)}`);
      const h = (w.width / 2) / e.spire.r;
      assert.ok(x0 <= at(e, -h) + 2 && x1 >= at(e, h) - 2, `the wall at ${w.x}: drawn ${x0}..${x1} across, it is ${at(e, -h)}..${at(e, h)}`);
      const fronts = all.filter((l) => l.of.includes('ledge-lip') && l.y0 <= y(c.floor!) && l.y1 >= y(c.floor!));
      assert.ok(foot.every((l) => l.y1 >= y(c.floor!) - lift(e, 0.35) * K - 1 && l.y1 <= y(c.floor!) + 9 * K), `the wall at ${w.x}: its foot ends at ${foot.map((l) => l.y1.toFixed(0))}, the ledge at ${y(c.floor)}`);
      assert.ok(fronts.length > 0 && Math.min(...foot.map((l) => l.at)) > Math.max(...fronts.map((l) => l.at), ...shaft.map((l) => l.at)), `the wall at ${w.x}: its foot stands over the ledge's front (${fronts.length} fronts)`);
    }
  });

  test(`${s}: at the tower's edge a wall is stone seen from the side, seated on its ledge's end`, () => {
    for (const c of spireColumns(e.platforms).filter((q) => q.floor !== null)) for (const way of [1, -1]) {
      // (its near side 85 degrees round, right then left)
      const edge = way > 0 ? c.x : c.x + c.width, a = way * 1.484, mid = (c.floor! + c.y) / 2, laid = frame(e, edge - a * e.spire.r, mid), y = (q: number) => (q - mid + VH / 2) * K;
      const xw = (VW / 2 + e.spire.r * Math.sin(a)) * K, xf = at(e, a), near = (l: Laid) => l.x1 > Math.min(xw, xf) - 12 && l.x0 < Math.max(xw, xf) + 12, up = lift(e, a) * K;
      const mine = laid.filter((l) => l.of.includes('buttress') && near(l)), side = mine.filter((l) => l.w === 70), prof = mine.filter((l) => l.w === 78);
      assert.ok(side.length > 0 && prof.length >= 2, `the wall at ${c.x}, side on: ${side.length} side, ${prof.length} cap and foot pieces`);
      const x0 = Math.min(...side.map((l) => l.x0)), x1 = Math.max(...side.map((l) => l.x1)), y1 = Math.max(...side.map((l) => l.y1));
      assert.ok(Math.abs(x0 - Math.min(xw, xf)) <= 1 && Math.abs(x1 - Math.max(xw, xf)) <= 1, `the wall at ${c.x}, side on: ${x0}..${x1}, from the rock ${xw} to its face ${xf}`);
      assert.ok(y1 >= y(c.floor!) - up - 1 && Math.max(...prof.map((l) => l.y1)) >= y(c.floor!) - up, `the wall at ${c.x}, side on: ends at ${y1}, its ledge at ${y(c.floor!) - up}`);
      assert.deepEqual(mine.filter((l) => [150, 180, 196].includes(l.w) && Math.abs(l.x0 - xf) < 8 * K && l.x1 - l.x0 < 2), [], `the wall at ${c.x}, side on: a hair of its front down its edge`);
      // (the ledge under it: its front, its own end, or the ring behind it)
      assert.ok(laid.some((l) => l.of.includes('ledge-lip') && near(l) && l.y0 <= y(c.floor!) - up + 9 * K && l.y1 >= y(c.floor!) - up), `the wall at ${c.x}, side on: no ledge under it`);
    }
  });

  test(`${s}: a ledge's end at the tower's edge is a slab standing out of it, from the rock to its front`, () => {
    for (const l of drawnLedges(e.platforms, e.spire.herLedge)) for (const [x, way] of [[l.x, 1], [l.x + l.width, -1]] as const) {
      const a = way * 1.4, xw = (VW / 2 + e.spire.r * Math.sin(a)) * K, xf = at(e, a), y = (VH / 2 - lift(e, a)) * K;
      const end = frame(e, x - a * e.spire.r, l.y).filter((q) => q.of.includes('ledge-lip') && q.w === e.spire.depth * K && Math.abs(q.x0 - Math.min(xw, xf)) <= 1 && Math.abs(q.x1 - Math.max(xw, xf)) <= 1 && q.y0 <= y && q.y1 >= y + 30 * K);
      assert.ok(end.length > 0, `the ledge ${l.x}..${l.x + l.width} at y ${l.y}: its end at ${x} is not drawn from the side`);
      // (and nearer the front, where the end is the front's own round stone, there is no loose square beside it)
      const b = way * 0.6, loose = frame(e, x - b * e.spire.r, l.y).filter((q) => q.of.includes('ledge-lip') && q.w === e.spire.depth * K && Math.abs(q.x0 - Math.min((VW / 2 + e.spire.r * Math.sin(b)) * K, at(e, b))) <= 1);
      assert.deepEqual(loose, [], `the ledge ${l.x}..${l.x + l.width} at y ${l.y}: a loose square by its end at ${x}`);
    }
  });

  test(`${s}: the painted backdrop ends in cloud, in both shapes, at every height of the spire`, () => {
    for (const [vw, vh] of [[440, 952], [1169, 540]]) for (let k = 0; k <= 7; k++) for (const x of [900, 1200, 1500]) {
      const y0 = e.spire.ringY - k * e.spire.ringH, laid = frame(e, x + k * 5000, y0, vw, vh), foot = stripsFoot(4, y0 - vh / 2, vh, vh > vw ? (WORLD_VIEW_H * vw) / PORTRAIT_VIEW_W : vh) * K;
      // (what is drawn there outside the rock, which hides the rest: the far bank, or the near one in front of it)
      const cloud = laid.filter((l) => l.of.includes('mist-band') && l.y0 < foot && l.y1 > foot + 4);
      for (let q = 4; q < vw * K; q += 20) if (Math.abs(q / K - vw / 2) > e.spire.r - 2) assert.ok(foot >= vh * K || cloud.some((l) => l.x0 <= q && l.x1 >= q), `ring ${k}, ${vw}x${vh}: the backdrop's foot (${foot.toFixed(0)}) bare at ${q}`);
    }
  });

  test(`${s}: the look down near the top shows every ring he climbed; in play no ring is drawn where no floor is`, () => {
    const row = (e as unknown as { currentStage: { looks: Array<{ x0: number; x1: number; floor: number }> } }).currentStage.looks[0], x = (row.x0 + row.x1) / 2, sp = e.spire;
    const rings = (look: boolean) => { const out: number[] = []; for (let y = sp.ringY; y > row.floor; y -= sp.ringH) {
      e.panelLook = look ? { t: 1 } : null;
      const l = frame(e, x, y).filter((q) => q.of.includes('ledge-lip') && q.w > 200 && q.y0 <= (VH / 2) * K && q.y1 >= (VH / 2 + 30) * K && q.x0 <= at(e, -1.2) && q.x1 >= at(e, 1.2));
      if (l.length) out.push(y);
    } e.panelLook = null; return out; };
    const all: number[] = [];
    for (let y = sp.ringY; y > row.floor; y -= sp.ringH) all.push(y);
    assert.deepEqual(rings(true), all, 'the rings drawn as he looks down');
    const floors = [...new Set(e.platforms.filter((p) => p.x <= x - 150 && p.x + p.width >= x + 150 && p.y > row.floor).map((p) => p.y))].sort((a, b) => b - a);
    assert.deepEqual(rings(false), floors, 'the rings drawn there in play: only those with a floor');
  });

  test(`${s}: the ledges are drawn as they are walked: one piece where the floors meet, an end only where the floor ends or a wall stands`, () => {
    const cols = spireColumns(e.platforms), drawn = drawnLedges(e.platforms, e.spire.herLedge), solid = e.platforms.filter((p) => p.type !== 'fragile' && !(p as { art?: unknown }).art);
    const covered = (x: number, y: number) => solid.some((p) => p.y === y && x >= p.x && x <= p.x + p.width) || cols.some((c) => c.floor === y && x >= c.x && x <= c.x + c.width);
    for (const l of drawn) {
      const own = e.platforms.find((p) => p.type === 'fragile' && p.x === l.x && p.y === l.y);
      if (own) { assert.equal(own.width, l.width); continue; }
      for (let x = l.x; x <= l.x + l.width; x += 5) assert.ok(covered(x, l.y), `a ledge drawn at ${x}, y ${l.y}: nothing there to stand on`);
      assert.ok(!covered(l.x - 3, l.y) && !covered(l.x + l.width + 3, l.y), `the ledge ${l.x}..${l.x + l.width} at y ${l.y} is drawn cut, the floor goes on`);
    }
    // (and none is left out: every solid floor is under a drawn ledge, a wall's own top or her ledge's painting)
    const her = e.spire.herLedge!;
    for (const p of solid) for (const x of [p.x + 1, p.x + p.width / 2, p.x + p.width - 1]) assert.ok(drawn.some((l) => l.y === p.y && x >= l.x && x <= l.x + l.width) || cols.some((c) => c.free && c.y === p.y && c.x === p.x) || (p.y === her.y && x >= her.x0 && x <= her.x1), `the floor at ${x}, y ${p.y} is not drawn`);
  });
}

/** what a child may think he can go through */
const OPEN = ['gapDark', 'gapSky', 'windowTwin', 'windowBarred', 'slit', 'grate', 'nestHole', 'stoneOut', 'stoneOutFern'];
test('each ring has a face of its own: two big things or more, none of them twice on the tower, over its own floor and under the next, clear of the doors', () => {
  const s = stage('normal').spire, c = circ(s), seen = new Set<string>(), rows = new Map<number, number>();
  for (const f of s.faces!) {
    const [, , w, h] = FACES[f.art].map((q) => q / 2), k = Math.floor((s.ringY - f.y) / s.ringH), floor = s.ringY - k * s.ringH;
    if (f.art !== 'carvedCourse') { assert.ok(!seen.has(f.art), `${f.art} is on the tower twice`); seen.add(f.art); }
    assert.ok(f.y + h / 2 <= floor && f.y - h / 2 >= floor - s.ringH + LEDGE_FACE.h - 4, `ring ${k}'s ${f.art}: ${floor - f.y - h / 2}..${floor - f.y + h / 2} px over its floor; the next slab hangs to ${s.ringH - LEDGE_FACE.h}`);
    if (h >= 140 && w >= 100) rows.set(k, (rows.get(k) ?? 0) + 1);
    // (the carved course runs behind them, as a course of the wall does)
    if (f.art !== 'carvedCourse') for (const d of s.doors!) for (const x of [d.x, d.to]) if (x !== null && d.y === floor) {
      const off = Math.abs(((((stripU(s, x) - f.u + c / 2) % c) + c) % c) - c / 2);
      assert.ok(off >= w / 2 + DOOR.w / 2, `ring ${k}'s ${f.art} stands ${off.toFixed(0)} px from a door's middle: it is ${w} wide`);
      // (one you can see through is never taken for a door: a body's width from it at least, its sill well over the ledge)
      if (OPEN.includes(f.art)) assert.ok(off - w / 2 - DOOR.w / 2 >= 48, `ring ${k}'s ${f.art} is ${(off - w / 2 - DOOR.w / 2).toFixed(0)} px from a door: a child would try it`);
    }
    if (OPEN.includes(f.art)) assert.ok(floor - f.y - h / 2 >= 44, `ring ${k}'s ${f.art}: its sill is ${(floor - f.y - h / 2).toFixed(0)} px over the ledge`);
  }
  for (let k = 0; k <= 6; k++) assert.ok((rows.get(k) ?? 0) >= (k === 3 ? 1 : 2), `ring ${k}: ${rows.get(k) ?? 0} big things`);
  // (the wall's stones: a ring apart, and two, is never a whole number of the painting's repeat)
  for (const n of [1, 2]) assert.ok((n * s.ringH) % WALL_H >= COURSE && WALL_H - ((n * s.ringH) % WALL_H) >= COURSE, `ring ${n} over: the same stones`);
});

test("what is built into the wall is in the tower's skin, each whole and once at its place, and the skin is laid with it there, under every ledge, wall and way up", () => {
  const e = stage('normal'), s = e.spire, c = circ(s);
  let fronts = 0;
  for (const f of s.faces!) {
    const x = s.x0 + 6 * c + f.u, laid = frame(e, x, f.y), mine = laid.filter((l) => l.of.includes('spire-wall') && l.w > 1500 && l.h !== 427), [sx, sy, sw, sh] = FACES[f.art], X = (VW / 2) * K, Y = (VH / 2) * K;
    // (the slice in the middle of the view, where the piece's middle has to be: the px of the skin that lands there; of two parts the later)
    const here = mine.filter((l) => l.x0 <= X && l.x1 > X && l.y0 <= Y && l.y1 > Y).at(-1);
    assert.ok(here, `${f.art}: no wall at its place`);
    const px = here.from![0] + ((X - here.x0) / (here.x1 - here.x0)) * here.from![2], py = here.from![1] + ((Y - here.y0) / (here.y1 - here.y0)) * here.from![3];
    const set = here.im!.log.filter((q) => q.of.includes('w4-49/faces') && q.from[0] === sx && q.from[1] === sy && q.from[2] === sw && q.from[3] === sh), at = set.filter((q) => Math.abs(q.to[0] + sw / 2 - px) <= 3 && Math.abs(q.to[1] + sh / 2 - py) <= 6);
    assert.equal(at.filter((q) => q.to[2] === sw && q.to[3] === sh).length, 1, `${f.art}: ${at.length} at its place (${px.toFixed(0)}, ${py.toFixed(0)}); it is at ${JSON.stringify(set.map((q) => q.to))}`);
    // (and no wall is laid over it in the skin)
    assert.ok(here.im!.log.every((q) => q.of.includes('w4-49/faces') || q.at < at[0].at), `${f.art}: the wall is laid over it`);
    const walls = laid.filter((l) => l.of.includes('spire-wall') && !l.of.includes('crown-band'));
    const over = laid.filter((l) => l.of.includes('ledge-lip') || l.of.includes('climb-ladder') || l.of.includes('buttress')), Z = (a: number) => (VW / 2 + s.r * Math.sin(a)) * K;
    fronts += over.length;
    assert.ok(over.every((l) => l.at > Math.max(...walls.map((q) => q.at)) || l.x1 <= Z(-Math.PI / 2) + 1 || l.x0 >= Z(Math.PI / 2) - 1), `${f.art}: drawn over a ledge, a wall or a ladder`);
  }
  assert.ok(fronts > 50, `${fronts} ledges, walls and ladders looked at`);
});

test('a ledge of any length: its picture runs on with no stretch past a third, its middle whole from joint to joint, its caps at its ends', () => {
  const out = { u: 0, per: 0, end: 0 };
  for (const w of [70, 120, 150, 200, 260, 288, 340, 415, 528, 600, 777, 1300]) {
    let d = 0, parts = 0;
    while (d < w - 1e-6) {
      lipAt(d, w, out);
      assert.ok(out.end > d + 1e-6 && ++parts < 40, `${w}: stuck at ${d}`);
      assert.ok(out.per / 2 > 0.72 && out.per / 2 < 1.4, `${w}: at ${d} drawn at ${(out.per / 2).toFixed(2)} of its size`);
      // (each part ends inside the sheet: 48 + 480 + 48 px)
      assert.ok(out.u >= -1e-6 && out.u + (out.end - d) * out.per <= 576 + 0.5, `${w}: at ${d} runs off its picture`);
      if (d === 0) assert.equal(out.u, 0, `${w}: begins with its end stone`);
      if (Math.abs(out.end - w) < 1e-6) assert.ok(Math.abs(out.u + (w - d) * out.per - 576) < 0.5, `${w}: ends with its end stone`);
      d = out.end;
    }
  }
});

test("the fern's deck: whole lengths of leaf at near its own size, for every gap 4-9 has and any other", () => {
  for (let w = 300; w <= 900; w += 20) {
    const len = Math.round((w + 2 * FERN.rest) * FERN.px), { n, step } = fernParts(len), own = FERN.tile[1] - FERN.over;
    assert.ok(n >= 1 && Math.abs(FERN.root + n * step + FERN.tip[1] - len) < 1e-6, `${w}: its parts add up to its length`);
    assert.ok(step / own > 0.74 && step / own < 1.35, `${w}: a length of leaf drawn at ${(step / own).toFixed(2)}`);
  }
});
