/**
 * wants/kinds — the creatures of the want kit, as data (wants/types.ts WantDef). One row a creature: a level lays it by its `kind`
 * (direct/lay.ts Beat.wants). Data only: the step is wants/core.ts.
 *
 * The numbers are 3-9's board page (reference/design/v2/3-9.md §2 Pitch 1, §6): the bat's 2 s hang; the cub's 4 rounds (Easy 3), its
 * body the jaguar's own drop (predators/world3.ts JAGUAR, laid under the want: ways.ts underWant).
 */
import type { WantDef } from './types.ts';

/**
 * THE FRUIT BAT THAT WANTS COMPANY (3-9 beat 2, the training dummy: it cannot hurt). It hangs in the only gap and flaps in his face (the
 * not-that: a soft push back); its tell is a look at the empty root hook beside it. He hangs on that hook, still, 2 s: it flips over to
 * hang the way he does, and the gap opens. Easy: Dot points after the first wrong try
 */
export const FRUIT_BAT: WantDef = {
  kind: 'fruitBat',
  test: { kind: 'hangNear', seconds: 2 },
  tell: { every: 2.4, seconds: 1.2 },
  notThat: { push: 70, on: ['touch', 'punch', 'stomp'] },
  dotAfter: { normal: 2, easy: 1 },
  // (the gap's mouth it flaps in: wider than its 40 px body, as tall as a hop, so walking or hopping into the gap meets the flap)
  blocks: { w: 70, h: 190 },
};

/**
 * THE JAGUAR CUB IN THE IRON COLLAR, thorns on the inside (3-9 beats 7-8, the endure). Its body is the jaguar's: it waits on its bough and drops where he
 * was, and a drop that lands costs what the jaguar's does. He cannot fight it (laid under its want, nothing beats it). The kind thing is
 * to keep climbing back up to sit beside it: a round is a drop, then him sitting still beside it 1 s. Round 4 (Easy 3) it lies down
 */
export const JAGUAR_CUB: WantDef = {
  kind: 'jaguarCub',
  test: { kind: 'endured', rounds: { normal: 4, easy: 3 }, sit: { r: 150, seconds: 1 } },
  tell: { every: 3, seconds: 1 },
  notThat: { push: 0, on: ['punch'] },
  dotAfter: { normal: 2, easy: 1 },
  body: 'jaguar',
  // (calmed, it lies down, shows its collar, lifts its bar and walks him across: 3-9 beat 8)
  calm: 'walk',
};

/** every want kind, by its name */
export const WANT_KINDS: Readonly<Record<string, WantDef>> = { [FRUIT_BAT.kind]: FRUIT_BAT, [JAGUAR_CUB.kind]: JAGUAR_CUB };
