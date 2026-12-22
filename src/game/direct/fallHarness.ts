/**
 * WHAT A FALL COSTS on one toy row (ENG-W5T; fallPrice.ts): `window.__play('5-97')` or `?fixture=falls5`, DEV only; in no world's list. A
 * toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World 5's own config (5-1's look), so its drops cost World 5's
 * price without a word: one heart, back on the ledge he left.
 *
 *   A 'a drop'            one jump over a real drop
 *   B 'a crumbling run'   three crumbling shelves over a real drop, a pot standing near the ledge he leaves
 *   C 'the silk rail'     a flag; a trolley on its silk rail over a real drop
 *   D 'a rest'            a golden post, then a drop whose price is 'rest': back at the post
 *   E 'home'              the exit
 *
 * Read by fallPrice.test.ts (the real engine, both settings; every bot).
 */
import type { DirectLayout, Setting } from './lay.ts';

export const FALL_TOY = '5-97';
export const FALL_ROW = {
  width: 5600, height: 1400, spawn: 160, exit: 5300, y: 900,
  gaps: { one: [900, 1060], crumble: [1700, 2300], rail: [3040, 3400], rest: [4500, 4660] },
  // (the last one longer: a running jump off the second comes down 220 px on, past a 120 px shelf and short of the far ground every time)
  shelves: [[1760, 1880], [1940, 2060], [2120, 2280]] as const,
  pot: 1500, flag: 2420, trolley: [2700, 3700], post: 4150,
} as const;

export function fallToyLayout(_setting: Setting): DirectLayout {
  const T = FALL_ROW, y = T.y, G = T.gaps;
  const floor = (x0: number, x1: number) => ({ x0, x1, y, style: 'moss_stone' as const });
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: y }, exit: { x: T.exit, floor: y },
    beats: [
      // (the toy teaches the double itself: its bots know only what this world's earlier levels said (firsttimer.ts taughtBefore), and one of
      //  those stopped saying it when it was made by hand: the Easy kid then took a wide drop with one jump)
      { name: 'A a drop', x0: 0, x1: G.one[1], floors: [floor(0, G.one[0])], says: [{ x: 300, text: 'Flick up again in the air to jump twice', teach: true }] },
      {
        name: 'B a crumbling run', x0: G.one[1], x1: G.crumble[1],
        floors: [floor(G.one[1], G.crumble[0]), ...T.shelves.map(([x0, x1]) => ({ x0, x1, y, thin: 24, crumble: true as const }))],
        props: [{ kind: 'pot', x: T.pot, floor: y }],
      },
      {
        name: 'C the silk rail', x0: G.crumble[1], x1: 3950, floors: [floor(G.crumble[1], G.rail[0]), floor(G.rail[1], 3950)],
        flags: [{ x: T.flag, floor: y }], trolleys: [{ x0: T.trolley[0], x1: T.trolley[1], floor: y, rail: true, id: 'rail' }],
      },
      { name: 'D a rest', x0: 3950, x1: G.rest[1], fall: 'rest', floors: [floor(3950, G.rest[0])], posts: [{ x: T.post, floor: y }] },
      { name: 'E home', x0: G.rest[1], x1: T.width, floors: [floor(G.rest[1], T.width)], flags: [{ x: 4800, floor: y }] },
    ],
  };
}
