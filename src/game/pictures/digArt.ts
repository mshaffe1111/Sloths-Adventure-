/** digArt — the look of the dug carving (dig.ts): carved stone and earth (digPaint.ts, ENG-W6MUD); flat gray and code-drawn until that picture is in. Drawn in cells (one cell is one
 *  unit). Every thing is told by its shape: a stone is round, a beast has ears and teeth, a pair of eyes is only that. */
import { DIG, type DigGame } from './dig.ts';
import type { PictureShow, Square } from './picture.ts';
import type { Material } from './materials.ts';
import { HIM, TAU, dot, drawHim, tremble } from './himArt.ts';
import { DIG_SHEET, drawBoard, drawSquare } from './digPaint.ts'; // [ENG-W6MUD]
import { putHim } from './crossPaint.ts'; // [ENG-W6MUD]
import { MATERIALS } from './materials.ts'; // [ENG-W6MUD]

/** [ENG-W6MUD] this frame is drawn in carved stone (digPaint.ts); not: the flat gray look below, until the picture is in, and in any other material */
let stone = false;
const put = DIG_SHEET.put.bind(DIG_SHEET);

function tunnels(ctx: CanvasRenderingContext2D, g: DigGame) {
  ctx.beginPath();
  for (let y = 0; y < g.rows; y++) for (let x = 0; x < g.cols; x++) {
    const i = g.at(x, y);
    if (!g.dug[i]) continue;
    ctx.moveTo(x, y); ctx.lineTo(x + 0.001, y);
    if (g.right[i] && g.dug[i + 1]) { ctx.moveTo(x, y); ctx.lineTo(x + 1, y); }
    if (g.down[i] && g.dug[i + g.cols]) { ctx.moveTo(x, y); ctx.lineTo(x, y + 1); }
  }
}

/** how long it is seen falling (s) */
const STAND_FALL = 0.6;

/** one square broken out of it, one px: the ground, and his tunnel across it, gone gray */
export function drawDigPiece(ctx: CanvasRenderingContext2D, g: DigGame, q: Square, C: Material) {
  if (C === MATERIALS.stone && drawSquare(ctx, g, q.x, q.y)) return; // [ENG-W6MUD]
  const i = g.at(q.x, q.y);
  ctx.save();
  ctx.fillStyle = C.ground; ctx.fillRect(0, 0, 1, 1);
  ctx.beginPath(); ctx.rect(0, 0, 1, 1); ctx.clip();
  ctx.translate(0.5, 0.5);
  ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-0.001, 0); ctx.lineTo(0.001, 0);
  if (g.right[i]) { ctx.moveTo(0, 0); ctx.lineTo(0.6, 0); }
  if (q.x && g.right[i - 1]) { ctx.moveTo(0, 0); ctx.lineTo(-0.6, 0); }
  if (g.down[i]) { ctx.moveTo(0, 0); ctx.lineTo(0, 0.6); }
  if (q.y && g.down[i - g.cols]) { ctx.moveTo(0, 0); ctx.lineTo(0, -0.6); }
  ctx.lineCap = 'round';
  ctx.strokeStyle = C.edge; ctx.lineWidth = 0.6; ctx.stroke();
  ctx.strokeStyle = C.loose; ctx.lineWidth = 0.46; ctx.stroke();
  ctx.restore();
}
function sloth(ctx: CanvasRenderingContext2D, g: DigGame, C: Material) {
  const h = g.him;
  if (stone) {
    const whole = h.state === 'in' ? 1 : h.state === 'rub' ? 1 - h.t / DIG.rub : h.t / DIG.drawn, up = !!g.holding, sh = up ? Math.sin(g.t * 41) * tremble(g.holding!.hold) * 0.6 : 0, faint = h.state === 'in' && h.safe > 0 && Math.floor(h.safe * 8) % 2 === 1, was = ctx.globalAlpha;
    if (faint) ctx.globalAlpha = was * 0.45;
    if (up) put(ctx, 'himUp', h.x + sh, h.y + 0.05, h.facing === 'left', 0.96);
    // (as it opens he hops once and again, till he goes: this is him)
    else if (whole > 0) putHim(ctx, h.x, h.y - (!h.way && !g.squares.length && g.t < DIG.wave ? Math.abs(Math.sin((g.t / DIG.wave) * Math.PI * 2)) * 0.14 : 0), h.facing === 'left', !!h.way && Math.sin(g.t * 16) > 0, h.facing === 'up' ? -1 : h.facing === 'down' ? 1 : 0, whole, 0.92);
    if (h.state === 'rub') for (let i = 0; i < 6; i++) { ctx.globalAlpha = was * 0.7 * whole; dot(ctx, h.x + Math.cos(i * 2.1) * 0.5, h.y + 0.6 - 1.2 * whole + Math.sin(i * 3.3) * 0.14, 0.13, '#d8ccb0'); }
    ctx.globalAlpha = was;
    const v = (g.t - g.called) / 0.45; if (v < 1) for (const s of [false, true]) put(ctx, 'call', h.x + (s ? -0.4 : 0.4) * (1 + v * 0.6), h.y, s, 0.8 + v * 0.7, 1 - v);
    return;
  }
  drawHim(ctx, {
    x: h.x, y: h.y, facing: h.facing, moving: !!h.way, t: g.t, hold: g.holding?.hold, wave: !h.way && !g.squares.length ? g.t / DIG.wave : 1, faint: h.state === 'in' && h.safe > 0 && Math.floor(h.safe * 8) % 2 === 1,
    whole: h.state === 'in' ? 1 : h.state === 'rub' ? 1 - h.t / DIG.rub : h.t / DIG.drawn, rubbing: h.state === 'rub',
  }, C);
  // (he calls: it goes out from him to both sides)
  const u = (g.t - g.called) / 0.45;
  if (u < 1) for (const s of [-1, 1]) for (const k of [0, 1]) {
    ctx.strokeStyle = C.mark; ctx.globalAlpha = (1 - u) * (k ? 0.6 : 1); ctx.lineWidth = 0.07;
    ctx.beginPath(); ctx.arc(h.x + 0.5 + s * 0.15, h.y + 0.5, 0.45 + u * 0.35 + k * 0.22, s > 0 ? -0.6 : Math.PI - 0.6, s > 0 ? 0.6 : Math.PI + 0.6); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function beasts(ctx: CanvasRenderingContext2D, g: DigGame, C: Material, wide: number) {
  for (const b of g.beasts) {
    if (b.state === 'gone') continue;
    const sx = Math.sign(g.him.x - b.x) || 1;
    if (b.state === 'eyes' || b.state === 'home') {
      const blink = (g.t * 0.7 + b.fromX) % 1 < 0.06;
      if (stone) { if (!blink) { ctx.save(); ctx.translate(b.x, b.y); ctx.scale(1 / wide, 1); put(ctx, 'eyes', 0, 0, sx < 0); ctx.restore(); } continue; }
      if (!blink) for (const d of [-0.15, 0.15]) { dot(ctx, b.x + d, b.y, 0.13, C.ink); dot(ctx, b.x + d, b.y, 0.1, C.light); dot(ctx, b.x + d + 0.04 * sx, b.y, 0.045, C.ink); }
      continue;
    }
    ctx.save();
    ctx.translate(b.x, b.y); ctx.scale(1 / wide, 1);
    const asleep = b.state === 'sleep', yawn = b.state === 'yawn' ? Math.min(1, (b.until - g.t) / (g.spec.yawn + DIG.longer * (b.tired ?? 0))) : 0;
    if (stone) {
      const step = b.way ? Math.abs(Math.sin(g.t * 9 + b.fromX)) * 0.07 : 0, br = Math.sin(g.t * 2.2 + b.fromX);
      if (b.under >= 0) put(ctx, 'cat_flat', 0, 0.08);
      else if (asleep) { ctx.translate(0, 0.36); ctx.scale(1 - br * 0.02, 1 + br * 0.045); put(ctx, 'cat_sleep', 0, -0.36); }
      else if (yawn) { ctx.translate(0, 0.36); ctx.scale(1, 1 + Math.sin((1 - yawn) * Math.PI) * 0.16); put(ctx, yawn > 0.35 ? 'cat_yawn' : 'cat_walk', 0, -0.36, sx < 0); }
      else put(ctx, b.look ? 'cat_up' : b.tired ? 'cat_tired' : 'cat_walk', 0, -step, sx < 0);
      ctx.restore(); continue;
    }
    if (b.under >= 0) ctx.scale(1.25, 0.4);
    // (asleep it lies low and breathes; woken, it stretches up and yawns before it comes)
    else if (asleep) { const br = Math.sin(g.t * 2.2 + b.fromX) * 0.05; ctx.translate(0, 0.12 - br * 0.3); ctx.scale(1.08, 0.78 + br); }
    else if (yawn) ctx.scale(1, 1 + Math.sin((1 - yawn) * Math.PI) * 0.18);
    ctx.fillStyle = C.beast;
    ctx.beginPath(); ctx.moveTo(-0.34, -0.1); ctx.lineTo(-0.3, -0.46); ctx.lineTo(-0.08, -0.26); ctx.lineTo(0.08, -0.26); ctx.lineTo(0.3, -0.46); ctx.lineTo(0.34, -0.1); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 0.02, 0.38, 0.32, 0, 0, TAU); ctx.fill();
    const step = b.way ? Math.sin(g.t * 12 + b.fromX) * 0.05 : 0;
    dot(ctx, -0.2, 0.32 + step, 0.1, C.beast); dot(ctx, 0.2, 0.32 - step, 0.1, C.beast);
    if (asleep || yawn > 0.35) {
      // (its eyes shut)
      ctx.strokeStyle = C.mark; ctx.lineWidth = 0.055;
      for (const d of [-0.14, 0.14]) { ctx.beginPath(); ctx.arc(d, -0.08, 0.08, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
      if (yawn) { const o = Math.sin(((1 - yawn) / 0.65) * Math.PI); ctx.fillStyle = C.mark; ctx.beginPath(); ctx.ellipse(0, 0.15, 0.13, 0.03 + 0.13 * o, 0, 0, TAU); ctx.fill(); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(0, 0.15, 0.09, 0.01 + 0.1 * o, 0, 0, TAU); ctx.fill(); }
      ctx.restore();
      continue;
    }
    // (its eyes on him, or up at the stone that shivers over it, and wide)
    if (b.look) for (const d of [-0.15, 0.15]) { dot(ctx, d, -0.1, 0.13, C.light); dot(ctx, d, -0.17, 0.055, C.ink); }
    else for (const d of [-0.13, 0.15]) { dot(ctx, d, -0.05, 0.09, C.light); dot(ctx, d + 0.03 * sx, -0.05, 0.04, C.ink); if (b.tired) { ctx.fillStyle = C.beast; ctx.fillRect(d - 0.1, -0.15, 0.2, 0.05 + 0.025 * b.tired); } }
    ctx.fillStyle = C.mark;
    for (const d of [-0.16, -0.02, 0.12]) { ctx.beginPath(); ctx.moveTo(d, 0.13); ctx.lineTo(d + 0.12, 0.13); ctx.lineTo(d + 0.06, 0.24); ctx.fill(); }
    ctx.restore();
  }
}

/** a boulder, half a cell round: broken faces, no two alike, light on its shoulder, dark at its foot, cracked across. (A disc with a ring on it was read as a coin with a C: READ-2, 12-23) */
const ROCK: ReadonlyArray<readonly [number, number]> = [[-0.2, -0.4], [0.14, -0.43], [0.38, -0.2], [0.43, 0.12], [0.26, 0.39], [-0.14, 0.41], [-0.41, 0.27], [-0.43, -0.1]];
function boulder(ctx: CanvasRenderingContext2D, C: Material) {
  const lay = (points: ReadonlyArray<readonly [number, number]>, colour: string, line: number) => { ctx.beginPath(); points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = colour; ctx.fill(); ctx.strokeStyle = line ? C.looseEdge : colour; ctx.lineWidth = line || 0.04; ctx.lineJoin = 'round'; ctx.stroke(); };
  lay(ROCK, C.edge, 0.07);
  // (its top and its left face, lit; what is left is the dark foot)
  lay([[-0.18, -0.35], [0.12, -0.38], [0.3, -0.2], [0.17, 0.03], [-0.15, 0.09], [-0.36, -0.1]], C.loose, 0);
  ctx.globalAlpha *= 0.55; lay([[-0.36, 0], [-0.19, 0.15], [-0.17, 0.34], [-0.35, 0.23]], C.loose, 0); ctx.globalAlpha /= 0.55;
  ctx.strokeStyle = C.looseEdge; ctx.lineWidth = 0.05; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0.03, -0.37); ctx.lineTo(-0.05, -0.2); ctx.lineTo(0.06, -0.08); ctx.lineTo(0, 0.12); ctx.lineTo(0.09, 0.27); ctx.moveTo(0.06, -0.08); ctx.lineTo(0.2, -0.05); ctx.stroke();
}
function stones(ctx: CanvasRenderingContext2D, g: DigGame, C: Material, wide: number) {
  for (const s of g.stones) {
    if (s.state === 'gone') continue;
    ctx.save();
    ctx.translate(s.x, s.y); ctx.scale(1 / wide, 1);
    if (s === g.holding) { ctx.translate(Math.sin(g.t * 41) * tremble(s.hold), 0); ctx.rotate(Math.sin(g.t * 37) * tremble(s.hold)); }
    if (s === g.shrug.s && g.t - g.shrug.at < DIG.shrug) ctx.rotate(Math.sin((g.t - g.shrug.at) * 50) * 0.1);
    if (s.state === 'wobble') { ctx.translate(Math.sin(s.t * 34) * 0.06, 0); ctx.rotate(Math.sin(s.t * 34) * 0.12); }
    if (s.state === 'lie') ctx.globalAlpha = Math.min(1, (DIG.lie - s.t) / 0.35);
    if (stone) put(ctx, 'boulder', 0, 0); else boulder(ctx, C);
    ctx.restore();
  }
}

/** a petal flower or a heart, `r` from its middle to its rim: on the picture's top line, and on the hall seen from far off */
export function drawStand(ctx: CanvasRenderingContext2D, what: 'petal' | 'heart', x: number, y: number, r: number, C: Material) {
  ctx.save(); ctx.translate(x, y); ctx.scale(r, r);
  ctx.lineJoin = 'round'; ctx.lineWidth = 0.36; ctx.strokeStyle = C.ink; ctx.fillStyle = what === 'heart' ? C.heart : C.petal;
  ctx.beginPath();
  if (what === 'heart') { ctx.moveTo(0, 0.9); ctx.bezierCurveTo(-1.5, -0.1, -0.9, -1.1, 0, -0.4); ctx.bezierCurveTo(0.9, -1.1, 1.5, -0.1, 0, 0.9); }
  else for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU - TAU / 4, px = Math.cos(a) * 0.55, py = Math.sin(a) * 0.55; ctx.moveTo(px + 0.42, py); ctx.arc(px, py, 0.42, 0, TAU); }
  ctx.stroke(); ctx.fill();
  if (what === 'petal') dot(ctx, 0, 0, 0.26, C.pick);
  ctx.restore();
}

/** the same, carved: gray in the gray stone. In colour it was run at for a heart that nobody can take in here (READ-2, 12-23): the colour is out in the hall */
const drawCarved = (ctx: CanvasRenderingContext2D, what: 'petal' | 'heart', x: number, y: number, r: number, C: Material) => stone ? put(ctx, what === 'heart' ? 'heart' : 'flower', x, y, false, r / 0.2) : drawStand(ctx, what, x, y, r, { ...C, ink: C.edge, petal: C.ground, heart: C.ground, pick: C.hard });

/** a cat's head, or his own, as it is carved on the face's brow: `r` half its width */
function mark(ctx: CanvasRenderingContext2D, who: 'beast' | 'him', x: number, y: number, r: number, left: boolean, lit: number, C: Material) {
  ctx.save(); ctx.translate(x, y); ctx.scale(r, r);
  if (left && lit > 0) { const was = ctx.globalAlpha; ctx.globalAlpha = was * lit * 0.9; dot(ctx, 0, 0, 1.55, C.light); ctx.globalAlpha = was; }
  const head = () => {
    ctx.beginPath();
    if (who === 'beast') { ctx.moveTo(-0.95, 0.1); ctx.lineTo(-0.85, -1); ctx.lineTo(-0.25, -0.52); ctx.lineTo(0.25, -0.52); ctx.lineTo(0.85, -1); ctx.lineTo(0.95, 0.1); ctx.quadraticCurveTo(0.8, 0.9, 0, 0.9); ctx.quadraticCurveTo(-0.8, 0.9, -0.95, 0.1); ctx.closePath(); }
    else ctx.arc(0, 0, 0.95, 0, TAU);
  };
  // (gone: only where it was, a scratch in the stone)
  if (!left) { head(); ctx.strokeStyle = C.ground; ctx.lineWidth = 0.2; ctx.stroke(); ctx.restore(); return; }
  if (who === 'beast') { head(); ctx.fillStyle = C.beast; ctx.fill(); for (const d of [-0.42, 0.42]) dot(ctx, d, 0.05, 0.2, C.light); }
  else { head(); ctx.fillStyle = HIM.fur; ctx.fill(); dot(ctx, 0, 0.12, 0.68, HIM.cream); for (const d of [-0.33, 0.33]) { dot(ctx, d, 0.02, 0.24, HIM.dark); dot(ctx, d, -0.02, 0.09, HIM.eye); } dot(ctx, 0, 0.36, 0.13, HIM.ink); }
  ctx.restore();
}

/** the face in the wall, asleep, and on its brow what it waits for (DigGame.marks); when the picture is done its eyes open and so does its mouth: the way on */
function face(ctx: CanvasRenderingContext2D, g: DigGame, C: Material, wide: number) {
  if (!g.face) return;
  // (pushed at too early it frowns, its eyes shut the harder, and what is left to do lights up)
  const wake = g.done, u = g.frown, cross = u < 1, lit = cross ? Math.min(1, u * 8, (1 - u) * 4) * (0.75 + 0.25 * Math.sin(u * 22)) : 0, br = Math.sin(g.t * 1.6) * 0.012;
  ctx.save();
  ctx.translate(g.face.x, g.face.y); ctx.scale(1 / wide, 1);
  if (cross) ctx.translate(Math.sin(g.t * 46) * 0.03 * Math.max(0, 1 - u * 4), 0);
  // (the stone band it wears: one mark for each)
  const M = g.marks, half = M.length > 1 ? 0.45 : 0.32;
  if (stone) {
    put(ctx, M.length > 1 ? 'band2' : 'band1', 0, -0.69);
    M.forEach((m, i) => { const x = (i - (M.length - 1) / 2) * 0.42, here = m.left && !wake; if (here && lit > 0) put(ctx, 'light', x, -0.69, false, 0.7, lit); put(ctx, !here ? 'markGone' : m.who === 'beast' ? 'markCat' : 'markHim', x, -0.69, false, 0.86); });
    ctx.save(); ctx.translate(0, 0.44); ctx.scale(1, 1 + br); put(ctx, wake ? 'face_awake' : cross ? 'face_cross' : 'face_sleep', 0, -0.44); ctx.restore(); ctx.restore();
    if (lit > 0 && g.end === 'beasts') for (const b of g.beasts) if (b.state !== 'gone') { ctx.save(); ctx.translate(b.x, b.y); ctx.scale(1 / wide, 1); put(ctx, 'halo', 0, 0, false, 1 + 0.08 * Math.sin(g.t * 14), Math.min(1, lit)); ctx.restore(); }
    return;
  }
  ctx.fillStyle = C.hard; ctx.beginPath(); ctx.roundRect(-half - 0.05, -1.02, 2 * half + 0.1, 0.66, 0.14); ctx.fill();
  ctx.fillStyle = C.loose; ctx.beginPath(); ctx.roundRect(-half, -0.97, 2 * half, 0.6, 0.1); ctx.fill();
  M.forEach((m, i) => mark(ctx, m.who, (i - (M.length - 1) / 2) * 0.44, -0.69, 0.18, m.left && !wake, lit, C));
  ctx.fillStyle = C.hard; ctx.beginPath(); ctx.roundRect(-0.47, -0.47, 0.94, 0.94, 0.22); ctx.fill();
  ctx.fillStyle = C.loose; ctx.beginPath(); ctx.roundRect(-0.42, -0.42 - br, 0.84, 0.84 + br, 0.19); ctx.fill();
  ctx.strokeStyle = C.looseEdge; ctx.lineWidth = cross ? 0.075 : 0.055;
  // (its brow and its long flat nose: a face of stone, not a beast's)
  ctx.beginPath();
  if (wake) for (const d of [-1, 1]) { ctx.moveTo(0.33 * d, -0.22); ctx.quadraticCurveTo(0.2 * d, -0.37, 0.07 * d, -0.25); }
  else if (cross) { ctx.moveTo(-0.34, -0.32); ctx.lineTo(-0.06, -0.17); ctx.moveTo(0.06, -0.17); ctx.lineTo(0.34, -0.32); }
  else { ctx.moveTo(-0.32, -0.23); ctx.lineTo(-0.06, -0.2); ctx.moveTo(0.06, -0.2); ctx.lineTo(0.32, -0.23); }
  ctx.moveTo(-0.06, -0.2); ctx.lineTo(-0.06, 0.05); ctx.lineTo(0.06, 0.05); ctx.lineTo(0.06, -0.2); ctx.stroke();
  for (const d of [-0.2, 0.2]) {
    if (wake) { dot(ctx, d, -0.07, 0.1, C.looseEdge); dot(ctx, d, -0.07, 0.078, C.light); dot(ctx, d - 0.02, -0.06, 0.038, C.ink); }
    else if (cross) { ctx.beginPath(); ctx.moveTo(d - 0.09, -0.07 + (d < 0 ? -0.03 : 0.03)); ctx.lineTo(d + 0.09, -0.07 - (d < 0 ? -0.03 : 0.03)); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(d, -0.1, 0.085, 0.12 * Math.PI, 0.88 * Math.PI); ctx.stroke(); }
  }
  // (awake it smiles, and its smile is lit from inside)
  if (wake) { ctx.fillStyle = C.light; ctx.beginPath(); ctx.moveTo(-0.24, 0.14); ctx.quadraticCurveTo(0, 0.21, 0.24, 0.14); ctx.quadraticCurveTo(0.17, 0.38, 0, 0.38); ctx.quadraticCurveTo(-0.17, 0.38, -0.24, 0.14); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  else if (cross) { ctx.beginPath(); ctx.moveTo(-0.17, 0.3); ctx.quadraticCurveTo(0, 0.16, 0.17, 0.3); ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(-0.14, 0.24); ctx.lineTo(0.14, 0.24); ctx.stroke(); }
  ctx.restore();
  // (and what is meant by a mark lights up with it: each cat that is left, or the place beside the face where he is to stand)
  if (lit > 0) {
    const was = ctx.globalAlpha, round = (x: number, y: number) => { ctx.save(); ctx.translate(x, y); ctx.scale(1 / wide, 1); ctx.globalAlpha = was * lit; ctx.strokeStyle = C.light; ctx.lineWidth = 0.09; ctx.beginPath(); ctx.arc(0, 0, 0.5 + 0.05 * Math.sin(g.t * 14), 0, TAU); ctx.stroke(); ctx.restore(); };
    if (g.end === 'beasts') for (const b of g.beasts) if (b.state !== 'gone') round(b.x, b.y);
    ctx.globalAlpha = was;
  }
}
/** pushed at too early, a face that waits for HIM shows him standing there, a bright rim round him: he comes and goes, so that whoever lies there now is seen too (a ring there read as "the cat": READ-1) */
function stands(ctx: CanvasRenderingContext2D, g: DigGame, C: Material, wide: number) {
  const u = g.frown;
  if (u >= 1 || g.end !== 'face' || !g.door) return;
  const lit = Math.max(0, Math.min(1, u * 8, (1 - u) * 4, 0.75 + 1.1 * Math.cos(u * TAU * 2.5)));
  if (lit <= 0) return;
  const was = ctx.globalAlpha;
  ctx.save(); ctx.translate(g.door.x, g.door.y); ctx.scale(1 / wide, 1);
  ctx.globalAlpha = was * lit;
  if (stone) { put(ctx, 'light', 0, 0, false, 1.1); if (lit > 0.5) putHim(ctx, 0, 0, false, false, 0, 1, 0.92); ctx.restore(); ctx.globalAlpha = was; return; }
  for (const [x, y, r] of [[0, 0.1, 0.37], [0.05, -0.16, 0.34], [-0.12, 0.3, 0.19], [0.16, 0.3, 0.19], [0.32, 0.12, 0.15]] as const) dot(ctx, x, y, r, C.light);
  if (lit > 0.5) drawHim(ctx, { x: 0, y: 0, facing: 'right', moving: false, t: g.t, whole: 1, rubbing: false, faint: false }, C);
  ctx.restore();
  ctx.globalAlpha = was;
}
/** the two squares where he may begin: the earth scratched open, crumbs falling out of it, and a claw mark that points down */
function scratches(ctx: CanvasRenderingContext2D, g: DigGame, C: Material, wide: number) {
  g.scratched.forEach((q, k) => {
    ctx.save(); ctx.translate(q.x, q.y); ctx.scale(1 / wide, 1);
    if (stone) {
      const last = k === g.scratched.length - 1; put(ctx, last ? 'scratch1' : 'scratch0', 0, 0); if (last) put(ctx, 'down', 0, 0.14 + 0.05 * Math.sin(g.t * 5 - k));
      for (let i = 0; i < 4; i++) { const u = (g.t * 0.9 + i * 0.37 + k * 0.2) % 1; put(ctx, i % 2 ? 'crumb0' : 'crumb1', -0.26 + ((i * 7) % 5) * 0.13, -0.42 + u * 0.95, false, 0.5, 1 - u); }
      ctx.restore(); return;
    }
    ctx.fillStyle = C.edge; ctx.beginPath(); ctx.moveTo(-0.3, -0.5); ctx.lineTo(0.31, -0.5); ctx.lineTo(0.24, -0.1); ctx.lineTo(0.29, 0.2); ctx.lineTo(0.13, 0.34 + 0.1 * (1 - k)); ctx.lineTo(-0.04, 0.26); ctx.lineTo(-0.2, 0.4); ctx.lineTo(-0.3, 0.05); ctx.closePath(); ctx.fill();
    // (three claws drawn down through it, and under them a mark that says down)
    const b = 0.05 * Math.sin(g.t * 5 - k);
    ctx.strokeStyle = C.open; ctx.lineWidth = 0.085;
    const last = k === g.scratched.length - 1;
    for (const d of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(d * 0.17 - 0.04, -0.4); ctx.lineTo(d * 0.17 + 0.03, last ? -0.16 : 0.12 + (d ? 0 : 0.1)); ctx.stroke(); }
    if (last) { ctx.lineWidth = 0.11; ctx.beginPath(); ctx.moveTo(-0.2, 0.04 + b); ctx.lineTo(0, 0.24 + b); ctx.lineTo(0.2, 0.04 + b); ctx.stroke(); }
    for (let i = 0; i < 5; i++) { const u = (g.t * 0.9 + i * 0.37 + k * 0.2) % 1; ctx.globalAlpha = 1 - u; dot(ctx, -0.26 + ((i * 7) % 5) * 0.13, -0.42 + u * 0.95, 0.045 + (i % 3) * 0.014, C.fleck); }
    ctx.restore();
  });
}

/** the strip of ribbon somebody lost, `r` from its middle to its ends: folded once over a finger as its painting is (pickups/ribbon-blue.webp), the end behind darker, both ends cut in a notch. The one thing here in its own colour, the blue it has in the hall, a light round it
 *  that comes and goes: carved in the seeds' yellow READ-1 saw it last of all, and took the blue one for another (12-24) */
const RIBBON = { front: '#6f9be6', back: '#43649f', /** dug up it goes up over his head, and stays there so long (s) */ opens: 1.6 } as const;
function drawRibbon(ctx: CanvasRenderingContext2D, r: number, C: Material) {
  const back = () => { ctx.beginPath(); ctx.moveTo(0.1, -0.95); ctx.bezierCurveTo(0.62, -1.02, 0.86, -0.72, 0.82, -0.3); ctx.quadraticCurveTo(0.78, 0.1, 0.92, 0.9); ctx.lineTo(0.62, 0.62); ctx.lineTo(0.3, 0.98); ctx.quadraticCurveTo(0.2, 0.2, 0.34, -0.3); ctx.closePath(); };
  const front = () => { ctx.beginPath(); ctx.moveTo(-0.08, -0.93); ctx.quadraticCurveTo(0.3, -1.06, 0.52, -0.86); ctx.quadraticCurveTo(0.5, -0.3, 0.02, 0.18); ctx.quadraticCurveTo(-0.24, 0.46, -0.34, 0.86); ctx.lineTo(-0.6, 0.5); ctx.lineTo(-1.02, 0.56); ctx.quadraticCurveTo(-0.86, 0.12, -0.52, -0.22); ctx.quadraticCurveTo(-0.2, -0.54, -0.08, -0.93); ctx.closePath(); };
  if (stone) { put(ctx, 'ribbon', 0, 0, false, r / 0.38); return; }
  ctx.save(); ctx.scale(r, r); ctx.lineJoin = 'round'; ctx.strokeStyle = C.ink; ctx.lineWidth = 0.3;
  back(); ctx.stroke(); ctx.fillStyle = RIBBON.back; ctx.fill();
  front(); ctx.stroke(); ctx.fillStyle = RIBBON.front; ctx.fill();
  ctx.restore();
}
/** the flat gray board, until its paint is in: the earth, the hard rock, his tunnels, the edge he came in at */
function flatBoard(ctx: CanvasRenderingContext2D, g: DigGame, C: Material) {
  ctx.fillStyle = C.ground;
  ctx.fillRect(-0.5, -0.5, g.cols, g.rows);
  ctx.fillStyle = C.fleck;
  for (let i = 0; i < g.cols * g.rows; i += 2) { const x = i % g.cols, y = Math.floor(i / g.cols); ctx.fillRect(x - 0.3 + ((i * 7) % 5) * 0.12, y - 0.25 + ((i * 3) % 4) * 0.14, 0.13, 0.06); }
  for (let i = 0; i < g.rock.length; i++) if (g.rock[i] && !(g.face && i === g.at(g.face.x, g.face.y))) {
    const x = i % g.cols, y = Math.floor(i / g.cols);
    ctx.fillStyle = C.hard; ctx.fillRect(x - 0.5, y - 0.5, 1, 1);
    ctx.fillStyle = C.hardTop; ctx.fillRect(x - 0.42, y - 0.42, 0.84, 0.1);
  }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  tunnels(ctx, g);
  ctx.strokeStyle = C.edge; ctx.lineWidth = 0.92; ctx.stroke();
  ctx.strokeStyle = C.open; ctx.lineWidth = 0.8; ctx.stroke();
  // the edge he came in at, open: the way out
  ctx.fillStyle = C.light; ctx.fillRect(g.start.x - 0.5, g.start.y - 0.34, 0.16, 0.68);
}
/** a seed he dug up opens for this long (s) */
const SEED_OPENS = 0.9;
export function drawDig(ctx: CanvasRenderingContext2D, g: DigGame, cell: number, C: Material, show?: PictureShow) {
  const wide = show?.wide ?? 1;
  ctx.save();
  ctx.scale(cell, cell);
  ctx.translate(0.5, 0.5);
  stone = C === MATERIALS.stone && drawBoard(ctx, g); // [ENG-W6MUD]
  if (stone) put(ctx, 'out', g.start.x - 0.5, g.start.y); else flatBoard(ctx, g, C);
  // (what stands on the hall, small on the floor of the top line; hollowed under, it hangs on over the hole and shivers, and goes down with the rest as the hall falls)
  for (const s of g.stands) {
    const loose = s.fell >= 0, t = loose && show ? Math.max(0, show.since(s.x)) : 0, was = ctx.globalAlpha;
    if (t > STAND_FALL) continue;
    ctx.save(); ctx.translate(s.x, g.start.y + 0.2 + 5 * t * t + (loose ? 0.05 : 0)); ctx.scale(1 / wide, 1);
    if (loose) ctx.rotate(0.4 + Math.sin((g.t + t) * 13) * 0.09);
    ctx.globalAlpha = was * (1 - t / STAND_FALL); drawCarved(ctx, s.what, 0, 0, 0.2, C); ctx.restore();
  }
  // (dug up: a carved flower opens out of it. It lies in colour out in the hall, where it lay here)
  for (const s of g.seeds) if (s.got && s.at !== undefined && g.t - s.at < (s.prize ? RIBBON.opens : SEED_OPENS)) {
    const u = (g.t - s.at) / (s.prize ? RIBBON.opens : SEED_OPENS), was = ctx.globalAlpha;
    ctx.save(); ctx.translate(s.x, s.y - (s.prize ? 1.2 : 0.75) * Math.sqrt(u)); ctx.scale(1 / wide, 1); ctx.globalAlpha = was * Math.min(1, 3 * (1 - u)); if (s.prize) drawRibbon(ctx, 0.36 + 0.12 * Math.min(1, u * 4), C); else if (stone) put(ctx, 'opens', 0, 0, false, 0.4 + 0.65 * Math.min(1, u * 4)); else drawStand(ctx, 'petal', 0, 0, 0.12 + 0.2 * Math.min(1, u * 4), { ...C, petal: C.loose, pick: C.pick }); ctx.restore(); ctx.globalAlpha = was;
  }
  scratches(ctx, g, C, wide);
  // (over the marks: one lay unseen under the first of them)
  for (const s of g.seeds) if (!s.got) {
    ctx.save(); ctx.translate(s.x, s.y); ctx.scale(1 / wide, 1);
    const b = Math.sin(g.t * 3 + s.x) * 0.03;
    if (s.prize) { const was = ctx.globalAlpha; for (const [r, q] of [[0.5, 0.16], [0.4, 0.2]]) { ctx.globalAlpha = was * q * (0.7 + 0.3 * Math.sin(g.t * 2.2)); dot(ctx, 0, 0, r + b, C.light); } ctx.globalAlpha = was; drawRibbon(ctx, 0.35 + b * 0.4, C); ctx.restore(); continue; }
    if (stone) { put(ctx, 'seed', 0, 0.03, false, 1 + b * 2); ctx.restore(); continue; }
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(0, 0.03, 0.2, 0.27, 0.5, 0, TAU); ctx.fill();
    ctx.fillStyle = C.pick; ctx.beginPath(); ctx.ellipse(0, 0.03, 0.14 + b, 0.21 + b, 0.5, 0, TAU); ctx.fill();
    ctx.restore();
  }
  face(ctx, g, C, wide);
  stones(ctx, g, C, wide); beasts(ctx, g, C, wide); stands(ctx, g, C, wide);
  if (!show) sloth(ctx, g, C);
  ctx.restore();
}
