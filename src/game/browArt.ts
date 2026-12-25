/** THE BROW, DRAWN (brow.ts; pieces/browRoom.ts) in his own stone (holdStone.ts; ART-W6). Till that picture is in, gray: SCOUT-W7's drawing (design/v2/w7-brow-page/brow.js, af4694d67), x and y from the middle of the face's top at rest. Stand-ins */
import { solidBand } from './backdropOpen.ts';
import { canvasLost } from './canvasLost.ts';
import { drawHeld } from './heldPicture.ts';
import { holdBone, holdDim, holdDress, holdFade, holdFloor, holdLay, holdPut, holdSide, loadHold } from './holdStone.ts';
import { angle, BEAD, beadAt, goldOf, BODY, breathOf, BROW, END, FACE, FLOOR, gripAt, LEDGE, levelOf, PARTS, topOf, WORDS, type BrowRun, type PartName } from './brow.ts';

const G = '#4a5361', GD = '#2a2f39', GL = '#69e0d2', GOLD = '#ffd98a', IN = '#161a22';
type Ctx = CanvasRenderingContext2D;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), u = (t: number, a: number, b: number) => clamp((t - a) / (b - a)), ease = (v: number) => v * v * (3 - 2 * v), mix = (a: number, b: number, v: number) => a + (b - a) * v;
const box = (c: Ctx, x: number, y: number, w: number, h: number, r: number, fill: string, ink?: string) => { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); if (ink) { c.strokeStyle = ink; c.lineWidth = 2.4; c.stroke(); } };
const dot = (c: Ctx, x: number, y: number, a: number, b: number, fill: string, ink?: string) => { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); if (ink) { c.strokeStyle = ink; c.lineWidth = 2; c.stroke(); } };
const line = (c: Ctx, p: ReadonlyArray<readonly [number, number]>, w: number, ink: string) => { c.strokeStyle = ink; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke(); };
const HIGH: Record<PartName, number> = { foot: 64, knee: 84, belt: 54, chest: 150, hand: 58 }, WIDE: Record<PartName, number> = { foot: 440, knee: 400, belt: 330, chest: 420, hand: 250 };

/** the same in stone: he sleeps; his frown is gold in its grooves; the light in his sockets opens as a lid would go up */
function stoneFace(c: Ctx, y: number, tilt: number, frown: readonly [number, number], open: number, look: number, peek: readonly [number, number], bead: { x: number; gold: number; in: boolean; blink: number } | null) {
  c.save(); c.translate(0, y); c.rotate(tilt); holdPut(c, 'face', 0, 0);
  for (const [i, d] of [-1, 1].entries()) {
    const v = frown[i], own = d === peek[0] ? peek[1] : 0, wide = Math.max(open, own), to = own > open ? -d : look;
    if (wide > 0.06) { holdPut(c, 'light', d * 108, 131, 1, wide); holdPut(c, 'pupil', d * 108 + to * 16, 131 + (own > open ? -8 : -6 * (1 - open)) * wide, 1.15, 1.15 * Math.min(1, wide * 1.15)); }
    if (v > 0.05) for (const k of [0, 1]) { const fy = 34 + k * 20, b = v * (34 - k * 8), was = c.globalAlpha; for (const [w, ink, a] of [[13, '#ffb84a', 0.22], [7, '#241a14', 0.9], [4, '#ffd98a', 1]] as const) { c.globalAlpha = was * v * a; c.strokeStyle = ink; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(d * 194, fy - b * 0.5); c.quadraticCurveTo(d * 150, fy - b * 0.4, d * 104, fy + b * 0.7); c.stroke(); } c.globalAlpha = was; }
    c.save(); c.translate(d * 108, 92 - open * 16); c.rotate(d * (0.05 - 0.34 * v + 0.14 * open)); c.scale(d, 1); holdPut(c, 'slab', 0, 0); c.restore();
  }
  holdFade(c, 'mouth', 1 - open * 3, 0, 196); if (open > 0.02) holdFade(c, 'smile', open * 3, 0, 192, 1, Math.max(0.3, open));
  if (bead && open < 0.98) {
    const R = BEAD.far + 9, w2 = Math.min(R - 1, bead.gold + 9), lit = bead.in ? 1 : 0.45 + 0.55 * bead.blink;
    c.save(); c.globalAlpha *= 1 - open; holdPut(c, 'trough', 0, 28);
    c.save(); c.globalAlpha *= lit; c.fillStyle = '#c98f3c'; c.beginPath(); c.roundRect(-w2, 33 - 2 * bead.blink, w2 * 2, 16 + 4 * bead.blink, 8); c.fill(); c.fillStyle = GOLD; c.beginPath(); c.roundRect(-w2 + 2, 34 - 2 * bead.blink, w2 * 2 - 4, 9 + 3 * bead.blink, 6); c.fill(); c.restore();
    line(c, [[0, 32], [0, 50]], 2.5, '#241c1a');
    holdPut(c, bead.in ? 'beadIn' : 'beadOut', bead.x, 41); c.restore();
  }
  c.restore();
}
/** the face; left, right 0..1: how deep that side frowns; open 0..1: the eyes */
function drawFace(c: Ctx, y: number, tilt: number, frown: readonly [number, number], open: number, look: number, peek: readonly [number, number] = [0, 0], bead: { x: number; gold: number; in: boolean; blink: number } | null = null) {
  if (loadHold()) return stoneFace(c, y, tilt, frown, open, look, peek, bead);
  const { w, h } = FACE;
  c.save(); c.translate(0, y); c.rotate(tilt);
  box(c, -w / 2, 0, w, h, 34, G, GD); c.fillStyle = '#8390a3'; c.fillRect(-w / 2 + 14, 0, w - 28, 6);
  for (const [i, d] of [-1, 1].entries()) {
    // (one eye alone, a little, on the side he is wanted: it looks up at the bead)
    const v = frown[i], own = d === peek[0] ? peek[1] : 0, wide = Math.max(open, own), to = own > open ? -d : look;
    for (const k of [0, 1]) { const fy = 34 + k * 20, b = v * (34 - k * 8); c.save(); c.globalAlpha *= 0.35 + 0.65 * v; c.strokeStyle = v > 0.05 ? GOLD : '#3a414d'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(d * 194, fy - b * 0.5); c.quadraticCurveTo(d * 150, fy - b * 0.4, d * 104, fy + b * 0.7); c.stroke(); c.restore(); }
    c.save(); c.translate(d * 108, 92 - open * 16); c.rotate(d * (0.05 - 0.34 * v + 0.14 * open)); box(c, -70, -13, 140, 26, 12, '#394150', GD); c.restore();
    if (wide < 0.06) line(c, [[d * 108 - 44, 132], [d * 108, 142], [d * 108 + 44, 132]], 7, GD);
    else {
      c.save(); c.beginPath(); c.ellipse(d * 108, 130, 46, 30 * wide, 0, 0, 7); c.fillStyle = '#fff6dc'; c.fill(); c.strokeStyle = GD; c.lineWidth = 5; c.stroke(); c.clip();
      dot(c, d * 108 + to * 16, 126 + (own > open ? -8 : -8 * (1 - open)), 15, 18, '#1c2230'); dot(c, d * 108 + to * 16 + 5, 120, 4, 5, '#fff'); c.restore();
    }
  }
  box(c, -26, 104, 52, 66, 14, '#566071', GD);
  // the groove, gold where it is level, and the bead in it
  if (bead && open < 0.98) {
    const R = BEAD.far + 13, w2 = bead.gold + 9, lit = bead.in ? 1 : 0.45 + 0.55 * bead.blink;
    c.save(); c.globalAlpha *= 1 - open;
    box(c, -R, 28, R * 2, 26, 13, '#262d38', GD);
    c.save(); c.globalAlpha *= lit; c.fillStyle = GOLD; c.beginPath(); c.roundRect(-w2, 34 - 2 * bead.blink, w2 * 2, 14 + 4 * bead.blink, 7); c.fill(); c.restore();
    line(c, [[0, 30], [0, 52]], 2.5, '#262d38');
    dot(c, bead.x, 41, 11, 11, bead.in ? '#fff6dc' : '#ff9ec4', GD); dot(c, bead.x - 3, 37, 3, 3, '#fff');
    c.restore();
  }
  if (open < 0.06) box(c, -74, 192, 148, 12, 8, GD); else { c.strokeStyle = GD; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(-78, 192); c.quadraticCurveTo(0, 192 + 34 * open, 78, 192); c.stroke(); }
  for (const [a, b] of [[-206, 2], [-150, 1], [176, 2]]) dot(c, a, b, 24, 7, '#6f8f4a');
  c.restore();
}
/** one part of him, the middle of its top at x, y */
function drawPart(c: Ctx, n: PartName, x: number, y: number, glow = 0) {
  // (the hands come in folded, one closed piece, and open to his two sides as they drop)
  const spread = n === 'hand' && glow ? ease(clamp((1 - glow) * 1.25)) : 1;
  const w = WIDE[n], h = HIGH[n];
  c.save(); c.translate(x, y);
  if (loadHold()) {
    if (n === 'foot') for (const d of [-1, 1]) holdPut(c, 'foot', d * 122, 0);
    else if (n === 'knee') for (const d of [-1, 1]) holdPut(c, 'knee', d * 108, 0);
    else if (n === 'belt' || n === 'chest') holdPut(c, n, 0, 0);
    else if (spread < 0.03) holdPut(c, 'folded', 0, 0);
    else for (const d of [-1, 1]) holdPut(c, 'open', d * mix(62, 224, spread), 0);
  } else if (n === 'foot') for (const d of [-1, 1]) { box(c, d * 122 - 98, 0, 196, h, 20, G, GD); for (let i = 0; i < 4; i++) box(c, d * 122 - 90 + i * 46, h - 28, 42, 28, 10, '#5a6474', GD); }
  else if (n === 'knee') for (const d of [-1, 1]) { box(c, d * 108 - 92, 0, 184, h, 40, G, GD); dot(c, d * 108, h * 0.5, 38, 30, '#5a6474', GD); }
  else if (n === 'belt') { box(c, -w / 2, 0, w, h, 14, '#3d4552', GD); box(c, -34, -4, 68, h + 8, 10, '#5a6474', GD); }
  else if (n === 'chest') { box(c, -w / 2, 0, w, h, 46, G, GD); for (const d of [-1, 1]) dot(c, d * (w / 2 - 10), 44, 48, 48, '#5a6474', GD); c.strokeStyle = GL; c.lineWidth = 7; c.beginPath(); c.arc(0, 74, 30, 0.6, 5.7); c.stroke(); line(c, [[0, 74], [0, 104]], 7, GL); }
  else if (spread < 0.03) {
    for (const d of [-1, 1]) box(c, d < 0 ? -125 : 5, 4, 120, h - 4, 18, '#5a6474', GD);
    for (let i = 0; i < 6; i++) { const o = i % 2; box(c, -57 + i * 19, o ? -2 : 4, 22, h + 2, 10, o ? '#6a7585' : '#758194', GD); }
  } else for (const d of [-1, 1]) { const e = mix(62, 224, spread); box(c, d * e - 46, 0, 92, h, 18, '#5a6474', GD); for (let i = 0; i < 4; i++) box(c, d * e - 44 + i * 22.5, h - 24, 20, 34, 9, '#6a7585', GD); }
  if (glow > 0 && (n !== 'hand' || spread < 0.03)) { c.save(); c.globalAlpha *= clamp(glow * 0.8); c.strokeStyle = GOLD; c.lineWidth = 5; c.beginPath(); c.moveTo(-w / 2 + 10, 3); c.lineTo(w / 2 - 10, 3); c.stroke(); c.restore(); }
  c.restore();
}
/** each part's place in him as he sits, whole (y of its top) */
export const PLACE = ((): Record<PartName, number> => { let y = FLOOR; const at = {} as Record<PartName, number>; for (const [n, h] of BODY) { y -= h - 6; at[n] = y; } at.hand = at.belt + 6; return at; })();

/** what the drawing remembers from frame to frame: when each part fell to its place, the last one that came, the frown as it eases */
export interface BrowLook { fell: number[]; frown: [number, number]; /** the gold part blinks, and he has gone too far: since when (s) */ blink: number; wrong: number }
export const newBrowLook = (): BrowLook => ({ fell: [], frown: [0, 0], blink: 9, wrong: 9 });

/** the dark hall, what lies below already, what comes, and the face over it all. (`t`: the game's own time) */
export function drawBrow(c: Ctx, s: BrowRun, k: BrowLook, his: number, see: readonly number[] = [-9e3, 9e3, -900, 3e3]) {
  const y = topOf(s), tilt = angle(s.tilt), H = FACE.hall / 2, under = (i: number) => i * FACE.step + FACE.h + 4;
  if (loadHold()) {
    holdLay(c, 'inside', Math.max(-H, see[0]), Math.min(H, see[1]), Math.max(-900, see[2]), Math.min(FLOOR + 6, see[3]));
    if (see[3] > FLOOR) holdFloor(c, -H, H, FLOOR, [false, false]);
  } else { c.fillStyle = IN; c.fillRect(-H, -900, FACE.hall, FLOOR + 900); c.fillStyle = '#4a5464'; c.fillRect(-H, FLOOR, FACE.hall, 6); }
  const down = (n: PartName) => { const i = PARTS.findIndex((q) => q[0] === n); return i < s.n && s.t - (k.fell[i] ?? -9) > 1; };
  for (const [n] of [...BODY].reverse()) if (down(n)) drawPart(c, n, 0, PLACE[n]);
  if (down('hand')) drawPart(c, 'hand', 0, PLACE.hand);
  for (let i = 0; i < s.n; i++) { const q = s.t - (k.fell[i] ?? -9); if (q < 1) drawPart(c, PARTS[i][0], 0, mix(under(i + 1), PLACE[PARTS[i][0]], q * q), 1 - q); }
  if (s.part && !s.done) {
    const [n, d] = PARTS[s.n], b = breathOf(s), t = s.part.t;
    // his fingertips in the wall, a breath before he shoves
    if (t < b + 0.1) { const v = ease(u(t, 0, 0.4)); for (let i = 0; i < 4 && v > 0; i++) { const o = 6 + 26 * v + (i % 2) * 4, ty = y + FACE.h - 84 + i * 19; if (loadHold()) holdBone(c, 'finger', 48, [d * (H + 24), ty + 8], [d * (H - o), ty + 8], 0.98); else box(c, d < 0 ? -H - 20 : H - o, ty, 20 + o, 16, 8, '#6a7585', GD); c.save(); c.globalAlpha *= 0.5 + 0.5 * Math.sin(s.t * 9); dot(c, d * H - d * (o - 7), ty + 8, 4, 4, GOLD); c.restore(); } }
    if (t > b) {
      const v = ease(u(t, b, b + BROW.grab)), far = BROW.at + WIDE[n] / 2 - 30, x = d * mix(H + WIDE[n] / 2, mix(far, 0, clamp(s.y / BROW.notch - s.n)), v);
      drawPart(c, n, x, y + FACE.h + 4 - Math.sin(Math.abs(tilt)) * 40, 1);
    }
  }
  const lv = levelOf(s), deep = s.done || s.back > 0 ? 0 : clamp((Math.abs(s.tilt) - lv * 0.6) / (1 - lv * 0.6)), calm = s.done ? 0 : 0.15 * (1 - s.n / 5);
  for (const i of [0, 1] as const) k.frown[i] += (((i ? s.tilt > 0 : s.tilt < 0) ? Math.max(deep, calm) : calm) - k.frown[i]) * 0.25;
  const eye = s.done ? 0 : clamp(Math.min(k.wrong - 0.2, BEAD.eye - k.wrong) * 5) * 0.55, held = !!s.part && s.part.t > breathOf(s) + BROW.grab;
  drawFace(c, y, tilt, k.frown, s.done ? ease(u(s.done, END.eyes[0], END.eyes[1])) : 0, s.done > END.eyes[1] ? clamp(his / 180, -1, 1) : 0, s.done ? undefined : [s.to, eye], { x: s.done ? 0 : beadAt(s), gold: goldOf(s), in: Math.abs(s.tilt) < levelOf(s) && (held || !!s.done), blink: k.blink < BEAD.blinks ? Math.abs(Math.sin(k.blink * Math.PI * 2)) : 0 });
}
/** how far they go: shown whole, on a phone lying down, he saw the sky behind their end at 1,400 (px) */
const WALLS = 2400;
/** (ENG-LIGHT) what of a view (the hall's own px) its stone covers: the dark inside it and its walls to each side; no sky and no hills are drawn behind them (stagePiece.types.ts hides) */
export const browHides = (v: { x0: number; x1: number; y0: number; y1: number }) => {
  const E = FACE.hall / 2 + WALLS - 2, far = 1e6;
  return loadHold() ? solidBand(v, [{ x0: -far, x1: -E, y0: -far, y1: far }, { x0: E, x1: far, y0: -far, y1: far }, { x0: -far, x1: far, y0: -far, y1: -898 }, { x0: -far, x1: far, y0: FLOOR + 898, y1: far },
    // (under the floor's uneven foot there is a hairline)
    { x0: -E, x1: E, y0: FLOOR + 4, y1: FLOOR + 48 }]) : null;
};
/** the walls to each side, over what slides in from them; in stone they never move: kept in squares (heldPicture.ts; ENG-LIGHT) */
export function drawBrowWalls(c: Ctx, see: readonly number[] = [-9e3, 9e3, -960, 3e3]) {
  if (loadHold()) drawHeld(c, WALLS_OF, { x0: see[0], x1: see[1], y0: see[2], y1: see[3] }, (g, q) => { browWalls(g, [q.x0, q.x1, q.y0, q.y1]); return true; }); else browWalls(c, see);
}
const WALLS_OF = {};
function browWalls(c: Ctx, see: readonly number[]) {
  const H = FACE.hall / 2;
  if (loadHold()) {
    const [a, b, u, v] = [Math.max(see[0], -H - WALLS), Math.min(see[1], H + WALLS), Math.max(see[2], -960), Math.min(see[3], FLOOR + 900)];
    holdLay(c, 'mass', a, -H, u, v); holdLay(c, 'mass', H, b, u, v); holdLay(c, 'mass', Math.max(a, -H), Math.min(b, H), Math.max(u, FLOOR + 44), v);
    holdDress(c, a, -H - 12, u, v); holdDress(c, H + 12, b, u, v); holdDim(c, -H, -1, -H - a, u, v); holdDim(c, H, 1, b - H, u, v);
    // (the way he comes in by: a passage out of the dark, on a level with the great face)
    holdLay(c, 'inside', -H - 160, -H, -120, 0); holdPut(c, 'fade', -H - 160, -120, 1, 15); holdFloor(c, -H - 160, -H, 0, [false, false]);
    holdSide(c, H, -1, u, Math.min(v, FLOOR)); holdSide(c, -H, 1, u, Math.min(v, -120)); holdSide(c, -H, 1, Math.max(u, 44), Math.min(v, FLOOR));
    return;
  }
  // (the joints are stone too: what waits in the wall is not seen through them)
  c.fillStyle = '#1a1f28';
  for (const d of [-1, 1]) c.fillRect(d < 0 ? -H - WALLS : H, -960, WALLS, FLOOR + 960);
  for (const d of [-1, 1]) for (let i = -8; i * 120 < FLOOR; i++) for (const k of [0, 1]) box(c, d < 0 ? -H - 700 * (k + 1) : H + 700 * k, i * 120, 698, 114, 6, '#2b323f', '#1a1f28');
  c.fillStyle = '#2b323f'; c.fillRect(-H - WALLS, FLOOR + 6, FACE.hall + 2 * WALLS, 900);
}
/** a word's light, made once (a blur drawn each frame is not allowed: PERFORMANCE-RULES) */
const GLOW = 34, glows = new Map<string, HTMLCanvasElement>();
function glowOf(word: string, w: number): HTMLCanvasElement | null {
  const old = glows.get(word);
  if (old && !canvasLost(old, 'brow words')) return old;
  if (typeof document === 'undefined') return null;
  const v = document.createElement('canvas'); v.width = Math.ceil(w) + GLOW * 2; v.height = 50 + GLOW * 2;
  const g = v.getContext('2d'); if (!g) return null;
  g.font = "700 38px 'Outfit', sans-serif"; g.fillStyle = GOLD; g.shadowColor = GOLD; g.shadowBlur = 28;
  for (let i = 0; i < 2; i++) g.fillText(word, GLOW, GLOW + 38);
  glows.set(word, v);
  return v;
}
/** GOOD., and then the whole sentence on the wall over him */
export function drawWords(c: Ctx, s: BrowRun) {
  if (s.done < END.good) return;
  c.save(); c.textAlign = 'left'; c.font = "700 38px 'Outfit', sans-serif"; c.fillStyle = '#fff1b8';
  let n = 0;
  WORDS.forEach((row, k) => {
    const w = row.map((z) => c.measureText(z).width);
    let x = -(w.reduce((a, b) => a + b, 0) + (row.length - 1) * 18) / 2;
    row.forEach((z, i) => {
      const at = z === 'GOOD.' ? END.good : END.words + n++ * END.each, on = ease(u(s.done, at, at + 0.35));
      if (on > 0) { const g = glowOf(z, w[i]), y = topOf(s) - 172 + k * 50; c.save(); c.globalAlpha *= on; if (g) { const b = 0.25 + 0.75 * (1 - u(s.done, at + 0.35, at + 1.1)); c.save(); c.globalAlpha *= b; c.drawImage(g, x - GLOW, y - 38 - GLOW); c.restore(); } c.fillText(z, x, y); c.restore(); }
      x += w[i] + 18;
    });
  });
  c.restore();
}
/** the ledge he comes in on; in 0..1: how far it has drawn back into the wall */
export function drawLedge(c: Ctx, gone: number) {
  if (gone >= 1) return;
  const x = -FACE.hall / 2 - (FACE.hall / 2 - BROW.half) * ease(gone);
  if (loadHold()) { holdPut(c, 'ledge', x, 0); return; }
  box(c, x, 0, FACE.hall / 2 - BROW.half, LEDGE.deep, 6, '#5c6473', GD); c.fillStyle = '#8390a3'; c.fillRect(x + 3, 0, FACE.hall / 2 - BROW.half - 6, 5);
}
/** where the petal hangs: over the right spot (px from the middle, and up from the face) */
export const petalOver = (s: BrowRun, levelAt: (n: number, side: number, at: number) => number): number => levelAt(s.n, -PARTS[s.n][1], gripAt(s));
