/**
 * A test process's LISTED stage built ROLL BY NUMBER (KIT-W3a-al, 12-02). Play builds a listed stage from its proven list, and while the
 * list is not in memory from its stand-in (gen2/seedList.ts playSeedFor: `standIn(stageId)?.seed ?? n`). A unit test loads no list, so on a
 * listed stage with a stand-in EVERY layout number the game's own build is given (generateStage under setLayoutVariant, RealPlay(id, n))
 * built the stand-in: a test that pins "roll 30" or walks "rolls 1-40" checked one roll. A drafted stage (tools/engine/draft.ts) has no
 * stand-in, so the game's build rolled the number itself.
 *
 * And once the stage HAS a list, under Node the game's build reads it on the spot (seedList.ts list -> loadNow), so layout n builds the
 * list's n-th seed: a test pinned to roll 30 builds another roll.
 *
 * rollByNumber(id) puts THIS process back in the draft's state: no list (its source dropped, seedList.ts plantSeedListSource(id, null):
 * nothing read on the spot, nothing fetched) and no stand-in, so the game's own build rolls the layout number again: the same search Play
 * runs for a seed off its list (seedList.ts buildPlayStage -> provenGen2Stage), finished as Play finishes it. It changes nothing in the game
 * and nothing in another process; it refuses, by name, a process whose list is already in memory (a test that loaded it reads the list's
 * seeds, never this), and byNumberCheck refuses one where a list arrived after. The rolls Play plays (the list's) are held elsewhere:
 * `seedlist <id> --check` (every judge and the finish probe, both settings) and the stand-in's test. Nothing in the game imports this file.
 */
import { hasSeedList, plantSeedListSource, seedListState } from '../../src/game/gen2/seedList.ts';
import { STAGE_TABLE, type StageRow } from '../../src/game/gen2/worlds/stageTable.ts';

/** the stages this process builds by number, with the stand-in each row had */
const lifted = new Map<string, StageRow['standIn']>();

export function rollByNumber(id: string): void {
  if (lifted.has(id)) return;
  const row = STAGE_TABLE[id];
  if (!row) throw new Error(`byNumber: ${id} has no STAGE_TABLE row (a draft rolls by number already: tools/engine/draft.ts)`);
  if (seedListState(id) === 'ready') throw new Error(`byNumber: ${id}'s seed list is in memory: the game's build reads its seeds, never a number`);
  plantSeedListSource(id, null);
  const { standIn, ...rest } = row;
  lifted.set(id, standIn);
  (STAGE_TABLE as Record<string, StageRow>)[id] = rest;
}

/** a test's guard: `id` is still built by number in this process (no list arrived since rollByNumber) */
export function byNumberCheck(id: string): void {
  if (!lifted.has(id)) throw new Error(`byNumber: ${id} was never set to roll by number in this process`);
  if (seedListState(id) === 'ready' || hasSeedList(id)) throw new Error(`byNumber: ${id}'s seed list is back in this process: its builds read the list, not the number`);
}
