/**
 * cubArt — 3-9's painted want pieces (ENG-39A; the lead's Hugging Face cut, reference/art/hf39/cut at e870edb0e on ccr-30301e37-pzupmq,
 * sizes.json there: keyed WebP at 4 px a world unit): the jaguar CUB in its iron collar (thorns on the inside), one picture a pose, and the
 * thorn-wood POST a want's wall is drawn as. Each is drawn at its own world size from sizes.json (px / 4), baked ONCE to twice that size
 * (PERFORMANCE-RULES §8: never the big cut scaled every frame). Catalog rows w3-39#cub-stand, w3-39#bar-post.
 *
 * The cub's poses DROP IN BY NAME: every src/assets/w3-39/cub-<pose>.webp is found (a bundler glob) and drawn for its pose; a pose not
 * there yet is drawn as the standing one. The cub is painted facing right.
 */
/** the cub's painted poses, by file name (src/assets/w3-39/cub-<pose>.webp; the lead's 30f8f31ef): stand and stride (alternated, a walk),
 *  crouch (low, a growl), pounce (the leap), sit (tail round its paws), lie (head on its paws, eyes shut), chin (sitting, chin up, the
 *  iron collar shown, one tear). There is no push picture (the lead's call: six takes failed): its shoulder push is the crouch, tipped
 *  head end up (drawCub `tip`) */
export type CubPose = 'stand' | 'stride' | 'crouch' | 'pounce' | 'sit' | 'lie' | 'chin';

/** a picture's own size: px / PX_PER_WORLD is its drawn world size (sizes.json pxPerWorld) */
export const PX_PER_WORLD = 4;

// (under the test runner there is no bundler and so no glob: the call throws and there are no pictures, as storyGround.ts)
let files: Record<string, string> = {};
try {
  files = import.meta.glob('../assets/w3-39/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
} catch {
  files = {};
}

interface Baked { c: HTMLCanvasElement; w: number; h: number }
const baked = new Map<string, Baked>();
const started = new Set<string>();

/** load and bake one picture by its file name (once a page); nothing drawn for it until it is baked */
function warm(name: string): Baked | null {
  const got = baked.get(name);
  if (got) return got;
  const url = files[`../assets/w3-39/${name}.webp`];
  if (!url || started.has(name) || typeof Image === 'undefined' || typeof document === 'undefined') return null;
  started.add(name);
  const img = new Image();
  img.onload = () => {
    const w = img.naturalWidth / PX_PER_WORLD, h = img.naturalHeight / PX_PER_WORLD;
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * 2));
    c.height = Math.max(1, Math.round(h * 2));
    c.getContext('2d')?.drawImage(img, 0, 0, c.width, c.height);
    baked.set(name, { c, w, h });
  };
  img.src = url;
  return null;
}

/** start loading the cub's and the post's pictures (a stage with a want, as it starts) */
export function warmCubArt(): void {
  for (const k of Object.keys(files)) warm(k.replace(/^.*\/(.*)\.webp$/, '$1'));
}

/** the painted cub is ready to draw (its standing picture, the one every missing pose falls back to) */
export const cubArtReady = (): boolean => !!warm('cub-stand');

/** has this pose its own picture (else the standing one is drawn) */
export const hasCubPose = (pose: CubPose): boolean => !!files[`../assets/w3-39/cub-${pose}.webp`];

/**
 * Draw the cub in `pose`, its feet's middle at (x, footY), facing `facing` (painted facing right), tipped `tip` radians head end up
 * about its back feet (the shoulder push), `alpha`. False when not ready (the caller draws its stand-in then)
 */
export function drawCub(ctx: CanvasRenderingContext2D, pose: CubPose, x: number, footY: number, facing: 1 | -1, tip = 0, alpha = 1): boolean {
  const b = warm(`cub-${pose}`) ?? warm('cub-stand');
  if (!b) return false;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, footY);
  if (facing < 0) ctx.scale(-1, 1);
  if (tip) {
    // (about its back feet: its hind end stays planted, its head and shoulders rise)
    ctx.translate(-b.w / 2, 0);
    ctx.rotate(-tip);
    ctx.translate(b.w / 2, 0);
  }
  ctx.drawImage(b.c, -b.w / 2, -b.h, b.w, b.h);
  ctx.restore();
  return true;
}

/** the post's drawn world size (its picture's own), or null while it loads */
export const postSize = (): { w: number; h: number } | null => {
  const b = warm('bar-post');
  return b ? { w: b.w, h: b.h } : null;
};

/** Draw the thorn-wood post with its foot's middle at (x, footY), `h` tall (its own height unless the wall is taller). False when not ready */
export function drawPost(ctx: CanvasRenderingContext2D, x: number, footY: number, h?: number): boolean {
  const b = warm('bar-post');
  if (!b) return false;
  const k = h ? h / b.h : 1;
  ctx.drawImage(b.c, x - (b.w * k) / 2, footY - b.h * k, b.w * k, b.h * k);
  return true;
}
