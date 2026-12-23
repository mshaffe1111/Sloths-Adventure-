/**
 * mudArt — SOFT MUD drawn (softMud.ts, ENG-W6MUD). Every picture is a NAMED STAND-IN for the painted frame of the same name (MUD_FRAMES), found
 * through one lookup (`mudPic`): the lumps and the puddle are cut from Matt's own mud painting (tools/art/w6mud), the crab from his crab's clips;
 * the spoon and the lunch are drawn here till they are painted. A body of mud is baked once, and again at each scoop (three times in its life);
 * a frame only stamps. Told by shape, never by colour alone: one soft slumped body, lobes all round it, wet, a wide foot, bubbles that swell and pop.
 */
import { trackAtlas } from './atlasLoader.ts';
import type { DigHolds, DigRow } from './softMud.ts';

/** the stand-ins by the painted frame's name: size in game px (Pokey stands 89), how many pictures, what it is */
export const MUD_FRAMES = {
  lump: { w: 72, h: 72, n: 5, what: 'one round wet lump of mud, five of them: a dark line round it, a wet lick on its shoulder, a short tail behind it as it flies' },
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

const INK = '#2e2119', CLAY = '#8b7059', WET = '#faf2e4';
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
/** one lump flying, its middle at (x, y), its tail to `turn`, drawn out by `long` */
export function stampLump(ctx: G, i: number, x: number, y: number, k: number, turn: number, long: number): void {
  const c = mudPic('lump', i);
  if (!c) return;
  const w = MUD_FRAMES.lump.w * k;
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.scale(1 + long, 1 - long * 0.55);
  ctx.drawImage(c.img, c.x, c.y, c.w, c.h, -w / 2, -w / 2, w, w);
  ctx.restore();
}

/** how far a body stands out past its hard box: over its sides, over its top, and a plug's drips under it (px) */
export const BULGE = { side: 30, top: 16, drip: 16 } as const;
/** a hollow in it round a petal: its size (px) */
const HOLLOW = 25;
/** a body of mud as it is now (its box), baked: `canvas` covers the row, its bulge and its foot; false until the sheet is in */
export function bakeBody(canvas: HTMLCanvasElement, row: DigRow, box: { x: number; y: number; width: number; height: number }): boolean {
  const g = canvas.getContext('2d'), paint = mudPic('puddle');
  if (!g || !paint) return false;
  const W = row.x1 - row.x0 + 2 * BULGE.side, H = row.floor - row.top + BULGE.top + BULGE.drip, plug = row.kind === 'plug', lid = row.kind === 'wall';
  if (canvas.width !== Math.ceil(W * DENSITY)) { canvas.width = Math.ceil(W * DENSITY); canvas.height = Math.ceil(H * DENSITY); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.setTransform(DENSITY, 0, 0, DENSITY, (BULGE.side - row.x0) * DENSITY, (BULGE.top - row.top) * DENSITY);
  const x0 = box.x, x1 = box.x + box.width, y0 = box.y, y1 = box.y + box.height, rnd = (k: number) => ((Math.sin(k * 12.9898 + row.x0 * 0.37) * 43758.5453) % 1 + 1) % 1;
  // its edge: round lobes down each open side and over an open top; and it has slumped: a wide low foot along the floor
  const lobes: Array<[number, number, number]> = [];
  const n = Math.max(2, Math.round(box.height / 27));
  if (!plug) for (const d of [0, 1]) for (let i = 0; i < n; i++) { const r = 17 + 7 * rnd(i * 3 + d); lobes.push([d ? x1 - r + 7 : x0 + r - 7, y0 + (lid ? 6 : 16) + ((box.height - (lid ? 14 : 24)) * i) / (n - 1), r]); }
  if (!lid) { const m = Math.max(2, Math.round(box.width / 25)); for (let i = 0; i < m; i++) { const r = 15 + 6 * rnd(i * 5 + 2); lobes.push([x0 + (plug ? 10 : 18) + ((box.width - (plug ? 20 : 36)) * i) / (m - 1), y0 + r - 6 - (plug ? 4 : 8 * Math.sin((Math.PI * i) / (m - 1))), r]); } }
  // (a plug hangs through its hole in three fat drips)
  if (plug) for (let i = 0; i < 4; i++) { const r = 13 + 6 * rnd(i + 21); lobes.push([x0 + 14 + ((box.width - 28) * i) / 3, y1 - r + 3 + 9 * rnd(i + 23), r]); }
  const shape = (grow: number) => {
    g.beginPath();
    g.rect(x0 + (plug ? 0 : 6) - grow, y0 + (lid ? -4 : 12), box.width - (plug ? 0 : 12) + 2 * grow, box.height - (lid ? -4 : 12) + grow);
    for (const [x, y, r] of lobes) { g.moveTo(x + r + grow, y); g.arc(x, y, r + grow, 0, 7); }
    if (!plug) { const m = (x0 + x1) / 2, w = box.width / 2 + 25; g.moveTo(m - w - grow, y1 + 6); g.bezierCurveTo(m - w - grow, y1 - 10 - grow, m - w + 16, y1 - 13 - grow, m - w + 32, y1 - 28); g.lineTo(m + w - 32, y1 - 28); g.bezierCurveTo(m + w - 16, y1 - 13 - grow, m + w + grow, y1 - 10 - grow, m + w + grow, y1 + 6); g.closePath(); }
  };
  g.save();
  g.beginPath(); g.rect(row.x0 - BULGE.side, lid ? row.top : row.top - BULGE.top, W, row.floor + (plug ? BULGE.drip : 0) - (lid ? row.top : row.top - BULGE.top)); g.clip();
  g.fillStyle = INK; shape(2.6); g.fill();
  g.fillStyle = '#7d6552'; shape(0); g.fill();
  g.restore();
  // Matt's mud paint over it, and its light: from the top left, dark toward the foot and the far side
  g.globalCompositeOperation = 'source-atop';
  g.save(); shape(0); g.clip();
  for (let y = y0 - 20, k = 0; y < y1; y += 84, k++) for (let x = x0 - 26, i = 0; x < x1 + 26; x += 84, i++) {
    // (every other one turned over, so its edge meets its own: no seam)
    g.save(); g.translate(x + 42, y + 42); g.scale(i % 2 ? -1 : 1, k % 2 ? -1 : 1); g.globalAlpha = 0.85; g.drawImage(paint.img, 1202, 2, 140, 140, -42.3, -42.3, 84.6, 84.6); g.restore();
  }
  g.globalAlpha = 1;
  const light = g.createLinearGradient(x0 - 10, y0, x1 + 10, y0 + Math.max(60, box.height * 0.8));
  light.addColorStop(0, 'rgba(255, 236, 206, 0.16)'); light.addColorStop(0.45, 'rgba(60, 40, 26, 0)'); light.addColorStop(1, 'rgba(40, 26, 18, 0.46)');
  g.fillStyle = light; g.fillRect(x0 - 40, y0 - 30, box.width + 80, box.height + 40);
  // soft folds, lump under lump: a dark crease below each, a wet lick on its shoulder; never a ring round one (ringed, they were stones)
  const d = 40, ny = Math.max(1, Math.round(box.height / 34));
  g.lineCap = 'round';
  for (let j = 0; j < ny; j++) {
    const nx = Math.max(1, Math.round(box.width / 38));
    for (let i = 0; i <= nx; i++) {
      const k = j * 7 + i, r = d * (0.42 + 0.14 * rnd(k + 9)), x = x0 + ((i + (j % 2 ? 0.5 : 0)) * box.width) / nx + 6 * (rnd(k) - 0.5), y = y0 + 14 + ((j + 0.25) * (box.height - 16)) / ny + 7 * (rnd(k + 4) - 0.5);
      g.strokeStyle = 'rgba(48, 32, 22, 0.42)'; g.lineWidth = 3.6; g.beginPath(); g.arc(x, y, r, 0.35, 2.3 + 0.5 * rnd(k + 1)); g.stroke();
      g.strokeStyle = 'rgba(232, 214, 190, 0.2)'; g.lineWidth = 7; g.beginPath(); g.arc(x, y, r * 0.72, 3.5, 4.9); g.stroke();
      if (rnd(k + 6) > 0.35) { g.strokeStyle = 'rgba(250, 242, 228, 0.86)'; g.lineWidth = 2.8; g.beginPath(); g.arc(x, y, r * 0.76, 3.7, 4.25 + 0.4 * rnd(k + 8)); g.stroke(); }
    }
  }
  // two or three holes somebody breathes through
  for (let i = 0; i < 3; i++) { const x = x0 + box.width * (0.24 + 0.52 * rnd(i + 31)), y = y0 + 24 + (box.height - 44) * rnd(i + 41); if (box.height < 60 && i) break; g.fillStyle = 'rgba(232, 214, 190, 0.5)'; g.beginPath(); g.ellipse(x, y + 1.6, 6.4, 4.4, 0, 0, 7); g.fill(); g.fillStyle = '#2f2119'; g.beginPath(); g.ellipse(x, y, 5.4, 3.6, 0, 0, 7); g.fill(); }
  g.restore();
  // a petal in it shows through a hollow
  if (row.holds === 'petal') {
    const x = (row.x0 + row.x1) / 2, y = plug ? (row.top + row.floor) / 2 : row.floor - 46;
    if (x > x0 + 4 && x < x1 - 4) {
      g.strokeStyle = '#2f2119'; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, HOLLOW, HOLLOW * 0.94, 0, 0, 7); g.stroke();
      g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.ellipse(x, y, HOLLOW - 1, HOLLOW * 0.94 - 1, 0, 0, 7); g.fill();
      g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#33251c'; g.beginPath(); g.ellipse(x, y, HOLLOW, HOLLOW * 0.94, 0, 0, 7); g.globalAlpha = 0.45; g.fill(); g.globalAlpha = 1;
    }
  }
  g.globalCompositeOperation = 'source-over';
  return true;
}
