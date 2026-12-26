/**
 * THE GLIDE-IN on one toy row (ENG-W5B; 5-1 opens with him arriving on World 4's wind; lay.ts DirectLayout.arrive, ARRIVE, arriveFaults;
 * engine.ts startArrive): `window.__play('5-84')` or `?fixture=glide`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts
 * exempts *Harness.ts): it names its id. On World 5's own config (5-1's look).
 *
 *   A 'the landing'  he glides in from the left, high, on his leaf in the gust lane's look, and lands on a long floor of bare bark with
 *                    nothing near; a line from Dot waits there for his landing (no line starts while he glides)
 *   B 'on'           bark, a flag, a hop up and on to the exit
 *
 * Read by arriveRow.test.ts (the landing from every start, both settings, both shapes; the bots' start; the camera; the line held).
 */
import type { DirectLayout, Setting } from './lay.ts';
import { ARRIVE, arriveLand } from './lay.ts';

export const ARRIVE_TOY = '5-84';
export const ARRIVE_ROW = {
  width: 3200, height: 1300, exit: 2950,
  low: 900, high: 840,
  /** the first floor's end: the landing and ARRIVE.clear past it, then some */
  bark: arriveLand() + ARRIVE.clear + 200,
  /** Dot's line held for his landing (a story line, at the left edge: it would start the moment the stage did) */
  line: 'The orchids. We made it, Pokey.',
} as const;

export function arriveToyLayout(_setting: Setting): DirectLayout {
  const T = ARRIVE_ROW;
  return {
    width: T.width, height: T.height, spawn: { x: arriveLand(), floor: T.low }, exit: { x: T.exit, floor: T.high },
    arrive: 'glide',
    beats: [
      {
        name: 'A the landing', x0: 0, x1: T.bark,
        floors: [{ x0: 0, x1: T.bark, y: T.low, style: 'moss_stone' }],
        says: [{ x: 0, text: T.line, story: 'Dot' }],
      },
      {
        name: 'B on', x0: T.bark, x1: T.width,
        floors: [{ x0: T.bark, x1: T.width, y: T.high, style: 'moss_stone' }],
        flags: [{ x: T.bark + 150, floor: T.high }],
      },
    ],
  };
}
