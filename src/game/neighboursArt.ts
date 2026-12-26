/**
 * neighboursArt — THE NEIGHBOURS drawn (neighbours.ts, ENG-W6HERD). Every picture is a NAMED STAND-IN on one sheet, through one lookup (`put` below,
 * neighboursAtlasData.ts), so a painted frame drops in by its name. Stamps only: no gradient, filter or clip made in a frame (PERFORMANCE-RULES §2);
 * in gray water a picture is cut off at the water's top, in clear water all of it is there and the water is drawn over it.
 * It reads as an ANIMAL by how it moves, before any picture: it breathes, its head goes its own way a little, it blinks, it leans into a stroll and
 * trails a wake, it shivers and blows bubbles before it goes under, and it goes under nose first.
 */
import { trackAtlas } from './atlasLoader.ts';
import { NEIGHBOUR_FRAMES, type NeighbourFrame } from './neighboursAtlasData.ts';
import { BREATH, COMING, HERON_FLOOR, YAWN, type Back, type BreathPhase, type Who } from './neighbours.ts';

export const NEIGHBOURS_URL = new URL('../assets/w6/neighbours.webp', import.meta.url).href;
let img: HTMLImageElement | null = null, ok = false;
function sheet(): HTMLImageElement | null {
  if (!img && typeof Image !== 'undefined') {
    const im = (img = new Image()), gone = () => { img = null; ok = false; };
    trackAtlas(im, NEIGHBOURS_URL, () => { ok = true; }, gone, gone);
  }
  return ok ? img : null;
}
/** ask for the sheet as a stage starts, never in play */
export function warmNeighbours(_who: Iterable<Who>): void { sheet(); }

/** what a neighbour is doing now, for its picture */
export interface NeighbourLook {
  /** its warning (0..1) */
  shiver: number;
  /** a caiman's mouth (0 shut, over 0: its eyes squeeze, 1 wide) and s since it spat him out */
  gape: number;
  spat: number;
  /** a heron's head (0 low .. 1 high) */
  lift: number;
  high: number;
  /** what another piece has it do */
  pose: 'sit' | 'pull' | 'chew' | null;
  /** the water it is in hides what is under it */
  gray: boolean;
  /** only its head is up, to look */
  peek: boolean;
  /** a tired one ahead of him: low in the water, nodding slowly, nobody on her yet */
  tired?: boolean;
  /** drawn this much bigger than life (they have come close) */
  big: number;
  /** her great breath: in, out, and how far through (0..1) */
  air: BreathPhase;
  airU: number;
}

/**
 * frame `name` with its (ax, ay) at (x, y), looking the way `f`, `sx`, `sy` its breath; cut off at the water's top `cut` (NaN: not). THE ONE LOOKUP
 */
function put(ctx: CanvasRenderingContext2D, name: NeighbourFrame, x: number, y: number, f: 1 | -1, cut: number, sx = 1, sy = 1): void {
  const im = sheet(), q = NEIGHBOUR_FRAMES[name];
  if (!im) return;
  const k = q.gw / q.w, top = y - q.ay * sy, h = q.h * k * sy, show = Number.isNaN(cut) ? 1 : Math.min(1, (cut - top) / h);
  if (show <= 0) return;
  if (f > 0) ctx.drawImage(im, q.x, q.y, q.w, q.h * show, x - q.ax * sx, top, q.gw * sx, h * show);
  else { ctx.save(); ctx.scale(-1, 1); ctx.drawImage(im, q.x, q.y, q.w, q.h * show, -x - q.ax * sx, top, q.gw * sx, h * show); ctx.restore(); }
}
/** which yawn it is on, 0 none, 1 half, 2 wide */
export const yawnOf = (b: Back): 0 | 1 | 2 => { const u = b.yawn / YAWN.lasts; return !(u >= 0 && u < 1) ? 0 : u < 0.2 || u > 0.82 ? 1 : 2; };
/** eyes shut: a slow blink of its own every few seconds, and through its warning */
const shut = (b: Back, L: NeighbourLook, t: number): boolean => L.shiver > 0 || b.phase === 'sink' || (t * 0.9 + b.rest * 1.7 + b.w * 0.37 + b.x * 0.0001) % 4.3 < 0.16;

export function drawNeighbour(ctx: CanvasRenderingContext2D, b: Back, L: NeighbourLook, t: number): void {
  const ph = b.w * 0.7 + b.rest, breath = Math.sin(t * 1.5 + ph), y = b.y - b.up + (L.tired ? 6 + 3 * Math.sin(t * 2.4) : L.shiver > 0 && !L.peek ? Math.sin(t * 47) * 1.1 : 0), cut = L.gray ? b.y + 1.5 : NaN;
  // (the shiver: quick, small, side to side; and a stroll's slow roll)
  const x = b.x + (L.shiver > 0 && !L.tired ? Math.sin(t * 58) * (1.8 + 2 * L.shiver) : 0), sy = 1 + 0.018 * breath, yawn = yawnOf(b);
  // (only its head is up: they have come to look)
  if (L.peek) { if (b.who !== 'heron' && b.who !== 'caiman') put(ctx, `${b.who}-peek${yawn === 2 ? '-wide' : ''}`, b.x, b.y - b.up * L.big + 1.6 * breath, b.face, b.y + 1.5, L.big, L.big); return; }
  if (b.who === 'heron') { heron(ctx, b, L, t, cut, yawn > 0); return; }
  if (b.who === 'caiman') {
    const g = L.gape, wide = yawn === 2 || g > 0.55, half = yawn === 1 || g > 0.12;
    put(ctx, wide ? 'caiman-wide' : half ? 'caiman-half' : 'caiman-calm', x, y, b.face, cut, 1, sy);
    return;
  }
  if (b.who === 'turtle') { put(ctx, yawn ? 'turtle-wide' : 'turtle-calm', x, y, b.face, cut, 1, sy); return; }
  if (L.air !== 'still' && b.who === 'manatee') { put(ctx, L.air === 'in' ? 'manatee-in' : 'manatee-out', x, y - (L.air === 'in' ? 5 * L.airU : 0), b.face, cut, 1, L.air === 'in' ? 1 + 0.05 * L.airU : 1); return; }
  const face = L.pose === 'chew' ? (Math.floor(t * 3.2) % 2 ? 'chew' : 'calm') : yawn === 2 ? 'wide' : yawn === 1 ? 'half' : shut(b, L, t) ? 'blink' : 'calm';
  put(ctx, b.who === 'calf' ? `calf-${face === 'chew' ? 'half' : face}` : `manatee-${face}`, x, y, b.face, cut, 1, sy);
}

/** the arch he hangs from: a heavy pale root lying between two stilts, its underside worn by claws. `y`: where his hands go, `water`: the water's top */
export function drawArch(ctx: CanvasRenderingContext2D, x: number, y: number, water: number): void { put(ctx, 'arch', x, y, Math.floor(x / 472) & 1 ? 1 : -1, water + 2); }
/** her breath: going in, dashes run down to her nose; going out, they stream up all the way it lifts him, thinning at the top */
export function drawBreath(ctx: CanvasRenderingContext2D, b: Back, high: number, air: BreathPhase, u: number, t: number): void {
  if (air === 'still') return;
  const g = ctx.globalAlpha, nose = b.x + b.face * (b.w / 2 + 46), n = air === 'in' ? 7 : 16;
  for (let k = 0; k < n; k++) {
    const s = (k * 0.618) % 1, q = (t * (air === 'in' ? 1.5 : 1.25) + k / n) % 1;
    if (air === 'in') {
      const a = -0.5 - 2.1 * s, r = 96 * (1 - q) + 14;
      ctx.globalAlpha = g * Math.min(1, q * 3) * (0.35 + 0.5 * u);
      put(ctx, 'puff', nose + Math.cos(a) * r, b.y - 18 + Math.sin(a) * r * 0.8, 1, NaN, 0.4 + 0.2 * s, 0.4 + 0.2 * s);
    } else {
      // (it opens as it goes up, over all the way it carries him)
      const up = q * (high - 20), wide = 0.35 + 0.65 * Math.min(1, q * 2), mid = b.x + b.face * ((b.w / 2 + BREATH.front - BREATH.back) / 2), at = nose + (mid - nose) * Math.min(1, q * 2.2);
      ctx.globalAlpha = g * Math.min(1, u * 8) * Math.min(1, (1 - u) * 5) * Math.min(1, q * 6) * (1 - q * q) * 0.8;
      const z = 0.6 + 0.9 * q;
      put(ctx, 'puff', at + (s - 0.5) * (b.w / 2 + BREATH.front + BREATH.back) * wide + Math.sin(t * 5 + k) * 4, b.y - 26 - up, 1, NaN, z, z);
    }
  }
  ctx.globalAlpha = g;
}

/** the far edge of the water stands this high over its near line (px), over the backs he rides: a thin mist lies along it, and the far herd goes by in it */
const FAR_UP = 32, MIST_END = 80;
/** the far herd: small, pale, no line round them, half in the mist; they go by slower than he does (COMING.deep), and never look like a step */
export function drawFar(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, view0: number, view1: number, roam: number, there: number, t: number): void {
  const g = ctx.globalAlpha, mid = (view0 + view1) / 2, im = sheet(), m = NEIGHBOUR_FRAMES.mist, a = Math.max(x0, view0), b = Math.min(x1, view1);
  if (!im || b <= a) return;
  ctx.globalAlpha = g * there;
  const many = Math.ceil((x1 - x0) / COMING.far), first = Math.max(0, Math.floor((mid + (a - mid) / COMING.deep - x0 - roam) / COMING.far) - 1);
  for (let i = first; i < many; i++) {
    const at = x0 + 60 + (i + 0.34 * ((i * 7) % 3)) * COMING.far + roam, x = mid + (at - mid) * COMING.deep;
    if (x > b) break;
    if (x < a + 58 || x > b - 58) continue;
    // (one of them goes under for a while, and is back)
    const dip = i % 4 === 2 ? Math.max(0, Math.sin(t * 0.7 + i)) : 0, y0 = y - FAR_UP + 6;
    put(ctx, i % 4 === 3 ? 'far-calf' : i % 3 === 1 ? 'far-turtle' : 'far-manatee', x, y0 + 1.2 * Math.sin(t * 1.1 + i * 2) + 44 * dip * dip, 1, y0 + 2);
  }
  // (its two ends melt away; between them one stretched stamp)
  const k = m.w / m.gw, l = a > x0 ? a : x0 + MIST_END, r = b < x1 ? b : x1 - MIST_END, top = y - FAR_UP - 12, h = FAR_UP + 13;
  if (l > a) ctx.drawImage(im, m.x, m.y, MIST_END * k, m.h, x0, top, MIST_END, h);
  if (r > l) ctx.drawImage(im, m.x + (MIST_END + 2) * k, m.y, 12 * k, m.h, l, top, r - l, h);
  if (r < b) { ctx.save(); ctx.scale(-1, 1); ctx.drawImage(im, m.x, m.y, MIST_END * k, m.h, -x1, top, MIST_END, h); ctx.restore(); }
  ctx.globalAlpha = g;
}
/** the ones beside him: bigger, nearer, still pale and without a line; each rises, goes along, and dips in a little spray, no two together */
export function drawBeside(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, view0: number, view1: number, roam: number, there: number, t: number): void {
  const g = ctx.globalAlpha, mid = (view0 + view1) / 2, w = x1 - x0, many = Math.ceil(w / COMING.by), a = Math.max(x0, view0) + 96, b = Math.min(x1, view1) - 96, y0 = y - 13;
  for (let i = 0; i < many; i++) {
    // (one in three swims faster than the line he rides, and passes him; at the end of the water it begins again at the other)
    const at = x0 + ((i * COMING.by + 90 * ((i * 5) % 3) + roam * (1 + 0.55 * (i % 3))) % w), x = mid + (at - mid) * COMING.side;
    if (x < a || x > b) continue;
    const u = (t * 0.27 + i * 0.37) % 1, up = u < 0.12 ? u / 0.12 : u < 0.68 ? 1 : u < 0.8 ? (0.8 - u) / 0.12 : 0, near = Math.min(1, (x - a) / 60, (b - x) / 60);
    const k = up * up * (3 - 2 * up), z = i % 4 === 1 ? 1.15 : 1.3, name = i % 4 === 1 ? 'far-turtle' : i % 4 === 3 ? 'far-calf' : 'far-manatee';
    ctx.globalAlpha = g * there * near;
    if (k > 0) put(ctx, name, x, y0 + 58 * (1 - k) + 1.5 * Math.sin(t * 1.4 + i * 2), 1, y0 + 2, z, z);
    const spray = u < 0.2 ? 1 - Math.abs(u - 0.08) / 0.12 : u > 0.66 && u < 0.86 ? 1 - Math.abs(u - 0.76) / 0.1 : 0;
    if (spray > 0) { ctx.globalAlpha = g * there * near * spray * 0.7; put(ctx, 'foam', x + (u < 0.2 ? 34 : -20), y0 + 5, 1, NaN, 0.62, 0.42 + 0.3 * spray); }
  }
  ctx.globalAlpha = g;
}
/** a small flight of white birds going along with them, high over his head */
export function drawFlight(ctx: CanvasRenderingContext2D, y: number, view0: number, view1: number, t: number): void {
  const n = Math.floor(t / COMING.flight), u = (t % COMING.flight) / COMING.flight, w = view1 - view0;
  for (let k = 0; k < 4; k++) {
    const x = view0 - 60 + (w + 300) * u - 46 * k, z = 0.62 + 0.05 * ((k * 3 + n) % 3);
    if (x > view0 - 40 && x < view1 + 40) put(ctx, (t * 4.4 + k * 0.3) % 1 < 0.5 ? 'bird-up' : 'bird-down', x, y - 250 - 34 * ((n * 2) % 3) + (k % 2 ? 16 : -4) * k - 12 * Math.sin(u * 5 + k), 1, NaN, z, z);
  }
}
/** the water trembles: on every beat small rings jump all over it at once, and are gone; quieter once they run. Never one alone, and never where a head
 *  comes up: one ring by itself, wide and staying, is somebody else's (ringsUp.ts) */
export function drawTremble(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, t: number, quiet: boolean): void {
  const u = (t % COMING.beat) / COMING.beat, a = Math.min(1, t * 3) * (quiet ? 0.35 : 1) * Math.min(1, (1 - u) * 1.6), g = ctx.globalAlpha;
  if (a <= 0) return;
  for (let k = Math.ceil(x0 / 25); k * 25 < x1 - 20; k++) {
    // (nearer to him they are lower on the glass, and bigger)
    const j = ((k * 37) % 23) - 11, near = ((k * 29) % 11) / 10, x = k * 25 + j;
    if (x < x0 + 22 + 60 * near) continue;
    ctx.globalAlpha = g * a * (0.95 - 0.45 * near);
    const z = (0.45 + 0.55 * u) * (0.8 + 0.7 * near);
    put(ctx, 'tremble', x, y + 5 + 118 * near - 3 * Math.sin(u * Math.PI), 1, NaN, z, z);
  }
  ctx.globalAlpha = g;
}
/** white birds that sat along the water go up, all at once, over his head and away */
export function drawBirds(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  const g = ctx.globalAlpha;
  for (let k = 0; k < COMING.birds; k++) {
    const s = t - ((k * 5) % 8) * 0.07;
    if (s < 0) continue;
    const far = 0.75 + 0.1 * ((k * 3) % 5), px = x + 50 + ((k * 61) % 300) - s * (110 + 14 * ((k * 5) % 7)), py = y - 34 - ((k * 23) % 50) - s * (150 + 60 * s) * far;
    ctx.globalAlpha = g * Math.min(1, s * 8) * Math.min(1, (COMING.fly - t) * 2);
    put(ctx, (t * 7 + k * 0.4) % 1 < 0.5 ? 'bird-up' : 'bird-down', px, py, -1, NaN, far, far);
  }
  ctx.globalAlpha = g;
}

/** the heron's neck on the sheet (px), and how tall the strip is drawn (game px) */
const NECK = { x: 1736, y: 0, w: 304, h: 72, tall: 38 } as const;
/** where a heron's head is drawn, by its frame's (ax, ay): which way, how big. The test lays his feet beside it (neighbours.test.ts) */
export const heronHead = (b: Back, dip = 0): { x: number; y: number; f: 1 | -1; k: number } => ({ x: b.x - b.face * HERON_FLOOR.mid, y: b.y - b.up + dip, f: -b.face as 1 | -1, k: HERON_FLOOR.big });
/** the heron: its body stands still on its leg, its head is where the back is, and the neck bends between them */
function heron(ctx: CanvasRenderingContext2D, b: Back, L: NeighbourLook, t: number, cut: number, yawn: boolean): void {
  const f = b.face, low = 1 - L.lift, dip = b.on ? 0 : Math.max(0, Math.sin(t * 1.1 + b.x)) * 5 * low;
  const nx = b.x - f * 58, ny = b.y - 92, head = heronHead(b, dip), k = head.k, hx = head.x - f * 14 * k, hy = head.y + 16 * k;
  // (the sunken root he stands on: seen where the water is clear)
  put(ctx, 'heron-root', nx + f * 4, ny, -f as 1 | -1, cut);
  put(ctx, 'heron-body', nx + f * 4, ny, -f as 1 | -1, cut);
  // (the neck: out and down to the water when it is low, a long S when it is high)
  const c1x = nx + f * (18 + 30 * low), c1y = ny - 46 + 16 * L.lift, c2x = hx - f * (20 - 26 * low), c2y = hy + (hy < ny ? 34 : -46);
  // (Matt's own painted neck, straightened into a strip, laid along the bend in slices: base first, his front on the inner side)
  const im = sheet(), N = 40;
  if (im) {
    const at = (u: number): [number, number] => { const v = 1 - u, a = v * v * v, c = 3 * v * v * u, d = 3 * v * u * u, e = u * u * u; return [a * (nx - f * 9) + c * c1x + d * c2x + e * hx, a * (ny + 1) + c * c1y + d * c2y + e * (hy + 2)]; };
    let [x0, y0] = at(0);
    for (let i = 0; i < N; i++) {
      const [x1, y1] = at((i + 1) / N), len = Math.hypot(x1 - x0, y1 - y0);
      ctx.save(); ctx.translate(x0, y0); ctx.rotate(Math.atan2(y1 - y0, x1 - x0)); ctx.scale(1, f);
      ctx.drawImage(im, NECK.x + (i * NECK.w) / N, NECK.y, NECK.w / N, NECK.h, -1.1, -NECK.tall / 2, len + 2.2, NECK.tall); ctx.restore();
      x0 = x1; y0 = y1;
    }
  }
  put(ctx, yawn ? 'heron-wide' : 'heron-calm', head.x, head.y, head.f, cut, k, k);
}

/** going under NOW: the water breaks white all along her back and over it, her tail up behind her. Before it, through the warning, only at her two ends */
function churn(ctx: CanvasRenderingContext2D, b: Back, L: NeighbourLook, t: number): void {
  const g = ctx.globalAlpha, w = b.w / 2, n = Math.sin(t * 23);
  if (b.phase === 'sink') {
    const u = Math.min(1, b.t / 0.18), tall = 0.9 + 0.5 * Math.max(0, 1 - b.t / 0.6) + 0.08 * n;
    if (b.who === 'manatee' || b.who === 'calf') { const k = b.who === 'calf' ? 0.64 : 1; put(ctx, 'tail', b.x - b.face * (w + 26 * k), b.y - 46 * k * Math.sin(Math.min(1, b.t / 0.6) * Math.PI), b.face, b.y + 2, k, k); }
    ctx.globalAlpha = g * u;
    for (const [d, z] of [[-0.62, 1], [0.62, 0.9], [0, 1.15]] as const) put(ctx, 'foam', b.x + d * w, b.y + 4, d < 0 ? 1 : -1, NaN, z * (w / 62), z * tall);
  } else for (const d of [-1, 1] as const) { ctx.globalAlpha = g * L.shiver * 0.9; put(ctx, 'foam', b.x + d * (w + 2) + n, b.y + 4, d, NaN, 0.42, 0.42 + 0.1 * n); }
  ctx.globalAlpha = g;
}

/** over it and him: the water lapping at the body, its wake as it swims, the bubbles at its nose before it goes under. Never a ring: on this water rings
 *  mean that somebody is coming up (ringsUp.ts) */
export function neighbourWaterline(ctx: CanvasRenderingContext2D, b: Back, L: NeighbourLook, t: number): void {
  if (b.who === 'heron') return;
  if (b.phase === 'sink' || (L.shiver > 0 && !L.peek)) churn(ctx, b, L, t);
  const w = L.peek ? 34 * L.big : b.w / 2, f = b.face, go = Math.abs(b.v) > 12 ? (b.v > 0 ? 1 : -1) : 0, g = ctx.globalAlpha;
  if (b.up > -6) for (const d of [-1, 1] as const) {
    const m = Math.sin(t * 1.3 + d + b.w);
    ctx.globalAlpha = g * (0.62 + 0.25 * m);
    put(ctx, 'lap', b.x + d * (w * 0.82 + 4 * m), b.y + 1, d, NaN);
    if (go && d === -go) for (let k = 0; k < 2; k++) {
      const u = (t * 0.9 + k * 0.5) % 1;
      ctx.globalAlpha = g * 0.9 * Math.min(1, u * 5) * (1 - u);
      put(ctx, 'wake', b.x - go * (w + 26 + 58 * u), b.y + 2, go as 1 | -1, NaN, 0.8 + 0.5 * u);
    }
  }
  if ((L.shiver > 0 && !L.peek) || b.phase === 'sink') {
    const nose = b.x + f * (w + (b.who === 'caiman' ? 58 : b.who === 'turtle' ? 8 : b.who === 'calf' ? 34 : 52));
    for (let k = 0; k < 6; k++) {
      const u = (t * 1.7 + k * 0.173) % 1;
      ctx.globalAlpha = g * Math.min(1, (1 - u) * 2.6);
      const s = (0.9 + 0.3 * ((k * 7) % 4)) * (0.6 + 0.6 * u), x = nose + f * 8 + ((k * 13) % 44) - 22 + Math.sin(u * 7 + k) * 3;
      put(ctx, 'bubble', x, b.y - 6 - 62 * u, 1, NaN, s, s);
    }
  }
  ctx.globalAlpha = g;
}
