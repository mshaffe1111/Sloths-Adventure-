/**
 * w5FeastArt — THE FEAST'S ONE LOOKUP (ENG-W5D): every picture the feast draws (w5FeastLook.ts) is asked for here by its frame's name, at
 * the size the piece needs. The painted atlas (the art lane's, 12-22) drops in as FEAST_ATLAS: a name it holds is drawn from it; a name it
 * does not is a STAND-IN cut from art already in the game (w5-props.webp, puzzle-kit.webp), or drawn once over it (w5FeastIcing, -Table, -Sweets).
 */
import { KIT_ART } from './puzzleAtlasData.ts';
import { kitSheet } from './puzzleArt.ts';
import { w5Sheet } from './w5Art.ts';
import { W5_FRAMES } from './w5PropsData.ts';
import { bakeCakeShade, bakeCrumbs, bakeFolds, bakeHem, bakePlateShade, bakeRibbon, CLOTHS } from './w5FeastTable.ts';
import { bakeIcing, bakeIcingEnd, bakeIcingWall, bakeSide, ICING } from './w5FeastIcing.ts';
import { bakeChip, bakeCookie, bakeCookieCrumb, bakeJelly } from './w5FeastSweets.ts';
import { peekPainted, shownStem } from './paintedBackdrops.ts';

/** the world whose sheets these are cut from, and whose sky stands behind them */
const WORLD = 5;
/** the dusk under the table: what the cloth's folds sink into (the drops' own dark) */
export const DUSK = '#38241d';

/** every frame by name (the list the lead sent the art lane): its size in game px */
export const FEAST_FRAMES = {
  cubeA: [60, 60], cubeB: [60, 60], cream: [240, 40], jellyA: [96, 70], jellyB: [96, 70], jellyC: [96, 70], jellyBig: [240, 96],
  cookie: [130, 40], crumbA: [14, 14], crumbB: [14, 14], crumbC: [14, 14], chip: [14, 14],
  icingTop: [ICING.w, ICING.h], icingEnd: [64, 108], icingEndLong: [64, 108], icingWall: [64, 108], cakeSide: [26, 240], icingBody: [1024, 480],
  plateL: [66, 67], plateM: [60, 67], plateR: [66, 67], hem: [16, 64], crumbs: [56, 16], clothEnd: [132, 88], beetleA: [120, 78], beetleB: [120, 78], cakeA: [72, 74], cakeB: [72, 74], cakeC: [72, 74],
  ribbonBow: [70, 56], ribbonMid: [40, 128], ribbonTail: [40, 70], clothTop: [560, 88], clothFace: [768, 512], clothFaceB: [768, 512], clothFaceC: [768, 512], plateShade: [96, 32], cakeShade: [110, 64],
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
 *  every thickness, each edge its own slow wave, 1024 x 480 before it repeats: deeper than any cake but the highest */
function bakeCake(g: CanvasRenderingContext2D, img: HTMLImageElement): void {
  const [W, H] = FEAST_FRAMES.icingBody, S = W5_FRAMES.cakeSponge, C = W5_FRAMES.cakeCherry;
  const TEX = { sponge: at(S.x + 50, S.y + 139, 50, 9), light: at(S.x + 50, S.y + 109, 50, 6), cream: at(S.x + 50, S.y + 122, 50, 6), jam: at(C.x + 51, C.y + 84, 28, 5) };
  // (what, how thick): the tile's whole height between them, so its foot meets its top
  const LAY: Array<[keyof typeof TEX, number]> = [['sponge', 82], ['cream', 22], ['light', 54], ['jam', 18], ['cream', 26], ['sponge', 96], ['jam', 20], ['light', 58], ['cream', 30], ['sponge', 50], ['cream', 24]];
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
    // (its open crumb: fine pores, light on their lower lip, a few larger ones, over soft lighter and darker patches)
    if (what === 'sponge' || what === 'light') {
      // (all the way to its own upper wave; the next layer lies over its lower one)
      g.save();
      g.beginPath(); edge(i, y + 2); g.lineTo(W, H + 40); g.lineTo(0, H + 40); g.closePath(); g.clip();
      const top = y - 12, deep = h + 26, R = (k: number) => { const v = Math.sin((k + 1) * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v); };
      const wrap = (x: number, r: number, one: (x: number) => void) => { one(x); if (x < r) one(x + W); if (x > W - r) one(x - W); };
      for (let k = 0; k < 26; k++) {
        const r = 26 + 40 * R(k * 5 + 2);
        wrap(W * R(k * 5), r, (x) => {
          const cy = top + deep * R(k * 5 + 1), c = g.createRadialGradient(x, cy, 0, x, cy, r), col = k % 2 ? '150, 82, 30' : '255, 226, 160';
          c.addColorStop(0, `rgba(${col}, 0.2)`); c.addColorStop(1, `rgba(${col}, 0)`);
          g.fillStyle = c; g.fillRect(x - r, cy - r, 2 * r, 2 * r);
        });
      }
      for (let k = 0; k < deep * 13; k++) {
        const x = W * R(k * 4 + 300), py = top + deep * R(k * 4 + 301), r = 0.6 + 1.5 * R(k * 4 + 302) ** 3 + (k % 37 ? 0 : 1.5);
        g.fillStyle = 'rgba(150, 84, 32, 0.3)'; g.beginPath(); g.ellipse(x, py, r * 1.5, r, 0.5 - R(k * 4 + 303), 0, 2 * Math.PI); g.fill();
        g.fillStyle = 'rgba(255, 236, 188, 0.42)'; g.beginPath(); g.ellipse(x + 0.4, py + r * 0.95, r * 1.2, r * 0.42, 0, 0, 2 * Math.PI); g.fill();
      }
      g.restore();
    }
    y += h;
  }
}

/** the glossy cap the jellies' paint is cut from, and a bare piece of the painted cake for the cookie's crumb */
const CAP = at(0, 0, 69, 43), KIT_CAP = inKit('mushroom', CAP)[1];
const bakeBiscuit = (g: CanvasRenderingContext2D, img: HTMLImageElement): void => bakeCookie(g, 130, 40, img, at(W5_FRAMES.cakeSponge.x + 50, W5_FRAMES.cakeSponge.y + 109, 50, 9));

/** STAND-INS (OWED: each of these painted): where each is cut from. `tile`: laid this many times across and down, every other one across mirrored,
 *  baked once into one picture (a face the game tiles). `haze`: sunk toward the played sky's colour, solid (a thing far off; its
 *  painting too, so paint it in its own plain colours, never misted or blue) */
const STAND_IN: Record<FeastFrame, { from: ['w5' | 'kit', Cut]; tile?: [number, number]; haze?: true; /** (sunk this far, not HAZE) */ deep?: number; bake?: (g: CanvasRenderingContext2D, img: HTMLImageElement) => void; /** a baked one's pixels a game px (1) */ res?: number }> = {
  cubeA: { from: in5('cakeSponge', at(4, 60, 144, 92)) }, cubeB: { from: in5('cakeCherry', at(8, 66, 114, 92)) },
  cream: { from: in5('silkLump'), tile: [3, 1] },
  jellyA: { from: inKit('mushroom', CAP), bake: (g, img) => bakeJelly(g, 96, 70, img, KIT_CAP, 7), res: 2 }, jellyB: { from: inKit('mushroom', CAP), bake: (g, img) => bakeJelly(g, 96, 70, img, KIT_CAP, 6), res: 2 },
  jellyC: { from: inKit('mushroom', CAP), bake: (g, img) => bakeJelly(g, 96, 70, img, KIT_CAP, 8), res: 2 }, jellyBig: { from: inKit('mushroom', CAP), bake: (g, img) => bakeJelly(g, 240, 96, img, KIT_CAP, 13), res: 1.5 },
  cookie: { from: in5('cakeSponge'), bake: bakeBiscuit, res: 2 },
  crumbA: { from: in5('cakeSponge'), bake: (g) => bakeCookieCrumb(g, 14, 14, 0), res: 2 }, crumbB: { from: in5('cakeSponge'), bake: (g) => bakeCookieCrumb(g, 14, 14, 1), res: 2 }, crumbC: { from: in5('cakeSponge'), bake: (g) => bakeCookieCrumb(g, 14, 14, 2), res: 2 }, chip: { from: in5('cakeSponge'), bake: (g) => bakeChip(g, 14, 14), res: 2 },
  icingTop: { from: in5('cakeSponge'), bake: bakeIcing, res: 1.5 }, icingEnd: { from: in5('cakeSponge'), bake: (g) => bakeIcingEnd(g, false), res: 1.5 },
  icingEndLong: { from: in5('cakeSponge'), bake: (g) => bakeIcingEnd(g, true), res: 1.5 }, icingWall: { from: in5('cakeSponge'), bake: bakeIcingWall, res: 1.5 }, cakeSide: { from: in5('cakeSponge'), bake: (g) => bakeSide(g, 26, 240), res: 1.5 },
  plateL: { from: in5('cakeTier2', at(0, 97, 66, 67)) }, plateM: { from: in5('cakeTier2', at(66, 97, 60, 67)) }, plateR: { from: in5('cakeTier2', at(126, 97, 66, 67)) },
  hem: { from: in5('cakeTier2'), bake: (g) => bakeHem(g, 16, 64) }, crumbs: { from: in5('cakeTier2'), bake: (g) => bakeCrumbs(g, 56, 16), res: 1.5 }, clothEnd: { from: in5('doilyLong', at(0, 2, 150, 106)) },
  icingBody: { from: in5('cakeSponge'), bake: bakeCake },
  beetleA: { from: inKit('b15') }, beetleB: { from: inKit('b16') },
  cakeA: { from: in5('cakeSponge') }, cakeB: { from: in5('cakeCherry') }, cakeC: { from: in5('cupcake2') },
  ribbonBow: { from: in5('orchidPink') }, ribbonMid: { from: in5('silkSheet'), bake: (g) => bakeRibbon(g, 40, 128, false), res: 1.5 }, ribbonTail: { from: in5('silkSheet'), bake: (g) => bakeRibbon(g, 40, 70, true), res: 1.5 },
  clothTop: { from: in5('doilyLong', at(150, 2, 317, 106)), tile: [2, 1] }, clothFace: { from: in5('silkSheet'), bake: (g) => bakeFolds(g, 768, 512, DUSK, CLOTHS[0]), res: 0.75 },
  clothFaceB: { from: in5('silkSheet'), bake: (g) => bakeFolds(g, 768, 512, DUSK, CLOTHS[1]), res: 0.75 }, clothFaceC: { from: in5('silkSheet'), bake: (g) => bakeFolds(g, 768, 512, DUSK, CLOTHS[2]), res: 0.75 },
  cakeShade: { from: in5('cakeTier2'), bake: (g) => bakeCakeShade(g, 110, 64) },
  plateShade: { from: in5('cakeTier2'), bake: (g) => bakePlateShade(g, 96, 32) },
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
