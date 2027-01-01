/**
 * NO PICTURE COMES IN BEFORE HIS EYES (REL-52, 12-28; all levels since 12-30, ENG-STEPFOOT). tools/inspect/waitedFor.ts opens a level as the game opens it, closes the list where the title card goes, then stands him on every floor of it and
 * plays it, drawing all the while. Two things are asked of EVERY level, on both settings:
 *   the first view    what is asked for while he only stands there, and what was asked for under the card and is not in: the card has to wait for it
 *   the whole level   what is asked for further along stands on the level's list (stageFiles.json), so it is fetched in his first seconds there. A new piece with a picture of its own that no list knows is red here;
 *                     the cure is `npx tsx tools/perf/wholeLevel.ts <level> --write`, or the recording of all lists (tools/perf/recordfiles.mjs), never a name written in by hand
 * One world to a file (waitedForW1.test.ts to waitedForW10.test.ts call askWorld), so that they run side by side. Here: that they leave no level out, and that they can say no.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { every, readLists, worldOf } from '../../tools/perf/anyLayout.ts';
import { AFTER, FIRST, onlyFirst, sceneLast, unbeaten, unlisted, walkLevel, wants } from '../../tools/perf/wholeLevel.ts';

test('every level of the game is asked, each in its world\'s file', () => {
  const files = readdirSync(new URL('./', import.meta.url)).filter((f) => /^waitedForW\d+\.test\.ts$/.test(f)), worlds = files.map((f) => +/W(\d+)/.exec(f)![1]);
  for (const f of files) assert.match(readFileSync(new URL(`./${f}`, import.meta.url), 'utf8'), new RegExp(`askWorld\\(${/W(\d+)/.exec(f)![1]}\\)`), f);
  assert.deepEqual([...new Set(every().map(worldOf))].filter((w) => !worlds.includes(w)), []); assert.ok(every().length >= 100);
});
test('and it can say no: a sheet the card is not told of is named, with the place where he meets it; one that no list has is named; one of the first view is told from one further along', async () => {
  const q = await walkLevel('9-4', 'normal', 1, { UNASK: 'w9/w9-ember.webp' }); // (its coals: none of them is on the screen it opens on)
  assert.deepEqual(q.late.map((l) => l.file), ['w9/w9-ember.webp']); assert.ok(q.late[0].at && q.late[0].at !== FIRST);
  const L = structuredClone(readLists()), at = L.files.indexOf('w9/w9-ember.webp'); assert.deepEqual(unlisted(L, q), []);
  L.levels['9-4'] = L.levels['9-4'].map((g) => g.filter((i) => i !== at)); assert.deepEqual(unlisted(L, q), ['w9/w9-ember.webp']);
  const sky = await walkLevel('9-4', 'normal', 1, { UNASK: 'w9/ground-ash.webp,ground/w9.webp,hud/hud-atlas.webp' }); assert.ok(sky.late.some((l) => l.at === FIRST), JSON.stringify(sky.late));
});
test('and of the first view on a poor line: what is not there with only what is fetched first is named, though the sheet that is lacking is never on the screen itself; with the list as it is nothing is; and what is drawn beside the screen is not in the view', async () => {
  const q = await walkLevel('7-8', 'normal'), full = q.seen.filter(([, px]) => !px).map(([f]) => f), hidden = 'w7/ways.webp'; assert.ok(full.includes('w7/ways-room.webp') && !full.includes(hidden), full.join());
  assert.deepEqual(await wants('7-8', 'normal', full), []); assert.ok((await wants('7-8', 'normal', full, await onlyFirst('7-8', 'normal', [], { UNFIRST: hidden }))).includes('w7/ways-room.webp'));
  const frog = (await walkLevel('3-3', 'easy')).seen.find(([f]) => f === 'enemies/frog-atlas.webp'); assert.ok(frog && frog[1] > 0, `3-3's first frog on Easy stands beside the screen, not on it: ${JSON.stringify(frog)}`);
});
test('a guardian is fought to his end, and a picture only his end shows is named if no list has it; where the hand did not win nothing is taken as asked; and no other level claims a fight', async () => {
  const q = await walkLevel('9-10', 'normal'), cup = 'story/drake/drake-cup.webp', L = structuredClone(readLists()), at = L.files.indexOf(cup); assert.ok(q.fight?.won, q.fight?.at); assert.equal(q.late.find((l) => l.file === cup)?.at, 'his hand');
  assert.deepEqual(unlisted(L, q), []); L.levels['9-10'] = L.levels['9-10'].map((g) => g.filter((i) => i !== at)); assert.deepEqual(unlisted(L, q), [cup]);
  assert.equal(unbeaten(q), ''); assert.equal(unbeaten({ fight: { won: false, at: 'round 2' }, scenes: [] }), 'round 2'); assert.match(unbeaten({ fight: { won: true, at: '' }, scenes: [] }), /talk/);
  // (and the talk after it: who comes in only there, 1-1)
  const sits = 'story/drake/drake-sit.webp', M = structuredClone(readLists()), nr = M.files.indexOf(sits); assert.equal(q.late.find((l) => l.file === sits)?.at, AFTER);
  assert.deepEqual(sceneLast(readLists(), q), []); // (and it says no: a page of the story among what the level opens with, and something of the level's own behind the scene)
  const O = structuredClone(readLists()), page = O.files.indexOf('story/hd/pokey-0.webp'); O.levels['9-10'][0].push(page); O.levels['9-10'][3].push(page); assert.ok(sceneLast(O, q).includes('story/hd/pokey-0.webp')); assert.ok(!sceneLast(O, { ...q, seen: [...q.seen, ['story/hd/pokey-0.webp', 6129]] }).includes('story/hd/pokey-0.webp'), 'one the level itself was seen to draw is its own: the town crier by the road in 2-6');
  const B = structuredClone(readLists()); B.levels['9-10'][2].push(B.files.indexOf('w9/w9-canopy.webp')); assert.deepEqual(sceneLast(B, q), ['w9/w9-canopy.webp']); M.levels['9-10'] = M.levels['9-10'].map((g) => g.filter((i) => i !== nr)); assert.deepEqual(unlisted(M, q), [sits]); assert.equal((await walkLevel('1-2', 'normal')).fight, null);
});
test('no scene that comes straight after a level is left out: every world\'s halfway scene, the gate, the first note, every guardian\'s talk and the flashback behind it; and the page goes by the same questions', async () => {
  await import('./headlessDom.ts'); const { scenesAfter } = await import('./afterLevel.ts'), { levelConfig } = await import('./realPlay.ts'), { THORNBARK_LEVEL } = await import('./secret.ts'), { WORLD_GATE, WORLD_MID } = await import('./story.ts'), { AFTER_BOSS } = await import('./storyChapters.ts');
  const by: Record<string, string[]> = {}; for (const id of every()) for (const s of scenesAfter(id === THORNBARK_LEVEL.id ? THORNBARK_LEVEL : levelConfig(id), 'x')) { (by[s.kind] ??= []).push(id); assert.ok(s.panels.length > 0, id); }
  assert.deepEqual(by.halfway.map((id) => id.split('-')[0]).sort(), Object.keys(WORLD_MID).sort()); assert.ok(by.halfway.includes('4-D') && !by.halfway.includes('4-5')); assert.deepEqual(by.gate, Object.keys(WORLD_GATE).map((w) => `${w}-9`)); assert.deepEqual(by.note, ['1-1']); assert.equal(by.talk.length, 11); assert.equal(by.flashback.length, Object.keys(AFTER_BOSS).length);
  const app = readFileSync(new URL('../App.tsx', import.meta.url), 'utf8'); for (const q of ['noteAfter(lvl) && WORLD_STORIES[1]', 'midSceneAfter(lvl, {', 'gateAfter(lvl) && WORLD_GATE[lvl.worldIndex]', 'talkAfter(activeLevel', 'nextAfterBoss(activeLevel.worldIndex, memoriesSeen)']) assert.ok(app.includes(q), q);
});
