/** 4-5's net toys by id (ENG-45A): read by netBots.ts and the toy checks */
import type { DirectLayout, Setting } from '../../src/game/direct/lay.ts';
import { NET_TOY, netToyLayout } from '../../src/game/direct/netHarness.ts';
import { NET_KNOT_TOY, netKnotToyLayout } from '../../src/game/direct/netKnotHarness.ts';
import { NET_SLIT_TOY, netSlitToyLayout } from '../../src/game/direct/netSlitHarness.ts';
import { NET_TIME_TOY, netTimeToyLayout } from '../../src/game/direct/netTimeHarness.ts';
import { NET_CAUGHT_TOY, netCaughtToyLayout } from '../../src/game/direct/netCaughtHarness.ts';
import { NET_FAR_TOY, netFarToyLayout } from '../../src/game/direct/netFarHarness.ts';

export const NET_TOYS: Array<[string, (s: Setting) => DirectLayout]> = [
  [NET_TOY, netToyLayout], [NET_KNOT_TOY, netKnotToyLayout], [NET_SLIT_TOY, netSlitToyLayout], [NET_TIME_TOY, netTimeToyLayout], [NET_CAUGHT_TOY, netCaughtToyLayout],
  [NET_FAR_TOY, netFarToyLayout],
];

