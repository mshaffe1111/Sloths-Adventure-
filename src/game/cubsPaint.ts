/**
 * cubsPaint — THE THREE LITTLE ONES OF 8-9: jaguar cubs, out of 3-9's own frames (ENG-W89, 12-25; how they are made: tools/art/w8/cubs.py; ruled by the lead). One of them is 3-9's cub, free now:
 * a worn ring of fur at its neck says so, and nothing else. Every function says whether it drew: false while the picture is not in yet, and the gray stand-in is drawn.
 */
import { trackAtlas } from './atlasLoader.ts';
import AT from '../assets/w8/cubs.json' with { type: 'json' };

export const CUBS_URL = new URL('../assets/w8/cubs.webp', import.meta.url).href;
export type CubPose = 'waits' | 'hears' | 'leans' | 'asleep' | 'ducks' | 'trodden' | 'leap' | 'stride' | 'stands' | 'carried';
type G = CanvasRenderingContext2D;
/** in the picture x, y, w, h; its size in the game's px w, h */
export const CUBS = AT as unknown as Record<string, readonly number[]>;
let im: HTMLImageElement | null = null, there = false;
/** each cub cut out ONCE, as the picture comes in: the sheet is never read in a frame */
const cuts = new Map<string, HTMLCanvasElement>();
const cut = (n: string) => { const p = CUBS[n], c = document.createElement('canvas'); c.width = p[2]; c.height = p[3]; c.getContext('2d')?.drawImage(im!, p[0], p[1], p[2], p[3], 0, 0, p[2], p[3]); cuts.set(n, c); };
/** asked by every draw too: whatever let it go, it comes back */
export function loadCubs(): boolean {
  if (im || typeof Image === 'undefined') return there;
  const img = (im = new Image());
  trackAtlas(img, CUBS_URL, () => { there = true; Object.keys(CUBS).forEach(cut); }, () => { im = null; }, () => { im = null; there = false; cuts.clear(); });
  return there;
}
/** a cub in this pose, its feet at (0, 0), looking right */
export function drawCub(g: G, pose: CubPose, worn: boolean): boolean {
  if (!loadCubs()) return false; const n = worn ? `${pose}Worn` : pose, p = CUBS[n], was = g.imageSmoothingQuality; g.imageSmoothingQuality = 'high'; /* (with World 8's plain filter their dark outline was jagged as they ran: ENG-LIGHT, 12-25) */ g.drawImage(cuts.get(n)!, -p[4] / 2, 2 - p[5], p[4], p[5]); g.imageSmoothingQuality = was; return true;
}
/** its face alone, `r` px from the middle to its edge */
export function drawCubFace(g: G, x: number, y: number, r: number, shut: boolean): boolean {
  if (!loadCubs()) return false; const n = shut ? 'faceShut' : 'face', p = CUBS[n], k = (2 * r) / p[5], was = g.imageSmoothingQuality; g.imageSmoothingQuality = 'high'; g.drawImage(cuts.get(n)!, x - (p[4] * k) / 2, y - r, p[4] * k, 2 * r); g.imageSmoothingQuality = was; return true;
}
/** THE RUN: a stride, then a leap, up and tipped, down and tipped the other way: so far each goes (px), so high (px), turned by (radians) */
const RUN = [{ pose: 'stride', goes: 14, high: 2, turns: -0.07 }, { pose: 'leap', goes: 36, high: 9, turns: -0.24 }, { pose: 'leap', goes: 29, high: 6, turns: 0.1 }] as const;
const ROUND = RUN.reduce((n, q) => n + q.goes, 0);
export function cubRun(gone: number): { pose: CubPose; up: number; turn: number } {
  let u = ((gone % ROUND) + ROUND) % ROUND; for (const q of RUN) { if (u < q.goes) { const v = u / q.goes; return { pose: q.pose, up: q.high * 4 * v * (1 - v), turn: q.turns }; } u -= q.goes; } return { pose: 'stride', up: 0, turn: 0 };
}
