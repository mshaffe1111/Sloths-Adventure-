/**
 * pieces/viewPiece — A FAR VIEW (ENG-48C; 4-8's end, World 4's mix: "Her spire. That's where we're going, isn't it?"): a painted piece of far
 * scenery a direct level lays as data (direct/lay.ts Beat.views: `{ art, x, y, scale }`), drawn BEHIND the whole playfield, with the far
 * backdrop: on its own layer ('far', engine.ts render: after the painted scenery strips, before the deep-fall mist and the world), so it
 * is never solid and never in front of Pokey, Dot, a card or the HUD. It moves with its own parallax (VIEW.par: far, slower than the
 * world) and is softened as World 4's far layers are: a copy hazed once, at load, with World 4's haze (one drawImage a frame after that,
 * no canvas made per frame). Its foot may sit in a mist band: the band (the gorge's mist, in the world) is drawn over it.
 *   art    a catalog id in VIEW_ART (w4-48#spire-far: the lead's painting of her spire, reference/art/hf48v/cut, 6c11032f5)
 *   x, y   where its foot's middle is seen when the camera's middle is there (world px): it is in its place, at its size, when he looks
 *          straight at it, and drifts less than the world as the camera moves
 *   scale  its drawn size over its world size (default 1)
 *   at     where its story is told: where he stands to see it (x, and the floor's y; default the stage's exit)
 * SEEN WHOLE FROM ITS STAND, both shapes (ENG-48G; 4-8 upright showed only the nest's edge from the top): its drift across the screen is
 * a share of the screen, the same upright as sideways (viewRect: VIEW.par on the sideways view, times the view's width over that on a
 * narrower one), so one laid x reads in both; and the lay check refuses a view not whole, in both shapes, for every camera that keeps
 * him in view at its stand (viewWhole). And while he stands at its stand (on his feet, within VIEW_LOOK.reach), the view LOOKS toward it:
 * the piece asks the engine's own framing look (PieceHost.frame) for the box from him to the view's x, grown over VIEW_LOOK.ease s
 * (so the aim moves at most a few px a frame) and shrunk the same way when he leaves; the engine keeps him whole, widens no further
 * than a readable Pokey allows, and holds an upright turn to its step a frame. Upright at 4-8's line the view showed only the top's
 * rock, the spire stood behind the exit's door, and the gap was off the screen; looking toward it shows the lip, the gap and the spire.
 * ITS FOOT FADES (ENG-48G): the hazed copy's lowest VIEW.foot of its height fades out to clear (made once, at load), so a painting cut
 * straight at its foot never shows that cut over the mist or the haze below it.
 * viewFaults (direct/lay.ts): refuses a view whose art is not in the catalog, that no camera on the stage can show, or not whole from its stand.
 */
import type { PieceKind, PieceHost, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { trackAtlas } from '../atlasLoader.ts';
import { focusHero, PORTRAIT_VIEW_W, WORLD_VIEW_H } from '../cameraFollow.ts';

export interface View { art: string; x: number; y: number; scale?: number; at?: { x: number; floor: number } }

/** the far views' parallax (x and y: how far a view moves on screen per px the camera moves), and the haze laid over each copy (World 4's
 *  far haze, scenery.ts LOOKS 'cliffs' haze #dff0ee, at the strength its far cliffs carry) */
export const VIEW = { par: 0.3, haze: 'rgba(223, 240, 238, 0.34)', foot: 0.2 } as const;

/** each view's painting by catalog id: its file (src/assets/w4-48) and its world size (the file is 2x) */
export const VIEW_ART: Readonly<Record<string, { file: string; w: number; h: number }>> = {
  'w4-48#spire-far': { file: 'spire-far.webp', w: 250, h: 570 },
};
const url = (f: string) => new URL(`../../assets/w4-48/${f}`, import.meta.url).href;
/** every file, for the preload (stagePreload.ts 'w4-views') */
export const VIEW_URLS: readonly string[] = Object.values(VIEW_ART).map((a) => url(a.file));

/** the two views the game is played in (view px): sideways (WORLD_VIEW_H tall, a 19.5:9 phone) and upright (PORTRAIT_VIEW_W wide) */
const SHAPES = [{ w: Math.round((WORLD_VIEW_H * 844) / 390), h: WORLD_VIEW_H }, { w: PORTRAIT_VIEW_W, h: Math.round((PORTRAIT_VIEW_W * 844) / 390) }];

/** where a view is drawn on the screen (view px) for a camera whose view is at (cx, cy) and (vw x vh) big. Across, its drift is VIEW.par on
 *  the sideways view, and that times the view's width over the sideways one's on a narrower view: its place is the same share of the
 *  screen in both shapes */
export function viewRect(v: View, cam: { x: number; y: number; w: number; h: number }): { x: number; y: number; w: number; h: number } {
  const a = VIEW_ART[v.art];
  const s = v.scale ?? 1, w = (a?.w ?? 0) * s, h = (a?.h ?? 0) * s;
  const parX = VIEW.par * Math.min(1, cam.w / SHAPES[0].w);
  const sx = cam.w / 2 + (v.x - (cam.x + cam.w / 2)) * parX, foot = cam.h / 2 + (v.y - (cam.y + cam.h / 2)) * VIEW.par;
  return { x: sx - w / 2, y: foot - h, w, h };
}

/** the look toward a view from its stand: how near its stand he stands (px, across and up or down), how long it takes to turn (s), and
 *  how much of his stand it keeps on the side away from the view (px from the stand: what stands there, 4-8's exit door and its card,
 *  was cut at the edge upright; kept from HIM, the view stood behind the top's rock instead) */
export const VIEW_LOOK = { reach: 160, up: 120, ease: 1.2, back: 130 } as const;

/** the cameras that keep him in view at a stand: his middle at least STAND.side px in from either side, his feet STAND.feet of the
 *  way down the view, the view inside the stage */
export const STAND = { side: 60, feet: [0.35, 0.85] } as const;

/** the shapes (by index into SHAPES: 0 sideways, 1 upright) in which view v is NOT whole on the screen for some camera that keeps him in
 *  view at its stand `at` on a stage `world` big ([] = whole in both) */
export function viewWhole(v: View, at: { x: number; floor: number }, world: { width: number; height: number }): number[] {
  const out: number[] = [];
  SHAPES.forEach(({ w, h }, k) => {
    const clampX = (x: number) => Math.max(0, Math.min(Math.max(0, world.width - w), x));
    const clampY = (y: number) => Math.max(0, Math.min(Math.max(0, world.height - h), y));
    let whole = true;
    for (let i = 0; i <= 20 && whole; i++) {
      const cx = clampX(at.x - w / 2 + (-(w / 2 - STAND.side) + ((w - 2 * STAND.side) * i) / 20));
      for (let j = 0; j <= 10 && whole; j++) {
        const f = STAND.feet[0] + ((STAND.feet[1] - STAND.feet[0]) * j) / 10;
        const r = viewRect(v, { x: cx, y: clampY(at.floor - f * h), w, h });
        if (r.x < 0 || r.x + r.w > w || r.y < 0 || r.y + r.h > h) whole = false;
      }
    }
    if (!whole) out.push(k);
  });
  return out;
}

/** can a camera on a stage `world` big show any of view v, in either shape? (its middle anywhere the stage holds it) */
export function viewSeen(v: View, world: { width: number; height: number }): boolean {
  return SHAPES.some(({ w, h }) => {
    const span = (lo: number, hi: number) => (hi > lo ? [lo, hi] : [(lo + hi) / 2, (lo + hi) / 2]);
    const [x0, x1] = span(0, world.width - w), [y0, y1] = span(0, world.height - h);
    let sx = false, sy = false;
    for (let k = 0; k <= 20; k++) {
      const r = viewRect(v, { x: x0 + ((x1 - x0) * k) / 20, y: y0 + ((y1 - y0) * k) / 20, w, h });
      if (r.x < w && r.x + r.w > 0) sx = true;
      if (r.y < h && r.y + r.h > 0) sy = true;
    }
    return sx && sy;
  });
}

/** a direct level's views refused (lay.ts throws on any): art not in the catalog, where no camera can show it, or not whole from its
 *  stand (its `at`, else `exit`: the stage's) in both shapes */
export function viewFaults(views: readonly View[], world: { width: number; height: number }, exit?: { x: number; floor: number }): string[] {
  const out: string[] = [];
  for (const v of views) {
    const at = `view ${v.art} at x ${v.x}, y ${v.y}`;
    if (!VIEW_ART[v.art]) { out.push(`${at}: its art is not in the catalog (pieces/viewPiece.ts VIEW_ART: ${Object.keys(VIEW_ART).join(', ')})`); continue; }
    if (!(v.scale === undefined || (v.scale > 0 && v.scale <= 2))) out.push(`${at}: its scale ${v.scale} is not in (0, 2]`);
    if (!viewSeen(v, world)) { out.push(`${at}: no camera on this ${world.width} x ${world.height} stage can show it (its far parallax ${VIEW.par})`); continue; }
    const stand = v.at ?? exit;
    if (!stand) { out.push(`${at}: no stand (its \`at\`, or the stage's exit) to be seen from`); continue; }
    const cut = viewWhole(v, stand, world);
    if (cut.length) out.push(`${at}: not whole on the screen ${cut.map((k) => (k ? 'upright' : 'sideways')).join(' or ')} for every camera that keeps him in view at its stand x ${stand.x}, floor ${stand.floor} (viewWhole)`);
  }
  return out;
}

/** each painting hazed once at load (the far softening), by file; nothing until it has loaded */
const hazed: Record<string, CanvasImageSource> = {};
let started = false;
export function viewArtLoad(): void {
  if (started || typeof Image === 'undefined') return;
  started = true;
  for (const a of Object.values(VIEW_ART)) {
    const im = new Image();
    trackAtlas(im, url(a.file), () => { hazed[a.file] = haze(im); }, () => { started = false; }, () => { delete hazed[a.file]; started = false; });
  }
}
/** the painting with the far haze laid over it, inside its own shape, and its foot faded out to clear over its lowest VIEW.foot (made
 *  once: a canvas where there is one, else the painting itself) */
export function haze(im: HTMLImageElement): CanvasImageSource {
  if (typeof document === 'undefined') return im;
  const c = document.createElement('canvas');
  c.width = im.naturalWidth || im.width;
  c.height = im.naturalHeight || im.height;
  const g = c.getContext('2d');
  if (!g) return im;
  g.drawImage(im, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = VIEW.haze;
  g.fillRect(0, 0, c.width, c.height);
  // (its foot: cleared along a ramp from none at VIEW.foot of its height up from the foot to all of it at the foot, eased at both ends)
  const top = c.height * (1 - VIEW.foot), fade = g.createLinearGradient(0, top, 0, c.height);
  for (const t of [0, 0.25, 0.5, 0.75, 1]) fade.addColorStop(t, `rgba(0, 0, 0, ${(t * t * (3 - 2 * t)).toFixed(3)})`);
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = fade;
  g.fillRect(0, top, c.width, c.height - top);
  g.globalCompositeOperation = 'source-over';
  return c;
}
/** the tests set a painting straight in (a stand-in), or clear them */
export function setViewArtForTest(file: string | null, im: CanvasImageSource | null): void {
  if (!file) { for (const k of Object.keys(hazed)) delete hazed[k]; return; }
  if (im) hazed[file] = im;
  else delete hazed[file];
}

class ViewPiece implements StagePiece {
  readonly kind = 'view';
  readonly layers: readonly PieceLayer[] = ['far'];
  /** how far the look toward a view has turned (0..1), and the view it turns to */
  private look = 0;
  private toward: View | null = null;
  constructor(private readonly views: readonly View[]) {
    viewArtLoad();
  }
  step(dt: number, host: PieceHost): void {
    const p = host.player;
    const near = p.grounded ? this.views.find((v) => v.at && Math.abs(p.x - v.at.x) <= VIEW_LOOK.reach && Math.abs(p.y - v.at.floor) <= VIEW_LOOK.up) : undefined;
    if (near) this.toward = near;
    this.look = Math.max(0, Math.min(1, this.look + (near ? dt : -dt) / VIEW_LOOK.ease));
    if (!this.look || !this.toward) return;
    // (the box from him to the view's x, grown with the look, eased at both ends)
    const k = this.look * this.look * (3 - 2 * this.look), me = focusHero(p.x, p.y), tx = this.toward.x, side = Math.sign(tx - p.x) || 1;
    const at = this.toward.at!;
    if (side > 0) me.x0 = Math.min(me.x0, at.x - VIEW_LOOK.back);
    else me.x1 = Math.max(me.x1, at.x + VIEW_LOOK.back);
    host.frame({ x0: Math.min(me.x0, me.x0 + (tx - me.x0) * k), x1: Math.max(me.x1, me.x1 + (tx - me.x1) * k), y0: me.y0, y1: me.y1 });
  }
  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost): void {
    const cam = host.view;
    for (const v of this.views) {
      const a = VIEW_ART[v.art], pic = a && hazed[a.file];
      if (!pic) continue;
      const r = viewRect(v, cam);
      if (r.x > cam.w || r.x + r.w < 0 || r.y > cam.h || r.y + r.h < 0) continue;
      ctx.drawImage(pic, r.x, r.y, r.w, r.h);
    }
  }
}

export const VIEW_PIECE: PieceKind = {
  id: 'view',
  start(stage: GeneratedStage): StagePiece | null {
    return stage.views?.length ? new ViewPiece(stage.views) : null;
  },
};
