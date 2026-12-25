/** photoFit — WHERE A PHOTOGRAPH LIES (storyArt.ts drawPhotoCard): in the picture's upper middle, and whole over the words box. Held sideways, a phone's box covered its pencilled line: 7-10's "Grandpa has not put her down since" (READ-1, 12-24). Pure sums. */

/** how far the card drifts closer, in all; the air between it and the words, and over it (units of the scene) */
export const PHOTO = { drift: 0.05, air: 6, over: 12 } as const;
/** a card cw x ch that leans by `tilt` in a picture h tall: its middle's height and its size; `bottom`: where the words box begins. Where it fits as it is, nothing changes */
export function photoFit(cw: number, ch: number, tilt: number, h: number, bottom = h): { y: number; k: number } {
  const half = ((ch * Math.cos(tilt) + cw * Math.abs(Math.sin(tilt))) / 2) * (1 + PHOTO.drift), y = h * 0.4, low = bottom - PHOTO.air;
  if (y + half <= low) return { y, k: 1 };
  const k = Math.min(1, (low - PHOTO.over) / (2 * half));
  return { y: low - half * k, k };
}
/** its pencilled line's letters, on the card: 24, and on a smaller card so much larger that it is read as before (as far as the card's white foot has room) */
export const photoInk = (k: number): number => Math.min(28, 24 / k);
