/**
 * towerStone — 7-8's TOWER, WHAT THE TWO OF THEM USE, carved (ART-W6; ways.webp; how it is made: reference/art/w7-paint/ways.py on t-art-w6): his friend's stone with his flower on it, the worn spot Pokey
 * knocks on (rubbed bright, never a face: one is knocked on, the other trodden), the face in the floor with a beard of moss that the wind takes, his floor on its two vines, the tile that goes, the
 * window's shutter. waysArt.ts says when; here is only what they look like. Every function says whether it drew: false while the picture is not in yet.
 */
import { towerGreat, towerHole } from './towerWalls.ts';
import { trackAtlas } from './atlasLoader.ts';
import { canvasLost } from './canvasLost.ts';
import AT from '../assets/w7/ways.json' with { type: 'json' };

export const WAYS_URL = new URL('../assets/w7/ways.webp', import.meta.url).href;
type G = CanvasRenderingContext2D;
/** in the picture x, y, w, h; its box in the game's px x, y, w, h */
export const TOWER_PARTS = AT as unknown as Record<string, readonly number[]>;
const PARTS = TOWER_PARTS;
let im: HTMLImageElement | null = null, there = false;
/** (ENG-W6LEAF) THE TWO LIGHTS OF 7-8: the same pieces with the evening on them, and in the cold inside (reference/art/w7-tower/twolights.py). Each piece is asked for by the light it stands in; none
 *  given, or its picture not in yet: the plain one */
export type Light = 'sun' | 'room';
const LIT: Record<Light, { url: string; im: HTMLImageElement | null }> = { sun: { url: new URL('../assets/w7/ways-sun.webp', import.meta.url).href, im: null }, room: { url: new URL('../assets/w7/ways-room.webp', import.meta.url).href, im: null } };
let light: Light | null = null;
export const towerLight = (q: Light | null): void => { light = q; };
function litCut(q: Light, n: string): HTMLCanvasElement | null {
  const key = `${q} ${n}`, had = cuts.get(key), from = LIT[q].im; if (had && !canvasLost(had, 'tower')) return had; if (!from || !from.complete || !from.naturalWidth || typeof document === 'undefined') return null;
  const p = PARTS[n], c = document.createElement('canvas'); c.width = p[2]; c.height = p[3]; c.getContext('2d')?.drawImage(from, p[0], p[1], p[2], p[3], 0, 0, p[2], p[3]); cuts.set(key, c); return c;
}
/** both lights' pictures, for a tower that is painted */
export function loadLights(): void {
  if (typeof Image === 'undefined') return;
  for (const q of ['sun', 'room'] as const) { const l = LIT[q]; if (l.im) continue; const i = (l.im = new Image()); trackAtlas(i, l.url, () => { for (const n of Object.keys(PARTS)) litCut(q, n); }, () => { l.im = null; }, () => { l.im = null; for (const k of [...cuts.keys()]) if (k.startsWith(q + ' ')) cuts.delete(k); }); }
}
/** each part cut out ONCE, into a small canvas of its own, as the picture comes in: the big sheet is never read in a frame */
const cuts = new Map<string, HTMLCanvasElement>();
function cutOf(n: string): HTMLCanvasElement | null {
  const had = cuts.get(n); if ((had && !canvasLost(had, 'tower')) || !im) return had ?? null;
  const p = PARTS[n], c = document.createElement('canvas'); c.width = p[2]; c.height = p[3]; c.getContext('2d')?.drawImage(im, p[0], p[1], p[2], p[3], 0, 0, p[2], p[3]); cuts.set(n, c); return c;
}
/** asked by every draw too: whatever let it go, it comes back */
export function loadTower(): boolean {
  if (im || typeof Image === 'undefined') return there;
  const img = (im = new Image());
  trackAtlas(img, WAYS_URL, () => { there = true; for (const n of Object.keys(PARTS)) cutOf(n); }, () => { im = null; }, () => { im = null; there = false; cuts.clear(); });
  return there;
}
const put = (g: G, n: string, x = 0, y = 0, kx = 1, ky = 1) => { const c = (light && litCut(light, n)) || cutOf(n), p = PARTS[n]; if (c) g.drawImage(c, x + p[4] * kx, y + p[5] * ky, p[6] * kx, p[7] * ky); };

/** his friend's stone, pushed out of the wall as far as `out`: all of it moves, its end first. Before it comes, its end in the wall is all there is to see */
export function stoneOut(g: G, x0: number, x1: number, y: number, thick: number, from: 'left' | 'right', out: number, shake: number): boolean {
  if (!loadTower()) return false;
  const w = x1 - x0, kx = w / 100, ky = thick / 30, right = from === 'right', wall = right ? x1 : x0, len = out > 0 ? w * (1 - (1 - out) ** 2) : 0;
  // (in a painted tower: a worn hole in the wall's edge, the stone's end back in it, in the shade; ENG-W6LEAF)
  const hole = light !== null && towerHole(g, light, right ? 'r' : 'l', wall, y); if (hole && len <= 0) return true;
  if (!hole) { g.fillStyle = '#1b1817'; g.fillRect(right ? wall : wall - 9, y - 1, 9, thick + 2); }
  g.save(); g.beginPath();
  if (len <= 0) { g.rect(right ? wall + 1 : wall - 8, y, 7, thick); g.clip(); put(g, 'friend', right ? wall + 1 : wall - 1 - w, y, kx, ky); g.restore(); return true; }
  if (right) g.rect(wall - len - 8, y - 6, len + 8, thick + 18); else g.rect(wall, y - 6, len + 8, thick + 18);
  g.clip(); put(g, 'friend', (right ? wall - len : wall + len - w) + shake, y, kx, ky); g.restore(); return true;
}
/** the worn spot, its middle at (x, y); `near`: he stands at it, and it shines a little */
export function stoneSpot(g: G, x: number, y: number, near: boolean): boolean {
  if (!loadTower()) return false;
  put(g, 'spot', x, y); if (near) put(g, 'spotNear', x, y); return true;
}
/** where a face has its eyes, its mouth and its beard, and how large: in a floor 60 wide, and the great one, 120 */
const SMALL = { eyes: 14.4, eyeY: 17, eye: 1, mouth: 35, beard: 40, wide: 1, long: 1 }, GREAT = { from: 90, eyes: 27, eyeY: 23, eye: 1.35, mouth: 50, beard: 56, wide: 1.7, long: 1.2 };
/** the face in the floor. `open`: its two eyes, left and right, 0..1; `look`: where they look, px; `eyes`: the breath, 0..1; `wind`: where the wind comes from (0 none): it blows back at it, and its beard flies */
export function stoneFace(g: G, x0: number, x1: number, y: number, open: readonly [number, number], look: readonly [number, number], eyes: number, on: boolean, wind: 0 | 1 | -1, t: number): boolean {
  if (!loadTower()) return false;
  // (a floor twice as wide has a great face of its own, never this one drawn out: its eyes further apart and larger, its mouth and its beard broad; ENG-W6LEAF)
  const great = light !== null && x1 - x0 >= GREAT.from && towerGreat(null, light), k = (x1 - x0) / (great ? 120 : 60), D = great ? GREAT : SMALL;
  g.save(); g.translate((x0 + x1) / 2, y + (on ? 3 : 0)); g.scale(k, 1);
  // (the beard hangs from its chin; in the wind it streams the way the wind goes, and flutters)
  g.save(); g.translate(0, D.beard); g.transform(1, 0, wind ? -wind * (1.05 + 0.2 * Math.sin(t * 13) + 0.1 * Math.sin(t * 5.3)) : 0.04 * Math.sin(t * 1.3), wind ? 0.8 : 1, 0, 0); put(g, 'faceMoss', 0, 0, D.wide, D.long); g.restore();
  if (great) towerGreat(g, light!); else put(g, 'face');
  const puff = wind ? 1.28 + 0.06 * Math.sin(t * 9) : 1; if (!great) put(g, 'faceCheeks', 0, 29, wind ? 1.02 : 1, puff);
  [-1, 1].forEach((s, i) => {
    const o = open[i], ex = s * D.eyes;
    if (o < 0.7) put(g, 'faceLid', ex, D.eyeY, D.eye, D.eye);
    if (o < 0.06) return;
    put(g, 'faceEye', ex, D.eyeY, D.eye, D.eye * (0.22 + 0.78 * o)); put(g, 'pupil', ex + look[0] * D.eye, D.eyeY + look[1] * o * D.eye, 0.62 * D.eye, D.eye * Math.min(0.62, 0.9 * o));
  });
  if (eyes > 0.3) put(g, 'faceOpen', 0, D.mouth, D.wide * (0.6 + 0.4 * eyes), D.long * (0.35 + 0.65 * eyes)); else put(g, wind ? 'faceBlow' : 'faceMouth', wind * 3, D.mouth, wind ? D.eye : D.wide, wind ? D.eye : D.long);
  g.restore(); return true;
}
/** one of his floors, on its two vines that go up into the dark as far as `up`; what is under `low` is out of the picture and not drawn (ENG-W6LEAF) */
export function stoneLift(g: G, x0: number, x1: number, y: number, up: number, low = Infinity): boolean {
  if (!loadTower()) return false;
  const w = x1 - x0, wide = w > 86;
  if (y - up > 2) { g.save(); g.beginPath(); g.rect(x0 - 8, up, w + 16, y + 4 - up); g.clip(); for (const x of [x0 + 10, x1 - 10]) for (let q = y + 4 - 40 - 39.5 * Math.max(0, Math.ceil((y - 36 - low) / 39.5)); q > up - 40; q -= 39.5) put(g, 'rope', x, q); g.restore(); }
  if (y - 2 < low) put(g, wide ? 'lift' : 'sill', x0, y, w / (wide ? 100 : 75)); return true;
}
/** the tile that goes, whole (its shaking and its fall are its caller's) */
export function stoneTile(g: G, x0: number, x1: number, y: number): boolean { if (!loadTower()) return false; put(g, 'crack', x0, y, (x1 - x0) / 88); return true; }
/** the window's shutter, `h` of its `high` px down from y */
export function stoneShutter(g: G, x0: number, x1: number, y: number, h: number, high: number): boolean {
  if (!loadTower()) return false;
  g.save(); g.beginPath(); g.rect(x0 - 4, y, x1 - x0 + 8, h + 6); g.clip(); put(g, 'shutter', x0, y + h, (x1 - x0) / 40, high / 130); g.restore(); return true;
}
