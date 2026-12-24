/**
 * w5FeastIcing — THE ICING ON THE CAKES (ENG-W5D; the lead, 12-22: "the cakes read as cut with a ruler"). One COAT of icing lies over cakes and
 * slopes that meet at one height: a long run of uneven drips with nothing under them (the cake's own sponge shows between), its two ends
 * rounded over the corner with a drip down the side, and a baked crust down a cake's bare sides. Looks only: no floor, ledge or footing reads
 * anything here. The pictures are baked once (w5FeastArt.ts), in the colours of the game's own painted cake.
 */
import type { FeastRow } from './w5Feast.ts';

/** the strip's repeat (px), how far its top stands over the walk line, and an end's frame: how far it reaches in along the cake, and its corner in it */
export const ICING = { w: 720, h: 60, up: 7, end: 48, corner: [10, 10] as const } as const;
/** the drips in turn: [how wide, how far down its tip hangs, how high the arch after it is] (px; the arches from the strip's top). Every other
 *  arch is at `ARCH`, where an end may join */
const ARCH = 24;
const DRIPS: ReadonlyArray<readonly [number, number, number]> = [
  [36, 44, 20], [27, 37, ARCH], [47, 54, 27], [31, 41, ARCH], [24, 34, 22], [40, 50, ARCH], [33, 39, 18], [52, 52, ARCH], [28, 43, 26], [38, 36, ARCH],
  [44, 55, 21], [26, 40, ARCH], [35, 47, 28], [30, 35, ARCH], [49, 49, 19], [34, 42, ARCH], [25, 38, 25], [41, 56, ARCH], [37, 40, 22], [43, 48, ARCH],
];
/** the least room between two ends for whole drips (px) */
const NARROW = 52;
const SUM = DRIPS.reduce((a, d) => a + d[0], 0), FIT = ICING.w / SUM;
/** where the arches an end may join stand along the strip (px) */
export const JOINS: readonly number[] = (() => { const out = [0]; let x = 0; DRIPS.forEach((d, i) => { x += d[0] * FIT; if (i % 2 && i < DRIPS.length - 1) out.push(x); }); return out; })();

// ───────────────────────────── where it lies ─────────────────────────────

/** one coat: from x0 to x1 over its pieces (a cake's flat top, or a slope: its row in `icing`), how each end finishes (round over the corner, or up
 *  against something higher), how deep the drop beside a rounded end is, and which part of the strip lies at x: u = u0 + (x - x0) * k */
export interface Coat {
  x0: number; x1: number; y: number;
  parts: Array<{ x0: number; x1: number; y: number; slope: number }>;
  left: CoatEnd | null; right: CoatEnd | null;
  u0: number; k: number;
}
/** `reach`: how far in it lies; `drop`: how far down the side is bare (px) */
export interface CoatEnd { x: number; y: number; reach: number; drop: number; long: boolean; /** up against something higher */ wall?: true }

const near = (a: number, b: number) => Math.abs(a - b) < 1;
const spin = (x: number) => { const v = Math.sin(x * 12.9898) * 43758.5453; return v - Math.floor(v); };

/** every coat of a level, the highest first (a lower cake's icing lies over the foot of the drip beside it) */
export function coatsOf(row: Pick<FeastRow, 'cloths' | 'icing'>): Coat[] {
  const tops = [
    ...row.cloths.filter((c) => c.cake).map((c) => ({ x0: c.x0, x1: c.x1, y: c.y, end: c.y, slope: -1 })),
    ...row.icing.map((r, i) => ({ x0: r.pts[0].x, x1: r.pts[r.pts.length - 1].x, y: r.pts[0].y, end: r.pts[r.pts.length - 1].y, slope: i })),
  ].sort((a, b) => a.x0 - b.x0);
  const chains: Array<typeof tops> = [];
  for (const t of tops) {
    const on = chains.find((c) => { const z = c[c.length - 1]; return near(z.x1, t.x0) && near(z.end, t.y); });
    if (on) on.push(t); else chains.push([t]);
  }
  const endAt = (x: number, y: number, side: -1 | 1, room: number): CoatEnd | null => {
    const by = [...row.cloths, ...row.icing.map((r) => { const p = r.pts[side > 0 ? 0 : r.pts.length - 1]; return { x0: r.pts[0].x, x1: r.pts[r.pts.length - 1].x, y: p.y, bottom: Infinity }; })].filter((q) => near(side < 0 ? q.x1 : q.x0, x));
    if (by.some((q) => q.y < y - 1)) return room < 20 ? null : { x, y, reach: room, drop: 0, long: false, wall: true };
    const drop = Math.min(...by.map((q) => q.y - y), Infinity);
    return { x, y, reach: room, drop, long: drop > 130 && spin(x) > 0.45 };
  };
  return chains.map((parts): Coat => {
    const a = parts[0], z = parts[parts.length - 1], x0 = a.x0, x1 = z.x1, L = x1 - x0;
    // (a cake too narrow for whole drips between its two ends: each takes half of it, drawn out or in)
    const room = L < 2 * ICING.end + NARROW ? L / 2 : ICING.end;
    const left = endAt(x0, a.y, -1, room), right = endAt(x1, z.end, 1, room), n = JOINS.length, at = Math.floor(spin(x0) * n);
    const J = (i: number) => JOINS[((i % n) + n) % n] + Math.floor(i / n) * ICING.w;
    let u0 = J(at), k = 1;
    if (left && right) {
      // (whole drips from one end's join to the other's: the run nearest in length, drawn out or in to fit)
      const M = L - left.reach - right.reach;
      if (M > 1) {
        let best = Infinity, from = at, to = at + 1;
        for (let i = at; i < at + n; i++) for (let j = i + 1; J(j) - J(i) < M + 120; j++) { const d = Math.abs(J(j) - J(i) - M); if (d < best - 3) { best = d; from = i; to = j; } }
        k = (J(to) - J(from)) / M;
        u0 = J(from) - left.reach * k;
      }
    } else if (left) u0 = J(at) - left.reach;
    else if (right) u0 = J(at) - (L - right.reach);
    return { x0, x1, y: Math.min(a.y, z.end), parts: parts.map((p) => ({ x0: p.x0, x1: p.x1, y: p.y, slope: p.slope })), left, right, u0, k };
  }).sort((p, q) => p.y - q.y);
}

// ───────────────────────────── its pictures ─────────────────────────────

const LINE = '#5b1f3d', LIGHT = 'rgba(236, 212, 255, 0.85)';
/** the paint, from the strip's top (y0) down */
const paint = (g: CanvasRenderingContext2D, y0: number) => {
  const f = g.createLinearGradient(0, y0, 0, y0 + 56);
  f.addColorStop(0, '#c9a9e6'); f.addColorStop(0.16, '#bd9bdf'); f.addColorStop(0.42, '#aa83d2'); f.addColorStop(0.75, '#a37bcc'); f.addColorStop(1, '#b08bd6');
  return f;
};
/** one drip's edge on from an arch at (x, y): round at the tip, its arches narrow (as the painted cake's) */
const drip = (g: CanvasRenderingContext2D, x: number, y: number, w: number, tip: number, arch: number) => {
  g.bezierCurveTo(x + w * 0.17, y, x + w * 0.15, tip, x + w * 0.5, tip);
  g.bezierCurveTo(x + w * 0.85, tip, x + w * 0.83, arch, x + w, arch);
};
/** the lower edge's line, its soft shadow on the cake under it, and the light along the inside of it */
function finish(g: CanvasRenderingContext2D, edge: () => void, inside: () => void, line: string | CanvasGradient = LINE) {
  g.save();
  g.translate(0, 3.5);
  g.beginPath(); edge();
  g.strokeStyle = 'rgba(120, 58, 34, 0.24)'; g.lineWidth = 6; g.stroke();
  g.restore();
  inside();
  g.save();
  g.clip();
  g.beginPath(); edge();
  g.strokeStyle = 'rgba(214, 184, 243, 0.55)'; g.lineWidth = 8; g.stroke();
  g.restore();
  g.beginPath(); edge();
  g.strokeStyle = line; g.lineWidth = 2.1; g.lineJoin = g.lineCap = 'round'; g.stroke();
}
const shine = (g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, bow: number, wide: number) => {
  g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + bow, x1, y1);
  g.strokeStyle = LIGHT; g.lineWidth = wide; g.lineCap = 'round'; g.stroke();
};

/** the strip: every drip once, nothing under them */
export function bakeIcing(g: CanvasRenderingContext2D): void {
  // (a drip before and one after, so the repeat's join is whole)
  const run = [DRIPS[DRIPS.length - 1], ...DRIPS, DRIPS[0]], start = -DRIPS[DRIPS.length - 1][0] * FIT;
  const edge = () => { let x = start, y: number = DRIPS[DRIPS.length - 2][2]; g.moveTo(x, y); for (const [w, tip, arch] of run) { drip(g, x, y, w * FIT, tip, arch); x += w * FIT; y = arch; } };
  finish(g, edge, () => {
    g.beginPath(); edge(); g.lineTo(ICING.w + 80, 0); g.lineTo(start, 0); g.closePath();
    g.fillStyle = paint(g, 0); g.fill();
  });
  // (its shine, broken and never twice the same, between the arches an end may join; a dab on the longest drips)
  JOINS.forEach((x, i) => {
    const w = (JOINS[i + 1] ?? ICING.w) - x, a = spin(i + 3), b = spin(i * 7 + 11);
    if (i % 4 !== 2) shine(g, x + 8 + a * w * 0.25, 9 + b * 5, x + w * (0.6 + 0.3 * b) - 4, 10 + a * 5, 3 + 3 * a, 2.2 + 1.6 * b);
  });
  let x = 0;
  for (const [w, tip] of DRIPS) { if (tip > 48) shine(g, x + w * FIT * 0.34, tip - 19, x + w * FIT * 0.37, tip - 10, 1, 2.6); x += w * FIT; }
}

/** an end, for the cake's left (turned about for its right): round over the corner, a drip down the side `long` or short, and in along the top to the
 *  arch where the strip goes on */
export function bakeIcingEnd(g: CanvasRenderingContext2D, long: boolean): void {
  g.translate(ICING.corner[0], ICING.corner[1]);
  const D = long ? 82 : 52, top = -ICING.up, arch = top + ARCH, E = ICING.end;
  const edge = () => {
    g.moveTo(10, top);
    g.bezierCurveTo(0, top, -6.5, -2, -7, 9);
    g.bezierCurveTo(-7.6, D * 0.5, -8.6, D * 0.62, -8.2, D - 9);
    g.bezierCurveTo(-8, D + 2, 6.4, D + 2, 6.6, D - 9);
    g.bezierCurveTo(6.8, D * 0.6, 5, arch + 4, 14, arch + 3);
    drip(g, 14, arch + 3, E - 14, long ? top + 42 : top + 47, arch);
  };
  // (its line comes in softly over the corner: the top has none)
  const line = g.createLinearGradient(0, top, 0, 5);
  line.addColorStop(0, 'rgba(91, 31, 61, 0)'); line.addColorStop(1, LINE);
  finish(g, edge, () => {
    g.beginPath(); edge(); g.lineTo(E + 1, arch); g.lineTo(E + 1, top); g.closePath();
    g.fillStyle = paint(g, top); g.fill();
  }, line);
  shine(g, -1, 12, -2.4, long ? 46 : 28, 0, 2.8);
  shine(g, 8, top + 7, 34, top + 10, 3, 2.6);
}

/** where a coat comes up against a higher cake, for its left: its last drip turned up round to the wall, never a square stub */
export function bakeIcingWall(g: CanvasRenderingContext2D): void {
  g.translate(ICING.corner[0], ICING.corner[1]);
  const top = -ICING.up, arch = top + ARCH, E = ICING.end;
  const edge = () => { g.moveTo(0, top + 6); g.bezierCurveTo(1, top + 30, 5, top + 38, 13, top + 36); g.bezierCurveTo(19, top + 34, 18, arch + 3, 24, arch + 2); drip(g, 24, arch + 2, E - 24, top + 44, arch); };
  finish(g, edge, () => { g.beginPath(); edge(); g.lineTo(E + 1, arch); g.lineTo(E + 1, top); g.lineTo(0, top); g.closePath(); g.fillStyle = paint(g, top); g.fill(); });
  shine(g, 7, top + 8, 34, top + 10, 3, 2.6);
}

/** a cake's bare side, for its left: a baked crust, its edge a little uneven, darker outside; it repeats down */
export function bakeSide(g: CanvasRenderingContext2D, w: number, h: number): void {
  const X = 6, turn = (y: number) => (y / h) * 2 * Math.PI;
  const out = (y: number) => X - 1.4 - 0.9 * Math.sin(turn(y) + 0.6) - 0.6 * Math.sin(turn(y) * 3 + 2.1), inn = (y: number) => X + 3.4 + 0.9 * Math.sin(turn(y) * 2 + 1.4) + 0.6 * Math.sin(turn(y) * 5);
  const down = (f: (y: number) => number) => { for (let y = 0; y <= h; y += 4) g.lineTo(f(y), y); };
  const up = (f: (y: number) => number) => { for (let y = h; y >= 0; y -= 4) g.lineTo(f(y), y); };
  const shade = g.createLinearGradient(X, 0, w, 0);
  shade.addColorStop(0, 'rgba(136, 66, 30, 0.42)'); shade.addColorStop(0.45, 'rgba(140, 70, 34, 0.15)'); shade.addColorStop(1, 'rgba(140, 70, 34, 0)');
  g.fillStyle = shade;
  g.fillRect(X, 0, w - X, h);
  g.beginPath(); down(out); up(inn); g.closePath();
  g.fillStyle = 'rgba(196, 128, 62, 0.8)'; g.fill();
  g.beginPath(); down(out); up(() => X + 1); g.closePath();
  g.fillStyle = '#bf7b3c'; g.fill();
  g.beginPath(); down(out);
  g.strokeStyle = 'rgba(112, 56, 32, 0.8)'; g.lineWidth = 1.7; g.stroke();
}
