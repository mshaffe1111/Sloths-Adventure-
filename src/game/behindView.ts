/**
 * THE LEVEL CHECK ON A LEVEL WHERE SOMETHING DOES WHAT HE DID (behindHim.ts; levelCheck.ts validateStage hands it over; ENG-W5D, as climbView.ts for the stones that sneeze): what lets him on is not there till it
 * comes. A gate stands open while its lanterns burn, a seesaw throws him from its low end, as high as its row says, a bud is a step while it is open: each is walked here as it is when it works.
 * What it does not judge: whether what follows him comes in time (behindHimPlay.test.ts plays it).
 */
import { BEHIND, ownFloors, type BehindRow } from './behindHim.ts';
import type { Platform } from './types.ts';

export function behindView<S extends { behind?: { row: BehindRow; gates: readonly number[] }; platforms: Platform[] }>(stage: S): S {
  const b = stage.behind; if (!b) return stage;
  const own = ownFloors(b.row), ids = b.gates.slice(b.gates.length - own.length), boards = b.row.boards ?? [];
  const as = new Map<number, Partial<Platform>>(b.gates.slice(0, b.gates.length - own.length).map((id) => [id, { broken: true }]));
  own.forEach((f, i) => {
    // (its two ends, left and right, seesaw by seesaw; then the buds)
    const q = f.end ? boards[i >> 1] : undefined;
    as.set(ids[i], q ? { type: 'bouncy', y: q.floor - BEHIND.low, throwUp: q.throws } : { broken: false });
  });
  return { ...stage, platforms: stage.platforms.map((p) => (as.has(p.id) ? { ...p, ...as.get(p.id)! } : p)) };
}
