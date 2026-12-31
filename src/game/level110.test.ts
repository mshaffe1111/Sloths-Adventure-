/** 1-10, THE KNOT, IN ITS PLACE (direct/level110.ts; ENG-W6LIGHTS): what happens in his three rooms is knot.test.ts and knotRounds.test.ts; here, that the map opens it, that nobody is told to hit anybody, how the story has him before and after, and that he is one snake */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BOSS_DOT_LINE, bossSpeaker } from '../components/BossCards.tsx';
import { CRESTS } from '../components/icons/crests.ts';
import { storyBefore } from '../components/screenFlow.ts';
import { goalInfo } from '../components/hud/goalInfo.ts';
import { NOT_DIZZY } from './bossArt.ts';
import { BOSS_DEFS, BOSS_TIPS } from './bossDefs.ts';
import { setControlStyle } from './controlPrefs.ts';
import { CREATURE_LORE } from './creatureLore.ts';
import { KNOT_GUARD } from './direct/level110.ts';
import { GameEngine } from './engine.ts';
import { guardianFaults } from './guardian.ts';
import { heartRow } from './heartRow.ts';
import { PACT, type ThroughHim } from './knotRounds.ts';
import type { GuardianPiece } from './pieces/guardianPiece.ts';
import { RealPlay } from './realPlay.ts';
import { sceneList, unlockedScenes } from './sceneList.ts';
import { generateStage } from './stageGenerator.ts';
import { builtStageKeys } from './stageManifest.ts';
import { BOSS_STORIES, bossPanels } from './storyBosses.ts';
import { VENOM_SMALL_URL } from './venomSmall.ts';
import { VENOM_SMALL, VENOM_SMALL_SIZE } from './venomSmallSheet.ts';
import { generateAllLevels, stageDescription } from './worldsData.ts';

const LVL = () => generateAllLevels().find((l) => l.id === '1-10')!;
type Inside = { pieces: Array<{ kind: string }>; fightWon: boolean; callbacks: { onVictory(s: number): void } };
const open = () => { const r = new RealPlay('1-10', 1), e = r.e as unknown as Inside; return { r, e, q: e.pieces.find((k) => k.kind === 'guardian') as unknown as GuardianPiece }; };

test('the level the map opens is his grove, on both settings: nobody to strike, no arena, none of the world\'s old stones, and nobody is told to hit anything', () => {
  const l = LVL();
  for (const s of ['normal', 'easy'] as const) {
    const st = generateStage(l, s);
    assert.equal(st.guardian?.cast, 'knot', s); assert.equal(st.gray, undefined); assert.ok(st.endsSelf && !st.collectibles.some((c) => c.type === 'exit_totem'), 'no shrine: it ends with him');
    assert.equal(st.boss ?? null, null); assert.equal(st.arena ?? null, null); assert.equal(st.enemies.length, 0);
    assert.ok(!builtStageKeys(st).some((k) => /lair|boss/.test(k)));
  }
  assert.equal(l.objectiveType, 'boss_lair', "he is still World 1's guardian: its medal, its stars and World 2 hang on that"); assert.equal(l.untimed, true); assert.equal(l.timeLimit, 0);
  assert.equal(BOSS_DEFS[1], undefined, 'the old fight is gone'); assert.deepEqual(guardianFaults(KNOT_GUARD, BOSS_STORIES[1]), []);
  assert.equal(storyBefore(l, { firstStage: false, worldSeen: true }), 'boss_intro', 'he does speak first');
  const said = [stageDescription(l, 'normal'), goalInfo(l).line, bossSpeaker(l).line, BOSS_TIPS[1], BOSS_STORIES[1].tip, CREATURE_LORE.guardian_1, ...[...BOSS_STORIES[1].intro, ...BOSS_STORIES[1].defeat].map((q) => q.text), bossPanels(1, 'defeat', 'Venom Fang')[0].chapter ?? '', ...sceneList().filter((q) => q.id === 'beaten1').flatMap((q) => [q.title, q.hint])];
  assert.equal(bossSpeaker(l).line, BOSS_DOT_LINE[1]);
  for (const t of said) assert.doesNotMatch(t, /\b(punch|hit|dodge|fight|beat|beaten|victory|falls)\b/i, t);
});

test('won, the save opens World 2', () => {
  const o = unlockedScenes({ cleared: new Set(['1-9', '1-10']), memories: [], gateFound: false, thornHeart: false }).map((e) => e.id); assert.ok(o.includes('beaten1') && o.includes('open2'), o.join());
});

test('in the real game his line stands on the card over the last picture, big, his name under it, and only then is the level won, once, three stars with every heart', () => {
  const { r, e, q } = open(), stars: number[] = []; e.callbacks.onVictory = (n) => { stars.push(n); }; let cards = 0;
  // (the three rounds are knotRounds.test.ts's: here each is given as won, by its own doors)
  for (let i = 0; i < 30 * 95; i++) { if (q.g.part === 'plays') q.g.have = q.g.need; r.frame(q.g.part === 'walks' ? { right: true } : {}); const c = q.endCard(); if (c && !e.fightWon) { cards++; if (cards > 1) assert.equal(heartRow.away, true, 'the hearts make room for it'); assert.deepEqual([c.big, c.small], ['SAME TIME TOMORROW?', 'Venom Fang']); } }
  assert.ok(e.fightWon, `${q.g.part} ${q.g.i}`); assert.ok(cards > 60, `${cards} frames of the card`); assert.deepEqual(stars, [3]);
});

test('HIS COLLAR STAYS ON: the light of its stone burns all the while, goes out as he is scratched, and in the last picture it is back, faintly', () => {
  const { r, e, q } = open(), at: Record<string, number[]> = {}; const R = () => q.g.round as ThroughHim;
  for (let i = 0; i < 30 * 95 && !e.fightWon; i++) { if (q.g.part === 'plays') { if (q.g.i === 2) R().given(); q.g.have = q.g.need; } r.frame(q.g.part === 'walks' ? { right: true } : {}); if (q.g.i === 2 && (q.g.part === 'end' || q.g.part === 'over')) (at[R().act] ??= []).push(R().view.pact ?? 1); }
  assert.ok(at.falls.every((v) => v === 1) && at.itches.every((v) => v === 1)); assert.equal(at.scratched.at(-1), 0); assert.equal(at.lifts[0], 0); assert.ok(Math.abs(at.lifts.at(-1)! - PACT.faint) < 1e-9, `${at.lifts.at(-1)}`);
});

test('on the drawn buttons, upright, his feet stand over the top of Kick in every round, on every size of phone', () => {
  const step = (GameEngine.prototype as unknown as { updateCamera: (dt: number) => void }).updateCamera;
  setControlStyle('pad');
  try {
    for (const [w, h] of [[320, 568], [360, 640], [375, 667], [390, 844], [412, 915]]) for (const n of [0, 1, 2]) {
      const kick = h - 2.45 * Math.max(54, Math.min(80, 0.15 * h)) - 10, r = new RealPlay('1-10', 1), e = r.e as unknown as { camera: { y: number }; zoom: number; applyZoom: () => void; pieces: Array<{ kind: string }>; pieceHost: Parameters<GuardianPiece['resume']>[0]; input: { touchesDown: number } }, q = e.pieces.find((k) => k.kind === 'guardian') as unknown as GuardianPiece;
      Object.assign(e, { viewCssW: w, viewCssH: h, introT: 99 }); e.applyZoom(); if (n) assert.ok(q.resume(e.pieceHost, [n]));
      for (let i = 0; i < 150; i++) { e.input.touchesDown = 1; r.frame({}); step.call(e, 1 / 30); }
      assert.ok((r.p.y - e.camera.y) * e.zoom <= kick, `${w} x ${h}, round ${n + 1}: his feet at ${((r.p.y - e.camera.y) * e.zoom).toFixed(0)}, Kick from ${kick.toFixed(0)}`);
    }
  } finally { setControlStyle('screen'); }
});

// ── the story's ──
type Cast = { kind?: string; world?: number; beaten?: boolean };
test('he is there before and after, tied only after; nobody tells of him that he lost', () => {
  for (const kind of ['intro', 'defeat'] as const) { const P = bossPanels(1, kind, 'Venom Fang'); assert.ok(P.length > 1); for (const p of P) { const h = (p.scene as { actors: Cast[] }).actors.filter((a) => a.kind === 'boss' && a.world === 1); assert.equal(h.length, 1, p.text); assert.equal(!!h[0].beaten, kind === 'defeat', p.text); } }
  assert.ok(NOT_DIZZY.has(1), 'no sparks over him: nobody struck him');
  assert.equal(BOSS_STORIES[1].defeat.filter((q) => q.speaker === 'Venom Fang').every((q) => q.text.split(' ').length <= 13), true);
});
test('his pictures lie inside their sheet, his crest is his own face, and the old sheets are in no build', () => {
  assert.ok(existsSync(fileURLToPath(VENOM_SMALL_URL))); for (const [k, p] of Object.entries(VENOM_SMALL)) assert.ok(p.x + p.w <= VENOM_SMALL_SIZE.w && p.y + p.h <= VENOM_SMALL_SIZE.h, k);
  assert.equal(CRESTS['1'].url, VENOM_SMALL_URL); for (const f of ['venom-atlas.webp', 'venom2-atlas.webp', 'venom-body.webp']) assert.ok(!existsSync(new URL(`../assets/enemies/${f}`, import.meta.url)), f);
  const files = (JSON.parse(readFileSync(new URL('./stageFiles.json', import.meta.url), 'utf8')) as { files: string[]; levels: Record<string, number[][]> }); const his = files.levels['1-10'].flat().map((i) => files.files[i]); assert.ok(his.includes('enemies/knot.webp'), his.join()); assert.ok(!his.some((f) => /venom2?-(atlas|body)|goldsnake|w7/.test(f)), his.filter((f) => /venom|goldsnake|w7/.test(f)).join());
});
test('no first lesson speaks in any of his three rooms, on whatever phone: "Flick up to hop" cut off Dot\'s first line after 1.4 s where it had never been heard (guardreal.mjs fresh, 12-30; the cure is ENG-W6HERD\'s, lay.ts)', () => {
  for (const s of ['normal', 'easy'] as const) { const st = generateStage(LVL(), s) as unknown as { lessonsWait?: Array<{ x0: number; x1: number }> }; for (const r of KNOT_GUARD.rounds) assert.ok(st.lessonsWait?.some((q) => q.x0 <= r.start - 200 && q.x1 >= r.start + 600), `${s} ${r.start} ${JSON.stringify(st.lessonsWait)}`); }
});
