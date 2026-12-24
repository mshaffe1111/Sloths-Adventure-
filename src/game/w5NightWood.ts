/**
 * w5NightWood — THE WOOD OF WORLD 5 BY NIGHT (ENG-LIGHT, 2026-12-22; the lead, on 5-7's stills): the great tree read as a flat lavender
 * cut-out against the painted forest, and the small boughs he climbs by nearly vanished on it.
 *   the tree    its picture is laid over once, as it loads, with the night of the light it stands in, darker in toward every edge of trunk
 *               and bough, so it is round and stands back (greatTreeArt.ts draws it: still one drawImage);
 *   the boughs  a crust of pale moss along the top of every thin bough, lit by the sky, in a mood dark enough to want it (MoodLook.rim).
 * No row of its own: both follow the level's light row, and without one all is as painted.
 */
import { MOOD_LOOK, type Mix } from './w5LightLook.ts';
import type { LightMood } from './w5LightRow.ts';
import { TREE_ARCH } from './backdrop.ts';
import type { Platform } from './types.ts';

/** the lights a tall picture stands in, from its top (0) to its foot (1) */
export type WoodLight = ReadonlyArray<{ at: number; mood: LightMood }>;
export const NIGHT_WOOD = {
  /** how far in from an edge the dark reaches (px of the picture), and how much of it lies at the edge */
  edge: 84, a: 0.9,
  /** the moonlight along the top edges of crown and bough: how deep (px of the picture), and its colour */
  rim: 9, rimTone: [176, 204, 246],
  /** how round the hollow's block of trunk is at its two top corners (px of the picture) */
  round: 26,
  /** the moss: how thick at most over the bough's top and down its face (px), and the widest step between two baked widths */
  up: 3, down: 11, step: 4,
} as const;

/** whether this light changes the wood at all (daylight: as painted) */
export const woodKey = (light: WoodLight | null): string => (light?.some((q) => MOOD_LOOK[q.mood].wood) ? light.map((q) => `${q.mood}@${q.at.toFixed(3)}`).join('|') : '');

/** the picture in that light, as a canvas of its own size; null with no canvas to draw on. `sky`: its top edges are open to the moon. Without:
 *  the hollow's block of trunk, solid and stood on (greatTreeArt.ts), whose square top corners are rounded off; its moss is drawBoughMoss's */
export function nightWood(im: CanvasImageSource, w: number, h: number, light: WoodLight, sky = true): HTMLCanvasElement | null {
  const make = (cw: number, ch: number) => { const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; return cv; };
  if (typeof document === 'undefined') return null;
  const cv = make(w, h), c = cv.getContext('2d');
  if (!c) return null;
  c.drawImage(im, 0, 0, w, h);
  c.globalCompositeOperation = 'source-atop';
  const lay = c.createLinearGradient(0, 0, 0, h), deep = c.createLinearGradient(0, 0, 0, h);
  for (const q of light) {
    lay.addColorStop(q.at, MOOD_LOOK[q.mood].wood ?? 'rgba(104, 84, 139, 0)');
    deep.addColorStop(q.at, `rgb(${MOOD_LOOK[q.mood].deep.join(', ')})`);
  }
  c.fillStyle = lay;
  c.fillRect(0, 0, w, h);
  // (the edge: everything that is not wood, in the dark's colour, blurred by drawing it small and big again, laid back over the wood only)
  const k = NIGHT_WOOD.edge / 2, sw = Math.max(1, Math.round(w / k)) + 2, sh = Math.max(1, Math.round(h / k)) + 2;
  const mid = make(sw * 4, sh * 4), m = mid.getContext('2d')!, small = make(sw, sh), s = small.getContext('2d')!;
  // (a cell of nothing all round, so the picture's own border is an edge too)
  m.setTransform((4 * (sw - 2)) / w, 0, 0, (4 * (sh - 2)) / h, 4, 4);
  m.fillStyle = deep;
  m.fillRect(-w, -h, 3 * w, 3 * h);
  m.globalCompositeOperation = 'destination-out';
  m.imageSmoothingQuality = 'high';
  m.drawImage(im, 0, 0, w, h);
  s.imageSmoothingQuality = 'high';
  s.drawImage(mid, 0, 0, sw, sh);
  c.globalAlpha = NIGHT_WOOD.a;
  c.imageSmoothingQuality = 'high';
  c.drawImage(small, 1, 1, sw - 2, sh - 2, 0, 0, w, h);
  mid.width = small.width = 0;
  if (!sky) {
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'destination-out';
    const q = NIGHT_WOOD.round;
    for (const x of [0, w]) {
      const into = x ? -q : q;
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + into, 0);
      c.quadraticCurveTo(x, 0, x, q);
      c.closePath();
      c.fill();
    }
    c.globalCompositeOperation = 'source-atop';
  }
  // (the moon on the top edge of every crown and bough, where the light is the moon's: the wood less itself a little lower, thin over deep, so
  //  it is brightest at the very edge; an upright side has none)
  if (sky && light.some((q) => MOOD_LOOK[q.mood].edgeLight)) {
    const top = make(w, h), r = top.getContext('2d')!, glow = r.createLinearGradient(0, 0, 0, h);
    for (const q of light) glow.addColorStop(q.at, `rgba(${NIGHT_WOOD.rimTone.join(', ')}, ${MOOD_LOOK[q.mood].edgeLight ?? 0})`);
    c.globalAlpha = 0.26;
    for (const deep of [1, 0.72, 0.46, 0.22].map((q) => q * NIGHT_WOOD.rim)) {
      r.globalCompositeOperation = 'copy';
      r.drawImage(im, 0, 0, w, h);
      r.globalCompositeOperation = 'destination-out';
      r.drawImage(im, 0, deep, w, h);
      r.globalCompositeOperation = 'source-in';
      r.fillStyle = glow;
      r.fillRect(0, 0, w, h);
      c.drawImage(top, 0, 0);
    }
    top.width = 0;
  }
  return cv;
}

/** a thin bough he stands on, whole and still (one that shakes or has gone carries no moss) */
/** the block of trunk over the great tree's hollow (direct/lay.ts lays it just as big as TREE_ARCH says): solid, and its top is stood on */
const hollowBlock = (p: Platform): boolean => p.art === 'kit' && p.width === TREE_ARCH.w && p.height === TREE_ARCH.solid;
export const mossy = (p: Platform): boolean => hollowBlock(p) ||
  p.height < 50 && (p.type === 'solid' || p.type === 'fragile') && (p.style === 'moss_stone' || p.style === 'log' || p.style === 'branch') && !p.art && !p.push && !p.lily && !p.soil && !p.broken && p.fragileTimer === undefined;

/** how much moonlit moss this light wants on the boughs (0: none) */
export const rimOf = (m: Mix): number => (MOOD_LOOK[m.a].rim ?? 0) + ((MOOD_LOOK[m.b].rim ?? 0) - (MOOD_LOOK[m.a].rim ?? 0)) * m.k;

const crusts = new Map<number, HTMLCanvasElement>();
/** the crust for a bough `w` wide, baked once: a bright line of moss along the top, hanging in uneven tufts, rounded off at its ends */
function crust(w: number): HTMLCanvasElement | null {
  const hit = crusts.get(w);
  if (hit?.width) return hit;
  if (typeof document === 'undefined') return null;
  const { up, down } = NIGHT_WOOD, H = up + down + 2, cv = document.createElement('canvas');
  cv.width = w * 2;
  cv.height = H * 2;
  const c = cv.getContext('2d');
  if (!c) return null;
  c.scale(2, 2);
  const lift = (x: number) => { const e = Math.min(x, w - x) / 9; return e >= 1 ? 1 : Math.sqrt(Math.max(0, e * (2 - e))); };
  const top = (x: number) => 1 + up * (1 - lift(x)) + 0.35 * Math.sin(x * 0.23 + 1) + 0.25 * Math.sin(x * 0.71);
  // (tufts of uneven width and length, the same every time for a width)
  const tuft: number[] = [];
  for (let i = 0, seed = w; i <= w / 7 + 2; i++) { seed = (seed * 73 + 41) % 1009; tuft.push(0.22 + 0.78 * (seed / 1009) ** 1.6); }
  const hang = (x: number) => { const i = Math.floor(x / 7), u = x / 7 - i, e = u * u * (3 - 2 * u); return tuft[i] + (tuft[i + 1] - tuft[i]) * e; };
  const foot = (x: number) => up + lift(x) * down * hang(x);
  const shape = (deep: number) => {
    c.beginPath();
    c.moveTo(0, up + 1);
    for (let x = 0; x <= w; x += 1.5) c.lineTo(x, top(x));
    for (let x = w; x >= 0; x -= 1.5) c.lineTo(x, Math.max(top(x) + 1, 1 + foot(x) * deep));
    c.closePath();
  };
  c.fillStyle = 'rgb(96, 138, 112)';
  shape(1);
  c.fill();
  c.fillStyle = 'rgb(142, 186, 140)';
  shape(0.55);
  c.fill();
  c.strokeStyle = 'rgb(208, 236, 192)';
  c.lineWidth = 1.5;
  c.lineCap = 'round';
  c.beginPath();
  for (let x = 4; x <= w - 4; x += 1.5) c.lineTo(x, top(x) + 1);
  c.stroke();
  crusts.set(w, cv);
  return cv;
}

/** the moss on every thin bough in the view (world space, over the boughs, under him) */
export function drawBoughMoss(ctx: CanvasRenderingContext2D, platforms: readonly Platform[], light: Mix, view: { x0: number; x1: number; y0?: number; y1?: number }): void {
  const a = rimOf(light);
  if (a < 0.02) return;
  const { up, down, step } = NIGHT_WOOD, was = ctx.globalAlpha;
  for (const p of platforms) {
    if (p.x > view.x1 || p.x + p.width < view.x0 || (view.y1 !== undefined && p.y - up > view.y1) || (view.y0 !== undefined && p.y + down < view.y0) || !mossy(p)) continue;
    const cv = crust(Math.max(step, Math.round(p.width / step) * step));
    if (!cv) return;
    ctx.globalAlpha = was * a;
    ctx.drawImage(cv, 0, 0, cv.width, cv.height, p.x, p.y - up, p.width, cv.height / 2);
  }
  ctx.globalAlpha = was;
}

/** every crust these boughs need, made before play */
export function warmBoughMoss(platforms: readonly Platform[], row: ReadonlyArray<{ mood: LightMood }>): void {
  if (row.some((q) => MOOD_LOOK[q.mood].rim)) for (const p of platforms) if (mossy(p)) crust(Math.max(NIGHT_WOOD.step, Math.round(p.width / NIGHT_WOOD.step) * NIGHT_WOOD.step));
}
