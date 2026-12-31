/** What both parts of World 3's stillness tests read (w3TowerDark.test.ts, w3TowerDarkPlanted.test.ts). Moved here whole, not a word changed (REL-52, 12-30). */
import { parseCode } from '../nodeCode.ts';
import type { SectionTemplate } from '../types.ts';
import { CODE, SEEDS, BOTH, roll } from './w3TowerHarness.ts';

/** the code's first teach token (`Tg1`, after the arrival: node n2; the REPORT's "n1" is the first beat), as LAID (the realised code,
 *  gen2.codeString: what was built, level.md rule 27), and the brick that laid it, or the throw */
const TEACH_AT = parseCode(CODE).findIndex((t, i) => i > 0 && /^T/.test(CODE.split(/\s+/)[i]));
function n1Of(seed: number, d: (typeof BOTH)[number], tower: readonly SectionTemplate[], tag: string, teaches: string[]): string {
  try {
    const b = roll(seed, d, tower, tag, teaches);
    return `${(b.gen2.codeString ?? '').split(/\s+/)[TEACH_AT] ?? '?'} ${b.gen2.sections.find((s) => s.node === `n${TEACH_AT + 1}`)?.template ?? 'none'}`;
  } catch (e) { return `throw ${(e as Error).message.slice(0, 120)}`; }
}
/** the check: n1 is laid a TEACH (its token T) by the stillness brick, on every seed x both; else each miss is named */
export const stillTeachMisses = (tower: readonly SectionTemplate[], tag: string, teaches: string[]) =>
  SEEDS.flatMap((s) => BOTH.map((d) => `${d} ${s}: ${n1Of(s, d, tower, tag, teaches)}`)).filter((l) => !/: T\S* w3-still-dark$/.test(l));
