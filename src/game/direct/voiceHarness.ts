/**
 * THE BUTLER SPEAKS on one toy row (ENG-W5T; speaker.ts: a level's line said by somebody who stands in it): `window.__play('5-48')` or
 * `?fixture=voice`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World 5's own
 * config (5-1's look).
 *
 *   A 'the first butler'   the Butler with his cup (w5Rude.ts Cupper); his line 190 px before him (he is on an upright screen there), then Pokey's
 *   B 'the second'         another, his own line; two figures in the scene (figures.ts), then the exit
 *
 * Read by speaker.test.ts, figures.test.ts (both settings) and the stills (tools/engine/w5bshoot.mjs voice).
 */
import type { DirectLayout, Setting } from './lay.ts';

export const VOICE_TOY = '5-48';
export const VOICE_ROW = {
  width: 4200, height: 1300, spawn: 160, exit: 3900, y: 900,
  butlers: [1500, 2600] as const,
  first: { x: 1310, text: 'Tea, sir? It is always warm.' },
  pokey: { x: 1700, text: 'I only wanted to walk.' },
  second: { x: 2410, text: 'Do sit down, sir.' },
  /** two figures in the scene (figures.ts): the Seamstress knitting, her back to him; a butler, smaller, facing him */
  figures: [{ name: 'seamstress', x: 3260, facing: 1, size: 124 }, { name: 'butler', x: 3520, facing: -1, size: 84 }] as const,
} as const;

export function voiceToyLayout(_setting: Setting): DirectLayout {
  const T = VOICE_ROW, y = T.y;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: y }, exit: { x: T.exit, floor: y },
    beats: [
      {
        name: 'A the first butler', x0: 0, x1: 2000, floors: [{ x0: 0, x1: 2000, y, style: 'moss_stone' }],
        butlers2: [{ kind: 'cup', x: T.butlers[0], floor: y }],
        says: [{ ...T.first, story: 'Butler' }, { ...T.pokey, story: 'Pokey' }],
      },
      {
        name: 'B the second', x0: 2000, x1: T.width, floors: [{ x0: 2000, x1: T.width, y, style: 'moss_stone' }], flags: [{ x: 2100, floor: y }],
        butlers2: [{ kind: 'cup', x: T.butlers[1], floor: y }],
        says: [{ ...T.second, story: 'Butler' }],
        figures: T.figures.map((f) => ({ ...f, floor: y })),
      },
    ],
  };
}
