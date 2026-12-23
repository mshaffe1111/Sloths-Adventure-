/** sentryArt — a stone sentry, gray and code-drawn, as DIRECT-63's picture has him (w7-5-upright.png): body, head, a tall hat; and the light in stripes. Flat fills only. */
import type { SentryNow } from './sentryWalk.ts';
import { SENTRY } from './sentryWalk.ts';

type G = CanvasRenderingContext2D;
const BODY = '#46515d', LIGHT = '#5d6a77', HEAD = '#808b96', DARK = '#2c333b', SUN = '#f3e7b4';
/** he is this tall with his hat on (px), and his hat this much of it */
export const TALL = { all: 128, crown: 30, brim: 7, head: 22 } as const;

const block = (g: G, x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
/** the hat, the foot of its brim at (0, 0); `press` how far a foot has pushed it down (0..1); `chip`: the first one's */
function hat(g: G, press: number, chip: boolean) {
  const h = TALL.crown * (1 - 0.6 * press), w = 32 + 8 * press;
  g.fillStyle = DARK; block(g, -27, -TALL.brim, 54, TALL.brim, 3);
  g.fillStyle = BODY; block(g, -w / 2, -TALL.brim - h, w, h + 2, 3);
  g.fillStyle = LIGHT; g.fillRect(-w / 2, -TALL.brim - 8 * (1 - 0.6 * press), w, 4);
  // (a chip out of its top corner: he is known by it)
  if (chip) { g.fillStyle = '#d9d9de'; g.beginPath(); g.moveTo(-w / 2 - 1, -TALL.brim - h - 1); g.lineTo(-w / 2 + 13, -TALL.brim - h - 1); g.lineTo(-w / 2 + 6, -TALL.brim - h + 6); g.lineTo(-w / 2 - 1, -TALL.brim - h + 11); g.fill(); }
}

/** him, his feet at (x, y); what is under the floor is not drawn (`floor`: its top); `lift` how far his hat is up (0..1); `arms`: he has somebody by the elbows */
export function drawSentry(g: G, s: SentryNow, floor: number, chip: boolean, t: number, press = 0, lift = 0, arms = false) {
  const going = s.phase === 'walks' || s.phase === 'climbs', step = Math.sin((s.gone / 27.5) * Math.PI), rock = going ? step * 0.05 : 0, down = s.sunk * (TALL.all - TALL.crown - TALL.brim), thinks = s.phase === 'thinks';
  g.save();
  if (s.sunk > 0) { g.beginPath(); g.rect(s.x - 70, floor - 260, 140, 260); g.clip(); }
  g.translate(s.x, s.y + down); g.rotate(rock);
  if (s.sunk < 0.98) {
    // feet, body, a stone's courses over it
    g.fillStyle = DARK; for (const d of [-1, 1]) block(g, d * 11 - 8, -8 - (going ? Math.max(0, d * step) * 5 : 0), 16, 8, 2);
    g.fillStyle = BODY; block(g, -20, -72, 40, 67, 8);
    g.fillStyle = LIGHT; g.fillRect(-16, -50, 32, 3); g.fillRect(-16, -28, 32, 3);
    // the head turns before the rest of him does
    const f = s.head, nod = thinks ? 2 * Math.sin(t * 5) : 0;
    g.fillStyle = HEAD; block(g, -14 + f * 2, -72 - TALL.head + nod, 28, TALL.head + 2, 6);
    g.fillStyle = DARK; for (const e of [2, 11]) { g.beginPath(); g.arc(f * e + (f < 0 ? -1 : 1), -72 - TALL.head + 11 + nod, 2.6, 0, 7); g.fill(); }
    // the arms: down; one up with the hat; or out, with somebody in them
    g.strokeStyle = LIGHT; g.lineWidth = 8; g.lineCap = 'round'; g.lineJoin = 'round';
    const up = 34 * lift;
    g.beginPath();
    if (arms) { g.moveTo(f * 12, -60); g.lineTo(f * 40, -62); g.moveTo(f * 8, -46); g.lineTo(f * 40, -50); }
    else { if (lift > 0) { g.moveTo(f * 16, -62); g.lineTo(f * 34, -76 - up * 0.5); g.lineTo(f * 26, -72 - TALL.head - 2 - up); } g.moveTo(-f * 16, -62); g.lineTo(-f * 21, -36 + (going ? 4 * step : 0)); if (lift <= 0) { g.moveTo(f * 16, -62); g.lineTo(f * 21, -36 - (going ? 4 * step : 0)); } }
    g.stroke();
    g.translate(f * 2, -72 - TALL.head + 3 + nod - up); g.rotate(lift * f * 0.12);
  } else g.translate(0, -72 - TALL.head + 3);
  hat(g, press, chip);
  g.restore();
}

/** his eyes, down in the hole, following Pokey as he goes over; now and then a blink */
export function drawEyes(g: G, x: number, y: number, at: number, t: number) {
  const f = Math.max(-1, Math.min(1, (at - x) / 60)), shut = t % 2.6 < 0.12;
  g.fillStyle = '#c9d6df';
  for (const d of [-7, 7]) if (shut) g.fillRect(x + d + f * 4 - 4, y - 1, 8, 2); else { g.beginPath(); g.arc(x + d + f * 4, y, 4.2, 0, 7); g.fill(); }
  if (!shut) { g.fillStyle = '#26262b'; for (const d of [-7, 7]) { g.beginPath(); g.arc(x + d + f * 5.6, y - 1, 1.9, 0, 7); g.fill(); } }
}

/** NOON IN STRIPES: one a second of his walk. On the wall behind them all, and bright where each lies on the floor */
export function drawStripes(g: G, x0: number, x1: number, top: number, floor: number, a: number, b: number) {
  for (let x = x0 + SENTRY.stripe / 2; x < x1 - 8; x += SENTRY.stripe) {
    if (x < a - 60 || x > b + 60) continue;
    const w = 34, lean = 16, l = Math.max(x0, x - w / 2), r = Math.min(x1, x + w / 2);
    g.fillStyle = SUN; g.globalAlpha = 0.75;
    g.beginPath(); g.moveTo(l + lean, top); g.lineTo(r + lean, top); g.lineTo(r, floor); g.lineTo(l, floor); g.closePath(); g.fill();
    g.globalAlpha = 1; g.fillRect(l, floor, r - l, 8);
  }
}

/** a ladder from its foot up past the floor's edge */
export function drawLadderAt(g: G, x: number, top: number, foot: number) {
  g.fillStyle = '#5b5b52'; g.fillRect(x - 16, top - 22, 5, foot - top + 22); g.fillRect(x + 11, top - 22, 5, foot - top + 22);
  for (let q = foot - 14; q > top - 20; q -= 18) g.fillRect(x - 16, q, 32, 4);
}
/** one piece of the picture, its middle at (x, y) */
export function drawPiece(g: G, x: number, y: number, turn: number, k: number) {
  g.save(); g.translate(x, y); g.rotate(turn); g.scale(k, k);
  g.fillStyle = '#7d4a12'; g.fillRect(-11, -9, 22, 18); g.fillStyle = '#e08a24'; g.fillRect(-9, -7, 18, 14); g.fillStyle = '#f6c069'; g.fillRect(-9, -7, 18, 4);
  g.restore();
}
/** THE FRAME ON THE WALL, its middle at (x, y): `shows` of its four pieces, always in the same order: a tall body; a head, and an arm going up; somebody small below that arm;
 *  the hand that holds a hat, and a ladder. `whole` (s): it has just been filled */
export const FRAME = { w: 150, h: 108 } as const;
export function drawFrame(g: G, x: number, y: number, shows: number, whole: number) {
  const { w, h } = FRAME, l = x - w / 2, t = y - h / 2, m = 6, cw = w / 2 - m, ch = h / 2 - m;
  if (whole >= 0 && whole < 2.4) { g.globalAlpha = 0.6 * Math.max(0, 1 - whole / 2.4); g.fillStyle = SUN; g.fillRect(l - 16, t - 16, w + 32, h + 32); g.globalAlpha = 1; }
  g.fillStyle = '#8f867a'; g.fillRect(l - 5, t - 5, w + 10, h + 10);
  const at = [[0, 1], [0, 0], [1, 1], [1, 0]] as const;
  at.forEach(([cx, cy], i) => {
    const px = l + m / 2 + cx * (cw + m), py = t + m / 2 + cy * (ch + m), on = i < shows;
    g.fillStyle = on ? '#efe8d6' : '#c4bcae'; g.fillRect(px, py, cw, ch);
    if (!on) return;
    g.save(); g.beginPath(); g.rect(px, py, cw, ch); g.clip(); g.fillStyle = BODY; g.strokeStyle = BODY; g.lineWidth = 9; g.lineCap = 'butt';
    if (i === 0) { g.fillRect(px + 22, py, 22, ch); g.beginPath(); g.moveTo(px + 40, py + 8); g.lineTo(px + cw + 4, py - 12); g.stroke(); }
    if (i === 1) { g.fillRect(px + 22, py + ch - 11, 22, 11); g.fillStyle = HEAD; g.fillRect(px + 24, py + ch - 29, 18, 17); g.beginPath(); g.moveTo(px + 40, py + ch - 2); g.lineTo(px + cw + 4, py + ch - 22); g.stroke(); }
    if (i === 2) { g.fillStyle = '#9b6236'; g.beginPath(); g.ellipse(px + 30, py + ch - 14, 12, 17, 0, 0, 7); g.fill(); g.fillStyle = '#b67b48'; g.beginPath(); g.arc(px + 30, py + ch - 31, 9.5, 0, 7); g.fill(); }
    if (i === 3) { g.beginPath(); g.moveTo(px - 4, py + ch - 14); g.lineTo(px + 18, py + ch - 26); g.stroke(); g.fillRect(px + 8, py + ch - 34, 28, 5); g.fillRect(px + 13, py + ch - 46, 18, 13); g.fillStyle = '#5b5b52'; g.fillRect(px + 46, py, 3.5, ch - 6); g.fillRect(px + 60, py, 3.5, ch - 6); for (let q = 4; q < ch - 8; q += 7) g.fillRect(px + 46, py + q, 17, 2.4); }
    g.restore();
  });
}
/** one who comes and is not in the picture: his hat at its edge, a point on it the way he is */
export function drawHatMark(g: G, x: number, y: number, dx: number, dy: number, chip: boolean, k: number) {
  g.save(); g.translate(x, y); g.scale(k, k);
  g.globalAlpha = 0.92; g.fillStyle = '#fffbe8'; g.beginPath(); g.arc(0, -8, 26, 0, 7); g.fill();
  g.beginPath(); if (dx) { g.moveTo(dx * 36, -8); g.lineTo(dx * 22, -20); g.lineTo(dx * 22, 4); } else { g.moveTo(0, -8 + dy * 36); g.lineTo(-12, -8 + dy * 22); g.lineTo(12, -8 + dy * 22); } g.fill();
  g.globalAlpha = 1; g.scale(0.7, 0.7); g.translate(0, 8); hat(g, 0, chip);
  g.restore();
}
