/**
 * mudArt — SOFT MUD drawn (softMud.ts, ENG-W6MUD). Every picture is a NAMED STAND-IN for the painted frame of the same name (MUD_FRAMES), found
 * through one lookup (`mudPic`): the lumps and the puddle are cut from Matt's own mud painting (tools/art/w6mud), the crab from his crab's clips;
 * the spoon and the lunch are drawn here till they are painted. A body of mud is baked once, and again at each scoop (three times in its life);
 * a frame only stamps. Told by shape, never by colour alone: wet clay that has slumped, no straight side, hung from the rock, runs down it, bubbles that swell and pop.
 */
import { trackAtlas } from './atlasLoader.ts';
import type { DigHolds, DigRow } from './softMud.ts';

/** the stand-ins by the painted frame's name: size in game px (Pokey stands 89), how many pictures, what it is */
export const MUD_FRAMES = {
  lump: { w: 72, h: 72, n: 5, what: 'a ragged wet clod of mud, five of them, no two alike: torn edges, a wet glint, dark underneath. Thrown one of about 30 px with small ones round it' },
  puddle: { w: 240, h: 72, n: 1, what: 'what is left on the floor when it has been dug: a flat wet puddle of it (Matt\'s own)' },
  bubble: { w: 26, h: 26, n: 1, what: 'a mud bubble swelling before it pops' },
  crab: { w: 88, h: 75, n: 11, what: 'a very cross crab: 7 of its walk, 4 snapping at him (Matt\'s own)' },
  spoon: { w: 22, h: 64, n: 1, what: 'a big wooden soup spoon, muddy' },
  cloud: { w: 96, h: 80, n: 1, what: 'a slow brown cloud of mud in clear water, soft all round, denser low in its middle' },
  print: { w: 27, h: 13, n: 1, what: 'his small footprint pressed in wet mud, from low beside it: a pad and three claw marks ahead of it, walking right; dark and wet inside, a lit rim at its near edge' },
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
    const raw = sheet(name === 'crab' ? 'crab' : 'mud');
    if (!raw) return null;
    const img = name === 'crab' ? raw : (clods ??= clay(raw));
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
/** the clods and the puddle, toward the clay: made once from the sheet */
let clods: CanvasImageSource | null = null;
function clay(img: HTMLImageElement): CanvasImageSource {
  if (typeof document === 'undefined' || !img.width) return img;
  const c = document.createElement('canvas'), g = c.getContext('2d');
  if (!g) return img;
  c.width = img.width; c.height = img.height;
  g.drawImage(img, 0, 0);
  toClay(c);
  return c;
}
export function warmMud(holds: Iterable<DigHolds | undefined>): void {
  sheet('mud');
  mudPic('bubble');
  for (const h of holds) if (h === 'crab') sheet('crab'); else if (h === 'spoon' || h === 'lunch') mudPic(h);
}

const INK = '#29231f', CLAY = '#625a50', WET = '#ddd9cf';
/** ONE LOOK FOR ALL OF WORLD 6 (the lead, 12-23: brown and shiny by night it read as chocolate; the evening of 6-4 made the same paint the gray clay it should be): every mud
 *  picture is drawn toward this gray, this much, in every hour, and its shine is a wet film, never a glaze */
export const MUD_CLAY = { tone: '#6c675f', k: 0.6, shine: 0.5 } as const;
/** this canvas's whole picture drawn toward the clay; what is clear stays clear. At a bake only */
let copy: HTMLCanvasElement | null = null;
export function toClay(canvas: HTMLCanvasElement): void {
  const g = canvas.getContext('2d'), c = (copy ??= document.createElement('canvas')), q = c.getContext('2d'), w = canvas.width, h = canvas.height;
  if (!g || !q || !w || !h) return;
  c.width = w; c.height = h;
  q.drawImage(canvas, 0, 0);
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'color'; g.globalAlpha = MUD_CLAY.k; g.fillStyle = MUD_CLAY.tone;
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-in'; g.globalAlpha = 1;
  g.drawImage(c, 0, 0);
  g.restore();
  // (the copy is not kept: a wall's is two megabytes)
  c.width = c.height = 1;
}
const PAINT: Record<'bubble' | 'cloud' | 'print' | 'spoon' | 'lunch', (g: G, w: number, h: number) => void> = {
  bubble(g, w, h) {
    g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 2, 0, 7); g.fillStyle = CLAY; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.2; g.stroke();
    g.strokeStyle = WET; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 6, 3.5, 4.7); g.stroke();
  },
  cloud(g, w, h) {
    for (const [x, y, r, a] of [[0.5, 0.56, 0.36, 0.8], [0.3, 0.52, 0.24, 0.55], [0.7, 0.48, 0.26, 0.55], [0.48, 0.32, 0.24, 0.48]] as const) {
      const q = g.createRadialGradient(x * w, y * h, 0, x * w, y * h, r * w);
      q.addColorStop(0, `rgba(92, 84, 74, ${a})`); q.addColorStop(0.55, `rgba(100, 92, 82, ${0.55 * a})`); q.addColorStop(1, 'rgba(100, 92, 82, 0)');
      g.fillStyle = q; g.fillRect(0, 0, w, h);
    }
  },
  print(g, w, h) {
    // (pressed in: the lit rim first, a hair lower, and the dark of the print over it)
    const foot = (dy: number, ink: string) => {
      g.fillStyle = g.strokeStyle = ink; g.lineCap = 'round';
      g.beginPath(); g.ellipse(8, h / 2 + dy, 6.6, 3.9, 0, 0, 7); g.fill();
      for (const [y, x, lw] of [[-4, 21, 2.3], [0, 24.4, 2.6], [4, 21, 2.3]] as const) { g.lineWidth = lw; g.beginPath(); g.moveTo(16, h / 2 + dy + y * 0.72); g.lineTo(x, h / 2 + dy + y); g.stroke(); }
    };
    foot(1.7, 'rgba(255, 240, 214, 0.36)'); foot(0, 'rgba(58, 34, 22, 0.44)'); g.save(); g.translate(1.2, 0.5); g.scale(0.86, 0.9); foot(0, 'rgba(58, 34, 22, 0.42)'); g.restore();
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
export const warmPrint = (): void => { mudPic('print'); };
/** one footprint, its middle at (x, y), the way he went: the one picture, no more state than a mirror */
export function stampPrint(ctx: G, x: number, y: number, way: 1 | -1): void {
  const c = mudPic('print');
  if (!c) return;
  const f = MUD_FRAMES.print;
  if (way < 0) { ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1); ctx.drawImage(c.img, -f.w / 2, -f.h / 2, f.w, f.h); ctx.restore(); } else ctx.drawImage(c.img, x - f.w / 2, y - f.h / 2, f.w, f.h);
}
/** the spoon lying down, its middle at x on a top at y: a shade under it, its bowl to the left */
export function stampSpoonLying(ctx: G, x: number, y: number): void {
  const c = mudPic('spoon'), f = MUD_FRAMES.spoon, k = 0.82;
  if (!c) return;
  ctx.save(); ctx.translate(x, y - 5);
  ctx.fillStyle = 'rgba(30, 18, 12, 0.3)'; ctx.beginPath(); ctx.ellipse(0, 6, f.h * k * 0.5, 3, 0, 0, 7); ctx.fill();
  ctx.rotate(-Math.PI / 2 + 0.05); ctx.scale(0.62, 1); ctx.drawImage(c.img, (-f.w * k) / 2, (-f.h * k) / 2, f.w * k, f.h * k);
  ctx.restore();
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

/** THE LIGHT IN A DUG HOLE (DigRow.light): round light that fills the hole, two layers of it, and a soft shaft up out of it. Two pictures, baked once, soft, at half
 *  size, laid with 'screen': as one it was a rectangle half a screen big, most of it empty. From the hole's middle (px), the shaft to the right */
export const HOLE_LIGHT = { x1: 640, rgb: ['255, 206, 140', '255, 176, 108', '255, 150, 90'], scale: 0.5, glow: { x0: -170, x1: 300, y0: -110, y1: 110 }, shaft: { x: 250, y: -110, rx: 380, ry: 78, turn: -0.55 } } as const;
let glow: HTMLCanvasElement | null = null, shaft: HTMLCanvasElement | null = null;
/** soft ellipses on a canvas of its own, (x, y) of its middle: how long, how wide, its turn, how strong */
function soft(w: number, h: number, ox: number, oy: number, list: ReadonlyArray<readonly [number, number, number, number, number, number]>): HTMLCanvasElement | null {
  const L = HOLE_LIGHT, c = document.createElement('canvas');
  c.width = w * L.scale; c.height = h * L.scale;
  const g = c.getContext('2d');
  if (!g) return null;
  g.setTransform(L.scale, 0, 0, L.scale, ox * L.scale, oy * L.scale);
  g.globalCompositeOperation = 'screen';
  for (const [x, y, rx, ry, turn, a] of list) {
    g.save(); g.translate(x, y); g.rotate(turn); g.scale(rx / 100, ry / 100);
    const q = g.createRadialGradient(0, 0, 0, 0, 0, 100);
    q.addColorStop(0, `rgba(${L.rgb[0]}, ${a})`); q.addColorStop(0.4, `rgba(${L.rgb[1]}, ${0.45 * a})`); q.addColorStop(1, `rgba(${L.rgb[2]}, 0)`);
    g.fillStyle = q; g.fillRect(-100, -100, 200, 200); g.restore();
  }
  return c;
}
export function warmHole(): void {
  if (glow || typeof document === 'undefined') return;
  const G0 = HOLE_LIGHT.glow, F = HOLE_LIGHT.shaft;
  glow = soft(G0.x1 - G0.x0, G0.y1 - G0.y0, -G0.x0, -G0.y0, [[0, 0, 170, 100, 0, 1], [0, 0, 110, 74, 0, 1], [110, 0, 190, 90, -0.3, 0.9]]);
  shaft = soft(2 * F.rx, 2 * F.ry, F.rx, F.ry, [[0, 0, F.rx, F.ry, 0, 1]]);
}
/** the light, its hole's middle at (x, y), between the water's top and the hole's floor */
export function stampHoleLight(ctx: G, x: number, y: number, side: -1 | 1, top: number, floor: number, a: number): void {
  warmHole();
  if (!glow || !shaft || a <= 0) return;
  const L = HOLE_LIGHT, B = L.glow, F = L.shaft, t = Math.max(B.y0, top - y), b = Math.min(B.y1, floor - y);
  ctx.save(); ctx.globalAlpha *= a; ctx.globalCompositeOperation = 'screen';
  ctx.translate(x, y); if (side < 0) ctx.scale(-1, 1);
  if (b - t > 1) ctx.drawImage(glow, 0, (t - B.y0) * L.scale, glow.width, (b - t) * L.scale, B.x0, t, B.x1 - B.x0, b - t);
  ctx.beginPath(); ctx.rect(-L.x1, top - y, 2 * L.x1, floor - top); ctx.clip();
  ctx.translate(F.x, F.y); ctx.rotate(F.turn);
  ctx.drawImage(shaft, -F.rx, -F.ry, 2 * F.rx, 2 * F.ry);
  ctx.restore();
}

/** how far a body is drawn past its hard box: to its sides, over it (up onto the rock it hangs from), under a plug (px) */
export const BULGE = { side: 50, top: 48, drip: 40 } as const;
/** a hollow in it round a petal: its size (px); his paws' height over the floor */
const HOLLOW = 23, PAWS = 48;
type Pt = [number, number];
/** a smooth line through the points, on from where the pen is */
function through(g: G, p: readonly Pt[]): void {
  for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
  const e = p[p.length - 1]; g.lineTo(e[0], e[1]);
}
/**
 * a body of mud as it is now (its box), baked: `canvas` covers the row and its BULGE; false until the sheet is in. WET CLAY, not a wall: no straight side.
 * A wall hangs on the rock over it (`hung`) and slumps down from it to a wide foot, long wet runs on it; where he dug there is a bite at his paws' height and
 * the rest sags over it. A plug clings to both sides of its shaft and sags in the middle. A mound is a heap with fallen shoulders
 */
export function bakeBody(canvas: HTMLCanvasElement, row: DigRow, box: { x: number; y: number; width: number; height: number }, hung = false): boolean {
  const g = canvas.getContext('2d'), paint = mudPic('puddle');
  if (!g || !paint) return false;
  const W = row.x1 - row.x0 + 2 * BULGE.side, H = row.floor - row.top + BULGE.top + BULGE.drip, plug = row.kind === 'plug';
  if (canvas.width !== Math.ceil(W * DENSITY)) { canvas.width = Math.ceil(W * DENSITY); canvas.height = Math.ceil(H * DENSITY); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.setTransform(DENSITY, 0, 0, DENSITY, (BULGE.side - row.x0) * DENSITY, (BULGE.top - row.top) * DENSITY);
  const x0 = box.x, x1 = box.x + box.width, y0 = box.y, y1 = box.y + box.height, w = box.width, m = (x0 + x1) / 2;
  const rnd = (k: number) => ((Math.sin(k * 12.9898 + row.x0 * 0.37) * 43758.5453) % 1 + 1) % 1, dug = [box.x > row.x0 + 1, x1 < row.x1 - 1] as const;
  // its outline, once round from the top left
  const left: Pt[] = [], right: Pt[] = [], over: Pt[] = [], under: Pt[] = [];
  if (plug) {
    // (it was up to the brim: what he has dug has left a smear on both sides of the shaft)
    const lip = row.top - 5;
    over.push([row.x0 - 8, lip + 9], [row.x0 - 6, lip], [row.x0 + 3, lip - 1], [row.x0 + 10, lip + 6], [row.x0 + 10 + 3 * rnd(1), (lip + y0) / 2 + 3], [row.x0 + 22, y0 + 1], [m - w * 0.16, y0 + 5], [m + w * 0.18, y0 + 4], [row.x1 - 22, y0 + 1], [row.x1 - 10 - 3 * rnd(2), (lip + y0) / 2 + 3], [row.x1 - 10, lip + 6], [row.x1 - 3, lip - 1], [row.x1 + 6, lip], [row.x1 + 8, lip + 9]);
    // (clinging further down each side, thin there; and the middle has sagged, with a drip)
    under.push([row.x1 + 7, y1 + 12], [row.x1 + 3, y1 + 22], [row.x1 - 8, y1 + 24], [row.x1 - 17, y1 + 17], [row.x1 - 27, y1 + 7], [m + w * 0.24, y1 + 7], [m + 19, y1 + 13], [m + 13, y1 + 26], [m + 3, y1 + 32], [m - 7, y1 + 27], [m - 13, y1 + 15], [m - w * 0.24, y1 + 8], [row.x0 + 28, y1 + 8], [row.x0 + 17, y1 + 20], [row.x0 + 7, y1 + 28], [row.x0 - 4, y1 + 25], [row.x0 - 7, y1 + 13]);
  } else if (row.kind === 'mound') {
    const h = box.height, L = dug[0] ? 0.55 : 1, R = dug[1] ? 0.55 : 1;
    over.push([x0 - 36 * L, y1 + 3], [x0 - 18 * L, y1 - 7], [x0 - 9, y1 - h * 0.3], [x0 - 4, y1 - h * 0.56], [x0 + w * 0.09, y1 - h * 0.86], [x0 + w * 0.24, y0 - 1], [m - w * 0.12, y0 + 1], [m + w * 0.02, y0 - 11], [x0 + w * 0.7, y0 - 5], [x1 - w * 0.13, y1 - h * 0.82], [x1 - 1, y1 - h * 0.6], [x1 + 7, y1 - h * 0.28], [x1 + 18 * R, y1 - 8], [x1 + 38 * R, y1 + 3]);
    // (bitten where his paws were)
    if (dug[0]) over.splice(2, 2, [x0 + 8, y1 - 22], [x0 + 16, y1 - 40], [x0 - 6, y1 - h * 0.74]);
    if (dug[1]) over.splice(-4, 2, [x1 + 6, y1 - h * 0.74], [x1 - 16, y1 - 40], [x1 - 8, y1 - 22]);
  } else {
    const top = hung ? row.top - 34 : row.top + 4, bite = Math.min(26, w * 0.42), N = 30;
    for (const side of [0, 1] as const) for (let i = 0; i <= N; i++) {
      const v = i / N, y = top + (y1 + 3 - top) * v, a = (y1 - PAWS - y) / 25, ph = side * 2.1 + rnd(5) * 6;
      // (wide where it holds the rock, drawn in under that, a sag, and a foot run out over the floor)
      const belly = (n: number, at: number) => { const u = (((v * n + at) % 1) + 1) % 1; return u < 0.78 ? (u / 0.78) ** 1.6 : ((1 - u) / 0.22) ** 1.3; };
      let o = (hung ? 24 * Math.exp(-v * 9) : -20 * Math.exp(-v * 9)) - 6 + (side ? 15 : 12) * belly(side ? 2.3 : 2.9, side ? 0.35 : 0.1 + 0.3 * rnd(6)) + 36 * Math.max(0, (v - 0.7) / 0.3) ** 1.9 * (side ? 1.12 : 0.9) + 2.2 * Math.sin(v * 13 + ph);
      if (dug[side]) o += -bite * Math.exp(-a * a) + 15 * Math.exp(-(((y1 - 112 - y) / 27) ** 2)) - 9 * Math.max(0, (v - 0.8) / 0.2);
      (side ? right : left).push([side ? x1 + o : x0 - o, y]);
    }
    const [a, b] = [left[0], right[0]], n = 6;
    // (its top is torn, up over the rock's foot; standing free, a low round back)
    for (let i = 1; i < n; i++) over.push([a[0] + ((b[0] - a[0]) * i) / n, a[1] - (hung ? 3 + 10 * rnd(i + 11) : 15 * Math.sin((Math.PI * i) / n) + 3 * rnd(i))]);
  }
  const outline = () => {
    g.beginPath();
    if (plug) { g.moveTo(over[0][0], over[0][1]); through(g, over); g.lineTo(under[0][0], under[0][1]); through(g, under); }
    else if (row.kind === 'mound') { g.moveTo(over[0][0], over[0][1]); through(g, over); }
    else { const up = [...left].reverse(); g.moveTo(up[0][0], up[0][1]); through(g, up); through(g, over); through(g, right); }
    g.closePath();
  };
  g.lineJoin = 'round'; g.lineCap = 'round';
  outline(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
  g.fillStyle = '#5b4230'; g.fill();
  g.save(); outline(); g.clip();
  // Matt's own mud paint, laid once, large and soft
  g.globalAlpha = 0.55; g.drawImage(paint.img, 1210, 10, 124, 124, row.x0 - BULGE.side, row.top - BULGE.top, W, H); g.globalAlpha = 1;
  // it has come down in layers, one over another, each with a thick lip that droops in fingers; a wet glint on the fat of some
  const y00 = plug ? row.top : hung ? row.top - 34 : y0, tall = y1 - y00, L = plug ? 1 : Math.max(2, Math.round(tall / 46)), xa = x0 - 46, xb = x1 + 46;
  for (let k = L - 1; k >= 0; k--) {
    const base = y00 + (tall * (k + 0.62)) / (L + 0.35), n = Math.max(3, Math.round((xb - xa) / 27)), lip: Pt[] = [], tips: Array<[number, number, number]> = [];
    for (let i = 0; i <= n; i++) {
      const x = xa + ((xb - xa) * (i + 0.36 * (rnd(k * 17 + i) - 0.5))) / n, q = rnd(k * 31 + i * 7 + 3), long = q > 0.66 ? 20 + 22 * q : 5 + 9 * q, r = 5 + 3.5 * rnd(k * 13 + i);
      const y = base + 7 * Math.sin(i * 1.3 + k * 2) ;
      lip.push([x - r - 4, y], [x - r, y + long * 0.55], [x - r * 0.7, y + long], [x + r * 0.7, y + long], [x + r, y + long * 0.5], [x + r + 4, y - 1]);
      tips.push([x, y + long, r]);
    }
    const layer = (dy: number) => { g.beginPath(); g.moveTo(xa, y00 - 30); g.lineTo(xa, lip[0][1] + dy); through(g, lip.map(([x, y]) => [x, y + dy] as Pt)); g.lineTo(xb, y00 - 30); g.closePath(); };
    g.fillStyle = 'rgba(16, 9, 6, 0.34)'; layer(6); g.fill();
    g.fillStyle = 'rgba(16, 9, 6, 0.30)'; layer(2.5); g.fill();
    // (each layer a little lighter than the one under it)
    g.fillStyle = `rgb(${96 - 9 * k}, ${70 - 7 * k}, ${51 - 6 * k})`; layer(0); g.fill();
    g.save(); layer(0); g.clip();
    g.globalAlpha = 0.4; g.drawImage(paint.img, 1210, 10, 124, 124, xa, base - 90, xb - xa, 150); g.globalAlpha = 1;
    g.strokeStyle = 'rgba(214, 178, 138, 0.34)'; g.lineWidth = 5; layer(-1); g.stroke();
    g.restore();
    tips.forEach(([x, y, r], i) => { if (rnd(k * 23 + i) < 0.42) return; g.strokeStyle = `rgba(255, 247, 232, ${0.86 * MUD_CLAY.shine})`; g.lineWidth = 2; g.beginPath(); g.moveTo(x - r * 0.45, y - 11); g.quadraticCurveTo(x - r * 0.6, y - 5, x - r * 0.2, y - 2.6); g.stroke(); });
  }
  // darker toward the foot, and on the side away from the light
  const shade = (a: [number, number, number, number], stops: Array<[number, string]>) => { const q = g.createLinearGradient(...a); for (const [u, c] of stops) q.addColorStop(u, c); g.fillStyle = q; g.fillRect(row.x0 - BULGE.side, row.top - BULGE.top, W, H); };
  shade([0, plug ? row.top : y0 - 30, 0, y1 + (plug ? 30 : 4)], [[0, 'rgba(255, 226, 186, 0.10)'], [0.45, 'rgba(24, 15, 10, 0.04)'], [1, 'rgba(20, 12, 8, 0.60)']]);
  shade([x0 - 16, 0, x1 + 18, 0], [[0, 'rgba(255, 226, 186, 0.12)'], [0.4, 'rgba(24, 15, 10, 0)'], [1, 'rgba(18, 11, 7, 0.42)']]);
  // where his paws were: the hollow in its own shadow, his claws' three marks in it
  if (!plug) for (const side of [0, 1] as const) if (dug[side]) {
    const d = side ? -1 : 1, x = (side ? x1 : x0) + d * 6, y = y1 - (row.kind === 'mound' ? 36 : PAWS);
    const q = g.createRadialGradient(x, y, 4, x, y, 38); q.addColorStop(0, 'rgba(16, 9, 6, 0.62)'); q.addColorStop(1, 'rgba(16, 9, 6, 0)'); g.fillStyle = q; g.fillRect(x - 40, y - 40, 80, 80);
    g.strokeStyle = 'rgba(214, 180, 142, 0.45)'; g.lineWidth = 2.2; for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(x + d * 6, y + k * 9 - 4); g.quadraticCurveTo(x + d * 17, y + k * 9 - 1, x + d * 24, y + k * 9 + 5); g.stroke(); }
  }
  // the wet shine along its edge: under the outline, on the light's side whole, on the far side only here and there
  outline(); g.strokeStyle = `rgba(255, 240, 216, ${0.34 * MUD_CLAY.shine})`; g.lineWidth = 9; g.setLineDash([64, 20, 30, 44]); g.stroke();
  outline(); g.strokeStyle = `rgba(255, 250, 240, ${0.72 * MUD_CLAY.shine})`; g.lineWidth = 6.4; g.setLineDash([26, 70, 14, 96]); g.lineDashOffset = 18; g.stroke(); g.setLineDash([]); g.lineDashOffset = 0;
  outline(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
  g.restore();
  // a petal in it shows through a hollow
  if (row.holds === 'petal') {
    const x = (row.x0 + row.x1) / 2, y = plug ? (row.top + row.floor) / 2 : row.floor - 46;
    if (x > x0 + 14 && x < x1 - 14) {
      const hole = (r: number) => { g.beginPath(); g.ellipse(x, y, r * 1.04, r, 0.3, 0, 7); };
      g.strokeStyle = 'rgba(226, 196, 160, 0.5)'; g.lineWidth = 2.4; hole(HOLLOW + 3); g.stroke();
      g.globalCompositeOperation = 'destination-out'; hole(HOLLOW); g.fill();
      g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#1f1510'; g.globalAlpha = 0.5; hole(HOLLOW + 1); g.fill(); g.globalAlpha = 1;
    }
  }
  g.globalCompositeOperation = 'source-over';
  toClay(canvas);
  return true;
}
