/**
 * hallStone — 7-5's HALL OF THE STONE SENTRIES, carved out of World 7's own wall (SCOUT-W6; hall75.webp; how it is made: reference/art/w7-asks/hall.py): the niches they trot along in, their small doorways,
 * the face in its wall that opens for so many of them, its plate, the tile over sand, the stone a letter is cut in, the slab that comes, the window; dust, bald crown and present of a
 * sentry. heavyHallArt.ts, sentryHall.ts, slabArt.ts, stonePrintsArt.ts and sentryArt.ts say when and where. Every function says whether it
 * drew: false while the picture is not in yet.
 */
import AT from '../assets/w7/hall75.json' with { type: 'json' };
import { loadAsks, putAsk } from './askStone.ts';
import { layWall } from './courtWall.ts';
import { PartSheet, type Part } from './partSheet.ts';

export const HALL_URL = new URL('../assets/w7/hall75.webp', import.meta.url).href;
type G = CanvasRenderingContext2D;
export const HALL_PARTS = AT as unknown as Record<string, Part>;
const S = new PartSheet(HALL_URL, HALL_PARTS, 'hall75');
export const loadHall = (): boolean => { const a = loadAsks(); return S.load() && a; };

/** a niche, its floor's middle at (x, floor), its opening `w` wide: its two halves, each from its own side, so its stones keep their shape. `lit`: 0..1 */
const NICHE = 124;
export function hallNiche(g: G, x: number, floor: number, w: number): boolean {
  if (!S.load()) return false;
  const h = w / 2, d = (NICHE - w) / 2; S.putAcross(g, 'niche', x - h - 20, floor, -NICHE / 2 - 20, -d); S.putAcross(g, 'niche', x, floor, d, NICHE / 2 + 20); return true;
}
export function hallNicheLit(g: G, x: number, floor: number, w: number, lit: number): boolean {
  if (!S.load()) return false;
  const was = g.globalAlpha; g.globalAlpha = was * lit; S.put(g, 'nicheLit', x, floor, w / NICHE, 1); g.globalAlpha = was; return true;
}
export function hallDoorway(g: G, x: number, floor: number): boolean { if (!S.load()) return false; S.put(g, 'doorway', x, floor); return true; }

/** the face in its wall: `x` its left side, 176 wide; as many eyes as it wants friends; its jaw goes down into the floor, as the first door's did */
export const GATE_75 = { w: 176, h: 214, wall: 200, high: 640, mouth: 104 } as const;
const EYES = { 1: [[0, -168, 1.2]], 2: [[-40, -160, 1], [40, -160, 1]], 3: [[-40, -160, 1], [40, -160, 1], [0, -190, 0.72]] } as const;
let wall: HTMLCanvasElement | null = null;
export function hallGate(g: G, x: number, floor: number, wants: number, open: ArrayLike<number>, mouth: number): boolean {
  if (!loadHall()) return false;
  const D = GATE_75, m = x + D.w / 2; wall = layWall(wall, D.wall, D.high, 75, false); g.drawImage(wall, x - 8, floor - D.high - 8, wall.width / 2, wall.height / 2);
  S.put(g, 'gate75', m, floor);
  if (mouth > 0.02) S.putDown(g, 'light75', m, floor, 1, -112, 2);
  const jaw = floor - D.mouth * (1 - mouth) - 3; S.putDown(g, 'jaw75', m, jaw, 1, -4, floor - jaw + 1);
  for (const [e, [dx, dy, k]] of EYES[Math.max(1, Math.min(3, wants)) as 1 | 2 | 3].entries()) {
    const o = open[e] ?? 0, ex = m + dx, ey = floor + dy;
    if (o < 0.7) S.put(g, 'lid75', ex, ey, k);
    if (o > 0.12) { S.put(g, 'eye75', ex, ey, k, k * (0.16 + 0.84 * o)); putAsk(g, 'pupil', ex - 7 * k, ey + 2 * o, 1.3 * k, 1.3 * k * Math.min(1, 0.3 + 0.8 * o)); }
    S.put(g, 'brow75', ex, ey - 27 * k - 4 * o, k);
  }
  return true;
}
/** the plate, its left end at x; `on`: one of them stands on it */
export function hallPlate(g: G, x: number, floor: number, wants: number, on: boolean): boolean { if (!S.load()) return false; S.put(g, `plate${Math.max(1, Math.min(3, wants))}${on ? 'On' : ''}`, x, floor); return true; }
/** the hole under a tile, its sand and its ramp */
export function hallPit(g: G, x: number, floor: number, w: number): boolean { if (!S.load()) return false; S.put(g, 'pit', x, floor + 1, w / 110, 1); return true; }
export function hallTile(g: G, x: number, y: number, w: number, going: number, seed: number): boolean {
  if (!S.load()) return false;
  const n = seed % 2 ? 'heavyA' : 'heavyB', was = g.globalAlpha; if (going < 1) S.put(g, n, x, y, w / 110, 1); if (going > 0) { g.globalAlpha = was * going; S.put(g, `${n}Open`, x, y, w / 110, 1); g.globalAlpha = was; } return true;
}
/** the stone a letter is cut in, for whoever bakes it: its floor's middle at (0, 0) */
export function hallLetter(g: G): boolean { if (!S.load()) return false; S.put(g, 'letter', 0, 0); return true; }
/** a slab as long as `w`, its top's left at (x, y): laid from its far end, so that its joints move out with it */
export function hallLedge(g: G, x: number, y: number, w: number): boolean {
  if (!S.load()) return false;
  for (let r = w; r > 0; r -= 120) S.putAcross(g, 'ledge', x + Math.max(0, r - 120), y, Math.max(0, 120 - r), 120);
  g.fillStyle = '#1e1a18'; g.fillRect(x + w - 1.6, y, 1.6, 23); return true;
}
/** the window, the middle of its sill at (x, y) */
export function hallWindow(g: G, x: number, y: number): boolean { if (!S.load()) return false; S.put(g, 'window', x, y); return true; }
export function hallDust(g: G, deep: number): boolean { if (!S.load()) return false; S.put(g, `dust${Math.max(1, Math.min(3, Math.round(deep)))}`, 0, 0); return true; }
/** his bald crown, in his picture's own px: his left ear at (x, y) */
export function hallCrown(g: G, x: number, y: number): boolean { if (!S.load()) return false; S.put(g, 'crown', x, y); return true; }
export function hallParcel(g: G): boolean { if (!S.load()) return false; S.put(g, 'parcel', 0, 0); return true; }
/** the dust on the floor from `x0` to `x1`; `deep` (0..1) how much of it lies at a place. For whoever bakes it: it is laid in thin strips, one after the other the same 360 px */
export function hallDustLay(g: G, x0: number, x1: number, floor: number, deep: (x: number) => number): boolean {
  if (!S.load()) return false;
  const L = 360; for (let x = x0, on = 2; x < x1; x += on) { const at = ((x % L) + L) % L, k = deep(x + 1); on = Math.min(2, L - at) /* (never over its end: a strip cut short there let the wall through) */; if (k <= 0.02) continue; g.save(); g.translate(0, floor); g.scale(1, k); S.putAcross(g, 'dustLay', x, 0, at, Math.min(L, at + on + 0.2)); g.restore(); } return true;
}
/** a stone foot pressed into it, its middle at (0, 0): walking to the right, or he stands, his toes to the wall */
export function hallFoot(g: G, walks: boolean): boolean { if (!S.load()) return false; S.put(g, walks ? 'footWalk' : 'footStand', 0, 0); return true; }
/** the light that falls in through the window, to the floor under it: the middle of the sill at (x, y) */
export function hallBeam(g: G, x: number, y: number): boolean { if (!S.load()) return false; S.put(g, 'beam', x, y); return true; }
/** the round window a friend out of the picture is seen in: its middle at (0, 0), its point to `side`; and the sand he stands in */
export function hallRound(g: G, side: -1 | 1): boolean { if (!S.load()) return false; g.save(); g.scale(side, 1); S.put(g, 'round', 0, 0); g.restore(); return true; }
export function hallSandLow(g: G): boolean { if (!S.load()) return false; S.put(g, 'sandLow', 0, 0); return true; }
/** his arm from his shoulder (x, y) to his fist's middle (u, v); `fist`: only that, for what it holds is before his arm */
export function hallArm(g: G, x: number, y: number, u: number, v: number, fist: boolean): boolean {
  if (!S.load()) return false;
  const d = Math.hypot(u - x, v - y), k = d / 31; g.save(); g.translate(x, y); g.rotate(Math.atan2(v - y, u - x)); if (u < x) g.scale(1, -1);
  if (fist) S.putAcross(g, 'arm', d - 7, 0, 24, 40); else { g.scale(k, 0.74); S.put(g, 'arm', 0, 0); } g.restore(); return true;
}
/** a crumb of the wall and its sand, in the air, its middle at (x, y); a mote of light: `k` its size */
export function hallCrumb(g: G, big: boolean, x: number, y: number, k = 1): boolean { if (!S.load()) return false; S.put(g, big ? 'sandA' : 'sandB', x, y, k); return true; }
export function hallMote(g: G, x: number, y: number, k = 1): boolean { if (!S.load()) return false; S.put(g, 'mote', x, y, k); return true; }
/** the small heap that falls out of a letter, its foot's middle at (x, y) */
export function hallHeap(g: G, x: number, y: number, k: number): boolean { if (!S.load()) return false; S.put(g, 'dust2', x, y, k); return true; }
