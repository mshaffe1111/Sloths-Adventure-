/**
 * headRoundArt: what stands round 7-4's rolling heads, painted (ART-W6's picture and places, reference/art/w7-heads/WIRING.md on t-art-w6; ENG-W7HEAD wired it): the beds, the great face between them, the
 * stone that opens, lamps, bars, loose stones, the closed ends. One picture, src/assets/w7/headround.webp, two of its px to one of the game's. Till it is in, headArt.ts's gray ones.
 */
import { trackAtlas } from './atlasLoader.ts';
import * as gray from './headArt.ts';
import { HEAD } from './headRoll.ts';
import PARTS from '../assets/w7/headround.json' with { type: 'json' };
type G = CanvasRenderingContext2D;
export const HEAD_ROUND_URL = new URL('../assets/w7/headround.webp', import.meta.url).href;
/** each part: its place in the picture (x, y, w, h), and its box in the game's px round the point WIRING.md names */
export const HEAD_ROUND_PARTS = PARTS as unknown as Record<string, [number, number, number, number, number, number, number, number]>;
let sheet: HTMLImageElement | null = null, ready = false;
export const headRoundReady = () => ready;
export function loadHeadRound(): void {
  if (sheet || typeof Image === 'undefined') return;
  sheet = new Image(); const gone = () => { sheet = null; ready = false; };
  trackAtlas(sheet, HEAD_ROUND_URL, () => { ready = true; }, gone, gone);
}
/** a part at (x, y); only from `a` to `b` of its height (0..1) */
function put(g: G, name: string, x: number, y: number, a = 0, b = 1) {
  const [sx, sy, sw, sh, bx, by, bw, bh] = HEAD_ROUND_PARTS[name]; if (b > a) g.drawImage(sheet!, sx, sy + sh * a, sw, sh * (b - a), x + bx, y + by + bh * a, bw, bh * (b - a));
}
function at(g: G, name: string, x: number, y: number, sx: number, sy: number, alpha = 1) { g.save(); g.translate(x, y); g.scale(sx, sy); g.globalAlpha *= alpha; put(g, name, 0, 0); g.restore(); }

/** which of an eye's four pictures: shut, a third, two thirds, open */
export const eyeStep = (k: number): 0 | 1 | 2 | 3 => (k < 0.08 ? 0 : k < 0.45 ? 1 : k < 0.82 ? 2 : 3);
/** THE GREAT FACE (x: its middle, y: the floor); `eyes`: the round one's and the three-cornered one's, and `turned`: their beds the other way round, the round one's on the right; `look` -1..1, where he is */
export function drawWallFace(g: G, x: number, y: number, eyes: readonly [number, number], turned: boolean, yawn: number, mouth: number, look: number, t: number): void {
  if (!ready) { gray.drawWallFace(g, x, y, turned ? [eyes[1], eyes[0]] : eyes, yawn, mouth, t); return; }
  g.save(); g.translate(x, y); if (turned) g.scale(-1, 1); put(g, 'wallFace', 0, 0);
  for (const i of [0, 1] as const) {
    const ex = i ? 88 : -88, ey = -208, k = eyes[i], n = eyeStep(k); put(g, `wallEye${n}`, ex, ey); if (n > 1) put(g, 'wallPupil', ex + 8 * look * (turned ? -1 : 1), ey + 6);
    const by = -261 - 10 * Math.min(1, k); if (i) put(g, 'wallBrow', ex, by); else at(g, 'wallBrow', ex, by, -1, 1);
  }
  if (mouth > 0.1) at(g, 'wallMouth2', 0, -88, 0.86 + 0.14 * mouth, 0.35 + 0.65 * mouth); else if (yawn > 0.12) at(g, 'wallMouth1', 0, -88, 1.15 - 0.15 * yawn, 0.3 + 0.7 * yawn); else put(g, 'wallMouth0', 0, -88);
  g.restore();
}
/** the stone that closes a landing's middle; `gone` 0..1: its two halves draw back into the floor */
export function drawTrap(g: G, x: number, y: number, turned: boolean, wide: number, thick: number, gone: number): void {
  if (!ready) { gray.drawTrap(g, x, y, wide, thick, gone); return; } if (gone >= 1) return;
  g.save(); g.translate(x, y); if (turned) g.scale(-1, 1); if (gone > 0) { g.beginPath(); g.rect(-wide / 2, -6, wide, thick + 12); g.clip(); g.fillStyle = '#100f0f'; g.fillRect(-wide / 2, 0, wide, thick); }
  put(g, 'trap0', (-wide / 2) * gone, 0); put(g, 'trap1', (wide / 2) * gone, 0); g.restore();
}
/** a bed: its back, its glow (0..1, it is wanted), and the front, which goes over whoever lies in it */
export function drawBed(g: G, x: number, y: number, n: 0 | 1, glow: number, part: 'whole' | 'back' | 'front' = 'whole'): void {
  if (!ready) { gray.drawBed(g, x, y, n, glow, part === 'front'); return; }
  if (part !== 'front') { put(g, `bedBack${n}`, x, y); if (glow > 0.02) { g.globalAlpha = glow; put(g, `bedGlow${n}`, x, y); g.globalAlpha = 1; } }
  if (part !== 'back') put(g, `bedFront${n}`, x, y);
}
/** lamps along a floor's open way, each a little brighter than the last: `off` floors from here (the one under him and the next burn bright) */
/** `far`: the view stands so far back that a lamp is a few px high (the last look over the whole house): without the halo round it, and without its glimmer on a floor long behind him */
export function drawLamps(g: G, x: number, y: number, way: 1 | -1, off: number, t: number, far = false): void {
  if (!ready) { gray.drawLamps(g, x, y, way, off, t); return; }
  for (let i = 0; i < 4; i++) {
    const lx = x + way * (30 + i * 76), ly = y - 2 * HEAD.r - 66, a = Math.min(1, (off < 0 ? 0.2 : off < 2 ? 0.55 + 0.15 * i : 0.35 + 0.1 * i) * (1 + 0.05 * Math.sin(t * 5 + i)));
    if (!far) at(g, 'lampGlow', lx, ly, 0.75 + 0.1 * i, 0.75 + 0.1 * i, a * 0.75); put(g, 'lampDark', lx, ly); if (far && off < 0) continue; g.globalAlpha = a; put(g, 'lampLit', lx, ly); g.globalAlpha = 1;
  }
}
/** a run of one part downward from `top`, `up` px long, each `step` long, the last one cut */
function run(g: G, name: string, x: number, top: number, up: number, step: number) { for (let d = 0; d < up - 0.5; d += step) put(g, name, x, top + d, 0, Math.min(1, (up - d) / step)); }
/** the closed end: a post from floor to floor (`far`, a few px high: one piece drawn long) */
export function drawPost(g: G, x: number, y: number, up: number, far = false): void { if (ready && far) at(g, 'post', x, y - up, 1, up / 120); else if (ready) run(g, 'post', x, y - up, up, 120); else gray.drawPost(g, x, y, up); }
/** the stopper in the first floor's open end: loose stones, one on another */
export function drawPlug(g: G, x: number, y: number, w: number, h: number): void { if (!ready) { gray.drawPlug(g, x, y, w, h); return; } for (let k = 0; k * 60 < h; k++) put(g, `plug${k % 4}`, x + (k % 2 ? 2 : -2), y + k * 60); }
/** one of those stones alone, about its middle */
export function drawPlugStone(g: G, k: number): void { if (ready) put(g, `plug${k % 4}`, -15, -30); else { g.fillStyle = '#70707a'; g.fillRect(-14, -28, 28, 56); } }
/** a bar: it hangs from the floor over it, just higher than the head goes */
export function drawBar(g: G, x: number, y: number, from: number): void {
  if (!ready) { gray.drawBar(g, x, y, from); return; }
  const [, , , , , by, , bh] = HEAD_ROUND_PARTS.barRod; let foot = y; while (foot > from + 0.5) { const d = Math.min(-by, foot - from); put(g, 'barRod', x, foot, (-by - d) / bh, foot === y ? 1 : -by / bh); foot -= d; } put(g, 'barBlock', x, y);
  // (a small block up there holds it: where no floor is over it, it hangs from the wall)
  at(g, 'barBlock', x, from + 1, 0.6, 0.6);
}
