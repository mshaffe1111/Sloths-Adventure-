/**
 * THE LAST LIP on one toy row (ENG-47A piece 6; 4-7 "Off the Edge" in World 4's mix: "the last lip at a sheer drop: the one stop in the
 * stage. Dot says nothing. He steps off on purpose, and the leaf carries him down into the white to the river"; pieces/edgeExitPiece.ts,
 * direct/lay.ts Beat.edgeExit): `window.__play('4-43')`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts
 * *Harness.ts): it names its id. On World 4's own config (4-1's look).
 *
 *   A 'the top'      a floor; its right end tips over into the moss
 *   B 'the slide'    one run down to the last floor (a ground end): he slides out onto it and stops (the one stop)
 *   C 'the lip'      the last floor ends in a sheer edge with the shrine at it; under it the white (4-1's mist band). At the shrine the
 *                    ending plays: he steps off and sails down into the white on the leaf
 */
import type { DirectLayout, Setting } from './lay.ts';
import type { MossRun } from '../mossSlide.ts';

export const EDGE_TOY = '4-43';

export const EDGE_ROW = {
  width: 3400, height: 2000, spawn: 160,
  top: 500, start: 400,
  foot: { x: 1500, y: 1000 }, end: 1900, floor: 1000,
  /** the edge, the shrine just short of it, the sail down, and the white's top under it (120 px over the sail's end: he sinks into it in
   *  the ending's last 0.7 s, EDGE_EXIT.sink) */
  edge: 2600, exit: 2540, drop: 700, mist: 1580,
} as const;

export const edgeToyRun = (): MossRun => {
  const T = EDGE_ROW;
  return { pts: [{ x: T.start, y: T.top }, T.foot, { x: T.end, y: T.floor }], ends: ['ground', 'ground'] };
};

export function edgeToyLayout(_setting: Setting): DirectLayout {
  const T = EDGE_ROW;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.top }, exit: { x: T.exit, floor: T.floor },
    beats: [
      { name: 'A the top', x0: 0, x1: T.start, floors: [{ x0: 0, x1: T.start, y: T.top, style: 'moss_stone' }] },
      { name: 'B the slide', x0: T.start, x1: T.end, moss: [edgeToyRun()] },
      {
        name: 'C the lip', x0: T.end, x1: T.width,
        floors: [{ x0: T.end, x1: T.edge, y: T.floor, style: 'moss_stone' }],
        edgeExit: { x: T.edge, floor: T.floor, dir: 1, drop: T.drop },
        mist: { x0: T.edge, x1: T.width, top: T.mist },
      },
    ],
  };
}
