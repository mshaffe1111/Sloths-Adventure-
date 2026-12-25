/**
 * speechArt: the game's own speech bubble, drawn in the stage beside who speaks (ENG-W6HERD): the painted parchment of Dot's cards (components/hud/painted.tsx drawBubble, the same nine parts of
 * the same sheet, the same ink and the same size on the screen), for words of a moment that wait for no tap: a count, a murmur, two words of help. Put together once for each line and kept.
 * Dot's lines of the script go through her guide as ever (PieceHost.say).
 */
import { hudArtImage } from '../components/hud/painted.tsx';
import { FONT_READ } from './fonts.ts';
import { BUBBLE_INSET, HUD_ART_SCALE, HUD_PIECES } from './hudAtlasData.ts';

type G = CanvasRenderingContext2D;
export interface SpeechView { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly zoom: number }
/** letters on the screen, css px: said aloud (a card's own size), and murmured in sleep */
export const SPEECH = { said: 16, murmur: 13, /** help that comes by itself: smaller, for it stands among those it speaks of */ help: 14, /** it keeps so far from the screen's sides, and from its top, where the hearts hang (css px) */ side: 8, top: 62, /** how sharp it is kept */ sharp: 2, keep: 24 } as const;
interface Made { pic: HTMLCanvasElement; /** css px */ w: number; h: number }
const made = new Map<string, Made>();
function make(say: string, size: number): Made | null {
  const key = `${size}/${say}`, had = made.get(key); if (had) return had;
  const img = hudArtImage(); if (!img || typeof document === 'undefined') return null;
  const pic = document.createElement('canvas'), g = pic.getContext('2d'); if (!g) return null;
  const font = `600 ${size}px ${FONT_READ}`, small = size < SPEECH.said; g.font = font; const w = Math.max(small ? 34 : 46, Math.ceil(g.measureText(say).width) + (small ? 20 : 30)), h = small ? 27 : 40, S = SPEECH.sharp;
  pic.width = w * S; pic.height = h * S; g.scale(S, S); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  const p = HUD_PIECES.bubble, s = BUBBLE_INSET, d = Math.min((s / HUD_ART_SCALE) * (small ? 0.72 : 1), w / 2, h / 2), sx = [0, s, p.w - s, p.w], sy = [0, s, p.h - s, p.h], dx = [0, d, w - d, w], dy = [0, d, h - d, h];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) g.drawImage(img, p.x + sx[c], p.y + sy[r], sx[c + 1] - sx[c], sy[r + 1] - sy[r], dx[c], dy[r], dx[c + 1] - dx[c], dy[r + 1] - dy[r]);
  g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2b1a0c'; g.fillText(say, w / 2, h / 2 + size * 0.06);
  if (made.size >= SPEECH.keep) made.delete(made.keys().next().value!); const m = { pic, w, h }; made.set(key, m); return m;
}
type How = { murmur?: boolean; help?: boolean; /** how far it has opened, 0..1 */ open?: number };
const sizeOf = (o: How) => (o.murmur ? SPEECH.murmur : o.help ? SPEECH.help : SPEECH.said);
/** how big it will be in the world, its tail in; null while its sheet is not in */
export function speechBox(say: string, v: SpeechView, o: How = {}): { w: number; h: number } | null { const m = make(say, sizeOf(o)); return m && { w: m.w / v.zoom, h: (m.h + 9) / v.zoom }; }
/** `say` over (x, y), who speaks just under it, all of it on the screen; the same size on every screen. False while its sheet is not in: the caller has its own */
export function drawSpeech(c: G, say: string, x: number, y: number, v: SpeechView, o: How = {}): boolean {
  const m = make(say, sizeOf(o)); if (!m) return false;
  const k = 1 / v.zoom, w = m.w * k, h = m.h * k, side = SPEECH.side * k, tail = 9 * k, left = Math.max(v.x + side, Math.min(v.x + v.w - side - w, x - w / 2)), top = Math.max(v.y + SPEECH.top * k, y - h - tail), open = o.open ?? 1;
  c.save(); if (open < 1) { c.translate(x, y); c.scale(open, open); c.translate(-x, -y); }
  // (its tail, behind it: down to who speaks, if there is room for one)
  const tx = Math.max(left + 14 * k, Math.min(left + w - 14 * k, x)); if (y - top - h > tail * 0.6) { c.beginPath(); c.moveTo(tx - 7 * k, top + h - 4 * k); c.lineTo(tx + 7 * k, top + h - 4 * k); c.lineTo(tx + Math.max(-6 * k, Math.min(6 * k, x - tx)), top + h + tail * 0.8); c.closePath(); c.fillStyle = '#efdaa9'; c.fill(); c.strokeStyle = '#6b4421'; c.lineWidth = 2.2 * k; c.lineJoin = 'round'; c.stroke(); }
  c.drawImage(m.pic, left, top, w, h); c.restore(); return true;
}
