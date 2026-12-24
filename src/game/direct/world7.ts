/**
 * direct/world7 — WORLD 7'S LEVELS IN THEIR PLACES (ENG-W6A, 12-24): each level's own file lays it, and here it gets its number in the game (registry.ts). While its own file still calls it a
 * toy (7-5N), the toy and the level are the same layout. A level is added here when it is in the joined base.
 */
import type { DirectLayout, DirectLevel, Setting } from './lay.ts';
import { build71 } from './level71.ts';
import { LEVEL_72 } from './level72.ts';
import { LEVEL_73 } from './level73.ts';
import { level74Layout } from './level74.ts';
import { sentryToyLayout } from './sentryHarness.ts';
import { level76Layout } from './level76.ts';
import { heavyLayout } from './heavyHarness.ts';
import { LEVEL_78 } from './level78.ts';
import { build79 } from './level79.ts';
import { LEVEL_710 } from './level710.ts';

const level = (id: string, lay: (s: Setting) => DirectLayout): DirectLevel => ({ id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] });
export const WORLD_7: readonly DirectLevel[] = [
  level('7-1', (s) => build71(s)),
  LEVEL_72,
  LEVEL_73,
  level('7-4', (s) => level74Layout(s)),
  // (A STAND-IN, never to ship: 7-5 whole is on t-direct-63 and comes with World 7's base once the lead has played it; until then the sentries' toy, so that the world builds)
  level('7-5', (q) => sentryToyLayout(q)),
  level('7-6', level76Layout),
  level('7-7', (s) => heavyLayout(s)),
  LEVEL_78,
  level('7-9', build79),
  LEVEL_710,
];
