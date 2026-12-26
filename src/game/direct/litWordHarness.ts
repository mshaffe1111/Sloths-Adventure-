/**
 * THE LIT WORDS, `7-45`, `?fixture=words` (ENG-W6HERD; litWord.ts): the nine of World 7 side by side on one gray road, each lit in one of the ways a level may ask for. DEV only; in
 * no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id.
 */
import type { LitWordRow } from '../litWord.ts';
import type { DirectLayout, Setting } from './lay.ts';

export const WORDS_TOY = '7-45';
/** one a level, 7-1 to 7-9 (SCOUT-W7, w7-scout.md) */
export const SENTENCE = ['MIND', 'THE', 'STEP.', 'THE', 'FLOOR', 'IS', 'NOT', 'VERY', 'GOOD.'] as const;
const F = 900, FIRST = 520, APART = 460;
export function litWordToyLayout(_s: Setting): DirectLayout {
  // (as he comes; as he comes, a breath later; two seconds after the one before)
  const words: LitWordRow[] = SENTENCE.map((word, i) => ({ word, x: FIRST + i * APART, y: F - 215, ...(i % 3 === 2 ? { on: `word:${SENTENCE[i - 1].toLowerCase()}`, after: 2 } : { near: 110, ...(i % 3 ? { after: 'breath' as const } : {}) }) }));
  const end = FIRST + 9 * APART;
  return { width: end + 500, height: 1300, spawn: { x: 200, floor: F }, exit: { x: end + 200, floor: F }, gray: true, beats: [{ name: 'nine words', x0: 0, x1: end + 500, floors: [{ x0: 0, x1: end + 500, y: F, style: 'moss_stone' }], words }] };
}
