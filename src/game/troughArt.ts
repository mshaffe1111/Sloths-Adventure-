/** A TROUGH'S PLANKS drawn (trough.ts, ENG-W6A): World 6's own painted deck boards (w6Deck.ts, in the level's hour), lying for its floor, on end for its walls. */
import { TROUGH, type TroughRow } from './trough.ts';
import { w6Deck, w6DeckReady } from './w6Deck.ts';
import type { WaterView } from './openWaterArt.ts';

/** (ids of its own in the deck's store, clear of every floor's) */
const OWN = 700000;
const pieces = (t: TroughRow, k: number) => {
  const tall = TROUGH.deep + TROUGH.thick;
  return [
    { id: OWN + k * 4, x: t.x0 - TROUGH.thick, y: t.y + TROUGH.deep, width: t.x1 - t.x0 + TROUGH.thick * 2, type: 'solid' as const },
    { id: OWN + k * 4 + 1, x: 0, y: t.x0, width: tall, type: 'solid' as const },
    { id: OWN + k * 4 + 2, x: 0, y: t.x1, width: tall, type: 'solid' as const },
  ] as const;
};
/** made under the title card (TroughPiece.settle) */
export function warmTroughs(rows: readonly TroughRow[]): void { if (w6DeckReady()) rows.forEach((t, k) => pieces(t, k).forEach((p) => w6Deck(p, 'whole'))); }
export function drawTrough(ctx: CanvasRenderingContext2D, t: TroughRow, k: number, v: WaterView): void {
  if (t.x1 + 60 < v.x0 || t.x0 - 60 > v.x1 || t.y + TROUGH.deep + 60 < v.y0 || t.y - 20 > v.y1) return;
  const [floor, left, right] = pieces(t, k), f = w6Deck(floor, 'whole');
  // (the walls behind the floor's ends: it carries them. Each on end, its lit side to the open air)
  for (const [p, x, dir] of [[left, t.x0 - TROUGH.thick, 1], [right, t.x1 + TROUGH.thick, -1]] as const) {
    const w = w6Deck(p, 'whole');
    if (!w || x + 60 < v.x0 || x - 60 > v.x1) continue;
    ctx.save();
    ctx.translate(x, t.y);
    ctx.scale(dir, 1);
    ctx.transform(0, 1, 1, 0, 0, 0); // (its length down, its thickness in: the row he would stand on outward)
    ctx.drawImage(w.cv, -4, -3, w.w, TROUGH.thick + 8);
    ctx.restore();
  }
  if (!f) return;
  // (only what of its length is in the picture)
  const a = Math.max(f.x, v.x0), b = Math.min(f.x + f.w, v.x1), s = f.cv.width / f.w;
  if (b > a) ctx.drawImage(f.cv, (a - f.x) * s, 0, (b - a) * s, f.cv.height, a, f.y, b - a, f.h);
}
