/**
 * w5FeastArt — THE FEAST'S ONE LOOKUP (ENG-W5D): every picture the feast draws (w5FeastLook.ts) is asked for here by its frame's name, at
 * the size the piece needs. The painted atlas (the art lane's, 12-22) drops in as FEAST_ATLAS: a name it holds is drawn from it; a name it
 * does not is a STAND-IN cut from art already in the game (w5-props.webp, puzzle-kit.webp). Nothing here is drawn in code.
 */
import { KIT_ART } from './puzzleAtlasData.ts';
import { kitSheet } from './puzzleArt.ts';
import { w5Sheet } from './w5Art.ts';
import { W5_FRAMES } from './w5PropsData.ts';

/** every frame by name (the list the lead sent the art lane): its size in game px */
export const FEAST_FRAMES = {
  cubeA: [60, 60], cubeB: [60, 60], cream: [240, 40], jellyA: [96, 70], jellyB: [96, 70], jellyC: [96, 70], jellyBig: [240, 96],
  cookie: [130, 40], cookieCrack1: [130, 40], cookieCrack2: [130, 40], crumbA: [14, 14], crumbB: [14, 14], crumbC: [14, 14],
  icingTop: [240, 60], icingBody: [256, 256], beetleA: [120, 78], beetleB: [120, 78], cakeA: [72, 74], cakeB: [72, 74], cakeC: [72, 74],
  ribbonBow: [70, 56], ribbonMid: [40, 128], ribbonTail: [44, 70], clothTop: [256, 48], clothFace: [256, 256],
  farFork: [90, 420], farSpoon: [100, 420], farTeapot: [420, 340], farCup: [260, 200], farCakes: [240, 320],
} as const;
export type FeastFrame = keyof typeof FEAST_FRAMES;

interface Cut { x: number; y: number; w: number; h: number }
/** the painted atlas: its picture and its frames (sheet px), or null: every frame is a stand-in */
export const FEAST_ATLAS: { sheet: () => HTMLImageElement | null; frames: Partial<Record<FeastFrame, Cut>> } | null = null;

const in5 = (n: keyof typeof W5_FRAMES, c?: Cut): ['w5', Cut] => { const f = W5_FRAMES[n]; return ['w5', c ? { x: f.x + c.x, y: f.y + c.y, w: c.w, h: c.h } : f]; };
const inKit = (n: keyof typeof KIT_ART, c?: Cut): ['kit', Cut] => { const f = KIT_ART[n]; return ['kit', c ? { x: f.x + c.x, y: f.y + c.y, w: c.w, h: c.h } : f]; };
const at = (x: number, y: number, w: number, h: number): Cut => ({ x, y, w, h });

/** STAND-INS (OWED: each of these painted): where each is cut from. `tile`: laid this many times across and down, every other one across mirrored,
 *  baked once into one picture (a face the game tiles). `haze`: sunk toward the night sky's colour, solid (a thing far off; the painted ones
 *  are painted so) */
const STAND_IN: Record<FeastFrame, { from: ['w5' | 'kit', Cut]; tile?: [number, number]; haze?: true }> = {
  cubeA: { from: in5('cakeSponge', at(4, 60, 144, 92)) }, cubeB: { from: in5('cakeCherry', at(8, 66, 114, 92)) },
  cream: { from: in5('silkLump'), tile: [3, 1] },
  jellyA: { from: inKit('mushroom', at(0, 0, 69, 43)) }, jellyB: { from: inKit('mushroom', at(0, 0, 69, 43)) }, jellyC: { from: inKit('mushroom', at(0, 0, 69, 43)) },
  jellyBig: { from: inKit('mushroom', at(0, 0, 69, 43)) },
  cookie: { from: in5('doilyStool', at(0, 0, 224, 90)) }, cookieCrack1: { from: in5('doilyStool', at(0, 0, 224, 90)) }, cookieCrack2: { from: in5('doilyStool', at(0, 0, 224, 90)) },
  crumbA: { from: inKit('pebble') }, crumbB: { from: inKit('pebble') }, crumbC: { from: inKit('pebble') },
  icingTop: { from: in5('cakeSponge', at(8, 58, 136, 42)), tile: [2, 1] }, icingBody: { from: in5('cakeSponge', at(22, 110, 108, 38)), tile: [2, 6] },
  beetleA: { from: inKit('b15') }, beetleB: { from: inKit('b16') },
  cakeA: { from: in5('cakeSponge') }, cakeB: { from: in5('cakeCherry') }, cakeC: { from: in5('cupcake2') },
  ribbonBow: { from: in5('orchidPink') }, ribbonMid: { from: in5('silkSheet', at(58, 60, 70, 130)) }, ribbonTail: { from: in5('silkSheet', at(48, 170, 70, 90)) },
  clothTop: { from: in5('doilyLong', at(150, 0, 317, 100)) }, clothFace: { from: in5('silkSheet', at(64, 120, 90, 60)), tile: [2, 3] },
  farFork: { from: in5('lantern2'), haze: true }, farSpoon: { from: in5('lantern'), haze: true }, farTeapot: { from: in5('teapot2'), haze: true },
  farCup: { from: in5('teacup2'), haze: true }, farCakes: { from: in5('cakeTier2'), haze: true },
};

export interface Pic { img: CanvasImageSource; x: number; y: number; w: number; h: number; painted: boolean }
const baked = new Map<FeastFrame, Pic>();
/** the night sky's blue behind the garden, laid over a far thing */
const HAZE = 'rgba(48, 82, 134, 0.66)';

/** start the sheets loading; true once the stand-ins' two are in */
export const feastArtReady = (): boolean => { const a = w5Sheet(), b = kitSheet(); return !!a && !!b; };

/** a frame's picture, or null until its sheet has loaded */
export function feastPic(n: FeastFrame): Pic | null {
  const f = FEAST_ATLAS?.frames[n], sheet = f ? FEAST_ATLAS!.sheet() : null;
  if (f) return sheet ? { img: sheet, ...f, painted: true } : null;
  const s = STAND_IN[n], [from, c] = s.from, img = from === 'w5' ? w5Sheet() : kitSheet();
  if (!img) { baked.delete(n); return null; }
  if (!s.tile && !s.haze) return { img, ...c, painted: false };
  const had = baked.get(n);
  if (had) return had;
  if (typeof document === 'undefined') return null;
  const [cols, rows] = s.tile ?? [1, 1], cv = document.createElement('canvas');
  cv.width = c.w * cols;
  cv.height = c.h * rows;
  const g = cv.getContext('2d');
  if (!g) return null;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    g.save();
    g.translate((i + 0.5) * c.w, (j + 0.5) * c.h);
    // (mirrored turn about, so a face's tiles meet edge to edge; a row of dollops is not)
    g.scale(i % 2 ? -1 : 1, 1);
    g.drawImage(img, c.x, c.y, c.w, c.h, -c.w / 2, -c.h / 2, c.w, c.h);
    g.restore();
  }
  if (s.haze) {
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = HAZE;
    g.fillRect(0, 0, cv.width, cv.height);
  }
  const pic: Pic = { img: cv, x: 0, y: 0, w: cv.width, h: cv.height, painted: false };
  baked.set(n, pic);
  return pic;
}

/** draw a frame in the box x0, y0, w, h (world px); `u0`, `u1`: only that share of its width (0..1), the box being the share's. False until
 *  its sheet has loaded */
export function drawFeast(ctx: CanvasRenderingContext2D, n: FeastFrame, x0: number, y0: number, w: number, h: number, o: { flip?: boolean; alpha?: number; u0?: number; u1?: number; v1?: number } = {}): boolean {
  const p = feastPic(n);
  if (!p) return false;
  const u0 = o.u0 ?? 0, u1 = o.u1 ?? 1, v1 = o.v1 ?? 1;
  const was = ctx.globalAlpha;
  if (o.alpha !== undefined) ctx.globalAlpha = was * o.alpha;
  if (o.flip) {
    ctx.save();
    ctx.translate(x0 + w, y0);
    ctx.scale(-1, 1);
    ctx.drawImage(p.img, p.x + u0 * p.w, p.y, (u1 - u0) * p.w, v1 * p.h, 0, 0, w, h);
    ctx.restore();
  } else ctx.drawImage(p.img, p.x + u0 * p.w, p.y, (u1 - u0) * p.w, v1 * p.h, x0, y0, w, h);
  if (o.alpha !== undefined) ctx.globalAlpha = was;
  return true;
}
