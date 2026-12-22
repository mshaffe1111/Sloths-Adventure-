/**
 * R-165.659 (KIT-W3a-ai 12-01; ENG-W3DARK-b on the merged World 3 line): a stacked tower's lower banks are DRAWN, not buried under the
 * soil of the banks over them. Found on 3-1's down tower on the World 3 line before main merged in: drawGround painted each bank's soil
 * down to the bottom of the view (protoArt.ts drawBankArt via soilOutline: bottom = max(foot, viewBottom)), lowest first, so every bank
 * higher up the same column painted its soil over the lip and the deep bank under it: Pokey stood on air at 3-1's sky lip. Main's
 * R-165.441 (FIX-SOIL-b soilHangs: a bank with his height of open space over a lower bank under it stops its soil at its own bottom over
 * a painted underside) is that rule for every stage; it reached the World 3 line with the merge of release 0.10.5 (t-eng-main31). This
 * judges the ground's own draw calls (a canvas that records every image and fill with the clip in force when it was drawn,
 * groundStack.test.ts's recorder), on a hand-built tower shaped like 3-1's (World 3's painted ground, one tall view over all three):
 *   1. the room for him over the lip and over the deep floor is covered by no soil, and nothing reaching down from higher than a lip's
 *      own art is drawn over the lip itself (its top, 20 over and 12 under it: the stopgap's still showed that band buried);
 *   2. every bank's own earth is still drawn under its top (the fix is a stop, not a hole);
 *   3. a horizontal stage is untouched: its floor's soil still runs on down out of sight (no bank is over another).
 * RED on the line before the merge (0cf2f2622: 1 fails with the upper banks' soil over both lower tops); GREEN here.
 *   npx tsx --test src/game/towerGround.test.ts
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';

// (every sheet arrives the moment it is asked for: the painters decide as they do once the art is in. Set before the game loads.)
(globalThis as Record<string, unknown>).Image = class {
  onload: null | (() => void) = null;
  onerror: null | (() => void) = null;
  width = 1; height = 1; naturalWidth = 1; naturalHeight = 1; complete = true;
  set src(_u: string) { this.onload?.(); }
  decode() { return { then: (ok: () => void) => ok() }; }
};

const { drawProtoScene, protoArtReady, setGroundLook, setGroundPaint, setKitWorld } = await import('./protoArt.ts');
type Platform = import('./types.ts').Platform;
type Pt = [number, number];

/** a 2D context that keeps, for every image and rect it fills, the box filled and the clips in force (groundStack.test.ts's recorder) */
class RecordingCtx {
  draws: Array<{ box: [number, number, number, number]; clips: Array<{ polys: Pt[][]; evenodd: boolean }> }> = [];
  private m = [1, 0, 0, 1, 0, 0];
  private clips: Array<{ polys: Pt[][]; evenodd: boolean }> = [];
  private stack: Array<{ m: number[]; n: number; s: Record<string, unknown> }> = [];
  private path: Pt[][] = [];
  off = false;
  fillStyle: unknown = '#000'; strokeStyle: unknown = '#000'; globalAlpha = 1; globalCompositeOperation = 'source-over'; lineWidth = 1;
  filter = 'none'; imageSmoothingEnabled = true; imageSmoothingQuality = 'high'; lineCap = 'butt'; lineJoin = 'miter'; font = '10px x';
  shadowBlur = 0; shadowColor = 'transparent'; textAlign = 'left'; textBaseline = 'alphabetic';
  private tp(x: number, y: number): Pt { const m = this.m; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  // (save and restore carry the whole drawing state a real canvas keeps (HTML spec), not only the transform and the clip: groundStack.test's
  //  copy of this recorder let a draw's `globalAlpha *= k` compound past its restore (ENG-STACKSEAM))
  private static readonly STATE = ['fillStyle', 'strokeStyle', 'globalAlpha', 'globalCompositeOperation', 'lineWidth', 'filter', 'imageSmoothingEnabled', 'imageSmoothingQuality', 'lineCap', 'lineJoin', 'font', 'shadowBlur', 'shadowColor', 'textAlign', 'textBaseline'] as const;
  save() { this.stack.push({ m: [...this.m], n: this.clips.length, s: Object.fromEntries(RecordingCtx.STATE.map((k) => [k, this[k]])) }); }
  restore() { const s = this.stack.pop(); if (s) { this.m = s.m; this.clips.length = s.n; Object.assign(this, s.s); } }
  setTransform(a: number | DOMMatrix, b = 0, c = 0, d = 1, e = 0, f = 0) { this.m = typeof a === 'number' ? [a, b, c, d, e, f] : [1, 0, 0, 1, 0, 0]; }
  resetTransform() { this.m = [1, 0, 0, 1, 0, 0]; }
  transform(a: number, b: number, c: number, d: number, e: number, f: number) {
    const m = this.m;
    this.m = [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * d, m[1] * c + m[3] * d, m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
  }
  translate(x: number, y: number) { this.transform(1, 0, 0, 1, x, y); }
  scale(x: number, y: number) { this.transform(x, 0, 0, y, 0, 0); }
  rotate(r: number) { this.transform(Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0); }
  beginPath() { this.path = []; }
  moveTo(x: number, y: number) { this.path.push([this.tp(x, y)]); }
  lineTo(x: number, y: number) { if (!this.path.length) this.path.push([]); this.path[this.path.length - 1].push(this.tp(x, y)); }
  quadraticCurveTo(_cx: number, _cy: number, x: number, y: number) { this.lineTo(x, y); }
  bezierCurveTo(_a: number, _b: number, _c: number, _d: number, x: number, y: number) { this.lineTo(x, y); }
  closePath() {}
  rect(x: number, y: number, w: number, h: number) { this.path.push([this.tp(x, y), this.tp(x + w, y), this.tp(x + w, y + h), this.tp(x, y + h)]); }
  arc(x: number, y: number, r: number) { this.path.push(Array.from({ length: 12 }, (_, i) => this.tp(x + r * Math.cos((i * Math.PI) / 6), y + r * Math.sin((i * Math.PI) / 6)))); }
  ellipse(x: number, y: number, rx: number, ry: number) { this.path.push(Array.from({ length: 12 }, (_, i) => this.tp(x + rx * Math.cos((i * Math.PI) / 6), y + ry * Math.sin((i * Math.PI) / 6)))); }
  clip(rule?: string) { this.clips.push({ polys: this.path.map((p) => [...p]), evenodd: rule === 'evenodd' }); }
  private box(x: number, y: number, w: number, h: number) {
    if (this.off) return;
    const quad = [this.tp(x, y), this.tp(x + w, y), this.tp(x + w, y + h), this.tp(x, y + h)];
    const xs = quad.map((q) => q[0]), ys = quad.map((q) => q[1]);
    this.draws.push({ box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], clips: [...this.clips] });
  }
  drawImage(_img: unknown, ...a: number[]) {
    if (a.length === 2) return; // (no size: an image drawn at its own size, never the soil)
    const [x, y, w, h] = a.length === 4 ? a : a.slice(4);
    this.box(x, y, w, h);
  }
  fillRect(x: number, y: number, w: number, h: number) { this.box(x, y, w, h); }
  fill() {
    if (this.off) return;
    const pts = this.path.flat();
    if (!pts.length) return;
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    this.draws.push({ box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], clips: [...this.clips, { polys: this.path.map((p) => [...p]), evenodd: false }] });
  }
  stroke() {} fillText() {} strokeText() {} clearRect() {} setLineDash() {}
  measureText() { return { width: 0 }; }
  createLinearGradient() { return { addColorStop() {} }; }
  createRadialGradient() { return { addColorStop() {} }; }
  createPattern() { return {}; }
  getImageData() { return { data: new Uint8ClampedArray(4) }; }
  putImageData() {}
}

function inside(polys: Pt[][], evenodd: boolean, x: number, y: number): boolean {
  let crossings = 0, any = false;
  for (const poly of polys) {
    let c = 0;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c++;
    }
    crossings += c;
    if (c % 2) any = true;
  }
  return evenodd ? crossings % 2 === 1 : any;
}
/** is (x, y) under soil: a fill drawn there inside every clip in force (soil is always drawn inside its outline's clip, drawBankArt) */
const covered = (r: RecordingCtx, x: number, y: number) =>
  r.draws.some((d) => d.clips.length > 0 && x >= d.box[0] && x <= d.box[2] && y >= d.box[1] && y <= d.box[3] && d.clips.every((c) => inside(c.polys, c.evenodd, x, y)));

let nid = 1;
const bank = (x: number, y: number, width: number): Platform => ({ id: nid++, x, y, width, height: 90, type: 'solid', style: 'log' }) as Platform;
/** World 3's painted ground, as engine.ts sets it at a stage's start; the scene drawn live over one view (the squares paint the same
 *  drawGround over each 256 square's own view) */
function draw(platforms: Platform[], view: { x0: number; x1: number; y0: number; y1: number }): RecordingCtx {
  setKitWorld(3);
  setGroundLook(undefined);
  setGroundPaint(true);
  assert.ok(protoArtReady(), 'the painted layer is ready');
  const r = new RecordingCtx();
  drawProtoScene(r as unknown as CanvasRenderingContext2D, platforms, [], [], 0, view, { brokeAt: new Map(), movedAt: new Map() }, () => { r.off = true; });
  r.off = true;
  return r;
}
/** the points of the room for him over a bank (his body, 48, and a jump over it: groundStack.test.ts's walk band), across it, that any
 *  soil covers; nearer its top the bank's own lip stands (paintTile: its lip and end pieces reach up to ~130 over its top) */
const roomCovered = (r: RecordingCtx, q: Platform) => {
  const out: string[] = [];
  for (let x = q.x + 24; x <= q.x + q.width - 24; x += 24)
    for (const dy of [40, 90, 140]) if (covered(r, x, q.y - dy)) out.push(`x ${x} ${dy} over y ${q.y}`);
  return out;
};
/** the points of a bank's lip (20 over its top, its top, 12 under it) that a fill reaching down from higher than its own lip's reach
 *  covers: the region it can paint (its box cut by every clip in force) starts more than LIP_REACH over the top, so it is another
 *  bank's soil, or a shade, drawn over the lip (a bank's own soil is cut to its outline, which starts under its top) */
const LIP_REACH = 150;
const regionTop = (d: RecordingCtx['draws'][number]) => Math.max(d.box[1], ...d.clips.map((c) => Math.min(...c.polys.flat().map((q) => q[1]))));
const lipBuried = (r: RecordingCtx, q: Platform) => {
  const out: string[] = [];
  for (let x = q.x + 24; x <= q.x + q.width - 24; x += 24)
    for (const dy of [20, 0, -12])
      if (r.draws.some((d) => d.clips.length > 0 && regionTop(d) < q.y - LIP_REACH && x >= d.box[0] && x <= d.box[2] && q.y - dy >= d.box[1] && q.y - dy <= d.box[3] && d.clips.every((c) => inside(c.polys, c.evenodd, x, q.y - dy))))
        out.push(`x ${x} ${dy} over y ${q.y}`);
  return out;
};

// 3-1's shape: a storey, the lip under it (overlapping it in x, 210 of air between), the deep floor under both, in a 1280-wide tower,
// all three in one tall view (3-1's sky pull shows the column whole)
const storey = bank(100, 1000, 600), lip = bank(420, 1300, 560), floor = bank(0, 1700, 1280);
const tower = [storey, lip, floor];
const towerView = { x0: 0, x1: 1280, y0: 700, y1: 2000 };

test('R-165.659: in a stacked down tower the lip and the deep floor are drawn: no soil from a bank over them covers the room over their tops', () => {
  const r = draw(tower, towerView);
  assert.deepEqual(roomCovered(r, lip), [], 'the room over the lip');
  assert.deepEqual(roomCovered(r, floor), [], 'the room over the deep floor');
  assert.deepEqual(lipBuried(r, lip), [], 'the lip itself: nothing from higher up drawn over it');
  assert.deepEqual(lipBuried(r, floor), [], 'the deep floor\'s lip: nothing from higher up drawn over it');
});

test('R-165.659: every bank of the tower keeps its own earth under its top (a stop, not a hole); the spy sees soil where soil is', () => {
  const r = draw(tower, towerView);
  for (const q of tower)
    for (const x of [q.x + q.width * 0.3, q.x + q.width / 2, q.x + q.width * 0.7]) assert.ok(covered(r, x, q.y + 40), `earth under the bank at y ${q.y}, x ${x}`);
});

test('R-165.659: a horizontal stage is untouched: no bank over another, the floor and a step beside it run their soil on down out of sight', () => {
  const ground = bank(0, 1000, 900), step = bank(900, 880, 500);
  const view = { x0: 0, x1: 1400, y0: 600, y1: 1500 };
  const r = draw([ground, step], view);
  for (const x of [200, 450, 700]) assert.ok(covered(r, x, view.y1 - 20), `the floor's soil reaches the view's foot at x ${x}`);
  for (const x of [1000, 1150, 1300]) assert.ok(covered(r, x, view.y1 - 20), `the step's soil reaches the view's foot at x ${x}`);
  assert.deepEqual(roomCovered(r, ground), [], 'the room over the floor');
  assert.deepEqual(lipBuried(r, ground), [], 'the floor\'s lip');
});
