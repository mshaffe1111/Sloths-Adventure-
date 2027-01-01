/** Where the carved name lies on its log: one answer for the knife that cut it (tools/art/front/strokes.ts, name2.py) and for the page that lays it on the log (front.ts) */
import { GROOVE, STRETCH, cutSoFar, fitRows, type CarvePlan } from './carvePlan.ts';

/** the log in the name's own box, W wide and W/2 high: where its picture lies */
export const slabBox = (W: number) => ({ x: W * 0.02, y: W * 0.03, w: W * 0.96, h: W * 0.96 * (103 / 440) * STRETCH });
/** the two lines on the log's face */
export function nameRows(plan: CarvePlan, W: number) {
  const b = slabBox(W);
  return { rows: fitRows(plan, b.y + b.h * 0.3, b.h * 0.64, b.w * 0.86), cx: b.x + b.w * 0.53 };
}
/** every stroke cut by `t`, as lines on the box (the lean of each letter, two degrees at most, lies inside the knife's width) */
export function strokesAt(plan: CarvePlan, W: number, t: number): Array<{ width: number; lines: number[][] }> {
  const { rows, cx } = nameRows(plan, W);
  return rows.map((row, li) => {
    const u = row.h / 6, lines: number[][] = [];
    for (const l of plan.letters) if (l.line === li) for (const st of cutSoFar(l, t).strokes) lines.push(st.map((v, k) => (k % 2 ? row.y + v * u : cx - (row.w * u) / 2 + (l.x0 + v) * u)));
    return { width: row.h * GROOVE[li], lines };
  });
}
