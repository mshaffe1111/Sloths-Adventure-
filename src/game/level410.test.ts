/** 4-10, WHO'S HIGHER?, IN ITS PLACE (direct/level410.ts, whosHigherCast.ts; ENG-W5G; after ENG-W6HERD's level310.test.ts): what happens there is whosHigher.test.ts; here, that the map opens it, that nobody is told to hit anybody, and how the story has her before, after and later. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BOSS_DOT_LINE, bossSpeaker } from '../components/BossCards.tsx';
import { endCardAt } from '../components/endCard.ts';
import { CRESTS } from '../components/icons/crests.ts';
import { goalInfo } from '../components/hud/goalInfo.ts';
import { storyBefore } from '../components/screenFlow.ts';
import { NOT_DIZZY } from './bossArt.ts';
import { BOSS_DEFS, BOSS_TIPS } from './bossDefs.ts';
import { CREATURE_LORE } from './creatureLore.ts';
import { EAGLE_ROW, EAGLE_SKY } from './direct/level410.ts';
import { guardianFaults } from './guardian.ts';
import type { GuardianPiece } from './pieces/guardianPiece.ts';
import { RealPlay } from './realPlay.ts';
import { sceneList } from './sceneList.ts';
import { generateStage } from './stageGenerator.ts';
import { builtStageKeys } from './stageManifest.ts';
import { BOSS_STORIES, bossPanels } from './storyBosses.ts';
import { collarLight, PACT } from './whosHigherHer.ts';
import { EAGLE_SMALL as M, EAGLE_SMALL_URL } from './whosHigherSmall.ts';
import { generateAllLevels, stageDescription } from './worldsData.ts';

const LVL = () => generateAllLevels().find((l) => l.id === '4-10')!;

test('the level the map opens is the top of her spire, on both settings: no guardian to strike, no arena, and nobody is told to hit anything', () => {
  const l = LVL();
  for (const s of ['normal', 'easy'] as const) {
    const st = generateStage(l, s);
    assert.equal(st.guardian?.cast, 'eagle', s); assert.ok(st.ownLight && st.endsSelf); assert.equal(st.gray, undefined); assert.ok(!st.collectibles.some((c) => c.type === 'exit_totem'), 'no shrine: it ends with her');
    assert.equal(st.boss ?? null, null); assert.equal(st.arena ?? null, null); assert.ok(st.platforms.every((p) => p.art === 'hidden'), 'no ground of the world\'s own under hers');
    assert.ok(!builtStageKeys(st).some((k) => /lair|boss/.test(k)));
  }
  assert.equal(l.objectiveType, 'boss_lair', "she is still World 4's guardian: its medal, its stars and World 5 hang on that"); assert.equal(l.untimed, true);
  assert.equal(BOSS_DEFS[4], undefined, 'the old fight is gone'); assert.deepEqual(guardianFaults(EAGLE_ROW, BOSS_STORIES[4]), []);
  assert.equal(storyBefore(l, { firstStage: false, worldSeen: true }), 'boss_intro', 'she does speak first'); assert.equal(bossSpeaker(l).line, BOSS_DOT_LINE[4]);
  const said = [stageDescription(l, 'normal'), goalInfo(l).line, bossSpeaker(l).line, BOSS_TIPS[4], BOSS_STORIES[4].tip, CREATURE_LORE.guardian_4, ...[...BOSS_STORIES[4].intro, ...BOSS_STORIES[4].defeat].map((q) => q.text), bossPanels(4, 'defeat', 'Sky Sovereign')[0].chapter ?? '', ...sceneList().filter((q) => q.id === 'beaten4').flatMap((q) => [q.title, q.hint]), ...EAGLE_ROW.words.map((w) => w.text)];
  assert.ok(said.length > 25 && said.every((q) => typeof q === 'string')); assert.deepEqual(said.filter((q) => /\b(hit|punch|kick|fight|fought|beat|beaten|defeat|strike|attack|victory)/i.test(q!)), []);
});
test('her line is said once: on the card; what she says on the ground, the talk after it goes on with', () => {
  assert.equal(EAGLE_ROW.won, 'COME UP ANY TIME.'); assert.equal(BOSS_STORIES[4].won, ''); const end = EAGLE_ROW.words.filter((w) => w.when === 'end').map((w) => w.text), after = BOSS_STORIES[4].defeat.map((q) => q.text);
  assert.deepEqual(end, ['Fine. I am on the ground. Happy?', '...Mama?', "I'm not your mama. ...Am I?", 'She means you.']); assert.ok(after[0].startsWith('I am never on the ground.')); assert.ok(!after.some((t) => end.includes(t)));
});
test('in the real engine it opens in round one, and she speaks', () => {
  const r = new RealPlay('4-10', 1), q = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.filter((k) => k.kind === 'guardian') as unknown as GuardianPiece[];
  assert.equal(q.length, 1); for (let i = 0; i < 90; i++) r.frame({}); assert.equal(q[0].g.i, 0); assert.ok(q[0].g.hasSaid('Nothing climbs my cliffs.'));
});
test('THE END TITLE KEEPS OFF THE NEST (the lead, 12-30): with no word up, what the card has to stand clear of is the nest, and sideways it stands left of it', () => {
  const r = new RealPlay('4-10', 1), q = (r.e as unknown as { pieces: GuardianPiece[] }).pieces.find((k) => k.kind === 'guardian')!; q.g.word = null; const n = EAGLE_SKY.nest, her = q.mouth.head!; assert.ok(her.x1 - her.x0 < 100 && her.y > EAGLE_SKY.floor - 330 && her.x0 > 40, 'in the fight it is her own face, and no wider: Dot keeps off it'); q.g.part = 'over'; /* (the card stands only then: GuardianPiece.stands) */ const h = q.mouth.head!;
  assert.ok(h.x0 <= n.x - 90 && h.x1 >= n.x + 74, 'the whole of it, twigs and slab'); const at = endCardAt(844, 390, { x0: h.x0 * 0.86, x1: h.x1 * 0.86, y0: 40 }); assert.ok(844 - at.right <= h.x0 * 0.86);
});
test('THE COLLAR (the lead, 12-30): its stone burns all through the fight, goes out on the ground, and is back, faintly, in the last picture; it never falls, for it is in the paint', () => {
  for (const mode of ['glides', 'dives', 'ridden', 'pulls'] as const) assert.equal(collarLight({ mode, t: 3 }), 1);
  assert.equal(collarLight({ mode: 'down', t: 0 }), 1); assert.ok(collarLight({ mode: 'down', t: 4 }) < 0.01); const last = collarLight({ mode: 'down', t: EAGLE_ROW.end.lasts }); assert.ok(last > 0.1 && last < 0.5, `${last}`); assert.ok(PACT < EAGLE_ROW.end.lasts);
});
test('the story shows her as the level paints her, and not dizzy: one small sheet, each picture in it, her face in the round window', () => {
  assert.ok(existsSync(fileURLToPath(EAGLE_SMALL_URL))); assert.ok(NOT_DIZZY.has(4)); assert.equal(CRESTS['4'].url, EAGLE_SMALL_URL); assert.deepEqual(CRESTS['4'].frame, M.face);
  for (const g of [M.flies, M.angry, M.sits, M.face]) assert.ok(g.x >= 0 && g.y >= 0 && g.x + g.w <= M.w && g.y + g.h <= M.h);
});
