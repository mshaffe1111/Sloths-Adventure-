/**
 * swoopDot — DOT ON HIS HEAD ALL FLIGHT LONG (8-6; the lead, 12-25): she has said she won't speak another word till the ground, and sits there with both wings over her beak. Her own perching pictures
 * (reference/art/w8-dot/dot.py on t-art-w6). She goes with his head in every pose; head first she lies flat on the back of it, her eyes shut, her feathers blown back.
 */
import AT from '../assets/w8/dothead.json' with { type: 'json' };
import { trackAtlas } from './atlasLoader.ts';

const URL_ = new URL('../assets/w8/dothead.webp', import.meta.url).href;
let pic: HTMLImageElement | null = null, asked = false;
export function dotReady(): boolean {
  if (!asked && typeof Image !== 'undefined') { asked = true; const im = new Image(); trackAtlas(im, URL_, () => { pic = im; }, () => { asked = false; }, () => { pic = null; asked = false; }); }
  return !!pic;
}
/** what she does: she looks ahead (and blinks), eyes shut, a wide look down at something, flat on him with her feathers back */
export type DotDoes = 'sits' | 'shut' | 'side' | 'dives';
/** she sits at (x, y), the top of his head, turned `turn` with it (radians); `t`: the time, for a blink and a breath of her own */
export function drawDotOnHead(ctx: CanvasRenderingContext2D, x: number, y: number, turn: number, does: DotDoes, t: number, flip = false): void {
  if (!dotReady()) return;
  const [sx, sy, w, h] = AT.at[does === 'sits' && t % 3.7 < 0.12 ? 'shut' : does], k = AT.k, up = does === 'dives' ? 0.9 : 1 + 0.018 * Math.sin(t * 5);
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.scale(flip ? -1 : 1, up); ctx.drawImage(pic!, sx, sy, w, h, -AT.ax / k, -AT.ay / k, w / k, h / k); ctx.restore();
}
