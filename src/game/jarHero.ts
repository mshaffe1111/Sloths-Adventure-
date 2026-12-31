/**
 * jarHero — Pokey with the jar of light in his paws (src/assets/w8/pokey-jar.webp): the picture and his frames, by themselves, for whichever level lends it to him (8-3's way out, smallestPiece.ts; 8-4).
 * heroSprite.ts setJarHero draws them in place of his standard ones.
 */
import type { StdFrame } from './heroStandardData.ts';

/** (tools/art/hfbatch/lanternhero.py) as heroStandardData.ts StdFrame: feet ax, ay; torso hx; at the standard frames' scale */
export const POKEY_JAR_FRAMES: Record<string, { x: number; y: number; w: number; h: number; ax: number; ay: number; hx: number }> = {"hold": {"x": 0, "y": 0, "w": 118, "h": 205, "ax": 53.0, "ay": 204.0, "hx": 60.0}, "walk_0": {"x": 122, "y": 0, "w": 147, "h": 189, "ax": 72.5, "ay": 188.0, "hx": 85.0}, "walk_1": {"x": 273, "y": 0, "w": 116, "h": 204, "ax": 51.5, "ay": 203.0, "hx": 59.5}, "walk_2": {"x": 393, "y": 0, "w": 144, "h": 197, "ax": 67.5, "ay": 196.0, "hx": 84.5}, "walk_3": {"x": 541, "y": 0, "w": 116, "h": 206, "ax": 53.0, "ay": 205.0, "hx": 59.5}, "air": {"x": 661, "y": 0, "w": 117, "h": 205, "ax": 52.5, "ay": 204.0, "hx": 61.5}, "tuck": {"x": 782, "y": 0, "w": 103, "h": 180, "ax": 57.5, "ay": 179.0, "hx": 53.0}};

/** the middle of the jar in each of them (px in the frame): what lies in his paws in its place is painted there (3-10's light) */
export const JAR_AT: Record<string, readonly [x: number, y: number]> = { hold: [84, 90], walk_0: [111, 89], walk_1: [83, 89], walk_2: [110, 90], walk_3: [82, 90], air: [80, 107], tuck: [63, 101] };
/** Pokey with the jar in his paws (src/assets/w8/pokey-jar.webp): his frames for standing, the hurry and the air */
const JAR_HERO_URL = new URL('../assets/w8/pokey-jar.webp', import.meta.url).href;
let jarHeroPic: HTMLImageElement | null = null;
export function jarHeroImage(): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  if (!jarHeroPic) {
    jarHeroPic = new Image();
    jarHeroPic.src = JAR_HERO_URL;
  }
  return jarHeroPic;
}
/**
 * the jar frame for a standard pose (heroStandard.ts names), or undefined where his paws are busy (a climb, a swing, a punch: the
 * standard frame, the jar at his hip). The walk and the run's eight frames step through the four jar steps, two to each.
 */
export function jarFrame(name: string): StdFrame | undefined {
  const m = /^(walk|run)_(\d)$/.exec(name);
  if (m) return POKEY_JAR_FRAMES[`walk_${Number(m[2]) >> 1}`];
  if (name === 'idle' || name === 'blink' || name === 'land' || name === 'recover' || name === 'duck') return POKEY_JAR_FRAMES.hold;
  // (going up and over the top he tucks round the jar; coming down, legs down for the landing)
  if (name === 'launch' || name.startsWith('rise') || name === 'apex' || name === 'tuck') return POKEY_JAR_FRAMES.tuck;
  if (name.startsWith('fall')) return POKEY_JAR_FRAMES.air;
  return undefined;
}
