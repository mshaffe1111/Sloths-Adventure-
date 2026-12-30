// WHERE A GROUND STRIP ENDS AT HOT GROUND OR IN THE OPEN (groundPaint.ts drawLip, layBare, lipEnd). A file of its own: the strips are baked once a process, and here they are baked from a drawn-up one
import assert from 'node:assert/strict';
import test from 'node:test';
import { GROUND_FRAMES } from './groundAtlasData.ts';

// The lead, 12-30: 9-1's first screen sideways had a rough edge of 2 to 3 px on its ground. Where hot ground begins, a lip's flowers end at their last gap (lipGap), and from there to the edge
// the strip was cut off flat at the walking line, through whatever flower stood there; at a bank's end in the open that same line stood out past the end piece's rock.
test('where hot ground begins the lip goes on to it at its own height, as bare ground, with no flower cut; at an end in the open nothing of it stands out past the rock (World 9)', async () => {
  const { LIP_W, cleanCopyOrigin, drawLip, lipGap, setBarren, warmGround } = await import('./groundPaint.ts');
  const G = globalThis as unknown as { Image?: unknown; document?: unknown }, wasImage = G.Image, wasDoc = G.document;
  // (a strip in this test: level ground from row 47 down, and every 50 columns a blade of grass that leans out over 5 of them)
  const blade = (c: number) => c % 50 < 5;
  G.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ({ drawImage() {}, putImageData() {}, getImageData: (_x: number, _y: number, W: number, H: number) => { const data = new Uint8ClampedArray(W * H * 4); for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if ((r >= 47 && r < 80) || (r >= 30 && r < 38 && blade(c))) data.set([90, 100, 95, 255], (r * W + c) * 4); return { data, width: W, height: H }; } }) }) };
  G.Image = class { onload: null | (() => void) = null; naturalWidth = 2048; naturalHeight = 2944; width = 2048; height = 2944; set src(_v: string) { queueMicrotask(() => this.onload?.()); } };
  try {
    for (let i = 0; i < 20 && !warmGround(9); i++) await new Promise((r) => setTimeout(r, 5));
    assert.ok(warmGround(9), 'the stubbed sheet loaded');
    const f = GROUND_FRAMES[9].lip, h = (LIP_W * f.h) / f.w, y = 900, top = y - f.surf * h, lips = GROUND_FRAMES[9].lips!;
    const draw = (x0: number, x1: number, ends?: { left: boolean; right: boolean }) => {
      const rects: number[][] = [], laid: number[][] = [];
      let clipped = false, gone = false;
      const ctx = { save() {}, restore() { gone = true; }, beginPath() {}, clip() { clipped = true; }, translate() {}, scale() {}, rect: (...r: number[]) => { rects.push(r); }, drawImage: (...a: unknown[]) => { const o = cleanCopyOrigin(a[0]) ?? { x: 0, y: 0 }, r = a.slice(1) as number[]; if (clipped && gone) laid.push([r[0] + o.x, r[1] + o.y, ...r.slice(2)]); } } as unknown as CanvasRenderingContext2D;
      drawLip(ctx, 9, x0, x1, y, undefined, ends);
      return { rects, laid };
    };
    let edges = 0, stepped = 0;
    const cuts = (x: number, way: 1 | -1) => blade(Math.floor((((x + way * 1e-6) % LIP_W) * f.w) / LIP_W));
    for (let e = 2000; e < 2000 + 3 * LIP_W; e += 9) for (const way of [1, -1] as const) {
      // (cool ground up to e from the left, or from e on to the right; its row runs 6 px over the edge)
      const [x0, x1] = way < 0 ? [e - 1500, e + 400] : [e - 400, e + 1500], end = way < 0 ? e + 6 : e - 6;
      setBarren([way < 0 ? { x0: e, x1: e + 5000, y } : { x0: e - 5000, x1: e, y }]);
      const { rects, laid } = draw(x0, x1), high = rects.filter((r) => r[1] < top && r[2] > 0);
      // over its last stretch the lip is there at every place, from over the ground's top down
      for (let d = 0.5; d < 60; d += 1) {
        const x = end + way * d;
        assert.ok(high.some((r) => x > r[0] && x < r[0] + r[2]) || laid.some((r) => x > r[4] - 0.01 && x < r[4] + r[6] + 0.01 && r[5] < y - 20 && r[5] + r[7] > y + 8), `an edge at ${e} (${way}): nothing over the line ${d} px in from it`);
      }
      // its flowers end in a gap, and what is laid from there is a stretch without any
      for (const r of high) for (const x of [r[0], r[0] + r[2]]) if (Math.abs(x - end) < 60) assert.ok(Math.abs(lipGap(9, x, 1) - x) < 0.01, `an edge at ${e}: a flower is cut at ${x}`);
      for (const r of high) { const x = way < 0 ? r[0] + r[2] : r[0]; if (Math.abs(x - end) > 60) continue; const g = lipGap(9, end, way < 0 ? -1 : 1); if (x !== g) stepped++; if (!cuts(x, way)) continue; for (let z = x; Math.abs(lipGap(9, z, way) - z) < 0.01 && Math.abs(z - g) < 24; z += way * 0.7) assert.ok(cuts(z, way), `an edge at ${e} (${way}): a blade of grass is cut at ${x}, and at ${z} there was none`); }
      for (const r of laid) { const n = lips.findIndex((l) => r[0] >= l.x && r[0] < l.x + l.w && r[1] >= l.y && r[1] < l.y + l.h), u = (x: number) => ((x - lips[n].x) * LIP_W) / f.w; assert.ok((r[2] * LIP_W) / f.w <= 34, 'more than one bare stretch at once'); for (const x of [r[0], r[0] + r[2] / 2, r[0] + r[2]]) assert.equal(lipGap(9, n * LIP_W + u(x), 1), n * LIP_W + u(x), `an edge at ${e}: laid from a place with a flower on it`); }
      if (laid.length) edges++;
    }
    assert.ok(edges > 200, `${edges} edges with a flower on them`); assert.ok(stepped > 20, `${stepped} ends that stepped off a blade`);
    setBarren([]);
    for (let x0 = 2000; x0 < 2000 + 3 * LIP_W; x0 += 9) {
      const { rects, laid } = draw(x0, x0 + 900, { left: true, right: true }); assert.equal(laid.length, 0);
      for (const [end, way] of [[x0, 1], [x0 + 900, -1]] as const) { const g = lipGap(9, end, way); for (let x = end + way * 0.5; (g - x) * way > 0.6; x += way) for (const r of rects) if (x > r[0] && x < r[0] + r[2]) assert.ok(r[1] >= y + 4, `an end at ${end}: ground at ${x} from ${r[1] - y} px off the line`); }
    }
  } finally { G.Image = wasImage; G.document = wasDoc; setBarren([]); }
});
