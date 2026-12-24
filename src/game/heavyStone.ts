/**
 * heavyStone — 7-7's HOLLOWS, HOLES, GREAT HAND AND THE ONE WHO SITS, carved (ART-W6; heavy.webp, one picture; how it is made: reference/art/w7-heavy/heavy.py on t-art-w6). rollerArt.ts and
 * stoneArmsArt.ts ask here first and draw their gray only while the picture is not in: every function says whether it drew. Where a thing stands and when it moves is theirs; nothing here is a
 * floor. A frame is stamps out of small canvases, each part cut out once as the picture comes in.
 */
import { trackAtlas } from './atlasLoader.ts';
import AT from '../assets/w7/heavy.json' with { type: 'json' };

type G = CanvasRenderingContext2D;
type P = readonly [number, number];
export const HEAVY_URL = new URL('../assets/w7/heavy.webp', import.meta.url).href;
/** in the picture x, y, w, h; its box from its own (0, 0), px x, y, w, h */
const PARTS = AT as unknown as Record<string, readonly number[]>;
let im: HTMLImageElement | null = null, there = false;
const cuts = new Map<string, HTMLCanvasElement>();
/** asked by every draw too: whatever let it go, it comes back */
export function loadHeavy(): boolean {
  if (im || typeof Image === 'undefined') return there;
  const img = (im = new Image());
  trackAtlas(img, HEAVY_URL, () => {
    for (const n of Object.keys(PARTS)) { const p = PARTS[n], c = document.createElement('canvas'); c.width = p[2]; c.height = p[3]; c.getContext('2d')?.drawImage(img, p[0], p[1], p[2], p[3], 0, 0, p[2], p[3]); cuts.set(n, c); }
    there = true;
  }, () => { im = null; }, () => { im = null; there = false; cuts.clear(); });
  return there;
}
const put = (g: G, n: string, x: number, y: number, k = 1) => { const c = cuts.get(n), p = PARTS[n]; if (c) g.drawImage(c, x + p[4] * k, y + p[5] * k, p[6] * k, p[7] * k); };
/** a part that lies from (0, 0) to the right, `long`: from a to b, `thick` of its own thickness */
const reach = (g: G, n: string, a: P, b: P, long: number, thick = 1) => { g.save(); g.translate(a[0], a[1]); g.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); g.scale(Math.hypot(b[0] - a[0], b[1] - a[1]) / long, thick); put(g, n, 0, 0); g.restore(); };
/** a part that hangs from (0, 0) straight down, `long`: from a to b */
const hang = (g: G, n: string, a: P, b: P, long: number) => { g.save(); g.translate(a[0], a[1]); g.rotate(Math.atan2(a[0] - b[0], b[1] - a[1])); g.scale(1, Math.hypot(b[0] - a[0], b[1] - a[1]) / long); put(g, n, 0, 0); g.restore(); };

/** the little one's hollow, its middle at (x, floor), for a ball `half` big; `near`: its near half, over who lies in it */
export function stoneHollow(g: G, x: number, floor: number, half: number, near = false): boolean { if (!loadHeavy()) return false; put(g, near ? 'rim' : 'hollow', x, floor, half / 26); return true; }
/** a hole a square one fills, `w` wide, from the floor (x, y) down as deep as it is wide */
export function stoneSocket(g: G, x: number, y: number, w: number): boolean { if (!loadHeavy()) return false; put(g, 'socket', x, y, w / 80); return true; }
/** the great hand he starts on: its upper left */
export function stoneHand(g: G, x: number, y: number): boolean { if (!loadHeavy()) return false; put(g, 'hand', x, y); return true; }
/** the standing stone behind him that bears the word: there when he is not */
export function stoneStele(g: G, x: number, floor: number): boolean { if (!loadHeavy()) return false; put(g, 'stele', x, floor); return true; }
/** the one who sits, his right arm with him; `eyes`: how far they are open (0..1), and where they look (px off their middle) */
export function stoneGiant(g: G, x: number, floor: number, eyes: number, look: P): boolean {
  if (!loadHeavy()) return false;
  put(g, 'giant', x, floor);
  if (eyes > 0.02) for (const ex of [-18, 32]) { g.save(); g.translate(x + ex, floor - 299); g.scale(1, eyes); put(g, 'eye', 0, 0); put(g, 'pupil', look[0], look[1]); g.restore(); }
  return true;
}
/** his left arm: shoulder, elbow, wrist */
export function stoneArm(g: G, shoulder: P, elbow: P, wrist: P): boolean { if (!loadHeavy()) return false; hang(g, 'upper', shoulder, elbow, 139); hang(g, 'fore', elbow, wrist, 67); return true; }
/** the hand that closes: wrist, knuckles, tips; `thick` px (27 as it is carved) */
export function stonePalm(g: G, wrist: P, knuckle: P, tip: P, thick: number): boolean { if (!loadHeavy()) return false; const k = thick / 27; reach(g, 'fingers', knuckle, tip, 47, k); reach(g, 'palm', wrist, knuckle, 46, k); return true; }
/** the same hand open on the floor, its palm up: 14 px over it, where Pokey walks; (x, floor) the hollow's middle */
export function stoneLies(g: G, x: number, floor: number): boolean { if (!loadHeavy()) return false; put(g, 'lies', x, floor); return true; }
/** the same hand, one finger out, toward the left; `u`: how far it has come (0..1) */
export function stonePoints(g: G, wrist: P, knuckle: P, tip: P, u: number): boolean {
  if (!loadHeavy()) return false;
  const left = (n: string, a: P, b: P) => { g.save(); g.translate(a[0], a[1]); g.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI); g.scale(1, 0.55 + 0.45 * u); put(g, n, 0, 0); g.restore(); };
  left('index', knuckle, tip); left('points', wrist, knuckle); return true;
}
/** the hand a stone stops against: its upper left */
export function stoneFist(g: G, x: number, y: number): boolean { if (!loadHeavy()) return false; put(g, 'fist', x, y); return true; }
/** the creeper from x0 to x1, its longest ends at `foot`, up as far as `top`; at either side `side` px of single strands, none as long as the next. Only what the picture shows is stamped */
export function stoneCreeper(g: G, x0: number, x1: number, foot: number, side: number, top: number, view?: { x0: number; x1: number; y1: number }): boolean {
  if (!loadHeavy()) return false;
  const W = PARTS.ivy[6], H = PARTS.ivy[7], E = PARTS.ends[7], y0 = foot - E, on = (a: number, b: number) => !view || (b > view.x0 && a < view.x1), n = Math.max(1, Math.round((x1 - x0) / W)), w = (x1 - x0) / n;
  const ivy = cuts.get('ivy'), ends = cuts.get('ends'); if (!ivy || !ends) return false;
  // (the strands first: the curtain lies over the nearest of them)
  for (const d of [-1, 1]) for (const [at, short] of [[4, 22], [side * 0.46, 118], [side * 0.93, 44]] as const) {
    const x = (d < 0 ? x0 : x1) + d * at; if (!on(x - 22, x + 22)) continue;
    const e = foot - short - PARTS.tip[7]; put(g, 'tip', x, e);
    for (let y = e - H; y > top - H; y -= H) if (!view || y < view.y1) put(g, 'strand', x, y);
  }
  for (let i = 0; i < n; i++) {
    const x = x0 + i * w; if (!on(x, x + w)) continue;
    g.drawImage(ends, x, y0, w + 0.5, E);
    for (let y = y0 - H; y > top - H; y -= H) if (!view || y < view.y1) g.drawImage(ivy, x, y, w + 0.5, H + 0.5);
  }
  return true;
}
