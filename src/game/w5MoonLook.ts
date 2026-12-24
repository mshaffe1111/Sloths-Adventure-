/**
 * w5MoonLook — how the moon steps look (ENG-W5H; rules and run: w5Moon.ts). Every painted thing comes through ONE lookup (MOON_ART, art()):
 * each name says its size in the game and, until ART-W5C's frames land, which painting already in the game stands in for it. A painted
 * frame drops in by its name; nothing else here changes.
 *
 * Each picture is made ONCE (tone, crop, a foot that fades), then drawn with one drawImage a frame. The light is soft glow only.
 */
import { stampSoft } from './softStamp.ts';
import { drawFx } from './bossFx.ts';
import { FLICKER_CLIPS } from './flickerClips.ts';
import { FLICKER_ANIM_FPS, FLICKER_ANIM_H, FLICKER_SEQ } from './flickerAnimData.ts';
import { MOONFLOWER, MOONFLOWER_URL, moonflowerReady, moonflowerSheet, onMoonflowerGone } from './w5MoonArt.ts';
import { trackAtlas } from './atlasLoader.ts';
import { w5ArtReady, drawW5, drawW5Box } from './w5Art.ts';
import { fillTile, groundSheetImage, SOIL_TILE, warmGround } from './groundPaint.ts';
import { drawHungSilk } from './hungSilk.ts';
import { barkAt } from './w5LightLook.ts';
import type { LightStop } from './w5LightRow.ts';
import { type Breath, FOLLOW5, followDir, MAY_GO, MOON5_STEP, turnOf, type Moon, type MoonStep, type W5Moon } from './w5Moon.ts';
import { drawPetal } from './petalSprites.ts';

const LOTUS_URL = new URL('../assets/w2-1115/w2-crown-open.webp', import.meta.url).href;
let lotus: HTMLImageElement | null = null, lotusReady = false;
function load(): void {
  if (typeof Image === 'undefined') return;
  if (!lotus) {
    const im = new Image();
    lotus = im;
    trackAtlas(im, LOTUS_URL, () => { lotusReady = true; }, () => { lotus = null; }, () => { lotus = null; lotusReady = false; baked.clear(); });
  }
  moonflowerReady();
  w5ArtReady();
}
/** start the pictures (the piece's start, stagePreload). `dark`: one of the flowers is a dark one, the only kind Flicker comes to, and there he only
 *  glows: just that clip of his is kept (creatureAnim.ts only) */
export function warmMoonArt(dark: boolean): void {
  load();
  if (dark) FLICKER_CLIPS.only(['glow']);
}
export const MOON_ART_URLS: readonly string[] = [LOTUS_URL, MOONFLOWER_URL];

type Ctx = CanvasRenderingContext2D;
interface Art { /** its size in the game (px) */ w: number; h: number; /** where its anchor is in it: a flower's or a trunk's foot, a step's top under his feet (px from its left and top) */ ax: number; ay: number; ready: () => boolean; /** drawn straight from here on the moonflower's sheet, never baked */ sheet?: { x: number; y: number; w: number; h: number }; make: (c: Ctx, w: number, h: number, bark: string | null) => void }
/** the moonflower, open or shut, off its own sheet */
const flowerPic = (c: Ctx, n: keyof typeof MOONFLOWER, w: number, h: number) => {
  const f = MOONFLOWER[n];
  c.imageSmoothingQuality = 'high';
  c.drawImage(moonflowerSheet()!, f.x, f.y, f.w, f.h, 0, 0, w, h);
};
const tone = (c: Ctx, w: number, h: number, fill: string) => {
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = fill;
  c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'source-over';
};
const footFade = (c: Ctx, w: number, h: number, from: number) => {
  const g = c.createLinearGradient(0, from, 0, h);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,1)');
  c.globalCompositeOperation = 'destination-out';
  c.fillStyle = g;
  c.fillRect(0, from, w, h - from);
  c.globalCompositeOperation = 'source-over';
};
/** a trunk's top (World 5's painted trunk): its flat cut top at `ay`, its body drawn on down, its foot fading into the valley */
const trunkTop = (c: Ctx, w: number, h: number) => {
  // (trunkB is 140 x 214: its body is cols 16-122; drawn so the body is the whole width, its roots cut off by the taller body under it)
  const k = w / 106;
  for (const [y0, y1, d0, d1] of [[64, 128, 60, h], [0, 64, 0, 64 * k]] as const) {
    c.save();
    c.beginPath();
    c.rect(0, d0, w, d1 - d0);
    c.clip();
    c.translate(0, d0);
    c.scale(1, (d1 - d0) / ((y1 - y0) * k));
    c.translate(-16 * k + 70 * k, -y0 * k);
    drawW5(c, 'trunkB', 0, 214 * k, 140 * k);
    c.restore();
  }
};
/**
 * THE TALL TRUNK'S BODY AND FOOT (World 5's painted trunkTall, 220 x 460: the lead, 2026-12-22, "bark on the body, a slightly uneven side, a
 * rooted foot"): its body is cols 41 to 171 of rows 136 to 310 (a moss patch on its side begins there), bark lines, knots and an uneven outline on both sides; its foot, roots and
 * moss, the rows under that
 */
const TALL = { w: 220, h: 460, mid: 106, across: 130, body: [136, 310] } as const;
/** its rows `r0` to `r1` laid from `y0` to `y1`, its body as wide as the post (`flip`: the last row at the top, so two pieces meet on the same row) */
const tallRows = (c: Ctx, w: number, mid: number, r0: number, r1: number, y0: number, y1: number, flip = false) => {
  const k = w / TALL.across, ky = (y1 - y0) / (r1 - r0);
  c.save();
  c.beginPath();
  c.rect(0, y0, mid * 2, y1 - y0 + 0.6);
  c.clip();
  if (flip) { c.translate(0, y0 + y1); c.scale(1, -1); }
  c.translate(mid + (TALL.w / 2 - TALL.mid) * k, y0 - r0 * ky);
  c.scale(1, ky / k);
  drawW5(c, 'trunkTall', 0, TALL.h * k, TALL.w * k);
  c.restore();
};
/** its body from `y0` to `y1`, over and over, every other piece turned over, each stretched a little so the last one ends where it must */
const tallBody = (c: Ctx, w: number, mid: number, y0: number, y1: number, rooted = false) => {
  const [r0, r1] = TALL.body, m = Math.max(1, Math.round((y1 - y0) / ((r1 - r0) * (w / TALL.across))));
  // (an odd number over a foot, so the piece that meets the foot ends on the row the foot begins with)
  const n = rooted && m % 2 === 0 ? m - 1 : m, each = (y1 - y0) / n;
  for (let i = 0; i < n; i++) tallRows(c, w, mid, r0, r1, y0 + i * each, y0 + (i + 1) * each, i % 2 === 1);
};
/** the bark's furrows down a post from `y0` to `y1`, in its painter's own ink: broken wavering lines, a pale edge beside each, a knot now and then;
 *  only on the wood already there, and always the same for the same post */
const furrows = (c: Ctx, w: number, mid: number, y0: number, y1: number) => {
  let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  c.save();
  c.globalCompositeOperation = 'source-atop';
  c.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const x = mid - w / 2 + w * (0.09 + 0.102 * i) + (rnd() - 0.5) * 5;
    for (let y = y0 + rnd() * 34; y < y1 - 8;) {
      const len = Math.min(y1 - y, 24 + rnd() * 74), lean = (rnd() - 0.5) * 7;
      for (const [dx, wide, ink] of [[1.7, 1.2, 'rgba(255, 236, 214, 0.20)'], [0, 1.5, 'rgba(36, 20, 40, 0.62)']] as const) {
        c.beginPath();
        c.moveTo(x + dx, y);
        c.bezierCurveTo(x + dx + lean, y + len * 0.35, x + dx - lean, y + len * 0.65, x + dx + lean * 0.4, y + len);
        c.lineWidth = wide;
        c.strokeStyle = ink;
        c.stroke();
      }
      y += len + 12 + rnd() * 40;
    }
  }
  for (let y = y0 + 58 + rnd() * 40; y < y1 - 60; y += 190 + rnd() * 120) {
    const x = mid + (rnd() - 0.5) * w * 0.5;
    for (const k of [1, 0.5]) {
      c.beginPath();
      c.ellipse(x, y, 8.5 * k, 11 * k, 0.15, 0, Math.PI * 2);
      c.fillStyle = 'rgba(60, 36, 50, 0.22)';
      c.strokeStyle = 'rgba(36, 20, 40, 0.6)';
      c.lineWidth = 1.4;
      c.fill();
      c.stroke();
    }
  }
  c.restore();
};
/** a post's own cut top, `at` px in from the picture's left, melting into the bark under it over its last px (no seam) */
const cutTop = (c: Ctx, w: number, at: number, h: number) => {
  const cv = document.createElement('canvas'), H = Math.ceil(h);
  cv.width = w * 2;
  cv.height = H * 2;
  const o = cv.getContext('2d');
  if (!o) return;
  o.scale(2, 2);
  trunkTop(o, w, H);
  const g = o.createLinearGradient(0, H - 26, 0, H);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,1)');
  o.globalCompositeOperation = 'destination-out';
  o.fillStyle = g;
  o.fillRect(0, H - 26, w, 26);
  c.drawImage(cv, at, 0, w, H);
};
/** how wide the body is under a cut top `w` wide, and where its middle is (the top's own wood: its edge stands 1 px in on the left, 4 on the right) */
const under = (w: number, mid: number): [number, number] => [w - 6, mid - 1.5];
/** a post with no ground under it: it goes on down into the mist */
const trunkLong = (c: Ctx, w: number, h: number) => {
  const [bw, bm] = under(w, w / 2);
  tallBody(c, bw, bm, 32, h);
  furrows(c, bw, bm, 56, h);
  cutTop(c, w, 0, 62);
};
/** a post that stands on the ground `h` px under its top: bark, then its roots spread on the ground */
const POST = { w: 104, pic: 190, foot: 108 } as const;
const trunkRooted = (c: Ctx, w: number, h: number) => {
  const mid = w / 2, foot = Math.min(POST.foot, h - 48), top = h - foot;
  const [bw, bm] = under(POST.w, mid);
  if (top > 34) tallBody(c, bw, bm, 32, top + 0.5, true);
  tallRows(c, bw, bm, TALL.body[1], TALL.h - 4, top, h);
  furrows(c, bw - 6, bm, 56, h - foot * 0.55);
  cutTop(c, POST.w, mid - POST.w / 2, Math.min(62, h - foot * 0.6));
};
/** into the pit's own dark: the bark as it is near his feet, the night's blue by `to` px down */
const intoDark = (c: Ctx, w: number, h: number, from: number, to: number) => {
  const g = c.createLinearGradient(0, from, 0, to);
  for (const [t, a] of [[0, 0], [0.35, 0.42], [0.7, 0.82], [1, 0.97]] as const) g.addColorStop(t, `rgba(20, 22, 62, ${a})`);
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = g;
  c.fillRect(0, from, w, h - from);
  c.globalCompositeOperation = 'source-over';
};
/** a post stands FORWARD of the trees behind it (the lead, 12-23: they were the same blue, and what he stands on must read first): its body keeps this
 *  share of the night's blue, so its bark is brown as the banks and logs are */
const FORWARD = 0.5;
/** the colour of the light its place stands in, laid on the bark as on the carved trunks (w5LightLook.ts barkAt): `body` of it down its body, `top`
 *  of it on its cut top: that is what he stands on. In daylight, and with no light row, as painted */
export function barkStops(bark: string | null, top: number, body = FORWARD): Array<[at: number, colour: string]> {
  if (!bark) return [];
  const at = (k: number) => bark.replace(/[\d.]+\)$/, (a) => `${(parseFloat(a) * k).toFixed(3)})`);
  return [[0, at(top)], [0.45, at(top)], [0.62, at(body)], [1, at(body)]];
}
const inLight = (c: Ctx, w: number, h: number, bark: string | null, top: number, body?: number) => {
  if (!bark) return;
  const g = c.createLinearGradient(0, 0, 0, 60);
  for (const [t, colour] of barkStops(bark, top, body)) g.addColorStop(t, colour);
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'source-over';
};
const glowDisc = (c: Ctx, w: number, h: number, rgb: string, a: number) => {
  c.save();
  c.translate(w / 2, h / 2);
  c.scale(1, h / w);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, w / 2);
  for (const [t, k] of [[0, 1], [0.35, 0.62], [0.7, 0.2], [1, 0]] as const) g.addColorStop(t, `rgba(${rgb}, ${(a * k).toFixed(3)})`);
  c.fillStyle = g;
  c.fillRect(-w / 2, -w / 2, w, w);
  c.restore();
};

/** THE ONE LOOKUP. STAND-INS until the painted frames land (sent to the lead 12-22; OWED), but the flowers: they have their own sheet (w5MoonArt.ts). The
 *  petal World 2's white lotus toned to moonlight, the bark a World 5 trunk's top */
export const MOON_ART = {
  bud: { w: 74.4, h: 212.2, ax: 29, ay: 208, ready: moonflowerReady, make: (c, w, h) => flowerPic(c, 'bud', w, h) },
  open: { w: 195.3, h: 210.8, ax: 86.6, ay: 207, ready: moonflowerReady, make: (c, w, h) => flowerPic(c, 'open', w, h) },
  dark: { w: 74.4, h: 212.2, ax: 29, ay: 208, ready: moonflowerReady, make: (c, w, h) => { flowerPic(c, 'bud', w, h); tone(c, w, h, 'rgba(38, 40, 66, 0.62)'); } },
  /** the great one, and one painted larger than 1: straight off the sheet, 2.27 of its px a game px, nothing baked */
  great: { w: 388.5, h: 419.4, ax: 172.2, ay: 411.6, ready: moonflowerReady, sheet: MOONFLOWER.open, make: () => {} },
  petal: { w: 128, h: 74, ax: 64, ay: 24, ready: () => lotusReady, make: (c, w, h) => { c.drawImage(lotus!, 0, 0, 360, 262, 0, 0, w, h); tone(c, w, h, 'rgba(176, 200, 255, 0.34)'); } },
  bark: { w: 104, h: 300, ax: 52, ay: 14, ready: () => w5ArtReady(), make: (c, w, h, bark) => { trunkLong(c, w, h); inLight(c, w, h, bark, 0.5); } },
  /** the same over a drop: it never ends in mid-air (ENG-W5JOIN's note, 12-22), it goes down past the screen's bottom, into the pit's dark */
  barkDeep: { w: 104, h: 1100, ax: 52, ay: 14, ready: () => w5ArtReady(), make: (c, w, h, bark) => { trunkLong(c, w, h); inLight(c, w, h, bark, 0.5); intoDark(c, w, h, 130, 560); } },
  /** the same where another room lies under the drop: a whole stump with its own foot, hung on two threads (post) */
  // (a low stump: a tall one's foot stuck out under the screen's top in the room below it, sawn off in the air: the cold read of 5-9, 12-23)
  barkHung: { w: 124, h: 104, ax: 60, ay: 14, ready: () => w5ArtReady(), make: (c, w, h, bark) => lowStump(c, w, h, bark) },
  barkLit: { w: 104, h: 120, ax: 52, ay: 14, ready: () => w5ArtReady(), make: (c, w, h, bark) => { trunkTop(c, w, h); inLight(c, w, h, bark, 0.3); tone(c, w, h, 'rgba(190, 206, 255, 0.12)'); footFade(c, w, h, h * 0.22); } },
  /** where she stood: World 5's own soil showing through the moss, trodden pale, its edge soft (from the ground's painted sheet) */
  worn: { w: 210, h: 34, ax: 105, ay: 13, ready: () => warmGround(5) && !!groundSheetImage(5), make: (c, w, h) => {
    // (a stretch of the first soil tile with no stone in it: 145 px in and 122 down of its SOIL_TILE square)
    const [src, sx, sy, sw, sh] = fillTile(5, 0, groundSheetImage(5)!), k = sw / SOIL_TILE;
    c.drawImage(src, sx + 145 * k, sy + 122 * (sh / SOIL_TILE), w * k, h * (sh / SOIL_TILE), 0, 0, w, h);
    tone(c, w, h, 'rgba(214, 186, 160, 0.2)');
    c.globalCompositeOperation = 'destination-in';
    c.translate(w / 2, h / 2);
    c.scale(1, h / w);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, w / 2);
    for (const [t, a] of [[0, 1], [0.62, 0.95], [0.82, 0.5], [1, 0]] as const) g.addColorStop(t, `rgba(0, 0, 0, ${a})`);
    c.fillStyle = g;
    c.fillRect(-w / 2, -w / 2, w, w);
  } },
  /** a root, and one grey thread of silk caught on it (the painted moss root; the loose loop off the painted silk span) */
  strand: { w: 90, h: 68, ax: 45, ay: 65, ready: () => w5ArtReady(), make: (c, w, h) => {
    drawW5(c, 'mossRoot2', w / 2, h, 88);
    const cv = document.createElement('canvas');
    cv.width = 36;
    cv.height = 56;
    const k = cv.getContext('2d');
    if (!k) return;
    // (the loose loop alone, the threads hanging by it cut away: it lies 571 to 665 px along the span's 707 x 433, 150 to 246 down)
    k.beginPath();
    k.moveTo(0, 0);
    k.lineTo(6, 0);
    k.lineTo(12, 40);
    k.lineTo(24, 40);
    k.lineTo(30, 0);
    k.lineTo(36, 0);
    k.lineTo(28, 56);
    k.lineTo(8, 56);
    k.closePath();
    k.clip();
    drawW5Box(k, 'silkSpan', -571 * (36 / 94), -150 * (56 / 96), 707 * (36 / 94), 433 * (56 / 96));
    tone(k, 36, 56, 'rgba(120, 122, 140, 0.4)');
    c.drawImage(cv, 9, 47, 20, 18);
  } },
  /** the light: one soft disc, stretched where it falls (cool moonlight; and Flicker's small warm one) */
  light: { w: 256, h: 256, ax: 128, ay: 128, ready: () => true, make: (c, w, h) => glowDisc(c, w, h, '206, 222, 255', 0.62) },
  warm: { w: 128, h: 128, ax: 64, ay: 64, ready: () => true, make: (c, w, h) => glowDisc(c, w, h, '255, 226, 140', 0.8) },
  /** the dark ahead of the walk on: clear at its left, night at its right (drawn stretched) */
  night: { w: 256, h: 4, ax: 0, ay: 0, ready: () => true, make: (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0);
    for (const [t, a] of [[0, 0], [0.3, 0.2], [0.65, 0.66], [1, 0.84]] as const) g.addColorStop(t, `rgba(14, 14, 38, ${a})`);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  } },
} as const satisfies Record<string, Art>;
export type MoonArt = keyof typeof MOON_ART;

const baked = new Map<string, HTMLCanvasElement>();
onMoonflowerGone(() => { for (const n of ['bud', 'open', 'dark']) baked.delete(n); });
/** a picture, made once at 2x its game size (the bark ones once for each light they stand in); null until what it is made from has loaded */
function art(n: MoonArt, bark: string | null = null): HTMLCanvasElement | null {
  const key = bark ? `${n}|${bark}` : n, had = baked.get(key);
  if (had) return had;
  if (typeof document === 'undefined') return null;
  load();
  const a: Art = MOON_ART[n];
  if (!a.ready()) return null;
  const cv = document.createElement('canvas');
  cv.width = Math.round(a.w * 2);
  cv.height = Math.round(a.h * 2);
  const c = cv.getContext('2d');
  if (!c) return null;
  c.scale(2, 2);
  a.make(c, a.w, a.h, bark);
  baked.set(key, cv);
  return cv;
}
/** a post that stands on ground `h` px under its top, made once for each height and light: its picture, or null until the paint has loaded */
function rooted(h: number, bark: string | null): HTMLCanvasElement | null {
  const key = `rooted ${h}|${bark}`, had = baked.get(key);
  if (had) return had;
  if (typeof document === 'undefined' || !w5ArtReady()) return null;
  const cv = document.createElement('canvas');
  cv.width = POST.pic * 2;
  cv.height = Math.round((h + MOON_ART.bark.ay) * 2);
  const c = cv.getContext('2d');
  if (!c) return null;
  c.scale(2, 2);
  trunkRooted(c, POST.pic, h + MOON_ART.bark.ay);
  inLight(c, POST.pic, h + MOON_ART.bark.ay, bark, 0.5);
  baked.set(key, cv);
  return cv;
}
/** a soft warm glow (the door he wants: w5RoomsLook.ts) */
export const putWarm = (ctx: Ctx, x: number, y: number, a: number, kx: number, ky: number): void => put(ctx, 'warm', x, y, a, kx, ky);
/** draw a picture with its anchor at (x, y), `kx` and `ky` times its size about it, `alpha` shown */
function put(ctx: Ctx, n: MoonArt, x: number, y: number, alpha = 1, kx = 1, ky = kx, foot?: number, bark: string | null = null): void {
  if (alpha <= 0.01) return;
  const a: Art = MOON_ART[n], from = a.sheet, cv = from ? (load(), moonflowerSheet()) : art(n, bark);
  if (!cv) return;
  const was = ctx.globalAlpha;
  ctx.globalAlpha = was * Math.min(1, alpha);
  // (`foot`: nothing of it is drawn under this height: it stands on the ground there)
  const top = y - a.ay * ky, k = foot === undefined ? 1 : Math.max(0, Math.min(1, (foot - top) / (a.h * ky)));
  if (k > 0) {
    // (plain smoothing: a soft light stretched wide looks the same, and so does a picture drawn near its own size; the high-quality filter over
    //  these was a tenth of 5-8's frame. A picture drawn at under half its bake keeps it, or its lines would crawl as it sways)
    const plain = n === 'light' || n === 'warm' || kx >= 0.7, quality = ctx.imageSmoothingQuality;
    if (plain) ctx.imageSmoothingQuality = 'low';
    const w0 = from ? from.w : cv.width, h0 = from ? from.h : cv.height;
    ctx.drawImage(cv, from?.x ?? 0, from?.y ?? 0, w0, h0 * k, x - a.ax * kx, top, a.w * kx, a.h * ky * k);
    if (plain) ctx.imageSmoothingQuality = quality;
  }
  ctx.globalAlpha = was;
}

interface View { x0: number; x1: number; y0: number; y1: number }
/** how long its light takes from one step to the next (s) */
const GLOW_STEP = 1 / 3;
/** each step's place in the way its light runs out: the nearest to the flower first (worked out once a flower) */
const orders = new WeakMap<Moon, number[]>();
function stepOrder(m: Moon): number[] {
  let o = orders.get(m);
  if (!o) {
    const by = m.steps.map((q, i) => ({ i, d: Math.hypot(q.x - m.x, q.y - m.y) })).sort((a, b) => a.d - b.d);
    o = m.steps.map((_, i) => by.findIndex((q) => q.i === i));
    orders.set(m, o);
  }
  return o;
}
/** a step's post: rooted on the ground under it; with none, hung on silk where rooms lie one over another, and else down into the dark */
function post(ctx: Ctx, run: W5Moon, q: MoonStep, a: number, kx: number, bark: string | null): void {
  const foot = run.ground.get(q), was = ctx.globalAlpha;
  if (foot === undefined) {
    const n = hungOrDeep(run);
    put(ctx, n, q.x, q.y, a, kx, 1, undefined, bark);
    if (n !== 'barkHung' || a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha *= Math.min(1, a);
    drawHungSilk(ctx, { x: q.x - 41, y: q.y + 26, width: 82, height: 20 }, q.y - 1400);
    ctx.restore();
    return;
  }
  const cv = a > 0.01 ? rooted(Math.round(foot + 5 - q.y), bark) : null;
  if (!cv) return;
  ctx.globalAlpha = was * Math.min(1, a);
  ctx.drawImage(cv, q.x - (POST.pic / 2) * kx, q.y - MOON_ART.bark.ay, POST.pic * kx, cv.height / 2);
  ctx.globalAlpha = was;
}
/** the hung stump: low, in half as much of the night as the trunks behind it, with a pale edge all round: in the dark it is the one place to go (made once) */
function lowStump(c: Ctx, w: number, h: number, bark: string | null): void {
  const m = c.getTransform(), own = (): [HTMLCanvasElement, Ctx] => { const cv = document.createElement('canvas'); cv.width = Math.ceil(w * m.a); cv.height = Math.ceil(h * m.d); const k = cv.getContext('2d')!; k.setTransform(m); return [cv, k]; };
  const stump = (k: Ctx): void => { k.save(); k.scale(1, 0.49); drawW5(k, 'trunkB', w / 2, (h - 3) / 0.49, w - 8); k.restore(); };
  const [body, b] = own(), [edge, e] = own();
  stump(b);
  inLight(b, w, h, bark, 0.25);
  stump(e);
  e.globalCompositeOperation = 'source-in';
  e.fillStyle = '#f3e6ff';
  e.fillRect(0, 0, w, h);
  c.save();
  c.globalAlpha = 0.5;
  for (let i = 0; i < 8; i++) c.drawImage(edge, 2 * Math.cos((i * Math.PI) / 4), 2 * Math.sin((i * Math.PI) / 4), w, h);
  c.restore();
  c.drawImage(body, 0, 0, w, h);
}
const hungOrDeep = (run: W5Moon): MoonArt => (run.stacked ? 'barkHung' : 'barkDeep');
/** every post made in its light, and drawn once (its upload too), with the first frame drawn once the bark is in: that one is under the loading card
 *  (stageReady.ts), so none is made in play */
const warmed = new WeakSet<W5Moon>();
function warmPosts(ctx: Ctx, run: W5Moon, light: readonly LightStop[] | undefined): void {
  if (warmed.has(run) || !w5ArtReady()) return;
  warmed.add(run);
  const done = new Set<string>();
  for (const m of run.moons) for (const q of m.steps) {
    if (q.bark === undefined) continue;
    const n = m.follow ? 'barkLit' : hungOrDeep(run), bark = barkAt(light, q.x), foot = m.follow ? undefined : run.ground.get(q), h = foot === undefined ? 0 : Math.round(foot + 5 - q.y), key = `${foot === undefined ? n : h}|${bark}`;
    if (done.has(key)) continue;
    done.add(key);
    const cv = foot === undefined ? art(n, bark) : rooted(h, bark);
    if (cv) ctx.drawImage(cv, 0, 0, 2, 2);
  }
}
const springy = (u: number) => (u >= 1 ? 1 : 1 - Math.pow(1 - u, 3) * Math.cos(u * 5.2));

/** the soft light over (x, y), as `put` draws it, kept at the screen's own pixels and stamped (softStamp.ts): for one that holds its size, however it
 *  moves or brightens. `name`: one picture is kept for each (a wide one is some megabytes, so the flowers' pools share a few, handed on along the way: poolSlot) */
function shine(ctx: Ctx, name: string, x: number, y: number, alpha: number, kx: number, ky = kx): void {
  const cv = alpha > 0.01 ? art('light') : null;
  if (!cv) return;
  const a = MOON_ART.light, was = ctx.globalAlpha, w = a.w * kx, h = a.h * ky;
  ctx.globalAlpha = was * Math.min(1, alpha);
  stampSoft(ctx, `moon ${name}`, 'light', cv, x - w / 2, y - h / 2, w, h);
  ctx.globalAlpha = was;
}

/** how much of a breathing step's bark shows */
const barkShown = (b: Breath): number => (b.phase === 'light' ? 0 : b.phase === 'coming' ? 1 - 0.55 * b.u : b.phase === 'going' ? 0.45 + 0.55 * b.u : 1);
/** a post that goes down past the screen's bottom, over an open drop */
const overDrop = (run: W5Moon, q: MoonStep): boolean => run.ground.get(q) === undefined && !run.stacked;
/** the breathing posts over a drop, drawn before the floors: a bough of a lower road hangs in FRONT of one, or he seems to stand on a stripe of its
 *  bark (ENG-W5D's floorsee, 12-23: 5-8 x 9,863) */
export function drawMoonPosts(ctx: Ctx, run: W5Moon, view: { x0: number; x1: number }, light?: readonly LightStop[]): void {
  for (const m of run.moons) {
    if (m.dark || m.follow) continue;
    const b = run.breath(m);
    if (b.bark) for (const q of m.steps) if (q.bark !== undefined && q.x > view.x0 - 140 && q.x < view.x1 + 140 && overDrop(run, q)) post(ctx, run, q, barkShown(b), q.w / 96, barkAt(light, q.x));
  }
}

/** THE LIGHT RUNS OUT, and he sees it: over the last part of its time a flower folds, to two thirds of its width by the end, its glow shrinking with
 *  it; in the last half second the standing petals dip and shiver; only then does anything go. So he sees how late in the light it is, and waits for
 *  the next rather than set out on two petals with time for one (the lead, 12-23: "a timing he cannot see", and "a shape that closes, not a shade
 *  that pales"; by the hand 10 in 100 fell so at the first drop, and 0 of those who would not set out late in the light). Look only: every petal
 *  holds him as before. `glow`, `size`, `fold`, `petal`: how much of it is gone at the end; `dip`, `shake`: px, over the last `last` s */
const WANE = { from: 0.3, glow: 0.6, size: 0.4, fold: 0.36, petal: 0.12, dip: 5, shake: 2.2, last: 0.5 };
/** 0 while there is time, up to 1 at the end of the light, and so till it is shut */
export const waned = (b: Pick<Breath, 'phase' | 'u'>): number => {
  const u = b.phase === 'light' ? Math.max(0, (b.u - WANE.from) / (1 - WANE.from)) : b.phase === 'going' ? 1 : 0;
  return u * u * (3 - 2 * u);
};
/** the flowers' pools share POOLS kept pictures. Two of one width share one; a new width takes the one longest out of sight. (They went round by the
 *  flowers' order: at 5-8's wave six flowers in sight fought over three pictures of other widths, and each was stretched anew every frame, 12-23) */
const POOLS = 4;
const pools: Array<{ w: number; at: number }> = [];
let poolClock = 0;
export function poolSlot(w: number, slots = pools): number {
  const now = ++poolClock;
  let i = slots.findIndex((q) => q.w === w);
  if (i < 0) i = slots.length < POOLS ? slots.length : slots.reduce((a, q, k) => (q.at < slots[a].at ? k : a), 0);
  slots[i] = { w, at: now };
  return i;
}

/** the loose petal that hops ahead over the steps for one who has waited a whole breath (w5Moon.ts MAY_GO), a soft glow round it so it is seen at night */
function drawSign(ctx: Ctx, run: W5Moon): void {
  const g = run.sign;
  if (!g) return;
  const n = g.way.length - 1, u = (run.t - g.at) / MAY_GO.hop;
  const at = (w: number): [number, number] => { const k = Math.min(n - 1, Math.floor(w)), v = w - k, a = g.way[k], b = g.way[k + 1]; return [a.x + (b.x - a.x) * v, a.y + (b.y - a.y) * v - Math.sin(v * Math.PI) * MAY_GO.arc]; };
  if (u < 0 || u >= n) return;
  const alpha = Math.min(1, u * 5, (n - u) * 3), [x, y] = at(u);
  // (three glimmers follow it on its way, so the way itself is seen)
  for (let k = 3; k > 0; k--) if (u > k * 0.16) { const [tx, ty] = at(u - k * 0.16); put(ctx, 'light', tx, ty, alpha * (0.95 - 0.22 * k), 0.17 - 0.03 * k); }
  put(ctx, 'light', x, y, alpha, 0.5);
  // (never edge on: it rocks as it goes)
  drawPetal(ctx, 0.17, x, y, 40, 0.5 * Math.sin(u * 4), 0.86 + 0.14 * Math.cos(u * 5), alpha);
}

/** behind him: the light, the flowers, the steps */
export function drawMoonBack(ctx: Ctx, run: W5Moon, t: number, view: View, light?: readonly LightStop[]): void {
  warmPosts(ctx, run, light);
  const vis = (x: number, pad: number) => x > view.x0 - pad && x < view.x1 + pad;
  run.moons.forEach((m, i) => {
    if (m.follow) return drawGreat(ctx, run, m, i, t, view, light);
    const b = run.breath(m), lit = m.dark ? 0 : b.lit, late = m.dark ? 0 : waned(b), glow = lit * (1 - WANE.glow * late), fold = 1 - WANE.fold * late;
    const mid = (m.pool.x0 + m.pool.x1) / 2, w = m.pool.x1 - m.pool.x0;
    const ys = m.steps.map((q) => q.y), low = Math.max(...ys);
    // (its light on the valley: one wide soft pool over its steps, breathing with it, and the bloom's own glow)
    if (lit > 0.02 && vis(mid, w / 2 + 80)) shine(ctx, `pool ${poolSlot(w)}`, mid, low - 90, glow * 0.62, (w + 160) / 256, 470 / 256);
    if (vis(m.x, 160 * (m.size ?? 1))) {
      if (m.dark) put(ctx, 'dark', m.x, m.y + 3);
      else {
        const sway = Math.sin(t * 1.1 + m.x) * 0.012, big = m.size ?? 1;
        // (shrinking, it is another size each frame: no picture is kept of that)
        if (lit > 0.02) (late > 0.01 ? put(ctx, 'light', m.x, m.y - 128 * big, glow * 0.9, 1.25 * big * (1 - WANE.size * late)) : shine(ctx, `bloom ${big}`, m.x, m.y - 128 * big, glow * 0.9, 1.25 * big));
        ctx.save();
        ctx.translate(m.x, m.y + 3);
        ctx.rotate(sway);
        if (big !== 1) ctx.scale(big, big);
        // (the bud swells, then the bloom springs open out of it: never the two over each other for long, which reads as a ghost)
        // (in the shade the bud breathes: a faint slow pulse, then two quicker ones just before it opens, so the wait has something to watch)
        const left = b.phase === 'shade' ? (1 - b.u) * turnOf(m.turn ?? run.setting).shade : 0, soon = b.phase === 'shade' ? Math.max(0, 1 - left / 1.1) : 0;
        const pulse = b.phase === 'shade' ? 0.25 * (0.5 + 0.5 * Math.sin(b.u * turnOf(m.turn ?? run.setting).shade * 2.4 - 1.5)) * (1 - soon) + soon * (0.5 - 0.5 * Math.cos(soon * Math.PI * 4)) : 0;
        if (pulse > 0.02) put(ctx, 'light', 0, -128, 0.75 * pulse, 0.55 + 0.25 * pulse, 0.7 + 0.25 * pulse);
        if (lit < 0.42) put(ctx, 'bud', 0, 0, Math.min(1, (0.42 - lit) * 9), 1 + 0.16 * lit + 0.045 * pulse, 1 + 0.05 * lit + 0.02 * pulse);
        // (a larger one from the great flower's bake, twice the pixels)
        const k = big > 1 ? 0.5 : 1;
        if (lit > 0.3) put(ctx, big > 1 ? 'great' : 'open', 0, 0, Math.min(1, (lit - 0.3) * 8), Math.max(0.5, (0.5 + 0.5 * lit) * fold) * k, (0.8 + 0.2 * lit) * k);
        ctx.restore();
      }
    }
    // (the light is seen to TRAVEL, the lead 12-22: as the flower opens its glow runs out along the steps, the nearest first, a third of a
    //  second from one to the next, and back the same way as it closes. Light only: every petal is where the breath has it)
    const order = m.dark ? [] : stepOrder(m), T = turnOf(m.turn ?? run.setting), lap = Math.min(GLOW_STEP, (T.over * 0.75) / Math.max(1, m.steps.length - 1));
    m.steps.forEach((q, k) => {
      if (!vis(q.x, 140)) return;
      const kx = q.w / 96;
      if (m.dark) {
        const d = run.dark[i]!;
        if (k >= d.lit) return;
        const u = Math.min(1, (d.t - 2.1 - (k + 1) * 0.7) / 0.5 + 0.2);
        post(ctx, run, q, u, kx, barkAt(light, q.x));
        put(ctx, 'warm', q.x, q.y - 6, 0.55 * u, 1.3, 0.8);
        return;
      }
      if (q.bark !== undefined) {
        // (in the shade it stands; as the light has it, it sinks back into the dark of the valley)
        if (b.bark && !overDrop(run, q)) post(ctx, run, q, barkShown(b), kx, barkAt(light, q.x));
      }
      if (q.petal !== undefined && b.petal) {
        // (the last half second of the light: it dips a little and shivers, and so till it sinks)
        const end = b.phase === 'going' ? 1 : b.phase === 'light' ? Math.max(0, 1 - ((1 - b.u) * T.light) / WANE.last) : 0;
        const y = q.y - MOON5_STEP.rise * b.up + WANE.dip * end;
        // (its tell: it shivers, still high, before it sinks)
        const shiver = Math.sin(t * 34 + q.x) * WANE.shake * end * (b.phase === 'going' ? 1 - b.u * 0.5 : 1);
        const grow = b.phase === 'coming' ? 0.35 + 0.65 * springy(b.u) : b.phase === 'going' ? 1 - 0.3 * Math.max(0, b.u - MOON5_STEP.tell) : 1;
        const a = b.phase === 'coming' ? Math.min(1, b.u * 3) : b.phase === 'going' ? 1 - 0.65 * Math.max(0, (b.u - 0.6) / 0.4) : 1;
        const at = order[k] * lap, since = b.phase === 'coming' ? b.u * T.over - at : b.phase === 'going' ? T.over * (1 - b.u) - at : 9;
        const near = Math.max(0, Math.min(1, since / 0.35)) * (1 - WANE.glow * late);
        // (as it reaches a step it flares a moment, then settles)
        const flare = b.phase === 'coming' && since > 0 ? Math.max(0, 1 - since / 0.6) : 0;
        if (flare > 0) put(ctx, 'light', q.x, y + 2 - 10 * flare, Math.min(1, (0.8 + 0.6 * flare) * near), (0.72 + 0.5 * flare) * kx, 0.4 + 0.5 * flare);
        else shine(ctx, `step ${q.w}`, q.x, y + 2, 0.8 * near, 0.72 * kx, 0.4);
        if (flare > 0.05) drawFx(ctx, `spark${Math.floor(t * 12 + k) % 6}` as 'spark0', q.x, y - 16 - 26 * (1 - flare), 34, { alpha: flare });
        put(ctx, 'petal', q.x + shiver, y, a, kx * grow * (1 - WANE.petal * late), 0.55 + 0.45 * grow);
      }
    });
  });
}

/** the great flower, and its light walking on with him: a glow that reaches from it to just ahead of his feet, each step opening in it */
function drawGreat(ctx: Ctx, run: W5Moon, m: Moon, i: number, t: number, view: View, light?: readonly LightStop[]): void {
  const f = run.follow[i]!, dir = followDir(m);
  const breath = 0.5 + 0.5 * Math.sin(t * 0.9);
  if (m.waited?.worn !== undefined) put(ctx, 'worn', m.waited.worn, m.y);
  if (m.waited?.strand !== undefined) put(ctx, 'strand', m.waited.strand, m.y);
  if (m.x > view.x0 - 420 && m.x < view.x1 + 420) {
    // (it widens as it breathes, by steps too small to see: each is kept a dozen frames)
    shine(ctx, 'great', m.x, m.y - 250, 0.9, 2.7 + 0.12 * (Math.round(breath * 8) / 8), 2.6);
    ctx.save();
    ctx.translate(m.x, m.y + 5);
    ctx.rotate(Math.sin(t * 0.8) * 0.008);
    put(ctx, 'great', 0, 0, 1, 1 + 0.012 * breath);
    ctx.restore();
  }
  // (the light with him: a soft pool that lies from behind him to its edge, breathing slowly while he stands in it)
  const go = Math.abs(f.front - m.x);
  if (go > 30) {
    // (it goes no further than the last step: past that it lay as a pale cloud on the far bank's soil, by the door; the lead, 12-23)
    const back = 250, end = m.steps.reduce((a, q) => ((q.x - a) * dir > 0 ? q.x : a), m.x) + dir * 40, front = (f.front - end) * dir > 0 ? end : f.front, x = front - dir * back;
    const y = nearestY(m, front) - 46;
    shine(ctx, 'with him', x, y, 0.55 + 0.1 * breath, 2.5, 1.35);
    shine(ctx, 'behind him', x - dir * 120, y + 20, 0.34, 1.9, 0.9);
  }
  // (while he looks, the very first step is all but seen in the dark, and no second: the lead, 12-22)
  if (f.opened.every((o) => o < 0)) {
    const q = m.steps.reduce((a, o) => ((o.x - a.x) * dir < 0 ? o : a));
    put(ctx, 'barkLit', q.x, q.y, 0.34, q.w / 92, 1, undefined, barkAt(light, q.x));
  }
  m.steps.forEach((q, k) => {
    if (f.opened[k] < 0 || q.x < view.x0 - 140 || q.x > view.x1 + 140) return;
    const u = Math.min(1, (run.t - f.opened[k]) / FOLLOW5.bloom), e = springy(u);
    put(ctx, 'light', q.x, q.y + 4, 0.5 * Math.min(1, u * 2), 0.62 * e + 0.1, 0.34);
    put(ctx, 'barkLit', q.x, q.y + (1 - u) * (1 - u) * 26, Math.min(1, u * 2.2), q.w / 92, 1, undefined, barkAt(light, q.x));
    // (small night flowers open along its back edge as the light comes, one after the other: the painted step carries its own, OWED)
    for (const [j, [dx, w]] of [[-0.3, 20], [0.34, 24]].entries()) {
      const v = springy(Math.max(0, Math.min(1, (run.t - f.opened[k] - 0.22 - j * 0.2) / 0.6)));
      if (v > 0.02) drawW5(ctx, 'orchidOpen2', q.x + dx * q.w, q.y + 3, w * v, { rot: Math.sin(t * 1.3 + q.x + j) * 0.06 });
    }
    // (three sparks go up as it opens, and are gone)
    if (u < 1) for (let j = 0; j < 3; j++) drawFx(ctx, `spark${(Math.floor(run.t * 10) + j * 2) % 6}` as 'spark0', q.x + (j - 1) * 26, q.y - 8 - u * (34 + j * 9), 24, { alpha: (1 - u) * 0.9 });
  });
}
/** the height of the way at x (its nearest step's top) */
function nearestY(m: Moon, x: number): number {
  let best = m.y, d = Infinity;
  for (const q of m.steps) if (Math.abs(q.x - x) < d) { d = Math.abs(q.x - x); best = q.y; }
  return d < 400 ? best : m.y;
}

/** the great flower shines from within (the lead, 12-23): a glow at its heart, laid over the night's own wash, which grays its white; it is gone before
 *  the petals end, so there is no ring round it */
export function drawMoonHeart(ctx: Ctx, run: W5Moon, t: number, cam: { x: number; y: number }, vw: number): void {
  for (const m of run.moons) {
    if (!m.follow || m.x < cam.x - 160 || m.x > cam.x + vw + 160) continue;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    put(ctx, 'light', m.x - cam.x, m.y - cam.y - 238, 0.4 + 0.06 * Math.sin(t * 0.9), 1.3, 1.2);
    ctx.restore();
  }
}

/** over him: the dark ahead of the great flower's light (he is always in the light: it starts past its edge), and the firefly */
export function drawMoonFront(ctx: Ctx, run: W5Moon, t: number, view: View, him: { x: number; y: number; facing: number }): void {
  drawSign(ctx, run);
  run.moons.forEach((m, i) => {
    if (m.follow) {
      const f = run.follow[i]!, dir = followDir(m), last = m.steps[dir > 0 ? m.steps.length - 1 : 0];
      const far = m.steps.reduce((a, q) => (dir > 0 ? Math.max(a, q.x + q.w / 2) : Math.min(a, q.x - q.w / 2)), last.x);
      // (it starts well past where he stands to look, and lifts as the light reaches the far side)
      // (on a narrow, upright view the light's edge is off the screen: there the dark comes nearer than the light has gone, so it is always
      //  seen ahead of him, and each step is seen to come up out of it)
      const vw = view.x1 - view.x0, near0 = vw < 760 ? 130 : 0;
      const edge = dir > 0 ? Math.max(f.front - near0, m.x + 150 - near0 * 0.5) : Math.min(f.front + near0, m.x - 150 + near0 * 0.5);
      const left = Math.max(0, Math.min(1, (far - edge) * dir / 420));
      const near = Math.max(0, Math.min(1, 1 - (Math.abs(him.x - m.x) - 1500) / 300)), end = dir > 0 ? view.x1 : view.x0;
      const cv = left * near > 0.01 && (end - edge) * dir > 0 && him.x * dir > (m.x - dir * 900) * dir ? art('night') : null;
      if (cv) {
        // (its two parts meet on a whole pixel of the screen: no line down the dark)
        const M = ctx.getTransform?.(), whole = (x: number) => (M && M.a > 0 ? (Math.round(x * M.a + M.e) - M.e) / M.a : x);
        const h = view.y1 - view.y0, was = ctx.globalAlpha, soft = Math.min(330, vw * 0.42), x0 = whole(edge), x1 = x0 + (dir * Math.round(soft * (M?.a || 1))) / (M?.a || 1);
        ctx.globalAlpha = was * left * near;
        if (dir > 0) stampSoft(ctx, 'moon night', 'night', cv, x0, view.y0, x1 - x0, h);
        else {
          const quality = ctx.imageSmoothingQuality;
          ctx.imageSmoothingQuality = 'low';
          ctx.save();
          ctx.scale(-1, 1);
          ctx.drawImage(cv, -x0, view.y0, x0 - x1, h);
          ctx.restore();
          ctx.imageSmoothingQuality = quality;
        }
        if ((end - x1) * dir > 0) {
          // (the dark where it is whole: one colour, the picture's last)
          ctx.fillStyle = 'rgba(14, 14, 38, 0.838)';
          ctx.fillRect(Math.min(x1, end), view.y0, Math.abs(end - x1), h);
        }
        ctx.globalAlpha = was;
      }
    }
    if (!m.dark) return;
    const at = run.flicker(i, view, him);
    if (!at || at.a <= 0.01) return;
    put(ctx, 'warm', at.x, at.y + 4, 0.85 * at.a, 2.1);
    const seq = FLICKER_SEQ.glow, was = ctx.globalAlpha;
    ctx.save();
    ctx.globalAlpha = was * at.a;
    ctx.translate(at.x, at.y);
    FLICKER_CLIPS.draw(ctx, seq[Math.floor(at.at * FLICKER_ANIM_FPS) % seq.length], 40 / FLICKER_ANIM_H);
    ctx.restore();
  });
}
