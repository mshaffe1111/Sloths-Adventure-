/**
 * w6Deck — WORLD 6'S THIN FLOORS: old deck planks, mossy, an end snapped off (the lead's GO, 12-23). It was the kit's picture of a whole stump squashed into a
 * shelf, with a flat foot in the air. The wood is Matt's own painted stilt deck (assets/w6/ledges.webp), its planks alone: posts are the level's to lay.
 *
 * Each floor is baked once, at the paint's own size, never stretched: an end, a run of plank, an end. Which ends, which stretch and which way round go by WHERE
 * it lies, so a row of them is not a row of twins. A thin light runs along its top (he stands there), and it takes the level's hour (skyHours.ts).
 * The same wood cracked, and in its two halves, for one that breaks. No stage id, seed or x of its own.
 */
import { trackAtlas } from './atlasLoader.ts';
import { cachedBake } from './columnDress.ts';
import { layHour, skyHour, skyHourKey } from './skyHours.ts';
import type { Platform } from './types.ts';

export const W6_DECK_URL = new URL('../assets/w6/ledges.webp', import.meta.url).href;
/** the planks in the sheet (px): `top` the row he stands on; the sawn end is `sawn` wide, the snapped one `snap`, and between them the run any floor is cut from */
export const DECK = { x: 1208, y: 27, w: 600, h: 61, top: 5, sawn: 44, snap: 104, run: [44, 492], /** sheet px to a world px */ k: 1.5, /** past each end of the floor (world px) */ over: 4 } as const;

let img: HTMLImageElement | null = null, ready = false;
export function w6DeckReady(): boolean {
  if (!img && typeof Image !== 'undefined') {
    const im = new Image();
    img = im;
    trackAtlas(im, W6_DECK_URL, () => { ready = true; }, () => { img = null; }, () => { img = null; ready = false; });
  }
  return ready && !!img;
}

export interface DeckCut { /** each end: snapped off, or sawn */ ends: readonly [boolean, boolean]; /** the lengths of the two ends and of the run between, sheet px */ wide: readonly [number, number, number]; /** where in the run it starts, and which way it goes */ from: number; back: boolean }
/** the ways its two ends can be (snapped off?); two snapped only where there is room */
const ENDS: ReadonlyArray<readonly [boolean, boolean]> = [[false, true], [true, false], [false, false], [true, true]];
/** how a floor is cut from the paint, by where it lies; `near`: the floors nearest to it, cut already, whose ends it does not take again */
export function deckCut(p: Pick<Platform, 'x' | 'y' | 'width'>, near: readonly DeckCut[] = []): DeckCut {
  const at = (n: number) => { const s = Math.sin(p.x * 0.7391 + p.y * 0.3137 + n * 17.13) * 4375.85; return s - Math.floor(s); };
  const all = Math.round((p.width + DECK.over * 2) * DECK.k), may = ENDS.filter((e) => !(e[0] && e[1]) || all >= DECK.snap * 2 + 60);
  // (three ways at the least and two neighbours: there is always one left)
  const free = may.filter((e) => !near.slice(0, 2).some((q) => q.ends[0] === e[0] && q.ends[1] === e[1])), ends = free[Math.floor(at(1) * free.length)];
  let [a, b] = ends.map((e): number => (e ? DECK.snap : DECK.sawn));
  if (a + b > all) { const k = all / (a + b); a = Math.round(a * k); b = all - a; }
  return { ends, wide: [a, all - a - b, b], from: DECK.run[0] + Math.floor(at(2) * (DECK.run[1] - DECK.run[0])), back: at(3) < 0.5 };
}

type State = 'whole' | 'creak' | 'left' | 'right';
const bakes = new Map<string, HTMLCanvasElement>();
let bakedIn = '';
/** each floor as it was first seen (by its id and length): where it lay, and its cut, kept as it moves */
interface Place { x: number; y: number; width: number; cut: DeckCut }
const places = new Map<string, Place>();
/** the nearest first, of those a screen or so from here */
const nearest = (x: number, y: number): DeckCut[] => [...places.values()].map((q) => ({ q, d: Math.hypot(q.x + q.width / 2 - x, (q.y - y) * 1.5) })).filter((o) => o.d < 1300).sort((a, b) => a.d - b.d).slice(0, 2).map((o) => o.q.cut);
function bake({ ends, wide, from, back }: DeckCut, state: State): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const all = wide[0] + wide[1] + wide[2], H = DECK.h, cv = document.createElement('canvas');
  cv.width = all; cv.height = H;
  const c = cv.getContext('2d');
  if (!c || !img) return null;
  /** `n` px of the paint from sheet column `sx`, laid at `dx`, the other way round when `turn` */
  const lay = (sx: number, n: number, dx: number, turn: boolean) => {
    if (n <= 0) return;
    c.save();
    if (turn) { c.translate(dx + n, 0); c.scale(-1, 1); c.drawImage(img!, DECK.x + sx, DECK.y, n, H, 0, 0, n, H); }
    else c.drawImage(img!, DECK.x + sx, DECK.y, n, H, dx, 0, n, H);
    c.restore();
  };
  // the run: on along the paint and back again, so no two lengths of it meet at a line
  for (let x = wide[0], left = wide[1], at = from, dir = back ? -1 : 1; left > 0;) {
    const room = dir > 0 ? DECK.run[1] - at : at - DECK.run[0];
    if (room < 1) { dir = -dir; continue; }
    const n = Math.min(left, room);
    lay(dir > 0 ? at : at - n, n, x, dir < 0);
    at += dir * n; x += n; left -= n; dir = -dir;
  }
  // its ends (the paint has the sawn one at its left and the snapped one at its right)
  lay(ends[0] ? DECK.w - wide[0] : 0, wide[0], 0, ends[0]);
  lay(ends[1] ? DECK.w - wide[2] : 0, wide[2], all - wide[2], !ends[1]);
  // a butt joint where an end meets the run, each of the three boards at its own place
  c.globalCompositeOperation = 'source-atop';
  c.strokeStyle = 'rgba(24,22,24,0.8)'; c.lineWidth = 1.8;
  if (wide[1] > 0) for (const x of [wide[0], all - wide[2]]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 0.6, 21); c.moveTo(x, 21); c.lineTo(x - 0.6, 42); c.moveTo(x, 42); c.lineTo(x + 0.4, H); c.stroke(); }
  const hour = skyHour();
  if (hour) layHour(c, hour.wood, 0, 0, all, H);
  // where he stands: a thin light along the top
  c.globalCompositeOperation = 'source-atop';
  const g = c.createLinearGradient(0, DECK.top, 0, DECK.top + 11);
  g.addColorStop(0, 'rgba(238,240,206,0.62)'); g.addColorStop(0.35, 'rgba(238,240,206,0.42)'); g.addColorStop(1, 'rgba(238,240,206,0)');
  c.fillStyle = g; c.fillRect(0, DECK.top + 1, all, 11);
  const mid = all / 2, jag: Array<[number, number]> = [[3, 0], [-6, 13], [5, 24], [-4, 37], [6, 48], [-2, H]];
  if (state === 'creak') {
    // it will break: a crack right through it, pale wood in it, and splinters
    for (const [col, w] of [['rgba(20,17,18,0.95)', 5], ['#c9b58c', 1.8]] as const) { c.beginPath(); for (const [x, y] of jag) c.lineTo(mid + x, y); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
    c.strokeStyle = 'rgba(20,17,18,0.8)'; c.lineWidth = 1.8;
    for (const [x, y, dx] of [[-6, 13, -26], [5, 24, 30], [-4, 37, -20], [6, 48, 22]] as const) { c.beginPath(); c.moveTo(mid + x, y); c.lineTo(mid + x + dx, y + (dx > 0 ? -4 : 3)); c.stroke(); }
  }
  if (state === 'left' || state === 'right') {
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.beginPath();
    const far = state === 'left' ? all + 9 : -9;
    c.moveTo(far, -1); for (const [x, y] of jag) c.lineTo(mid + x * 1.6, y); c.lineTo(far, H + 1); c.closePath(); c.fill();
  }
  c.globalCompositeOperation = 'source-over';
  return cv;
}
/** the floor's own picture and where it lies (world px), or null while the paint is not in */
export function w6Deck(p: Pick<Platform, 'id' | 'x' | 'y' | 'width' | 'type'>, state: State): { cv: HTMLCanvasElement; x: number; y: number; w: number; h: number } | null {
  if (!w6DeckReady()) return null;
  // (a level's own hour, and a full shelf of them, begins again)
  if (bakedIn !== skyHourKey() || bakes.size > 90) { for (const b of bakes.values()) b.width = 0; bakes.clear(); bakedIn = skyHourKey(); if (places.size > 400) places.clear(); }
  const who = `${p.id}:${Math.round(p.width)}`;
  let at = places.get(who);
  // (a floor lies where it lies; another level's, of the same id, somewhere else)
  if (!at || (p.type !== 'moving' && (Math.abs(at.x - p.x) > 1 || Math.abs(at.y - p.y) > 60))) {
    places.delete(who);
    const o = { x: Math.round(p.x), y: Math.round(p.y), width: p.width };
    places.set(who, (at = { ...o, cut: deckCut(o, nearest(o.x + o.width / 2, o.y)) }));
  }
  const cv = cachedBake(bakes, `${who}:${at.x}:${at.y}:${state}`, () => bake(at.cut, state));
  return cv && { cv, x: p.x - DECK.over, y: p.y - DECK.top / DECK.k, w: cv.width / DECK.k, h: cv.height / DECK.k };
}
