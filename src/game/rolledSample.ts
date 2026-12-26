/**
 * rolledSample — a sample for a TEST that needs any stage still rolled by gen2 (its camera on lianas, a snake on one, a bot in a puzzle room): the first of
 * these that is. A stage laid by hand leaves the rolled list (gen2/game.ts GEN2_STAGES) and with it this answer, so no test is edited for it. NONE LEFT (12-26: with 8-5 the last
 * roll with lianas went): then the last of these that the roller still has a kit for is rolled again, in this test's own process alone, so what is asked of a roll is still asked as long as there is a
 * roller; no kit either is an error that says what to do, never a skip. Only tests read it.
 */
import { DIRECT_LEVELS } from './direct/registry.ts';
import { GEN2_KITS, GEN2_STAGES } from './gen2/game.ts';

export const rolledOf = (ids: readonly string[]): string[] => ids.filter((id) => GEN2_STAGES[id]);
export function rolledSample(...ids: readonly string[]): string {
  const id = rolledOf(ids)[0] ?? ids.filter((q) => GEN2_KITS[q]).at(-1);
  if (id && !GEN2_STAGES[id]) { delete (DIRECT_LEVELS as Record<string, unknown>)[id]; (GEN2_STAGES as Record<string, unknown>)[id] = GEN2_KITS[id]; }
  if (!id) throw new Error(`none of ${ids.join(', ')} is rolled any more: name a stage that is, with what this test needs of it`);
  return id;
}
/** The generator's own tests, each in its own process: with every level of World 8 laid by hand (12-26) they would go through an empty list and be green for nothing. So the old rolls its kits can still build are rolled
 *  again (8-2, 8-6, 8-8 and 8-9 went from the plan with their goals), and what is asked of a roll is asked of these, as long as there is a roller. Put this over the first line that reads the rolled list */
export const rollAgain = (...ids: readonly string[]): string[] => (ids.length ? ids : ['8-1', '8-3', '8-5']).map((id) => rolledSample(id));
