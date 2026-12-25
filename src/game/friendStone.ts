/**
 * friendStone — 7-3's TEN FRIENDS AND THEIR CHAIRS out of World 7's own stone (ART-W6; chairs.webp; how it is made: reference/art/w7-paint/friends.py on t-art-w6). The outlines, sizes and places are
 * animalArt.ts's and chairArt.ts's; old paint, worn through at the edges, gives each its colour. Every function says whether it drew: false while the picture is not in yet.
 */
import { trackAtlas } from './atlasLoader.ts';
import AT from '../assets/w7/chairs.json' with { type: 'json' };

export const CHAIRS_URL = new URL('../assets/w7/chairs.webp', import.meta.url).href;
type G = CanvasRenderingContext2D;
/** in animalArt.ts's own order */
const NAMES = ['crocodile', 'hare', 'owl', 'bear', 'cat', 'frog', 'elephant', 'toucan', 'monkey', 'pig'] as const;
/** the colour of each, for what is still drawn with a line: a leg, a wave */
const FURS = ['#729672', '#bd9264', '#926a50', '#79614f', '#c08850', '#89964e', '#7c838b', '#54545c', '#8d6a51', '#bd8b7c'] as const;
export const furOf = (animal: number): string => FURS[animal % 10];
/** where its eyes are, and how big (px, its head 58 wide) */
const EYES: ReadonlyArray<ReadonlyArray<readonly [number, number, number]>> = [[[-13, -14.4, 4.8]], [[-9.4, 4.6, 4.7], [9.4, 4.6, 4.7]], [[-10.4, -1.8, 7.2], [10.4, -1.8, 7.2]], [[-11, -5, 4.4], [11, -5, 4.4]], [[-10.4, 0.6, 5.2], [10.4, 0.6, 5.2]], [[-13.4, -13.4, 6.4], [13.4, -13.4, 6.4]], [[-8, -8.6, 3.9], [8, -8.6, 3.9]], [[-9.6, -8, 5.2]], [[-6.8, -4, 4.3], [6.8, -4, 4.3]], [[-12, -5.4, 4.1], [12, -5.4, 4.1]]];
/** in the picture x, y, w, h; its box in the game's px x, y, w, h */
const PARTS = AT as unknown as Record<string, readonly number[]>;
let im: HTMLImageElement | null = null, there = false;
/** asked by every draw too: whatever let it go, it comes back */
export function loadFriends(): boolean {
  if (im || typeof Image === 'undefined') return there;
  const img = (im = new Image());
  trackAtlas(img, CHAIRS_URL, () => { there = true; warmFriends(); layTile(); }, () => { im = null; }, () => { im = null; there = false; cuts = new Map(); tile = null; columns.clear(); });
  return there;
}
/** each part cut out ONCE, into a small canvas of its own: the big sheet is never read in a frame */
let cuts = new Map<string, HTMLCanvasElement>();
const put = (g: G, n: string, x = 0, y = 0) => {
  const p = PARTS[n]; let c = cuts.get(n);
  if (!c) { if (!im) return; c = document.createElement('canvas'); c.width = p[2]; c.height = p[3]; c.getContext('2d')?.drawImage(im, p[0], p[1], p[2], p[3], 0, 0, p[2], p[3]); cuts.set(n, c); }
  g.drawImage(c, x + p[4], y + p[5], p[6], p[7]);
};
/** all of them, under the title card */
export function warmFriends(): void { if (there) for (const n of Object.keys(PARTS)) if (!cuts.has(n)) { const c = document.createElement('canvas').getContext('2d'); if (c) put(c, n); } }

/** one head, `size` wide, its middle at (x, y). `how`: awake (its own colour, eyes that look), asleep in the wall (cut in the stone), flat (the small one of the carving, with its little body) */
export function stoneHead(g: G, animal: number, x: number, y: number, size: number, how: 'awake' | 'wall' | 'flat', look: { open: number; x?: number; y?: number; one?: true }): boolean {
  if (!loadFriends()) return false;
  const n = NAMES[animal % 10], k = size / (how === 'wall' ? 44 : how === 'flat' ? 40 : 58);
  g.save(); g.translate(x, y); g.scale(k, k);
  if (how !== 'awake') put(g, `${how === 'wall' ? 'sleep' : 'flat'}_${n}`);
  else {
    put(g, `head_${n}`);
    if (look.open >= 0.12) for (const [ex, ey, r] of EYES[animal % 10]) {
      if (look.one && ex > 0) continue;
      g.save(); g.translate(ex, ey); g.scale(1, 0.4 + 0.6 * Math.min(1, look.open)); put(g, `eye_${n}`);
      g.translate((look.x ?? 0) * r * 0.36, (look.y ?? 0) * r * 0.36); g.scale(r / 12, r / 12); put(g, 'pupil'); g.restore();
    }
  }
  g.restore(); return true;
}
/** the chair's back (66 x 68; `plain`: the eleventh's), its seat, a column under it down to `foot`; the middle of the seat's top at (x, y), `z` its size */
export function stoneBack(g: G, x: number, y: number, z: number, plain: boolean): boolean { if (!loadFriends()) return false; g.save(); g.translate(x, y); g.scale(z, z); put(g, plain ? 'chairPlain' : 'chairBack'); g.restore(); return true; }
export function stoneSeat(g: G, x: number, y: number, z: number): boolean { if (!loadFriends()) return false; g.save(); g.translate(x, y); g.scale(z, 1); put(g, 'chairSeat'); g.restore(); return true; }
export function stoneColumn(g: G, x: number, y: number, foot: number): boolean {
  if (!loadFriends()) return false;
  const h = Math.max(1, Math.ceil(foot - y)); let c = columns.get(h);
  if (!c) { c = document.createElement('canvas'); c.width = 104; c.height = h * 2; const q = c.getContext('2d'); if (!q) return false; q.scale(2, 2); for (let k = 0; k < h; k += 60) put(q, 'column', 26, k); columns.set(h, c); }
  g.drawImage(c, x - 26, y, 52, h); return true;
}
/** each column laid once, by its height */
const columns = new Map<number, HTMLCanvasElement>();
/** it sits up beside him: shoulders and chest out of the chair, `e` how far (0..1), toward `side`; then its paws on the seat's edge (draw them after the seat) */
export function stoneBust(g: G, animal: number, x: number, y: number, z: number, e: number, side: number): boolean {
  if (!loadFriends()) return false;
  g.save(); g.beginPath(); g.rect(x - 90, y - 140, 180, 141); g.clip(); g.translate(x + side * 6 * e, y + 34 * (1 - e)); g.scale(side * z, z); put(g, `bust_${NAMES[animal % 10]}`); g.restore(); return true;
}
export function stonePaws(g: G, animal: number, x: number, y: number, z: number, e: number, side: number): void {
  if (!there || e < 0.6) return;
  const u = Math.min(1, (e - 0.6) / 0.3); g.save(); g.globalAlpha *= u; g.translate(x, y - 3 - 5 * (1 - u)); g.scale(side * z, z); for (const q of [21, 38]) put(g, `paw_${NAMES[animal % 10]}`, q); g.restore();
}
/** what is seen of it as it gets up and goes: its body from in front (54 x 44 at size 1), a leg through points, `w` thick; a round of it, `a` by `b` (a cheek, an ear, its back) */
export function stoneTrunk(g: G, animal: number, x: number, y: number, a: number, b: number): boolean { if (!loadFriends()) return false; g.save(); g.translate(x, y); g.scale(a / 27, b / 22); put(g, `trunk_${NAMES[animal % 10]}`); g.restore(); return true; }
export function stoneLimb(g: G, animal: number, w: number, way: readonly number[]): boolean {
  if (!loadFriends()) return false;
  let p = way;
  if (way.length > 6) {
    // (the cat pouring itself off its chair: one long body, one tail)
    p = [way[0], way[1], way[way.length - 2], way[way.length - 1]];
    const dx = p[2] - p[0], dy = p[3] - p[1], l = Math.hypot(dx, dy);
    if (w > 20) { if (l > 4) { g.save(); g.translate(p[0], p[1]); g.rotate(Math.atan2(-dx, dy)); g.scale(Math.min(1.1, Math.max(0.8, Math.sqrt(60 / Math.max(l, 30)))), Math.max(0.3, l / 78)); put(g, 'catLong'); g.restore(); } return true; }
  }
  // (the furthest first: each joint lies over the next)
  for (let i = p.length - 4; i >= 0; i -= 2) { const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], l = Math.hypot(dx, dy); if (l < 0.5) continue; g.save(); g.translate(p[i], p[i + 1]); g.rotate(Math.atan2(-dx, dy)); g.scale(w / 14, Math.max(0.5, l / 26)); put(g, `limb_${NAMES[animal % 10]}`); g.restore(); }
  return true;
}
export function stoneKnob(g: G, animal: number, x: number, y: number, a: number, b: number, turn = 0): boolean { if (!loadFriends()) return false; g.save(); g.translate(x, y); g.rotate(turn); g.scale(a / 20, b / 20); put(g, `knob_${NAMES[animal % 10]}`); g.restore(); return true; }
/** the back of the owl's head, 58 wide */
export function stoneBehind(g: G, size: number): boolean { if (!loadFriends()) return false; g.save(); g.scale(size / 58, size / 58); put(g, 'owlBack'); g.restore(); return true; }
/** a paw that waves, its arm from (0, 0) up */
export function stonePaw(g: G, animal: number, x: number, y: number): void { if (there) put(g, `paw_${NAMES[animal % 10]}`, x, y); }
export function stoneNiche(g: G, x: number, y: number): boolean { if (!loadFriends()) return false; put(g, 'niche', x, y); return true; }
export function stoneLeg(g: G, x: number, y: number, long: number): boolean { if (!loadFriends()) return false; g.save(); g.translate(x, y); g.scale(1, long / 36); put(g, 'leg'); g.restore(); return true; }

/** ONE PIECE OF WALL, 5 stones by 6, laid as the picture comes in (under the title card) and stamped at any height: nothing is laid when a wall first comes into view */
const TILE = { cols: 5, rows: 6, w: 50, h: 80 } as const;
let tile: HTMLCanvasElement | null = null;
function layTile(): HTMLCanvasElement | null {
  if (tile || !there) return tile;
  const c = document.createElement('canvas'); c.width = TILE.cols * TILE.w * 2; c.height = TILE.rows * TILE.h * 2; const q = c.getContext('2d'); if (!q) return null;
  q.scale(2, 2); q.fillStyle = '#2b2825'; q.fillRect(0, 0, c.width, c.height);
  for (let r = 0; r < TILE.rows; r++) for (let k = 0; k < TILE.cols; k++) { const z = (r * 7 + k * 5) % 6; q.save(); q.translate(k * TILE.w + 25, r * TILE.h + 40); q.scale(z > 2 ? -1 : 1, 1); put(q, `wallStone${z % 3}`); q.restore(); }
  return (tile = c);
}
/** a block of it, `cols` wide and `h` high, its upper left at (x, y); `from`: which column of the piece it begins with (so that two beside each other differ) */
export function stoneBlock(g: G, x: number, y: number, cols: number, h: number, from = 0): boolean {
  if (!loadFriends()) return false;
  const c = layTile(); if (!c) return false;
  g.fillStyle = '#2b2825'; g.fillRect(x - 2, y - 2, cols * TILE.w + 4, h + 4);
  const f = from % (TILE.cols - cols + 1), full = TILE.rows * TILE.h;
  for (let q = 0; q < h; q += full) { const n = Math.min(full, h - q); g.drawImage(c, f * TILE.w * 2, 0, cols * TILE.w * 2, n * 2, x, y + q, cols * TILE.w, n); }
  return true;
}
