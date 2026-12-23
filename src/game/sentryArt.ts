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
