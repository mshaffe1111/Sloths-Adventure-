/**
 * ENG-43FIX: Matt played the 0.10.14 candidate (freeze 3 579a85d8c) and held it for two faults in 4-3.
 *   1 THE FERN BRIDGE VANISHES HALFWAY. A frond was culled by its root alone (w4Play.ts drawBack, `near(s.x1)` with a 300 px pad): once
 *     he was past halfway across its 700 px bridge the whole painting was skipped and he walked on air over a solid bridge. Now it is
 *     drawn by its whole drawn span (frondSpan), wherever any of it is on screen, either way it unrolls.
 *   2 THE MIST NEVER CLEARS ON THE LEDGES. The mist rose again as soon as he moved off its spot (patience.ts, the ebb), so on the ledges
 *     he was guessing. The lead's ruling: what it has done stays. Once fully settled it stays settled; a part-settled mist stops where
 *     it is. Played on 4-3 itself by the real engine (RealPlay): he stands until it settles, walks on to the second hidden ledge, and
 *     waits there; the mist is still down and the ledges still show.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import * as w4Mod from './w4Play.ts';
import { W4Play } from './w4Play.ts';
import { RealPlay } from './realPlay.ts';
import { mistReveal, type PatienceSpot, type PatienceState } from './patience.ts';
import type { Platform } from './types.ts';
import { setW4ArtForTest } from './w4Art.ts';
import OPAQUE from './frondBridgeOpaque.json' with { type: 'json' };

/** a context that draws nothing and counts every call */
function counting() {
  let n = 0;
  const ctx: unknown = new Proxy(function () {}, {
    get: (_t, k) => (k === 'getTransform' ? () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }) : k === 'measureText' ? () => ({ width: 10 }) : (...a: unknown[]) => { n++; return a.length ? undefined : 0; }),
    set: () => true,
  });
  return { ctx: ctx as CanvasRenderingContext2D, calls: () => n };
}

const plat = (id: number, x: number, y: number, width: number): Platform => ({ id, x, y, width, height: 24, type: 'solid' } as unknown as Platform);

test('1 a frond unrolled across a 700 px gap is drawn wherever any of its bridge is on screen, and not when none is', () => {
  // (a stand 120 wide, its bridge 700 long past its edge, as 4-3's GAP)
  const y = 1000, GAP = 700;
  const spot = { kind: 'frond', x0: 980, x1: 1100, y, fill: 3, platformId: 7, dir: 1 } as PatienceSpot;
  const bridge = plat(7, 1100, y, GAP);
  const platforms = [bridge];
  const w = new W4Play({ patience: [spot] } as never, platforms, []);
  (w as unknown as { patience: PatienceState[] }).patience[0] = { level: 1, stillFor: 0, done: true, lift: 0 };
  const at = (x0: number) => {
    const c = counting();
    w.drawBack(c.ctx, 1, { x0, x1: x0 + 440, y0: y - 600, y1: y + 350 }, [], platforms);
    return c.calls();
  };
  // (the view over the bridge's far half only, as upright with him past halfway: its root 500 px and more behind)
  assert.ok(at(bridge.x + 500) > 0, `the frond is not drawn with the view over its far half (root at ${spot.x1})`);
  // (and well past its far end it is not drawn: the cull still culls)
  assert.equal(at(bridge.x + bridge.width + 800), 0, 'the frond is drawn with none of it near the view');
});

test("1b a frond's drawn span runs from its root to the far end of its bridge, either way it unrolls (frondSpan)", () => {
  const span = (w4Mod as { frondSpan?: (s: PatienceSpot, p: readonly Platform[]) => [number, number] }).frondSpan;
  assert.ok(span, 'no frondSpan: a frond is culled by one point');
  const y = 1000;
  const right = span({ kind: 'frond', x0: 980, x1: 1100, y, fill: 3, platformId: 7, dir: 1 } as PatienceSpot, [plat(7, 1100, y, 700)]);
  assert.ok(right[0] <= 980 && right[1] >= 1800, `rightward ${right}`);
  const left = span({ kind: 'frond', x0: 1800, x1: 1920, y, fill: 3, platformId: 7, dir: -1 } as PatienceSpot, [plat(7, 1100, y, 700)]);
  assert.ok(left[0] <= 1100 && left[1] >= 1920, `leftward ${left}`);
});

test('2 4-3, played: the mist settles while he stands, and stays settled while he walks on to the second hidden ledge and waits there', () => {
  const r = new RealPlay('4-3', 1);
  const w4 = r.w4 as unknown as W4Play;
  const spots = (w4 as unknown as { w4: { patience: PatienceSpot[] } }).w4.patience;
  const i = spots.findIndex((s) => s.kind === 'mist');
  assert.ok(i >= 0, '4-3 has no mist spot');
  const s = spots[i];
  const ledges = (s.hides ?? []).map((id: number) => r.platforms.find((q) => q.id === id)!).sort((a: Platform, b: Platform) => a.x - b.x);
  assert.ok(ledges.length >= 2, 'the mist hides fewer than two ledges');
  // (he stands on the spot until it has settled)
  r.stand((s.x0 + s.x1) / 2, s.y);
  let f = 0;
  for (; f < 30 * 20 && w4.spot(i).level < 1; f++) r.frame();
  assert.equal(w4.spot(i).level, 1, `the mist never settled in 20 s (${w4.spot(i).level.toFixed(2)})`);
  // (he goes on to the second hidden ledge, and waits there, then walks about on it)
  const l2 = ledges[1];
  r.stand(l2.x + l2.width / 2, l2.y);
  for (let k = 0; k < 30 * 10; k++) r.frame(k % 60 < 30 ? { right: k % 120 < 60 } : { left: true });
  r.stand(l2.x + l2.width / 2, l2.y);
  for (let k = 0; k < 30 * 5; k++) r.frame();
  const st = w4.spot(i);
  assert.equal(st.level, 1, `on the second ledge the mist rose again (${st.level.toFixed(2)}): he is guessing where to step`);
  assert.equal(mistReveal(st), 1, 'the hidden ledges no longer show');
});

/** a context that records each drawImage with its source and where it lands (translate, scale, save and restore tracked) */
type Draw = { src: unknown; sx: number; sy: number; sw: number; sh: number; x0: number; x1: number; y0: number; y1: number; flip: boolean };
function recording() {
  type M = [number, number, number, number]; // x scale, y scale, x offset, y offset (no rotation: the bridge is never turned)
  let m: M = [1, 1, 0, 0];
  const stack: M[] = [];
  const draws: Draw[] = [];
  const api: Record<string, unknown> = {
    save: () => stack.push([...m] as M), restore: () => { m = stack.pop() ?? [1, 1, 0, 0]; },
    translate: (x: number, y: number) => { m = [m[0], m[1], m[2] + m[0] * x, m[3] + m[1] * y]; },
    scale: (a: number, b: number) => { m = [m[0] * a, m[1] * b, m[2], m[3]]; },
    getTransform: () => ({ a: m[0], b: 0, c: 0, d: m[1], e: m[2], f: m[3] }),
    drawImage: (src: unknown, sx: number, sy: number, sw: number, sh: number, dx: number, dy: number, dw: number, dh: number) => {
      const xa = m[2] + m[0] * dx, xb = m[2] + m[0] * (dx + dw);
      draws.push({ src, sx, sy, sw, sh, x0: Math.min(xa, xb), x1: Math.max(xa, xb), y0: m[3] + m[1] * dy, y1: m[3] + m[1] * (dy + dh), flip: m[0] < 0 });
    },
  };
  const ctx = new Proxy(api, { get: (t, k) => (k in t ? t[k as string] : () => undefined), set: () => true }) as unknown as CanvasRenderingContext2D;
  return { ctx, draws };
}

/** while `run` runs, every canvas the game makes records its draws too (a bake is followed back to the atlas through them) */
function withCanvases<T>(run: (canvases: Map<unknown, Draw[]>) => T): T {
  const doc = globalThis.document as unknown as { createElement: (t: string) => unknown };
  const was = doc.createElement;
  const canvases = new Map<unknown, Draw[]>();
  doc.createElement = () => {
    const r = recording();
    const cv = { width: 0, height: 0, style: {}, getContext: () => r.ctx };
    canvases.set(cv, r.draws);
    return cv;
  };
  try {
    return run(canvases);
  } finally {
    doc.createElement = was;
  }
}

/** the point of the atlas drawn at (x, y): followed back through every draw it came by (the screen, a bake, its scratch canvas) */
function toAtlas(draws: Draw[], canvases: Map<unknown, Draw[]>, x: number, y: number): { x: number; y: number } | null {
  for (let hop = 0; hop < 8; hop++) {
    const q = draws.find((d) => x >= d.x0 && x < d.x1);
    if (!q) return null;
    const u = (x - q.x0) / (q.x1 - q.x0);
    x = q.sx + (q.flip ? 1 - u : u) * q.sw;
    y = q.sy + ((y - q.y0) / (q.y1 - q.y0)) * q.sh;
    const next = canvases.get(q.src);
    if (!next) return { x, y };
    draws = next;
  }
  return null;
}

const unrolled = (dir: 1 | -1, y: number, GAP: number) => {
  const spot = (dir > 0
    ? { kind: 'frond', x0: 980, x1: 1100, y, fill: 3, platformId: 7, dir: 1 }
    : { kind: 'frond', x0: 1800, x1: 1920, y, fill: 3, platformId: 7, dir: -1 }) as PatienceSpot;
  const bridge = dir > 0 ? plat(7, 1100, y, GAP) : plat(7, 1800 - GAP, y, GAP);
  const w = new W4Play({ patience: [spot] } as never, [bridge], []);
  (w as unknown as { patience: PatienceState[] }).patience[0] = { level: 1, stillFor: 0, done: true, lift: 0 };
  return { w, bridge };
};

for (const dir of [1, -1] as const) {
  test(`1c ${dir > 0 ? 'rightward' : 'leftward'}: wherever he stands on the bridge, the painting is under his feet (within 8 px), not arched over him`, () => {
    const y = 1000, GAP = 700, F = OPAQUE.frame;
    const { w, bridge } = unrolled(dir, y, GAP);
    setW4ArtForTest({ width: 2048, height: 1433 } as unknown as HTMLImageElement);
    try {
      withCanvases((canvases) => {
        const r = recording();
        w.drawBack(r.ctx, 1, { x0: bridge.x - 200, x1: bridge.x + bridge.width + 200, y0: y - 600, y1: y + 350 }, [], [bridge]);
        assert.ok(r.draws.length > 0, 'the bridge painting was not drawn');
        // (at 30 points along the bridge, the atlas pixels drawn 8 px above and below his feet, and whether any painted row of that
        //  column of the painting lies between them)
        const off: string[] = [];
        for (let i = 0; i <= 30; i++) {
          const x = bridge.x + 10 + ((bridge.width - 20) * i) / 30;
          const a = toAtlas(r.draws, canvases, x, y - 8), b = toAtlas(r.draws, canvases, x, y + 8);
          if (!a || !b || a.x < F.x || a.x >= F.x + F.w || a.y > F.y + F.h + 40) { off.push(`${Math.round(x)}: no painting`); continue; }
          const col = Math.floor(a.x - F.x), r0 = a.y - F.y, r1 = b.y - F.y;
          const near = (OPAQUE.cols[Math.max(0, Math.min(F.w - 1, col))] as number[][]).some(([p, q]) => q >= r0 && p <= r1);
          if (!near) off.push(`${Math.round(x)} (frame col ${col}, 8 px either side of his feet: frame rows ${r0.toFixed(0)}-${r1.toFixed(0)})`);
        }
        assert.deepEqual(off, [], 'his feet are off the painting here: he walks on air or under its arch');
      });
    } finally {
      setW4ArtForTest(null);
    }
  });

  test(`1d ${dir > 0 ? 'rightward' : 'leftward'}: an unrolled fern bridge is ONE drawn image (no joins to show at a phone's density), baked once as the stage starts, not every frame`, () => {
    const y = 1000, GAP = 700;
    setW4ArtForTest({ width: 2048, height: 1433 } as unknown as HTMLImageElement);
    try {
      withCanvases((canvases) => {
        const { w, bridge } = unrolled(dir, y, GAP);
        assert.equal(canvases.size, 2, 'the bend is not baked as the stage starts (it would be baked on the frame the bridge first shows)');
        const view = { x0: bridge.x - 200, x1: bridge.x + bridge.width + 200, y0: y - 600, y1: y + 350 };
        const per: number[] = [];
        for (let frame = 0; frame < 3; frame++) {
          const r = recording();
          w.drawBack(r.ctx, 1, view, [], [bridge]);
          per.push(r.draws.length);
        }
        assert.deepEqual(per, [1, 1, 1], `drawImage calls for one unrolled bridge, three frames running (base: 136 strips each)`);
        assert.ok(canvases.size <= 2, `${canvases.size} canvases made over three frames: the bend is baked again`);
      });
    } finally {
      setW4ArtForTest(null);
    }
  });
}
