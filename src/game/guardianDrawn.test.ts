/**
 * EVERY GUARDIAN IN THE GAME IS PLAYED BY THE DRAW CHECK (REL-52, the lead's order, 12-30). On the joined tree of that night 3-10 and 9-10 were in the game and on no list, so nothing would have counted what they draw; one
 * reader happened to see it. tools/perf/drawcheck.mjs plays what tools/perf/limits.json names under `scenarios`, and nothing else.
 * A guardian is found by his piece (pieces/guardianPiece.ts); nobody writes him on a list here. A boss without that piece cannot be played there (run.mjs calls it an error), so he stands in UNPLAYED by name: a debt, and
 * the list only shrinks. Who gets the piece leaves it and goes into limits.json.
 */
import './headlessDom.ts';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { GUARDIANS } from './guardian.ts';
import type { GuardianPiece } from './pieces/guardianPiece.ts';
import { RealPlay } from './realPlay.ts';
import { THORNBARK_LEVEL } from './secret.ts';
import { generateAllLevels } from './worldsData.ts';

/** bosses the draw check cannot play yet: their fights are not on the guardians' base, and it has no hand for them. NEVER ADD ONE */
const UNPLAYED = ['6-10', '7-10', '8-10', '10-10'];

interface Boss { id: string; /** the cast of his piece; undefined: he has none */ cast?: string }
/** (S-1, the secret one, is in no world's list) */
const BOSSES: Boss[] = [...generateAllLevels(), THORNBARK_LEVEL].flatMap((l) => {
  const sim = l === THORNBARK_LEVEL ? new RealPlay(l.id, 1, THORNBARK_LEVEL) : DIRECT_LEVELS[l.id] ? new RealPlay(l.id, 1) : undefined;
  const his = (sim?.e as unknown as { pieces?: Array<{ kind: string }> } | undefined)?.pieces?.find((k) => k.kind === 'guardian') as unknown as GuardianPiece | undefined;
  return his ? [{ id: l.id, cast: his.g.row.cast }] : l.objectiveType === 'boss_lair' ? [{ id: l.id }] : [];
});
/** every way the draw check would miss one of them, by name */
const missed = (bosses: readonly Boss[], scenarios: readonly string[], unplayed: readonly string[]): string[] => [
  ...bosses.filter((b) => b.cast !== undefined && !scenarios.includes(b.id)).map((b) => `${b.id}: a guardian in the game, and the draw check never sees him. Put "${b.id}" into "scenarios" of tools/perf/limits.json`),
  ...bosses.filter((b) => b.cast !== undefined && !GUARDIANS[b.cast]?.knows).map((b) => `${b.id}: his cast does not say what one does who knows him (GuardianCast.knows), so the draw check has no hand for him`),
  ...bosses.filter((b) => b.cast === undefined && !unplayed.includes(b.id)).map((b) => `${b.id}: a boss without the guardians' piece: the draw check cannot play him. Give him the piece; the list UNPLAYED does not grow`),
  ...unplayed.filter((id) => bosses.find((b) => b.id === id)?.cast !== undefined || !bosses.some((b) => b.id === id)).map((id) => `${id}: he has the piece now, or is gone: take him off UNPLAYED`),
];
const scenarios = (JSON.parse(fs.readFileSync('tools/perf/limits.json', 'utf8')) as { scenarios: string[] }).scenarios;

test('every guardian in the game is in the list of the draw check, and no boss is out of its sight but the four named here', () => {
  assert.equal(BOSSES.length, 11, `the tenth of ten worlds, and S-1: ${BOSSES.map((b) => b.id).join(' ')}`);
  assert.deepEqual(missed(BOSSES, scenarios, UNPLAYED), []);
});
test('PLANTS: one taken off the list, one whose cast knows nothing, a new boss without the piece, and a name that is no debt any more are each found', () => {
  const his = BOSSES.find((b) => b.cast !== undefined)!, all = BOSSES.filter((b) => b.cast !== undefined).map((b) => b.id), C = GUARDIANS[his.cast!] as { knows?: unknown }, knows = C.knows;
  assert.deepEqual(missed([his], all, []), []); assert.match(missed([his], all.filter((q) => q !== his.id), [])[0], /never sees him/); assert.match(missed([{ id: '11-10' }], all, [])[0], /does not grow/);
  assert.match(missed([his], all, [his.id])[0], /take him off/); assert.match(missed([], all, ['6-10'])[0], /take him off/);
  try { delete C.knows; assert.match(missed([his], all, [])[0], /no hand for him/); } finally { C.knows = knows; }
});
