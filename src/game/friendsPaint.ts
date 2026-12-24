/** friendsPaint: 6-9's friends in paint (ART-W6, 12-23): Matt's own turtle and heron, cut and bent; the manatee and her calf sculpted to stand beside them. One picture, friends69.webp; names and sizes
 *  are ROOF_FRAMES' own (roofLeafArt.ts), 2 to 1. `loadFriends` as the stage loads; `drawFriend` false: not in yet, or no such picture, and the flat one is drawn. */
import AT from './friends69.json';
const URL_ = new URL('../assets/w6/friends69.webp', import.meta.url).href;
let img: HTMLImageElement | null = null, asked: Promise<void> | null = null;
export function loadFriends(): Promise<void> {
  return (asked ??= typeof Image === 'undefined' ? Promise.resolve() : (async () => { const i = new Image(); i.src = URL_; await i.decode(); img = i; })().catch(() => { asked = null; }));
}
export function drawFriend(g: CanvasRenderingContext2D, name: string, i: number, w: number, h: number): boolean {
  const q = (AT as unknown as Record<string, number[]>)[name + i];
  if (!img || !q) return false;
  g.imageSmoothingQuality = 'high'; g.drawImage(img, q[0], q[1], q[2], q[3], 0, 0, w, h);
  return true;
}
