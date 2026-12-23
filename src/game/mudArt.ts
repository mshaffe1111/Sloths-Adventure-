/**
 * mudArt — SOFT MUD drawn (softMud.ts, ENG-W6MUD). Every picture is a NAMED STAND-IN for the painted frame of the same name (MUD_FRAMES), found
 * through one lookup (`mudPic`): the lumps and the puddle are cut from Matt's own mud painting (tools/art/w6mud), the crab from his crab's clips;
 * the spoon and the lunch are drawn here till they are painted. A body of mud is baked once, and again at each scoop (three times in its life);
 * a frame only stamps. Told by shape, never by colour alone: round wet lumps, one on another, bubbles that swell and pop.
 */
import { trackAtlas } from './atlasLoader.ts';
import type { DigHolds, DigRow } from './softMud.ts';

/** the stand-ins by the painted frame's name: size in game px (Pokey stands 89), how many pictures, what it is */
export const MUD_FRAMES = {
  lump: { w: 72, h: 72, n: 5, what: 'one round wet lump of mud, five of them: a dark line round it, a bright wet lick on its shoulder, one or two with a crab\'s breathing hole' },
  puddle: { w: 240, h: 72, n: 1, what: 'what is left on the floor when it has been dug: a flat wet puddle of it (Matt\'s own)' },
  bubble: { w: 26, h: 26, n: 1, what: 'a mud bubble swelling before it pops' },
  crab: { w: 88, h: 75, n: 11, what: 'a very cross crab: 7 of its walk, 4 snapping at him (Matt\'s own)' },
  spoon: { w: 22, h: 64, n: 1, what: 'a big wooden soup spoon, muddy' },
  lunch: { w: 52, h: 46, n: 1, what: 'a packed lunch tied up in a checked cloth, its two ears up' },
} as const;
export type MudFrame = keyof typeof MUD_FRAMES;
const DENSITY = 2;
const SHEETS = {
  mud: { url: new URL('../assets/w6/mud.webp', import.meta.url).href, img: null as HTMLImageElement | null, ok: false },
  crab: { url: new URL('../assets/w6/mud-crab.webp', import.meta.url).href, img: null as HTMLImageElement | null, ok: false },
};
function sheet(k: keyof typeof SHEETS): HTMLImageElement | null {
  const s = SHEETS[k];
  if (!s.img && typeof Image !== 'undefined') {
    const im = (s.img = new Image()), gone = () => { s.img = null; s.ok = false; };
    trackAtlas(im, s.url, () => { s.ok = true; }, gone, gone);
  }
  return s.ok ? s.img : null;
}
type G = CanvasRenderingContext2D;
interface Pic { img: CanvasImageSource; x: number; y: number; w: number; h: number }
const baked = new Map<MudFrame, HTMLCanvasElement>();
const cell: Partial<Record<MudFrame, Pic>> = {};
/** a picture by its painted name: the one place a painted frame drops in */
export function mudPic(name: MudFrame, i = 0): Pic | null {
  if (name === 'lump' || name === 'puddle' || name === 'crab') {
    const img = sheet(name === 'crab' ? 'crab' : 'mud');
    if (!img) return null;
    const c = (cell[name] ??= { img, x: 0, y: 0, w: 0, h: 0 });
    c.img = img;
    if (name === 'crab') { c.x = i * 176; c.w = 176; c.h = 150; } else if (name === 'lump') { c.x = i * 144; c.w = c.h = 144; } else { c.x = 720; c.w = 480; c.h = 144; }
    return c;
  }
  let had = baked.get(name);
  if (!had) {
    if (typeof document === 'undefined') return null;
    const f = MUD_FRAMES[name];
    had = document.createElement('canvas');
    had.width = f.w * DENSITY; had.height = f.h * DENSITY;
    const g = had.getContext('2d');
    if (!g) return null;
    g.scale(DENSITY, DENSITY);
    PAINT[name](g, f.w, f.h);
    baked.set(name, had);
  }
  const f = MUD_FRAMES[name];
  return (cell[name] ??= { img: had, x: 0, y: 0, w: f.w * DENSITY, h: f.h * DENSITY });
}
export function warmMud(holds: Iterable<DigHolds | undefined>): void {
  sheet('mud');
  mudPic('bubble');
  for (const h of holds) if (h === 'crab') sheet('crab'); else if (h === 'spoon' || h === 'lunch') mudPic(h);
}

const INK = '#2d2623', CLAY = '#8d8379', WET = '#f4f7f4';
const PAINT: Record<'bubble' | 'spoon' | 'lunch', (g: G, w: number, h: number) => void> = {
  bubble(g, w, h) {
    g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 2, 0, 7); g.fillStyle = CLAY; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.2; g.stroke();
    g.strokeStyle = WET; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 6, 3.5, 4.7); g.stroke();
  },
  spoon(g, w, h) {
    const m = w / 2;
    g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(m - 3, 24); g.lineTo(m - 4, h - 4); g.quadraticCurveTo(m, h, m + 4, h - 4); g.lineTo(m + 3, 24); g.closePath(); g.fillStyle = '#b07d48'; g.fill(); g.stroke();
    g.beginPath(); g.ellipse(m, 15, 9, 13, 0, 0, 7); g.fillStyle = '#c8975c'; g.fill(); g.stroke();
    g.beginPath(); g.ellipse(m, 16, 5.4, 8.6, 0, 0, 7); g.fillStyle = '#94653a'; g.fill();
    g.beginPath(); g.ellipse(m + 1, h - 12, 4.6, 7, 0, 0, 7); g.fillStyle = CLAY; g.fill();
  },
  lunch(g, w, h) {
    const m = w / 2;
    g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 2.6;
    for (const d of [-1, 1]) { g.beginPath(); g.moveTo(m, 17); g.quadraticCurveTo(m + d * 6, 3, m + d * 17, 2); g.quadraticCurveTo(m + d * 17, 12, m + d * 5, 20); g.closePath(); g.fillStyle = '#d9584a'; g.fill(); g.stroke(); }
    const bag = () => { g.beginPath(); g.moveTo(m - 6, 17); g.bezierCurveTo(m - 28, 20, m - 27, h - 2, m - 13, h - 3); g.lineTo(m + 13, h - 3); g.bezierCurveTo(m + 27, h - 2, m + 28, 20, m + 6, 17); g.closePath(); };
    bag(); g.fillStyle = '#f3ead6'; g.fill();
    g.save(); bag(); g.clip(); g.fillStyle = 'rgba(217, 88, 74, 0.62)'; for (let x = 2; x < w; x += 12) g.fillRect(x, 0, 5, h); for (let y = 20; y < h; y += 11) g.fillRect(0, y, w, 4.6); g.restore();
    bag(); g.stroke();
    g.beginPath(); g.ellipse(m, 18, 6, 4.4, 0, 0, 7); g.fillStyle = '#b9443a'; g.fill(); g.stroke();
  },
};

/** a picture with its foot's middle at (x, y) */
export function stampMud(ctx: G, name: MudFrame, i: number, x: number, y: number, sx: number, sy: number, a = 1): void {
  const c = mudPic(name, i);
  if (!c || a <= 0) return;
  const f = MUD_FRAMES[name], was = ctx.globalAlpha, w = f.w * Math.abs(sx), h = f.h * sy;
  if (a < 1) ctx.globalAlpha = was * a;
  if (sx < 0) { ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1); ctx.drawImage(c.img, c.x, c.y, c.w, c.h, -w / 2, y - h, w, h); ctx.restore(); }
  else ctx.drawImage(c.img, c.x, c.y, c.w, c.h, x - w / 2, y - h, w, h);
  if (a < 1) ctx.globalAlpha = was;
}
/** one lump, its middle at (x, y), turned (a scoop flying) */
export function stampLump(ctx: G, i: number, x: number, y: number, k: number, turn: number): void {
  const c = mudPic('lump', i);
  if (!c) return;
  const w = MUD_FRAMES.lump.w * k;
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn);
  ctx.drawImage(c.img, c.x, c.y, c.w, c.h, -w / 2, -w / 2, w, w);
  ctx.restore();
}

/** how far a body's lumps stand out past its hard box: over its sides, over its top (px) */
export const BULGE = { side: 11, top: 15 } as const;
/** a body of mud as it is now (its box), baked: `canvas` covers the box and its bulge; null until the sheet is in */
export function bakeBody(canvas: HTMLCanvasElement, row: DigRow, box: { x: number; y: number; width: number; height: number }): boolean {
  const g = canvas.getContext('2d');
  if (!g || !mudPic('lump')) return false;
  const W = row.x1 - row.x0 + 2 * BULGE.side, H = row.floor - row.top + BULGE.top;
  if (canvas.width !== Math.ceil(W * DENSITY)) { canvas.width = Math.ceil(W * DENSITY); canvas.height = Math.ceil(H * DENSITY); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.setTransform(DENSITY, 0, 0, DENSITY, (BULGE.side - row.x0) * DENSITY, (BULGE.top - row.top) * DENSITY);
  // (a roof and a floor cut it; its open sides and an open top are its own round edge)
  const lid = row.kind === 'wall';
  g.save();
  g.beginPath(); g.rect(row.x0 - BULGE.side, lid ? row.top : row.top - BULGE.top, W, H + BULGE.top); g.clip();
  // the earth behind the lumps, so no gap between two of them shows the way through
  g.fillStyle = '#5d544d';
  g.fillRect(box.x + 5, box.y + 7, Math.max(0, box.width - 10), box.height - 7);
  // rows of lumps from the top down, each row half a lump on from the last, every one a little its own size
  const d = Math.max(34, Math.min(52, box.width / 1.9)), step = d * 0.72, ny = Math.max(1, Math.round((box.height - d * 0.55) / step) + 1);
  for (let j = 0; j < ny; j++) {
    const y = lid || ny === 1 ? box.y + d * 0.36 + j * ((box.height - d * 0.72) / Math.max(1, ny - 1)) : box.y + d * 0.42 + j * ((box.height - d * 0.8) / (ny - 1));
    const n = Math.max(1, Math.round((box.width - d * 0.5) / step) + (j % 2 ? 0 : 1)), pad = d / 2 - BULGE.side * (j % 2 ? 0.35 : 0.9), run = box.width - 2 * pad;
    for (let i = 0; i < n; i++) {
      const s = (row.x0 * 7 + j * 31 + i * 17) >>> 0, x = n === 1 ? box.x + box.width / 2 : box.x + pad + (run * i) / (n - 1), k = d * (0.98 + ((s * 13) % 10) / 45);
      const c = mudPic('lump', s % 5)!;
      g.save(); g.translate(x, y + ((s * 5) % 7) - 3); g.rotate((((s * 29) % 21) - 10) / 40); g.drawImage(c.img, c.x, c.y, c.w, c.h, -k / 2, -k / 2, k, k); g.restore();
    }
  }
  g.restore();
  return true;
}
