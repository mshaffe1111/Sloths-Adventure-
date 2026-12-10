/**
 * railArtData — the Old Thorn's painted pieces (3-5, ENG-35H; the lead's Hugging Face round 1, reference/art/hf35/README.md): where each
 * file is, its size as cut, and its drawn size in WORLD px, sized against Pokey (his drawn 89.1, predators/rail.ts POKEY_H):
 *   the head 1.5 Pokey tall, hung from its rail (its root stub at its top meets the body); two EMPTY EYE HOLLOWS the moods fill
 *   (asleep both shut, wary one open, hunting both open); the feeling tip about 1.2 Pokey long at full reach; the roof-root body 1 Pokey
 *   tall, tiled along the rail, every other tile mirrored so each join meets itself.
 * Pure (no canvas): the drawer (railArt.ts) and the tests share these numbers.
 */
import { POKEY_H } from './predators/rail.ts';

const U = (n: string) => new URL(`../assets/w3-35/${n}`, import.meta.url).href;

export const THORN_URLS = {
  head: U('thorn-head.webp'),
  eyeOpen: U('thorn-eye-open.webp'),
  eyeShut: U('thorn-eye-shut.webp'),
  tip: U('thorn-tip.webp'),
  body: U('thorn-body.webp'),
} as const;
export type ThornPicKey = keyof typeof THORN_URLS;

/** each picture's size (px) as cut (hf35/cut/sizes.json) */
export const THORN_PIC: Record<ThornPicKey, { w: number; h: number }> = {
  head: { w: 312, h: 360 },
  eyeOpen: { w: 134, h: 128 },
  eyeShut: { w: 126, h: 128 },
  tip: { w: 33, h: 320 },
  body: { w: 695, h: 200 },
};

/** world px a picture px, each piece: the head 1.5 Pokey tall, the body 1 Pokey, the tip 1.2 Pokey long */
export const THORN_SCALE = {
  head: (1.5 * POKEY_H) / THORN_PIC.head.h,
  body: POKEY_H / THORN_PIC.body.h,
  tip: (1.2 * POKEY_H) / THORN_PIC.tip.h,
} as const;

/** the head's eye hollows in its picture (px): their middles, and how wide an eye is drawn in one (it fills the hollow, radius ~32 x 29) */
export const THORN_EYES = { at: [[125, 239], [220, 239]] as const, w: 67 } as const;

/** the head's drawn size (world px) and where it hangs: its top this far over the rail, so its root stub runs into the body */
export const THORN_HEAD = { w: THORN_PIC.head.w * THORN_SCALE.head, h: THORN_PIC.head.h * THORN_SCALE.head, over: 10 } as const;
/** the body tile's drawn size (world px): one tile along the rail, its middle on the rail */
export const THORN_BODY = { w: THORN_PIC.body.w * THORN_SCALE.body, h: THORN_PIC.body.h * THORN_SCALE.body } as const;
/** the tip's drawn size (world px) */
export const THORN_TIP = { w: THORN_PIC.tip.w * THORN_SCALE.tip, h: THORN_PIC.tip.h * THORN_SCALE.tip } as const;

/** baked pictures are this many px a drawn world px (a phone's canvas at q0 is 2x its CSS size): humArt.ts HUM_BAKE's rule */
export const THORN_BAKE = 2;
