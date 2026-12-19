/** 4-8's toy rows (ENG-48A), by id, a label and layout: the tools that judge every one read this list (the guard's toy both winds) */
import type { DirectLayout, Setting } from '../../src/game/direct/lay.ts';
import { LOOKOUT_TOY, lookoutToyLayout } from '../../src/game/direct/lookoutHarness.ts';
import { GUARD_TOY, guardToyLayout } from '../../src/game/direct/guardHarness.ts';
import { TWO_TOY, twoToyLayout } from '../../src/game/direct/twoHarness.ts';
import { NOTCH_TOY, notchToyLayout } from '../../src/game/direct/notchHarness.ts';
import { HORN_LOOK_TOY, hornLookToyLayout } from '../../src/game/direct/hornLookHarness.ts';
import { GATE_TOY, gateToyLayout } from '../../src/game/direct/gateHarness.ts';
export const TOYS_48: Array<readonly [string, string, (s: Setting) => DirectLayout]> = [
  [LOOKOUT_TOY, 'lookout', lookoutToyLayout],
  [GUARD_TOY, 'guard wind right', (s) => guardToyLayout(s, 1)],
  [GUARD_TOY, 'guard wind left', (s) => guardToyLayout(s, -1)],
  [TWO_TOY, 'two on one ledge', twoToyLayout],
  [NOTCH_TOY, 'five notches', notchToyLayout],
  [HORN_LOOK_TOY, 'horn lookout', hornLookToyLayout],
  [GATE_TOY, 'winch-gate', gateToyLayout],
];
