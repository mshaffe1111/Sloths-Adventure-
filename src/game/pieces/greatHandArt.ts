/**
 * THE GREAT HAND, BURIED (7-6's last floor; 7-7 lays the same one; the same giant's as 7-10's, copyHandPiece.ts; ENG-W7DIG): it lies palm up, flat, and it only ever rises, seen from its side
 * like a hand under a tray: its fingers long to the left, its arm going down into the dark. One finger of it stands up out of the floor by itself, on its own long joints, its print to him: so that anybody sees before he jumps that this is no stone. It has no face; that it has heard him is seen in its print and its creases: they glow, line by line, as
 * the breath runs. The tops are flat where he stands. NAMED STAND-INS, code-drawn, gray.
 */
import { paintedFinger, paintedPalm, paintedTips } from '../golemHandArt.ts';

export const HAND = { skin: '#8b93a0', pale: '#a8b0bc', under: '#737c89', deep: '#5c6470', ink: '#3a3f49', light: '#ffd98a' } as const;

/** the lines of a finger's print, round (x, y), the widest `r` wide; `light` (0..1) of them glow, from the middle out */
function print(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, light: number) {
  const n = 4;
  ctx.lineWidth = Math.max(1.6, r * 0.1);
  for (let k = 0; k < n; k++) {
    const q = r * (0.22 + (0.78 * k) / (n - 1)), lit = Math.max(0, Math.min(1, light * n - k));
    ctx.strokeStyle = HAND.ink; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.ellipse(x, y + q * 0.25, q, q * 0.86, 0, Math.PI * 0.86, Math.PI * 2.14); ctx.stroke();
    if (lit > 0) { ctx.strokeStyle = HAND.light; ctx.globalAlpha = lit; ctx.stroke(); }
  }
  ctx.globalAlpha = 1;
}
const shape = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number | number[], fill: string) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = HAND.ink; ctx.lineWidth = 3; ctx.stroke(); };

/** the finger that stands up by itself: its tip's top left at (x, y), `w` wide, its joints going down to `foot` (px). `light`: how far it has heard him (0: one that gives under him never lights, a
 *  lit print said 'stay': READ-2, 12-23). `gives` (0..1): how near it is to bending away: from his first touch it trembles, harder and harder, and its joint opens, and grit runs out of that; `t`: since then (s) */
export function drawGreatFinger(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, foot: number, light: number, t: number, gives: number) {
  if (paintedFinger(ctx, x, y, w, foot, light, t, gives)) { grit(ctx, x, y + 118, w, t, gives, ['#c9c3ae', '#5d5848']); return; }
  const dx = gives > 0 ? Math.sin(t * 60) * (1.2 + 2.4 * gives) : 0, tip = Math.min(118, foot - y);
  ctx.save();
  ctx.translate(dx, 0);
  // (the joints under the tip, each a little narrower and darker, down into the hole)
  for (let k = Math.ceil((foot - y - tip) / 110); k >= 1; k--) { const top = y + tip - 22 + (k - 1) * 110, h = Math.min(134, foot - top), in_ = Math.min(k, 3) * 4; if (h > 8) shape(ctx, x + 4 + in_, top, w - 8 - in_ * 2, h, 16, k === 1 ? HAND.under : HAND.deep); }
  shape(ctx, x + 1.5, y + 1.5, w - 3, tip, [24, 24, 30, 30], HAND.skin);
  // (where he stands: flat, and paler)
  ctx.fillStyle = HAND.pale; ctx.beginPath(); ctx.roundRect(x + 14, y + 3, w - 28, 7, 3.5); ctx.fill();
  print(ctx, x + w / 2, y + 58, w * 0.31, light);
  ctx.strokeStyle = HAND.ink; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.lineWidth = 3 + 7 * gives;
  ctx.beginPath(); ctx.moveTo(x + 16, y + tip - 9); ctx.quadraticCurveTo(x + w / 2, y + tip - 2, x + w - 16, y + tip - 9); ctx.stroke();
  ctx.restore();
  grit(ctx, x, y + tip, w, t, gives);
}
/** grit out of the joint at y, w wide from x, since he trod on the finger (`t`, s) */
function grit(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, t: number, gives: number, [pale, dark]: readonly [string, string] = [HAND.pale, HAND.deep]) {
  if (gives > 0) for (let k = 0; k < 14; k++) {
    // (a grain a thirtieth of a second, from one place along the joint after another)
    const at = t - k * 0.034; if (at < 0) break;
    const u = at % 0.48, gx = x + 12 + ((k * 37) % 100) / 100 * (w - 24), s = 3 + (k % 3) * 1.6;
    ctx.fillStyle = k % 2 ? pale : dark; ctx.fillRect(gx + (k % 2 ? 1 : -1) * u * 26 - s / 2, y - 8 + 900 * u * u, s, s);
  }
}

const mix = (a: string, b: string, u: number) => `rgb(${[1, 3, 5].map((k) => Math.round(parseInt(a.slice(k, k + 2), 16) * (1 - u) + parseInt(b.slice(k, k + 2), 16) * u)).join(', ')})`;
/** its four fingers standing up out of the hole ahead of the palm, their prints to him, the highest tip at y: over the palm that is at (x, `palm`), `w` wide. `u`: how near they are (0 far down in the dark, 1 at his feet); `t`: a clock (s): they feel about a little */
export function drawGreatTips(ctx: CanvasRenderingContext2D, x: number, w: number, y: number, palm: number, u: number, t: number) {
  if (paintedTips(ctx, x, w, y, palm, u, t)) return;
  const dark = '#454852', skin = mix(dark, HAND.skin, 0.3 + 0.7 * u);
  ([[0.13, 46, 26], [0.37, 52, 0], [0.61, 50, 12], [0.84, 42, 44]] as const).forEach(([at, wide, low], k) => {
    const cx = x + w * at + Math.sin(t * 2.1 + k * 1.7) * 2.5, top = y + low + Math.sin(t * 2.7 + k) * 3, tip = 86;
    if (palm <= top + 12) return;
    ctx.save(); ctx.beginPath(); ctx.rect(x - 20, y - 20, w + 40, Math.max(0, palm + 14 - y + 20)); ctx.clip();
    for (let j = Math.min(9, Math.ceil((palm - top - tip) / 84)); j >= 1; j--) shape(ctx, cx - wide / 2 + 3 + Math.min(j, 3) * 1.5, top + tip - 18 + (j - 1) * 84, wide - 6 - Math.min(j, 3) * 3, 102, 12, mix(HAND.under, dark, Math.min(0.92, 0.3 * j + 0.45 * (1 - u))));
    shape(ctx, cx - wide / 2, top, wide, tip, [wide / 2, wide / 2, 16, 16], skin);
    print(ctx, cx, top + 34, wide * 0.3, 0);
    ctx.restore();
  });
}

/** a finger lying flat, from its tip at `tip` to the palm at `root`, its top at y, `h` thick; its joints glow as it hears */
function lying(ctx: CanvasRenderingContext2D, tip: number, root: number, y: number, h: number, fill: string, light: number) {
  const long = root - tip;
  shape(ctx, tip, y, long + 20, h, [h * 0.5, 6, 6, h * 0.5], fill);
  ctx.lineWidth = 2.4;
  [0.36, 0.7].forEach((u, k) => {
    const x = tip + long * u, lit = Math.max(0, Math.min(1, light * 2 - k));
    ctx.beginPath(); ctx.moveTo(x, y + 4); ctx.quadraticCurveTo(x + 5, y + h * 0.45, x + 1, y + h * 0.8);
    ctx.strokeStyle = HAND.ink; ctx.globalAlpha = 0.8; ctx.stroke();
    if (lit > 0) { ctx.strokeStyle = HAND.light; ctx.globalAlpha = lit; ctx.stroke(); }
    ctx.globalAlpha = 1;
  });
}
/** the palm, seen from its side, as one holds a tray: the arm straight up out of the dark (down to `foot`), the hand bent back flat over it, four fingers long to the left, one under the
 *  other as they lie behind each other, the thumb before them. Its top's left at (x, y), `w` wide, flat all along where he stands. `light`: how far its creases glow. `fold`: its fingers on their way down from standing (0), nearly flat (1), flat (unset) */
export function drawGreatPalm(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, foot: number, light: number, fold?: 0 | 1) {
  if (paintedPalm(ctx, x, y, w, foot, light, fold)) return;
  const right = x + w, root = x + w * 0.56, a = x + w * 0.62, b = right - 8;
  // the arm and the wrist
  if (foot > y + 60) {
    ctx.beginPath(); ctx.moveTo(a + 4, foot); ctx.lineTo(a + 10, y + 170); ctx.quadraticCurveTo(a + 12, y + 110, root + 6, y + 62); ctx.lineTo(b, y + 50); ctx.quadraticCurveTo(b - 14, y + 120, b - 6, y + 170); ctx.lineTo(b, foot);
    ctx.fillStyle = HAND.deep; ctx.fill(); ctx.strokeStyle = HAND.ink; ctx.lineWidth = 3; ctx.stroke();
    ctx.lineWidth = 2.4; for (const k of [0, 12]) { ctx.beginPath(); ctx.moveTo(a + 16, y + 126 + k); ctx.quadraticCurveTo((a + b) / 2, y + 134 + k, b - 14, y + 124 + k); ctx.stroke(); }
  }
  // the fingers, the furthest first: the little one short, the long one to the very end
  lying(ctx, x + w * 0.2, root, y + 40, 24, HAND.deep, light);
  lying(ctx, x + w * 0.09, root, y + 28, 26, HAND.under, light);
  lying(ctx, x + w * 0.04, root, y + 15, 27, HAND.under, light);
  lying(ctx, x + 1.5, root, y + 2, 28, HAND.skin, light);
  // the palm, thick at its heel
  ctx.beginPath(); ctx.moveTo(root - 4, y + 2); ctx.lineTo(right - 12, y + 2); ctx.quadraticCurveTo(right - 1, y + 4, right - 1.5, y + 26); ctx.quadraticCurveTo(right - 2, y + 70, right - 34, y + 76); ctx.lineTo(root + 24, y + 74); ctx.quadraticCurveTo(root - 2, y + 66, root - 4, y + 2);
  ctx.fillStyle = HAND.skin; ctx.fill(); ctx.strokeStyle = HAND.ink; ctx.lineWidth = 3; ctx.stroke();
  // the thumb, before it, hanging a little: never up in his way
  ctx.save(); ctx.translate(right - 34, y + 48); ctx.rotate(-0.22);
  shape(ctx, -w * 0.36, -13, w * 0.38, 28, [14, 10, 10, 14], HAND.pale);
  ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-w * 0.17, -9); ctx.quadraticCurveTo(-w * 0.17 + 5, 0, -w * 0.17, 10); ctx.stroke();
  ctx.restore();
  // where he stands: flat, all of it
  ctx.beginPath(); ctx.roundRect(x, y, w, 8, 4); ctx.fillStyle = HAND.pale; ctx.fill(); ctx.strokeStyle = HAND.ink; ctx.lineWidth = 2; ctx.stroke();
}
