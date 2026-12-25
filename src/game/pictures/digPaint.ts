/**
 * digPaint — THE CARVING HE DIGS IN, IN STONE AND EARTH (ENG-W6MUD; dig.webp, how it is made: reference/art/w7-carve/dig.py): digArt.ts asks for its things by name, in its own cells. The ground is the world's own
 * earth, the same that lies in the hall; what he dug is pale stone. The board under everybody (earth, hard rock, his tunnels) changes only as he digs: it is laid once and then only where he dug, and
 * stamped whole. It knows no rule. False while the picture is not in: then the flat gray look is drawn.
 */
import AT from '../../assets/w7/dig.json' with { type: 'json' };
import { CarvedSheet } from '../carvedSheet.ts';
import type { DigGame } from './dig.ts';

export const DIG_URL = new URL('../../assets/w7/dig.webp', import.meta.url).href;
export type DigPart = keyof typeof AT;
/** a square, in the parts' own px; the board is laid at this many px a square */
const CELL = 50, PX = 100;
export const DIG_SHEET = new CarvedSheet<DigPart>(DIG_URL, AT as unknown as Record<DigPart, readonly number[]>, 1 / CELL);
type G = CanvasRenderingContext2D;
interface Board { cv: HTMLCanvasElement; g: G; seen: Uint8Array; epoch: number }
const boards = new WeakMap<DigGame, Board>();
let spare: HTMLCanvasElement | null = null;

/** his tunnels as one line through the squares' middles, those from x0 to x1, y0 to y1 */
function tunnels(g: G, q: DigGame, x0: number, y0: number, x1: number, y1: number) {
  g.beginPath();
  for (let y = Math.max(0, y0); y <= Math.min(q.rows - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(q.cols - 1, x1); x++) {
    const i = q.at(x, y); if (!q.dug[i]) continue;
    g.moveTo(x, y); g.lineTo(x + 0.001, y);
    if (q.right[i] && q.dug[i + 1]) { g.moveTo(x, y); g.lineTo(x + 1, y); }
    if (q.down[i] && q.dug[i + q.cols]) { g.moveTo(x, y); g.lineTo(x, y + 1); }
  }
  g.stroke();
}
/** lay the squares from x0, y0 to x1, y1 anew: the earth, the hard rock, his tunnels cut into it, pale stone with the shade of its upper edge on it, crumbs along its sides */
function lay(b: Board, q: DigGame, x0: number, y0: number, x1: number, y1: number) {
  const S = DIG_SHEET, earth = S.part('ground'), pale = S.part('dugStone'); if (!earth || !pale || typeof document === 'undefined') return;
  const g = b.g, w = (x1 - x0 + 1) * PX, h = (y1 - y0 + 1) * PX, t = (spare ??= document.createElement('canvas')); t.width = w; t.height = h;
  const s = t.getContext('2d'); if (!s) return;
  const k = earth.c.width / (9 * PX), from = (c: HTMLCanvasElement, to: G, X: number, Y: number) => to.drawImage(c, x0 * PX * k, y0 * PX * k, w * k, h * k, X, Y, w, h);
  g.setTransform(1, 0, 0, 1, 0, 0); from(earth.c, g, x0 * PX, y0 * PX);
  g.save(); g.beginPath(); g.rect(x0 * PX, y0 * PX, w, h); g.clip(); g.scale(PX, PX); g.translate(0.5, 0.5);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (q.rock[q.at(x, y)] && !(q.face && x === q.face.x && y === q.face.y)) S.put(g, 'hard', x, y);
  g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#1d1511'; g.lineWidth = 0.93; tunnels(g, q, x0 - 1, y0 - 1, x1 + 1, y1 + 1);
  // (pale stone in the shape of his line, and over it, along its upper left, the shade of the edge it is cut into)
  const line = (wide: number, colour: string, dx = 0, dy = 0) => { s.setTransform(PX, 0, 0, PX, (0.5 - x0 + dx) * PX, (0.5 - y0 + dy) * PX); s.lineCap = s.lineJoin = 'round'; s.strokeStyle = colour; s.lineWidth = wide; tunnels(s, q, x0 - 1, y0 - 1, x1 + 1, y1 + 1); };
  line(0.8, 'rgba(38, 27, 20, 0.62)'); s.globalCompositeOperation = 'destination-out'; line(0.74, '#000', 0.045, 0.07); s.globalCompositeOperation = 'destination-over'; s.setTransform(1, 0, 0, 1, 0, 0); from(pale.c, s, 0, 0);
  s.globalCompositeOperation = 'destination-in'; line(0.8, '#000'); s.globalCompositeOperation = 'source-over';
  g.drawImage(t, x0 - 0.5, y0 - 0.5, w / PX, h / PX);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = q.at(x, y); if (!q.dug[i]) continue; const up = y > 0 && q.down[i - q.cols], dn = q.down[i], lf = x > 0 && q.right[i - 1], rt = q.right[i], v = (x * 7 + y * 13) % 5; if (!dn) S.put(g, v % 2 ? 'crumb0' : 'crumb1', x - 0.24 + v * 0.1, y + 0.36, v > 2, 0.9); if (!up && v > 1) S.put(g, 'crumb1', x + 0.22 - v * 0.09, y - 0.42, false, 0.8); if (!lf && v % 3 === 0) S.put(g, 'crumb0', x - 0.41, y + 0.1); if (!rt && v % 3 === 1) S.put(g, 'crumb0', x + 0.41, y - 0.08, true); }
  g.restore();
}
/** what a square is as the board shows it: dug, and which ways it is open */
const look = (q: DigGame, i: number) => (q.dug[i] ? 1 : 0) | (q.right[i] ? 2 : 0) | (q.down[i] ? 4 : 0);
/** the board under everybody, its corner at the squares' own (-0.5, -0.5) */
export function drawBoard(g: G, q: DigGame): boolean {
  if (!DIG_SHEET.load() || typeof document === 'undefined') return false;
  let b = boards.get(q);
  if (!b) { const cv = document.createElement('canvas'), c = cv.getContext('2d'); if (!c) return false; cv.width = q.cols * PX; cv.height = q.rows * PX; b = { cv, g: c, seen: new Uint8Array(q.cols * q.rows), epoch: -1 }; boards.set(q, b); }
  let x0 = 99, y0 = 99, x1 = -1, y1 = -1;
  for (let i = 0; i < b.seen.length; i++) { const v = look(q, i); if (v !== b.seen[i]) { const x = i % q.cols, y = Math.floor(i / q.cols); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); b.seen[i] = v; } }
  if (b.epoch !== DIG_SHEET.epoch) { b.epoch = DIG_SHEET.epoch; lay(b, q, 0, 0, q.cols - 1, q.rows - 1); }
  else if (x1 >= 0) lay(b, q, Math.max(0, x0 - 1), Math.max(0, y0 - 1), Math.min(q.cols - 1, x1 + 1), Math.min(q.rows - 1, y1 + 1));
  g.drawImage(b.cv, -0.5, -0.5, q.cols, q.rows); return true;
}
/** one square of it as it was dug, into 0..1 (what falls out of the hall is a square of his own carving) */
export function drawSquare(g: G, q: DigGame, x: number, y: number): boolean {
  const b = boards.get(q); if (!b || b.epoch !== DIG_SHEET.epoch) return false;
  g.drawImage(b.cv, x * PX, y * PX, PX, PX, 0, 0, 1, 1); return true;
}
/** a square he dug as it goes back to rock before it falls: the earth's own picture comes over it (`u`), ahead of that the web of cracks runs through it and on into the next. Into the box X, Y, w, h */
export function drawGoing(g: G, x: number, y: number, X: number, Y: number, w: number, h: number, u: number): boolean {
  if (!DIG_SHEET.load()) return false;
  // (whole px: two squares never lie one over the other, nor is a line of light between them)
  const e = DIG_SHEET.part('ground')!, r = DIG_SHEET.part('cracks')!, was = g.globalAlpha, k = e.c.width / 9, c = r.c.width / 3, X0 = Math.round(X), Y0 = Math.round(Y), W = Math.round(X + w) - X0, H = Math.round(Y + h) - Y0;
  g.globalAlpha = was * u * 0.55; g.drawImage(e.c, (x % 9) * k, (y % 9) * k, k, k, X0, Y0, W, H);
  // (one web of cracks over all of them: it comes in one square after another, here and there)
  g.globalAlpha = was * Math.max(0, Math.min(1, u * 2.6 - (((x * 5 + y * 3) % 8) / 8) * 1.4)); g.drawImage(r.c, (x % 3) * c, (y % 3) * c, c, c, X0, Y0, W, H);
  g.globalAlpha = was; return true;
}
/** its frame on the wall (`r` the picture's place there, px of the world) and the light in it; of the six rows, or false: a square one is the crossings' (crossPaint.ts) */
export function drawDigFrame(g: G, r: { x: number; y: number; w: number; h: number }, lit: number): boolean {
  if (!DIG_SHEET.load() || Math.abs(r.h / r.w - 2 / 3) > 0.01) return false;
  const f = DIG_SHEET.part('frame')!, l = DIG_SHEET.part('lit')!, k = (r.w / 216) * CELL;
  g.drawImage(f.c, r.x + f.x * k, r.y + f.y * k, f.w * k, f.h * k);
  if (lit > 0) { const u = Math.min(1, lit), h = l.c.height * u; g.drawImage(l.c, 0, l.c.height - h, l.c.width, h, r.x + l.x * k, r.y + (l.y + l.h * (1 - u)) * k, l.w * k, l.h * u * k); }
  return true;
}
