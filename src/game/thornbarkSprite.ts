/** Thornbark free, for the story after S-1 (W8-PITCH-2, 12-29). Bound, before it, he is thornbarkArt.ts boundThornbark; the snarling warlord with the club, and his fight, are gone. */
import { createPaintedBoss } from './paintedBoss.ts';
import type { StoryScene } from './story.ts';
import { boundReady } from './thornbarkArt.ts';

const LEAF = { green: '#7ea35c', dark: '#3c5434', light: '#a9c47c' };
function leaf(ctx: CanvasRenderingContext2D, x: number, y: number, long: number, turn: number) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.fillStyle = LEAF.green; ctx.strokeStyle = LEAF.dark; ctx.lineWidth = long * 0.07; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(long * 0.45, -long * 0.42, long, 0); ctx.quadraticCurveTo(long * 0.45, long * 0.3, 0, 0); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = LEAF.light; ctx.lineWidth = long * 0.05; ctx.beginPath(); ctx.moveTo(long * 0.12, 0); ctx.lineTo(long * 0.8, -1); ctx.stroke(); ctx.restore();
}
/** the old sloth he is: he sits, his eyes shut, his club laid down (our own paint, thorns cut off his back: tools/art/thornbark/free.py) */
const free = createPaintedBoss({ param: 'thornbarkfree', defaultOn: true, url: new URL('../assets/bosses/thornbark-free.webp', import.meta.url).href, frames: { sits: { x: 0, y: 0, w: 516, h: 520, ax: 246, ay: 512 } }, k: 0.25, glow: 'rgba(255, 214, 140, 0.55)', pick: () => 'sits' });
/**
 * Thornbark, for pictures that show him and for no other story: bound or free, each has a small picture of his own. (W8-PITCH-2's fault till 12-31, found by REL-52: he stood in warmStoryCast, so every talk
 * before a guardian, every world's story and every panel in a stage fetched both, and 1-10's list of files grew by them)
 */
export function warmThornbark(ahead: ReadonlyArray<{ scene: Pick<StoryScene, 'actors'> }>) {
  for (const p of ahead) for (const a of p.scene.actors) if (a.kind === 'thornbark') { if (a.beaten) free.active(); else boundReady(); }
}
/**
 * He was not there yet when the picture came up: nobody stands for him (it was an old monster with horns, twelve seconds on a poor line, saying his words), and he comes in softly. 0 to 1; `now` in ms
 */
let missed = false, since = 0;
export function comesIn(beaten: boolean, now: number): number {
  if (!(beaten ? free.active() : boundReady())) { missed = true; since = 0; return 0; }
  if (!missed) return 1; since ||= now; const k = Math.min(1, (now - since) / 350); if (k >= 1) missed = false; return k;
}
/** HE IS HIMSELF AGAIN (the lead, 12-26 and 12-29; W8-PITCH-2), with a sprig on his head where the thorns were; a little lighter than he is painted, for the story's veil. False: his picture is not there yet */
export function freedThornbark(ctx: CanvasRenderingContext2D): boolean {
  if (!free.still(ctx, 'sits')) return false;
  ctx.save(); ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.5; free.still(ctx, 'sits', ''); ctx.restore();
  ctx.scale(0.25, 0.25); ctx.translate(-246, -512); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; for (const [x, y, long, turn] of [[338, 14, 44, -2.2], [342, 13, 50, -1.2], [345, 15, 34, -0.35], [150, 134, 34, -2.4], [156, 128, 36, -1.3], [104, 196, 30, -2.6], [108, 190, 30, -1.6]] as const) leaf(ctx, x, y, long, turn);
  ctx.restore(); return true;
}
