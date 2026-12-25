/**
 * THE GOLEM'S HALL, DRAWN (hall.ts; pieces/hallPiece.ts), in the great sleeper's own stone (holdStone.ts; ART-W6). Till that picture is in, gray: SCOUT-W7's figures from the gray page (design/v2/w7-halls-page, b87c687f1), in the hall's own px. Stand-ins: the
 * sentries' looks and the golem's stone come painted from the world's art. A piece that can go has a gold rim, so it is told from plain floor (the lead, 12-23).
 */
import { solidBand } from './backdropOpen.ts';
import { drawHeld } from './heldPicture.ts'; // (ENG-LIGHT)
import { drawSentryMan } from './sentryArt.ts';
import { shaft, type Palm } from './hallPalm.ts';
import type { Man, SentryRow } from './sentryMan.ts';
import { sentryReady } from './sentrySprite.ts';
import { drawFlowerSprite } from './flowerSprites.ts';
import { holdBone, holdDim, holdDoor, holdDress, holdFade, holdFloor, holdHand, holdLay, holdPut, holdSide, loadHold } from './holdStone.ts';
import { floorRuns, HALL, footOf, hopOf, left, passOf, wide, would, type HallLaid, type HallRun, type Piece, type Sentry } from './hall.ts';

const INK = '#343943', STONE = ['#6b7484', '#7b8596', '#737d8e'], TOP = '#a9b1bd', LIGHT = '#8f99a9', GOLD = '#ffd98a';
const { piece: PW, thick: TH, floor: FH } = HALL;
type Ctx = CanvasRenderingContext2D;
const box = (c: Ctx, x: number, y: number, w: number, h: number, r: number, fill: string, ink?: string) => { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); if (ink) { c.strokeStyle = ink; c.lineWidth = 2; c.stroke(); } };
const line = (c: Ctx, p: ReadonlyArray<readonly [number, number]>, w: number, ink: string) => { c.strokeStyle = ink; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke(); };
const dot = (c: Ctx, x: number, y: number, a: number, b: number, fill: string) => { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); };

/** a stone hand reaching out to side d: how far (0..1) and how closed (0..1) */
function hand(c: Ctx, x: number, y: number, d: number, out: number, shut: number) {
  if (loadHold()) return holdHand(c, x, y, d, out, shut);
  const k = 1 + 0.3 * Math.min(1, out * 1.2);
  c.save(); c.translate(x, y); c.scale(d * k, k);
  line(c, [[-26, 0], [out * 30, 0]], 27, INK); line(c, [[-26, 0], [out * 30, 0]], 22, '#7d8696');
  for (let i = 0; i < 4; i++) {
    const l = 26 * (0.45 + 0.55 * out), f = [[0, 0], [l * (1 - shut * 0.55), 0], [l * (1 - shut * 1.05), shut * 7]] as const;
    c.save(); c.translate(out * 30 + 4, -14 + i * 9.4); c.rotate((i - 1.5) * 0.13 * (1 - shut)); line(c, f, 10, INK); line(c, f, 6.6, LIGHT); c.restore();
  }
  c.restore();
}
/** the four fingers a piece stands up on */
function legs(c: Ctx, r: HallLaid, s: HallRun, q: Piece) {
  const y = q.g * FH + q.y, base = s.ride?.q === q ? s.ride.base : footOf(r, s.pieces, q), stone = loadHold();
  for (let k = 0; k < 4; k++) {
    const u = q.legs[k], x = left(q.c) + 34 + k * 40, l = (base - y - TH + 6) * u;
    if (u < 0.02) continue;
    if (stone) { const n = Math.max(1, Math.round(l / 66)); for (let m = 0; m < n; m++) holdBone(c, 'leg', 66, [x, y + TH - 8 + (m * l) / n], [x, y + TH - 8 + ((m + 1) * l) / n + 1]); if (u > 0.9) holdPut(c, 'tip', x, base + 1); continue; }
    box(c, x - 8, y + TH - 8, 16, l + 2, 7, '#565f6e', INK);
    for (let m = 1; m < l / 66; m++) line(c, [[x - 5, y + TH - 8 + m * 66], [x + 5, y + TH - 8 + m * 66]], 2, INK);
    if (u > 0.9) box(c, x - 12, base - 9, 24, 10, 5, LIGHT, INK);
  }
}
/** a hand it holds stays shut until that piece, or what it holds on to, goes again */
const holds = (r: HallLaid, s: HallRun, q: Piece, d: -1 | 1): boolean => { const k = q.c + d; if (!q.hold?.[d < 0 ? 0 : 1]) return false; if (k < 0 || k >= r.cols.length || r.inner?.some((h) => h[0] === q.c && h[1] === d && h[2] === q.g)) return true; const u = s.pieces.find((o) => o.c === k && o.g === q.g); return !!u && !s.ride?.ps.includes(u); };

/** THE LONG FINGERS AT ITS ENDS, how far they are up (0..1): up as it sets off; up till it lies again, through the feeling for a hand (its clock starts anew there: they fell and rose again); and folded away
 *  as it has landed, not gone at once */
export function holdsThem(s: HallRun, q: Piece): number {
  const R = s.ride, ease = (e: number) => { const u = Math.max(0, Math.min(1, e)); return u * u * (3 - 2 * u); };
  if (R) return R.q !== q ? 0 : R.ph === 'home' ? ease(q.y / 40) : R.ph === 'stuck' ? ease(Math.min(R.t, HALL.stuck - R.t) * 4) : R.ph === 'feel' ? 1 : ease(R.t * 4);
  const last = s.rides[s.rides.length - 1];
  return last && last.c === q.c && q.g === s.g && last.kind !== 'back' && last.kind !== 'stuck' ? ease(1 - q.glow * 4) : 0;
}
function piece(c: Ctx, r: HallLaid, s: HallRun, q: Piece) {
  const rides = !!s.ride?.ps.includes(q), kind = rides ? s.ride!.kind : would(r, s.pieces, q).kind, stands = kind === 'up' || kind === 'stuck', x = left(q.c), y = q.g * FH + q.y;
  const shake = s.ride?.q === q && s.ride.ph === 'up' && s.ride.t < HALL.up.shove ? Math.sin(s.t * 80) * 1.3 : q.t > 0.05 && q.need - q.t < 0.35 ? Math.sin(s.t * 70) * 1.6 : 0;
  const stone = loadHold(), his = () => { for (const d of [-1, 1] as const) { const hx = d > 0 ? x + PW - 2 : x + 2; if (rides && q.reach > 0.02) hand(c, hx + shake, y + 22, d, q.reach * 0.62, q.grab[d < 0 ? 0 : 1]); else if (!rides && holds(r, s, q, d)) hand(c, hx, y + 22, d, 0.34, 1); } };
  // (in stone they come out of it: it lies over their wrists)
  if (stone) his();
  c.save(); c.translate(x + shake, y);
  // (it stirs: one finger lifts, whatever it would do)
  // (its fingers at its far end; where the three stand on it before him, at his: three up, and one that waits for him)
  const fx = r.guard ? (r.in[0] < 0 ? 7 : PW - 80) : PW - 80;
  const up = q.up.map((u, k) => Math.max(stands ? 0 : u, k === 1 ? q.stir : 0));
  if (stone) {
    for (let k = 0; k < 4; k++) if (up[k] > (stands ? 0.02 : 0.5)) holdBone(c, 'finger', 48, [fx + k * 19 + 8, 16], [fx + k * 19 + 8, 4 - 30 * up[k]]);
    { const v = holdsThem(s, q); if (v > 0) for (const d of [-1, 1]) for (const k of [0, 1]) { const x0 = d < 0 ? 15 + k * 9 : PW - 15 - k * 9, p = [[x0, 10], [x0 + d * (7 - k * 2) * v, -52 * v], [x0 - d * (3 + k * 5) * v, -(104 - k * 14) * v], [x0 - d * (17 + k * 4) * v, -(126 - k * 14) * v]] as const; if (v > 0.05) { holdBone(c, 'leg', 66, p[0], p[1], 0.9); holdBone(c, 'leg', 66, p[1], p[2], 0.82); holdBone(c, 'finger', 48, p[2], p[3], 0.74); } } }
    holdPut(c, `piece${(q.id % 3) as 0 | 1 | 2}`, 0, 0);
    if (kind !== 'stuck') holdFade(c, 'rim', q.n ? 1 : 0.62 + 0.12 * Math.sin(s.t * 2.2 + q.id), 0, 0);
    if (!stands) for (let k = 0; k < 4; k++) if (up[k] <= 0.5) holdPut(c, 'finger', fx + k * 19 + 8, 12 - up[k] * 8, 1, (34 * (1 - up[k]) + 16) / 48);
    c.restore();
    if (q.glow < 0.5 && q.hold) for (const d of [-1, 1] as const) if (q.hold[d < 0 ? 0 : 1]) holdFade(c, 'doorGlow', 1.6 * (1 - q.glow * 2), x + (d > 0 ? PW + 11 : -11), q.g * FH + 22 + 50 * (0.4 + q.glow), 0.4 + q.glow);
    return;
  }
  for (let k = 0; k < 4; k++) if (up[k] > (stands ? 0.02 : 0.5)) box(c, fx + k * 19, -30 * up[k] + 4, 16, 34 * up[k] + 12, 8, LIGHT, INK);
  // (while it goes two long fingers stand up at each of its ends and bend in over them: it holds them, nobody falls off, and he sees what stops him, on foot and in a hop: "a wall of glass", READ-2)
  { const v = holdsThem(s, q); if (v > 0) for (const d of [-1, 1]) for (const k of [0, 1]) { const x0 = d < 0 ? 15 + k * 9 : PW - 15 - k * 9, p = [[x0, 10], [x0 + d * (7 - k * 2) * v, -52 * v], [x0 - d * (3 + k * 5) * v, -(104 - k * 14) * v], [x0 - d * (17 + k * 4) * v, -(122 - k * 14) * v]] as const; line(c, p, 14, INK); line(c, p, 10, k ? LIGHT : '#7f8999'); } }
  box(c, 1, 0, PW - 2, TH, 15, STONE[q.c % 3], INK);
  if (q.id % 3 === 0) for (let k = 0; k < 3; k++) line(c, [[18 + k * 15, 14], [18 + k * 15, 37]], 3, INK);
  else if (q.id % 3 === 1) { dot(c, PW / 2 - 20, 23, 15, 12, 'rgba(28,32,40,.28)'); line(c, [[PW / 2 - 34, 23], [PW / 2 - 6, 23]], 3, INK); }
  else { c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(PW / 2 - 46, 12, 34, 22); dot(c, PW / 2 - 29, 23, 5, 5, INK); }
  c.fillStyle = TOP; c.fillRect(10, 0, PW - 20, 5);
  if (kind !== 'stuck') { c.globalAlpha = q.n ? 0.95 : 0.55 + 0.1 * Math.sin(s.t * 2.2 + q.id); c.strokeStyle = GOLD; c.lineWidth = q.n ? 4 : 3; c.beginPath(); c.roundRect(1, 0, PW - 2, TH, 15); c.stroke(); c.globalAlpha = 1; }
  if (!stands) for (let k = 0; k < 4; k++) if (up[k] <= 0.5) box(c, fx + k * 19, 14 - up[k] * 8, 16, 34 * (1 - up[k]) + 14, 8, LIGHT, INK);
  c.restore();
  his();
  // (hand in hand: a ring of light at each)
  if (q.glow < 0.5 && q.hold) for (const d of [-1, 1] as const) if (q.hold[d < 0 ? 0 : 1]) { c.globalAlpha = 1 - q.glow * 2; c.strokeStyle = GOLD; c.lineWidth = 5; c.beginPath(); c.arc(x + (d > 0 ? PW + 11 : -11), q.g * FH + 22, 20 + q.glow * 70, 0, 7); c.stroke(); c.globalAlpha = 1; }
}
/** THE DOOR THAT COUNTS WITH EYES (7-5's, heavyHallArt.ts: one language for every door that counts; SCOUT-W7, 8:59 PM): a stone face in the wall, half of it reaches into the hall (upright the picture ends at the
 *  wall). An eye opens for each of the four who can walk to it, and looks at him; its mouth is the way out: teeth down to the floor, and light behind them; with the fourth eye they go up. In the
 *  black hall only its eyes and that light glow. x: its middle at the floor y; d: its side (1 right) */
function doorFace(c: Ctx, x: number, d: number, y: number, eyes: readonly number[], his: number, t: number) {
  const open = eyes[3], all = eyes.reduce((a, q) => a + q, 0) / 4, up = open * open * (3 - 2 * open);
  if (loadHold()) return holdDoor(c, x, y, eyes, Math.max(-1, Math.min(1, (his - x) / 160)), up, all > 0.97 ? 0.8 + 0.2 * Math.sin(t * 4) : 0);
  box(c, x - 39, y - 155, 78, 155, 20, '#3a4150', INK);
  c.fillStyle = '#465063'; c.beginPath(); c.roundRect(x - 35, y - 152, 70, 5, 3); c.fill();
  // the mouth: its light, and the teeth over it
  c.fillStyle = INK; c.beginPath(); c.roundRect(x - 27, y - 101, 54, 101, [15, 15, 0, 0]); c.fill();
  c.save(); c.beginPath(); c.roundRect(x - 23, y - 97, 46, 97, [12, 12, 0, 0]); c.clip();
  c.fillStyle = open > 0.5 ? '#ffd577' : '#6b5633'; c.fillRect(x - 23, y - 97, 46, 97);
  for (let i = 0; i < 4; i++) { const l = 97 - (i % 3 ? 0 : 7) - 82 * up; c.fillStyle = INK; c.fillRect(x - 23 + i * 11.7, y - 97, 11, l + 2); c.fillStyle = '#8a93a3'; c.beginPath(); c.roundRect(x - 21.6 + i * 11.7, y - 99, 8.4, l, [0, 0, 4, 4]); c.fill(); }
  c.restore();
  // the eyes: two, and two smaller ones up on its brow
  const to = Math.max(-1, Math.min(1, (his - x) / 160));
  for (const [i, [ex, ey, k]] of ([[-19, -119, 1], [19, -119, 1], [-9, -142, 0.62], [9, -142, 0.62]] as const).entries()) {
    const o = eyes[i], a = 14 * k, b = 11 * k;
    if (o > 0.1) { c.globalAlpha = 0.14 * o; dot(c, x + ex, y + ey, a * 2, b * 2, '#fff1b8'); c.globalAlpha = 1; }
    dot(c, x + ex, y + ey, a + 1.5, Math.max(1.6, (b + 1.5) * o), INK);
    if (o > 0.12) { dot(c, x + ex, y + ey, a - 1, (b - 1) * o, '#fff4c9'); dot(c, x + ex + to * 5 * k, y + ey + 1.5 * k, 4 * k, 5.4 * o * k, INK); }
    else line(c, [[x + ex - a * 0.8, y + ey], [x + ex, y + ey + 3 * k], [x + ex + a * 0.8, y + ey]], 2.6, '#1f242d');
  }
  if (all > 0.97) { c.globalAlpha = 0.1 + 0.04 * Math.sin(t * 4); dot(c, x - d * 4, y - 52, 46, 62, '#ffd577'); c.globalAlpha = 1; }
}
/** THE HOUSE IN STONE: its great stones all round, the wall behind each storey, darker the deeper it lies, windows with the evening in them in the top one, its floors, its broken roof under the open sky.
 *  `see`: what of it is in the picture (left, right, top, foot), in its own px */
function house(c: Ctx, r: HallLaid, [a0, b0, u0, v0]: readonly number[]) {
  const W = wide(r), low = r.floors - 1, y1 = low * FH + TH, A = Math.max(a0, -APART), B = Math.min(b0, W + BEYOND), foot = Math.min(v0, y1 + 900);
  const mass = (x0: number, x1: number, y: number, z: number) => holdLay(c, 'mass', Math.max(A, x0), Math.min(B, x1), Math.max(u0, y), Math.min(foot, z));
  for (let f = 0; f <= low; f++) {
    const top = f ? (f - 1) * FH + TH : -OVER, y = f * FH, l = -passOf(r, -1, f), e = W + passOf(r, 1, f);
    if (y + TH < u0 || top > v0) continue;
    mass(A, l, top, y + TH); mass(e, B, top, y + TH);
    holdLay(c, 'inside', Math.max(A, l), Math.min(B, e), Math.max(u0, top), Math.min(v0, y + TH), 0, y);
    if (f) { const was = c.globalAlpha; c.globalAlpha = was * Math.min(0.5, 0.16 * f); c.fillStyle = '#07080c'; c.fillRect(l, top, e - l, y + TH - top); c.globalAlpha = was; }
    // (it goes on into the dark at the far end of a passage)
    if (l < 0) holdPut(c, 'fade', l, top, 1, (y - top) / 8);
    if (e > W) { c.save(); c.translate(e, 0); c.scale(-1, 1); holdPut(c, 'fade', 0, top, 1, (y - top) / 8); c.restore(); }
    for (let k = 1; k < r.cols.length; k++) holdPut(c, 'pilaster', left(k) - 22, y - 156);
    if (!f) for (let k = 0; k < r.cols.length; k++) holdPut(c, 'window', left(k) + PW / 2, -74);
    holdDress(c, A, l, top, y + TH); holdDress(c, e, B, top, y + TH);
    holdDim(c, l, -1, l - A, Math.max(u0, top), Math.min(v0, y + TH)); holdDim(c, e, 1, B - e, Math.max(u0, top), Math.min(v0, y + TH));
    holdSide(c, l, 1, top, y + TH); holdSide(c, e, -1, top, y + TH);
  }
  // (under it all; and a hole in the lowest floor goes down into the dark)
  if (v0 > y1) {
    // (from a little higher than the lowest floor's foot, which is uneven: a hairline of evening showed under it, DIRECT-59)
    c.fillStyle = '#0a0b0f'; c.fillRect(Math.max(A, 0), y1 - 4, Math.min(B, W) - Math.max(A, 0), foot - y1 + 4);
    mass(A, 0, y1, foot); mass(W, B, y1, foot); holdDim(c, 0, -1, -A, y1, foot); holdDim(c, W, 1, B - W, y1, foot);
    for (const [a, b] of floorRuns(r, low)) if (b - a < 46) for (let y = y1; y < Math.min(foot, y1 + 400); y += 200) holdPut(c, 'postLong', a, y, (b - a) / 22, 1); else mass(Math.max(0, a), Math.min(W, b), y1, foot);
    holdPut(c, 'dark', A, y1, (B - A) / 8, 1.2);
    if (foot > y1 + 360) { c.fillStyle = '#0a0b0f'; c.fillRect(A, y1 + 359, B - A, foot - y1 - 359); }
  }
  for (let f = 0; f <= low; f++) if (f * FH + TH > u0 && f * FH - 5 < v0) for (const [a, b] of floorRuns(r, f)) holdFloor(c, a, b, f * FH, [a > 0, b < W]);
  if (u0 < -OVER) for (let x = Math.floor(A / 240) * 240; x < B; x += 240) holdPut(c, 'roof', x, -OVER - 71);
}
/** so far to each side the house goes on: past half way to the next one */
const APART = 960;
/** and to the right right up to the next: after the last hall no other house takes over, and lying down, on a long phone, he saw the sky behind the end of the wall */
const BEYOND = 1700;
/** (ENG-LIGHT) the largest band of a view (the hall's own px) that is its solid stone: no sky and no hills are drawn behind it (stagePiece.types.ts hides). Its windows in the top storey, what is over
 *  its broken roof, and what is past its two ends are open */
export function hallHides(r: HallLaid, v: { x0: number; x1: number; y0: number; y1: number }) {
  if (!loadHold()) return null;
  const far = 1e6;
  return solidBand(v, [{ x0: -far, x1: far, y0: -far, y1: -OVER + 40 }, { x0: -far, x1: -APART + 2, y0: -far, y1: far }, { x0: wide(r) + BEYOND - 2, x1: far, y0: -far, y1: far }, { x0: -far, x1: far, y0: (r.floors - 1) * FH + TH + 890, y1: far },
    ...r.cols.map((_, k) => ({ x0: left(k) + PW / 2 - 46, x1: left(k) + PW / 2 + 46, y0: -182, y1: -58 }))]);
}
/** the dark inside, its hands in the walls, and the pieces */
export function drawHall(c: Ctx, r: HallLaid, s: HallRun, eyes: readonly number[], his: number, see: readonly number[] = [-APART, APART * 2, -900, 1800]) {
  const W = wide(r), y1 = (r.floors - 1) * FH + TH, stone = loadHold();
  // (its stones never move: kept in squares, heldPicture.ts; ENG-LIGHT)
  if (stone) drawHeld(c, r, { x0: Math.max(see[0], -APART), x1: Math.min(see[1], W + BEYOND), y0: Math.max(see[2], -OVER - 110), y1: see[3] }, (g, q) => { house(g as Ctx, r, [q.x0, q.x1, q.y0, q.y1]); return true; }); else {
  // (behind its floors, which are drawn before it: between them only)
  c.fillStyle = '#15171d';
  for (let f = 0; f < r.floors; f++) { const top = f ? (f - 1) * FH + HALL.deep : -OVER; c.fillRect(0, top, W, f * FH - top); }
  for (let k = 0; k < r.cols.length; k++) for (let f = 0; f < r.floors; f++) if (!r.solid.some((q) => q[0] === k && q[1] === f)) {
    // (round the piece of plain floor in it)
    const q = r.part?.find((o) => o[0] === k && o[1] === f), a = q ? q[2] : PW, b = q ? q[3] : PW;
    c.fillRect(left(k), f * FH, a, HALL.deep); if (b < PW) c.fillRect(left(k) + b, f * FH, PW - b, HALL.deep);
  }
  c.fillStyle = '#1d2129';
  for (let y = -OVER + 14, i = 0; y < y1 - 30; y += 100, i++) for (let x = i % 2 ? 40 : 0; x < W - 20; x += 80) { const h = 40, f = Math.floor((y - TH + FH) / FH), top = f > 0 ? (f - 1) * FH + TH : -OVER; if (y >= top && y + h <= f * FH) c.fillRect(x + 6, y, Math.min(62, W - x - 12), h); }
  // (a hole in the lowest floor goes down into the dark)
  c.fillStyle = '#0c0d11';
  for (let k = 0; k < r.cols.length; k++) if (!r.solid.some((q) => q[0] === k && q[1] === r.floors - 1)) c.fillRect(left(k), y1, PW, 900);
  c.fillStyle = '#50505a';
  for (const [a, b, e, f] of r.walls) c.fillRect(a, b, e - a, f - b);
  // (the tops of its posts, as the gray floors beside them are: grayPiece.ts NIGHT)
  for (const [a, b, y] of [...r.posts, ...Array.from({ length: r.floors }, (_, f) => floorRuns(r, f).map(([a, b]) => [a, b, f * FH] as const)).flat()]) for (const [ink, up, h] of [['#5c5c66', 0, TH], ['#7c7c88', 0, 8], ['#46464e', 8, 3]] as const) { c.fillStyle = ink; c.fillRect(a, y + up, b - a, h); }
  }
  const arch = (d: number, f: number, fill: string) => { const x = d < 0 ? -18 : W - 22; box(c, x - 6, f * FH - 124, 52, 124, 24, '#3a3f4a'); c.fillStyle = fill; c.beginPath(); c.roundRect(x, f * FH - 116, 40, 116, [20, 20, 0, 0]); c.fill(); };
  doorFace(c, r.out[0] < 0 ? 22 : W - 22, r.out[0], r.out[1] * FH, eyes, his, s.t);
  // (the stair behind the wall: a dark door below and above, steps in it; shut when nobody is left up there to ride)
  if (r.stair && stone) for (const f of [0, r.floors - 1]) {
    const open = s.pieces.some((q) => q.g === 0), x = r.stair < 0 ? 26 : W - 26, y = f * FH;
    c.save(); c.translate(x, y); c.scale(r.stair, 1); holdPut(c, 'archDark', -26, 0); holdFade(c, 'stair', open ? 1 : 0.3, -26, 0); holdPut(c, 'arch', -26, 0); c.restore();
  } else if (r.stair) for (const f of [0, r.floors - 1]) { const open = s.pieces.some((q) => q.g === 0); arch(r.stair, f, '#1c2028'); for (let i = 0; i < 4; i++) { c.fillStyle = open ? '#8a92a1' : '#343943'; c.fillRect((r.stair < 0 ? 4 - i * 8 : W - 18 + i * 8), f * FH - 10 - i * 14, 13, 4); } }
  for (const q of s.pieces) legs(c, r, s, q);
  for (const h of r.hands ?? []) {
    const d = h[0] === 'L' ? -1 : 1, f = Number(h[1]), k = d < 0 ? 0 : r.cols.length - 1, q = s.pieces.find((o) => o.c === k && o.g === f);
    if (q && !s.ride?.ps.includes(q)) continue;
    const comes = s.ride?.ph === 'feel' ? s.ride.ps.find((o) => o.c === k && o.g + 1 === f) : undefined;
    hand(c, d < 0 ? 6 : W - 6, f * FH + 22, -d, comes ? 0.45 : 0.4 + 0.1 * Math.sin(s.t * 3 + f), comes ? comes.grab[d < 0 ? 0 : 1] : 0);
  }
  for (const [k, d, f] of r.inner ?? []) {
    const q = s.pieces.find((o) => o.c === k && o.g === f);
    if (q && !s.ride?.ps.includes(q)) continue;
    const comes = s.ride?.ph === 'feel' ? s.ride.ps.find((o) => o.c === k && o.g + 1 === f) : undefined;
    hand(c, d < 0 ? left(k) - 2 : left(k) + PW + 2, f * FH + 22, -d, comes ? 0.45 : 0.4 + 0.1 * Math.sin(s.t * 3 + f), comes ? comes.grab[d < 0 ? 0 : 1] : 0);
  }
  for (const q of s.pieces) piece(c, r, s, q);
  // (a hand that waits in the wall behind a piece that lies before it: its fingertips lie over that piece's end, so that he can count on it: READ-2)
  for (const h of r.hands ?? []) {
    const d = h[0] === 'L' ? -1 : 1, f = Number(h[1]), k = d < 0 ? 0 : r.cols.length - 1, q = s.pieces.find((o) => o.c === k && o.g === f);
    if (!q || s.ride?.ps.includes(q) || holds(r, s, q, d)) continue;
    const u = 1.5 * Math.sin(s.t * 3 + f);
    if (stone) { for (let i = 0; i < 3; i++) holdBone(c, 'finger', 48, [(d < 0 ? left(k) - 11 : left(k) + PW + 11) + d * u, f * FH + 10 + i * 11], [(d < 0 ? left(k) + 17 : left(k) + PW - 17) + d * u, f * FH + 10 + i * 11], 0.66); continue; }
    for (let i = 0; i < 3; i++) box(c, (d < 0 ? left(k) - 7 : left(k) + PW - 15) + d * u, f * FH + 5 + i * 11, 22, 10, 5, LIGHT, INK);
  }
}
const OVER = 200;

/** the open hand that lifts him back up (hallPalm.ts), its top at y: flat on the floor, its fingers up at one side and its thumb at the other; they close a little as it goes */
export function drawPalm(c: Ctx, r: HallLaid, q: Palm, t: number) {
  const [a, b] = shaft(r, q.c), w = b - a, k = q.out, shut = q.ph === 'lifts' ? 0.35 : q.ph === 'lies' ? 0.06 * Math.sin(t * 3) + 0.25 * Math.min(1, q.t / HALL.breath) : 0;
  if (k < 0.02) return;
  c.save(); c.globalAlpha = Math.min(1, k * 1.4); c.translate(a + w / 2, q.y + 16 * (1 - k));
  if (loadHold()) {
    const h = w / 2 - 10, l = q.from * FH - q.y;
    if (l > 4) for (let i = 0, n = Math.ceil(l / 100); i < n; i++) holdPut(c, 'arm', 0, 18 + i * 100, 1, i === n - 1 ? Math.max(0.05, (l - 8 - i * 100) / 100) : 1);
    for (let i = 0; i < 4; i++) { const x = -h + 7 + i * 9, m = [x - 9 + 16 * shut, -20 - i * 4] as const; holdBone(c, 'leg', 66, [x, 10], m, 0.72); holdBone(c, 'finger', 48, m, [x - 6 + 34 * shut, -40 - i * 4], 0.7); }
    const m = [h + 4 - 12 * shut, -18] as const; holdBone(c, 'leg', 66, [h - 8, 10], m, 0.84); holdBone(c, 'finger', 48, m, [h + 2 - 26 * shut, -34], 0.8);
    holdPut(c, h > 60 ? 'palm' : 'palmS', 0, 0, h / (h > 60 ? 85 : 38), 1); holdFade(c, 'rim', 0.7 + 0.3 * Math.sin(t * 4), -h, 0, (2 * h) / 190, 28 / 44);
    c.restore(); return;
  }
  // (an arm under it as it goes up)
  if (q.y < q.from * FH - 4) { const l = q.from * FH - q.y; box(c, -26, 18, 52, l - 10, 10, '#565f6e', INK); }
  const h = w / 2 - 10;
  for (let i = 0; i < 4; i++) { const x = -h + 7 + i * 9; line(c, [[x, 8], [x - 9 + 16 * shut, -20 - i * 4], [x - 6 + 34 * shut, -36 - i * 4]], 11, INK); line(c, [[x, 8], [x - 9 + 16 * shut, -20 - i * 4], [x - 6 + 34 * shut, -36 - i * 4]], 7.4, LIGHT); }
  line(c, [[h - 8, 8], [h + 4 - 12 * shut, -18], [h + 2 - 26 * shut, -30]], 13, INK); line(c, [[h - 8, 8], [h + 4 - 12 * shut, -18], [h + 2 - 26 * shut, -30]], 9, LIGHT);
  box(c, -h, 0, h * 2, 26, 13, '#8a94a5', INK); c.fillStyle = TOP; c.fillRect(-h + 10, 0, h * 2 - 20, 4);
  c.strokeStyle = GOLD; c.lineWidth = 3; c.globalAlpha *= 0.7 + 0.3 * Math.sin(t * 4); c.beginPath(); c.roundRect(-h, 0, h * 2, 26, 13); c.stroke();
  c.restore();
}

/** THE STONE SENTRY as he is painted (sentryArt.ts, 75 px to the top of his head), as the three need him: his walk goes by the ground he covers, he looks down over an edge, his moss goes
 *  up, the first in line wears the flower */
const man = (q: Sentry, y: number): Man => ({
  row: { x: 0, floor: 0, ...(q.i === 0 ? { flower: true as const } : {}) } as SentryRow, x: q.x, y, face: q.f, phase: 'awake', t: 9, eyes: 1, moss: Math.max(0, Math.min(1, (0.9 - q.moss) * 5, q.moss * 5)) * (q.moss > 0 ? 1 : 0),
  down: q.look === 1 ? 1 : 0, looksDown: q.look === 1, goes: q.goes, gone: q.x * q.f, dust: 0, gift: null, given: true, stands: true, blocked: false, brushed: false, ears: 0, sandy: false, sneeze: 0, peeks: 0, snores: false, stir: 0, up: hopOf(q),
});
/** (till his picture is in, SCOUT-W7's gray figure) a stone sentry, 75 px: a moss cap, a spear on its back shoulder; it looks ahead, down over the edge, or at Pokey */
export function drawSentry(c: Ctx, q: Sentry, y: number, t: number) {
  if (sentryReady()) return drawSentryMan(c, man(q, y), t + q.i * 1.1);
  const st = '#939ba8', ed = '#2c313a', w = q.goes ? Math.sin(t * 9) * 7 : 0;
  c.save(); c.translate(q.x, y - (q.goes ? Math.abs(Math.cos(t * 9)) * 2 : 0));
  line(c, [[-q.f * 15, -4], [-q.f * 15, -90]], 4, '#6b5a45'); line(c, [[-q.f * 15, -84], [-q.f * 15, -95]], 7, '#b9c0cb');
  for (const [a, b] of [[-6, w], [6, -w]]) { line(c, [[a, -14], [a + b, -4]], 9, ed); line(c, [[a, -14], [a + b, -4]], 6, st); }
  box(c, -14, -51, 28, 39, 7, st, ed);
  if (q.look) { c.translate(q.f * 4, -51); c.rotate(q.look === 1 ? q.f * 0.34 : -q.f * 0.16); c.translate(0, 51); }
  box(c, -13, -74, 26, 25, 7, '#a6aebb', ed);
  for (const k of [-5, 5]) dot(c, q.f * (q.look === 2 ? 5 : 3) + k, q.look === 1 ? -57 : q.look === 2 ? -63 : -61, 2.6, 3.2, '#23262d');
  // (his moss, lifted: up, held, down again; a hand goes with it)
  const up = 17 * Math.max(0, Math.min(1, (0.9 - q.moss) * 5, q.moss * 5)) * (q.moss > 0 ? 1 : 0);
  box(c, -16, -79 - up, 32, 9, 4, '#6f9a4c', '#33461f');
  for (const k of [-12, -2, 9]) dot(c, k, -70 - up, 3.4, 3, '#6f9a4c');
  if (up > 2) line(c, [[q.f * 12, -44], [q.f * 20, -60], [q.f * 13, -74 - up * 0.8]], 6, ed);
  if (q.i === 0) { for (let k = 0; k < 5; k++) dot(c, 7 + Math.cos(k * 1.257) * 3.6, -82 - up + Math.sin(k * 1.257) * 3.6, 2.8, 2.8, '#fff'); dot(c, 7, -82 - up, 2, 2, '#ffd34d'); }
  c.restore();
}

/** a petal of the hall's own: on the piece it floats over (null: free in the hall), at x, y in the world; got: since it was caught (s) */
export interface Petal { q: Piece | null; /** it lies on the piece, so far from its middle, so high (px); unset: it hangs at a hop's height */ at?: number; up?: number; /** one of a ride's slalom: in the shaft, there only while the piece moves */ run?: true; /** which of its row (1, 2, 3 …) */ row?: number; t: number; x: number; y: number; got: number }
/** Two looks, so a thumb knows which it is: one that LIES on the floor is small and flat with its shadow under it (run over it), and one of a ride's slalom small too (be there); the one that HANGS a hop high is a whole flower, bigger, turning, in a light of its own */
/** which of World 7's flowers a petal of the halls is: the pink one, the clearest on dark stone, and always the same (it was picked by where it hung, and changed as it swayed) */
const PETAL = 3;
export function drawPetal(c: Ctx, q: Petal) {
  const lies = !!q.run || (q.at !== undefined && (q.up ?? 0) < 60), pop = q.at === undefined ? 1 : Math.min(1, q.t * 6), k = (lies ? 0.8 : 1.3) * pop, floor = lies && !q.run, flat = floor ? 0.5 : 1;
  const y = q.got ? q.y - q.got * 60 : q.y, a = q.got ? Math.max(0, 1 - q.got * 2) : 1;
  if (!lies && !q.got) { c.globalAlpha = 0.16; dot(c, q.x, y, 27, 27, '#fff3c4'); c.globalAlpha = 0.22; dot(c, q.x, y, 19, 19, '#fff3c4'); }
  if (floor && !q.got) { c.globalAlpha = 0.28; dot(c, q.x, y + 9, 13 * pop, 3, '#14161c'); }
  c.globalAlpha = a;
  const turn = lies ? 0.4 : q.t;
  // (the game's own flower, as every petal he picks: seven's)
  c.save(); c.translate(q.x, y); c.scale(k * (q.run ? 1.7 : 1.25), k * (q.run ? 1.7 : 1.25) * flat); const drew = drawFlowerSprite(c, 7, 9, PETAL, lies ? 0.2 : 0.14 * Math.sin(q.t * 2)); c.restore();
  if (drew) { c.globalAlpha = 1; return; }
  for (let i = 0; i < 5; i++) dot(c, q.x + Math.cos(i * 1.257 + turn) * 7.5 * k, y + Math.sin(i * 1.257 + turn) * 7.5 * k * flat, 5.6 * k, 5.6 * k * (floor ? 0.7 : 1), '#ff9ec4');
  dot(c, q.x, y, 4 * k, 4 * k * (floor ? 0.7 : 1), '#ffe9a0');
  c.globalAlpha = 1;
}
