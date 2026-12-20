/**
 * ENG-CHIME2: a chime rings for its LANE, wherever its pole hangs (the lead's ruling, 12-17). REL-44 on 0.10.14, checked on the built
 * stages: a chime rang only while Pokey was within 700 px of its pole, so 4-3's second lane (its pole past the lane's far end) gave no
 * warning before the headwind, and 4-4's second lane (its pole inside the lane) rang only once he was in it. A warning heard only inside
 * the wind is no warning.
 *
 * Played in the real engine (RealPlay) on every built stage that has chimes, found from the builds (direct/registry.ts), both settings:
 * walking toward each chime's lane from the side he comes from, it rings, in a warning, before he crosses the lane's near edge, and early
 * enough to matter: at least the lane's whole warning at his full run (z.warn x PHYS.maxRun, 399 px on World 4's gusts) before it.
 * Planted red: the old pole-only rule; a hearing radius of 0 (w4Kit.ts CHIME_HEAR).
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chimeWalks } from '../../tools/engine/chimeWalk.ts';

test('every chime on every built stage rings in a warning before he walks into its lane', () => {
  const walks = chimeWalks();
  const stages = new Set(walks.map((w) => w.stage));
  // (the built stages with chimes on this base: found, not typed; at least the three World 4 gust stages so far)
  assert.ok(stages.size >= 3, `chimes found on ${[...stages].join(', ')}`);
  // (before the edge by at least the lane's whole warning at his full run: a ring 40 px short of the wind is no warning, 4-3's on 0.10.14)
  const lead = (w: (typeof walks)[number]) => (w.firstRing === undefined ? -1 : w.from * (w.nearEdge - w.firstRing));
  const late = walks.filter((w) => lead(w) < w.needs);
  assert.deepEqual(
    late.map((w) => `${w.stage} ${w.setting} chime ${w.chime} (pole ${w.poleX}, lane ${w.lane[0]}..${w.lane[1]}, rang ${lead(w) < 0 ? 'never' : `${lead(w)} px`} before, needs ${w.needs})`),
    [],
    'chimes not heard before their lane',
  );
});
