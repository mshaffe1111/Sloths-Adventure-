/**
 * THE LEVEL CHECK ON A LEVEL HE FLIES (swoop.ts; levelCheck.ts validateStage hands it over; ENG-SWIM, as basketRow.ts driftView and neighbours.ts neighbourView): between the first crown and the last bed there is no floor,
 * so the flight is FLOWN here by its own rules (swoopShadow.ts flownFaults), and only what was flown is laid as a floor he can count on: from the first crown over all of them to the foot of the wood, and
 * up to a dead top. What nobody can fly has no floor, and the check says so as it does of any gap.
 * And every petal in the air of a valley is flown to (petalsFlown).
 * What it does not judge: how hard it is. That is the played hands' (tools/inspect/swoopHands.ts, swoop.test.ts).
 */
import { crestsOf, petalsOf, type SwoopRow } from './swoop.ts';
import { flownFaults, petalsFlown } from './swoopShadow.ts';
import { PETAL_AIR } from './swoopPetals.ts';
import type { Collectible, Platform } from './types.ts';

type Petal = Pick<Collectible, 'x' | 'y' | 'held' | 'own'>;
/** which of the flight's own petals it is; -1: none of them, it hangs somewhere else */
const inTheAir = (row: SwoopRow, q: Petal): number => (q.held && q.own ? petalsOf(row).findIndex((p) => Math.abs(p.x - q.x) < 1 && Math.abs(p.y - q.y) < 1) : -1);
/** A PETAL IN THE AIR IS HIS IF A FLIGHT BRINGS HIM BY IT, and only then: from a stand on the crown before it, by the flight's own rules, within his reach, and on over the valley (swoopShadow.ts petalsFlown). The reach
 *  check of who walks and jumps asks this too (flowerReach.test.ts) */
export function onAFlight(row: SwoopRow, q: Petal): boolean { const k = inTheAir(row, q); return k >= 0 && petalsFlown(row, PETAL_AIR.reach, PETAL_AIR.over)[k]; }

export function swoopView<S extends { swoop?: SwoopRow; platforms: Platform[]; collectibles: Collectible[]; exitTotemX: number; exitTotemY: number }>(stage: S): S {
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
  // (a petal in the air of a valley: come to by a flight over it, it is no matter of floors; one no flight comes to is put where nobody can, so the check names it and no stair of mine lies under it by chance)
  return { ...stage, platforms: [...stage.platforms, ...steps], ...(petalsOf(row).length ? { collectibles: stage.collectibles.flatMap((q) => (inTheAir(row, q) < 0 ? [q] : onAFlight(row, q) ? [] : [{ ...q, y: q.y - 6000 }])) } : {}) };
}
