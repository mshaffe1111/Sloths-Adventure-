/**
 * WHAT STANDS IN A PICTURE, WITHOUT A SCREEN (ENG-W5H for the lead, 12-31): the ground guardianJumps.test.ts stands on. A drawing surface that paints nothing and writes down every picture laid on it: which one, which
 * part of it, and where in the world. And two pictures that follow each other laid side by side: what has gone from one place and stands in no place near, and what has come out of nowhere. For tests alone.
 */
import './headlessDom.ts';
import fs from 'node:fs';

/** one picture as it was laid down: its file, the part of it, its middle and its box (world px), how solid, its corner and its two sides (it may be turned) */
export interface Thing { img: string; part: string; x: number; y: number; w: number; h: number; a: number; q: readonly [number, number, number, number, number, number]; /** only so much of it is let through (x0, y0, x1, y1): it grows out of the ground, it sinks */ cut?: Cut }
export type Cut = readonly [number, number, number, number];
export interface Room { x: number; y: number; w: number; h: number }
/** GONE: it stood here, and nothing of it is near now. NEW: it stands here, and nothing of it was near */
export interface Jump { kind: 'GONE' | 'NEW'; img: string; cells: number; x: number; y: number; parts: string[] }

/** Pokey is drawn off several sheets, and changes from one to the next: there is one of him, wherever it is from */
export const HERO = 'Pokey';
const nameOf = (u: string | undefined): string => { const n = (u ?? '/painted').split('/').pop()!; return /hero|slide-atlas|rope-kit/.test(n) ? HERO : n; };

// ── the pictures: real files, their real sizes, and nothing of what is in them ──
const G = globalThis as unknown as { Image: unknown; HTMLImageElement: unknown; __headlessCtx: Record<PropertyKey, unknown>; document: { createElement(k: string): unknown } };
const sizes = new Map<string, readonly [number, number]>();
function sizeOf(url: string): readonly [number, number] {
  const known = sizes.get(url); if (known) return known;
  let s: readonly [number, number] = [64, 64];
  try {
    const b = fs.readFileSync(new URL(url));
    if (b.toString('latin1', 0, 4) === 'RIFF') {
      const k = b.toString('latin1', 12, 16);
      s = k === 'VP8X' ? [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)] : k === 'VP8L' ? [1 + (b.readUInt32LE(21) & 0x3fff), 1 + ((b.readUInt32LE(21) >> 14) & 0x3fff)] : [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    } else if (b[1] === 0x50) s = [b.readUInt32BE(16), b.readUInt32BE(20)];
  } catch { /* (a picture that is no file) */ }
  sizes.set(url, s); return s;
}
class Pic {
  onload: (() => void) | null = null; onerror: (() => void) | null = null; complete = false; naturalWidth = 0; naturalHeight = 0; width = 0; height = 0; #url = '';
  get src() { return this.#url; }
  set src(u: string) { this.#url = u; [this.width, this.height] = sizeOf(u); [this.naturalWidth, this.naturalHeight] = [this.width, this.height]; this.complete = true; queueMicrotask(() => this.onload?.()); }
  decode() { return Promise.resolve(); }
  addEventListener(k: string, f: () => void) { if (k === 'load') queueMicrotask(f); }
}
G.Image = Pic; G.HTMLImageElement = Pic;
/** a canvas made in between bears the name of the largest picture laid on it; one that is painted by code, the name of the file that painted it */
G.document.createElement = (k) => {
  if (k !== 'canvas') return { style: {} };
  const on: Thing[] = [], el: Record<string, unknown> = { width: 300, height: 150, style: {} }, c = surface(on, el);
  const by = /src\/game\/(?:pieces\/)?(?!seenThings)([\w.]+)\.ts/.exec((new Error().stack ?? '').split('\n').slice(2).join('\n'))?.[1] ?? 'code';
  el.getContext = () => c; el.toDataURL = () => '';
  Object.defineProperty(el, 'src', { get: () => `/${on.length ? on.reduce((a, b) => (b.w * b.h > a.w * a.h ? b : a)).img : `painted by ${by}`}` });
  return el;
};

// ── the surface ──
type M = readonly [number, number, number, number, number, number];
const ONE: M = [1, 0, 0, 1, 0, 0];
const mul = (m: M, n: M): M => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
const blankPixels = (w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(4 * Math.max(1, w | 0) * Math.max(1, h | 0)) });
/** a surface that writes into `out`. What is laid down as light (any other way than plainly over) is no thing, and is left out */
export function surface(out: Thing[], canvas: unknown): CanvasRenderingContext2D {
  let m: M = ONE, a = 1, cut: Cut | undefined, path: number[][] = []; const kept: Array<{ m: M; a: number; how: unknown; cut?: Cut }> = [];
  const spot = (u: number, v: number) => [m[0] * u + m[2] * v + m[4], m[1] * u + m[3] * v + m[5]], on = (...n: number[]) => { for (let i = 0; i + 1 < n.length; i += 2) path.push(spot(n[i], n[i + 1])); };
  const ring = (x: number, y: number, r: number, r2 = r) => on(x - r, y - r2, x + r, y - r2, x - r, y + r2, x + r, y + r2);
  const own: Record<PropertyKey, unknown> = {
    canvas, globalCompositeOperation: 'source-over',
    save: () => { kept.push({ m, a, how: own.globalCompositeOperation, cut }); },
    restore: () => { const k = kept.pop(); if (k) { ({ m, a, cut } = k); own.globalCompositeOperation = k.how; } },
    translate: (x: number, y: number) => { m = mul(m, [1, 0, 0, 1, x, y]); },
    scale: (x: number, y: number) => { m = mul(m, [x, 0, 0, y, 0, 0]); },
    rotate: (r: number) => { m = mul(m, [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0]); },
    transform: (...n: number[]) => { m = mul(m, n as unknown as M); },
    setTransform: (...n: unknown[]) => { const d = n[0] as DOMMatrix; m = typeof d === 'object' ? [d.a, d.b, d.c, d.d, d.e, d.f] : (n as unknown as M); },
    resetTransform: () => { m = ONE; },
    getTransform: () => ({ a: m[0], b: m[1], c: m[2], d: m[3], e: m[4], f: m[5] }),
    // (what is let through: the box round the path that is cut out)
    beginPath: () => { path = []; }, rect: (x: number, y: number, w: number, h: number) => on(x, y, x + w, y, x, y + h, x + w, y + h), moveTo: on, lineTo: on, quadraticCurveTo: on, bezierCurveTo: on, arc: (x: number, y: number, r: number) => ring(x, y, r), ellipse: (x: number, y: number, r: number, r2: number) => ring(x, y, r, r2), roundRect: (x: number, y: number, w: number, h: number) => on(x, y, x + w, y + h), arcTo: on,
    clip: (p?: unknown) => { if (typeof p === 'object' || !path.length) return; const X = path.map((q) => q[0]), Y = path.map((q) => q[1]), c = cut ?? [-Infinity, -Infinity, Infinity, Infinity]; cut = [Math.max(c[0], Math.min(...X)), Math.max(c[1], Math.min(...Y)), Math.min(c[2], Math.max(...X)), Math.min(c[3], Math.max(...Y))]; },
    measureText: (t: string) => ({ width: String(t).length * 9 }),
    getImageData: (_x: number, _y: number, w: number, h: number) => blankPixels(w, h), createImageData: blankPixels, putImageData: () => {},
    drawImage: (img: { src?: string; width: number; height: number }, ...q: number[]) => {
      if (own.globalCompositeOperation !== 'source-over') return;
      const [sx, sy, sw, sh, x, y, w, h] = q.length === 8 ? q : [0, 0, img.width, img.height, q[0], q[1], q[2] ?? img.width, q[3] ?? img.height];
      const [px, py] = spot(x, y), [rx, ry] = spot(x + w, y), [dx, dy] = spot(x, y + h), ax = rx - px, ay = ry - py, bx = dx - px, by = dy - py;
      out.push({ img: nameOf(img.src), part: `${sx | 0},${sy | 0},${sw | 0},${sh | 0}`, x: px + (ax + bx) / 2, y: py + (ay + by) / 2, w: Math.abs(ax) + Math.abs(bx), h: Math.abs(ay) + Math.abs(by), a, q: [px, py, ax, ay, bx, by], cut });
    },
  };
  return new Proxy(own, {
    get: (t, k) => (k === 'globalAlpha' ? a : k in t ? t[k] : G.__headlessCtx[k]),
    set: (t, k, v) => { if (k === 'globalAlpha') { if (Number.isFinite(v) && v >= 0 && v <= 1) a = v as number; } else t[k] = v; return true; },
  }) as unknown as CanvasRenderingContext2D;
}

// ── two pictures side by side ──
/** what is small may hop: under this many cells of 20 × 20 px (that is about 50 × 50 px) nothing is said of it */
const CELL = 20, LEAST = 6;
/** what moves 60 px from one picture to the next runs 1,800 px in a second; nothing in the game does */
const FAR = 3;
/** larger than this it is the room, not a thing in it (px). And so far inside the picture's edge it is judged: what comes in from outside is no jump */
const SCENE = 600, EDGE = 30;
/** so solid a thing is there; so faint it is on its way in or out */
const SOLID = 0.5, FAINT = 0.12;
const near6 = (n: number) => Math.round(n / 6);

export interface How { /** pictures nothing is said of (someone else's page) */ not?: readonly string[]; /** what stands still in both pictures vouches for nothing: two cups off one sheet are two cups. (There is one Pokey) */ sharp?: boolean }
export function jumps(before: readonly Thing[], after: readonly Thing[], was: Room, now: Room, how: How = {}): Jump[] {
  const ox = Math.floor(now.x / CELL) * CELL, oy = Math.floor(now.y / CELL) * CELL, W = Math.ceil(now.w / CELL) + 1, H = Math.ceil(now.h / CELL) + 1, inside = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H;
  const lx = Math.max(now.x, was.x) + EDGE, hx = Math.min(now.x + now.w, was.x + was.w) - EDGE, ly = Math.max(now.y, was.y) + EDGE, hy = Math.min(now.y + now.h, was.y + was.h) - EDGE;
  const things = (L: readonly Thing[]) => L.filter((s) => s.a >= FAINT && !how.not?.includes(s.img));
  const moved = (L: Thing[], M: Thing[]) => {
    if (!how.sharp) return L; const still = new Set<string>();
    for (const s of M) if (s.a >= 0.88) for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) still.add(`${s.img}|${s.part}|${near6(s.x) + dx}|${near6(s.y) + dy}`);
    return L.filter((s) => s.img === HERO || s.a < 0.88 || !still.has(`${s.img}|${s.part}|${near6(s.x)}|${near6(s.y)}`));
  };
  const a = things(before), b = things(after), A = moved(a, b), B = moved(b, a);
  /** the cells each picture covers: all of it, or only what is a body (solid, and no room) */
  const over = (L: Thing[], bodies: boolean) => {
    const out = new Map<string, Uint8Array>();
    for (const s of L) if (!bodies || (s.a >= SOLID && Math.max(s.w, s.h) <= SCENE)) {
      let g = out.get(s.img); if (!g) out.set(s.img, (g = new Uint8Array(W * H)));
      const [x, y, ax, ay, bx, by] = s.q, n = Math.max(1, Math.ceil(Math.hypot(ax, ay) / 14)), k = Math.max(1, Math.ceil(Math.hypot(bx, by) / 14));
      for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const u = (i + 0.5) / n, v = (j + 0.5) / k, wx = x + ax * u + bx * v, wy = y + ay * u + by * v, X = Math.floor((wx - ox) / CELL), Y = Math.floor((wy - oy) / CELL); if (inside(X, Y) && (!s.cut || (wx >= s.cut[0] && wy >= s.cut[1] && wx <= s.cut[2] && wy <= s.cut[3]))) g[Y * W + X] = 1; }
    }
    return out;
  };
  const round = (c: number, r: number, f: (q: number) => boolean) => { const x = c % W, y = (c / W) | 0; for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r + 1 && inside(x + dx, y + dy) && f((y + dy) * W + x + dx)) return true; return false; };
  const found: Jump[] = [];
  const one = (L: Thing[], P: Map<string, Uint8Array>, P0: Map<string, Uint8Array>, Q: Map<string, Uint8Array>, kind: Jump['kind']) => {
    for (const [img, g] of P) {
      const own = Q.get(img), others = [...Q].filter(([k]) => k !== img).map(([k, o]) => [o, P0.get(k)] as const), seen = new Uint8Array(W * H);
      for (let s = 0; s < g.length; s++) if (g[s] && !seen[s]) {
        // (one body: what hangs together)
        const body = [s]; seen[s] = 1; for (const c of body) round(c, 1, (q) => { if (g[q] && !seen[q]) { seen[q] = 1; body.push(q); } return false; });
        if (body.length < LEAST) continue; let all = 0, sx = 0, sy = 0; const lost: number[] = [];
        for (const c of body) {
          const x = ox + ((c % W) + 0.5) * CELL, y = oy + (((c / W) | 0) + 0.5) * CELL; if (x < lx || x > hx || y < ly || y > hy) continue; all++;
          // (it is near, or another picture has taken its place: he turned, a cup broke)
          if (own && round(c, FAR, (q) => !!own[q])) continue; if (round(c, 1, (q) => others.some(([o, o0]) => !!o[q] && !o0?.[q]))) continue; lost.push(c); sx += x; sy += y;
        }
        if (lost.length < LEAST || lost.length <= all / 2) continue; const x = sx / lost.length, y = sy / lost.length;
        found.push({ kind, img, cells: lost.length, x: Math.round(x), y: Math.round(y), parts: [...new Set(L.filter((q) => q.img === img && Math.abs(q.x - x) < 150 && Math.abs(q.y - y) < 150).map((q) => q.part))].slice(0, 5) });
      }
    }
  };
  const a0 = over(A, false), b0 = over(B, false);
  one(A, over(A, true), a0, b0, 'GONE'); one(B, over(B, true), b0, a0, 'NEW');
  return found;
}
