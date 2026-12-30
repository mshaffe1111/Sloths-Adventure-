/** S-1 IN ITS PLACE (W8-PITCH-2): the secret stage is the room where Thornbark is bitten free; no fight, on the map, in the story, in the save. What happens in it: thornHedge.test.ts. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BOSS_TIPS } from './bossDefs.ts';
import { BOSS_CARD_TEXT } from './bossCardLines.ts';
import { DIRECT_LEVELS, SECRET_LEVELS } from './direct/registry.ts';
import { THORNBARK_ROW } from './direct/levelS1.ts';
import { setDifficulty } from './difficulty.ts';
import { RealPlay } from './realPlay.ts';
import { THORNBARK_LEVEL } from './secret.ts';
import { generateStage } from './stageGenerator.ts';
import { engineGuideLine } from './dotLines.ts';
import { dotPresent } from './wayside.ts';
import { stageBackdropStem } from './stageBackdrops.ts';
import { thornbarkPanels } from './storyBosses.ts';
import type { GuardianPiece } from './pieces/guardianPiece.ts';

const play = (variant = 1) => { const r = new RealPlay('S-1', variant, THORNBARK_LEVEL); return { r, q: (r.e as unknown as { pieces: GuardianPiece[] }).pieces.find((k) => k.kind === 'guardian')!, e: r.e as unknown as { runScore: number; fightWon: boolean; boss: unknown } }; };

test('it is a secret level alone, never one of the ten worlds\', and stands in its own evening', () => {
  assert.ok(SECRET_LEVELS['S-1']); assert.equal(DIRECT_LEVELS['S-1'], undefined); assert.equal(stageBackdropStem('S-1'), 'w7dusk'); assert.equal(generateStage(THORNBARK_LEVEL).guardian?.name, 'Thornbark');
});
test('it starts on the first try and on every one after it, on both settings: no boss, nothing costs a heart while he stands at the roots', () => {
  for (const d of ['normal', 'easy'] as const) for (const v of [1, 2]) { setDifficulty(d); const { r, q, e } = play(v); assert.equal(e.boss, null); for (let i = 0; i < 300; i++) r.frame({}); assert.equal(q.g.part, 'plays'); assert.equal(q.g.i, 0); assert.equal(r.p.hp, r.p.maxHp); }
  setDifficulty('normal');
});
test('he is free: the level ends by itself, once, with points for it and for every heart left', () => {
  const { r, q, e } = play(); for (let i = 0; i < 200; i++) r.frame({}); (q.g as unknown as { goes(i: number, how: string): void }).goes(2, 'set'); for (let i = 0; i < 200; i++) r.frame({});
  q.g.round.given!(); (q.g as unknown as { have: number }).have = q.g.need; let score = -1; for (let i = 0; i < 30 * 40 && score < 0; i++) { r.frame({}); if (e.fightWon) score = e.runScore; } assert.ok(score > 0, `${q.g.part} ${q.g.i}`); for (let i = 0; i < 90; i++) r.frame({}); assert.equal(e.runScore, score);
});
test('his line is said once: on the card over the last picture; the talk after it has his name alone', () => { assert.equal(THORNBARK_ROW.won, 'FREE AT LAST'); assert.equal(thornbarkPanels('defeat')[0].chapter, 'THORNBARK'); });
test('SENT IS NOT HEARD (the lead, 12-30): Dot is away through World 7 and the game says no line of hers then; every line of help in here is Pokey\'s own, and the real game does say it', () => {
  const dot = dotPresent(THORNBARK_LEVEL.worldIndex, THORNBARK_LEVEL.miniIndex); assert.equal(dot, false); let n = 0;
  for (const w of THORNBARK_ROW.words) if (w.who) { n++; assert.equal(w.who, 'Pokey', w.text); assert.equal(engineGuideLine(w.text, 'S-1', { who: w.who as 'Pokey', laid: true, dot })?.text, w.text); } assert.equal(n, 9);
});
test('nobody tells of a fight any more: the goal, the card, both tips, the journal; and his last words before it still lead into it', () => {
  assert.equal(THORNBARK_LEVEL.goalWords, 'Nibble a way through to him');
  const tip = 'Nibble through the thorns. When his eyes go red, back to the old roots.', intro = thornbarkPanels('intro'); assert.equal(BOSS_TIPS[11], tip); assert.equal(intro.at(-1)!.text, 'I cannot hold them much longer. Run. Please.'); assert.ok(JSON.stringify(intro.at(-1)).includes(tip));
  assert.equal(BOSS_CARD_TEXT[11], 'His eyes go red? Back to the old roots.'); assert.match(readFileSync(new URL('./pokeyJournal.ts', import.meta.url), 'utf8'), /'S-1': 'Ate my way through a hedge of thorns\./);
});
