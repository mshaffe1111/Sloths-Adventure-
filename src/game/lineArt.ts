/**
 * lineArt — 4-4 "Both Hands"'s PAINTINGS (ENG-44A; the lead's Hugging Face cut, reference/art/hf44/cut/, sizes.json; in the art inventory
 * as World 4 rows, reference/art/CATALOG-MASTER.csv): the soldiers' taut line (its rope tiled along the sag, a post at each end, the
 * broken end frayed), the hanging line (its pulley, its rope tiled down the swing, its stopper knot at the foot: no hand-loop, the lead's
 * call: every loop read as a noose), the hung deck and its hangers, the storm sky and its far lightning.
 *
 * Each picture is drawn at its world size (`LINE_ART`, the cut's "world" size: Pokey stands 89 px). Until a picture has loaded, the
 * caller draws its plain stand-in for that moment (never a shipped look: the stage waits for its art, as every painted set does).
 * No stage id, world number, seed or x of its own: all of it from the stage's data.
 */
import type { Platform, Rope } from './types.ts';

const U = (n: string) => new URL(`../assets/w4-44/${n}`, import.meta.url).href;

export type LinePiece = 'taut' | 'post' | 'peg' | 'pulley' | 'hang' | 'knot' | 'frayed' | 'deck' | 'sky' | 'bolt1' | 'bolt2' | 'bolt3';
/** each painting: its file and its drawn size (world px, the cut's sizes.json "world"; the bolts at the plan's ~1.4x, their soft edges
 *  allow it; the sky fills the view) */
export const LINE_ART: Record<LinePiece, { file: string; w: number; h: number }> = {
  taut: { file: 'rope-taut.webp', w: 139, h: 16 },
  post: { file: 'post.webp', w: 61, h: 200 },
  peg: { file: 'peg.webp', w: 28, h: 32 },
  pulley: { file: 'pulley.webp', w: 29, h: 64 },
  hang: { file: 'rope-hang.webp', w: 16, h: 133 },
  knot: { file: 'rope-knot.webp', w: 48, h: 46 },
  frayed: { file: 'rope-frayed.webp', w: 64, h: 18 },
  deck: { file: 'deck.webp', w: 240, h: 23 },
  sky: { file: 'storm-sky.webp', w: 2048, h: 1152 },
  bolt1: { file: 'bolt-1.webp', w: 180, h: 568 },
  bolt2: { file: 'bolt-2.webp', w: 180, h: 572 },
  bolt3: { file: 'bolt-3.webp', w: 180, h: 439 },
};

/** where the pieces meet (world px): the line wound round the post's cleat this far under its top; the pulley's wheel this far under its
 *  hook (the hanging rope leaves it there); the knot's top this far over the hanging rope's foot (it overlaps the tile, sizes.json);
 *  the frayed end this far back along the line from the break (its rope comes in from that side) */
export const LINE_FIT = { cleat: 38, wheel: 48, knot: 9, frayBack: 40 } as const;
/** a mist band under a soldiers' post starts this far over the post's foot, so the post's painted mist foot sinks into it (px): the band's
 *  picture (gorgeArt.ts 'mist', w4-41/mist-band.webp, drawn 320 tall) is clear at its top and 30% cloud only 95 world px down (measured
 *  from its alpha, row by row: 5% at 72, 30% at 95, 50% at 113). 24 px left the foot in clear air on the stills (ENG-44A, 19efbf31b) */
export const MIST_SINK = 95;
/** A POST ON GROUND (Rope.stand0/stand1): on a ledge the post is drawn as painted down to just under its lower iron band (`cut`: the
 *  band ends at row 218 of 400, measured), then ONE piece of its clean shaft (`shaft`: rows 224..288, before its own mist tints from 300)
 *  stretched down past the grass line, all of it clipped `sink` px under that line: no puff on ground (the lead, 12-15 3:46 PM: "like a
 *  splash where there's no water"). The band's edge hides the one joint (tiling the shaft showed a seam at each repeat, ENG-44A stills) */
export const POST_GROUND = { cut: 0.555, shaft: [0.56, 0.72], sink: 4 } as const;
/** where a post on a line at `y` ends (world px): its painted mist foot (drawTautLine draws it from y - cleat, LINE_ART.post.h tall) */
export const postFoot = (y: number): number => y - LINE_FIT.cleat + LINE_ART.post.h;

const pics: Partial<Record<LinePiece, HTMLImageElement>> = {};
let started = false;
/** start loading every painting (once) */
export function warmLineArt(): void {
  if (started || typeof Image === 'undefined') return;
  started = true;
  for (const k of Object.keys(LINE_ART) as LinePiece[]) {
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => { pics[k] = im; };
    im.src = U(LINE_ART[k].file);
  }
}
const ready = (k: LinePiece): HTMLImageElement | null => {
  const im = pics[k];
  return im && im.complete && im.naturalWidth > 0 ? im : null;
};
/** the tests set the pictures straight in (a canvas stands for each), or clear them */
export function setLineArtForTest(set: Partial<Record<LinePiece, CanvasImageSource>> | null): void {
  for (const k of Object.keys(LINE_ART) as LinePiece[]) delete pics[k];
  if (set) for (const [k, v] of Object.entries(set)) pics[k as LinePiece] = Object.assign(v as HTMLImageElement, { complete: true });
  started = true;
}

/** the taut rope tile on its sheet (lineArt pictures are whole images: the rope's middle row and its thickness with its outline) */
const tautTile = (im: HTMLImageElement) => ({ x: 0, y: 0, w: im.naturalWidth || im.width, h: im.naturalHeight || im.height, mid: (im.naturalHeight || im.height) / 2, thick: im.naturalHeight || im.height });

/**
 * A SOLDIERS' TAUT LINE (Rope.look 'line'), painted: its rope laid along `pts` (the sag and his weight, ropeArt.ts), a post at each end
 * (the line wound on its cleat, its foot fading into the mist), and at a BROKEN end (Rope.broken) no post: the frayed end. False (nothing
 * drawn) until the pictures have loaded. `lay` is ropeArt's own slice layer (one rope-laying code for every rope)
 */
export function drawTautLine(ctx: CanvasRenderingContext2D, r: Rope, pts: ArrayLike<readonly [number, number]>,
  lay: (ctx: CanvasRenderingContext2D, im: CanvasImageSource, pts: ArrayLike<readonly [number, number]>, thick: number, tile: ReturnType<typeof tautTile>) => void): boolean {
  const rope = ready('taut'), post = ready('post'), fray = ready('frayed');
  if (!rope || !post || !fray) return false;
  lay(ctx, rope, pts, LINE_ART.taut.h, tautTile(rope));
  const P = LINE_ART.post, F = LINE_ART.frayed;
  for (const [end, x] of [['left', r.x0], ['right', r.x1]] as const) {
    const y = end === 'left' ? pts[0][1] : pts[pts.length - 1][1];
    if (r.broken === end) {
      // (the frayed end lies level, its rope coming in from the line's side)
      const back = end === 'right' ? -LINE_FIT.frayBack : LINE_FIT.frayBack;
      ctx.save();
      ctx.translate(x + back, y);
      if (end === 'left') ctx.scale(-1, 1);
      ctx.drawImage(fray, 0, -F.h / 2, F.w, F.h);
      ctx.restore();
    } else {
      const ground = end === 'left' ? r.stand0 : r.stand1;
      if (ground === undefined) ctx.drawImage(post, x - P.w / 2, y - LINE_FIT.cleat, P.w, P.h);
      else drawPostOnGround(ctx, post, x, y - LINE_FIT.cleat, ground);
    }
  }
  return true;
}

/** a post standing on a ledge whose top is `ground`: painted down to its mist, then its clean shaft, clipped under the grass line */
function drawPostOnGround(ctx: CanvasRenderingContext2D, post: HTMLImageElement, x: number, top: number, ground: number): void {
  const P = LINE_ART.post, G = POST_GROUND;
  const ih = post.naturalHeight || post.height, iw = post.naturalWidth || post.width;
  const bottom = ground + G.sink;
  if (bottom <= top) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - P.w / 2, top, P.w, bottom - top);
  ctx.clip();
  const upper = Math.min(P.h * G.cut, bottom - top);
  ctx.drawImage(post, 0, 0, iw, ih * (upper / P.h), x - P.w / 2, top, P.w, upper);
  if (top + upper < bottom) ctx.drawImage(post, 0, ih * G.shaft[0], iw, ih * (G.shaft[1] - G.shaft[0]), x - P.w / 2, top + upper, P.w, bottom - top - upper);
  ctx.restore();
}

/**
 * A HANGING LINE (Vine.line, a swing liana): its pulley at the anchor, its rope tiled down the swing at `angle` (radians, + to the right,
 * as physics.ts vineAngle), its stopper knot at the foot. False until the pictures have loaded
 */
export function drawHangingLine(ctx: CanvasRenderingContext2D, x: number, top: number, len: number, angle: number): boolean {
  const rope = ready('hang'), pul = ready('pulley'), knot = ready('knot');
  if (!rope || !pul || !knot) return false;
  const H = LINE_ART.hang, K = LINE_ART.knot, P = LINE_ART.pulley;
  ctx.save();
  ctx.drawImage(pul, x - P.w / 2, top - LINE_FIT.wheel, P.w, P.h);
  ctx.translate(x, top);
  ctx.rotate(-angle);
  // (the rope tiled down from the wheel to the knot: whole tiles, the last one cut to fit)
  const ropeLen = Math.max(0, len - K.h + LINE_FIT.knot);
  for (let y = 0; y < ropeLen; y += H.h) {
    const part = Math.min(H.h, ropeLen - y), src = (part / H.h) * (rope.naturalHeight || rope.height);
    ctx.drawImage(rope, 0, 0, rope.naturalWidth || rope.width, src, -H.w / 2, y, H.w, part);
  }
  ctx.drawImage(knot, -K.w / 2, ropeLen - LINE_FIT.knot, K.w, K.h);
  ctx.restore();
  return true;
}

/**
 * THE SOLDIERS' WINCH FRAME (pieces/gatePiece.ts, ENG-48A: the winch-gate "worked from above"; built from this kit, no picture of its own):
 * a post standing on the floor (`ground`) at each of `x0` and `x1`, the taut rope tiled level between their cleats at `beam`, and under its
 * middle `x` the pulley with the gate's rope hanging `len` down from it (to the gate's top). False until the pictures have loaded
 */
export function drawWinchFrame(ctx: CanvasRenderingContext2D, x0: number, x1: number, x: number, beam: number, ground: number, len: number): boolean {
  const rope = ready('taut'), post = ready('post');
  if (!rope || !post) return false;
  const T = LINE_ART.taut;
  // (the beam: the taut rope's tile laid level, whole tiles, the last one cut to fit)
  const rw = rope.naturalWidth || rope.width, rh = rope.naturalHeight || rope.height;
  for (let xx = x0; xx < x1; xx += T.w) {
    const part = Math.min(T.w, x1 - xx);
    ctx.drawImage(rope, 0, 0, rw * (part / T.w), rh, xx, beam - T.h / 2, part, T.h);
  }
  for (const px of [x0, x1]) drawPostOnGround(ctx, post, px, beam - LINE_FIT.cleat, ground);
  return drawHangingLine(ctx, x, beam + LINE_FIT.wheel, len, 0);
}

/** THE HUNG DECK (direct/lay.ts Beat.hung): the painted deck over its platform (its walk top the deck's top edge) and two hangers up to
 *  pulleys on the line over it (`line`: that line's y). False until the pictures have loaded */
export function drawHungDeck(ctx: CanvasRenderingContext2D, p: Pick<Platform, 'x' | 'y' | 'width'>, line: number): boolean {
  const deck = ready('deck'), rope = ready('hang'), pul = ready('pulley');
  if (!deck || !rope || !pul) return false;
  const H = LINE_ART.hang, P = LINE_ART.pulley, D = LINE_ART.deck;
  for (const x of [p.x + 18, p.x + p.width - 18]) {
    const top = line + LINE_FIT.wheel - 4;
    ctx.drawImage(pul, x - P.w / 2, line - 6, P.w, P.h);
    for (let y = top; y < p.y; y += H.h) {
      const part = Math.min(H.h, p.y - y), src = (part / H.h) * (rope.naturalHeight || rope.height);
      ctx.drawImage(rope, 0, 0, rope.naturalWidth || rope.width, src, x - H.w / 2, y, H.w, part);
    }
  }
  ctx.drawImage(deck, p.x, p.y, p.width, (D.h * p.width) / D.w);
  return true;
}

/** the storm sky's parallax (its share of the view's own movement) and the far lightning: a bolt every `every` s, flashing `flash` s */
export const STORM = { parallax: 0.08, every: 5.3, flash: 0.35, bolts: ['bolt1', 'bolt2', 'bolt3'] as const } as const;

/**
 * THE STORM SKY behind everything he touches (the view's box in world px: x, y, w, h), and now and then a FAR BOLT flashing in it, by
 * the game's time (the bolt and its place by its count, never chance: the same moment shows the same bolt). False until the sky has loaded
 */
export function drawStorm(ctx: CanvasRenderingContext2D, view: { x: number; y: number; w: number; h: number }, t: number): boolean {
  const sky = ready('sky');
  if (!sky) return false;
  const S = LINE_ART.sky;
  // (the sky covers the view at its own aspect, drifting a little with the view)
  const k = Math.max(view.w / S.w, view.h / S.h) * 1.15;
  const w = S.w * k, h = S.h * k;
  ctx.drawImage(sky, view.x - ((view.x * STORM.parallax) % Math.max(1, w - view.w)), view.y + view.h - h, w, h);
  const n = Math.floor(t / STORM.every), since = t - n * STORM.every;
  if (since < STORM.flash) {
    const b = STORM.bolts[n % STORM.bolts.length], im = ready(b);
    if (im) {
      const B = LINE_ART[b], a = 1 - since / STORM.flash;
      const bx = view.x + view.w * (0.15 + ((n * 0.37) % 0.7));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.drawImage(im, bx - B.w / 2, view.y + view.h * 0.04, B.w, B.h);
      ctx.restore();
    }
  }
  return true;
}
