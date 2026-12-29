/**
 * pieces/ferryPaint — CROCUS REX IN PAINT, for the Ferry (2-10; ferryPiece.ts asks for it when its row is `painted`; DIRECT-64). One sheet, src/assets/w2-ferry/crocus.webp, carved from his own painted frames
 * (reference/art/w2-ferry/sheet.py; nothing bought, nothing generated): his body with a flat back, his tail straight (bent here, slice by slice), his head shut and three times open, the neck he bends back over his
 * shoulder, his crown, himself on his back; and the three who come along, of World 2's own cast. By code only what lives: his eye, and the foam where he lies in the water.
 */
import AT from '../../assets/w2-ferry/crocus.json' with { type: 'json' };
import { PartSheet, type Part } from '../partSheet.ts';
import { FERRY } from '../ferry.ts';

type G = CanvasRenderingContext2D;
export const CROCUS_ART = new PartSheet(new URL('../../assets/w2-ferry/crocus.webp', import.meta.url).href, AT as unknown as Record<string, Part>, 'crocus');
/** where he looks from, on each head turned back, and on the shut one before him (px from the middle of his back) */
const EYES = { ajar: [155.3, -12.3], mid: [165.9, -20.9], wide: [168, -40.3], shut: [160.8, 13.6] } as const, FORE = [253, 20] as const;
/** the crown's foot on his brow: turned back with the mouth shut, and before him */
const BROW = { back: [181, -6, -0.2], fore: [233, 0, 0.24] } as const;
const INK = '#14160f';
export interface CrocusPose {
  /** the middle of his back, the angle he lies at */ x: number; y: number; angle: number;
  /** his head turned back, 0 to 1; how far the jaws stand open; how much it shakes */ face: number; jaws: number; shake: number;
  /** his eye: to Pokey (world px), wide for a fright, shut */ look: number; mood: 'sees' | 'wide' | 'shut';
  /** his crown: on him; how high it hops over his brow, and how it turns there */ crowned: boolean; hop: number; spin: number;
  /** he has rolled over, 0 to 1 */ over: number;
  /** the line his tail lies along: its height at x; from its end to its root */ tail: (x: number) => number; from: number; to: number;
}
/** HIS EYE: on the phone it says when he bites, so it is larger than a crocodile's */
function eye(c: G, x: number, y: number, p: CrocusPose, flip: number): void {
  const wide = p.mood === 'wide', rx = wide ? 11 : 9.5, ry = wide ? 11 : 7.5; c.save(); c.translate(x, y); c.rotate(flip * 0.22);
  if (p.mood === 'shut') { c.strokeStyle = INK; c.lineWidth = 3.2; c.lineCap = 'round'; c.beginPath(); c.arc(0, -3, 8, 0.35, Math.PI - 0.35); c.stroke(); c.restore(); return; }
  c.fillStyle = INK; c.beginPath(); c.ellipse(0, 0, rx + 2.6, ry + 2.6, 0, 0, 7); c.fill(); c.fillStyle = wide ? '#fff3c4' : '#ffd55e'; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 7); c.fill();
  const to = Math.max(-1, Math.min(1, p.look)); c.fillStyle = INK; c.beginPath(); c.ellipse(to * (rx - 4), wide ? 0 : -1, wide ? 2.6 : 3.4, wide ? 3 : ry - 1, 0, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(to * (rx - 4) + 1.6, -3, 1.7, 0, 7); c.fill();
  // (his brow over it: that is the look)
  if (!wide) { c.fillStyle = '#2b3322'; c.beginPath(); c.moveTo(-rx - 5, -ry - 1); c.quadraticCurveTo(0, -ry - 6, rx + 5, -ry - 1); c.lineTo(rx + 4, -ry + 3); c.quadraticCurveTo(0, -ry + 1.6, -rx - 4, -ry + 3); c.closePath(); c.fill(); }
  c.restore();
}
/** his tail along its line, slice by slice, each turned as the line is there: it bends and does not shear */
function tail(c: G, p: CrocusPose): void {
  const T = CROCUS_ART.parts.tail, pic = CROCUS_ART.cut('tail'); if (!pic) return; const N = 30, pts: Array<[number, number, number]> = []; let len = 0;
  for (let i = 0; i <= N * 2; i++) { const x = p.from + ((p.to - p.from) * i) / (N * 2), y = p.tail(x); if (i) len += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]); pts.push([x, y, len]); }
  const w = T[6], k = T[2] / w, s = len / w; let j = 0;
  for (let i = 0; i < N; i++) {
    const a = (len * i) / N, b = (len * (i + 1)) / N; while (j < pts.length - 2 && pts[j + 1][2] < a) j++; const at = (d: number, q: number) => { while (q < pts.length - 2 && pts[q + 1][2] < d) q++; const [x0, y0, l0] = pts[q], [x1, y1, l1] = pts[q + 1], u = (d - l0) / Math.max(1e-6, l1 - l0); return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u] as const; };
    const [x0, y0] = at(a, j), [x1, y1] = at(b, j), more = i < N - 1 ? 1.5 : 0, sw = (b - a) / s; c.save(); c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0)); c.drawImage(pic, (a / s) * k, 0, Math.min(sw + more / s, w - a / s) * k, T[3], 0, T[5], (sw + more / s) * s, T[7]); c.restore();
  }
}
export function drawCrocus(c: G, p: CrocusPose): boolean {
  if (!CROCUS_ART.load()) return false; const A = CROCUS_ART, F = FERRY;
  if (p.over >= 0.5) { c.save(); c.translate(p.x, p.y); c.scale(1, Math.max(0.05, 2 * p.over - 1)); A.put(c, 'over', 0, 0); c.restore(); return true; }
  c.save(); c.translate(0, 0); if (p.over > 0) { c.translate(0, p.y + 100); c.scale(1, 1 - 2 * p.over * 0.95); c.translate(0, -p.y - 100); }
  tail(c, p); c.translate(p.x, p.y); c.rotate(p.angle); A.put(c, 'body', 0, 0);
  const back = p.face >= 0.5, turn = Math.max(0.1, Math.abs(1 - 2 * p.face)), lifts = back ? Math.max(0, Math.sin(p.angle)) * F.neck * 0.5 : 0, crown = (at: readonly [number, number, number]) => { if (!p.crowned) return; c.save(); c.translate(at[0], at[1] - p.hop); c.rotate(at[2] + p.spin); A.put(c, 'crown', 0, 0); c.restore(); };
  if (back) {
    c.save(); c.translate(206, 44); c.scale(0.55 + 0.45 * turn, 1); c.translate(-206, -44); c.translate(0, -lifts * 0.55); A.put(c, 'neck', 0, 0); c.restore();
    c.translate(222, 10 - lifts); c.rotate(-0.6 * p.angle + p.shake); c.scale(turn, 1); c.translate(-222, -10); const j = p.jaws, n = j < 0.12 ? 'shut' : j < 0.4 ? 'ajar' : j < 0.72 ? 'mid' : 'wide'; A.put(c, `back-${n}`, 0, 0); if (n === 'shut') crown(BROW.back); eye(c, EYES[n][0], EYES[n][1], p, -1);
  } else { c.translate(212, 30); c.scale(turn, 1); c.rotate(p.shake); c.translate(-212, -30); A.put(c, 'head', 0, 0); crown(BROW.fore); eye(c, FORE[0], FORE[1], p, 1); }
  c.restore(); return true;
}
export function drawCrown(c: G, x: number, y: number, turn: number): void { c.save(); c.translate(x, y); c.rotate(turn); CROCUS_ART.put(c, 'crown', 0, 0); c.restore(); }
/** THE FOAM where he lies in the water: from x0 to x1 along `level`, small and never the same, more of it the more he rocks */
export function foam(c: G, x0: number, x1: number, level: (x: number) => number, t: number, rocks: number): void {
  c.save(); c.fillStyle = '#eef8f4'; const n = Math.round((x1 - x0) / 17); for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u + 5 * Math.sin(t * 1.3 + i * 2.1), k = 0.55 + 0.45 * Math.sin(t * 2.2 + i * 1.7), end = u < 0.06 || u > 0.94 ? 1.5 : 1; c.globalAlpha = 0.5 + 0.35 * k; c.beginPath(); c.ellipse(x, level(x) + 1.5, (7 + 4 * k) * end * (1 + rocks), (2.2 + 1.2 * k) * end * (1 + rocks), 0, 0, 7); c.fill(); } c.restore();
}
/** the three who come along, in the order they do: standing, walking, and how each says good day */
const CAST = [['mail', 'mailWalk', 'mail'], ['crier', 'crier', 'crierHat'], ['raft', 'raftWalk', 'raft']] as const;
export function drawGuest(c: G, i: number, x: number, y: number, tilt: number, faces: 1 | -1, walks: boolean, hails: boolean): boolean {
  if (!CROCUS_ART.load()) return false; const n = CAST[i % 3][hails ? 2 : walks ? 1 : 0]; c.save(); c.translate(x, y); c.rotate(tilt); c.scale(faces, 1); CROCUS_ART.put(c, n, 0, 0); c.restore(); return true;
}
