/**
 * EVERY GUARDIAN IN THE GAME IS PLAYED BY THE DRAW CHECK (REL-52, the lead's order, 12-30). On the joined tree of that night 3-10 and 9-10 were in the game and on no list, so nothing would have counted what they draw; one
 * reader happened to see it. tools/perf/drawcheck.mjs plays what tools/perf/limits.json names under `scenarios`, and nothing else.
 * A guardian is found by his piece (pieces/guardianPiece.ts); nobody writes him on a list here. A boss without that piece is played by tools/perf/bossHands.ts (12-31), and belongs in limits.json like the rest; one that
 * is not there yet stands in OWED by name: a debt, and the list only shrinks.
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

/** bosses who are not in the draw check's list yet. Both old fights can be played there now, and both are over one limit in their third phase, `shrunkOver2_5x` (32): 10-10 with 53 upright and 38 sideways (the flying grit,
 *  w4Grit.ts drawGritBit), 6-10 with 42 and 43 (the lair's small glows, lairKit.ts stamp); ENG-W6LEAF, 12-31. Mended, each goes into limits.json and off this list. NEVER ADD ONE */
const OWED = ['6-10', '10-10'];

interface Boss { id: string; /** the cast of his piece; undefined: he has none */ cast?: string }
/** (S-1, the secret one, is in no world's list) */
const BOSSES: Boss[] = [...generateAllLevels(), THORNBARK_LEVEL].flatMap((l) => {
  const sim = l === THORNBARK_LEVEL ? new RealPlay(l.id, 1, THORNBARK_LEVEL) : DIRECT_LEVELS[l.id] ? new RealPlay(l.id, 1) : undefined;
  const his = (sim?.e as unknown as { pieces?: Array<{ kind: string }> } | undefined)?.pieces?.find((k) => k.kind === 'guardian') as unknown as GuardianPiece | undefined;
  return his ? [{ id: l.id, cast: his.g.row.cast }] : l.objectiveType === 'boss_lair' ? [{ id: l.id }] : [];
});
/** every way the draw check would miss one of them, by name */
const missed = (bosses: readonly Boss[], scenarios: readonly string[], owed: readonly string[]): string[] => [
  ...bosses.filter((b) => b.cast !== undefined && !scenarios.includes(b.id)).map((b) => `${b.id}: a guardian in the game, and the draw check never sees him. Put "${b.id}" into "scenarios" of tools/perf/limits.json`),
  ...bosses.filter((b) => b.cast !== undefined && !GUARDIANS[b.cast]?.knows).map((b) => `${b.id}: his cast does not say what one does who knows him (GuardianCast.knows), so the draw check has no hand for him`),
  ...bosses.filter((b) => b.cast === undefined && !scenarios.includes(b.id) && !owed.includes(b.id)).map((b) => `${b.id}: a boss without the guardians' piece, and the draw check never sees him. Put "${b.id}" into "scenarios" of tools/perf/limits.json (tools/perf/bossHands.ts plays him); the list OWED does not grow`),
  ...owed.filter((id) => scenarios.includes(id) || bosses.find((b) => b.id === id)?.cast !== undefined || !bosses.some((b) => b.id === id)).map((id) => `${id}: he is on the draw check's list, has the piece now, or is gone: take him off OWED`),
];
const scenarios = (JSON.parse(fs.readFileSync('tools/perf/limits.json', 'utf8')) as { scenarios: string[] }).scenarios;

test('every guardian in the game is in the list of the draw check, and no boss is out of its sight but the two named here', () => {
  assert.equal(BOSSES.length, 11, `the tenth of ten worlds, and S-1: ${BOSSES.map((b) => b.id).join(' ')}`);
  assert.deepEqual(missed(BOSSES, scenarios, OWED), []);
});
test('PLANTS: one taken off the list, one whose cast knows nothing, a new boss without the piece, and a name that is no debt any more are each found', () => {
  const his = BOSSES.find((b) => b.cast !== undefined)!, all = BOSSES.filter((b) => b.cast !== undefined).map((b) => b.id), C = GUARDIANS[his.cast!] as { knows?: unknown }, knows = C.knows;
  assert.deepEqual(missed([his], all, []), []); assert.match(missed([his], all.filter((q) => q !== his.id), [])[0], /never sees him/); assert.match(missed([{ id: '11-10' }], all, [])[0], /does not grow/);
  assert.match(missed([his], all, [his.id])[0], /take him off/); assert.match(missed([], all, ['6-10'])[0], /take him off/); assert.match(missed([{ id: '7-10' }], ['7-10'], ['7-10'])[0], /take him off/); assert.deepEqual(missed([{ id: '7-10' }], ['7-10'], []), []);
  try { delete C.knows; assert.match(missed([his], all, [])[0], /no hand for him/); } finally { C.knows = knows; }
});
