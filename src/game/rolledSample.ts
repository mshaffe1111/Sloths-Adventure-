/**
 * rolledSample — a sample for a TEST that needs any stage still rolled by gen2 (its camera on lianas, a snake on one, a bot in a puzzle room): the first of
 * these that is. A stage laid by hand leaves the rolled list (gen2/game.ts GEN2_STAGES) and with it this answer, so no test is edited for it; none left is
 * an error that says what to do, never a skip. Only tests read it.
 */
import { GEN2_STAGES } from './gen2/game.ts';

export const rolledOf = (ids: readonly string[]): string[] => ids.filter((id) => GEN2_STAGES[id]);
export function rolledSample(...ids: readonly string[]): string {
  const id = rolledOf(ids)[0];
  if (!id) throw new Error(`none of ${ids.join(', ')} is rolled any more: name a stage that is, with what this test needs of it`);
  return id;
}
