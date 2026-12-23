/**
 * w5DareLook — how 5-5's pieces look (ENG-W5F; their rules are w5Dare.ts, run by pieces/darePiece.ts): the golden orchid post in each of its
 * states, the orchid on its way to his satchel (or back), the teapot and its steam, the hanging baskets.
 *
 * EVERY FRAME GOES THROUGH ONE LOOKUP, `drawDare(name)`: when the painted atlas lands (ART-W5C), `DARE_ATLAS` gets its image and its frames
 * by these names and each stand-in below is deleted; nothing else changes. Until then a frame is a STAND-IN put together from art already
 * in the game (World 5's trunk, orchids and teapot, the kit's basket and rope), each at the size the piece needs beside Pokey (89 px).
 * Baked once where it is re-coloured or cut; nothing here makes a gradient or a filter per frame.
 */
import { drawFx, fxFrame } from './bossFx.ts';
import { GLIDE } from './glide.ts';
import { shownStem } from './paintedBackdrops.ts';
import { drawKitArt, kitArtReady } from './puzzleArt.ts';
import { layRope, ropeKitImage, warmRopeKit } from './ropeArt.ts';
import { ROPE_KIT } from './ropeKitData.ts';
import { drawW5, w5ArtReady, type W5Piece } from './w5Art.ts';
import { W5_FRAMES } from './w5PropsData.ts';
import { LIGHT_STEM } from './w5LightRow.ts';
import { BASKET, lidHop, steamAt, type Basket, type Post, type PostState, type Steam, type SteamState } from './w5Dare.ts';

/** every frame of these pieces: its drawn size (world px), as asked of the art lane; its foot is its bottom middle unless said */
export const DARE_FRAMES = {
  /** the post before he reaches it, saved, taken on Easy (a bud left), taken, and the wilted one before he plants */
  orchidPost: { w: 96, h: 128 }, orchidPostLit: { w: 96, h: 128 }, orchidPostBud: { w: 96, h: 128 }, orchidPostWilt: { w: 96, h: 128 }, orchidPostAsleep: { w: 96, h: 128 },
  /** the picked orchid alone (its middle at the point) */
  goldBloom: { w: 44, h: 44 },
  /** the giant teapot and its lid (the lid's foot on the pot's rim) */
  steamPot: { w: 200, h: 152 }, steamPotLid: { w: 90, h: 42 },
  /** a basket: the point is the middle of its rim, where he stands */
  orchidBasket: { w: BASKET.w, h: 205 },
} as const;
export type DareFrame = keyof typeof DARE_FRAMES;
/** the pot's spout tip from its foot's middle, and its lid's seat (px; the painted frame brings its own) */
export const POT_FIT = { tipX: 95, tipY: 105, lidX: -4, lidY: 112 } as const;
/** the post's bloom: its middle over the post's foot (px): where an orchid flies from and to */
export const BLOOM_UP = 120;

/** start loading everything the stand-ins are made of */
export function warmDareArt(): void {
  w5ArtReady();
  kitArtReady();
  warmRopeKit();
}

// ───────────────────────────── baked stand-ins ─────────────────────────────

const baked = new Map<string, HTMLCanvasElement>();
/** a World 5 piece baked at its own size: re-coloured to `tint` (its own light and dark kept), or a cut of it (rows y0..y1, columns x0..x1) */
function bake(key: string, n: W5Piece, o: { tint?: string; cut?: [number, number, number, number]; fade?: number; hole?: [number, number, number, number] }): HTMLCanvasElement | null {
  const had = baked.get(key);
  if (had) return had;
  if (typeof document === 'undefined' || !w5ArtReady()) return null;
  const f = W5_FRAMES[n], [x0, y0, x1, y1] = o.cut ?? [0, 0, f.w, f.h];
  const c = document.createElement('canvas');
  c.width = x1 - x0;
  c.height = y1 - y0;
  const g = c.getContext('2d');
  if (!g) return null;
  const put = () => drawW5(g, n, f.w / 2 - x0, f.h - y0, f.w);
  if (!put()) return null;
  if (o.tint) {
    g.globalCompositeOperation = 'color';
    g.globalAlpha = o.fade ?? 1;
    g.fillStyle = o.tint;
    g.fillRect(0, 0, c.width, c.height);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'destination-in';
    put();
  }
  if (o.hole) g.clearRect(o.hole[0] - x0, o.hole[1] - y0, o.hole[2] - o.hole[0], o.hole[3] - o.hole[1]);
  baked.set(key, c);
  return c;
}
/** a soft round breath of steam, baked once: no edge anywhere */
function breathPuff(): HTMLCanvasElement | null {
  const had = baked.get('breath');
  if (had) return had;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 96;
  const g = c.getContext('2d');
  if (!g) return null;
  const r = g.createRadialGradient(48, 48, 2, 48, 48, 48);
  r.addColorStop(0, 'rgba(255,250,244,0.95)');
  r.addColorStop(0.45, 'rgba(255,244,238,0.5)');
  r.addColorStop(1, 'rgba(255,240,240,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 96, 96);
  baked.set('breath', c);
  return c;
}
/** the plume's half-width at `v` of the way up (0 the spout, 1 its top), in widths of the lifting column: narrow at the spout, the whole column wide before half
 *  way, and a little past it at the top; swelling and drawing in as it goes, so its sides are never two straight lines */
const plumeHalf = (v: number): number => { const e = Math.min(1, v / 0.44); return (0.06 + 0.39 * e * (1.6 - 0.6 * e) + 0.1 * Math.max(0, v - 0.44)) * (1 + 0.13 * Math.sin(v * 17) * e); };
/** how thick it is there: full from just over the spout, thinning all through its upper half, nothing at the top */
const plumeThick = (v: number): number => Math.min(1, 0.7 + v * 4) * Math.min(1, Math.max(0, (1 - v) / 0.5)) ** 0.7;
/** the plume baked this wide (the column's width is `w` of it) and tall */
const PLUME = { cw: 244, w: 168, ch: 288, foot: 18, head: 38 } as const;
/**
 * the steam's BODY, baked once: a PLUME of soft round billows heaped on each other, narrow at the spout, wider and thinner as it climbs, gone at its
 * top; its sides are the billows' own, never a line. Stretched to the column's own width and height (the lead, 12-22: a straight stretched
 * column with a crown read as a box)
 */
function steamBody(): HTMLCanvasElement | null {
  const had = baked.get('body');
  if (had) return had;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = PLUME.cw;
  c.height = PLUME.ch;
  const g = c.getContext('2d');
  if (!g) return null;
  const rows = 34, puff = breathPuff();
  if (!puff) return null;
  for (let k = 0; k < rows; k++) {
    const v = k / (rows - 1), half = plumeHalf(v) * PLUME.w, y = PLUME.ch - PLUME.foot - v * (PLUME.ch - PLUME.foot - PLUME.head);
    // (a row's billows: one each side, out and in by turns so the side swells and dips, and one in the core that wanders)
    for (const [side, size, thick] of [[-1, 0.62, 0.2], [1, 0.62, 0.2], [0, 0.85, 0.2]] as const) {
      const wob = Math.sin(k * 1.35 + side * 2.3), r = Math.max(11, half * size * (1 + 0.3 * wob));
      const x = PLUME.cw / 2 + side * Math.max(0, half - r * 0.55) * (0.95 + 0.16 * wob) + (side ? 0 : Math.sin(k * 0.9) * half * 0.3);
      g.globalAlpha = thick * plumeThick(v);
      g.drawImage(puff, x - r, y - r * 0.85, 2 * r, 1.7 * r);
    }
  }
  baked.set('body', c);
  return c;
}
/** the plume's own shape in a cool mauve, for behind it in the gold light, baked once */
function steamShade(): HTMLCanvasElement | null {
  const had = baked.get('bodyShade'), body = had ? null : steamBody();
  if (had) return had;
  if (!body) return null;
  const c = document.createElement('canvas');
  c.width = body.width;
  c.height = body.height;
  const g = c.getContext('2d');
  if (!g) return null;
  g.drawImage(body, 0, 0);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = '#6f6f96';
  g.fillRect(0, 0, c.width, c.height);
  baked.set('bodyShade', c);
  return c;
}
/** one billow that climbs the plume, baked once: a lumpy heap of soft rounds, lit from over it, no edge anywhere */
function steamBillow(): HTMLCanvasElement | null {
  const had = baked.get('billow');
  if (had) return had;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d'), puff = breathPuff();
  if (!g || !puff) return null;
  // (its underside first, a soft mauve shade a little lower, so each heap stands off the one behind it, and the steam off a pale gold sky as it
  //  does off the night; then its lit rounds)
  const under = g.createRadialGradient(64, 80, 4, 64, 80, 46);
  under.addColorStop(0, 'rgba(152,136,168,0.5)');
  under.addColorStop(0.55, 'rgba(152,136,168,0.28)');
  under.addColorStop(1, 'rgba(152,136,168,0)');
  g.fillStyle = under;
  g.fillRect(0, 0, 128, 128);
  for (const [x, y, r, a] of [[64, 56, 38, 0.6], [40, 60, 26, 0.62], [88, 56, 28, 0.62], [56, 38, 26, 0.8], [78, 37, 22, 0.75], [27, 69, 17, 0.4], [102, 68, 17, 0.4]] as const) {
    g.globalAlpha = a;
    g.drawImage(puff, x - r, y - r, 2 * r, 2 * r);
  }
  baked.set('billow', c);
  return c;
}
/** the light the steam stands in: the sky on show now (as w5FeastArt.ts asks it) */
const WORLD = 5;
const skyLight = (): 'sun' | 'moon' => (shownStem(WORLD) === LIGHT_STEM.moon ? 'moon' : 'sun');
/** a rising curl's canvas (px), its width in the world, and the ribbon's half-width at its fattest (px of the canvas) */
const CURL = { cw: 184, ch: 300, w: 92, fat: 17, rim: 8 } as const;
/**
 * the three curls: how far each has turned from straight up (rad) at `u` of its length. The first leans and rolls over into an open hook; the second is
 * a loose S that never closes; the third leans the other way and opens the other way, wide
 */
const CURL_TURN: readonly ((u: number) => number)[] = [
  (u) => 0.5 * Math.cos(u * 7) * (1 - u) + (u > 0.5 ? 4.3 * ((u - 0.5) / 0.5) ** 1.4 : 0),
  (u) => 0.95 * Math.sin(u * 7.4 + 0.5) + (u > 0.72 ? 1.5 * ((u - 0.72) / 0.28) ** 1.5 : 0),
  (u) => -0.62 * Math.cos(u * 5.4) - (u > 0.46 ? 3.1 * ((u - 0.46) / 0.54) ** 1.25 : 0),
];
/** its two tones: the pale middle and the rim that sets it off the sky, in the sun's light and by the moon */
const CURL_TONE = { sun: ['255,246,232', '140,108,88'], moon: ['214,218,236', '92,104,148'] } as const;
/**
 * RISING AIR, baked once: a RIBBON of steam, fat in its middle, thinning to nothing at its foot and fine at its tip, soft all along its edge, pale
 * inside a faint rim; its foot melts into the billow it came out of (the lead, 12-22: on gold he must see at a glance that air rises there;
 * and one thin even line, the same hook four times, read as wire)
 */
function steamCurl(shape: number, light: keyof typeof CURL_TONE): HTMLCanvasElement | null {
  const key = `curl${shape}${light}`, had = baked.get(key);
  if (had) return had;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = CURL.cw;
  c.height = CURL.ch;
  const g = c.getContext('2d');
  if (!g) return null;
  // (the curl's line, walked from its foot and fitted to the canvas)
  const n = 260, pts: Array<{ x: number; y: number }> = [];
  for (let i = 0, x = 0, y = 0; i <= n; i++) {
    pts.push({ x, y });
    x += Math.sin(CURL_TURN[shape](i / n));
    y -= Math.cos(CURL_TURN[shape](i / n));
  }
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y), l = Math.min(...xs), r = Math.max(...xs), t = Math.min(...ys), b = Math.max(...ys), edge = CURL.fat + CURL.rim + 2;
  const k = Math.min((CURL.cw - 2 * edge) / (r - l), (CURL.ch - 2 * edge) / (b - t)), left = (CURL.cw - k * (r - l)) / 2;
  // (whole ribbons laid one inside the other, wide to narrow, each a thin veil: the rim's tone outside, the pale one inside, and no edge anywhere)
  const whole = document.createElement('canvas'), w = whole.getContext('2d'), veils = 14, rims = 5;
  if (!w) return null;
  whole.width = CURL.cw;
  whole.height = CURL.ch;
  for (let v = 0; v < veils; v++) {
    const pale = v >= rims, wide = pale ? CURL.fat * (1 - (0.75 * (v - rims)) / (veils - rims)) : CURL.fat + CURL.rim * (1 - v / rims);
    w.clearRect(0, 0, CURL.cw, CURL.ch);
    w.fillStyle = `rgb(${CURL_TONE[light][pale ? 0 : 1]})`;
    pts.forEach((p, i) => {
      const half = wide * Math.sin(Math.PI * (0.02 + 0.95 * (i / n) ** 0.9)) ** 1.1;
      if (half < 0.4) return;
      w.beginPath();
      w.arc(left + (p.x - l) * k, edge + (p.y - t) * k, half, 0, Math.PI * 2);
      w.fill();
    });
    g.globalAlpha = pale ? 0.2 : 0.14;
    g.drawImage(whole, 0, 0);
  }
  g.globalAlpha = 1;
  // (its foot melts away: nothing at the very end, whole by half way up)
  const melt = g.createLinearGradient(0, CURL.ch - edge, 0, CURL.ch * 0.45);
  melt.addColorStop(0, 'rgba(0,0,0,0)');
  melt.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-in';
  g.fillStyle = melt;
  g.fillRect(0, 0, CURL.cw, CURL.ch);
  baked.set(key, c);
  return c;
}
/** a small leaf the steam blows: World 5's own green, a dark rim, a pale rib; baked once */
function blownLeaf(): HTMLCanvasElement | null {
  const had = baked.get('blownLeaf');
  if (had) return had;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 80;
  c.height = 44;
  const g = c.getContext('2d');
  if (!g) return null;
  g.beginPath();
  g.moveTo(5, 25);
  g.quadraticCurveTo(28, -4, 74, 18);
  g.quadraticCurveTo(42, 52, 5, 25);
  const tone = g.createLinearGradient(0, 4, 0, 40);
  tone.addColorStop(0, '#a9c65a');
  tone.addColorStop(1, '#55803a');
  g.fillStyle = tone;
  g.fill();
  g.lineWidth = 4;
  g.lineJoin = 'round';
  g.strokeStyle = '#2f3b22';
  g.stroke();
  g.beginPath();
  g.moveTo(10, 25);
  g.quadraticCurveTo(38, 14, 64, 19);
  g.lineWidth = 2.5;
  g.strokeStyle = '#dceba0';
  g.stroke();
  baked.set('blownLeaf', c);
  return c;
}
/** the steam and its curls baked while a stage with a pot loads, in that stage's light (never on a frame of play: together they took over 100 ms) */
export function warmSteam(): void {
  steamBody();
  steamShade();
  steamBillow();
  blownLeaf();
  CURL_TURN.forEach((_, i) => steamCurl(i, skyLight()));
}
/** the kit's painted rope, ten tiles in one strip, so a long rope is one or two draws */
function ropeStrip(): HTMLCanvasElement | null {
  const had = baked.get('rope'), im = had ? null : ropeKitImage();
  if (had) return had;
  if (!im || typeof document === 'undefined') return null;
  const T = ROPE_KIT.tile, c = document.createElement('canvas');
  c.width = T.w * 10;
  c.height = T.h;
  const g = c.getContext('2d');
  if (!g) return null;
  for (let i = 0; i < 10; i++) g.drawImage(im, T.x, T.y, T.w, T.h, i * T.w, 0, T.w, T.h);
  baked.set('rope', c);
  return c;
}
/** an image with the middle of its foot at (x, bottom), `w` wide */
function stamp(ctx: CanvasRenderingContext2D, im: HTMLCanvasElement | null, x: number, bottom: number, w: number, o: { rot?: number; alpha?: number; mid?: boolean } = {}): boolean {
  if (!im) return false;
  const h = (w * im.height) / im.width;
  ctx.save();
  ctx.translate(x, bottom);
  if (o.rot) ctx.rotate(o.rot);
  if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
  ctx.drawImage(im, -w / 2, o.mid ? -h / 2 : -h, w, h);
  ctx.restore();
  return true;
}

/** the painted pot's lid in its own px (columns, rows): left out of the pot, drawn on its own */
const LID: [number, number, number, number] = [46, 0, 126, 35];
const GOLD = '#f2a81d', ASLEEP = '#8b8778';
const POST_H = 88, POST_W = 100;
/**
 * THE GOLDEN ORCHID: the dare itself, so it is the first thing seen on a screen full of painted flowers, by day and at dusk (the lead, 12-22): the
 * full-faced bloom with its own ink edge, as wide as Pokey is tall, deep gold, on a mossy stump with roots, and `amber` behind it
 */
const gold = () => bake('gold', 'orchidPink2', { tint: GOLD });
/** the stump, awake or asleep */
const post = (ctx: CanvasRenderingContext2D, x: number, y: number) => drawW5(ctx, 'mossRoot', x, y + 5, POST_W);
const sleeping = () => bake('postAsleep', 'mossRoot', { tint: ASLEEP, fade: 0.85 });
/** the light of its own the golden orchid gives, baked once: pale at its heart and deep amber round that, so it is seen on a pale gold sky as well as at dusk */
function amber(): HTMLCanvasElement | null {
  const had = baked.get('amber');
  if (had) return had;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 192;
  const g = c.getContext('2d');
  if (!g) return null;
  const r = g.createRadialGradient(96, 96, 10, 96, 96, 96);
  r.addColorStop(0, 'rgba(255,240,170,0.95)');
  r.addColorStop(0.42, 'rgba(255,196,60,0.72)');
  r.addColorStop(0.62, 'rgba(226,120,20,0.42)');
  r.addColorStop(1, 'rgba(206,92,20,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 192, 192);
  baked.set('amber', c);
  return c;
}
/** the stand-ins, by frame name (each deleted as its painted frame lands) */
const STAND_IN: Record<DareFrame, (ctx: CanvasRenderingContext2D, x: number, y: number, o: { k: number; rot: number; flip: boolean }) => boolean> = {
  orchidPost: (ctx, x, y, o) => stamp(ctx, amber(), x, y - BLOOM_UP, 190, { mid: true }) && post(ctx, x, y) && stamp(ctx, gold(), x, y - BLOOM_UP, 92 * o.k, { rot: o.rot, mid: true }),
  orchidPostLit: (ctx, x, y, o) => stamp(ctx, amber(), x, y - BLOOM_UP, 270, { mid: true }) && post(ctx, x, y) && stamp(ctx, gold(), x, y - BLOOM_UP, 104 * o.k, { rot: o.rot, mid: true }),
  orchidPostBud: (ctx, x, y) => stamp(ctx, amber(), x, y - BLOOM_UP + 14, 120, { mid: true }) && post(ctx, x, y) && stamp(ctx, bake('bud', 'orchidClosed', { tint: GOLD }), x, y - POST_H + 10, 34),
  orchidPostWilt: (ctx, x, y) => stamp(ctx, sleeping(), x, y + 5, POST_W) && stamp(ctx, bake('dry', 'orchidClosed', { tint: ASLEEP }), x + 26, y - POST_H + 13, 24, { rot: 2.3 }),
  orchidPostAsleep: (ctx, x, y) => stamp(ctx, sleeping(), x, y + 5, POST_W) && stamp(ctx, bake('sprout', 'orchidClosed', { tint: ASLEEP }), x - 8, y - POST_H + 10, 26, { rot: -1.7 }),
  goldBloom: (ctx, x, y, o) => stamp(ctx, gold(), x, y, 60 * o.k, { rot: o.rot, mid: true }),
  steamPot: (ctx, x, y, o) => cutPot(ctx, 'pot', [0, 0, 178, 135], x, y, o.flip, o.rot, 0),
  steamPotLid: (ctx, x, y, o) => cutPot(ctx, 'lid', LID, x, y, o.flip, o.rot, 1),
  orchidBasket: (ctx, x, y, o) => {
    // (the kit's hanging basket: its front rim is 113 of its 174 rows down, and he stands on it)
    const w = BASKET.w * o.k, h = (w * 174) / 102;
    if (!drawKitArt(ctx, 'basket', x, y + h * (1 - 113 / 174), { w, h })) return false;
    for (const [dx, dy, s] of [[-0.34, 16, 30], [-0.02, 26, 36], [0.32, 15, 32]] as const) drawW5(ctx, 'orchidIcon', x + dx * w, y + dy + s, s);
    return true;
  },
};
/** the teapot's body, or its lid (cut from the same painting, so the lid can rattle on its own) */
function cutPot(ctx: CanvasRenderingContext2D, key: string, cut: [number, number, number, number], x: number, y: number, flip: boolean, rot: number, lid: 0 | 1): boolean {
  const im = bake(key, 'teapot2', { cut, ...(lid ? {} : { hole: LID }) });
  if (!im) return false;
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  stamp(ctx, im, 0, lid ? 0 : 3, ((cut[2] - cut[0]) * DARE_FRAMES.steamPot.w) / 178, { rot });
  ctx.restore();
  return true;
}

/** THE ONE LOOKUP: draw a frame by its name with its foot (or its own point) at (x, y); `k` grows it, `rot` leans it. False until loaded */
export function drawDare(ctx: CanvasRenderingContext2D, name: DareFrame, x: number, y: number, o: { k?: number; rot?: number; flip?: boolean } = {}): boolean {
  return STAND_IN[name](ctx, x, y, { k: o.k ?? 1, rot: o.rot ?? 0, flip: !!o.flip });
}

// ───────────────────────────── the pieces ─────────────────────────────

/** the frame a post shows */
export const postFrame = (p: Pick<Post, 'wilted'>, s: Pick<PostState, 'phase'>, saved: boolean): DareFrame =>
  s.phase === 'planted' ? 'orchidPostLit' : s.phase === 'bud' ? 'orchidPostBud' : s.phase === 'bare' ? (p.wilted ? 'orchidPostAsleep' : 'orchidPostWilt') : saved ? 'orchidPostLit' : 'orchidPost';

/** a post: its frame, its bloom leaning to him and swelling as he holds, and sparks gathering on it (`side`: where he stands) */
export function drawPost(ctx: CanvasRenderingContext2D, p: Post, s: PostState, saved: boolean, side: number, t: number): void {
  const h = s.hold, sway = Math.sin(t * 1.9 + p.x * 0.01) * 0.05;
  drawDare(ctx, postFrame(p, s, saved), p.x, p.y, { k: 1 + 0.16 * h + (h > 0 ? 0.03 * Math.sin(t * 22) : 0), rot: sway + side * 0.28 * h });
  if (h > 0) {
    // (the pull: sparks closing in on the bloom as the hold fills)
    for (let i = 0; i < 5; i++) {
      const a = i * 1.257 + t * 2.4, r = 46 * (1 - h) + 14;
      drawFx(ctx, fxFrame('spark', (t * 1.7 + i * 0.2) % 1), p.x + Math.cos(a) * r, p.y - BLOOM_UP + Math.sin(a) * r, 16 + 16 * h, { alpha: 0.4 + 0.6 * h });
    }
  } else if (saved && (s.phase === 'whole' || s.phase === 'planted' || s.phase === 'bud')) {
    drawFx(ctx, fxFrame('spark', (t * 0.8 + p.x * 0.013) % 1), p.x + 20 * Math.sin(t * 0.9), p.y - BLOOM_UP - 30, 26, { alpha: 0.75 });
  }
}

/** an orchid on its way (`u` 0..1) from (x0, y0) to (x1, y1), over an arc, trailing gold */
export function drawBloomFlight(ctx: CanvasRenderingContext2D, u: number, x0: number, y0: number, x1: number, y1: number, t: number, ghost = false): void {
  if (ghost) {
    // (THE DARE SHOWN, no word: standing by it he sees a pale orchid go the way it would go, and fade as it gets there)
    const e = u * u * (3 - 2 * u), x = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e - Math.sin(Math.PI * e) * 34;
    ctx.save();
    ctx.globalAlpha *= 0.72 * Math.min(1, u * 5) * Math.min(1, (1 - u) * 4);
    drawDare(ctx, 'goldBloom', x, y, { k: 1.1 - 0.55 * e });
    ctx.restore();
    return;
  }
  const at = (v: number) => ({ x: x0 + (x1 - x0) * v, y: y0 + (y1 - y0) * v - Math.sin(Math.PI * v) * 64 });
  for (let i = 1; i <= 4; i++) {
    const v = u - i * 0.07;
    if (v <= 0) continue;
    const q = at(v);
    drawFx(ctx, fxFrame('spark', (t * 2 + i * 0.23) % 1), q.x, q.y, 26 - i * 4, { alpha: 0.9 - i * 0.18 });
  }
  const q = at(u);
  drawDare(ctx, 'goldBloom', q.x, q.y, { k: 1 - 0.45 * u, rot: u * 5 });
}

/** the orchids he carries, peeping out of his satchel (its mouth at (x, y)): the painted flower, small, fanned into a bunch, nodding as he runs */
export function drawBunch(ctx: CanvasRenderingContext2D, x: number, y: number, n: number, facing: number, vx: number, t: number): void {
  for (let i = 0; i < n; i++) {
    // (two, then a third over them, and so on: a bunch, never a row)
    const row = Math.floor(i / 2), side = i % 2 ? 1 : -1, one = n % 2 === 1 && i === n - 1;
    const nod = Math.sin(t * (Math.abs(vx) > 40 ? 13 : 2.2) + i * 1.3) * (Math.abs(vx) > 40 ? 0.16 : 0.06);
    drawDare(ctx, 'goldBloom', x - facing * (2 + 1.5 * row) + (one ? 0 : side * 7), y - 1 - row * 9 - (i % 2) * 2, { k: 0.36, rot: nod + (one ? 0 : side * 0.3) });
  }
}

/** steam's painted puffs, warm white (the garden is pale gold: a rose shade under each keeps its edge readable) */
const PUFF = ['#fffaf2', '#ffe9ef'] as const;
/** a teapot and its steam: the lid rattling before a pour, the column to the height it lifts to now, thinning as it warns */
export function drawSteamPot(ctx: CanvasRenderingContext2D, s: Steam, st: SteamState, light: keyof typeof CURL_TONE = skyLight()): void {
  const a = steamAt(s, st.t), t = st.t, dir = s.flip ? -1 : 1;
  const px = s.x - dir * POT_FIT.tipX, tip = s.floor - POT_FIT.tipY;
  const shake = a.phase === 'rattle' ? 0.35 + 0.65 * a.u : a.phase === 'pour' || a.phase === 'steady' ? 0.16 : a.phase === 'thin' ? 0.3 * a.u : 0;
  if (a.k > 0.02) {
    // (one plume: a baked heap of billows, narrow at the spout, the lifting column's whole width before half way, thinning to nothing at the very
    //  height it carries him to; and billows climbing it, growing and fading as they go, so it rolls. No line, no flat top, no inked edge:
    //  steam is air, and an outlined puff reads as something to stand on)
    const w = s.x1 - s.x0, top = Math.min(a.top - 14 * st.puff, tip - 20), span = tip - top;
    const body = steamBody(), kx = w / PLUME.w, sway = 5 * Math.sin(t * 1.3);
    const sun = light === 'sun', dim = sun ? steamShade() : null;
    if (body) {
      const ky = (span + 8) / (PLUME.ch - PLUME.foot - PLUME.head);
      ctx.save();
      // (in the gold light the sky is as pale as steam: a cool mauve shade of the same plume, wider, behind it, and the white stands off it)
      if (dim) {
        ctx.globalAlpha *= 0.55 * a.k;
        ctx.drawImage(dim, s.x - (PLUME.cw / 2) * kx * 1.16 + sway * 0.5, tip - (PLUME.ch - PLUME.foot) * ky - 6, PLUME.cw * kx * 1.16, PLUME.ch * ky);
        ctx.globalAlpha /= 0.55 * a.k;
      }
      ctx.globalAlpha *= (sun ? 1 : 0.72) * a.k;
      ctx.drawImage(body, s.x - (PLUME.cw / 2) * kx + sway * 0.5, tip - (PLUME.ch - PLUME.foot) * ky, PLUME.cw * kx, PLUME.ch * ky);
      ctx.restore();
    }
    const billow = steamBillow(), n = a.phase === 'thin' || a.phase === 'sink' ? 5 : 8;
    for (let i = 0; i < n; i++) {
      const v = (t * 0.32 + i / n) % 1, half = plumeHalf(v) * w, lane = (((i * 5) % 9) - 4) / 4;
      const size = Math.max(26, half * 1.3) * (1 + 0.22 * Math.sin(i * 2.7));
      stamp(ctx, billow, s.x + lane * Math.max(0, half - size * 0.26) + Math.sin(t * 1.6 + i * 1.9) * 8 * v + sway * v, tip - (span + 10) * v, size, { mid: true, rot: Math.sin(i * 4.1 + t * 0.5) * 0.5, alpha: a.k * 0.6 * Math.min(1, 0.3 + v * 12) * plumeThick(v) });
    }
    // (RISING AIR: three curls climbing it at the very speed the lift carries him, from the spout to where the lift ends now, and no higher, up
    //  its two sides by turns, clear of him as he rides and of the petals hung in its middle. Their path is the pot's tallest, so a column that swells or
    //  eases never makes one jump. `born`: which curl this is since the pot's clock began: each takes the next shape and the other side)
    const run = s.floor - s.high, tall = (CURL.w * CURL.ch) / CURL.cw;
    for (let i = 0; i < 3; i++) {
      const gone = t * GLIDE.liftMax + (i * run) / 3, up = gone % run, y = s.floor - up, room = y - a.top, born = 3 * Math.floor(gone / run) - i + 3;
      // (it unrolls out of the spout, its foot there till it is whole, and then climbs free)
      const size = Math.min(1, (tip + 14 - y) / tall);
      if (size <= 0.1 || room <= 0) continue;
      const curl = steamCurl(born % CURL_TURN.length, light), side = born % 2 ? 1 : -1;
      ctx.save();
      ctx.translate(s.x + side * w * 0.34 * (0.3 * size + 0.7 * Math.max(0, Math.min(1, (tip + 14 - y - tall) / 80))), y);
      ctx.scale(size, size);
      ctx.globalAlpha *= (light === 'moon' ? 0.7 : 0.9) * a.k * Math.min(1, size * 2.5) * Math.min(1, room / 70);
      if (curl) ctx.drawImage(curl, -CURL.w / 2, 0, CURL.w, tall);
      ctx.restore();
    }
    // (WHAT IT CARRIES: small leaves riding it from the spout to the very height it lifts to now, at the speed it lifts him, turning as they go and
    //  thrown out at the top: the wind is seen by what it blows, in any light)
    for (let i = 0; i < 7; i++) {
      const gone = t * GLIDE.liftMax + (i * run) / 7 + 37 * i, up = gone % run, y = s.floor - up, born = Math.floor(gone / run) + i * 3, room = y - a.top;
      if (y > tip || room <= 0) continue;
      const lane = ((born * 7) % 9) / 4 - 1, out = Math.max(0, 1 - room / 90);
      stamp(ctx, blownLeaf(), s.x + lane * w * 0.36 * Math.min(1, (tip - y) / 110) + 13 * Math.sin(t * 2.6 + i * 2.1) + Math.sign(lane || 1) * 46 * out * out, y, 36, { mid: true, rot: t * (i % 2 ? 2.4 : -2.1) + i, alpha: a.k * Math.min(1, (tip - y) / 40) * (1 - out * out) });
    }
    // (and off its head two breaths curling away to nothing: it goes on as air)
    for (let i = 0; i < 2; i++) {
      const v = (t * 0.45 + i / 2) % 1;
      stamp(ctx, billow, s.x + (i ? 1 : -1) * w * (0.14 + 0.16 * v) + 10 * Math.sin(t * 1.5 + i * 2), top + 26 - 58 * v, w * (0.3 + 0.2 * v), { mid: true, rot: v * (i ? 0.9 : -0.9), alpha: 0.34 * a.k * Math.min(1, v * 4) * (1 - v) });
    }
  }
  // (SOON: the lid jumps clean off its seat, tipping left then right, higher and quicker each time; the whole pot rocks; and on every hop a
  //  puff bursts from the spout, bigger each time, before any steam pours: seen from a phone's length away, with the sound off)
  const hopping = a.phase === 'rattle' ? lidHop(a.u) : null;
  const up = hopping ? Math.sin(Math.PI * hopping.q) * (16 + 5 * hopping.n) : Math.abs(Math.sin(t * 26)) * 10 * shake;
  const tip2 = hopping ? (hopping.n % 2 ? 1 : -1) * Math.sin(Math.PI * hopping.q) * 0.34 : Math.sin(t * 31) * 0.14 * shake;
  drawDare(ctx, 'steamPot', px, s.floor, { flip: dir < 0, rot: hopping ? (hopping.n % 2 ? 1 : -1) * Math.sin(Math.PI * hopping.q) * 0.035 : 0 });
  drawDare(ctx, 'steamPotLid', px + dir * POT_FIT.lidX, s.floor - POT_FIT.lidY - up, { flip: dir < 0, rot: tip2 });
  // (the rattle's own little puffs from under the lid and at the spout: seen with the sound off)
  if (hopping) {
    const { n, q } = hopping, big = 34 + 13 * n;
    stamp(ctx, breathPuff(), s.x + 6 * q, tip - 12 - (26 + 14 * n) * q, big * (0.8 + 0.9 * q), { mid: true, alpha: 0.95 * (1 - q * q) });
    drawFx(ctx, fxFrame('dust', 0.1 + 0.45 * q), s.x + 4 * q, tip - 10 - (30 + 14 * n) * q, big * (0.7 + 0.5 * q), { alpha: 0.9 * (1 - q * q), flipX: n % 2 === 1, recolor: PUFF[0] });
    stamp(ctx, breathPuff(), px + dir * POT_FIT.lidX, s.floor - POT_FIT.lidY - 4, 60 + 26 * q, { mid: true, alpha: 0.75 * Math.sin(Math.PI * q) });
  }
}

/** a hanging basket: its rope up out of sight and the basket, dipping a little under him (`dip` px, drawn only) */
export function drawBasket(ctx: CanvasRenderingContext2D, b: Basket, dip: number, viewTop: number, t: number): void {
  const k = b.w / BASKET.w, y = b.y + dip + Math.sin(t * 1.1 + b.x) * 1.2;
  const knot = y - 131 * k, im = ropeStrip();
  if (im && knot > viewTop - 20) layRope(ctx, im, [[b.x, Math.max(viewTop - 30, knot - 900)], [b.x, knot]], 9, { ...ROPE_KIT.tile, x: 0, y: 0, w: im.width });
  drawDare(ctx, 'orchidBasket', b.x, y, { k });
}
