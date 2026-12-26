/**
 * GRAY OVER A FLOOR CLOSE UNDER IT (ENG-W6MUD; DIRECT-63's find on 6-1, the lead, 12-23): a sunken limb seen through gray that has just turned looks like a floor, and it is none:
 * the gray has whoever stands there (openWater.ts GRAY_HOLD). So he is told before he steps in: slow fat bubbles swell and pop at its top. (Once he is in it,
 * pieces/openWaterPiece.ts has bubbles at his feet.) A picture only: nothing here is a rule.
 *
 * No level names it: it is wherever a floor lies over his ankles but near under the gray. The open deep has none. Clear water the mud comes through has them only where the mud
 * has got to. None where rings warn of something coming up, and none in a level with a herd: there bubbles at a nose mean "she goes under now".
 */
import { GRAY_ANKLE, graySwum, type OpenWaterRow } from './openWater.ts';
import { grayTones, stamp } from './openWaterArt.ts';
import { skyHourKey, thin } from './skyHours.ts';
import type { GeneratedStage } from './stageGenerator.ts';

/** `apart`: one place each so many px of open gray; `swell`: how long one grows, `gone`: its pop, `beat`: from one at a place to the next there (s); `shy`: this far from any rings (px); `under`: a floor this far down still looks like one to stand on (px) */
export const GRAY_BUBBLE = { w: 34, h: 20, apart: 64, swell: 2, gone: 0.3, beat: 2.6, shy: 260, under: 60 } as const;

/** a place one comes up at, again and again: over the floor at `floor`, in water `row` */
export interface BubblePlace { x: number; row: number; floor: number }

type Water = Pick<GeneratedStage, 'platforms' | 'ringsUp' | 'neighbours'> & { openWater?: readonly OpenWaterRow[] };
/** a floor so near under the gray that he may take it for one to stand on */
const near = (floor: number, y: number): boolean => floor > y + GRAY_ANKLE && floor <= y + GRAY_BUBBLE.under;

/** every place in a level's gray, left to right */
export function bubblePlaces(stage: Water): BubblePlace[] {
  const out: BubblePlace[] = [], waters = stage.openWater ?? [];
  if (stage.neighbours || stage.ringsUp?.some((q) => typeof q.at === 'string' && q.x0 === undefined)) return out;
  const warned = (x: number): boolean => !!stage.ringsUp?.some((q) => (typeof q.at === 'string' ? x > q.x0! - GRAY_BUBBLE.shy && x < (q.x1 ?? Infinity) + GRAY_BUBBLE.shy
    : [q.at].flat().some((a) => Math.abs((a as number) - x) < GRAY_BUBBLE.shy)));
  waters.forEach((r, row) => {
    if ((r.kind !== 'gray' && !r.mud) || r.lights?.length) return;
    const floors = stage.platforms.filter((p) => p.type === 'solid' && !p.broken && near(p.y, r.y) && p.x < r.x1 && p.x + p.width > r.x0);
    if (!floors.length) return;
    // (what stands up out of it: his next foothold is no place for one)
    const tops = stage.platforms.filter((p) => p.type === 'solid' && p.y <= r.y + 4 && p.y + p.height > r.y - 30 && p.x < r.x1 && p.x + p.width > r.x0);
    for (const f of floors) {
      const x0 = Math.max(r.x0, f.x), x1 = Math.min(r.x1, f.x + f.width);
      let from = x0;
      for (const q of [...tops.filter((p) => p.x < x1 && p.x + p.width > x0).sort((a, b) => a.x - b.x).map((p) => [p.x, p.x + p.width]), [x1, x1]]) {
        const w = q[0] - from, half = GRAY_BUBBLE.w / 2 + 3, n = Math.floor(w / GRAY_BUBBLE.apart);
        for (let k = 0; k < Math.max(n, w > 2 * half ? 1 : 0); k++) {
          const x = from + (w * (k + 0.5)) / Math.max(1, n);
          if (!warned(x)) out.push({ x, row, floor: f.y });
        }
        from = Math.max(from, q[1]);
      }
    }
  });
  return out.sort((a, b) => a.x - b.x);
}

/** how one that came up `s` seconds ago looks: its size, or how far its pop has got; null: nothing there */
export function bubbleAt(s: number): { size: number; pop: number } | null {
  const q = GRAY_BUBBLE;
  if (s < 0 || s >= q.swell + q.gone) return null;
  if (s >= q.swell) return { size: 1, pop: (s - q.swell) / q.gone };
  // (it pushes up slowly, stands a while, and trembles before it goes)
  const u = s / q.swell;
  return { size: u < 0.45 ? Math.sin((u / 0.45) * (Math.PI / 2)) : 1 + (u > 0.8 ? 0.03 * Math.sin(s * 46) : 0), pop: 0 };
}
/** when the one at a place came up last (s ago): each place at its own moment, so that of any two neighbours one always stands */
export const sinceAt = (k: number, t: number): number => { const b = GRAY_BUBBLE.beat; return (((t + k * b * 0.618) % b) + b) % b; };

const DENSITY = 2.5;
let baked: { key: string; img: HTMLCanvasElement } | null = null;
/** one dome of the gray itself, in the hour's own gray: baked once an hour */
function dome(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const key = skyHourKey();
  if (baked?.key === key) return baked.img;
  const c = grayTones(), { w, h } = GRAY_BUBBLE, img = document.createElement('canvas'), g = img.getContext('2d');
  img.width = w * DENSITY; img.height = h * DENSITY;
  if (!g) return null;
  g.scale(DENSITY, DENSITY);
  // (a thin wet skin, not a stone: the light comes through it, brightest where it is thinnest, and the gray shows at its foot)
  const m = w / 2, foot = h - 3, skin = g.createRadialGradient(m - 3, 6, 1, m, foot - 2, m);
  skin.addColorStop(0, 'rgba(255, 255, 255, 0.72)'); skin.addColorStop(0.45, thin(c[0], 0.62)); skin.addColorStop(1, thin(c[1], 0.92));
  const shape = (d: number) => { g.beginPath(); g.moveTo(3 + d, foot); g.bezierCurveTo(4 + d, -3.5 + 1.4 * d, w - 4 - d, -3.5 + 1.4 * d, w - 3 - d, foot); };
  shape(0); g.quadraticCurveTo(m, h + 1, 3, foot); g.closePath();
  g.fillStyle = skin; g.fill();
  g.lineCap = g.lineJoin = 'round';
  shape(0); g.strokeStyle = c[2]; g.lineWidth = 1.5; g.stroke();
  shape(1.9); g.strokeStyle = 'rgba(255, 255, 255, 0.5)'; g.lineWidth = 1.2; g.stroke();
  // (the sky in it: a long glint on one shoulder, a small one low on the other)
  g.strokeStyle = '#fff'; g.lineWidth = 2.6;
  g.beginPath(); g.moveTo(8.5, foot - 6); g.quadraticCurveTo(10, 6.4, 14.5, 5.2); g.stroke();
  g.lineWidth = 1.8; g.beginPath(); g.moveTo(w - 8, foot - 4.4); g.lineTo(w - 8.8, foot - 6.6); g.stroke();
  baked = { key, img };
  return img;
}

/** a level's own: drawn by pieces/openWaterPiece.ts over the gray, last */
export class GrayShallows {
  readonly places: readonly BubblePlace[];
  constructor(stage: Water, private readonly rows: readonly OpenWaterRow[]) { this.places = bubblePlaces({ ...stage, openWater: rows }); }
  /** `front(row)`: how far the mud has got in that water */
  draw(ctx: CanvasRenderingContext2D, t: number, v: { x0: number; x1: number; y0: number; y1: number }, front: (row: number) => number | undefined): void {
    for (let k = 0; k < this.places.length; k++) {
      const q = this.places[k], r = this.rows[q.row];
      if (q.x < v.x0 - 30 || q.x > v.x1 + 30 || r.y < v.y0 - 10 || r.y > v.y1 + 30) continue;
      // (a tide may have carried its top away from the floor)
      if (near(q.floor, r.y) && graySwum(r, q.x, front(q.row))) this.one(ctx, q.x, r.y, sinceAt(k, t), 0.8 + 0.2 * ((k * 7) % 3) / 2);
    }
  }
  private one(ctx: CanvasRenderingContext2D, x: number, y: number, since: number, k: number): void {
    const b = bubbleAt(since);
    if (!b) return;
    if (b.pop) {
      const g = ctx.globalAlpha;
      ctx.globalAlpha = g * 0.9 * (1 - b.pop);
      stamp(ctx, 'ring', 0, x, y + 3, k * (0.4 + 0.35 * b.pop));
      ctx.globalAlpha = g;
      return;
    }
    const img = dome(), w = GRAY_BUBBLE.w * k * (0.55 + 0.45 * b.size), h = GRAY_BUBBLE.h * k * b.size;
    if (img && h > 1) ctx.drawImage(img, x - w / 2, y + 6 - h, w, h);
  }
}
