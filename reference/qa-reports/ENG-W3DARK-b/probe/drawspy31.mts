// ENG-W3DARK-b (R-165.659): the draw spy of src/game/towerGround.test.ts on the REAL 3-1 rolls: every piece he stands on (banks and the
// kit's shelves, drawn BEFORE the painted ground by renderWorldObjects, engine.ts) against the ground's own draw calls, a 1280 x 900 view
// stepped down the whole tower. Usage: SEEDS=1,2 npx tsx <this>   (on the kit scratch: same path)
import '../../../../src/game/headlessDom.ts';
(globalThis as Record<string, unknown>).Image = class {
  onload: null | (() => void) = null; onerror: null | (() => void) = null;
  width = 1; height = 1; naturalWidth = 1; naturalHeight = 1; complete = true;
  set src(_u: string) { this.onload?.(); }
  decode() { return { then: (ok: () => void) => ok() }; }
};
const { drawProtoScene, protoArtReady, setGroundLook, setGroundPaint, setKitWorld } = await import('../../../../src/game/protoArt.ts');
const { readied, readyDraft } = await import('../../../../tools/engine/draft.ts');
const { buildStage } = await import('../../../../tools/engine/libstage.ts');
const assert = { ok: (v: unknown, m: string) => { if (!v) throw new Error(m); } };
type Platform = import('../../../../src/game/types.ts').Platform;
type Pt = [number, number];

/** a 2D context that keeps, for every image and rect it fills, the box filled and the clips in force (groundStack.test.ts's recorder) */
class RecordingCtx {
  draws: Array<{ box: [number, number, number, number]; clips: Array<{ polys: Pt[][]; evenodd: boolean }> }> = [];
  private m = [1, 0, 0, 1, 0, 0];
  private clips: Array<{ polys: Pt[][]; evenodd: boolean }> = [];
  private stack: Array<{ m: number[]; n: number }> = [];
  private path: Pt[][] = [];
  off = false;
  fillStyle: unknown = '#000'; strokeStyle: unknown = '#000'; globalAlpha = 1; globalCompositeOperation = 'source-over'; lineWidth = 1;
  filter = 'none'; imageSmoothingEnabled = true; imageSmoothingQuality = 'high'; lineCap = 'butt'; lineJoin = 'miter'; font = '10px x';
  shadowBlur = 0; shadowColor = 'transparent'; textAlign = 'left'; textBaseline = 'alphabetic';
  private tp(x: number, y: number): Pt { const m = this.m; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  save() { this.stack.push({ m: [...this.m], n: this.clips.length }); }
  restore() { const s = this.stack.pop(); if (s) { this.m = s.m; this.clips.length = s.n; } }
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
  if (!protoArtReady()) throw new Error('painted layer not ready');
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


const STAGE = process.env.STAGE ?? '3-1';
if (readied !== STAGE) readyDraft(STAGE);
let total = 0, bad = 0, inBody = 0;
for (const seed of (process.env.SEEDS ?? '1').split(',').map(Number)) for (const d of ['normal', 'easy'] as const) {
  let st: any;
  try { st = buildStage(STAGE, seed, d); } catch (e) { console.log(`${STAGE} ${d} ${seed}: THREW ${(e as Error).message.slice(0, 100)}`); continue; }
  const plats: Platform[] = st.platforms;
  const stand = plats.filter((q) => q.type === 'solid' && q.width >= 40);
  const y0 = Math.min(...plats.map((q) => q.y)) - 300, y1 = Math.max(...plats.map((q) => q.y + q.height)) + 300, W = st.config?.levelWidth ?? 1280;
  const hits = new Map<number, string[]>();
  for (let vy = y0; vy < y1; vy += 600) {
    const view = { x0: 0, x1: W, y0: vy, y1: vy + 900 };
    const r = draw(plats, view);
    for (const q of stand) {
      if (q.y < vy + 200 || q.y > vy + 800) continue;
      // (a point inside a bank's or a shelf's own body is that piece's earth, drawn where it belongs: a low ceiling, not a burial)
      const body = (t: string) => { const m = /^(?:LIP )?x (\d+) (-?\d+) over/.exec(t)!; const x = +m[1], y = q.y - +m[2]; return plats.some((o) => o !== q && x >= o.x && x <= o.x + o.width && y >= o.y - 6 && y <= o.y + o.height + 6); };
      const all = [...roomCovered(r, q), ...lipBuried(r, q).map((s) => 'LIP ' + s)];
      const h = all.filter((t) => !body(t));
      if (all.length > h.length) inBody += all.length - h.length;
      if (h.length) hits.set(q.id, [...(hits.get(q.id) ?? []), ...h]);
      // (DEBUG=<id>: the draws over that piece's first covered point, with the region each can paint and the banks near it)
      if (h.length && process.env.DEBUG === String(q.id)) {
        const m = /x (\d+) (-?\d+) over/.exec(h[0])!, x = +m[1], y = q.y - +m[2];
        for (const dr of r.draws) if (dr.clips.length && x >= dr.box[0] && x <= dr.box[2] && y >= dr.box[1] && y <= dr.box[3] && dr.clips.every((c) => inside(c.polys, c.evenodd, x, y)))
          console.log(`    DEBUG at ${x},${y}: box ${dr.box.map(Math.round).join(',')} regionTop ${Math.round(regionTop(dr))} clips ${dr.clips.length} clipBoxes ${dr.clips.map((c) => { const f = c.polys.flat(); return [Math.min(...f.map((p) => p[0])), Math.min(...f.map((p) => p[1])), Math.max(...f.map((p) => p[0])), Math.max(...f.map((p) => p[1]))].map(Math.round).join(','); }).join(' | ')}`);
        console.log('    near: ' + plats.filter((o) => Math.abs(o.x + o.width / 2 - x) < 400 && o.y > y - 400 && o.y < y + 200).map((o) => `#${o.id} ${o.style} ${Math.round(o.x)}-${Math.round(o.x + o.width)} y ${Math.round(o.y)} h ${o.height}`).join('; '));
      }
    }
  }
  total += stand.length; bad += hits.size;
  console.log(`${STAGE} ${d} ${seed}: ${stand.length} pieces he stands on, ${hits.size} with soil or shade over their room or lip` + [...hits].slice(0, 6).map(([id, h]) => { const q = plats.find((p) => p.id === id)!; return `\n    #${id} ${q.style} x ${Math.round(q.x)}-${Math.round(q.x + q.width)} y ${Math.round(q.y)}: ${h.length} pts, e.g. ${h.slice(0, 3).join('; ')}`; }).join(''));
}
console.log(`DRAWSPY COUNTS: ${bad} of ${total} pieces covered (room 40/90/140 over, or the lip from higher up); ${inBody} sample points left out as inside another piece's own body`);
