/**
 * w5FeastArt — THE FEAST'S ONE LOOKUP (ENG-W5D): every picture the feast draws (w5FeastLook.ts) is asked for here by its frame's name, at
 * the size the piece needs. The painted atlas (the art lane's, 12-22) drops in as FEAST_ATLAS: a name it holds is drawn from it; a name it
 * does not is a STAND-IN cut from art already in the game (w5-props.webp, puzzle-kit.webp). Nothing here is drawn in code.
 */
import { KIT_ART } from './puzzleAtlasData.ts';
import { kitSheet } from './puzzleArt.ts';
import { w5Sheet } from './w5Art.ts';
import { W5_FRAMES } from './w5PropsData.ts';
import { bakeCrumbs, bakeFolds, bakeHem } from './w5FeastTable.ts';
import { bakeIcing, bakeIcingEnd, bakeIcingWall, bakeSide, ICING } from './w5FeastIcing.ts';
import { peekPainted, shownStem } from './paintedBackdrops.ts';

/** the world whose sheets these are cut from, and whose sky stands behind them */
const WORLD = 5;
/** the dusk under the table: what the cloth's folds sink into (the drops' own dark) */
export const DUSK = '#38241d';

/** every frame by name (the list the lead sent the art lane): its size in game px */
export const FEAST_FRAMES = {
  cubeA: [60, 60], cubeB: [60, 60], cream: [240, 40], jellyA: [96, 70], jellyB: [96, 70], jellyC: [96, 70], jellyBig: [240, 96],
  cookie: [130, 40], cookieCrack1: [130, 40], cookieCrack2: [130, 40], crumbA: [14, 14], crumbB: [14, 14], crumbC: [14, 14],
  icingTop: [ICING.w, ICING.h], icingEnd: [64, 108], icingEndLong: [64, 108], icingWall: [64, 108], cakeSide: [26, 240], icingBody: [1024, 480],
  plateL: [44, 50], plateM: [60, 20], plateR: [44, 50], hem: [16, 64], crumbs: [56, 16], clothEnd: [120, 88], beetleA: [120, 78], beetleB: [120, 78], cakeA: [72, 74], cakeB: [72, 74], cakeC: [72, 74],
  ribbonBow: [70, 56], ribbonMid: [40, 128], ribbonTail: [44, 70], clothTop: [560, 88], clothFace: [768, 512],
  farFork: [82, 184], farSpoon: [88, 172], farTeapot: [186, 141], farCup: [134, 101], farCakes: [178, 152], farPlate: [196, 111], farTable: [560, 88],
} as const;
export type FeastFrame = keyof typeof FEAST_FRAMES;

interface Cut { x: number; y: number; w: number; h: number }
/** the painted atlas: its picture and its frames (sheet px), or null: every frame is a stand-in */
export const FEAST_ATLAS: { sheet: () => HTMLImageElement | null; frames: Partial<Record<FeastFrame, Cut>> } | null = null;

const in5 = (n: keyof typeof W5_FRAMES, c?: Cut): ['w5', Cut] => { const f = W5_FRAMES[n]; return ['w5', c ? { x: f.x + c.x, y: f.y + c.y, w: c.w, h: c.h } : f]; };
const inKit = (n: keyof typeof KIT_ART, c?: Cut): ['kit', Cut] => { const f = KIT_ART[n]; return ['kit', c ? { x: f.x + c.x, y: f.y + c.y, w: c.w, h: c.h } : f]; };
const at = (x: number, y: number, w: number, h: number): Cut => ({ x, y, w, h });

/** THE CAKE'S INSIDE, a stand-in for the painted strip (OWED): sponge, cream and jam cut from the game's own painted cakes and laid in layers of
 *  every thickness, each edge its own slow wave, 1024 x 960 before it repeats: more than a screen of it either way */
function bakeCake(g: CanvasRenderingContext2D, img: HTMLImageElement): void {
  const [W, H] = FEAST_FRAMES.icingBody, S = W5_FRAMES.cakeSponge, C = W5_FRAMES.cakeCherry;
  const TEX = { sponge: at(S.x + 50, S.y + 139, 50, 9), light: at(S.x + 50, S.y + 109, 50, 6), cream: at(S.x + 50, S.y + 122, 50, 6), jam: at(C.x + 51, C.y + 84, 28, 5) };
  // (what, how thick): never the same run twice
  const LAY: Array<[keyof typeof TEX, number]> = [['sponge', 88], ['cream', 20], ['light', 58], ['jam', 13], ['cream', 26], ['sponge', 112], ['jam', 18], ['light', 70], ['cream', 34], ['sponge', 64], ['cream', 15], ['light', 96],
    ['jam', 15], ['cream', 22], ['sponge', 78], ['cream', 30], ['light', 52], ['jam', 20], ['sponge', 104], ['cream', 25]];
  // (an edge's wave: whole turns across the tile, so its two ends meet)
  const wave = (i: number, x: number) => { const u = (x / W) * 2 * Math.PI; return 5 * Math.sin(u + i * 2.1) + 3.4 * Math.sin(2 * u + i * 4.7) + 2.2 * Math.sin(5 * u + i * 1.3) + 1.2 * Math.sin(9 * u + i * 3.9); };
  const edge = (i: number, y: number) => { for (let x = 0; x <= W; x += 8) g.lineTo(x, y + wave(i, x)); };
  // (from the last layer, over the top, to the first again, under the foot: the tile meets itself on a wave both ways)
  const n = LAY.length;
  let y = -LAY[n - 1][1];
  for (let j = -1; j <= n; j++) {
    const i = (j + n) % n, [what, h] = LAY[i], t = TEX[what];
    g.save();
    g.beginPath();
    edge(i, y);
    g.lineTo(W, H + 40); g.lineTo(0, H + 40);
    g.closePath();
    g.clip();
    // (its paint pulled out along the layer, there and back, so the tile's two sides meet)
    g.drawImage(img, t.x, t.y, t.w, t.h, 0, y - 14, W / 2 + 1, h + 30);
    g.translate(W, 0);
    g.scale(-1, 1);
    g.drawImage(img, t.x, t.y, t.w, t.h, 0, y - 14, W / 2 + 1, h + 30);
    g.restore();
    g.beginPath();
    edge(i, y);
    g.strokeStyle = what === 'jam' || LAY[(i + n - 1) % n][0] === 'jam' ? 'rgba(150, 62, 96, 0.5)' : 'rgba(150, 92, 48, 0.42)';
    g.lineWidth = 1.6;
    g.stroke();
    // (the sponge's crumb: small holes, each in its own place)
    if (what === 'sponge' || what === 'light') for (let k = 0; k < h * 0.7; k++) {
      const a = (k * 0.618034 + i * 0.37) % 1, b = (k * 0.754878 + i * 0.21) % 1, r = 1 + 2.2 * ((k * 0.381966) % 1);
      g.fillStyle = k % 3 ? 'rgba(168, 104, 48, 0.28)' : 'rgba(255, 238, 200, 0.4)';
      g.beginPath();
      g.ellipse(6 + a * (W - 12), y + 14 + b * Math.max(1, h - 26), r * 1.5, r, 0, 0, 2 * Math.PI);
      g.fill();
    }
    y += h;
  }
}

/** STAND-INS (OWED: each of these painted): where each is cut from. `tile`: laid this many times across and down, every other one across mirrored,
 *  baked once into one picture (a face the game tiles). `haze`: sunk toward the played sky's colour, solid (a thing far off; its
 *  painting too, so paint it in its own plain colours, never misted or blue) */
const STAND_IN: Record<FeastFrame, { from: ['w5' | 'kit', Cut]; tile?: [number, number]; haze?: true; /** (sunk this far, not HAZE) */ deep?: number; bake?: (g: CanvasRenderingContext2D, img: HTMLImageElement) => void; /** a baked one's pixels a game px (1) */ res?: number }> = {
  cubeA: { from: in5('cakeSponge', at(4, 60, 144, 92)) }, cubeB: { from: in5('cakeCherry', at(8, 66, 114, 92)) },
  cream: { from: in5('silkLump'), tile: [3, 1] },
  jellyA: { from: inKit('mushroom', at(0, 0, 69, 43)) }, jellyB: { from: inKit('mushroom', at(0, 0, 69, 43)) }, jellyC: { from: inKit('mushroom', at(0, 0, 69, 43)) },
  jellyBig: { from: inKit('mushroom', at(0, 0, 69, 43)) },
  cookie: { from: in5('doilyStool', at(0, 0, 224, 90)) }, cookieCrack1: { from: in5('doilyStool', at(0, 0, 224, 90)) }, cookieCrack2: { from: in5('doilyStool', at(0, 0, 224, 90)) },
  crumbA: { from: inKit('pebble') }, crumbB: { from: inKit('pebble') }, crumbC: { from: inKit('pebble') },
  icingTop: { from: in5('cakeSponge'), bake: bakeIcing, res: 1.5 }, icingEnd: { from: in5('cakeSponge'), bake: (g) => bakeIcingEnd(g, false), res: 1.5 },
  icingEndLong: { from: in5('cakeSponge'), bake: (g) => bakeIcingEnd(g, true), res: 1.5 }, icingWall: { from: in5('cakeSponge'), bake: bakeIcingWall, res: 1.5 }, cakeSide: { from: in5('cakeSponge'), bake: (g) => bakeSide(g, 26, 240), res: 1.5 },
  plateL: { from: in5('cakeTier2', at(0, 114, 44, 50)) }, plateM: { from: in5('cakeTier2', at(66, 144, 60, 20)) }, plateR: { from: in5('cakeTier2', at(148, 114, 44, 50)) },
  hem: { from: in5('cakeTier2'), bake: (g) => bakeHem(g, 16, 64) }, crumbs: { from: in5('cakeTier2'), bake: (g) => bakeCrumbs(g, 56, 16), res: 1.5 }, clothEnd: { from: in5('doilyLong', at(0, 2, 136, 106)) },
  icingBody: { from: in5('cakeSponge'), bake: bakeCake },
  beetleA: { from: inKit('b15') }, beetleB: { from: inKit('b16') },
  cakeA: { from: in5('cakeSponge') }, cakeB: { from: in5('cakeCherry') }, cakeC: { from: in5('cupcake2') },
  ribbonBow: { from: in5('orchidPink') }, ribbonMid: { from: in5('silkSheet', at(58, 60, 70, 130)) }, ribbonTail: { from: in5('silkSheet', at(48, 170, 70, 90)) },
  clothTop: { from: in5('doilyLong', at(150, 2, 317, 106)), tile: [2, 1] }, clothFace: { from: in5('silkSheet'), bake: (g) => bakeFolds(g, 768, 512, DUSK), res: 0.75 },
  farFork: { from: in5('lantern2'), haze: true }, farSpoon: { from: in5('lantern'), haze: true }, farTeapot: { from: in5('teapot2'), haze: true },
  farCup: { from: in5('teacup2'), haze: true }, farCakes: { from: in5('cakeTier2'), haze: true }, farPlate: { from: in5('cakePlate2'), haze: true }, farTable: { from: in5('doilyLong', at(150, 2, 317, 106)), tile: [2, 1], haze: true, deep: 0.74 },
};

export interface Pic { img: CanvasImageSource; x: number; y: number; w: number; h: number; painted: boolean }
const baked = new Map<FeastFrame, Pic>();
/** how far a far thing is sunk toward the sky */
const HAZE = 0.5;
/** which painted sky the hazed pictures were baked under */
let hazedUnder = '';
/** the colour of the sky being played, over a baked picture: the backdrop's own far strip, its middle, shrunk to one colour (no reading back) */
function haze(g: CanvasRenderingContext2D, cv: HTMLCanvasElement, far: HTMLImageElement, deep: number): void {
  let from: CanvasImageSource = far, r = [0, far.naturalHeight * 0.4, far.naturalWidth, far.naturalHeight * 0.4];
  for (const k of [64, 8, 1]) {
    const c = document.createElement('canvas');
    c.width = c.height = k;
    c.getContext('2d')!.drawImage(from, r[0], r[1], r[2], r[3], 0, 0, k, k);
    from = c;
    r = [0, 0, k, k];
  }
  g.globalCompositeOperation = 'source-atop';
  g.globalAlpha = deep;
  g.drawImage(from, 0, 0, 1, 1, 0, 0, cv.width, cv.height);
}

/**
 * THE SHADE IN A RECESS (the lead, 12-22: its back wall was a flat grey-brown box): a warm brown-violet dusk over the wall's own picture,
 * deepest just under the lip and softly at its two sides, lighter lower. Baked once, small, and stretched over each recess: one picture where
 * the flat fill was
 */
let shadePic: HTMLCanvasElement | null = null;
export function recessShade(): HTMLCanvasElement | null {
  if (shadePic || typeof document === 'undefined') return shadePic;
  const cv = document.createElement('canvas'), N = 64;
  cv.width = cv.height = N;
  const g = cv.getContext('2d');
  if (!g) return null;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const v = j / (N - 1), side = Math.min(i, N - 1 - i) / (N / 2);
    const lip = Math.pow(1 - v, 1.7), edge = Math.pow(Math.max(0, 1 - side * 2.6), 2);
    g.fillStyle = `rgba(${Math.round(52 - 14 * lip)}, ${Math.round(24 - 8 * lip)}, ${Math.round(40 - 4 * lip)}, ${(0.3 + 0.5 * lip + 0.16 * edge * (1 - lip)).toFixed(3)})`;
    g.fillRect(i, j, 1, 1);
  }
  return (shadePic = cv);
}

/** start the sheets loading; true once the stand-ins' two are in */
export const feastArtReady = (): boolean => { const a = w5Sheet(), b = kitSheet(); return !!a && !!b; };

/** a frame's picture, or null until its sheet has loaded */
export function feastPic(n: FeastFrame): Pic | null {
  const f = FEAST_ATLAS?.frames[n], sheet = f ? FEAST_ATLAS!.sheet() : null, far = STAND_IN[n].haze;
  if (f && !far) return sheet ? { img: sheet, ...f, painted: true } : null;
  const s: (typeof STAND_IN)[FeastFrame] = f ? { from: STAND_IN[n].from, haze: true } : STAND_IN[n];
  const c = f ?? s.from[1], img = f ? sheet : s.from[0] === 'w5' ? w5Sheet() : kitSheet();
  if (!img) { baked.delete(n); return null; }
  if (!s.tile && !s.haze && !s.bake) return { img, ...c, painted: false };
  // (a far thing takes the sky it stands under: the level's own, gold, dusk or night; another sky, and it is baked again)
  const sky = s.haze ? peekPainted(WORLD) : null;
  if (s.haze) {
    if (!sky) return null;
    const under = shownStem(WORLD);
    if (under !== hazedUnder) { for (const k of baked.keys()) if (STAND_IN[k].haze) baked.delete(k); hazedUnder = under; }
  }
  const had = baked.get(n);
  if (had) return had;
  if (typeof document === 'undefined') return null;
  const [cols, rows] = s.tile ?? [1, 1], cv = document.createElement('canvas');
  const res = s.res ?? 1;
  [cv.width, cv.height] = s.bake ? [FEAST_FRAMES[n][0] * res, FEAST_FRAMES[n][1] * res] : [c.w * cols, c.h * rows];
  const g = cv.getContext('2d');
  if (!g) return null;
  if (s.bake) { g.scale(res, res); s.bake(g, img); }
  else for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    g.save();
    g.translate((i + 0.5) * c.w, (j + 0.5) * c.h);
    // (mirrored turn about, so a face's tiles meet edge to edge; a row of dollops is not)
    g.scale(i % 2 ? -1 : 1, 1);
    g.drawImage(img, c.x, c.y, c.w, c.h, -c.w / 2, -c.h / 2, c.w, c.h);
    g.restore();
  }
  if (s.haze) haze(g, cv, sky!.far, s.deep ?? HAZE);
  const pic: Pic = { img: cv, x: 0, y: 0, w: cv.width, h: cv.height, painted: !!f };
  baked.set(n, pic);
  return pic;
}

const misted = new Map<FeastFrame, { of: CanvasImageSource; pic: HTMLCanvasElement }>();
/** a far thing's picture with its foot gone into the haze: its lowest part fades out (baked once from its tinted one, again under another sky) */
export function mistedPic(n: FeastFrame): HTMLCanvasElement | null {
  const p = feastPic(n);
  if (!p || typeof document === 'undefined') return null;
  const had = misted.get(n);
  if (had && had.of === p.img) return had.pic;
  const cv = document.createElement('canvas');
  cv.width = p.w;
  cv.height = p.h;
  const g = cv.getContext('2d');
  if (!g) return null;
  g.drawImage(p.img, p.x, p.y, p.w, p.h, 0, 0, p.w, p.h);
  g.globalCompositeOperation = 'destination-out';
  const f = g.createLinearGradient(0, p.h * 0.6, 0, p.h * 0.97);
  f.addColorStop(0, 'rgba(0,0,0,0)');
  f.addColorStop(0.5, 'rgba(0,0,0,0.45)');
  f.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = f;
  g.fillRect(0, p.h * 0.6, p.w, p.h * 0.4);
  misted.set(n, { of: p.img, pic: cv });
  return cv;
}

/** draw a frame in the box x0, y0, w, h (world px); `u0`, `u1`: only that share of its width (0..1), `v0`, `v1` of its height, the box being the share's. False until
 *  its sheet has loaded */
export function drawFeast(ctx: CanvasRenderingContext2D, n: FeastFrame, x0: number, y0: number, w: number, h: number, o: { flip?: boolean; alpha?: number; u0?: number; u1?: number; v0?: number; v1?: number } = {}): boolean {
  const p = feastPic(n);
  if (!p) return false;
  const u0 = o.u0 ?? 0, u1 = o.u1 ?? 1, v0 = o.v0 ?? 0, v1 = o.v1 ?? 1;
  const was = ctx.globalAlpha;
  if (o.alpha !== undefined) ctx.globalAlpha = was * o.alpha;
  if (o.flip) {
    ctx.save();
    ctx.translate(x0 + w, y0);
    ctx.scale(-1, 1);
    ctx.drawImage(p.img, p.x + u0 * p.w, p.y + v0 * p.h, (u1 - u0) * p.w, (v1 - v0) * p.h, 0, 0, w, h);
    ctx.restore();
  } else ctx.drawImage(p.img, p.x + u0 * p.w, p.y + v0 * p.h, (u1 - u0) * p.w, (v1 - v0) * p.h, x0, y0, w, h);
  if (o.alpha !== undefined) ctx.globalAlpha = was;
  return true;
}
