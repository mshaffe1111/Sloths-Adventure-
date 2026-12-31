/** 7-10 IN ITS PLACE (DIRECT-65): World 7's guardian is the room where nobody is beaten, on the map, in the story, in the save. What happens in it: golemFight.test.ts. */
import './headlessDom.ts';
import { builtStageKeys } from './stageManifest.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { generateAllLevels, stageDescription } from './worldsData.ts';
import { generateStage } from './stageGenerator.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { bossPanels, bossSpeaksFirst, BOSS_STORIES } from './storyBosses.ts';
import { sceneList, scenePanels, unlockedScenes } from './sceneList.ts';
import { AFTER_BOSS, nextAfterBoss } from './storyChapters.ts';
import { storyBefore } from '../components/screenFlow.ts';
import { goalInfo } from '../components/hud/goalInfo.ts';

const LVL = () => generateAllLevels().find((l) => l.id === '7-10')!;

test('the level the map opens is the room, on both settings: no guardian to strike, no arena, no door', () => {
  assert.ok(DIRECT_LEVELS['7-10']);
  for (const s of ['normal', 'easy'] as const) {
    const st = generateStage(LVL(), s);
    assert.ok(st.fight && st.copies, `${s}: the fight is laid`);
    assert.equal(st.ownLight, true, 'the world lays no haze over him'); assert.equal(st.gray, undefined);
    assert.ok(!builtStageKeys(st).includes('crumble'), 'none of the ruins\' own kit is seen in his room: not waited for');
    assert.ok(st.platforms.every((p) => p.art === 'hidden'), 'and no ground of its own under his');
    assert.equal(st.boss ?? null, null); assert.equal(st.arena ?? null, null);
  }
  assert.equal(LVL().objectiveType, 'boss_lair', "it is still World 7's guardian: its medal, its stars and World 8 hang on that");
});

test('the map and the start card ask what the level asks, and nobody is told to hit back', () => {
  const l = LVL();
  assert.equal(stageDescription(l, 'normal'), 'Find out what the big one wants.');
  assert.equal(goalInfo(l).line, 'This stage: Find out what the big one wants');
  // (every guardian who is fought says what it said, and has no card; the others' own words: level110.test.ts, level210.test.ts, level310.test.ts, level410.test.ts, level510.test.ts, level610.test.ts, level810.test.ts, level910.test.ts)
  for (const q of generateAllLevels().filter((k) => k.objectiveType === 'boss_lair' && ![1, 2, 3, 4, 5, 6, 7, 8, 9].includes(k.worldIndex))) { assert.match(q.description, /^Face .*hit back\.$/); assert.equal(goalInfo(q).line, ''); }
});

test('no scene and no card before it: the level opens on him, asleep; every other guardian still speaks first, but the Drake (level910.test.ts)', () => {
  assert.equal(storyBefore(LVL(), { firstStage: false, worldSeen: true }), null);
  for (const l of generateAllLevels().filter((k) => k.objectiveType === 'boss_lair' && k.worldIndex !== 7 && k.worldIndex !== 9)) assert.equal(storyBefore(l, { firstStage: false, worldSeen: true }), 'boss_intro', l.id);
  assert.equal(bossSpeaksFirst({ worldIndex: 7, secret: 'thornbark' }), true, "Thornbark, World 7's secret, still does");
  assert.equal(BOSS_STORIES[7].intro.length, 0);
  // (and the page of scenes offers none that never plays)
  const ids = sceneList().map((e) => e.id); assert.ok(!ids.includes('boss7') && ids.includes('beaten7') && ids.includes('boss6') && ids.includes('boss8'));
});

test('won, the save opens World 8, keeps the better time, and the photograph comes after it, once', () => {
  assert.deepEqual(AFTER_BOSS[7], ['photograph']);
  assert.equal(nextAfterBoss(7, []), 'photograph'); assert.equal(nextAfterBoss(7, ['photograph']), undefined);
  const open = unlockedScenes({ cleared: new Set(['7-9', '7-10']), memories: [], gateFound: false, thornHeart: false }).map((e) => e.id);
  assert.ok(open.includes('beaten7') && open.includes('mem_photograph') && open.includes('open8'));
});

test('it starts on the first try and on every one after it: he is asleep, and nothing costs a heart yet', () => {
  for (const easy of [false, true]) for (const variant of [1, 2]) {
    setDifficulty(easy ? 'easy' : 'normal'); const r = new RealPlay('7-10', variant), q = (r.e as unknown as { pieces: Array<{ kind: string; fight?: { part: string; awake: boolean } }> }).pieces.find((k) => k.kind === 'copyHand')!;
    assert.ok(q.fight); assert.equal(q.fight!.part, 'game'); assert.equal(q.fight!.awake, false);
    for (let i = 0; i < 90; i++) r.frame({});
    assert.equal(r.p.hp, r.p.maxHp);
  }
  setDifficulty('normal');
});

test('won, the level ends by itself, once, with points on its card for the finding out and for every heart left', () => {
  const r = new RealPlay('7-10', 1), e = r.e as unknown as { pieces: Array<{ kind: string; fight?: { part: string; awake: boolean; hearts: boolean }; since?: number }>; runScore: number; fightWon: boolean }, q = e.pieces.find((k) => k.kind === 'copyHand')!;
  for (let i = 0; i < 20; i++) r.frame({});
  q.fight!.awake = q.fight!.hearts = true; q.fight!.part = 'end';
  let score = -1; for (let i = 0; i < 30 * 30 && score < 0; i++) { r.frame({}); if (e.fightWon) score = e.runScore; }
  assert.equal(score, 20000 + 2000 * r.p.hp);
});

// ── the words (SCOUT-W7's page; Matt's yes, 12-24) ──
test('nobody talks as if he had lost: his talk, its card, the scene in the list, the photograph, the next guardian, Pokey\'s journal', () => {
  const list = sceneList(), ctx = { finds: [], thornHeart: false, bossName: () => 'Stone Idol Golem' }, of = (id: string) => list.find((e) => e.id === id)!, text = (id: string) => scenePanels(of(id), ctx).map((p) => p.text).join(' ');
  const talk = bossPanels(7, 'defeat', 'Stone Idol Golem');
  assert.equal(talk[0].chapter, 'MUCH BETTER · STONE IDOL GOLEM'); assert.equal(bossPanels(10, 'defeat', 'General Iron-Claw')[0].chapter, 'VICTORY · GENERAL IRON-CLAW');
  assert.deepEqual(talk.map((p) => `${p.speaker === 'Pokey' ? 'P' : 'G'}: ${p.text}`), [
    'G: In... under... an hour. You are... so... fast.', 'P: Say that again. Slower. I want to enjoy it.', 'G: It... is gone. The way up... is open. None... may... pass... quickly.', 'P: Finally. Somebody I can keep up with.',
    'G: I... have... waited... a thousand... years. For...', 'P: Take your time.', 'G: I... always... do.', 'G: Behind... the itch... there is... a photograph. The General asked me... to keep it... from you. I am... sorry. I do not... think... I should.',
  ]);
  assert.deepEqual([of('beaten7').title, of('beaten7').hint, of('mem_photograph').hint], ['The Thousand-Year Itch', 'Meet the guardian of World 7.', 'Meet the guardian of World 7.']); assert.equal(of('beaten6').title, 'Half a Lunch');
  assert.match(text('mem_photograph'), /Where it had itched, a hollow\. Inside, wrapped in cloth, a photograph\./); assert.match(text('boss8'), /They say you have met seven of us\./);
  const src = readFileSync(new URL('./pokeyJournal.ts', import.meta.url), 'utf8'); assert.match(src, /A stone listened\. Politely\./); assert.match(src, /I walked up and down on him all evening\. He says it helped\./);
});
