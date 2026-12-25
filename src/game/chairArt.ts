/**
 * chairArt — the look of a wall of chairs and of a chair alone (chairWall.ts, ENG-W6LIGHTS): NAMED STAND-INS, code-drawn in gray, till their paint. The wall is a block of cut stones, each
 * animal's own stone among them with its face asleep on it; out, the chair stands from the wall: its back with the face, and a pale seat under it, which is what he stands on.
 */
import { CHAIR, ledgeUp, rowsUp, type ChairWallRow, type FallenChair, type FallenChairRow, type Seat } from './chairWall.ts';
import { drawChairStones } from './carvedStone.ts'; // [ENG-W6MUD]
import { drawAnimal, FROM_THE_SIDE, type AnimalInk } from './animalArt.ts';
import { furOf, loadFriends, stoneBack, stoneBehind, stoneBlock, stoneBust, stoneColumn, stoneHead, stoneLeg, stoneNiche, stonePaw, stonePaws, stoneSeat } from './friendStone.ts';
import type { Mood } from './chairLeaves.ts';

const G = { stone: '#a3a3ab', stone2: '#989aa1', joint: '#7c7c85', edge: '#55555c', back: '#c3c3ca', seat: '#efeee6', seatEdge: '#3a3a41', creeper: '#6d7a6c' } as const;
export const AWAKE: AnimalInk = { how: 'awake', fur: '#4a4a52', pale: '#e9e8e0', light: '#fffbe8', ink: '#1f1f24' };
/** asleep in the stone: cut in it, no more than a shade of it */
const ASLEEP: AnimalInk = { how: 'wall', fur: '#83838c', pale: '#b4b4bc', light: '#b4b4bc', ink: '#5f5f68' };

/** `bed`: it stands in open water, on this */
export function drawWall(ctx: CanvasRenderingContext2D, r: ChairWallRow, bed?: number) {
  const w = CHAIR.cols * CHAIR.col, flights = r.from.length;
  if (drawChairStones(ctx, r.x, r.floor, r.floor - rowsUp(flights * CHAIR.cols - 1) * CHAIR.row - CHAIR.row, bed ?? r.floor, true)) return; // [ENG-W6MUD]
  if (loadFriends()) {
    if (bed !== undefined) stoneBlock(ctx, r.x, r.floor, CHAIR.cols, bed - r.floor);
    for (let f = 0; f < flights; f++) {
      const top = r.floor - rowsUp(f * CHAIR.cols + CHAIR.cols - 1) * CHAIR.row - CHAIR.row, foot = r.floor - (f ? ledgeUp(f) : 0);
      // (its broken top: a stone still up here and there)
      if (f === flights - 1) for (const [c, up] of [[0, 26], [1, 12], [3, 20]] as const) stoneBlock(ctx, r.x + c * CHAIR.col, top - up, 1, up, c);
      stoneBlock(ctx, r.x, top, CHAIR.cols, foot - top);
    }
    return;
  }
  if (bed !== undefined) {
    ctx.fillStyle = G.joint; ctx.fillRect(r.x - 6, r.floor - 2, w + 12, bed - r.floor + 2);
    for (let y = r.floor, k = 0; y < bed; y += CHAIR.row, k++) for (let c = 0; c < CHAIR.cols; c++) { ctx.fillStyle = (c + k) % 2 ? G.stone2 : G.stone; ctx.fillRect(r.x + c * CHAIR.col + 1, y + 1, CHAIR.col - 2, Math.min(CHAIR.row, bed - y) - 2); }
  }
  for (let f = 0; f < flights; f++) {
    const top = r.floor - rowsUp(f * CHAIR.cols + CHAIR.cols - 1) * CHAIR.row - CHAIR.row, foot = r.floor - (f ? ledgeUp(f) : 0), h = foot - top;
    // (its broken edge: a stone out here, one gone there, creeper over the top; never cut off square)
    ctx.fillStyle = G.joint; ctx.fillRect(r.x - 6, top - 4, w + 12, h + 4);
    for (let k = 0; k * CHAIR.row < h; k++) for (const d of [-1, 1]) { const out = ((k * 7 + (d > 0 ? 3 : 0)) % 4) * 7; if (out) { ctx.fillStyle = k % 2 ? G.stone : G.stone2; ctx.fillRect(d < 0 ? r.x - 6 - out : r.x + w + 6, top + k * CHAIR.row + 3, out, CHAIR.row - 6); } }
    for (let y = 0, k = 0; y < h; y += CHAIR.row, k++) for (let c = 0; c < CHAIR.cols; c++) {
      ctx.fillStyle = (c + k) % 2 ? G.stone : G.stone2;
      ctx.fillRect(r.x + c * CHAIR.col + 1, top + y + 1, CHAIR.col - 2, Math.min(CHAIR.row, h - y) - 2);
    }
    // (its top is broken too: a stone still up here and there)
    if (f === flights - 1) for (const [c, up] of [[0, 26], [1, 12], [3, 20]]) { ctx.fillStyle = G.joint; ctx.fillRect(r.x + c * CHAIR.col - 2, top - up - 4, CHAIR.col + 2, up + 2); ctx.fillStyle = c % 2 ? G.stone2 : G.stone; ctx.fillRect(r.x + c * CHAIR.col + 1, top - up - 1, CHAIR.col - 4, up); }
    ctx.strokeStyle = G.creeper; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath();
    for (const [x, l] of [[-14, 70], [4, 44], [w - 8, 58], [w + 12, 104]]) { ctx.moveTo(r.x + x, top - 6); ctx.quadraticCurveTo(r.x + x + 9, top + l / 2, r.x + x - 3, top + l); }
    ctx.stroke();
  }
}

/** the column a chair alone stands on, down to `foot` */
export function drawColumn(ctx: CanvasRenderingContext2D, x: number, y: number, foot: number) {
  if (stoneColumn(ctx, x, y + CHAIR.lip - 2, foot)) return;
  ctx.fillStyle = G.edge; ctx.fillRect(x - 25, y + CHAIR.lip, 50, foot - y - CHAIR.lip);
  ctx.fillStyle = G.stone; ctx.fillRect(x - 22, y + CHAIR.lip, 44, foot - y - CHAIR.lip);
  ctx.fillStyle = G.joint; for (let q = y + CHAIR.lip + 46; q < foot - 10; q += 60) ctx.fillRect(x - 22, q, 44, 3);
}
/** the place in the wall of one that got up and went: an empty stone, dark inside */
export function drawHollow(ctx: CanvasRenderingContext2D, x: number, y: number) {
  if (stoneNiche(ctx, x, y - CHAIR.row / 2)) return;
  ctx.fillStyle = G.edge; ctx.beginPath(); ctx.roundRect(x - 23, y - CHAIR.row / 2 - 27, 46, 56, 9); ctx.fill();
  ctx.fillStyle = '#3d3d44'; ctx.beginPath(); ctx.roundRect(x - 18, y - CHAIR.row / 2 - 20, 38, 47, 7); ctx.fill();
}
/** the animal drawn last: the one that waves is the one just drawn */
let last = 0;
/** a chair, its seat's middle at x, its seat's top at y; `k` how far it is out, `eyes` how open, `him` whom it looks at, `s` how its head leans out beside him; `foot`: a chair alone, on a column
 *  that stands on the ground there; `animal` null: a plain back, and nobody on it */
export function drawChair(ctx: CanvasRenderingContext2D, x: number, y: number, animal: number | null, k: number, eyes: number, him: { x: number; y: number }, s: Pick<Seat, 'lean' | 'side'>, shake = 0, foot?: number, /** one eye, and the small thing it does before it goes (chairLeaves.ts) */ mood?: Mood & { one?: boolean }) {
  const B = CHAIR.back, alone = foot !== undefined, z = alone ? Math.max(0.05, k) : 0.72 + 0.28 * k, w = B.w * z, h = B.h * z, X = x + shake * 1.5;
  // (where its head is: on the chair's back; he stands before it, and it comes out beside him, tilted, to look up at him)
  const peek = mood?.peek && mood.peek.k > 0 ? mood.peek : undefined, u = peek ? peek.k : s.lean, side = peek ? peek.side : s.side;
  // (peeking: over the edge of its seat, toward him)
  const e = u * u * (3 - 2 * u), hx = X + (peek ? side * 50 : him.x + s.side * CHAIR.peep - X) * e, hy = y - h / 2 - 1 + (peek ? 12 : -10) * e, dx = him.x - hx, dy = him.y - 74 - hy, far = Math.max(1, Math.hypot(dx, dy)), look = { open: peek ? e : mood?.shut ? 0 : eyes, x: dx / far, y: dy / far, ...(mood?.one && !peek ? { one: true as const } : {}) };
  if (alone) {
    drawColumn(ctx, x, y, foot);
  }
  if (k <= 0 && !alone) {
    if (animal === null) return;
    // (in: its own stone, the face asleep in it, or awake and waiting)
    drawAnimal(ctx, animal, x, y - CHAIR.row / 2, 44, eyes > 0.02 ? AWAKE : ASLEEP, look);
    return;
  }
  if (animal !== null) last = animal;
  ctx.globalAlpha = alone ? k : 1;
  if (stoneBack(ctx, X, y, z, animal === null)) {
    // (IT SITS UP: its shoulders and chest come out of the chair on the side it looks from, its head over them, both paws on the edge)
    if (animal !== null) {
      // (one that only peeks puts its head over the edge, and no more)
      if (e > 0.01 && !(peek && mood?.one)) stoneBust(ctx, animal, X, y, z, e, side);
      const HX = X + (side * (FROM_THE_SIDE.has(animal) ? 50 : 44) - 0) * z * e, HY = y - 32 * z - 20 * z * e, ddx = him.x - HX, ddy = him.y - 74 - HY, d = Math.max(1, Math.hypot(ddx, ddy)), see = { open: peek ? e : mood?.shut ? 0 : eyes, x: ddx / d, y: ddy / d, ...(mood?.one && !peek ? { one: true as const } : {}) };
      ctx.save(); ctx.translate(HX, HY - (mood?.up ?? 0)); ctx.rotate(side * (FROM_THE_SIDE.has(animal) ? -0.12 : 0.16) * e + (mood?.turn ?? 0)); if (mood) ctx.scale(mood.sx ?? 1, mood.sy ?? 1);
      // (one drawn from the side looks out over the edge, whichever side that is)
      const away = side < 0 && e > 0.01 && FROM_THE_SIDE.has(animal); if (away) ctx.scale(-1, 1);
      const q = mood?.spin === undefined ? 1 : Math.cos(mood.spin * Math.PI * 2); if (mood?.spin !== undefined) ctx.scale(Math.max(0.14, Math.abs(q)), 1);
      if (q < 0) stoneBehind(ctx, 58 * z);
      else stoneHead(ctx, animal, 0, 0, 58 * z, 'awake', away ? { ...see, x: -see.x } : see);
      mood?.more?.(ctx); ctx.restore();
    }
    stoneSeat(ctx, X, y, z);
    if (animal !== null && !mood?.seat) stonePaws(ctx, animal, X, y, z, e, side);
    if (mood?.seat) { ctx.save(); ctx.translate(X, y); mood.seat(ctx); ctx.restore(); }
    ctx.globalAlpha = 1;
    return;
  }
  ctx.fillStyle = G.seatEdge; ctx.beginPath(); ctx.roundRect(X - w / 2 - 3, y - h - 3, w + 6, h + 6, [16, 16, 4, 4]); ctx.fill();
  ctx.fillStyle = G.back; ctx.beginPath(); ctx.roundRect(X - w / 2, y - h, w, h, [14, 14, 2, 2]); ctx.fill();
  if (animal === null) { ctx.strokeStyle = G.joint; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(X - w / 2 + 9, y - h + 9, w - 18, h - 16, 8); ctx.stroke(); }
  else if (e > 0.01) {
    // (its neck, from the chair's back to where its head is)
    ctx.strokeStyle = AWAKE.fur; ctx.lineWidth = 20; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X, y - 20); ctx.lineTo(hx, hy + 6); ctx.stroke();
    ctx.save(); ctx.translate(hx, hy - (mood?.up ?? 0)); ctx.rotate(side * 0.22 * e + (mood?.turn ?? 0)); if (mood) ctx.scale(mood.sx ?? 1, mood.sy ?? 1);
    // (one drawn from the side turns to him)
    const turned = side > 0 && FROM_THE_SIDE.has(animal); if (turned) ctx.scale(-1, 1);
    const q = mood?.spin === undefined ? 1 : Math.cos(mood.spin * Math.PI * 2);
    // (turned right round: its back is as its asleep outline, no face on it)
    if (mood?.spin !== undefined) ctx.scale(Math.max(0.14, Math.abs(q)), 1);
    if (q < 0) { ctx.fillStyle = AWAKE.fur; ctx.beginPath(); ctx.ellipse(0, 2, 23, 23, 0, 0, Math.PI * 2); ctx.fill(); for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(22 * d, -27); ctx.lineTo(3 * d, -15); ctx.lineTo(22 * d, -2); ctx.fill(); } }
    else drawAnimal(ctx, animal, 0, 0, 58 * z, AWAKE, turned ? { ...look, x: -look.x } : look);
    mood?.more?.(ctx); ctx.restore();
  } else drawAnimal(ctx, animal, hx, hy, 58 * z, AWAKE, look);
  const sw = CHAIR.w * z;
  ctx.fillStyle = G.seatEdge; ctx.fillRect(X - sw / 2, y, sw, CHAIR.lip);
  ctx.fillStyle = G.seat; ctx.fillRect(X - sw / 2 + 3, y + 2, sw - 6, CHAIR.lip - 6);
  if (mood?.seat) { ctx.save(); ctx.translate(X, y); mood.seat(ctx); ctx.restore(); }
  ctx.globalAlpha = 1;
}
/** the right one waves at him: a paw beside its chair's back */
export function drawWave(ctx: CanvasRenderingContext2D, x: number, y: number, k: number, t: number) {
  const a = 0.35 + 0.45 * Math.sin(t * 11), z = 0.72 + 0.28 * k, X = x + 32 * z, Y = y - (k > 0 ? 34 : 24);
  ctx.save(); ctx.translate(X, Y); ctx.rotate(a);
  if (loadFriends()) { for (const [c, w] of [['#1e1a18', 13], [furOf(last), 9]] as const) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(9, -26); ctx.stroke(); } ctx.translate(11, -33); ctx.rotate(Math.PI); stonePaw(ctx, last, 0, 0); ctx.restore(); return; }
  ctx.strokeStyle = AWAKE.fur; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(9, -26); ctx.stroke();
  ctx.fillStyle = AWAKE.pale; ctx.beginPath(); ctx.arc(11, -33, 9, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
/** the wrong one sighs: a little cloud goes out from its nose at (x, y), away from him (`side`), as its chair goes in */
export function drawSigh(ctx: CanvasRenderingContext2D, x: number, y: number, k: number, side: number) {
  const u = 1 - k; ctx.fillStyle = '#e9e8e0'; ctx.globalAlpha = 0.85 * (1 - u * 0.7);
  for (const [dx, dy, r] of [[24, -20, 6], [36 + 14 * u, -23 - 6 * u, 8], [52 + 26 * u, -30 - 14 * u, 10]]) { ctx.beginPath(); ctx.arc(x + side * dx, y + dy, r * (0.7 + 0.5 * u), 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = 1;
}
/** a chair on four legs of its own: on its back, all flat and its face asleep; then up it gets, a little too far and back, and looks at him */
export function drawFallenChair(ctx: CanvasRenderingContext2D, r: FallenChairRow, s: FallenChair, him: { x: number; y: number }) {
  const F = CHAIR.fallen, u = s.mode === 'up' ? 1 : s.mode === 'gets' ? Math.min(1, s.t / F.up) : 0, e = u * u * (3 - 2 * u), flat = F.h / (F.seat + CHAIR.back.h), tall = flat + (1 - flat) * e + Math.sin(Math.PI * u) * 0.12, x = r.x + (s.x - r.x) * (s.mode === 'gets' || s.mode === 'up' ? e : 0), push = s.mode === 'lies' && s.push > 0 ? Math.sin(s.push * 60) * 1.5 : 0;
  ctx.save(); ctx.translate(x + push, r.floor); ctx.scale(1, tall);
  if (loadFriends()) for (const d of [-28, 28]) stoneLeg(ctx, d, -F.seat + 8, F.seat - 8);
  else { ctx.fillStyle = G.seatEdge; for (const d of [-32, 24]) ctx.fillRect(d, -F.seat + 8, 9, F.seat - 8); }
  drawChair(ctx, 0, -F.seat, r.animal, 1, s.seat.blink > 0 ? 0 : s.seat.eyes, { x: him.x - x, y: him.y - r.floor }, s.seat);
  ctx.restore();
  // (its grunt)
  if (s.mode === 'gets' && u > 0.15) { ctx.strokeStyle = G.edge; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); for (const a of [-0.6, 0, 0.6]) { ctx.moveTo(x + Math.sin(a) * 50, r.floor - 100 * tall - Math.cos(a) * 16); ctx.lineTo(x + Math.sin(a) * 64, r.floor - 100 * tall - Math.cos(a) * 32); } ctx.stroke(); }
}
/** a ledge at a wall, in a gray toy, as pieces/grayPiece.ts draws its floors */
export function drawLedge(ctx: CanvasRenderingContext2D, q: { x: number; y: number; width: number; height: number }) {
  ctx.fillStyle = '#74747c'; ctx.fillRect(q.x, q.y, q.width, q.height);
  ctx.fillStyle = '#8e8e97'; ctx.fillRect(q.x, q.y, q.width, 8);
  ctx.fillStyle = '#55555c'; ctx.fillRect(q.x, q.y + 8, q.width, 3);
}
/** he is at a shut wall: the carving he walked past glows */
export function drawCarvingGlow(ctx: CanvasRenderingContext2D, x: number, floor: number, t: number) {
  const u = 0.5 + 0.5 * Math.sin(t * 3.2);
  ctx.strokeStyle = '#fff3c4';
  for (const [m, a] of [[126, 0.9], [134, 0.5], [144, 0.25]] as const) { ctx.globalAlpha = a * (0.35 + 0.65 * u); ctx.lineWidth = 8; ctx.strokeRect(x - m, floor - 128 - m, 2 * m, 2 * m); }
  ctx.globalAlpha = 1;
}
/** a gray toy has no painted petal: its stand-in, a five-petalled flower */
export function drawLoosePetal(ctx: CanvasRenderingContext2D, x: number, y: number, t: number) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2.2) * 0.5);
  ctx.fillStyle = '#d9688c'; for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 9, Math.sin(a) * 9, 8, 6, a, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#fff0b0'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
