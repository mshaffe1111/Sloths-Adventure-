/** FOR TESTS THAT COUNT HEARTS (ENG-W6MUD's find, 12-25): RealPlay keeps him from every hurt, so 'no heart lost' passed for nothing but falls. This one may be hurt, from the first frame on */
import type { RealPlay } from './realPlay.ts';
export function mayHurt(sim: RealPlay): RealPlay { sim.safe = false; sim.p.invincibleTimer = 0; return sim; }
