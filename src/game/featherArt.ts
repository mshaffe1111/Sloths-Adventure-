/**
 * featherArt — 4-2's painted drifting feather (ENG-W4 job 2; the lead's Hugging Face cut, reference/art/hf42/cut/feather.webp, its
 * sizes.json there; catalog row w4-42#feather): one picture, 256 x 64, quill at the LEFT, drawn 64 x 16 world px (4 px a unit: 0.72 of
 * Pokey's 89 px). Its two tilts are turned in code (pieces/featherPiece.ts). Drawn from its own picture at its world size, never a shape
 * or a tint; until it has loaded it is not drawn. Pure of stages: where it drifts is the stage's data (direct/lay.ts Beat.feathers).
 */
const URL_FEATHER = new URL('../assets/w4-42/feather.webp', import.meta.url).href;

/** its drawn size (world px: sizes.json "world") */
export const FEATHER_ART = { w: 64, h: 16 } as const;

/**
 * the soft warm HALO under it (the lead 12-14: a child must pick the live feather out at phone size against the grey mist, the ledge
 * moss and the backdrop's own painted feathers): `scale` x its box, warm cream, at most `alpha` at its middle and nothing at its edge,
 * baked once (one gradient), drawn under the picture and turned with it. A small code-drawn touch (STAGE-RULES §4)
 */
export const FEATHER_HALO = { scale: 1.6, rgb: '255, 226, 160', alpha: 0.45, mid: 0.6, bake: 96 } as const;

let pic: HTMLImageElement | null = null;
let halo: HTMLCanvasElement | null = null;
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

/** the halo, baked on first ask (a round soft spot, stretched to the feather's box when drawn); null where no canvas can be made */
export function featherHalo(): HTMLCanvasElement | null {
  if (halo || typeof document === 'undefined') return halo;
  const H = FEATHER_HALO, n = H.bake, c = document.createElement('canvas');
  c.width = n; c.height = n;
  const g = c.getContext('2d');
  if (!g) return null;
  const gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  gr.addColorStop(0, `rgba(${H.rgb}, ${H.alpha})`);
  gr.addColorStop(H.mid, `rgba(${H.rgb}, ${H.alpha * 0.8})`);
  gr.addColorStop(1, `rgba(${H.rgb}, 0)`);
  g.fillStyle = gr;
  g.fillRect(0, 0, n, n);
  halo = c;
  return halo;
}

/** TEST-ONLY: stand a picture in (the node tests have no image loader), or take it out */
export function setFeatherPicForTest(img: HTMLImageElement | null): void {
  pic = img;
}
