/**
 * friendsPaint: WORLD 6'S FRIENDS IN PAINT (ART-W6, 12-23; reference/art/w6-friends/WIRING.md): one picture, assets/w6/friends69.webp, its places in friends69.json by the stand-ins' own names and
 * sizes (theVArt.ts V_FRAMES, ringsArt.ts RINGS_FRAMES, roofLeafArt.ts ROOF_FRAMES), 2 to 1. Whoever draws them asks here first and has his stand-in till the picture is in.
 * Loaded only as a stage with one of them on it starts (`wearFriends`), never with the game.
 */
import { trackAtlas } from './atlasLoader.ts';
import AT from './friends69.json';

const URL_ = new URL('../assets/w6/friends69.webp', import.meta.url).href;
interface Sheet { im: HTMLImageElement; ok: boolean }
let sheet: Sheet | null = null;
const waits = new Set<() => void>();
/** ask for the picture; `then` when it is in (at once if it is): what was baked from the stand-ins is baked again */
export function wearFriends(then: () => void): void {
  if (sheet?.ok) { then(); return; }
  waits.add(then);
  if (sheet || typeof Image === 'undefined') return;
  const q: Sheet = { im: new Image(), ok: false }, gone = () => { if (sheet === q) sheet = null; };
  sheet = q;
  trackAtlas(q.im, URL_, () => { q.ok = true; for (const f of waits) f(); waits.clear(); }, gone, gone);
}
/** the painted picture into a box w x h from 0, 0; false: not in yet, or none of that name */
export function drawFriend(g: CanvasRenderingContext2D, name: string, i: number, w: number, h: number): boolean {
  const q = (AT as unknown as Record<string, readonly number[]>)[`${name}${i}`];
  if (!sheet?.ok || !q) return false;
  const was = g.imageSmoothingQuality;
  g.imageSmoothingQuality = 'high'; g.drawImage(sheet.im, q[0], q[1], q[2], q[3], 0, 0, w, h); g.imageSmoothingQuality = was;
  return true;
}
