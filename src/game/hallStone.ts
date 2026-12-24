/**
 * hallStone — 7-5's HALL OF THE STONE SENTRIES, carved out of World 7's own wall (SCOUT-W6; hall75.webp; how it is made: reference/art/w7-asks/hall.py): the niches they trot along in, their small doorways,
 * the face in its wall that opens for so many of them, its plate, the tile over sand, the stone a letter is cut in, the slab that comes, the window; dust, bald crown and present of a sentry; and the
 * plate of the great voice's word for all of World 7. heavyHallArt.ts, sentryHall.ts, slabArt.ts, stonePrintsArt.ts, sentryArt.ts and litWordArt.ts say when and where. Every function says whether it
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
/** the great voice's plate, `w` by `h`: its two ends whole, what is between them as long as the word is */
export function wordPlate(g: G, w: number, h: number): boolean {
  if (!S.load()) return false;
  const p = HALL_PARTS.word, k = h / 90, L = w / k, W = 360, half = Math.min(W / 2, L / 2); g.save(); g.scale(k, k);
  // (longer than it was carved: the left part goes on to under the right one)
  if (L <= W) { S.putAcross(g, 'word', p[4], 0, p[4], half); S.putAcross(g, 'word', L - half, 0, W - half, p[4] + p[6]); }
  else { g.save(); g.scale(L / W, 1); S.put(g, 'word', 0, 0); g.restore(); }
  g.restore(); return true;
}
