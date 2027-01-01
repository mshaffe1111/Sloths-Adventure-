/** 6-10, HIS OWN LUNCH, IN ITS PLACE (direct/level610.ts, lunchCast.ts; ENG-W6BASKET): what happens at his table is lunchToy.test.ts; here, that the map opens it, that nobody is told to hit anybody, and how the story has him before, after and later. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { BOSS_POKEY_LINE, bossSpeaker } from '../components/BossCards.tsx';
import { goalInfo } from '../components/hud/goalInfo.ts';
import { storyBefore } from '../components/screenFlow.ts';
import { BOSS_DEFS, BOSS_TIPS } from './bossDefs.ts';
import { setControlStyle } from './controlPrefs.ts';
import { CREATURE_LORE } from './creatureLore.ts';
import { REAVER_ROW } from './direct/level610.ts';
import { GameEngine } from './engine.ts';
import { guardianFaults } from './guardian.ts';
import type { GuardianPiece } from './pieces/guardianPiece.ts';
import { STAGE_LINES } from './pokeyJournal.ts';
import { RealPlay } from './realPlay.ts';
import { REAVER_SMALL } from './reaverSmall.ts';
import { scenePanels, sceneList, unlockedScenes } from './sceneList.ts';
import { generateStage } from './stageGenerator.ts';
import { builtStageKeys } from './stageManifest.ts';
import { BOSS_STORIES, bossPanels } from './storyBosses.ts';
import { generateAllLevels, stageDescription } from './worldsData.ts';

const LVL = () => generateAllLevels().find((l) => l.id === '6-10')!;
type Piece = { pieces: Array<{ kind: string }>; fightWon: boolean };
const his = (e: unknown) => (e as Piece).pieces.find((k) => k.kind === 'guardian') as unknown as GuardianPiece;

test('the level the map opens is his pool, on both settings: no guardian to strike, no arena, and nobody is told to hit anything', () => {
  const l = LVL();
  for (const s of ['normal', 'easy'] as const) {
    const st = generateStage(l, s);
    assert.equal(st.guardian?.cast, 'diner', s); assert.ok(st.endsSelf && !st.collectibles.some((c) => c.type === 'exit_totem'), 'no shrine: it ends with him');
    assert.equal(st.boss ?? null, null); assert.equal(st.arena ?? null, null); assert.deepEqual(st.enemies, []);
    assert.ok(!builtStageKeys(st).some((k) => /lair|boss|foe/.test(k)), builtStageKeys(st).join(' '));
  }
  assert.equal(l.objectiveType, 'boss_lair', "he is still World 6's guardian: its medal, its stars and World 7 hang on that"); assert.equal(l.untimed, true);
  assert.equal(BOSS_DEFS[6], undefined, 'the old fight is gone'); assert.deepEqual(guardianFaults(REAVER_ROW, BOSS_STORIES[6]), []);
  assert.equal(storyBefore(l, { firstStage: false, worldSeen: true }), 'boss_intro', 'he does speak first');
  const said = [stageDescription(l, 'normal'), goalInfo(l).line, bossSpeaker(l).line, BOSS_TIPS[6], BOSS_STORIES[6].tip, CREATURE_LORE.guardian_6, STAGE_LINES['6-10'], ...[...BOSS_STORIES[6].intro, ...BOSS_STORIES[6].defeat].map((q) => q.text), ...REAVER_ROW.words.map((q) => q.text)];
  assert.equal(bossSpeaker(l).line, BOSS_POKEY_LINE[6]);
  for (const t of said) { assert.equal(typeof t, 'string'); assert.doesNotMatch(t!, /\b(punch|hit|dodge|fight|beat|beaten|victory|falls)\b/i, t); }
});

test('won, the save opens World 7', () => {
  const open = unlockedScenes({ cleared: new Set(['6-9', '6-10']), memories: [], gateFound: false, thornHeart: false }).map((e) => e.id); assert.ok(open.includes('beaten6') && open.includes('open7'), open.join(' '));
});

test('in the real game his card stands over the last picture, LUNCH IS SERVED and his name, and only then is the level won, once', () => {
  const r = new RealPlay('6-10', 1), e = r.e as unknown as Piece & { callbacks: { onVictory(s: number): void } }, q = his(e), won: number[] = [];
  e.callbacks.onVictory = (n) => { won.push(n); };
  for (let i = 0; i < 30; i++) r.frame({});
  assert.equal(e.fightWon, false); assert.equal(q.endCard(), null);
  // (the rounds are lunchToy.test.ts's: here each is given as won, by its own doors)
  let cards = 0;
  for (let i = 0; i < 30 * 95; i++) { if (q.g.part === 'plays') q.g.have = q.g.need; r.frame({}); const c = q.endCard(); if (c && !e.fightWon) { cards++; assert.deepEqual([c.big, c.small], ['LUNCH IS SERVED', 'Marsh Reaver']); } }
  assert.ok(e.fightWon, `${q.g.part} ${q.g.i}`); assert.ok(cards > 60, `${cards} frames of the card`); assert.deepEqual(won, [3], 'won once, three stars with every heart');
});

test('on the drawn buttons, upright, his feet stand over the top of Kick, on every size of phone', () => {
  const step = (GameEngine.prototype as unknown as { updateCamera: (dt: number) => void }).updateCamera;
  setControlStyle('pad');
  try {
    for (const [w, h] of [[320, 568], [360, 640], [375, 667], [390, 844], [412, 915]]) {
      const kick = h - 2.45 * Math.max(54, Math.min(80, 0.15 * h)) - 10, r = new RealPlay('6-10', 1), e = r.e as unknown as { camera: { y: number }; zoom: number; applyZoom: () => void; input: { touchesDown: number } };
      Object.assign(e, { viewCssW: w, viewCssH: h, introT: 99 }); e.applyZoom();
      for (let i = 0; i < 150; i++) { e.input.touchesDown = 1; r.frame({}); step.call(e, 1 / 30); }
      assert.ok((r.p.y - e.camera.y) * e.zoom <= kick, `${w} x ${h}: his feet at ${((r.p.y - e.camera.y) * e.zoom).toFixed(0)}, Kick from ${kick.toFixed(0)}`);
    }
  } finally { setControlStyle('screen'); }
});

// ── the story's ──
type Cast = { kind?: string; world?: number; silhouette?: boolean; beaten?: boolean };
const him = (panel: { scene: unknown }): Cast[] => (panel.scene as { actors: Cast[] }).actors.filter((a) => a.kind === 'boss' && a.world === 6);
test('he is there before and after, and nobody has met him before his own talk: till then the story shows his shadow or nothing', () => {
  for (const kind of ['intro', 'defeat'] as const) for (const p of bossPanels(6, kind, 'Marsh Reaver')) assert.equal(him(p).length, 1, p.text);
  const cx = { bossName: () => 'x', finds: [], thornHeart: false } as unknown as Parameters<typeof scenePanels>[1]; let met = false;
  for (const s of sceneList()) { if (s.id === 'boss6' || s.id === 'beaten6') { met = true; break; } for (const p of scenePanels(s, cx)) for (const h of him(p)) assert.equal(h.silhouette, true, `${s.id}: ${p.text}`); }
  assert.ok(met);
});
test('his old lair is in no build', () => {
  for (const f of ['lairs/lair-reaver-calm.webp', 'lairs/lair-reaver-rage.webp', 'lairs/lairplates-reaver.webp']) assert.ok(!existsSync(new URL(`../assets/w6to10/${f}`, import.meta.url)), f);
});
test('in his two talks Pokey stands on a little raft, for they are on the open water (the lead, 1-1); in no other scene of the story is there one, and it is cut from the sheet the talk has already', () => {
  let on = 0; for (const e of sceneList()) for (const p of scenePanels(e, { finds: [], thornHeart: true, bossName: () => 'x' } as unknown as Parameters<typeof scenePanels>[1])) for (const a of p.scene.actors) { const want = (e.id === 'boss6' || e.id === 'beaten6') && a.kind === 'milo'; assert.equal(!!a.raft, want, `${e.id}: ${p.text}`); if (want) { on++; assert.ok(p.scene.actors.some((q) => q.kind === 'boss' && q.world === 6)); } }
  assert.equal(on, 11); const { raft: R, after: A, w, h } = REAVER_SMALL; assert.ok(R.x === A.x && R.w === A.w && R.y > 300 && R.y + R.h <= h && R.x + R.w <= w && R.feet < R.h);
});
