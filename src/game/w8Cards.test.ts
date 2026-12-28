/**
 * NO CARD OF WORLD 8 NAMES A THING ITS LEVEL LACKS (ENG-W6MUD, 12-26; the levels came in one by one, each on a card written for the level it had been before: 8-9's said "Fight through the Monarch's wood", and there is nobody to
 * fight in it now). Every word a child reads of a level before he plays it (its line, its goal, its word on the map) is either PLAIN, or it names a thing, and then the level as it is laid has that thing. A word that is on neither
 * list is red: say here which it is, and how the level shows it.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { goalInfo } from '../components/hud/goalInfo.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { generateStage, type GeneratedStage } from './stageGenerator.ts';
import { STAGE_PLAN } from './stagePlan.ts';
import { generateAllLevels } from './worldsData.ts';

type Has = (s: GeneratedStage) => boolean;
const sleepers: Has = (s) => !!(s.swoop || s.sleepwalk || s.nightTree || s.woodVoice);
const THINGS: Readonly<Record<string, Has>> = {
  sun: (s) => !!s.sun, light: (s) => !!s.sun, flower: (s) => !!s.dream?.blooms.length, dreaming: (s) => !!s.dream, door: (s) => s.exitTotemX > 0 && !s.endsSelf,
  monkeys: (s) => !!s.troop, throw: (s) => !!s.troop, catch: (s) => !!s.troop, lights: (s) => !!s.homeFlowers?.length, jar: (s) => !!s.homeFlowers?.length, glide: (s) => !!s.swoop,
  wake: (s) => sleepers(s) || !!s.dream, sleepwalkers: (s) => !!s.sleepwalk, bed: (s) => !!(s.homeFlowers || s.sleepwalk || s.nightTree), bedtime: (s) => !!(s.homeFlowers || s.sleepwalk), tree: (s) => !!s.nightTree, lullaby: (s) => !!s.nightTree,
  moth: (s) => !!s.moths?.length, ride: (s) => !!s.moths?.some((m) => m.along || m.lift), branch: (s) => !!s.moths?.some((m) => m.quiet), // (8-5: she carries him; the bough of the great trunk she brings him to; ENG-W5F)
  dot: (s) => !!s.woodVoice, wood: (s) => !!s.woodVoice, 'monarch\'s': (s) => !!(s.woodVoice || s.monarch), her: (s) => !!s.monarch, read: (s) => !!s.monarch,
};
const PLAIN = new Set(('a the is of in on to up by it and for that them their you me who then all '
  + 'don\'t it\'s going down stay what left hold let go past take home get little put whole across through anybody last small long quiet walk night grab she won\'t like cross').split(' '));
/** the words of it this level cannot show, and those nobody has said anything of */
export const wrongWords = (text: string, s: GeneratedStage): string[] => (text.toLowerCase().replace(/\u00a0/g, ' ').match(/[a-z']+/g) ?? []).filter((w) => (THINGS[w] ? !THINGS[w](s) : !PLAIN.has(w)));

const says = (i: number) => { const l = generateAllLevels().find((q) => q.id === `8-${i}`)!; return { l, text: [l.description, goalInfo(l).line.replace('This stage:', ''), STAGE_PLAN[8][i - 1]?.map?.word ?? ''] }; };
test('every card of World 8 names only what its level has', () => {
  for (let i = 1; i <= 10; i++) { const { l, text } = says(i); if (!DIRECT_LEVELS[l.id]) continue; const s = generateStage(l); for (const t of text) assert.deepEqual(wrongWords(t, s), [], `${l.id}: "${t}"`); }
});
test('planted: a card on the level beside it is seen; so is a word nobody knows', () => {
  const at = (i: number) => generateStage(says(i).l);
  assert.deepEqual(wrongWords(says(3).text[0], at(4)), ['monkeys', 'throw']); assert.deepEqual(wrongWords(says(1).text[1], at(2)), ['sun']); assert.deepEqual(wrongWords('Fight through the Monarch\'s wood and reach the shrine.', at(9)), ['fight', 'reach', 'shrine']);
  for (let i = 1; i < 10; i++) for (let k = 1; k < 10; k++) if (i !== k && DIRECT_LEVELS[`8-${i}`] && DIRECT_LEVELS[`8-${k}`]) assert.ok(says(i).text.some((t) => wrongWords(t, at(k)).length) || [i, k].every((q) => [6, 7, 8, 9].includes(q)), `8-${i}'s card on 8-${k}`);
});
