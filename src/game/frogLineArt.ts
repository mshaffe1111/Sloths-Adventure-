/**
 * frogLineArt — the cave frogs of a frog line, drawn (frogLine.ts; W3-KIT K7). The catalog's frog-atlas poses (idle / prep / hop / hopl
 * / high / land: frogAtlasData.ts), small (a quarter of Pokey's height) and PALE: the sheet is washed pale ONCE when it loads, into a
 * canvas of its own (never per frame; no filter), so a cave frog is the same painted frog gone white in the dark. Until the sheet
 * has loaded (and where there is no canvas): a small pale frog drawn in code, the same size.
 *
 * Cheap by rule (PERFORMANCE-RULES §8): every frog's shadow in ONE fill, one picture a frog, one stroke for the plops.
 */
import { FROG_FRAMES } from './frogAtlasData.ts';
import { trackAtlas } from './atlasLoader.ts';
import { FROG, type FrogPhase } from './frogLine.ts';

/** Pokey's drawn standing height (px; the art inventory's pokey_units, heroSprite.ts) */
const POKEY = 89.1;
/** world px per atlas pixel: the sitting frog (frog-atlas#idle, 85 px tall) drawn FROG.tall of Pokey */
export const FROG_K = (FROG.tall * POKEY) / FROG_FRAMES.idle.h;
/** the wash that turns the painted frog pale (over its own pixels only) */
const PALE = 'rgba(226, 238, 228, 0.64)';

let atlas: HTMLImageElement | null = null;
let pale: HTMLCanvasElement | null = null;
function load() {
  if (atlas || typeof Image === 'undefined' || typeof document === 'undefined') return;
  const img = new Image();
  atlas = img;
  trackAtlas(img, new URL('../assets/enemies/frog-atlas.webp', import.meta.url).href, () => {
    const c = document.createElement('canvas');
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const g = c.getContext('2d');
    if (!g) return;
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = PALE;
    g.fillRect(0, 0, c.width, c.height);
    pale = c;
  }, () => { atlas = null; }, () => { atlas = null; pale = null; });
}
/** start loading the frogs' sheet now (a stage that lays a line asks at its start) */
export function warmFrogLine(): void {
  load();
}

/** one frog to draw: its feet (world px), how far off the floor, its phase and the share of it done, the way it faces */
export interface FrogShow { x: number; y: number; lift: number; phase: FrogPhase; u: number; facing: 1 | -1 }

const TAU = Math.PI * 2;

/** the pose a frog shows */
function frameOf(f: FrogShow): string {
  if (f.phase === 'prep') return 'prep';
  if (f.phase === 'land') return 'land';
  if (f.phase === 'air' || f.phase === 'flee') return f.lift <= 0 ? 'idle' : f.u < 0.58 ? 'hop' : 'hopl';
  if (f.phase === 'bounce') return f.u < 0.5 ? 'high' : 'hopl';
  return 'idle';
}

/** draw a line's frogs (world px). `n` of `frogs` are used (the piece keeps the list: nothing is made per frame) */
export function drawFrogs(ctx: CanvasRenderingContext2D, frogs: readonly FrogShow[], n: number): void {
  load();
  ctx.save();
  // their shadows on the floor, one path (smaller under a frog in the air)
  ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
  ctx.beginPath();
  let any = false;
  for (let i = 0; i < n; i++) {
    const f = frogs[i];
    if (f.phase === 'plop' || f.phase === 'gone') continue;
    const s = Math.max(0.45, 1 - f.lift / 90);
    ctx.moveTo(f.x + 11 * s, f.y);
    ctx.ellipse(f.x, f.y, 11 * s, 2.6 * s, 0, 0, TAU);
    any = true;
  }
  if (any) ctx.fill();
  // the plops: a ring opening on the pool where a frog went in
  ctx.strokeStyle = 'rgba(190, 236, 224, 0.7)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  any = false;
  for (let i = 0; i < n; i++) {
    const f = frogs[i];
    if (f.phase !== 'plop') continue;
    ctx.moveTo(f.x + 5 + 13 * f.u, f.y);
    ctx.ellipse(f.x, f.y, 5 + 13 * f.u, 1.6 + 3.4 * f.u, 0, 0, TAU);
    any = true;
  }
  if (any) { ctx.globalAlpha = 0.85; ctx.stroke(); ctx.globalAlpha = 1; }
  for (let i = 0; i < n; i++) {
    const f = frogs[i];
    if (f.phase === 'plop' || f.phase === 'gone') continue;
    const fr = FROG_FRAMES[frameOf(f)];
    if (pale && fr) {
      ctx.save();
      ctx.translate(f.x, f.y - f.lift);
      ctx.scale(f.facing, 1);
      ctx.drawImage(pale, fr.x, fr.y, fr.w, fr.h, -fr.ax * FROG_K, -fr.ay * FROG_K, fr.w * FROG_K, fr.h * FROG_K);
      ctx.restore();
      continue;
    }
    // (no sheet yet: a small pale frog in code, the same size: a body, a head, two eyes)
    const y = f.y - f.lift, h = FROG.tall * POKEY, squat = f.phase === 'prep' || f.phase === 'land' ? 0.78 : 1;
    ctx.fillStyle = 'rgb(206, 224, 214)';
    ctx.beginPath();
    ctx.ellipse(f.x, y - h * 0.34 * squat, h * 0.62, h * 0.36 * squat, 0, 0, TAU);
    ctx.ellipse(f.x + f.facing * h * 0.4, y - h * 0.62 * squat, h * 0.3, h * 0.24, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgb(28, 40, 36)';
    ctx.beginPath();
    ctx.ellipse(f.x + f.facing * h * 0.5, y - h * 0.74 * squat, 1.5, 1.5, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}
