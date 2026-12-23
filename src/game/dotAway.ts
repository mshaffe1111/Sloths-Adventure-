/**
 * dotAway — WHERE DOT IS NOT, asked in one place (ENG-STEPFOOT, the lead's job A, 12-23):
 *   - by the story (wayside.ts dotPresent): 6-6 to the end of World 7, and parts of World 10;
 *   - for a whole level that says so (direct/lay.ts DirectLayout.dotAway, ENG-W6LIGHTS);
 *   - for a stretch of a level where she is there but far off (DirectLayout.dotFar: 6-4, where she sits on a door 5,000 px away).
 * While she is away nobody hears her: none of her general lines (a fall, a hurt, a fern, help), and a find opens without her words. They are there when he
 * reads it again and she is back.
 * No stage id, world number, seed or x of its own.
 */
import { dotPresent } from './wayside.ts';

/** a stretch of a level, from here to here (world x), where she is out of earshot */
export interface DotFar { x0: number; x1: number }
type Marks = { dotAway?: true; dotFar?: readonly DotFar[] };
/** does the level itself say she is not by him, with him at x? */
export const dotOffBy = (st: Marks, x: number): boolean => !!st.dotAway || !!st.dotFar?.some((q) => x >= q.x0 && x <= q.x1);
/** is she away from him here: by the story, or by the level's own word? */
export const dotAwayAt = (at: { worldIndex: number; miniIndex: number }, st: Marks, x: number): boolean => !dotPresent(at.worldIndex, at.miniIndex) || dotOffBy(st, x);
/** and in the Library, between levels: by where he stands in the story, the level after the last one he cleared. Never the first one he has not cleared: a save
 *  from before a level was added to an earlier world has that one open still. Never one he plays again. The whole story cleared, she is back for good */
export function dotAwayInStory(levels: ReadonlyArray<{ worldIndex: number; miniIndex: number; completed: boolean }>): boolean {
  const at = levels[levels.reduce((last, l, i) => (l.completed ? i : last), -1) + 1];
  return !!at && !dotPresent(at.worldIndex, at.miniIndex);
}
/** what is wrong with a level's far stretches, and with a line of hers in one, in words */
export function dotFarFaults(L: Marks & { beats: ReadonlyArray<{ name: string; says?: ReadonlyArray<{ x: number; text: string; story?: string }> }> }): string[] {
  return [
    ...(L.dotAway && L.dotFar?.length ? ['dotFar on a level where Dot is away altogether (dotAway): one or the other'] : []),
    ...(L.dotFar ?? []).filter((q) => !(q.x1 > q.x0)).map((q) => `dotFar from x ${q.x0} to ${q.x1} is no stretch`),
    ...L.beats.flatMap((b) => (b.says ?? []).filter((s) => !L.dotAway && (!s.story || s.story === 'Dot') && dotOffBy(L, s.x)).map((s) => `line '${s.text}' in beat '${b.name}' at x ${s.x}: Dot is far off there (dotFar): name who says it (story)`)),
  ];
}
