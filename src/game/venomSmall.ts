/**
 * venomSmall — VENOM FANG WHERE THE STORY SHOWS HIM (ENG-W6LIGHTS, 12-29; as golemSmall.ts and monarchSmall.ts): on his own coils, calm or angry; and tied, once he has tied himself (1-10, direct/level110.ts). His paint and his
 * faces are the fight's (reference/art/w1-knot/make.py): nobody meets one snake in the talk and another in the grove
 */
import { trackAtlas } from './atlasLoader.ts';
import { drawSheet } from './sheetBake.ts';
import { cardHead, type Head, type Heads } from './cardHead.ts';
import { VENOM_SMALL } from './venomSmallSheet.ts';

export const VENOM_SMALL_URL = new URL('../assets/enemies/venom-small.webp', import.meta.url).href;
export type VenomPose = keyof typeof VENOM_SMALL;
/** story card units to a picture px (bossArt.ts drawPaintedCardBoss): 320 scene units high at scale 1, as he sits */
const K = 320 / VENOM_SMALL.calm.h / (3 * 0.62 * 1.3);
/** tied, he is painted so much bigger on the sheet (in his own knot, as at the end of the level: reference/art/w1-knot/tied.mjs, ART-W6): his head is as big as in the talk */
const TIED = 0.76;
/** his head on his card, his crown to his chin: before, as he threatens, after (storyFaces.ts; in each picture's px) */
const headOf = (p: VenomPose, head: Head, k = K) => cardHead({ footX: VENOM_SMALL[p].w / 2, footY: VENOM_SMALL[p].h - 6, head }, k);
export const VENOM_HEADS: Heads = [headOf('calm', [200, 352, 0, 113]), headOf('angry', [236, 375, 0, 118]), headOf('tied', [320, 475, 0, 108], K * TIED)];
let img: HTMLImageElement | null = null, ready = false;
/** asked for, and there */
export function loadVenomSmall(): boolean {
  if (!img && typeof Image !== 'undefined') { const im = new Image(); img = im; trackAtlas(im, VENOM_SMALL_URL, () => { ready = true; }, () => { img = null; }, () => { img = null; ready = false; }); }
  return ready;
}
/** him, the ground he lies on at the origin, looking right; false while he loads */
export function drawVenomSmall(ctx: CanvasRenderingContext2D, pose: VenomPose): boolean {
  if (!loadVenomSmall() || !img) return false; const p = VENOM_SMALL[pose], k = pose === 'tied' ? K * TIED : K; drawSheet(ctx, img, p.x, p.y, p.w, p.h, (-p.w / 2) * k, (-p.h + 6) * k, p.w * k, p.h * k); return true;
}
