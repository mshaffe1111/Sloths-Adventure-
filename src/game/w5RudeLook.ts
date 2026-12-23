/**
 * How World 5's rude pieces look (ENG-W5G; w5Rude.ts the rules, w5RudePlay.ts the play). Every painted thing goes through ONE lookup,
 * drawRude(name): the art lane's frame when its sheet is in (RUDE_FRAMES, empty until ART-W5C lands), else a NAMED STAND-IN from art already in
 * the game (STAND_IN below, each listed under OWED in reference/qa-reports/ENG-W5G/REPORT.md), at the size the piece needs beside Pokey (89).
 * The code draws only small touches: the tag's letters, the bump's soft shade.
 */
import { drawSheet } from './sheetBake.ts';
import { trackAtlas } from './atlasLoader.ts';
import { drawW5, drawW5Box, steamPuff, w5ArtReady, w5Height } from './w5Art.ts';
import { drawButlerPose, type ButlerPose } from './w5Creatures.ts';
import { SOLDIER_CLIPS } from './soldierClips.ts';
import { DRESS_FRAMES } from './dressAtlasData.ts';
import { DRESS_URL } from './dressArt.ts';
import { W4_FALLS_URL } from './w4FallsArt.ts';
import { FONT_READ } from './fonts.ts';
import { CLOTH, THIRST, TUG } from './w5Rude.ts';
import { railSag, TROLLEY, type Trolley, type TrolleyState } from './w5Kit.ts';

/** every frame the pieces ask for (the art lane's list) */
export type RudeFrame =
  | 'clothHeap' | 'butlerLift' | 'butlerTip' | 'butlerPour' | 'butlerRest' | 'butlerCup' | 'butlerTuck' | 'butlerBow1' | 'butlerBow2' | 'butlerStand'
  | 'teaStream' | 'teaSplash' | 'chest' | 'drawerOut' | 'ribbon' | 'tagPot' | 'sleeperIn' | 'sleeperOut' | 'emptyChair' | 'note' | 'bell'
  | 'wilted' | 'bloomUp' | 'cup';
/** the painted frames, by name: sheet rect and drawn size (game px), as w5Props2Data.ts. Empty until ART-W5C's sheet lands: then its data goes here
 *  and its url in RUDE_URL, and every stand-in below goes */
export const RUDE_FRAMES: Partial<Record<RudeFrame, { x: number; y: number; w: number; h: number; drawW: number; drawH: number }>> = {};
export const RUDE_URL: string | null = null;

export interface RudeDraw { hot?: boolean; flip?: boolean; rot?: number; alpha?: number; t?: number; h?: number; scale?: number }

/** one sheet loaded on its first ask */
function sheet(url: string) {
  let im: HTMLImageElement | null = null, ready = false;
  return (): HTMLImageElement | null => {
    if (!im && typeof Image !== 'undefined') {
      const n = new Image();
      im = n;
      trackAtlas(n, url, () => { ready = true; }, () => { im = null; }, () => { im = null; ready = false; });
    }
    return ready ? im : null;
  };
}
const painted = RUDE_URL ? sheet(RUDE_URL) : null;
const chestArt = sheet(DRESS_URL);
const falls = sheet(W4_FALLS_URL);
const ribbon = sheet(new URL('../assets/items/ribbon.webp', import.meta.url).href);
const scroll = sheet(new URL('../assets/items/scroll.webp', import.meta.url).href);

/** a painted item off its card: the card's own colour, wherever it touches the picture's edge, taken away once (the ribbon and the scroll are painted on
 *  parchment cards for the satchel) */
function offCard(get: () => HTMLImageElement | null) {
  let cv: HTMLCanvasElement | null = null;
  return (): HTMLCanvasElement | null => {
    if (cv) return cv;
    const im = get();
    if (!im || typeof document === 'undefined') return null;
    const w = 178, h = Math.round((w * im.naturalHeight) / im.naturalWidth), c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    if (!x) return null;
    x.drawImage(im, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h), px = d.data, seen = new Uint8Array(w * h), todo: number[] = [];
    // (parchment: light and yellowish. Reached from the edge inward, so a pale patch inside the thing itself stays)
    const card = (i: number) => px[i * 4 + 3] < 40 || (px[i * 4] > 150 && px[i * 4 + 1] > 120 && px[i * 4] - px[i * 4 + 1] < 60);
    for (let i = 0; i < w * h; i++) if (i < w || i >= w * (h - 1) || i % w === 0 || i % w === w - 1) todo.push(i);
    for (let i = 0; i < w * h; i++) if (px[i * 4 + 3] < 40) todo.push(i);
    while (todo.length) {
      const i = todo.pop()!;
      if (seen[i]) continue;
      seen[i] = 1;
      const edge = i < w || i >= w * (h - 1) || i % w === 0 || i % w === w - 1;
      if (!edge && !card(i)) continue;
      px[i * 4 + 3] = 0;
      if (!edge || card(i)) for (const j of [i - 1, i + 1, i - w, i + w]) if (j >= 0 && j < w * h && !seen[j]) todo.push(j);
    }
    x.putImageData(d, 0, 0);
    return (cv = c);
  };
}
const ribbonCut = offCard(ribbon), scrollCut = offCard(scroll);

type Rect = { x: number; y: number; w: number; h: number };
/** a rect of a sheet, its bottom middle at 0,0, w x h */
const part = (ctx: CanvasRenderingContext2D, im: HTMLImageElement | null, r: Rect, w: number, h: number): boolean => {
  if (!im) return false;
  drawSheet(ctx, im, r.x, r.y, r.w, r.h, -w / 2, -h, w, h);
  return true;
};
/** the butler (the live lilac Butler's poses, facing left), with the painted teapot in his hands at (px, -py), turned `rot` */
const butler = (pose: ButlerPose, pot?: { x: number; y: number; rot: number }, bow = 0) => (ctx: CanvasRenderingContext2D, o: RudeDraw): boolean => {
  const ok = drawButlerPose(ctx, 0, 0, -1, pose, o.t ?? 0, bow);
  // (the pot covers the painted tray's cake: he holds tea, not cake, till his own pouring frames land)
  if (pot) {
    ctx.save();
    ctx.translate(-pot.x, -pot.y);
    ctx.rotate(pot.rot);
    drawW5(ctx, 'teapot', 0, 16, 50);
    ctx.restore();
  }
  return ok;
};
const cupInHand = (out: number) => (ctx: CanvasRenderingContext2D, o: RudeDraw): boolean => {
  const ok = drawButlerPose(ctx, 0, 0, -1, out > 0 ? 'attack' : 'idle', o.t ?? 0, 0);
  if (out > 0) drawW5(ctx, 'teacup2', -44, -34, 44);
  return ok;
};

/** every colour tea is drawn in, safe and hot: gold and straw, never red (red tea read as blood, the lead, 12-22; w5HotTea.test.ts holds the hues) */
export const TEA_COLORS = { safe: '#e9dc9c', hot: '#ff9a14', safeBead: '#ece2a8', safeEdge: '#a59a58', hotBead: '#f5a01c', hotEdge: '#9a5a08' } as const;
/** the tea: how far toward him it leaves the spout (px), over how much of its fall it straightens, and its width at the spout and at the floor */
export const TEA = { bend: 18, over: 80, w0: 15, w1: 7 } as const;
/** the earth in the flower's painted cup (50 px wide, its foot at 0, 2), over the tea painted there: dry and cracked, or wet (a small code-drawn touch) */
function cupEarth(c: CanvasRenderingContext2D, wet: boolean): void {
  c.save();
  c.beginPath();
  c.ellipse(-0.6, -23.2, 15, 3.4, 0, 0, Math.PI * 2);
  c.fillStyle = wet ? '#5a3d2c' : '#b99b77';
  c.fill();
  c.lineWidth = 1;
  c.strokeStyle = wet ? '#3a2619' : '#7d6046';
  c.stroke();
  if (!wet) { c.beginPath(); c.moveTo(-12, -23.6); c.lineTo(-7, -22.4); c.lineTo(-4, -24.6); c.moveTo(-7, -22.4); c.lineTo(-6, -20.6); c.moveTo(4, -24.8); c.lineTo(7, -22.6); c.lineTo(12, -23.4); c.moveTo(7, -22.6); c.lineTo(6, -20.8); c.stroke(); }
  c.restore();
}
/** STAND-INS: each from art already in the game, named; the bottom middle at (0, 0), facing left */
const STAND_IN: Record<RudeFrame, (ctx: CanvasRenderingContext2D, o: RudeDraw) => boolean> = {
  clothHeap: (c) => drawW5Box(c, 'silkLump', -36, -24, 72, 26),
  butlerRest: butler('idle', { x: 46, y: 38, rot: 0 }),
  butlerLift: butler('tell', { x: 46, y: 70, rot: 0.06 }),
  butlerTip: butler('attack', { x: 48, y: 52, rot: -0.35 }),
  butlerPour: butler('attack', { x: 47, y: 56, rot: -0.7 }),
  butlerStand: (c, o) => drawButlerPose(c, 0, 0, -1, 'idle', o.t ?? 0, 0),
  butlerCup: cupInHand(1),
  butlerTuck: cupInHand(0),
  butlerBow1: (c, o) => drawButlerPose(c, 0, 0, -1, 'hurt', o.t ?? 0, 0.6),
  butlerBow2: (c, o) => drawButlerPose(c, 0, 0, -1, 'hurt', o.t ?? 0, 1.4),
  // (World 4's painted narrow fall in tea's amber, running: out of the spout in a curve (from TEA.bend toward the butler, on the right unless flipped), thinner
  //  as it falls, a wisp of steam off it. In short slices, only while he pours)
  teaStream: (c, o) => {
    const pic = teaPic('fall', o.hot), h = o.h ?? 64;
    if (!pic) return false;
    const tile = 116, run = ((o.t ?? 0) * 420) % tile, step = 9;
    const at = (d: number) => { const b = Math.max(0, 1 - d / TEA.over); return TEA.bend * b * b; };
    if (o.hot) {
      // (its glow: a bright edge of orange-yellow light down both sides)
      c.beginPath();
      c.moveTo(at(0), -h);
      for (let d = 10; d < h; d += 14) c.lineTo(at(d), -h + d);
      c.lineTo(at(h), -5);
      c.lineCap = 'butt';
      c.lineJoin = 'round';
      for (const [lw, col] of [[32, 'rgba(255, 190, 60, 0.09)'], [25, 'rgba(255, 196, 66, 0.13)'], [19, 'rgba(255, 206, 80, 0.2)'], [14, 'rgba(255, 220, 110, 0.55)']] as const) { c.lineWidth = lw; c.strokeStyle = col; c.stroke(); }
    }
    // (its shape first, both sides one smooth line, filled with its own colour; the painted run is laid inside it, so no slice's edge or seam shows)
    const half = (d: number) => (TEA.w0 + (TEA.w1 - TEA.w0) * Math.sqrt(Math.min(1, d / 190))) / 2 - 1;
    c.save();
    c.beginPath();
    c.moveTo(at(0) - half(0), -h);
    for (let d = 6; d < h; d += 6) c.lineTo(at(d) - half(d), -h + d);
    c.lineTo(at(h) - half(h), 0);
    c.lineTo(at(h) + half(h), 0);
    for (let d = h - (h % 6 || 6); d >= 0; d -= 6) c.lineTo(at(d) + half(d), -h + d);
    c.closePath();
    c.fillStyle = o.hot ? '#f0951c' : '#d3c582';
    c.fill();
    c.clip();
    c.globalAlpha *= 0.8;
    for (let d = 0; d < h; d += step) {
      const k = Math.min(step, h - d), v = (((d - run) % tile) + tile) % tile, w = half(0) * 2 + 4;
      // (each slice slanted along the curve, so it runs smooth)
      c.save();
      c.transform(1, 0, (at(d + k) - at(d)) / k, 1, at(d), -h + d);
      c.drawImage(pic, 0, (v / tile) * (pic.height - (step * pic.height) / tile), pic.width, (k * pic.height) / tile, -w / 2, 0, w, k + 0.2);
      c.restore();
    }
    c.restore();
    // (hot: steam all along it; else a wisp)
    if (o.hot) for (let d = 26; d < h; d += 62) steamPuff(c, (d / 62) % 2 < 1 ? 13 : -9, -h + d, 0.75, (o.t ?? 0) + d * 0.013, 0.62, 0.3);
    else steamPuff(c, 6, -h * 0.55, 0.4, o.t ?? 0, 0.6, 0);
    return true;
  },
  teaSplash: (c, o) => {
    const pic = teaPic('splash', o.hot);
    if (pic) c.drawImage(pic, 0, 0, pic.width, pic.height * 0.8, -19, -16 - 2 * Math.abs(Math.sin((o.t ?? 0) * 16)), 38, 17);
    steamPuff(c, 0, -10, o.hot ? 0.85 : 0.45, o.t ?? 0, o.hot ? 0.75 : 0.5, 0);
    return !!pic;
  },
  chest: (c) => part(c, chestArt(), DRESS_FRAMES.w10Crate, TUG.chestW, TUG.chestH),
  drawerOut: (c) => part(c, chestArt(), DRESS_FRAMES.w10Crate, TUG.w, TUG.h),
  ribbon: (c, o) => {
    const im = ribbonCut();
    if (!im) return false;
    c.rotate(Math.sin((o.t ?? 0) * 2.4) * 0.08);
    c.drawImage(im, -26, -20, 52, 44);
    return true;
  },
  tagPot: (c) => drawW5(c, 'doilyStool', 0, 2, 78) && drawW5(c, 'teapot2', 0, -34, 56),
  sleeperIn: (c) => sleeper(c, 1),
  sleeperOut: (c) => sleeper(c, 0),
  emptyChair: (c) => drawW5(c, 'armchairRose', 0, 2, 84),
  note: (c) => {
    const im = scrollCut();
    if (!im) return false;
    c.drawImage(im, -24, -20, 48, 40);
    return true;
  },
  bell: (c) => drawW5(c, 'bell', 0, 0, 46),
  // (thirsty: planted in a teacup of dry cracked earth, its stem hangs right over and its bud nods by the floor. A pour wets the earth and stands it up
  //  taller; `h` how many it has had)
  wilted: (c, o) => {
    const up = Math.min(1, (o.h ?? 0) / Math.max(1, THIRST.need[0] - 1)), top = 76 - 22 * up, lean = 44 - 34 * up, tip = 56 - 8 * up;
    const ok = drawW5(c, 'teacup', 0, 2, 50);
    cupEarth(c, up > 0);
    const stem = () => { c.beginPath(); c.moveTo(-1, -22); if (up === 1) { c.quadraticCurveTo(-7, -36, lean * 1.1, -tip); return; } c.bezierCurveTo(-9, -22 - top * 0.55, lean * 0.2, -top - 8 * (1 - up), lean * 0.72, -top + 3); c.quadraticCurveTo(lean * 1.08, -top + 7, lean * 1.1, -tip); };
    c.save();
    c.lineCap = 'round';
    stem(); c.strokeStyle = '#1f1a14'; c.lineWidth = 8; c.stroke();
    stem(); c.strokeStyle = up > 0 ? '#84a052' : '#9a9a5c'; c.lineWidth = 5; c.stroke();
    c.restore();
    // (the bud's own stalk is painted a little left of its middle: its foot is set on the stem's end)
    const w = 36 + 9 * up, rot = 2.85 - 2.55 * up, off = -0.133 * w;
    drawW5(c, 'orchidClosed', lean * 1.1 - off * Math.cos(rot), -tip - off * Math.sin(rot), w, { rot });
    return ok;
  },
  bloomUp: (c) => {
    drawW5(c, 'orchidPink', 0, -16, THIRST.w + 24);
    const ok = drawW5(c, 'teacup', 0, 2, 50);
    cupEarth(c, true);
    return ok;
  },
  cup: (c) => drawW5(c, 'teacup2', 0, 0, 34),
};
/** the sleeping soldier: the General's sloth soldier (his turn's frame with his eyes shut), sunk in a soft chair to his lap, a cup held halfway
 *  up; `u` his breath (0 out .. 1 in) */
function sleeper(ctx: CanvasRenderingContext2D, u: number): boolean {
  drawW5(ctx, 'armchairLilac', 0, 2, 96);
  ctx.save();
  ctx.beginPath();
  ctx.rect(-60, -130, 120, 98);
  ctx.clip();
  ctx.translate(2, 14 - 1.5 * u);
  ctx.scale(-1, 1);
  ctx.rotate(0.1);
  SOLDIER_CLIPS.ready();
  const ok = SOLDIER_CLIPS.draw(ctx, SLEEP_FRAME, SLEEP_K);
  ctx.restore();
  // (the chair's front again, over his lap: he sits IN it)
  ctx.save();
  ctx.beginPath();
  ctx.rect(-60, -43, 120, 60);
  ctx.clip();
  drawW5(ctx, 'armchairLilac', 0, 2, 96);
  ctx.restore();
  drawW5(ctx, 'teacup', -26, -34 - 2 * u, 26);
  return ok;
}
const SLEEP_FRAME = 'turn_a_06', SLEEP_K = 0.62;

/** the tea: World 4's painted narrow fall and its splash, tinted amber, each made once (never a silk thread: it read as a rope to climb) */
const teaPics = new Map<string, HTMLCanvasElement>();
/** (`hot`: deep amber gold, glowing; the safe tea pale and cool beside it. Never red: it read as blood, the lead, 12-22) */
function teaPic(n: 'fall' | 'splash', hot = false): HTMLCanvasElement | null {
  const key = hot ? `${n}!` : n, had = teaPics.get(key);
  if (had) return had;
  const im = falls();
  if (!im || typeof document === 'undefined') return null;
  const f = n === 'fall' ? { x: 235, y: 0, w: 104, h: 598 } : { x: 470, y: 622, w: 300, h: 185 };
  const cv = document.createElement('canvas');
  cv.width = n === 'fall' ? 52 : 150;
  cv.height = n === 'fall' ? 299 : 92;
  const c = cv.getContext('2d');
  if (!c) return null;
  c.drawImage(im, f.x, f.y, f.w, f.h, 0, 0, cv.width, cv.height);
  c.globalCompositeOperation = 'multiply';
  c.fillStyle = hot ? TEA_COLORS.hot : TEA_COLORS.safe;
  c.fillRect(0, 0, cv.width, cv.height);
  c.globalCompositeOperation = 'destination-in';
  c.drawImage(im, f.x, f.y, f.w, f.h, 0, 0, cv.width, cv.height);
  // (the splash is cut out of a wider one: its sides and foot fade away, so no straight edge is left)
  if (n === 'splash') {
    c.translate(cv.width / 2, cv.height * 0.44);
    c.scale(cv.width / 2, cv.height * 0.42);
    const g = c.createRadialGradient(0, 0, 0.55, 0, 0, 1);
    g.addColorStop(0, 'rgba(0, 0, 0, 1)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    c.fillStyle = g;
    c.fillRect(-1, -1.1, 2, 2.4);
  }
  teaPics.set(key, cv);
  return cv;
}

/** draw a frame with its bottom middle at (x, y), facing left unless `flip`. False while its sheet loads */
export function drawRude(ctx: CanvasRenderingContext2D, n: RudeFrame, x: number, y: number, o: RudeDraw = {}): boolean {
  ctx.save();
  ctx.translate(x, y);
  if (o.rot) ctx.rotate(o.rot);
  if (o.flip) ctx.scale(-1, 1);
  if (o.scale) ctx.scale(o.scale, o.scale);
  if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
  const f = RUDE_FRAMES[n], im = painted?.();
  let ok: boolean;
  if (f && im) {
    const h = o.h ?? f.drawH;
    drawSheet(ctx, im, f.x, f.y, f.w, f.h, -f.drawW / 2, -h, f.drawW, h);
    ok = true;
  } else ok = STAND_IN[n](ctx, o);
  ctx.restore();
  return ok;
}
/** start the sheets a stage's rude pieces need (its start), so none pops in */
export function warmRude(need: { tea?: boolean; guard?: boolean; chestArt?: boolean; note?: boolean; ribbon?: boolean }): void {
  w5ArtReady();
  painted?.();
  // (nine sleepers or one, all they show of the soldiers' sheet, 45 MB and its copy 34, is one frame: creatureAnim.ts only)
  if (need.guard) SOLDIER_CLIPS.only([SLEEP_FRAME]);
  if (need.tea) falls();
  if (need.chestArt) chestArt();
  if (need.note) scroll();
  if (need.ribbon) ribbon();
}

// ───────────────────────────── the table and its cloth ─────────────────────────────

/** canvas px per game px the cloth and table are made at, once each */
const RES = 2;
/** room over the table's top in the picture (px) */
const TOP = 8;
/** the hanging cloth under the lace: where it hangs from and to in the picture (px), its folds and how far apart they fall */
const hang = (w: number) => { const n = Math.max(4, Math.round(w / 46)); return { t0: TOP + 9, foot: TOP + CLOTH.up - CLOTH.hem, n, sw: (w - 20) / n }; };
/** its colour: cloth at the top, thin enough low down that the light comes through */
const clothLight = (c: CanvasRenderingContext2D, y0: number, y1: number): CanvasGradient => {
  const lit = c.createLinearGradient(0, y0, 0, y1);
  lit.addColorStop(0, 'rgba(236, 224, 238, 0.98)');
  lit.addColorStop(0.45, 'rgba(230, 212, 230, 0.82)');
  lit.addColorStop(1, 'rgba(250, 224, 210, 0.46)');
  return lit;
};
/** the hanging cloth of a table `w` long, made once, for behind the lace (drawCloth) */
export function hangPic(w: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined' || !w5ArtReady()) return null;
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(w * RES);
  cv.height = Math.ceil((CLOTH.up + TOP) * RES);
  const c = cv.getContext('2d');
  if (!c) return null;
  c.scale(RES, RES);
  const { t0, foot, n, sw } = hang(w);
  c.save();
  c.beginPath();
  c.moveTo(4, t0);
  c.lineTo(w - 4, t0);
  c.quadraticCurveTo(w - 3, foot - 14, w - 10, foot - 5);
  for (let k = n - 1; k >= 0; k--) c.quadraticCurveTo(10 + (k + 0.5) * sw, foot + 7, 10 + k * sw, foot - 5);
  c.quadraticCurveTo(3, foot - 14, 4, t0);
  c.closePath();
  c.clip();
  c.fillStyle = clothLight(c, t0, foot);
  c.fillRect(0, t0, w, foot - t0 + 8);
  // (the folds: each a shade on one side and a light on the other, wider as it falls)
  for (let k = 0; k <= n; k++) {
    const x = 10 + k * sw;
    for (const [d, col] of [[-1, 'rgba(112, 84, 128, 0.34)'], [1, 'rgba(255, 250, 252, 0.5)']] as const) {
      c.beginPath();
      c.moveTo(x, t0);
      c.lineTo(x + d * 11, foot + 6);
      c.lineTo(x, foot + 6);
      c.closePath();
      c.fillStyle = col;
      c.fill();
    }
  }
  c.restore();
  return cv;
}
/** the picture of a table `w` long, made once: its cloth's lace and top (`cloth`; the cloth that hangs under it is hangPic), or the bare table */
export function tablePic(w: number, cloth: boolean): HTMLCanvasElement | null {
  if (typeof document === 'undefined' || !w5ArtReady()) return null;
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(w * RES);
  cv.height = Math.ceil((CLOTH.up + TOP) * RES);
  const c = cv.getContext('2d');
  if (!c) return null;
  c.scale(RES, RES);
  // STAND-IN (clothMid, clothEndL, clothEndR): the painted long lace tablecloth, stretched to the table, over a hanging cloth: round corners, folds that
  // fall from the top's edge to a hem in soft points, thin enough low down that the legs behind it show (LOOK-AGAIN, 12-22: it was a square box)
  if (cloth) {
    const h = CLOTH.up - CLOTH.hem + 6;
    drawW5Box(c, 'doilyLong', 0, TOP - 4, w, h - 6);
    return cv;
  }
  // STAND-IN (bareMid, bareEndL, bareEndR): Meeca's painted trunk laid on its side for the top, short trunks for the legs
  const legs = Math.max(2, Math.round(w / 190) + 1);
  for (let i = 0; i < legs; i++) drawW5(c, 'trunkShort', 34 + (i * (w - 68)) / (legs - 1), TOP + CLOTH.up, 32);
  const seg = Math.max(1, Math.round(w / 150)), sw = w / seg;
  for (let i = 0; i < seg; i++) {
    c.save();
    c.translate(i * sw, TOP + 26);
    c.rotate(-Math.PI / 2);
    drawW5Box(c, 'trunkB', 0, 0, 27, sw + 2);
    c.restore();
  }
  return cv;
}
/** UNDER THE TABLE, `w` long, made once: the shade there and the legs that hold the top, down to the floor; behind Pokey and behind the cloth, so every
 *  table stands on something and the dark under it is a place to go (LOOK-AGAIN, 12-22) */
export function underPic(w: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined' || !w5ArtReady()) return null;
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(w * RES);
  cv.height = Math.ceil((CLOTH.up + TOP) * RES);
  const c = cv.getContext('2d');
  if (!c) return null;
  c.scale(RES, RES);
  const floor = TOP + CLOTH.up, g = c.createLinearGradient(0, TOP + 10, 0, floor);
  g.addColorStop(0, 'rgba(34, 18, 40, 0.86)');
  g.addColorStop(0.8, 'rgba(44, 24, 48, 0.74)');
  g.addColorStop(1, 'rgba(44, 24, 48, 0.3)');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(10, TOP + 10);
  c.lineTo(w - 10, TOP + 10);
  c.lineTo(w - 18, floor - 6);
  c.quadraticCurveTo(w - 22, floor, w - 36, floor);
  c.lineTo(36, floor);
  c.quadraticCurveTo(22, floor, 18, floor - 6);
  c.closePath();
  c.fill();
  const legs = Math.max(2, Math.round(w / 190) + 1);
  for (let i = 0; i < legs; i++) drawW5(c, 'trunkShort', 30 + (i * (w - 60)) / (legs - 1), floor, 30);
  return cv;
}
/** the butler's bough, `w` long, made once: STAND-IN (boughMid, boughEndL, boughEndR), Meeca's painted trunks laid end to end. Its top is `BOUGH.top` down
 *  the picture */
export const BOUGH = { h: 34, top: 4 } as const;
export function boughPic(w: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined' || !w5ArtReady()) return null;
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(w * RES);
  cv.height = BOUGH.h * RES;
  const c = cv.getContext('2d');
  if (!c) return null;
  c.scale(RES, RES);
  const seg = Math.max(1, Math.round(w / 190)), sw = w / seg;
  for (let i = 0; i < seg; i++) {
    c.save();
    c.translate(i * sw, BOUGH.h);
    c.rotate(-Math.PI / 2);
    drawW5Box(c, i % 2 ? 'trunkB' : 'trunkA', 0, -2, BOUGH.h, sw + 6);
    c.restore();
  }
  return cv;
}
/** A TROLLEY'S RAIL: two silk threads from bank to bank under its wheels (the painted dewy thread), dipping where it is and shivering as it rolls over them */
export function drawRail(ctx: CanvasRenderingContext2D, tr: Trolley, st: TrolleyState, t: number): void {
  const g = tr.rail!, a = g.x0 - 16, b = g.x1 + 16, mid = st.x + TROLLEY.w / 2, dip = railSag(tr, mid);
  const hum = dip > 0 && st.phase === 'roll' ? 1.2 * Math.sin(t * 46) : 0;
  const run = (x0: number, y0: number, x1: number, y1: number) => {
    ctx.save();
    ctx.translate(x0, y0);
    ctx.rotate(Math.atan2(y1 - y0, x1 - x0));
    drawW5Box(ctx, 'silkThread', 0, -4, Math.hypot(x1 - x0, y1 - y0), 15);
    ctx.restore();
  };
  for (const [up, side] of [[-7, 1], [1, -1]] as const) {
    const y = tr.y + up, low = y + dip + hum * side;
    if (dip <= 0) run(a, y, b, y);
    else {
      const l = Math.max(a + 4, mid - TROLLEY.w * 0.32), r = Math.min(b - 4, mid + TROLLEY.w * 0.32);
      run(a, y, l, low);
      run(l, low, r, low);
      run(r, low, b, y);
    }
  }
}
/** hot tea swelling at the spout's lip as he tips (`k` 0..1), glowing: a drop about to fall (a small code-drawn touch) */
export function drawHotDrop(ctx: CanvasRenderingContext2D, x: number, y: number, k: number, t: number): void {
  const r = 6.5 * k * (1 + 0.08 * Math.sin(t * 14));
  if (r < 0.5) return;
  const g = ctx.createRadialGradient(x, y + r, 1, x, y + r, r * 3.4);
  g.addColorStop(0, 'rgba(255, 214, 90, 0.7)');
  g.addColorStop(1, 'rgba(255, 190, 60, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r * 3.4, y - r * 2.4, r * 6.8, r * 6.8);
  ctx.beginPath();
  ctx.moveTo(x, y - r * 0.9);
  ctx.bezierCurveTo(x + r * 0.5, y, x + r, y + r * 0.6, x + r, y + r * 1.3);
  ctx.arc(x, y + r * 1.3, r, 0, Math.PI);
  ctx.bezierCurveTo(x - r, y + r * 0.6, x - r * 0.5, y, x, y - r * 0.9);
  ctx.fillStyle = TEA_COLORS.hotBead;
  ctx.strokeStyle = TEA_COLORS.hotEdge;
  ctx.lineWidth = 1.4;
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 226, 170, 0.85)';
  ctx.beginPath();
  ctx.arc(x - r * 0.35, y + r * 1.1, r * 0.26, 0, Math.PI * 2);
  ctx.fill();
}
/** the tea off his leaf (its middle at x, y, `w` wide): it runs to both ends and falls in two small arcs, in beads (code-drawn, small) */
export function drawLeafRun(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, hot: boolean, t: number): void {
  const edge = hot ? TEA_COLORS.hotEdge : TEA_COLORS.safeEdge, fill = hot ? TEA_COLORS.hotBead : TEA_COLORS.safeBead;
  ctx.save();
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
    const u = (t * 1.9 + i / 6 + (s > 0 ? 0.08 : 0)) % 1, r = 4.2 * (1 - u * 0.45);
    const bx = x + s * (w * 0.42 + 26 * u), by = y - 2 + 10 * u + 58 * u * u;
    ctx.globalAlpha = Math.min(1, (1 - u) * 2.4);
    ctx.beginPath();
    ctx.ellipse(bx, by, r * 0.8, r * (1 + 0.5 * u), -s * 0.35 * (1 - u), 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = edge;
    ctx.stroke();
  }
  ctx.restore();
}
/** a silk thread hung straight up from (x, y), `h` long */
export function drawHang(ctx: CanvasRenderingContext2D, x: number, y: number, h: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-Math.PI / 2);
  drawW5Box(ctx, 'silkThread', 0, -4, h, 9);
  ctx.restore();
}
/** the bump's half width (px), how far the top swells over him and the hem lifts (px; under 0 it hangs lower, so only his paws and
 *  his tail peep out: the lead's note, 12-22), and how high the cups on it hop (px): big enough to laugh at on an
 *  upright phone (the lead's note, 12-22) */
export const BUMP = { half: 64, lift: -5, up: 24, strip: 2.5, hop: 13 } as const;
/** how much it swells at x with him at `bump` (0..1), rolling a little as he goes */
const swell = (x: number, bump: number, t: number): number => {
  // (a round back, not a tent: level over his middle, then down to the flat cloth)
  const v = Math.max(0, Math.min(1, (1 - Math.abs(x - bump) / BUMP.half) / 0.8));
  return v * v * (3 - 2 * v) * (0.9 + 0.1 * Math.sin(t * 9));
};
/**
 * the cloth's front from its picture, its left at x0 on the floor y. `bump`: he is under it at that x: the drape swells over him and its hem lifts,
 * so his paws show; drawn in strips only there. One picture otherwise
 */
export function drawCloth(ctx: CanvasRenderingContext2D, pic: HTMLCanvasElement, x0: number, y: number, w: number, bump: number | null, t: number, hung?: HTMLCanvasElement | null): void {
  const top = y - CLOTH.up - TOP, h = CLOTH.up + TOP;
  if (bump === null) {
    if (hung) ctx.drawImage(hung, x0, top, w, h);
    ctx.drawImage(pic, x0, top, w, h);
    return;
  }
  const a = Math.max(x0, bump - BUMP.half), b = Math.min(x0 + w, bump + BUMP.half);
  // (`k0`, `k1`: how swollen at its two sides; each strip is slanted between them, so the edge runs smooth)
  const slice = (p: number, q: number, k0: number, k1 = k0) => {
    if (q - p < 0.5) return;
    const sx = (p - x0) * RES, sw = Math.min(pic.width - sx, (q - p) * RES);
    // (swollen: its top up, its hem lifted)
    const k = (k0 + k1) / 2, lean = (BUMP.up * 0.7 + BUMP.lift * 0.3) * (k0 - k1) / (q - p); // (nearer the top's slope than the lace's)
    if (lean) { ctx.save(); ctx.transform(1, lean, 0, 1, 0, -lean * ((p + q) / 2)); }
    ctx.drawImage(pic, sx, 0, sw, pic.height, p, top - BUMP.up * k, q - p + 0.4, h + (BUMP.up - BUMP.lift) * k);
    if (lean) ctx.restore();
  };
  // (the thin cloth is one sheet over him, stretched smooth: drawn in strips, their edges would show through it)
  if (hung) {
    const { t0, foot, sw } = hang(w), scallop = (x: number) => { const u = (((x - x0 - 10) / sw) % 1 + 1) % 1; return foot - 5 + 24 * u * (1 - u); };
    for (const [p, q] of [[x0, a], [b, x0 + w]]) if (q - p >= 0.5) { const sx = (p - x0) * RES; ctx.drawImage(hung, sx, 0, Math.min(hung.width - sx, (q - p) * RES), hung.height, p, top, q - p, h); }
    ctx.beginPath();
    for (let x = a; ; x = Math.min(b, x + 4)) { ctx.lineTo(x, top + t0 - BUMP.up * swell(x, bump, t)); if (x >= b) break; }
    for (let x = b; ; x = Math.max(a, x - 4)) { ctx.lineTo(x, top + scallop(x) - BUMP.lift * swell(x, bump, t)); if (x <= a) break; }
    ctx.closePath();
    ctx.fillStyle = clothLight(ctx, top + t0 - BUMP.up * 0.6, top + foot);
    ctx.fill();
  }
  slice(x0, a, 0);
  for (let p = a; p < b; p += BUMP.strip) {
    const q = Math.min(b, p + BUMP.strip), k0 = swell(p, bump, t), k1 = swell(q, bump, t);
    slice(p, q, k0, k1);
  }
  slice(b, x0 + w, 0);
  // (its soft shade, so the swell reads round)
  const g = ctx.createRadialGradient(bump - 8, y - CLOTH.up * 0.55, 6, bump, y - CLOTH.up * 0.45, BUMP.half);
  g.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
  g.addColorStop(0.6, 'rgba(120, 92, 130, 0.16)');
  g.addColorStop(1, 'rgba(120, 92, 130, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(a, y - CLOTH.up, b - a, CLOTH.up - CLOTH.hem - Math.max(0, BUMP.lift));
}
/** the tip of his tail behind the hem, wagging a little as he creeps: always out, so where he is and which way he goes is never lost (a small code-drawn touch,
 *  in his own browns) */
export function drawTailTip(ctx: CanvasRenderingContext2D, x: number, y: number, facing: number, moving: boolean, t: number): void {
  ctx.save();
  ctx.translate(x - facing * 40, y - 9);
  ctx.scale(facing, 1);
  ctx.rotate((moving ? 0.28 : 0.1) * Math.sin(t * (moving ? 9 : 2.5)));
  ctx.beginPath();
  ctx.moveTo(8, 5);
  ctx.quadraticCurveTo(-10, 9, -22, -2);
  ctx.quadraticCurveTo(-27, -9, -21, -13);
  ctx.quadraticCurveTo(-8, -10, 8, -7);
  ctx.closePath();
  ctx.fillStyle = '#a8622c';
  ctx.strokeStyle = '#4a2814';
  ctx.lineWidth = 2;
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-15, -4);
  ctx.quadraticCurveTo(-23, -5, -21, -12);
  ctx.quadraticCurveTo(-16, -11, -12, -9);
  ctx.closePath();
  ctx.fillStyle = '#7a431d';
  ctx.fill();
  ctx.restore();
}
/** the china on the cloth: cups along the top, the ones over him hopping as he goes under */
export function drawChina(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, bump: number | null, moving: boolean, t: number): void {
  const n = Math.max(2, Math.floor((x1 - x0) / 130));
  for (let i = 0; i < n; i++) {
    const x = x0 + ((i + 0.5) * (x1 - x0)) / n;
    // (up on the swell with the cloth, and hopping on it as he goes)
    const k = bump === null ? 0 : Math.max(0, 1 - Math.abs(x - bump) / 84);
    const hop = (bump === null ? 0 : BUMP.up * swell(x, bump, t)) + k * (moving ? Math.abs(Math.sin(t * 13 + i)) * BUMP.hop : 1.5);
    drawRude(ctx, 'cup', x, y - CLOTH.up + 3 - hop, { rot: k * (moving ? Math.sin(t * 17 + i) * 0.2 : 0), flip: i % 2 === 1 });
  }
}

/** the pot's tag, hanging by its handle: the game writes the words. `near` 0..1 swells it to be read. Its scale keeps it readable at `zoom` */
export function drawTag(ctx: CanvasRenderingContext2D, x: number, y: number, text: string, near: number, zoom: number): void {
  const px = Math.max(1, Math.min(1.7, 0.87 / zoom)) * (1 + 0.35 * near);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.06);
  ctx.scale(px, px);
  ctx.font = `italic 700 13px ${FONT_READ}`;
  const w = Math.ceil(ctx.measureText(text).width) + 16;
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 6, 0);
  ctx.lineTo(w / 2, 0);
  ctx.lineTo(w / 2, 21);
  ctx.lineTo(-w / 2 + 6, 21);
  ctx.lineTo(-w / 2, 10.5);
  ctx.closePath();
  ctx.fillStyle = '#fbf3df';
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 1.6;
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#4a2f1c';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 3, 11);
  ctx.restore();
}
/** how tall the painted chair stands (px), for what lies on it */
export const chairH = (): number => w5Height('armchairRose', 84);
