/**
 * MEECA'S LEAF on one toy row (ENG-43A P6; 4-3 Not in a Hurry: "Meeca's note, on a broad leaf that opens only if he stands before it; Dot
 * reads it, word for word. The note IS the rule"; patience.ts 'bud' with look 'leaf': a bud that only opens, its `say` the note):
 * `window.__play('4-33')`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On
 * World 4's own config (4-1's look).
 *
 *   A 'the leaf'   a broad leaf, rolled shut, stands on the floor; standing still before it, it unrolls, and Dot reads the note on it
 *   B 'the way'    on to the shrine (the leaf holds nothing shut: walking past it, it stays rolled)
 *
 * Read by noteRow.test.ts (the real engine, both settings).
 */
import type { DirectLayout, Setting } from './lay.ts';

export const NOTE_TOY = '4-33';
export const NOTE_ROW = {
  width: 2000, height: 1300, spawn: 160, exit: 1750, floor: 900,
  leaf0: 700, leaf1: 820,
  /** the toy's note (the level's words are the lead's) */
  note: 'Little one: the ferns are not in a hurry. Stand still, and they will meet you. - M.',
} as const;

export function noteToyLayout(setting: Setting): DirectLayout {
  const T = NOTE_ROW;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.floor },
    beats: [
      {
        name: 'A the leaf', x0: 0, x1: 1100,
        floors: [{ x0: 0, x1: T.width, y: T.floor, style: 'moss_stone' }],
        patience: [{ id: 'note', kind: 'bud', look: 'leaf', x0: T.leaf0, x1: T.leaf1, floor: T.floor, fill: setting === 'easy' ? 1.5 : 2.5, say: T.note }],
      },
      { name: 'B the way', x0: 1100, x1: T.width },
    ],
  };
}
