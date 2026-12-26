/**
 * THE LEVEL CHECK ON A LEVEL HE FLIES (swoop.ts; levelCheck.ts validateStage hands it over; ENG-SWIM, as basketRow.ts driftView and neighbours.ts neighbourView): between the first crown and the last bed there is no floor,
 * so the flight is FLOWN here by its own rules (swoopShadow.ts flownFaults), and only what was flown is laid as a floor he can count on: from the first crown over all of them to the foot of the wood, and
 * up to a dead top. What nobody can fly has no floor, and the check says so as it does of any gap.
 * What it does not judge: how hard it is. That is the played hands' (tools/inspect/swoopHands.ts, swoop.test.ts).
 */
import { crestsOf, type SwoopRow } from './swoop.ts';
import { flownFaults } from './swoopShadow.ts';
import type { Platform } from './types.ts';

export function swoopView<S extends { swoop?: SwoopRow; platforms: Platform[]; exitTotemX: number; exitTotemY: number }>(stage: S): S {
  const row = stage.swoop; if (!row) return stage;
  const c = crestsOf(row), bad = flownFaults(row), last = c[c.length - 1];
  let id = Math.max(...stage.platforms.map((p) => p.id)) + 1;
  const floor = (x: number, y: number, width: number): Platform => ({ id: id++, x, y, width, height: 90, type: 'solid', art: 'kit' }) as Platform, steps: Platform[] = [];
  // (a stair of floors, each a step he can take from the one before it)
  const stair = (from: { x: number; y: number }, to: { x: number; y: number }) => { const n = Math.max(2, Math.ceil(Math.abs(to.y - from.y) / 60)), w = (to.x - from.x) / n; for (let k = 0; k < n; k++) steps.push(floor(from.x + k * w, from.y + ((to.y - from.y) * (k + 1)) / n, w)); };
  if (!bad.some((b) => b.startsWith('there is no way'))) {
    // (over every dead top he can come to; one he cannot is left out, and what hangs there is out of reach)
    const tops = c.flatMap((q, i) => (q.mast && !bad.some((b) => b.endsWith(`dead top over crown ${i}`)) ? [{ x: q.x + q.mast[0], y: q.y - q.mast[1] }] : [])), by = [{ x: c[0].x, y: c[0].y }, ...tops, { x: last.x, y: last.y }];
    for (let i = 1; i < by.length; i++) stair(by[i - 1], by[i]);
    if (row.foot) stair({ x: last.x + last.flat[1] + 60, y: last.y }, { x: row.foot.x, y: row.foot.y });
  }
  return { ...stage, platforms: [...stage.platforms, ...steps] };
}
