/**
 * greatLeafArt — the great leaf he runs on in the last light (pieces/sunPiece.ts; ENG-W5T), one sheet carved from our own paint by tools/art/w8/greatleaf.py: lit through by the sun, open, five steps down to
 * shut, and its stalk in the shade and in the sun. A cell is 256 x 200 px for 128 x 100 world px; he stands on the line 22 world px under its top, over its stalk. Nothing is drawn until the sheet is in.
 */
import { trackAtlas } from './atlasLoader.ts';

const URL_ = new URL('../assets/w8/greatleaf.webp', import.meta.url).href;
export const GREAT_LEAF = { w: 256, h: 200, wide: 128, tall: 100, line: 22, blade: 113, lit: 0, open: 1, shut: 6, stalk: 7, thick: 48 } as const;
let pic: HTMLImageElement | null = null, asked = false;
export function greatLeafReady(): boolean {
  if (!asked && typeof Image !== 'undefined') { asked = true; const im = new Image(); trackAtlas(im, URL_, () => { pic = im; }, () => { asked = false; }, () => { pic = null; asked = false; }); }
  return !!pic;
}
/** which cell a leaf shows: `down` 0 open .. 1 shut */
export const leafCell = (down: number, lit: boolean): number => (lit && down <= 0 ? GREAT_LEAF.lit : GREAT_LEAF.open + Math.round(Math.max(0, Math.min(1, down)) * (GREAT_LEAF.shut - GREAT_LEAF.open)));
/** the leaf over its stalk's top at (0, 0), `width` world px from tip to tip */
export function drawGreatLeaf(ctx: CanvasRenderingContext2D, cell: number, width: number): void {
  const G = GREAT_LEAF, k = width / G.blade; ctx.drawImage(pic!, cell * G.w, 0, G.w, G.h, (-G.wide / 2) * k, -G.line, G.wide * k, G.tall);
}
/** its stalk, from under it down `tall` world px; what is above `from` is not on the screen */
export function drawGreatStalk(ctx: CanvasRenderingContext2D, tall: number, lit: boolean, from = 0): void {
  const G = GREAT_LEAF, x = (G.stalk + (lit ? 1 : 0)) * G.w + (G.w - G.thick) / 2;
  for (let y = Math.max(0, Math.floor(from / G.tall)) * G.tall; y < tall; y += G.tall) { const h = Math.min(G.tall, tall - y); ctx.drawImage(pic!, x, 0, G.thick, h * 2, -G.thick / 4, y, G.thick / 2, h); }
}

const BIRD_URL = new URL('../assets/w8/smallbird.webp', import.meta.url).href;
let bird: HTMLImageElement | null = null, sought = false;
export function smallBirdReady(): boolean {
  if (!sought && typeof Image !== 'undefined') { sought = true; const im = new Image(); trackAtlas(im, BIRD_URL, () => { bird = im; }, () => { sought = false; }, () => { bird = null; sought = false; }); }
  return !!bird;
}
/** THE SMALL SHADOW AT THE END (tools/art/w8/smallbird.py): cell 0 sits, 1 wings up, 2 wings out, its foot at (0, 0); 3 its feather, about (0, 0). False until the picture is in */
export function drawSmallBird(ctx: CanvasRenderingContext2D, cell: 0 | 1 | 2 | 3): boolean {
  if (!smallBirdReady()) return false;
  ctx.drawImage(bird!, cell * 144, 0, 144, 120, -36, cell === 3 ? -30 : -56, 72, 60); return true;
}
type Pt = readonly [number, number];
/** a stalk laid along a line, from its first point on, `scale` of its own thickness; each short piece in the sun is lit. Pieces out of `y0`..`y1` are left out */
export function layStalk(ctx: CanvasRenderingContext2D, pts: readonly Pt[], scale: number, lit: (x: number, y: number) => boolean, y0: number, y1: number): void {
  const G = GREAT_LEAF; let run = 0;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], long = Math.hypot(bx - ax, by - ay), at = run; run += long;
    if (Math.max(ay, by) < y0 || Math.min(ay, by) > y1) continue;
    const sy = (at / scale) % (G.tall - (long + 2) / scale), x = (G.stalk + (lit((ax + bx) / 2, (ay + by) / 2) ? 1 : 0)) * G.w + (G.w - G.thick) / 2;
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(Math.atan2(by - ay, bx - ax) - Math.PI / 2); ctx.drawImage(pic!, x, sy * 2, G.thick, ((long + 2) / scale) * 2, (-G.thick / 4) * scale, -1, (G.thick / 2) * scale, long + 2); ctx.restore();
  }
}
/**
 * WHAT THE LEAVES GROW ON. Leaves one over another (three or more, each within `near` to the side of the last and `up` over it) share one stem that winds between them, a leaf left, a leaf right, each on a
 * short arm of its own; a stem that starts beside another forks off it. A pair: the upper grows from the lower. A leaf alone: its own stalk, from out of sight.
 */
export const GROW = { near: 150, up: 420, few: 3, fork: 360, step: 16, wind: 80, arm: 64 } as const;
export interface Grown { stems: Pt[][]; arms: Array<Pt[] | null>; /** where a leaf's own stalk ends, and its lean; null: it is on an arm */ own: Array<[number, number] | null> }
export function growLeaves(leaves: ReadonlyArray<{ x: number; y: number }>): Grown {
  const G = GROW, order = leaves.map((_, i) => i).sort((a, b) => leaves[b].y - leaves[a].y), chains: number[][] = [];
  for (const i of order) {
    let best: number[] | null = null, far = Infinity;
    for (const c of chains) { const q = leaves[c[c.length - 1]], dx = Math.abs(q.x - leaves[i].x), dy = q.y - leaves[i].y; if (dx <= G.near && dy >= 40 && dy <= G.up && dx + dy < far) { best = c; far = dx + dy; } }
    if (best) best.push(i); else chains.push([i]);
  }
  const stems: Pt[][] = [], arms: Grown['arms'] = leaves.map(() => null), own: Grown['own'] = leaves.map((l, i) => {
    let under: { x: number; y: number } | null = null; for (const q of leaves) if (q.y > l.y + 40 && Math.abs(q.x - l.x) < 0.3 * (q.y - l.y) && (!under || q.y < under.y)) under = q;
    return under ? [under.y, (under.x - l.x) / (under.y - l.y)] : [Infinity, ((i * 7) % 5 - 2) * 0.016];
  });
  for (const c of chains) {
    if (c.length < G.few) continue;
    // its foot: on the stem beside it, a little lower, or far down out of sight
    const a = leaves[c[0]], ys = a.y + 260; let foot: Pt = [a.x, a.y + 1400], near: number = G.fork;
    for (const st of stems) for (const p of st) if (Math.abs(p[1] - ys) < G.step && Math.abs(p[0] - a.x) < near) { foot = p; near = Math.abs(p[0] - a.x); }
    const knots: Pt[] = [foot, ...c.map((i): Pt => [leaves[i].x, leaves[i].y])], lineX = (y: number): number => { if (y >= foot[1]) return foot[0]; for (let k = 1; k < knots.length; k++) if (y >= knots[k][1]) { const [p, q] = [knots[k - 1], knots[k]]; return p[0] + ((q[0] - p[0]) * (p[1] - y)) / (p[1] - q[1]); } return knots[knots.length - 1][0]; };
    const forks = near < G.fork, top = knots[knots.length - 1][1], stem: Pt[] = [];
    for (let y = top; y < foot[1] + G.step; y += G.step) { const yy = Math.min(y, foot[1]); let sum = 0, w = 0; for (let d = -3; d <= 3; d++) { const g = Math.exp(-d * d / 3); sum += g * lineX(yy + (d * G.wind) / 1.5); w += g; } const end = forks ? Math.min(1, (foot[1] - yy) / 90) : 1, tip = Math.min(1, (yy - top) / 90); stem.push([knots[knots.length - 1][0] * (1 - tip) + tip * (foot[0] * (1 - end) + (sum / w) * end), yy]); }
    stems.push(stem);
    c.forEach((i, k) => {
      own[i] = null; if (k === c.length - 1) return;
      const l = leaves[i], j = stem.find((p) => p[1] >= l.y + G.arm) ?? stem[stem.length - 1], arm: Pt[] = [];
      // (it rises out of the stem along it, and stands up under the leaf)
      for (let t = 0; t <= 6; t++) { const u = t / 6; arm.push([(1 - u) ** 2 * l.x + 2 * u * (1 - u) * l.x + u * u * j[0], l.y + 6 + (1 - (1 - u) ** 2) * 0.55 * (j[1] - l.y - 6) + u * u * 0.45 * (j[1] - l.y - 6)]); }
      arms[i] = arm;
    });
  }
  return { stems, arms, own };
}

const BUD_URL = new URL('../assets/w8/bud.webp', import.meta.url).href;
let bud: HTMLImageElement | null = null, wanted = false;
export function budReady(): boolean {
  if (!wanted && typeof Image !== 'undefined') { wanted = true; const im = new Image(); trackAtlas(im, BUD_URL, () => { bud = im; }, () => { wanted = false; }, () => { bud = null; wanted = false; }); }
  return !!bud;
}
/** the closed flower by the door, its foot at (x, y), leaning so far; `glow` 0 to 1: lights are by it */
export function drawBud(ctx: CanvasRenderingContext2D, x: number, y: number, lean: number, glow: number): void {
  ctx.save(); ctx.translate(x, y); ctx.rotate(lean);
  if (glow > 0.02) { const g = ctx.createRadialGradient(0, -78, 6, 0, -78, 62); g.addColorStop(0, `rgba(244, 248, 255, ${(0.5 * glow).toFixed(3)})`); g.addColorStop(1, 'rgba(200, 220, 255, 0)'); ctx.fillStyle = g; ctx.fillRect(-62, -140, 124, 124); }
  ctx.drawImage(bud!, -17.6, -104, 35.2, 108); ctx.restore();
}
