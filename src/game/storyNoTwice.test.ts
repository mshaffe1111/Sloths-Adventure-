/**
 * No story line plays twice (ENG-41A P2; World 4's mix, ruling 3): a line a stage panel plays (storyStage.ts) is taken OUT of its
 * chapter. Every scene the game can play (sceneList.ts: every opener, halfway scene, gate, guardian scene and memory) is held against
 * every stage panel's lines.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { sceneList, scenePanels } from './sceneList.ts';
import { STAGE_PANELS, stagePanelLines } from './storyStage.ts';
import { WORLD_STORIES } from './storyWorlds.ts';

/** a line's words, so a curly quote or a doubled space never hides a repeat */
const norm = (s: string): string => s.replace(/[‘’]/g, '\'').replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim().toLowerCase();

/** a short reply ("I know.", two words or fewer) is said at other moments of the story too (the ending's "I know." is its own moment):
 *  it is held only against the chapters stage lines come out of, every world's arrival and halfway scene. Every longer line is held
 *  against every scene */
const SHORT_WORDS = 2;
const words = (t: string): number => t.trim().split(/\s+/).length;

test('no line a stage panel plays is also said in any scene the game plays', () => {
  const panel = new Map(stagePanelLines().map((l) => [norm(l.text), l.text]));
  const twice: string[] = [];
  for (const e of sceneList()) {
    const panels = scenePanels(e, { finds: [], thornHeart: true, bossName: () => 'Guardian' });
    const home = e.kind === 'opener' || e.kind === 'mid';
    for (const p of panels) {
      for (const t of [p.text, p.withFalls].filter((x): x is string => !!x)) if (panel.has(norm(t)) && (home || words(t) > SHORT_WORDS)) twice.push(`${e.id}: "${t}"`);
    }
  }
  assert.deepEqual(twice, [], 'a line moved into a stage panel comes out of its chapter');
});

test('a stage panel has 1 to 3 lines, each said by Pokey, Dot or the narrator, and no line is in two panels', () => {
  const seen = new Set<string>();
  for (const [id, lines] of Object.entries(STAGE_PANELS)) {
    assert.ok(lines.length >= 1 && lines.length <= 3, `${id}: ${lines.length} lines`);
    for (const l of lines) {
      assert.ok(['Pokey', 'Dot', 'Narrator'].includes(l.speaker), `${id}: said by ${l.speaker}`);
      assert.ok(l.text.trim(), `${id}: an empty line`);
      assert.ok(!seen.has(norm(l.text)), `${id}: "${l.text}" is in another panel`);
      seen.add(norm(l.text));
    }
  }
});

test('the panels are the act card lines, in its order, with the pictures it gave them', () => {
  // (the act card's panels, 4-1's; the falls' panels, 4-2's, are held by their own test below; 4-3's one panel, bloom.hurry, is its
  //  own stage's, DIRECT-43)
  const cost = Object.keys(STAGE_PANELS).filter((k) => k.startsWith('cost.'));
  assert.deepEqual(cost, ['cost.hang', 'cost.ledge', 'cost.top', 'cost.sorry', 'cost.horn']);
  // (4-4's 'hands.rest' is held by directLevel44.test.ts, word for word; 4-5's 'together.rest' by directLevel45.test.ts and 4-6's
  //  'dive.rest' by directLevel46.test.ts, word for word; 4-7's 'slide.rest' by directLevel47.test.ts, word for word; 4-8's 'cliff.rest' by
  //  directLevel48.test.ts and 4-9's 'spire.look' by directLevel49.test.ts, word for word)
  assert.deepEqual(Object.keys(STAGE_PANELS).filter((k) => !k.startsWith('cost.')), ['falls.feather', 'falls.sovereign', 'bloom.hurry', 'hands.rest', 'together.rest', 'dive.rest', 'slide.rest', 'cliff.rest', 'spire.look']);
  const all = cost.flatMap((k) => STAGE_PANELS[k]);
  assert.equal(all.length, 10);
  assert.equal(all[0].text, 'I\'m looking down.');
  assert.equal(all[0].scene.plate, 'gorge', 'the hang is drawn on the gorge plate, as the chapter drew it');
  assert.equal(all[9].text, 'It was a horn, Pokey. A horn has somebody on the other end. I always listen for which one it is.');
  assert.ok(all[4].scene.actors.some((a) => a.kind === 'dot'), 'the top: Dot in the picture');
});

test('the act card keeps the fall and her grip: the chapter opens World 4, its climb is played', () => {
  const act = WORLD_STORIES[4].panels.filter((p) => p.chapter === 'ACT II · THE COST').map((p) => p.text);
  assert.deepEqual(act, [
    'The vine held. Pokey hung from the end of it, turning a little, over the long white nothing where the ledge used to be.',
    'She had hold of one of his claws and was pulling with everything she had. The vine didn\'t notice.',
  ]);
});

// (ENG-42A P5, World 4's mix 4-2 and ruling 3: the falls scene is PLAYED on 4-2: the feather's line where it lands, then the Sovereign's
//  three, each word for word as the World 4 card had them (storyWorlds.ts, Matt's story review), and the card keeps only the falls' first line)
test('the falls scene is played in the stage: the feather line, then the Sovereign lines, out of the World 4 card', () => {
  const texts = (id: string) => (STAGE_PANELS[id] ?? []).map((l) => [l.speaker, l.text]);
  assert.deepEqual(texts('falls.feather'), [['Narrator', 'A feather drifted down out of the mist, as long as Pokey\'s whole arm.']]);
  assert.deepEqual(texts('falls.sovereign'), [
    ['Dot', 'That\'s Her Majesty the Sky Sovereign, so please, please be polite. She hates being interrupted in the middle of a dive.'],
    ['Pokey', 'I\'ll wait till she\'s done.'],
    ['Dot', 'She started it this morning. It\'s a very long way down.'],
  ]);
  const sov = STAGE_PANELS['falls.sovereign'];
  assert.ok(sov[0].scene.actors.some((a) => a.kind === 'boss'), 'the far dive: the Sovereign in the picture, as the card drew her');
  assert.equal(sov[2].sting, 'laugh', 'the last line keeps its sting');
  const card = WORLD_STORIES[4].panels.filter((p) => p.chapter === 'WORLD 4 · MIST CASCADES').map((p) => p.text);
  assert.deepEqual(card, ['Waterfalls as tall as the sky. The water ran cloudy, which the old sloths say happens when the Heartbloom has stayed closed too long.']);
});
