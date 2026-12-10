/**
 * humArtData — where World 3's painted hum pieces are and the size each is drawn at (the lead's Hugging Face cut, 12-09, reference/art/hf34;
 * catalog rows w3-34#*, CATALOG-MASTER.csv). Sizes are world px against Pokey's 89.1 drawn height (heroSprite.ts), from the cut's README:
 *
 *   thread   the glowworm strand (thread-lit: 144 x 1544, tiles top to bottom, its seam cross-faded), its strand on the picture's x 72;
 *            drawn at 0.18: 26 px wide with its glow, a tile 278 px tall
 *   knot     a bigger glowing bead of the same strand (thread-knot: 144 x 80), the same scale, its middle on the strand
 *   hang     a drop swelling under a stalactite's tip (drip-hang: 436 x 645), 44 px tall at its full size (half his height)
 *   fall     the drop falling (drip-fall: 363 x 669), 48 px tall
 *   splash   the drop bursting where it lands (drip-splash-a / -b: 579 x 535, 586 x 541), 56 px wide, its foot on the floor
 *   stalactite  World 3's painted stalactite (w3-props#stalactite) a drip hangs from: 80 px wide, its tip over the drop
 *   grotto   the fall home's tall backdrop (grotto-shaft: 2142 x 3840, opaque; the lead's sharper pass of the 928 x 1664 cut, the same
 *            framing), drawn 1670.4 x 2995.2 world px (34P's size: 928 x 1664 at 1.8); walls both sides, the open
 *            dark middle he falls down, a pool at its foot (its foot row is the floor line)
 *
 * Pure (no canvas): the drawer (humArt.ts), the lay (direct/lay.ts backdrop rows) and the tests share these numbers.
 */
import { W3_PROPS_URL } from './w3Art.ts';
import { W3_FRAMES } from './w3PropsData.ts';

const U = (n: string) => new URL(`../assets/w3-34/${n}`, import.meta.url).href;

export const HUM_URLS = {
  thread: U('thread-lit.webp'),
  knot: U('thread-knot.webp'),
  hang: U('drip-hang.webp'),
  fall: U('drip-fall.webp'),
  splashA: U('drip-splash-a.webp'),
  splashB: U('drip-splash-b.webp'),
  grotto: U('grotto-shaft.webp'),
  // (the drip hangs from World 3's painted stalactite, w3-props#stalactite: Matt's World 3 sheet, the same piece its dressing draws)
  stalactite: W3_PROPS_URL,
} as const;
export type HumPicKey = keyof typeof HUM_URLS;

/** each picture's size (px) as cut */
export const HUM_PIC: Record<HumPicKey, { w: number; h: number }> = {
  thread: { w: 144, h: 1544 },
  knot: { w: 144, h: 80 },
  hang: { w: 436, h: 645 },
  fall: { w: 363, h: 669 },
  splashA: { w: 579, h: 535 },
  splashB: { w: 586, h: 541 },
  grotto: { w: 2142, h: 3840 },
  stalactite: { w: W3_FRAMES.stalactite.w, h: W3_FRAMES.stalactite.h },
};

/** the thread's pictures: their scale (world px a picture px), where the strand runs on the picture (x) and the knot bead's middle */
export const THREAD_ART = {
  scale: 0.18,
  strandX: 72,
  knotY: 40,
} as const;
/** a thread tile's drawn width and height (world px): 26 x 278 */
export const threadTileW = HUM_PIC.thread.w * THREAD_ART.scale;
export const threadTileH = HUM_PIC.thread.h * THREAD_ART.scale;

/** the drip's drawn sizes (world px): the hanging drop's height at its full swell, and the swell's start (a share of it); the falling drop's
 *  height; the splash's width and how long it shows from the moment the drop lands (s: inside the burst, podfall.ts POD.burst) */
export const DRIP_ART = { hang: 44, swell0: 0.6, fall: 48, splash: 56, splashFor: 0.3 } as const;
/** the stalactite a drip hangs from (w3-props#stalactite, the lead's ruling 12-09 11:30 AM ET): drawn `w` px wide (100 tall: 1.1 of Pokey),
 *  its tip (`tipX` of its width, its bottom row) right over the drop's top, so the drop swells DOWN from the tip to where it lets go */
export const STALACTITE_ART = { w: 80, tipX: 0.455 } as const;

/** the grotto backdrop's DRAWN size (world px): fixed, whatever the picture's pixels (ENG-34P drew the 928 x 1664 cut at 1.8: 1670.4 x
 *  2995.2; the lead's sharper 2142 x 3840 pass is drawn the same, 0.78 world px a picture px). GROTTO_PLACE's rows are shares of it */
export const GROTTO_ART = { w: 928 * 1.8, h: 1664 * 1.8 } as const;

/** the states a thread is drawn in, each a picture baked ONCE as the art comes in (humArt.ts): never a tint or a filter in a frame.
 *  lit: as painted; dark: asleep, `dark.bright` of its light and `dark.colour` of its colour; gold: toward `gold.to`; flash: a rumble's
 *  flash, `flash.white` of the way to white */
export type ThreadState = 'lit' | 'dark' | 'gold' | 'flash';
export const THREAD_GRADE = {
  // (the brief's 'about 0.25 bright' vanished on the phone under the grotto's dark: 1-asleep stills, ENG-34P. 0.5 gives the strand about
  //  the stand-in's own dark tone, rgb 74 98 96, which read as a sleeping thread on the base)
  dark: { bright: 0.5, colour: 0.5 },
  gold: { to: [255, 210, 110] as const, mix: 0.85 },
  flash: { white: 0.55 },
} as const;
/** a cap's dark grade (its warning: the dim; lit caps hold, dim ones don't): `bright` of its light and `colour` of its colour */
export const CAP_GRADE = { bright: 0.3, colour: 0.45 } as const;

/** one pixel through a grade (r, g, b 0..255 in, out): the shared arithmetic of every bake, so a test can check it without a canvas */
export function gradePx(state: ThreadState, r: number, g: number, b: number): [number, number, number] {
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  if (state === 'dark') {
    const { bright, colour } = THREAD_GRADE.dark;
    return [(lum + colour * (r - lum)) * bright, (lum + colour * (g - lum)) * bright, (lum + colour * (b - lum)) * bright];
  }
  if (state === 'gold') {
    const { to, mix } = THREAD_GRADE.gold;
    const k = Math.min(1.15, lum / 190);
    return [r + (Math.min(255, to[0] * k) - r) * mix, g + (Math.min(255, to[1] * k) - g) * mix, b + (Math.min(255, to[2] * k) - b) * mix];
  }
  if (state === 'flash') {
    const w = THREAD_GRADE.flash.white;
    return [r + (255 - r) * w, g + (255 - g) * w, b + (255 - b) * w];
  }
  return [r, g, b];
}

/** a cap's dim (dark) pixel */
export function capDarkPx(r: number, g: number, b: number): [number, number, number] {
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  const { bright, colour } = CAP_GRADE;
  return [(lum + colour * (r - lum)) * bright, (lum + colour * (g - lum)) * bright, (lum + colour * (b - lum)) * bright];
}
