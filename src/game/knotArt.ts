/** knotArt — THE KNOT IN GRAY (1-10; knotRounds.ts has the rule; ENG-W6LIGHTS, 12-29, a trial): his body a plain line, his head an egg. Everything he does is to be read from the line. Names no stage */
import { drawDotFrame, flyFrame } from './dotSprite.ts';
import { FONT_UI } from './fonts.ts';
import { KNOT, type Bough, type Pt } from './knot.ts';
import { paintBody, paintCoil, paintHead, paintLoop, paintStump, paintTies, paintTree } from './knotPaint.ts';
import type { KnotView } from './knotRounds.ts';

type C2 = CanvasRenderingContext2D;
const INK = '#33333a', BODY = '#8f8f99', BACK = '#a9a9b2', DARK = '#5c5c66', WOOD = '#6f6f79';
export function drawWood(c: C2, boughs: readonly Bough[], stumps: ReadonlyArray<{ x0: number; x1: number; up: number }>, floor: number, /** the boughs are the world's own */ own = false) {
  if (own) boughs = []; if (stumps.length && stumps.every((s) => paintStump(c, s.x0, s.x1, s.up, floor))) stumps = [];
  c.save(); c.fillStyle = WOOD; c.strokeStyle = INK; c.lineWidth = 3; for (const b of boughs) { c.beginPath(); c.roundRect(b.x0, b.y, b.x1 - b.x0, b.thick, 8); c.fill(); c.stroke(); } for (const s of stumps) { c.beginPath(); c.roundRect(s.x0, floor - s.up, s.x1 - s.x0, s.up + 2, [8, 8, 0, 0]); c.fill(); c.stroke(); } c.restore();
}
export function drawHole(c: C2, v: KnotView, floor: number, up: number) {
  const h = v.hole; c.save(); if (!paintTree(c, h, floor, up)) { c.fillStyle = '#3a3a42'; c.beginPath(); c.ellipse(h.x, h.y, 40, 46, 0, 0, 7); c.fill(); }
  if (paintCoil(c, v)) { c.restore(); return; }
  // (what is not out lies coiled: rings, as many as there is of him)
  const rings = v.coil / 130; for (let i = 0; i < rings; i++) { const y = h.y + 32 - i * 13; c.strokeStyle = INK; c.lineWidth = 17; c.globalAlpha = Math.min(1, rings - i); c.beginPath(); c.ellipse(h.x + 12, y, 36 - i * 2, 8, 0, 0, 7); c.stroke(); c.strokeStyle = i % 2 ? BODY : BACK; c.lineWidth = 12; c.stroke(); } c.restore();
}
/** a length of him. `tight`: his stripes go white */
function length(c: C2, path: () => void, tight: boolean) { c.lineJoin = c.lineCap = 'round'; path(); c.strokeStyle = INK; c.lineWidth = KNOT.thick; c.stroke(); c.strokeStyle = BODY; c.lineWidth = KNOT.thick - 6; c.stroke(); c.strokeStyle = tight ? '#fff' : BACK; c.lineWidth = 4; c.setLineDash([3, 20]); c.stroke(); c.setLineDash([]); }
export function drawBody(c: C2, v: KnotView, t = 0) {
  if (paintBody(c, v, t)) { paintTies(c, v); return; }
  const pts = v.pts; c.save(); length(c, () => { c.beginPath(); pts.forEach((q, i) => { if (!i) c.moveTo(q.x, q.y); else if (i === pts.length - 1) c.lineTo(q.x, q.y); else { const a = pts[i - 1], b = pts[i + 1], R = Math.min(16, Math.hypot(q.x - a.x, q.y - a.y) / 2, Math.hypot(b.x - q.x, b.y - q.y) / 2); const la = Math.max(1, Math.hypot(q.x - a.x, q.y - a.y)), lb = Math.max(1, Math.hypot(b.x - q.x, b.y - q.y)); /* (rounded by a curve through the corner: an arc shot far past it where he doubles back) */ c.lineTo(q.x + ((a.x - q.x) * R) / la, q.y + ((a.y - q.y) * R) / la); c.quadraticCurveTo(q.x, q.y, q.x + ((b.x - q.x) * R) / lb, q.y + ((b.y - q.y) * R) / lb); } }); }, v.head === 'gk' || !!v.bears);
  // (what he has shaken off on to the bough: a small knot in him)
  for (let i = 0; i < (v.ties ?? 0); i++) { const x = pts[1].x + 60 + 46 * i, y = pts[1].y - 2; length(c, () => { c.beginPath(); c.ellipse(x, y - 6, 17, 13, 0, 0, 7); }, false); } c.restore();
}
/** Pokey wonders what is the matter with him */
export function drawAsk(c: C2, x: number, y: number, since: number) { const s = Math.min(1, (since - 1.1) / 0.15); if (s <= 0) return; c.save(); c.font = `800 38px ${FONT_UI}`; c.textAlign = 'center'; c.lineWidth = 7; c.lineJoin = 'round'; c.strokeStyle = '#fffbe8'; c.fillStyle = INK; c.translate(x, y); c.scale(s, s); c.strokeText('?', 0, 0); c.fillText('?', 0, 0); c.restore(); }
/** his loop hangs across the way as a hoop: the far half behind Pokey, the near half before him */
/** the light in the open ring, made once */ let light: CanvasGradient | null = null;
export function drawLoop(c: C2, v: KnotView, near: boolean) {
  // (his nose is at Pokey's: there is light in the hoop, this is the way)
  if (!near && v.loop && v.open) { const l = v.loop; c.save(); c.translate(l.x, l.y); c.scale(l.w / 100, l.h / 100); if (!light) { light = c.createRadialGradient(0, 0, 4, 0, 0, 100); light.addColorStop(0, 'rgba(255, 248, 205, .85)'); light.addColorStop(1, 'rgba(255, 236, 150, .3)'); } c.globalAlpha *= v.open; c.fillStyle = light; c.beginPath(); c.arc(0, 0, 100, 0, 7); c.fill(); c.restore(); }
  if (paintLoop(c, v, near)) return; const l = v.loop; if (!l) return; c.save(); length(c, () => { c.beginPath(); c.ellipse(l.x, l.y, l.w, l.h, 0, near ? -Math.PI / 2 : Math.PI / 2, near ? Math.PI / 2 : 1.5 * Math.PI); }, v.head === 'gk'); c.restore(); }
export function drawHead(c: C2, v: KnotView, t: number) {
  if (paintHead(c, v, t)) return;
  const h = v.pts.at(-1)!, m = v.head, pull = m === 'gk', up = m === 'rears' ? Math.min(1, v.since / 0.3) : 0, f = v.at.x < h.x ? -1 : 1, x = h.x - f * 16 * up + (up ? Math.sin(t * 40) * 1.6 : 0), y = h.y - 26 * up; c.save(); c.lineJoin = c.lineCap = 'round';
  if (up) { c.strokeStyle = INK; c.lineWidth = KNOT.thick; c.beginPath(); c.moveTo(h.x, h.y); c.quadraticCurveTo(h.x - f * 14, h.y - 4, x, y); c.stroke(); c.strokeStyle = BODY; c.lineWidth = KNOT.thick - 6; c.stroke(); }
  c.translate(x, y); c.scale(f, 1); if (m === 'looks') c.rotate(0.12 * Math.sin(t * 2.4)); c.fillStyle = up ? '#c9c9d0' : BACK; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.ellipse(4, 0, 27, 19, 0, 0, 7); c.fill(); c.stroke();
  // (his collar: a dark band behind his head; at the end it is what it is all about)
  c.strokeStyle = m === 'itches' && Math.sin(t * 12) > 0 ? '#fffbe8' : INK; c.lineWidth = 7; c.beginPath(); c.moveTo(-20, -11); c.lineTo(-20, 11); c.stroke();
  const open = m === 'strikes' ? 1 : up ? 0.5 : pull ? 0.7 : 0; if (open) { c.fillStyle = INK; c.beginPath(); c.moveTo(6, 4); c.lineTo(32, -4 * open); c.lineTo(30, 6 + 10 * open); c.closePath(); c.fill(); }
  if (pull) { c.strokeStyle = DARK; c.lineWidth = 5; c.beginPath(); c.moveTo(24, 8); c.quadraticCurveTo(36, 12, 34, 24 + 2 * Math.sin(t * 9)); c.stroke(); }
  if (m === 'bliss') { c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(8, -8, 6, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); c.beginPath(); c.arc(17, 2, 6, 0.1 * Math.PI, 0.8 * Math.PI); c.stroke(); }
  else { const e = pull || m === 'itches' ? 8 : m === 'looks' ? 7 : 5.5; c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(8, -9, e, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(8 + (pull ? 0 : 2), -9, pull ? 2.2 : 2.8, 0, 7); c.fill(); }
  c.restore();
}
/** what is written by his head, and Dot on her way round */
export function drawMarks(c: C2, v: KnotView, t: number, /** he is speaking: one thing at a time */ speaks = false) {
  const h = v.pts.at(-1)!, says = v.head === 'gk' && !speaks && v.since < 1.4 && (!v.bears || v.at.x < v.pts.at(-1)!.x) ? 'gk!' : v.head === 'bliss' && !speaks && v.since < 1.6 ? 'aah.' : ''; if (says) { const s = Math.min(1, v.since / 0.12); c.save(); c.font = `800 34px ${FONT_UI}`; c.textAlign = 'center'; c.lineWidth = 7; c.lineJoin = 'round'; c.strokeStyle = '#fffbe8'; c.fillStyle = INK; /* (beside his head, on the side where Pokey is not) */ const away = v.at.x < h.x ? 1 : -1; c.translate(h.x + away * (says === 'gk!' ? 52 : 34), h.y - (says === 'gk!' ? 34 : 44)); c.scale(s, s); c.strokeText(says, 0, 0); c.fillText(says, 0, 0); c.restore(); }
  if (v.dot) { const [d, q] = v.dot; if (!drawDotFrame(c, flyFrame(t), d.x, d.y, 0.55, q.x < d.x ? -1 : 1)) { c.fillStyle = '#2f9e6b'; c.beginPath(); c.arc(d.x, d.y, 10, 0, 7); c.fill(); } }
}
