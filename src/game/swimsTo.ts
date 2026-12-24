/**
 * swimsTo: can a swimmer get to a thing in a water? For the tests that ask it of a petal and of a letter (flowerReach.test.ts, finds.test.ts): its place is in clear water, or in gray where a
 * light ever falls on it (at Normal's narrower light), his body fits beside it, and that room of the water is open to its top. In the earth, in a rock, in a chamber nothing leads into: no.
 * `stage`: as its waters stand THEN (tide.ts stageAt; soft mud dug, softMud.ts mudDug)
 */
import type { GeneratedStage } from './stageGenerator.ts';
import type { OpenWaterRow } from './openWater.ts';
import { swimRooms } from './tide.ts';
import { lightReach } from './waterLight.ts';

/** a light ever falls on this gray at x */
export const lit = (w: OpenWaterRow, x: number) => !!w.lights?.some((l) => { const [a, b] = lightReach(l, false); return x >= a && x <= b; });
export function swimsTo(stage: Pick<GeneratedStage, 'openWater' | 'platforms'>): (x: number, y: number) => boolean {
  const waters = (stage.openWater ?? []).filter((w) => w.kind === 'clear' || w.lights?.length).map((w) => {
    const g = swimRooms(w, w.y, w.bed, stage.platforms), open = new Set<number>();
    for (let c = 0; c < g.cols; c++) for (const k of [0, 1, 2]) if (k < g.rows && g.room[c * g.rows + k] > 0) open.add(g.room[c * g.rows + k]);
    return { w, g, open };
  });
  return (x, y) => waters.some(({ w, g, open }) => {
    if (x < w.x0 || x > w.x1 || y < w.y - 40 || y > w.bed || (w.kind === 'gray' && !lit(w, x))) return false;
    for (let c = 0; c < g.cols; c++) for (let k = 0; k < g.rows; k++) { const [a, b] = g.at(c, k); if (Math.abs(a - x) < 34 && Math.hypot(a - x, b - y) < 34 && open.has(g.room[c * g.rows + k])) return true; }
    return false;
  });
}
