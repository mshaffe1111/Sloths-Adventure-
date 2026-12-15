/**
 * featherArt — 4-2's painted drifting feather (ENG-W4 job 2; the lead's Hugging Face cut, reference/art/hf42/cut/feather.webp, its
 * sizes.json there; catalog row w4-42#feather): one picture, 256 x 64, quill at the LEFT, drawn 64 x 16 world px (4 px a unit: 0.72 of
 * Pokey's 89 px). Its two tilts are turned in code (pieces/featherPiece.ts). Drawn from its own picture at its world size, never a shape
 * or a tint; until it has loaded it is not drawn. Pure of stages: where it drifts is the stage's data (direct/lay.ts Beat.feathers).
 */
const URL_FEATHER = new URL('../assets/w4-42/feather.webp', import.meta.url).href;

/** its drawn size (world px: sizes.json "world") */
export const FEATHER_ART = { w: 64, h: 16 } as const;

let pic: HTMLImageElement | null = null;
let started = false;

/** load the picture (once a page) */
export function warmFeatherArt(): void {
  if (started || typeof Image === 'undefined') return;
  started = true;
  const img = new Image();
  img.onload = () => { pic = img; };
  img.src = URL_FEATHER;
}

/** the picture once it has loaded, else null */
export function featherPic(): HTMLImageElement | null {
  return pic;
}

/** TEST-ONLY: stand a picture in (the node tests have no image loader), or take it out */
export function setFeatherPicForTest(img: HTMLImageElement | null): void {
  pic = img;
}
