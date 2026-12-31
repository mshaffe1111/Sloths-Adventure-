/**
 * pieces/ferryPaint — CROCUS REX IN PAINT, for the Ferry (2-10; ferryPiece.ts asks for it when its row is `painted`; DIRECT-64). One sheet, src/assets/w2-ferry/crocus.webp, carved from his own painted frames
 * (reference/art/w2-ferry/sheet.py; nothing bought, nothing generated): his body with a flat back, his tail straight (bent here, slice by slice), his head shut and three times open, the neck he bends back over his
 * shoulder, his crown, himself on his back; and the three who come along, of World 2's own cast. By code only what lives: his eye, and the foam where he lies in the water.
 */
import AT from '../../assets/w2-ferry/crocus.json' with { type: 'json' };
import { PartSheet, type Part } from '../partSheet.ts';
import { FERRY } from '../ferry.ts';
import { drawFx } from '../bossFx.ts';
import { glowPic } from '../glow.ts';
import { stamp } from '../openWaterArt.ts';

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
  /** his head in a bow: up, minus; down, plus (radians) */ nod?: number;
  /** he has rolled over, 0 to 1 */ over: number; /** his feet, how far they are swung now (radians) */ paddles: number;
  /** the line his tail lies along, from its end to its root, world px */ tail: ReadonlyArray<readonly [number, number]>;
}
/** HIS EYE: on the phone it says when he bites, so it is larger than a crocodile's */
function eye(c: G, x: number, y: number, p: CrocusPose, flip: number): void {
  const wide = p.mood === 'wide', rx = wide ? 11 : 9.5, ry = wide ? 11 : 7.5; c.save(); c.translate(x, y); c.rotate(flip * 0.22);
  if (p.mood === 'shut') { c.fillStyle = '#454b33'; c.beginPath(); c.ellipse(0, 0, 11, 8.5, 0, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 3.2; c.lineCap = 'round'; c.beginPath(); c.arc(0, -3, 8, 0.35, Math.PI - 0.35); c.stroke(); c.restore(); return; }
  c.fillStyle = INK; c.beginPath(); c.ellipse(0, 0, rx + 2.6, ry + 2.6, 0, 0, 7); c.fill(); c.fillStyle = wide ? '#fff3c4' : '#ffd55e'; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 7); c.fill();
  const to = Math.max(-1, Math.min(1, p.look)); c.fillStyle = INK; c.beginPath(); c.ellipse(to * (rx - 4), wide ? 0 : -1, wide ? 2.6 : 3.4, wide ? 3 : ry - 1, 0, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(to * (rx - 4) + 1.6, -3, 1.7, 0, 7); c.fill();
  // (his brow over it: that is the look)
  if (!wide) { c.fillStyle = '#2b3322'; c.beginPath(); c.moveTo(-rx - 5, -ry - 1); c.quadraticCurveTo(0, -ry - 6, rx + 5, -ry - 1); c.lineTo(rx + 4, -ry + 3); c.quadraticCurveTo(0, -ry + 1.6, -rx - 4, -ry + 3); c.closePath(); c.fill(); }
  c.restore();
}
/** his tail along its line, slice by slice, each turned as the line is there; where it bends up they fan out below, so each is as much longer as the fan is open */
function tail(c: G, line: CrocusPose['tail']): void {
  const T = CROCUS_ART.parts.tail, pic = CROCUS_ART.cut('tail'), n = line.length; if (!pic || n < 3) return; const at = [0]; for (let i = 1; i < n; i++) at.push(at[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const len = at[n - 1], N = 84, w = T[6], k = T[2] / w, s = len / w, P = (d: number): [number, number] => { let q = 0; while (q < n - 2 && at[q + 1] < d) q++; const u = (d - at[q]) / Math.max(1e-6, at[q + 1] - at[q]); return [line[q][0] + (line[q + 1][0] - line[q][0]) * u, line[q][1] + (line[q + 1][1] - line[q][1]) * u]; };
  const turn = (i: number) => { const [x0, y0] = P(Math.max(0, (len * (i - 0.6)) / N)), [x1, y1] = P(Math.min(len, (len * (i + 1.6)) / N)); return Math.atan2(y1 - y0, x1 - x0); };
  for (let i = 0; i < N; i++) {
    const [x, y] = P((len * i) / N), r = turn(i), bend = i < N - 1 ? Math.abs(Math.atan2(Math.sin(turn(i + 1) - r), Math.cos(turn(i + 1) - r))) : 0, sw = w / N, more = Math.min(w - sw * (i + 1), 1.2 + (bend * T[7] * (0.35 + (0.65 * i) / N)) / s);
    c.save(); c.translate(x, y); c.rotate(r); c.drawImage(pic, sw * i * k, 0, (sw + more) * k, T[3], 0, T[5], (sw + more) * s, T[7]); c.restore();
  }
}
/** THE LINE OF HIS TAIL: flat along `lies` (on the bank, or in the water) and, as it stands up, a curl behind whoever is on his back; `stood` 0 to 1. The root is on his body, at (x, y), which lies at `angle` */
export function tailLine(x: number, y: number, angle: number, lies: (x: number) => number, from: number, stood: number, sway: number): Array<[number, number]> {
  const N = 48, out: Array<[number, number]> = [], ca = Math.cos(angle), sa = Math.sin(angle), C: ReadonlyArray<readonly [number, number]> = [[34 + sway * 0.6, -132], [2 + sway * 0.5, -140], [-40 + sway * 0.3, -122], [-66, -80], [-70, -34], [-52, -6], [-22, 0], [0, 0]];
  const cat = (u: number): [number, number] => { const q = Math.min(C.length - 2, Math.floor(u * (C.length - 1))), v = u * (C.length - 1) - q, p = (i: number) => C[Math.max(0, Math.min(C.length - 1, i))], f = (d: 0 | 1) => 0.5 * (2 * p(q)[d] + (p(q + 1)[d] - p(q - 1)[d]) * v + (2 * p(q - 1)[d] - 5 * p(q)[d] + 4 * p(q + 1)[d] - p(q + 2)[d]) * v * v + (3 * p(q)[d] - p(q - 1)[d] - 3 * p(q + 1)[d] + p(q + 2)[d]) * v * v * v); return [f(0), f(1)]; };
  for (let i = 0; i <= N; i++) { const u = i / N, fx = from + (x - from) * u, fy = lies(fx), [cx, cy] = cat(u), wx = x + cx * ca - cy * sa, wy = y + cx * sa + cy * ca; out.push([fx + (wx - fx) * stood, fy + (wy - fy) * stood]); } return out;
}
/** the shade his belly comes out of: its numbers never change, so it is made once, not in every frame (the draw check, ENG-W5H 12-30) */
let belowIt: CanvasGradient | null = null; const shade = (c: G): CanvasGradient => { const g = c.createLinearGradient(0, 62, 0, 76); g.addColorStop(0, 'rgba(37,42,29,0)'); g.addColorStop(1, '#252a1d'); return g; };
/** how far under the line of his back his belly lies, s px from his middle, once he has rolled over (measured on the picture `over`): Pokey stands on it, he floated a hand's breadth above (DIRECT-63) */
const BELLY = [[-215, 21], [-155, 19], [-110, 12], [-60, 14], [0, 14], [70, 11], [100, 20], [130, 28], [175, 39]] as const;
export function bellyAt(s: number): number { const B = BELLY, i = Math.max(0, Math.min(B.length - 2, B.findIndex((q) => q[0] > s) - 1)), k = Math.max(0, Math.min(1, (s - B[i][0]) / (B[i + 1][0] - B[i][0]))); return s >= B[B.length - 1][0] ? B[B.length - 1][1] : B[i][1] + (B[i + 1][1] - B[i][1]) * k; }
export function drawCrocus(c: G, p: CrocusPose): boolean {
  if (!CROCUS_ART.load()) return false; const A = CROCUS_ART, F = FERRY;
  /* (halfway round he is under: he goes in, and comes up grinning, and is never seen flat in the air, DIRECT-53) */ const dips = 70 * Math.sin(Math.PI * p.over); if (p.over >= 0.5) { c.save(); c.translate(p.x, p.y + dips); c.rotate(p.angle); shine(c, 205, 14, 215, 135, 0.55 * (2 * p.over - 1)); c.scale(1, 0.4 + 1.2 * (p.over - 0.5)); A.put(c, 'over', 0, 0); c.restore(); return true; }
  c.save(); c.translate(0, 0); if (p.over > 0) { c.translate(0, p.y + 100 + dips); c.scale(1, 1 - 1.2 * p.over); c.translate(0, -p.y - 100); }
  /* (its cut end lies well under his body) */ const [rx, ry] = p.tail[p.tail.length - 1]; tail(c, [...p.tail, [rx + 24 * Math.cos(p.angle), ry + 24 * Math.sin(p.angle)]]); c.translate(p.x, p.y); c.rotate(p.angle); for (const [n, x, y, k] of [['pawB', -140, 70, 1], ['pawF', 46, 76, -1]] as const) { c.save(); c.translate(x, y); c.rotate(p.paddles * k); A.put(c, n, -x, -y); c.restore(); }
  // (his breast goes on under the bend and into the water, behind his belly: it ended there in a sharp corner, and the rock showed through, ART-W6)
  if (p.face >= 0.5) { c.fillStyle = '#252a1d'; c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.moveTo(120, 60); c.lineTo(120, 118); c.quadraticCurveTo(196, 142, 252, 104); c.lineTo(236, 66); c.closePath(); c.fill(); c.beginPath(); c.moveTo(120, 118); c.quadraticCurveTo(196, 142, 252, 104); c.stroke(); }
  A.put(c, 'body', 0, 0);
  // (and at the other end his belly runs on from the tail's own line, one line, down into the water: two cut ends met there, with a step and a notch)
  c.fillStyle = (belowIt ??= shade(c)); c.strokeStyle = INK; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-250, 70); c.quadraticCurveTo(-196, 80, -138, 116); c.lineTo(-138, 62); c.lineTo(-250, 62); c.closePath(); c.fill(); c.beginPath(); c.moveTo(-250, 70); c.quadraticCurveTo(-196, 80, -138, 116); c.stroke();
  const back = p.face >= 0.5, turn = Math.max(0.1, Math.abs(1 - 2 * p.face)), lifts = back ? Math.max(0, Math.sin(p.angle)) * F.neck * 0.5 : 0, crown = (at: readonly [number, number, number]) => { if (!p.crowned) return; c.save(); c.translate(at[0], at[1] - p.hop); c.rotate(at[2] + p.spin); A.put(c, 'crown', 0, 0); c.restore(); };
  if (back) {
    c.save(); c.translate(206, 44); c.scale(0.55 + 0.45 * turn, 1); c.translate(-206, -44); c.translate(0, -lifts * 0.55); A.put(c, 'neck', 0, 0); c.restore();
    c.translate(222, 10 - lifts); c.rotate(-0.6 * p.angle + p.shake); c.scale(turn, 1); c.translate(-222, -10); const j = p.jaws, n = j < 0.12 ? 'shut' : j < 0.4 ? 'ajar' : j < 0.72 ? 'mid' : 'wide'; A.put(c, `back-${n}`, 0, 0); if (n === 'shut') crown(BROW.back); eye(c, EYES[n][0], EYES[n][1], p, -1);
  } else {
    c.translate(212, 30); c.scale(turn, 1); c.translate(-212, -30); const nod = p.nod ?? 0, half = (over: boolean) => { c.beginPath(); if (over) c.rect(150, -160, 260, 253); else c.rect(150, 88, 260, 120); c.clip(); };
    // (in a bow his head goes by itself: the foot under the chin is in the same picture, and stays where it is)
    if (nod) { c.save(); half(false); A.put(c, 'head', 0, 0); c.restore(); }
    c.translate(212, 44); c.rotate(p.shake + nod); c.translate(-212, -44); if (nod) { c.save(); half(true); } A.put(c, 'head', 0, 0); if (nod) c.restore(); crown([BROW.fore[0], BROW.fore[1], BROW.fore[2] + 0.5 * nod]); eye(c, FORE[0], FORE[1], p, 1);
  }
  c.restore(); return true;
}
export function drawCrown(c: G, x: number, y: number, turn: number): void { c.save(); c.translate(x, y); c.rotate(turn); CROCUS_ART.put(c, 'crown', 0, 0); c.restore(); }
/** THE FOAM where he lies in the water: from x0 to x1 along `level`, small and never the same, more of it the more he rocks */
export function foam(c: G, x0: number, x1: number, level: (x: number) => number, t: number, rocks: number): void {
  c.save(); c.fillStyle = '#eef8f4'; const n = Math.round((x1 - x0) / 17); for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u + 5 * Math.sin(t * 1.3 + i * 2.1), k = 0.55 + 0.45 * Math.sin(t * 2.2 + i * 1.7), end = u < 0.06 || u > 0.94 ? 1.5 : 1; c.globalAlpha = 0.5 + 0.35 * k; c.beginPath(); c.ellipse(x, level(x) + 1.5, (7 + 4 * k) * end * (1 + rocks), (2.2 + 1.2 * k) * end * (1 + rocks), 0, 0, 7); c.fill(); } c.restore();
}
/** WATER THROWN UP at x, `u` from 0 (it breaks) to 1 (it is down again), so much of it (0 to 1): the game's own painted splash, it rises and falls. It was nine white dots, side by side on the water, and read as a ruler laid under his chin (the lead, 12-30) */
export function spray(c: G, x: number, water: number, u: number, much = 1): void {
  if (u <= 0 || u >= 1) return; const up = Math.sin(Math.PI * Math.pow(u, 0.6)), wide = (120 + 90 * u) * (0.55 + 0.45 * much); drawFx(c, 'splash', x, water + 10, wide, { ay: 1, h: wide * Math.max(0.1, 0.85 * up), alpha: Math.min(1, (1 - u) * 3), cut: true });
}
/** the bough: the river's own long log, end to end across the picture; it goes by with the liana (`at`: a point of it, world px) */
export function drawBough(c: G, x0: number, x1: number, y: number, at: number, /** where it begins and ends, thin there and round. It went right across the picture, there and gone in one step (the jump test, 12-31) */ from = -Infinity, to = Infinity): boolean {
  if (!CROCUS_ART.load()) return false; const P = CROCUS_ART.parts.bough, w = P[6] - 1, T = BOUGH.thins, a = Math.max(x0, from), b = Math.min(x1, to); if (b <= a) return true; const top = y + P[5], foot = top + P[7], mid = top + 33;
  const ends = [from + T > x0 ? [from, 1] : null, to - T < x1 ? [to, -1] : null].filter((e) => e !== null), tip = (x: number, d: number) => { c.moveTo(x + d * T, top + 13); c.bezierCurveTo(x + d * T * 0.45, top + 14, x + d * 6, top + 21, x, mid); c.bezierCurveTo(x + d * 6, top + 43, x + d * T * 0.45, foot - 1, x + d * T, foot - 1); };
  c.save(); if (ends.length) { c.beginPath(); for (const [x, d] of ends) tip(x, d); const l = ends.some((e) => e[1] > 0) ? from + T : x0, r = ends.some((e) => e[1] < 0) ? to - T : x1; if (r > l) c.rect(l - 0.5, top - 4, r - l + 1, P[7] + 8); c.clip(); }
  for (let i = Math.floor((a - at) / w); at + i * w < b; i++) { c.save(); c.translate(at + i * w + (i % 2 ? w : 0), y); if (i % 2) c.scale(-1, 1); CROCUS_ART.put(c, 'bough', 0, 0); c.restore(); }
  c.restore(); if (ends.length) { c.save(); c.strokeStyle = 'rgba(74,48,40,.7)'; c.lineWidth = 1.2; c.beginPath(); for (const [x, d] of ends) tip(x, d); c.stroke(); c.restore(); } return true;
}
/** its ends are so long (px); and how far it reaches from the liana: farther than any phone sees in round two, and not so far that it is in the picture before he swims, or after */
export const BOUGH = { thins: 130, back: 640, fore: 940 } as const;
/** lily pads on the water, going by: that is how one sees that he swims. `from`: none before this one's place in the river; `clear`: none from here on, and the last of them fades */
export function drawPads(c: G, x0: number, x1: number, level: (x: number) => number, ran: number, t: number, clear: number, from = -Infinity): void {
  if (!CROCUS_ART.load()) return; const step = 210; for (let i = Math.floor((x0 + ran) / step) - 1; i * step - ran < x1 + 60; i++) { const h = ((i * 7919) % 97 + 97) % 97, x = i * step - ran + h; if (h % 5 === 0 || x >= clear || x + ran < from) continue; const y = level(x) + 10 + (h % 3) * 9; c.save(); c.globalAlpha *= Math.min(1, (clear - x) / 70); c.translate(x, y); c.rotate(0.05 * Math.sin(t * 1.4 + i)); c.scale(h % 2 ? 1 : -1, 1); CROCUS_ART.put(c, h % 4 ? 'pad' : 'padB', 0, 0, 0.9 + (h % 3) * 0.14); c.restore(); }
}
/** a calm bright place in the evening behind his head, so that nothing grows out of his grin: one soft picture, made once */
function shine(c: G, x: number, y: number, rx: number, ry: number, a: number): void { if (a <= 0 || typeof document === 'undefined') return; const pic = glowPic('#ffe2ae'); c.save(); c.globalAlpha = Math.min(1, a); for (const k of [1.25, 0.95, 0.65]) c.drawImage(pic, x - rx * k, y - ry * k, rx * 2 * k, ry * 2 * k); c.restore(); }
/** the deep closes over the village's painting, which ends at another height in each of its layers: a hard line across still water upright. Behind him, clear at the top, all water from `DIM.to` down */
const DIM = { from: 34, to: 118 }; let dim: HTMLCanvasElement | null = null;
export function drawDepth(c: G, x0: number, x1: number, water: number, foot: number): void {
  if (typeof document === 'undefined' || x1 <= x0 || foot <= water + DIM.from) return;
  if (!dim) { dim = document.createElement('canvas'); dim.width = 2; dim.height = 64; const q = dim.getContext('2d'); if (q) { const g = q.createLinearGradient(0, 0, 0, 64); for (const k of [0, 0.25, 0.5, 0.75, 1]) g.addColorStop(k, `rgba(92,118,116,${k * k * (3 - 2 * k)})`); q.fillStyle = g; q.fillRect(0, 0, 2, 64); } }
  c.drawImage(dim, x0, water + DIM.from, x1 - x0, DIM.to - DIM.from); if (foot > water + DIM.to) { c.fillStyle = 'rgb(92,118,116)'; c.fillRect(x0, water + DIM.to - 0.5, x1 - x0, foot - water - DIM.to + 2); }
}
/** WHAT LIES ON THE BED of his river: a jetty that sank, a mailbox, the village's old bell, weeds, and the king's own throne; and an otter on its way, faster when he slams down */
export function drawDeep(c: G, x0: number, x1: number, water: number, foot: number, ran: number, fled: number, t: number): void {
  if (!CROCUS_ART.load() || foot < water + 120) return; const bed = water + 470, span = 1900, A = CROCUS_ART, H = [['weed', 60, 20], ['throne', 215, 0], ['weedB', 330, 14], ['jetty', 560, 24], ['weed', 700, 10], ['bell', 830, 4], ['weedB', 960, 16], ['mailbox', 1110, 0], ['weed', 1230, 18], ['banner', 1400, 0], ['weedB', 1500, 8], ['weed', 1740, 16]] as const, at = (q: number, w: number) => x0 - w + ((((q - x0 + w) % span) + span) % span);
  c.fillStyle = '#2f6167'; c.beginPath(); c.moveTo(x0 - 60, foot + 4); for (let x = Math.floor(x0 / 30) * 30 - 60; x <= x1 + 60; x += 30) c.lineTo(x, bed - 14 - 13 * Math.sin((x + ran) * 0.009) - 6 * Math.sin((x + ran) * 0.023)); c.lineTo(x1 + 60, foot + 4); c.closePath(); if (foot > bed - 40) c.fill();
  for (const [i, [n, hx, down]] of H.entries()) { const x = at(1010 + hx - 215 + 0 - ran, 130); if (x > x1 + 130) continue; const sway = n.startsWith('weed') ? 0.05 * Math.sin(t * 0.8 + i) : n === 'jetty' ? 0.16 : n === 'throne' ? -0.07 : 0.1 * ((i % 3) - 1); c.save(); c.translate(x, bed + down); c.rotate(sway); A.put(c, n, 0, 0); c.restore(); }
  const o = at(700 - ran * 0.8 + fled * 1.5 + t * 34, 90); if (o < x1 + 90) { c.save(); c.translate(o, water + 300 + 26 * Math.sin(t * 0.7)); c.rotate(0.1 * Math.cos(t * 0.7)); c.scale(1, 1 + 0.03 * Math.sin(t * 7)); A.put(c, 'otter', 0, 0); c.restore(); }
}
/** a few fish under him, in no hurry; he slams down, and they are off (`fled`: how far they have swum, px; more of it when they are frightened) */
export function drawFish(c: G, x0: number, x1: number, water: number, ran: number, fled: number, t: number): void {
  const span = 1500, H = [[90, 150], [330, 230], [560, 120], [700, 300], [930, 190], [1120, 260], [1340, 135], [1420, 340]] as const;
  for (const [i, [hx, hy]] of H.entries()) { const dir = i % 3 === 1 ? -1 : 1, q = hx - ran * 0.8 + dir * fled * (0.8 + 0.1 * (i % 4)), x = x0 - 60 + ((((q - x0) % span) + span) % span); if (x > x1 + 40) continue; /* (out of the bank's shade, and into it) */ const a = c.globalAlpha; c.globalAlpha = a * Math.min(1, (x - x0 + 60) / 50); stamp(c, 'fish', (i % 3) * 2 + (Math.floor(t * 6 + i) & 1), x, water + hy + 9 * Math.sin(t * 0.9 + i * 2), 1.7, dir); c.globalAlpha = a; }
}
/** the three who come along, in the order they do: standing, walking, and how each says good day */
const CAST = [['mail', 'mailWalk', 'mail'], ['crier', 'crier', 'crierHat'], ['raft', 'raftWalk', 'raft']] as const;
export function drawGuest(c: G, i: number, x: number, y: number, tilt: number, faces: 1 | -1, walks: boolean, hails: boolean): boolean {
  if (!CROCUS_ART.load()) return false; const n = CAST[i % 3][hails ? 2 : walks ? 1 : 0]; c.save(); c.translate(x, y); c.rotate(tilt); c.scale(faces, 1); CROCUS_ART.put(c, n, 0, 0); c.restore(); return true;
}
