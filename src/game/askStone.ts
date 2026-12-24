/**
 * askStone — 7-1's STONES THAT ANSWER, carved out of World 7's own wall (SCOUT-W6; asks.webp; how it is made: reference/art/w7-asks/asks.py, on ART-W6's sculpt.py): the stone with eyes, the
 * gate as a standing stone, the cracked tile, the line and the light in it, the first door, and single wall stones any wall is laid of (courtWall.ts). faceArt.ts, crackArt.ts and
 * greatDoorArt.ts say when and where; here is only what they look like. Every function says whether it drew: false while the picture is not in yet.
 */
import { trackAtlas } from './atlasLoader.ts';
import { canvasLost } from './canvasLost.ts';
import AT from '../assets/w7/asks.json' with { type: 'json' };

export const ASKS_URL = new URL('../assets/w7/asks.webp', import.meta.url).href;
type G = CanvasRenderingContext2D;
type P2 = { x: number; y: number };
/** in the picture x, y, w, h; its box in the game's px x, y, w, h */
export const ASK_PARTS = AT as unknown as Record<string, readonly number[]>;
let im: HTMLImageElement | null = null, there = false;
/** each part cut out ONCE, into a small canvas of its own, as the picture comes in: the big sheet is never read in a frame */
const cuts = new Map<string, HTMLCanvasElement>();
export function askPart(n: string): HTMLCanvasElement | null {
  const had = cuts.get(n); if ((had && !canvasLost(had, 'asks')) || !im) return had ?? null;
  const p = ASK_PARTS[n], c = document.createElement('canvas'); c.width = p[2]; c.height = p[3]; c.getContext('2d')?.drawImage(im, p[0], p[1], p[2], p[3], 0, 0, p[2], p[3]); cuts.set(n, c); return c;
}
/** asked by every draw too: whatever let it go, it comes back */
export function loadAsks(): boolean {
  if (im || typeof Image === 'undefined') return there;
  const img = (im = new Image());
  trackAtlas(img, ASKS_URL, () => { there = true; for (const n of Object.keys(ASK_PARTS)) askPart(n); }, () => { im = null; }, () => { im = null; there = false; cuts.clear(); });
  return there;
}
/** a part with its own (0, 0) at (x, y) */
export function putAsk(g: G, n: string, x: number, y: number, kx = 1, ky = kx): void { const c = askPart(n), p = ASK_PARTS[n]; if (c) g.drawImage(c, x + p[4] * kx, y + p[5] * ky, p[6] * kx, p[7] * ky); }
/** ... only what of it lies between `y0` and `y1` (px of its own) */
function putBetween(g: G, n: string, x: number, y: number, kx: number, y0: number, y1: number): void {
  const c = askPart(n), p = ASK_PARTS[n]; if (!c) return;
  const a = Math.max(y0, p[5]), b = Math.min(y1, p[5] + p[7]), k = p[3] / p[7]; if (b > a) g.drawImage(c, 0, (a - p[5]) * k, p[2], (b - a) * k, x + p[4] * kx, y + a, p[6] * kx, b - a);
}
/** an eye: a heavy lid, then the open eye rising over it; it looks at him */
function eye(g: G, kind: 'ask' | 'gate' | 'door', x: number, y: number, open: number, big: number, gx: number, gy: number, pupil: string, small: number): void {
  if (open < 0.7) putAsk(g, `${kind}Lid`, x, y);
  if (open <= 0.03) return;
  putAsk(g, `${kind}Eye`, x, y, big, big * (0.16 + 0.84 * open)); putAsk(g, pupil, x + gx, y + gy * open, small, small * Math.min(1, 0.3 + 0.8 * open));
}
export interface AskLook { open: number; start: number; strain: number; swell: number }
/** where the parts of its face lie from the middle of its top: faceArt.ts FACE_PARTS */
export const ASK_AT = { eyeX: 27, eyeY: 43, browY: 21, cheekX: 41, cheekY: 68, mouthY: 78, h: 92, course: 46 } as const;
export function askStone(g: G, x: number, y: number, w: number, h: number, q: AskLook, gx: number, gy: number): boolean {
  if (!loadAsks()) return false;
  const m = x + w / 2, k = w / 120, A = ASK_AT, s = q.swell;
  // (what it stands on, down to where it comes out of the ground)
  for (let cy = A.h; cy < h - 1; cy += A.course) putBetween(g, 'course', m, y + cy, k, 0, Math.min(A.course, h - cy));
  putAsk(g, 'ask', m, y, k, 1);
  for (const d of [-1, 1]) { putAsk(g, 'askCheek', m + d * (Math.min(A.cheekX, w / 2 - 17) + 1.5 * s), y + A.cheekY, 1 + 0.28 * s, 1 + 0.36 * s); eye(g, 'ask', m + d * A.eyeX, y + A.eyeY, q.open, 1 + 0.17 * q.start, gx * 6, gy * 6, 'pupil', 1); }
  if (s > 0.12) putAsk(g, 'askOh', m, y + A.mouthY, 0.5 + 0.4 * s, 0.35 + 0.6 * s); else putAsk(g, 'askCalm', m, y + A.mouthY);
  putAsk(g, 'askBrow', m, y + A.browY - 5 - 3 * s - 5 * q.start + 7 * q.strain, 1 + 0.03 * s);
  return true;
}
/** a gate, its foot at `foot`, all of it that hangs under `top` */
export function askGate(g: G, x: number, top: number, w: number, foot: number, q: AskLook, his: P2): boolean {
  if (!loadAsks()) return false;
  const m = x + w / 2, k = w / 36, h = foot - top; for (let up = 0; up < h; up += 198) putBetween(g, 'gate', m, foot - up, k, -Math.min(up ? 198 : 206, h - up), up ? 0 : 8);
  if (h < 12) return true;
  const e = Math.min(1, k * 1.1), ey = foot - 15, ax = his.x - m, ay = his.y - ey, far = Math.max(1, Math.hypot(ax, ay));
  for (const d of [-1, 1]) eye(g, 'gate', m + d * 8.4 * k, ey, q.open, e * (1 + 0.14 * q.start), (ax / far) * 2, (ay / far) * 2, 'pupil', 0.36 * e);
  putAsk(g, 'gateBrow', m, ey - 9.5 - 3 * q.swell - 3 * q.start + 3 * q.strain, e);
  return true;
}
/** the tile, its top's left at (x, y); `going` 0 whole .. 1 letting go */
export function askTile(g: G, x: number, y: number, w: number, going: number, seed: number, ledge: 'left' | 'right' | undefined, ledgeY: number, t: number, grit: number): boolean {
  if (!loadAsks()) return false;
  const n = seed % 2 ? 'tileA' : 'tileB', was = g.globalAlpha;
  if (ledge) { if (ledge === 'left') putAsk(g, 'bracket', x, ledgeY + 18); else { g.save(); g.translate(x + w, 0); g.scale(-1, 1); putAsk(g, 'bracket', 0, ledgeY + 18); g.restore(); } }
  if (going < 1) putAsk(g, n, x, y, w / 120, 1);
  if (going > 0) { g.globalAlpha = was * Math.min(1, going); putAsk(g, `${n}Open`, x, y, w / 120, 1); g.globalAlpha = was; }
  for (let i = 0; i < grit; i++) { const u = (t * 1.9 + i * 0.37 + seed * 0.13) % 1; putAsk(g, i % 2 ? 'gritA' : 'gritB', x + w * ((i * 0.173 + 0.08) % 1), y + 20 + u * u * 74, 0.7 + (i % 3) * 0.2); }
  return true;
}
/** one puff of dust, `r` px round */
export function askPuff(g: G, x: number, y: number, r: number): boolean { if (!loadAsks()) return false; putAsk(g, 'puff', x, y, r / 13); return true; }

/** the line between two stones, laid once: each of its straight pieces a dark canvas and a lit one, as long as it is */
interface Leg { x: number; y: number; w: number; h: number; from: number; len: number; way: 'H' | 'V'; back: boolean; dark: HTMLCanvasElement; lit: HTMLCanvasElement }
const lines = new WeakMap<object, { legs: Leg[]; all: number }>(), HALF_LINE = 9;
/** no canvas longer than this (px of the game): a phone's own limit is 4096 */
const LEG_MOST = 1800;
function legsOf(pts: ReadonlyArray<P2>): { legs: Leg[]; all: number } {
  const had = lines.get(pts); if (had && !had.legs.some((q) => canvasLost(q.dark, 'askLine') || canvasLost(q.lit, 'askLine'))) return had;
  const legs: Leg[] = []; let all = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], long = Math.abs(b.x - a.x) + Math.abs(b.y - a.y), way = a.y === b.y ? 'H' : 'V', back = way === 'H' ? b.x < a.x : b.y < a.y;
    for (let at = 0; at < long - 0.01; at += LEG_MOST) {
      // (its ends run on under the next one's by half its width: the corners are whole)
      const len = Math.min(LEG_MOST, long - at), o = back ? long - at - len : at, x0 = Math.min(a.x, b.x) + (way === 'H' ? o : 0), y0 = Math.min(a.y, b.y) + (way === 'V' ? o : 0), e = 4, L = len + 2 * e;
      const lay = (n: string) => { const c = document.createElement('canvas'), wide = 2 * HALF_LINE, p = ASK_PARTS[n], q = askPart(n); c.width = Math.ceil(2 * (way === 'H' ? L : wide)); c.height = Math.ceil(2 * (way === 'H' ? wide : L)); const g = c.getContext('2d'); if (g && q) { g.scale(2, 2); for (let k = 0; k < L; k += 120) g.drawImage(q, (way === 'H' ? k : HALF_LINE) + p[4], (way === 'H' ? HALF_LINE : k) + p[5], p[6], p[7]); } return c; };
      legs.push({ x: x0 - (way === 'H' ? e : HALF_LINE), y: y0 - (way === 'H' ? HALF_LINE : e), w: way === 'H' ? L : 2 * HALF_LINE, h: way === 'H' ? 2 * HALF_LINE : L, from: all + at, len, way, back, dark: lay(`groove${way}`), lit: lay(`light${way}`) });
    }
    all += long;
  }
  const laid = { legs, all }; lines.set(pts, laid); return laid;
}
/** the groove, and the light that has run `light` of the way along it. Only straight across and straight down; any other line is not its */
export function askLine(g: G, pts: ReadonlyArray<P2>, light: number): boolean {
  if (!loadAsks() || pts.some((p, i) => i > 0 && p.x !== pts[i - 1].x && p.y !== pts[i - 1].y)) return false;
  const { legs, all } = legsOf(pts), run = all * Math.min(1, light);
  for (const q of legs) g.drawImage(q.dark, q.x, q.y, q.w, q.h);
  if (light <= 0) return true;
  for (const q of legs) {
    const u = Math.min(1, (run - q.from) / q.len); if (u <= 0) break;
    const n = (u >= 1 ? 1 : (4 + u * q.len) / (q.len + 8)), o = q.back ? 1 - n : 0, W = q.lit.width, H = q.lit.height;
    if (q.way === 'H') g.drawImage(q.lit, o * W, 0, n * W, H, q.x + o * q.w, q.y, n * q.w, q.h); else g.drawImage(q.lit, 0, o * H, W, n * H, q.x, q.y + o * q.h, q.w, n * q.h);
    if (u < 1) putAsk(g, 'spark', q.way === 'H' ? q.x + 4 + (q.back ? 1 - u : u) * q.len : q.x + HALF_LINE, q.way === 'V' ? q.y + 4 + (q.back ? 1 - u : u) * q.len : q.y + HALF_LINE);
  }
  return true;
}

/** the first door, its foot's middle at (x, foot); its big toe from `toeAt` to `toeEnd` */
export function askDoor(g: G, x: number, foot: number, q: { near: number; far: number; mouth: number; toe: number }, his: P2, breath: number, jaw: number, toeAt: number, toeEnd: number, gives: number): boolean {
  if (!loadAsks()) return false;
  putAsk(g, 'door', x, foot);
  // (what waits behind it: two small lights far in, as he comes)
  if (q.mouth > 0.02) { const was = g.globalAlpha; g.globalAlpha = was * q.mouth; putAsk(g, 'spark', x + 70, foot - 62, 0.42); putAsk(g, 'spark', x + 84, foot - 50, 0.3); g.globalAlpha = was; }
  putBetween(g, 'doorJaw', x, jaw, 1, -6, foot - jaw + 1);
  for (const [d, open] of [[-1, q.near], [1, q.far]] as const) {
    putAsk(g, 'doorCheek', x + d * 84, foot - 162 - breath, 1 + breath * 0.03);
    const ex = x + d * 62, ey = foot - 232, ax = his.x - ex, ay = his.y - ey, far = Math.max(1, Math.hypot(ax, ay));
    eye(g, 'door', ex, ey, open, 1, (ax / far) * 14, (ay / far) * 14, 'doorPupil', 1);
  }
  putAsk(g, 'doorBrow', x, foot - 296 - breath);
  putBetween(g, 'toe', toeAt + ((toeEnd - toeAt) * 71) / 145, foot - 13 + gives, (toeEnd - toeAt) / 145, -8, 17 - gives);
  return true;
}
