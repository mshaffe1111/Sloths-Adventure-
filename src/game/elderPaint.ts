/**
 * elderPaint: 8-9'S OLD ONE IN PAINT (ART-W6, 12-25; reference/art/w8-elder): the game's own painted beetle, grown very old: dusty slate, moss and two small flowers on his shell, heavy lids, white
 * brows. His walk, his face from the front, his wing; and the warm wooden room behind the small door. One sheet, three dots are one px of the world.
 */
import { trackAtlas } from './atlasLoader.ts';

type G = CanvasRenderingContext2D;
const AT = {
  walk0: [0, 0, 402, 252],
  walk1: [406, 0, 402, 252],
  walk2: [812, 0, 402, 252],
  walk3: [0, 256, 402, 252],
  walk4: [406, 256, 402, 252],
  walk5: [812, 256, 402, 252],
  walk6: [0, 512, 402, 252],
  walk7: [406, 512, 402, 252],
  walk8: [812, 512, 402, 252],
  walk9: [0, 768, 402, 252],
  walk10: [406, 768, 402, 252],
  walk11: [812, 768, 402, 252],
  face: [0, 1024, 288, 252],
  wing: [292, 1024, 228, 102],
  room: [524, 1024, 168, 222],
} as const satisfies Record<string, readonly [number, number, number, number]>;
const DOTS = 3, STEPS = 12, /** where he stands in a picture of his walk (px): his middle, the road */ FOOT = [54, 76] as const, /** he has gone so far (px) when his legs are where they were */ STRIDE = 66;
let im: HTMLImageElement | null = null, there = false;
export function loadElder(): boolean {
  if (!im && typeof Image !== 'undefined') { im = new Image(); trackAtlas(im, new URL('../assets/w8/slate-elder.webp', import.meta.url).href, () => { there = true; }, () => { im = null; }, () => { im = null; there = false; }); }
  return there;
}
function stamp(g: G, n: keyof typeof AT, x: number, y: number) { const [sx, sy, w, h] = AT[n]; g.drawImage(im!, sx, sy, w, h, x, y, w / DOTS, h / DOTS); }
/** (named one by one: a name put together reads as every sheet's walk to the art gate, artuse.mjs) */
const WALK = ['walk0', 'walk1', 'walk2', 'walk3', 'walk4', 'walk5', 'walk6', 'walk7', 'walk8', 'walk9', 'walk10', 'walk11'] as const;
/** him at 0, 0, looking right: `gone`: how far he has walked (px); `wings` 0..1: how far they are out */
export function drawElder(g: G, gone: number, wings: number, t: number): boolean {
  if (!loadElder()) return false; const n = WALK[((Math.floor((gone / STRIDE) * STEPS) % STEPS) + STEPS) % STEPS], wing = (s: 1 | -1) => { g.save(); g.globalAlpha *= wings; g.translate(-2, -50); g.rotate(-0.55 + s * 0.16 + 0.42 * Math.sin(t * 46 + (s > 0 ? 0 : 0.6))); g.scale(-1, 1); stamp(g, 'wing', -4, -28); g.restore(); };
  if (wings > 0.05) wing(-1); g.save(); g.scale(1, 1 + 0.012 * Math.sin(t * 1.5)); stamp(g, n, -FOOT[0], -FOOT[1]); g.restore(); if (wings > 0.05) wing(1); return true;
}
/** his face from the front, its middle at x, y; `k` 1: 68 px across */
export function drawElderFace(g: G, x: number, y: number, k = 1): boolean { if (!loadElder()) return false; g.save(); g.translate(x, y); g.scale(k, k); stamp(g, 'face', -48, -48); g.restore(); return true; }
/** the room behind the small door: its middle at x, its sill on the road at y */
export function drawElderRoom(g: G, x: number, y: number): boolean { if (!loadElder()) return false; stamp(g, 'room', x - 28, y - 74); return true; }
