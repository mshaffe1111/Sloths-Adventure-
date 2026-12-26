/**
 * basketArt — TWO IN ONE BASKET and THE OTTERS WHO LOOK drawn (basketRow.ts, ENG-W6BASKET). Every picture is a NAMED STAND-IN (BASKET_FRAMES) for the
 * painted frame of the same name, baked once at its drawn size and stamped: no gradient, filter, clip or path made in a frame (PERFORMANCE-RULES §2).
 * The otters are cut from Matt's own runner sheet (reference/prop-sheets/w6/runners.jpg), the post and the lantern from the game's own; the three ENG-W6A cut are read from its sheet, never cut twice.
 * The one warning is told twice, by shape and motion, with the sound off: the otter's ears spring up, and Dot's cheeks swell out of the basket's gap.
 */
import { trackAtlas } from './atlasLoader.ts';
import { canvasLost } from './canvasLost.ts';
import { footInWater, POST_DEEP } from './postInWater.ts';

/** the stand-ins by the painted frame's name: size in game px (Pokey stands 89), how many pictures (its states), what it is */
export const BASKET_FRAMES = {
  basket: { w: 104, h: 76, n: 3, what: 'a lunch basket with no lid, big enough for one sloth: whole, a dark inside at the top; HIS, its front alone, to go over their heads, a step lighter than any other; one of the line, farther back and well darker' },
  lid: { w: 112, h: 30, n: 3, what: 'its lid, domed, a loop on top; the darker one of the line; and his, a step lighter' },
  gap: { w: 100, h: 62, n: 1, what: 'the dark between the lid and the rim, behind their heads' },
  pokey: { w: 54, h: 46, n: 3, what: 'Pokey\'s head up out of it, seen from the front: looking at you; peering to the right as he goes; eyes squeezed shut' },
  cheeks: { w: 62, h: 34, n: 1, what: 'Dot\'s two cheeks blown right up, one each side of her shut beak, growing out of her own face (her atlas\'s "surprise", 46 wide) as her head comes 16 px up over the rim: the warning. As wide as his head, her eyes over them, and never over his' },
  wings: { w: 52, h: 34, n: 1, what: 'Dot\'s two wings up over her eyes, their tips crossed on her brow: she cannot look' },
  foot: { w: 24, h: 12, n: 1, what: 'one of his feet, out from under it as he shuffles' },
  fish: { w: 40, h: 26, n: 2, what: 'one fish lying on the lid, two ways up' },
  raft: { w: 140, h: 40, n: 1, what: 'a raft of tied logs, its deck level, drawn at the queue\'s own width' },
  lunch: { w: 26, h: 26, n: 1, what: 'the otter\'s lunch: a round red fruit in the shape of a heart, a leaf at its stalk' },
  foam: { w: 46, h: 12, n: 1, what: 'the water curling white at the end of a raft that goes' },
  post: { w: 136, h: 186, n: 1, what: 'a thick mooring post an otter stands on, its foot down in the water. PAINTED: the game\'s own (w6c)' },
  stick: { w: 40, h: 136, n: 1, what: 'the tall stick a watcher\'s lantern hangs on, with its short arm: it holds the lamp over his head' },
  lantern: { w: 30, h: 60, n: 2, what: 'a watcher\'s own lamp, hung over his shoulder: dim; lit (he is the one who looks next). PAINTED: the game\'s own (dressnew-w6)' },
  glow: { w: 180, h: 180, n: 1, what: 'the lit lantern\'s light' },
  beam: { w: 300, h: 150, n: 1, what: 'the light of an otter\'s look, from his face at its left down to the floor at its right' },
  patch: { w: 220, h: 20, n: 1, what: 'the light lying on the ground, warm, its two ends clear to see: how far a one-way light goes' },
  ears: { w: 36, h: 18, n: 1, what: 'two small round ears sprung straight up, a little bigger than the otter\'s own' },
  start: { w: 40, h: 34, n: 1, what: 'three short strokes over his head as the ears go up, and as he is caught' },
  blush: { w: 34, h: 16, n: 1, what: 'two red cheeks over the sitter\'s own' },
  sweat: { w: 11, h: 16, n: 1, what: 'one drop of sweat' },
  rub: { w: 26, h: 16, n: 1, what: 'a sleeping otter\'s forearm, its paw at the left, with which he rubs his nose' },
  snore: { w: 24, h: 24, n: 1, what: 'the bubble at a sleeper\'s nose at its fullest, a light in it' },
  otter: { w: 128, h: 128, n: 6, what: 'an otter: on watch, looking away; ears up; his head turned round to look; falling over backwards at what he found; asleep on his back; embarrassed, sitting. Matt\'s own sheet' },
} as const;
export type BasketFrame = keyof typeof BASKET_FRAMES;
/** drawn by code and baked here; the rest are pictures already */
export type Baked = Exclude<BasketFrame, 'otter' | 'post' | 'lantern'>;
/** the otter's pictures in their order on the sheet */
export const OTTER = { idle: 0, ears: 1, look: 2, caught: 3, sleep: 4, blush: 5 } as const;
export type OtterPose = keyof typeof OTTER;
/** his picture's own size over the sheet's (Pokey stands 89, a standing otter about 88 to his crown) */
const OTTER_K = 0.52;
const CELL = 256, DENSITY = 2;

type G = CanvasRenderingContext2D;
const INK = '#2b2019', STRAW = '#b98a4c', STRAW_L = '#dcb273', STRAW_D = '#835a2e', DARK = '#1c1512';
const sheet = (url: string, then?: () => void) => {
  let img: HTMLImageElement | null = null, ok = false;
  return (): HTMLImageElement | null => {
    if (!img && typeof Image !== 'undefined') {
      const im = (img = new Image()), gone = () => { img = null; ok = false; };
      trackAtlas(im, url, () => { ok = true; then?.(); }, gone, gone);
    }
    return ok ? img : null;
  };
};
const otters = sheet(new URL('../assets/w6/basket-otters.webp', import.meta.url).href, () => { litSheet(); });
/** ENG-W6A's three (ringsArt.ts): rising, startled in the air, diving; each picture's top at its cell's top, 128 px a cell */
const leapers = sheet(new URL('../assets/w6/rings-otter.webp', import.meta.url).href);

/** the post, the lamp dim, the lamp lit (tools/art/w6basket/cut-props.py): each one's box on the sheet, at about twice its drawn size */
const props = sheet(new URL('../assets/w6/basket-props.webp', import.meta.url).href);
const PROPS = { post: { x: 0, y: 1, w: 272, h: 371, foot: 75, top: 13 }, dim: { x: 331, y: 166, w: 50, h: 100 }, lit: { x: 525, y: 166, w: 50, h: 100 } } as const;
/** the lamp's middle: this far up its stick and out along the arm (px), over a standing otter's shoulder, never behind him */
export const LAMP = { out: 9, up: 101 } as const;

const baked = new Map<string, HTMLCanvasElement>();
/** THE ONE LOOKUP: a frame by its name (and its state), baked at twice its drawn size. A painted one drops in here by the same name */
function pic(name: BasketFrame, i = 0): HTMLCanvasElement | null {
  const key = `${name}${i}`, had = baked.get(key);
  if (had) return had;
  if (typeof document === 'undefined' || name === 'otter' || name === 'post' || name === 'lantern') return null;
  const f = BASKET_FRAMES[name], c = document.createElement('canvas');
  c.width = f.w * DENSITY;
  c.height = f.h * DENSITY;
  const g = c.getContext('2d');
  if (!g) return null;
  g.scale(DENSITY, DENSITY);
  PAINT[name](g, f.w, f.h, i);
  baked.set(key, c);
  return c;
}
/** bake what a stage's rows need as it starts, never in play */
export function warmBaskets(): void {
  otters(); leapers(); props();
  for (const [n, f] of Object.entries(BASKET_FRAMES) as Array<[BasketFrame, { n: number }]>) for (let i = 0; i < f.n; i++) pic(n, i);
}
export const paintBasket = (name: Baked, i: number, g: G): void => PAINT[name](g, BASKET_FRAMES[name].w, BASKET_FRAMES[name].h, i);

const oval = (g: G, x: number, y: number, rx: number, ry: number, fill: string, line = 0, ink = INK) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = fill; g.fill(); if (line) { g.lineWidth = line; g.strokeStyle = ink; g.stroke(); } };
/** woven straw inside the path already made: rows of short strokes, each row half a stroke along */
function weave(g: G, x0: number, y0: number, x1: number, y1: number, row: number): void {
  g.save(); g.clip();
  g.fillStyle = STRAW; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  g.lineCap = 'round';
  for (let y = y0 + row / 2, k = 0; y < y1 + row; y += row, k++) for (let x = x0 - 12 + (k % 2) * 8; x < x1 + 12; x += 16) {
    g.strokeStyle = STRAW_D; g.lineWidth = row * 0.86; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 9, y); g.stroke();
    g.strokeStyle = STRAW_L; g.lineWidth = row * 0.42; g.beginPath(); g.moveTo(x, y - row * 0.14); g.lineTo(x + 8, y - row * 0.14); g.stroke();
  }
  g.restore();
}
/** one of the line: farther back, so darker. Only over what is painted */
function shade(g: G, w: number, h: number): void { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(20, 30, 34, 0.58)'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; }
/** his own: a step lighter than any other, so he never loses himself in the line */
function lift(g: G, w: number, h: number): void { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255, 236, 190, 0.22)'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; }
const PAINT: Record<Baked, (g: G, w: number, h: number, i: number) => void> = {
  basket(g, w, h, i) {
    const m = w / 2;
    if (i !== 1) oval(g, m, 13, 45, 10, DARK, 2.4);
    const body = () => { g.beginPath(); g.moveTo(m - 46, 13); g.quadraticCurveTo(m, 28, m + 46, 13); g.bezierCurveTo(m + 49, 36, m + 42, 60, m + 34, h - 4); g.quadraticCurveTo(m, h + 1, m - 34, h - 4); g.bezierCurveTo(m - 42, 60, m - 49, 36, m - 46, 13); g.closePath(); };
    body(); weave(g, 0, 10, w, h, 9);
    body(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
    // the rim, thick, light on its top; and a shade down the far side
    g.lineCap = 'round';
    for (const [c, l] of [[INK, 11], [STRAW_D, 7.4], [STRAW_L, 3]] as const) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(m - 45, 14 - (l === 3 ? 1.4 : 0)); g.quadraticCurveTo(m, 29 - (l === 3 ? 1.4 : 0), m + 45, 14 - (l === 3 ? 1.4 : 0)); g.stroke(); }
    if (i === 2) shade(g, w, h); else if (i === 1) lift(g, w, h);
  },
  lid(g, w, h, i) {
    const m = w / 2;
    g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.arc(m, 8, 5.5, Math.PI, 0); g.stroke(); g.strokeStyle = STRAW_L; g.lineWidth = 3; g.beginPath(); g.arc(m, 8, 5.5, Math.PI, 0); g.stroke();
    const top = () => { g.beginPath(); g.moveTo(3, h - 7); g.bezierCurveTo(18, 4, w - 18, 4, w - 3, h - 7); g.quadraticCurveTo(m, h + 5, 3, h - 7); g.closePath(); };
    top(); weave(g, 0, 0, w, h, 7);
    top(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
    if (i === 1) shade(g, w, h); else if (i === 2) lift(g, w, h);
  },
  gap(g, w, h) { g.beginPath(); g.moveTo(5, h); g.bezierCurveTo(4, 14, 16, 4, w / 2, 3); g.bezierCurveTo(w - 16, 4, w - 4, 14, w - 5, h); g.closePath(); g.fillStyle = DARK; g.fill(); },
  pokey(g, w, h, i) {
    const m = w / 2;
    // the top of his head, his pale face, the dark patches his eyes sit in
    g.beginPath(); g.moveTo(3, h); g.bezierCurveTo(1, 16, 14, 2, m, 2); g.bezierCurveTo(w - 14, 2, w - 1, 16, w - 3, h); g.closePath(); g.fillStyle = '#b9763f'; g.fill(); g.lineWidth = 2.6; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.moveTo(9, h); g.bezierCurveTo(8, 20, 17, 11, m, 13); g.bezierCurveTo(w - 17, 11, w - 8, 20, w - 9, h); g.closePath(); g.fillStyle = '#f3dcb4'; g.fill();
    for (const d of [-1, 1]) {
      const x = m + d * 11, y = 25;
      g.save(); g.translate(x, y); g.rotate(d * 0.42); oval(g, 0, 1, 8.6, 9.6, '#5a3a25'); g.restore();
      if (i === 2) { g.strokeStyle = '#fff3dd'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 4.6, y); g.quadraticCurveTo(x, y + 4.4, x + 4.6, y); g.stroke(); continue; }
      oval(g, x, y, 5.6, 6, '#fffaf0');
      oval(g, x + (i === 1 ? 2.3 : 0), y + 0.6, 3.2, 3.8, '#20160f');
      oval(g, x + (i === 1 ? 1.2 : -1.1), y - 1.2, 1.2, 1.2, '#fff');
    }
    oval(g, m, 35, 4.4, 3, '#3a261a');
  },
  cheeks(g, w, h) {
    const m = w / 2, y = h / 2;
    for (const d of [-1, 1]) {
      // (her throat's own rose, blown up: a soft dark edge, paler to its top, two rows of feathers stretched over it)
      oval(g, m + d * 13.5, y, 13.5, 14, '#c2307a', 1.8, '#641f45');
      oval(g, m + d * 13.5, y - 2, 11.4, 10.6, '#dc4f96'); oval(g, m + d * 14.5, y - 4.5, 7.6, 6, '#ee7fb4');
      oval(g, m + d * 15.5, y - 7, 3.4, 2.2, '#ffe0ee');
      g.strokeStyle = 'rgba(100, 31, 69, 0.4)'; g.lineWidth = 1.2; for (const q of [4, 8]) for (let x = -6; x <= 6; x += 6) { g.beginPath(); g.arc(m + d * 13.5 + x, y + q, 3, 0.2, Math.PI - 0.2); g.stroke(); }
    }
    // her beak, shut tight, pointing at us, well out over the two of them
    g.beginPath(); g.moveTo(m - 6, y - 9); g.quadraticCurveTo(m, y - 15, m + 6, y - 9); g.lineTo(m, y + 11); g.closePath(); g.fillStyle = '#4c4146'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = INK; g.stroke();
  },
  wings(g, w, h) {
    // (one from each side, laid over one eye as a hand would be: four long feathers, their round tips apart, toward her beak, and the shoulder they come from)
    for (const d of [-1, 1]) {
      g.save(); g.translate(w / 2 + d * 18.5, h / 2 + 1); g.scale(-d, 1);
      for (const [a, l, c] of [[0.52, 17, '#256f9c'], [0.2, 22, '#2f9c84'], [-0.14, 24, '#256f9c'], [-0.48, 23, '#2f9c84']] as const) {
        g.save(); g.rotate(a);
        g.beginPath(); g.moveTo(-2, -4); g.lineTo(l - 4, -4.6); g.arc(l - 4, 0, 4.6, -Math.PI / 2, Math.PI / 2); g.lineTo(-2, 4); g.closePath();
        g.fillStyle = c; g.fill(); g.lineWidth = 1.7; g.strokeStyle = '#17343f'; g.stroke();
        g.restore();
      }
      oval(g, -1, -1, 6.4, 11, '#5cc79f', 1.7, '#17343f'); g.lineWidth = 1.2; g.strokeStyle = '#2f8f76'; for (const y of [-6, 0, 6]) { g.beginPath(); g.arc(-1, y - 2, 3.4, 0.3, Math.PI - 0.3); g.stroke(); }
      g.restore();
    }
  },
  foot(g, w, h) { oval(g, w / 2, h / 2, w / 2 - 1.5, h / 2 - 1.5, '#8a5a34', 2); },
  fish(g, w, h, i) {
    g.save(); if (i) { g.translate(w, 0); g.scale(-1, 1); }
    g.lineJoin = 'round'; g.lineWidth = 2.2; g.strokeStyle = INK; g.fillStyle = i ? '#7fa9c4' : '#8fc0c9';
    g.beginPath(); g.moveTo(3, h / 2 + 2); g.bezierCurveTo(10, 3, 24, 5, 30, h / 2 + 1); g.lineTo(38, 5); g.lineTo(37, h - 3); g.lineTo(30, h / 2 + 4); g.bezierCurveTo(24, h - 1, 10, h - 1, 3, h / 2 + 2); g.closePath(); g.fill(); g.stroke();
    oval(g, 10.5, h / 2 - 0.5, 2.8, 2.8, '#fff'); oval(g, 10, h / 2 - 0.5, 1.4, 1.4, INK);
    g.beginPath(); g.moveTo(16, h / 2 - 4); g.quadraticCurveTo(19, h / 2 + 2, 16, h / 2 + 7); g.stroke();
    g.restore();
  },
  raft(g, w, h) {
    for (let k = 0; k < 3; k++) { const y = 17 + k * 9; g.beginPath(); g.rect(2, y - 7, w - 4, 11); g.fillStyle = ['#8d6a45', '#6f5034', '#54402c'][k]; g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); }
    // the deck: one flat pale plank edge, where his feet are
    g.fillStyle = '#c79f6b'; g.fillRect(1, 1, w - 2, 9); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, 9);
    g.fillStyle = '#e4c391'; g.fillRect(3, 2.4, w - 6, 2.4);
    g.fillStyle = INK; for (const x of [26, w - 34]) g.fillRect(x, 0, 9, h - 4);
    g.fillStyle = '#d8c08a'; for (const x of [27.5, w - 32.5]) for (let y = 1; y < h - 6; y += 6) g.fillRect(x, y, 6, 4);
  },
  stick(g, w, h) {
    const m = w / 2;
    g.lineCap = 'round';
    for (const [c, l] of [[INK, 7], ['#8a6844', 3.6]] as const) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(m, 5); g.lineTo(m - 1, h); g.moveTo(m - 7, 8); g.lineTo(m + 13, 6); g.stroke(); }
  },
  glow(g, w, h) {
    const q = g.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2);
    q.addColorStop(0, 'rgba(255, 214, 120, 0.6)'); q.addColorStop(0.35, 'rgba(255, 200, 100, 0.22)'); q.addColorStop(1, 'rgba(255, 190, 90, 0)');
    g.fillStyle = q; g.fillRect(0, 0, w, h);
  },
  beam(g, w, h) {
    const q = g.createLinearGradient(0, 0, w, 0);
    q.addColorStop(0, 'rgba(255, 238, 170, 0.62)'); q.addColorStop(0.7, 'rgba(255, 232, 160, 0.34)'); q.addColorStop(1, 'rgba(255, 228, 150, 0)');
    g.fillStyle = q; g.beginPath(); g.moveTo(0, 26); g.lineTo(w, 0); g.lineTo(w, h); g.lineTo(0, 40); g.closePath(); g.fill();
  },
  lunch(g, w, h) {
    const m = w / 2; g.beginPath(); g.moveTo(m, h - 2); g.bezierCurveTo(1, h * 0.62, 2, 6, 8, 6.5); g.quadraticCurveTo(m - 1, 6, m, 11); g.quadraticCurveTo(m + 1, 6, w - 8, 6.5); g.bezierCurveTo(w - 2, 6, w - 1, h * 0.62, m, h - 2); g.closePath();
    g.fillStyle = '#d8323f'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); oval(g, 8, 11, 2.6, 2, 'rgba(255, 220, 214, 0.9)'); oval(g, m + 4, 4, 5, 2.4, '#5da04a', 1.2);
  },
  foam(g, w, h) { for (const [x, y, rx, ry] of [[12, 7, 10, 3.4], [25, 6, 11, 4.4], [37, 8, 7, 2.8]] as const) oval(g, x, y, rx, ry, 'rgba(240, 250, 250, 0.85)'); oval(g, 24, h - 3, 15, 1.8, 'rgba(150, 176, 182, 0.7)'); void w; },
  patch(g, w, h) {
    oval(g, w / 2, h / 2, w / 2 - 1, h / 2 - 1, 'rgba(255, 226, 130, 0.38)'); oval(g, w / 2, h / 2, w / 2 - 7, h / 2 - 4, 'rgba(255, 240, 178, 0.5)');
  },
  ears(g, w, h) {
    // (small and round, as an otter's are)
    // (his fur as his lamp lights it: they are up only while it is lit. Their pale ring went with the line round his picture)
    for (const d of [-1, 1]) { const x = w / 2 + d * 11; oval(g, x, h / 2 + 2, 5.6, 6, '#8a6450', 1.6); oval(g, x, h / 2 + 3, 2.6, 3.1, '#d3a08c'); }
  },
  blush(g, w, h) { for (const d of [-1, 1]) { oval(g, w / 2 + d * 5.8, h / 2, 4.4, 3.4, 'rgba(255, 84, 92, 0.8)'); } },
  rub(g, w, h) {
    const m = h / 2, FUR = '#7b594e';
    g.lineCap = 'round'; for (const [c, l] of [['#2c1c1a', 8.6], [FUR, 6.2]] as const) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(w - 6, m + 1); g.quadraticCurveTo(w - 13, m + 1.6, 8, m); g.stroke(); }
    oval(g, 7.4, m, 5.4, 4.8, '#8d695b', 1.2, '#2c1c1a');
    g.strokeStyle = 'rgba(226, 184, 150, 0.6)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(w - 8, m - 1.6); g.quadraticCurveTo(w - 13, m - 1, 12, m - 2.2); g.stroke();
    g.strokeStyle = '#2c1c1a'; g.lineWidth = 0.9; for (const d of [-1.7, 1.2]) { g.beginPath(); g.moveTo(2.6, m + d); g.lineTo(5.4, m + d * 0.8); g.stroke(); }
  },
  snore(g, w, h) { oval(g, w / 2, h / 2, w / 2 - 1.5, h / 2 - 1.5, 'rgba(206, 236, 250, 0.5)', 1.8, 'rgba(244, 252, 255, 0.95)'); oval(g, w * 0.36, h * 0.33, 3.4, 2.4, 'rgba(255, 255, 255, 0.95)'); },
  sweat(g, w, h) { g.beginPath(); g.moveTo(w / 2, 1.5); g.bezierCurveTo(w / 2 + 1, h * 0.4, w - 1.5, h * 0.5, w - 1.5, h * 0.68); g.arc(w / 2, h * 0.68, w / 2 - 1.5, 0, Math.PI); g.bezierCurveTo(1.5, h * 0.5, w / 2 - 1, h * 0.4, w / 2, 1.5); g.fillStyle = '#d6f1fb'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = INK; g.stroke(); },
  start(g, w, h) {
    g.lineCap = 'round';
    for (const [c, l] of [[INK, 7], ['#fff3b0', 3.8]] as const) { g.strokeStyle = c; g.lineWidth = l; for (const d of [-1, 0, 1]) { g.beginPath(); g.moveTo(w / 2 + d * 7, h - 6); g.lineTo(w / 2 + d * 15, 6 + Math.abs(d) * 5); g.stroke(); } }
  },
};

/** a frame with its middle's foot at (x, y); `a` how much of it shows */
export function put(ctx: G, name: Baked, i: number, x: number, y: number, sx = 1, sy = sx, a = 1): void {
  const c = pic(name, i);
  if (!c || a <= 0.01) return;
  const f = BASKET_FRAMES[name], was = ctx.globalAlpha;
  ctx.globalAlpha = was * a;
  ctx.drawImage(c, x - (f.w * sx) / 2, y - f.h * sy, f.w * sx, f.h * sy);
  ctx.globalAlpha = was;
}
/**
 * HIS OWN LANTERN'S LIGHT ON HIM (the lead, 12-23: in 6-5 the one who looks, the one a child must see, stood nearly black on dark plum right under his lit lamp).
 * Only the two poses he has while it is lit, with the lamp before him or behind him in the picture: his own picture, warmer and lighter the nearer the lamp, a
 * soft rim on that side alone, and his face, where his beam begins. Baked as his sheet comes in and stamped in its place: no draw more.
 */
const LIT = { ears: 0, look: 2 } as const;
/** and the one who sleeps on dry ground, in the evening's light, from over his head and before him: a soft warm rim along the top of him (its place on the baked sheet) */
const DUSK = 4;
/** in his picture's px: the lamp (33 px out from his middle, LAMP.up over his feet), how far its light goes, his face in each pose */
export const LIT_LAMP = { out: 64, y: 62, reach: 190, warm: [255, 206, 128], face: { ears: [140, 134], look: [52, 146] }, faceReach: 58 } as const;
let litCv: HTMLCanvasElement | null = null;
/** the picture's px (CELL square, rgba) lit in place, the lamp on its right (1) or its left (-1) */
export function lightOtter(d: Uint8ClampedArray, pose: keyof typeof LIT | 'sleep', side: 1 | -1): void {
  const L = pose === 'sleep' ? { ...LIT_LAMP, y: 84, reach: 230 } : LIT_LAMP, lx = CELL / 2 + side * L.out, [fx, fy] = pose === 'sleep' ? [52, 180] : LIT_LAMP.face[pose], was = Uint8ClampedArray.from(d);
  const solid = (x: number, y: number) => (x < 0 || y < 0 || x >= CELL || y >= CELL ? 0 : was[(y * CELL + x) * 4 + 3] / 255);
  for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) {
    const i = (y * CELL + x) * 4;
    if (!was[i + 3]) continue;
    const dx = lx - x, dy = L.y - y, far = Math.hypot(dx, dy) || 1, near = Math.max(0, 1 - far / L.reach), face = Math.max(0, 1 - Math.hypot(x - fx, y - fy) / L.faceReach);
    // (the rim: how open it is a little way toward the lamp, near and nearer, so it is soft and only on that side)
    let open = 0;
    for (const n of [2, 4, 6]) open += (1 - solid(Math.round(x + (dx / far) * n), Math.round(y + (dy / far) * n))) / 3;
    // (his pale chest takes little of it: what is light already would burn out, and he be another animal)
    const dark = 1 - 0.8 * Math.min(1, (was[i] + was[i + 1] + was[i + 2]) / 480), k = (0.95 * near + 0.5 * face) * dark, add = 0.42 * open * Math.min(1, near * 1.8) + (0.1 * near + 0.07 * face) * dark;
    for (let c = 0; c < 3; c++) d[i + c] = was[i + c] * (1 + k * (L.warm[c] / 255)) + L.warm[c] * add;
  }
}
function litSheet(): HTMLCanvasElement | null {
  const s = otters();
  if (litCv && !canvasLost(litCv, 'lit otter')) return litCv;
  if (!s || typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = CELL * 5;
  c.height = CELL;
  // (worked out on a canvas of its own: one that is read back is kept off the graphics chip, and the one stamped each frame must not be)
  const one = document.createElement('canvas');
  one.width = one.height = CELL;
  const g = c.getContext('2d'), k = one.getContext('2d', { willReadFrequently: true });
  if (!g || !k || typeof k.getImageData !== 'function') return null;
  for (const pose of ['ears', 'look'] as const) for (const side of [-1, 1] as const) {
    k.clearRect(0, 0, CELL, CELL);
    k.drawImage(s, OTTER[pose] * CELL, 0, CELL, CELL, 0, 0, CELL, CELL);
    const im = k.getImageData(0, 0, CELL, CELL);
    if (!im) return null;
    lightOtter(im.data, pose, side);
    k.putImageData(im, 0, 0);
    g.drawImage(one, (LIT[pose] + (side > 0 ? 1 : 0)) * CELL, 0);
  }
  k.clearRect(0, 0, CELL, CELL);
  k.drawImage(s, OTTER.sleep * CELL, 0, CELL, CELL, 0, 0, CELL, CELL);
  const im = k.getImageData(0, 0, CELL, CELL);
  if (im) { lightOtter(im.data, 'sleep', -1); k.putImageData(im, 0, 0); g.drawImage(one, DUSK * CELL, 0); }
  one.width = one.height = 0;
  return (litCv = c);
}
/** an otter on his feet at (x, y), looking `face` (1 right) as his picture is drawn; `lamp`: his lantern is lit, on this side of him */
export function putOtter(ctx: G, pose: OtterPose, x: number, y: number, face: 1 | -1, sy = 1, lamp: 1 | -1 | 0 = 0): void {
  const lit = lamp && (pose === 'ears' || pose === 'look' || pose === 'sleep') ? litSheet() : null;
  const s = lit ?? otters(), at = !lit ? OTTER[pose] : pose === 'sleep' ? DUSK : LIT[pose as keyof typeof LIT] + (lamp * face > 0 ? 1 : 0), w = CELL * OTTER_K, h = w * sy;
  if (!s) { // (only until his sheet is here: a plain dark shape, so the one who looks is never unseen)
    ctx.fillStyle = '#4a3632'; ctx.fillRect(x - 14, y - 84 * sy, 28, 84 * sy);
    return;
  }
  if (face > 0) { ctx.drawImage(s, at * CELL, 0, CELL, CELL, x - w / 2, y - h, w, h); return; }
  ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1);
  ctx.drawImage(s, at * CELL, 0, CELL, CELL, -w / 2, -h, w, h);
  ctx.restore();
}
/** asleep on his back afloat, his middle at x, the water's top at y, breathing (`t`): his picture without the spear he lies on ashore, a clam on his chest, a bubble at his nose */
export function putNapper(ctx: G, x: number, y: number, face: 1 | -1, t: number, breath: number): void {
  const s = otters(), u = (t / breath) % 1, b = 0.5 - 0.5 * Math.cos(u * 2 * Math.PI), top = 0.55, foot = 0.918, W = CELL * OTTER_K, up = 34 + 2 * b + 1.4 * Math.sin(t * 1.1);
  if (!s) return;
  ctx.save(); ctx.translate(x, y - up); if (face > 0) ctx.scale(-1, 1);
  // (his back round under the water, where the spear was)
  ctx.save(); ctx.beginPath(); ctx.moveTo(-W / 2, -2); ctx.lineTo(W / 2, -2); ctx.lineTo(W / 2, 24); ctx.ellipse(0, 24, W / 2, (foot - top) * W - 25, 0, 0, Math.PI); ctx.closePath(); ctx.clip();
  ctx.drawImage(s, OTTER.sleep * CELL, top * CELL, CELL, (foot - top) * CELL, -W / 2, 0, W, (foot - top) * W);
  ctx.restore();
  // (the clam, up and down with his breath)
  const cx = -19, cy = 17 - 3 * b;
  ctx.lineWidth = 2; ctx.strokeStyle = '#3a2a2c'; ctx.fillStyle = '#e9c9a0';
  ctx.beginPath(); ctx.ellipse(cx, cy, 11, 8, 0, Math.PI, 0); ctx.quadraticCurveTo(cx, cy + 9, cx - 11, cy); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 1.2; ctx.strokeStyle = '#a9764f'; ctx.beginPath(); for (const d of [-5, 0, 5]) { ctx.moveTo(cx, cy + 3); ctx.lineTo(cx + d, cy - 6.5); } ctx.stroke();
  // (and a bubble at his nose, out as he breathes out, gone at the end of it)
  if (u > 0.45 && u < 0.97) { const k = (u - 0.45) / 0.52, r = 2 + 7 * k; ctx.fillStyle = 'rgba(214, 244, 248, 0.45)'; ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(-42 - r * 0.4, 9 - r, r, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
/** asleep on dry ground, his middle at x: the watcher's own picture in the evening's light, breathing, and he SNORES: a bubble at his nose swells as he breathes out and is
 *  gone at the end of it (`t`: his clock; `up`: how full it is, 0 to 1). `eye` (0 to 1, or -1): one eye opens, looks to `at` (-1 to 1), and shuts. `rub` (the same): he
 *  rubs his nose with a paw, and sleeps on */
export function putSleeper(ctx: G, x: number, y: number, face: 1 | -1, t: number, breath: number, up: number, eye: number, at: number, rub: number): void {
  const wag = rub < 0 ? 0 : Math.sin(rub * Math.PI) * Math.sin(rub * 34), sy = 1 + 0.03 * Math.sin((t / breath) * 2 * Math.PI);
  putOtter(ctx, 'sleep', x + wag * 0.8, y, face === 1 ? -1 : 1, sy, -1);
  if (eye >= 0) {
    // (the lid up, quick; a look; and down, slow)
    const k = Math.min(1, eye * 9, (1 - eye) * 3.2), ex = x + face * 45, ey = y - 41.5 * sy;
    if (k > 0.05) { oval(ctx, ex, ey, 5.4, 5.4 * k, '#fff6df', 1.5); oval(ctx, ex + 2.1 * at, ey - 0.6 * k, 2.5, 2.5 * k, INK); }
    return;
  }
  if (rub >= 0) {
    const c = pic('rub'), f = BASKET_FRAMES.rub, r = Math.min(1, rub * 7, (1 - rub) * 7);
    if (!c) return;
    // (from his shoulder to his nose and back)
    ctx.save(); ctx.translate(x + face * 24, y - 32); if (face > 0) ctx.scale(-1, 1); ctx.rotate(-0.5 + 1.35 * r + 0.3 * wag); ctx.drawImage(c, -f.w + 4, -f.h / 2, f.w, f.h); ctx.restore();
    return;
  }
  if (up > 0.04) { const k = 0.18 + 0.82 * up, w = BASKET_FRAMES.snore.w; put(ctx, 'snore', 0, x + face * (34 - (w / 2) * k), y - 45 * sy + (w / 2) * k * 0.35, k, k, Math.min(1, up * 4)); }
}
/** a mooring post, its top (where his feet are) at (x, y), the water's top `down` px under that: from there on it goes down into the water and is gone `deep` px lower (postInWater.ts) */
export function putPost(ctx: G, x: number, y: number, down: number, deep = POST_DEEP): void {
  const s = props(), f = PROPS.post, h = Math.min(f.h / 2, down);
  if (!s) { ctx.fillStyle = '#6d4f36'; ctx.fillRect(x - 24, y, 48, h); return; }
  const left = x - f.foot / 2, top = y - f.top / 2, wet = down + f.top / 2;
  ctx.drawImage(s, f.x, f.y, f.w, Math.min(f.h, wet * 2), left, top, f.w / 2, Math.min(f.h / 2, wet));
  const foot = footInWater('basket', f.w, f.h, wet * 2, deep * 2, (g) => g.drawImage(s, f.x, f.y, f.w, f.h, 0, 0, f.w, f.h));
  if (foot) ctx.drawImage(foot, left, top + wet, f.w / 2, deep);
}
/** a watcher's lantern, its stick's foot at (x, y), the lamp hung out to `side` */
export function putLantern(ctx: G, lit: boolean, x: number, y: number, side: 1 | -1): void {
  const s = props(), f = lit ? PROPS.lit : PROPS.dim, { w, h } = BASKET_FRAMES.lantern, lx = x + side * LAMP.out;
  if (side > 0) put(ctx, 'stick', 0, x, y); else { ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1); put(ctx, 'stick', 0, 0, 0); ctx.restore(); }
  if (!s) { ctx.fillStyle = lit ? '#ffe08a' : '#6d6656'; ctx.fillRect(lx - 10, y - LAMP.up - 14, 20, 28); return; }
  ctx.drawImage(s, f.x, f.y, f.w, f.h, lx - w / 2, y - LAMP.up - h / 2, w, h);
}
/** the sitter in the air (ENG-W6A's cut): 0 rising, 1 startled, 2 diving; his top at y, no lower than `water` */
export function putLeaper(ctx: G, i: 0 | 1 | 2, x: number, y: number, water: number): void {
  const s = leapers(), h = Math.min(128, water - y);
  if (h <= 0) return;
  if (!s) { ctx.fillStyle = '#4a3632'; ctx.fillRect(x - 14, y, 28, Math.min(h, 90)); return; }
  ctx.drawImage(s, i * CELL, 0, CELL, h * 2, x - 64, y, 128, h);
}
