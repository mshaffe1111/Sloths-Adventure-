/** 3-10, HE'S A CAT, IN HIS PLACE (direct/level310.ts, lightCatCast.ts; ENG-W6HERD): what happens in his hall is lightCat.test.ts; here, that the map opens it, that nobody is told to hit anybody, and how the story has him before, after and later. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BOSS_DOT_LINE, bossSpeaker } from '../components/BossCards.tsx';
import { CRESTS } from '../components/icons/crests.ts';
import { storyBefore } from '../components/screenFlow.ts';
import { goalInfo } from '../components/hud/goalInfo.ts';
import { BOSS_DEFS, BOSS_TIPS } from './bossDefs.ts';
import { CAT_SMALL as M, CAT_SMALL_URL } from './catSmall.ts';
import { setControlStyle } from './controlPrefs.ts';
import { CREATURE_LORE } from './creatureLore.ts';
import { CAT_ROW } from './direct/level310.ts';
import { GameEngine } from './engine.ts';
import { guardianFaults } from './guardian.ts';
import type { GuardianPiece } from './pieces/guardianPiece.ts';
import { RealPlay } from './realPlay.ts';
import { scenePanels, sceneList, unlockedScenes } from './sceneList.ts';
import { generateStage } from './stageGenerator.ts';
import { builtStageKeys } from './stageManifest.ts';
import { BOSS_STORIES, bossPanels } from './storyBosses.ts';
import { generateAllLevels, stageDescription } from './worldsData.ts';

const LVL = () => generateAllLevels().find((l) => l.id === '3-10')!;

test('the level the map opens is his hall, on both settings: no guardian to strike, no arena, and nobody is told to hit anything', () => {
  const l = LVL();
  for (const s of ['normal', 'easy'] as const) {
    const st = generateStage(l, s);
    assert.equal(st.guardian?.cast, 'lightCat', s); assert.ok(st.ownLight && st.room); assert.equal(st.gray, undefined); assert.ok(st.endsSelf && !st.collectibles.some((c) => c.type === 'exit_totem'), 'no shrine: it ends with him');
    assert.equal(st.boss ?? null, null); assert.equal(st.arena ?? null, null); assert.ok(st.platforms.every((p) => p.art === 'hidden'), 'no ground of the world\'s own under his');
    assert.ok(!builtStageKeys(st).some((k) => /lair|boss/.test(k)));
  }
  assert.equal(l.objectiveType, 'boss_lair', "he is still World 3's guardian: its medal, its stars and World 4 hang on that"); assert.equal(l.untimed, true);
  assert.equal(BOSS_DEFS[3], undefined, 'the old fight is gone'); assert.deepEqual(guardianFaults(CAT_ROW, BOSS_STORIES[3]), []);
  assert.equal(storyBefore(l, { firstStage: false, worldSeen: true }), 'boss_intro', 'he does speak first');
  const said = [stageDescription(l, 'normal'), goalInfo(l).line, bossSpeaker(l).line, BOSS_TIPS[3], BOSS_STORIES[3].tip, CREATURE_LORE.guardian_3, ...[...BOSS_STORIES[3].intro, ...BOSS_STORIES[3].defeat].map((q) => q.text), bossPanels(3, 'defeat', 'Shadow Prowler')[0].chapter ?? '', ...sceneList().filter((q) => q.id === 'beaten3').flatMap((q) => [q.title, q.hint])];
  assert.equal(bossSpeaker(l).line, BOSS_DOT_LINE[3]);
  for (const t of said) assert.doesNotMatch(t, /\b(punch|hit|dodge|fight|beat|beaten|victory|falls)\b/i, t);
});

test('won, the save opens World 4', () => {
  const open = unlockedScenes({ cleared: new Set(['3-9', '3-10']), memories: [], gateFound: false, thornHeart: false }).map((e) => e.id); assert.ok(open.includes('beaten3') && open.includes('open4'));
});

test('in the real game his card stands over the last picture, GOOD NIGHT and his name, and only then is the level won, once', () => {
  const r = new RealPlay('3-10', 1), e = r.e as unknown as { pieces: Array<{ kind: string }>; fightWon: boolean; runScore: number }, q = e.pieces.find((k) => k.kind === 'guardian') as unknown as GuardianPiece, g = q.g;
  for (let i = 0; i < 30; i++) r.frame({});
  assert.equal(e.fightWon, false); assert.equal(q.endCard(), null);
  // (the three rounds are lightCat.test.ts's: here each is given as won, by its own doors)
  let cards = 0;
  for (let i = 0; i < 30 * 90 && !e.fightWon; i++) { if (g.part === 'plays') g.have = g.need; r.frame({}); const c = q.endCard(); if (c && !e.fightWon) { cards++; assert.deepEqual([c.big, c.small], ['GOOD NIGHT', 'Shadow Prowler']); } }
  assert.ok(e.fightWon, `${g.part} ${g.i}`); assert.ok(cards > 60, `${cards} frames of the card`);
  // (and it is told once)
  const seen: number[] = []; const f = new RealPlay('3-10', 1), h = f.e as unknown as { pieces: Array<{ kind: string }>; callbacks: { onVictory(s: number): void } }, u = h.pieces.find((k) => k.kind === 'guardian') as unknown as GuardianPiece; h.callbacks.onVictory = (n) => { seen.push(n); };
  for (let i = 0; i < 30 * 95; i++) { if (u.g.part === 'plays') u.g.have = u.g.need; f.frame({}); } assert.deepEqual(seen, [3], 'won once, three stars with every heart');
});

test('on the drawn buttons, upright, his feet stand over the top of Kick, on every size of phone', () => {
  const step = (GameEngine.prototype as unknown as { updateCamera: (dt: number) => void }).updateCamera;
  setControlStyle('pad');
  try {
    for (const [w, h] of [[320, 568], [360, 640], [375, 667], [390, 844], [412, 915]]) {
      const kick = h - 2.45 * Math.max(54, Math.min(80, 0.15 * h)) - 10, r = new RealPlay('3-10', 1), e = r.e as unknown as { camera: { y: number }; zoom: number; applyZoom: () => void; input: { touchesDown: number } };
      Object.assign(e, { viewCssW: w, viewCssH: h, introT: 99 }); e.applyZoom();
      for (let i = 0; i < 150; i++) { e.input.touchesDown = 1; r.frame({}); step.call(e, 1 / 30); }
      assert.ok((r.p.y - e.camera.y) * e.zoom <= kick, `${w} x ${h}: his feet at ${((r.p.y - e.camera.y) * e.zoom).toFixed(0)}, Kick from ${kick.toFixed(0)}`);
    }
  } finally { setControlStyle('screen'); }
});

// ── the story's ──
type Cast = { kind?: string; world?: number; silhouette?: boolean; beaten?: boolean; angry?: boolean };
const his = (panel: { scene: unknown }): Cast[] => (panel.scene as { actors: Cast[] }).actors.filter((a) => a.kind === 'boss' && a.world === 3);
test('he is there before and after, and he is never dizzy: after his level he is only as he was, his collar nearly out', () => {
  for (const kind of ['intro', 'defeat'] as const) { const P = bossPanels(3, kind, 'Shadow Prowler'); assert.ok(P.length > 1); for (const p of P) { const h = his(p); assert.equal(h.length, 1, p.text); assert.ok(!h[0].angry, p.text); assert.equal(!!h[0].beaten, kind === 'defeat', p.text); } }
  const art = readFileSync(new URL('./storyArt.ts', import.meta.url), 'utf8'); assert.equal(art.match(/a\.beaten && !NOT_DIZZY\.has\(a\.world \?\? 1\)/g)?.length, 2, 'the tilt and the stars both ask');
});
test('no scene before his talk shows more of him than his shadow, and that only where the words say that two eyes open in the dark', () => {
  const cx = { bossName: () => 'x', finds: [], thornHeart: false } as unknown as Parameters<typeof scenePanels>[1]; let met = false, seen = 0;
  for (const s of sceneList()) { if (s.id === 'boss3' || s.id === 'beaten3') { met = true; break; } for (const p of scenePanels(s, cx)) for (const h of his(p)) { seen++; assert.equal(h.silhouette, true, `${s.id}: ${p.text}`); assert.match(p.text, /two eyes/); } }
  assert.ok(met); assert.equal(seen, 1);
});
test('his pictures lie inside their sheet, his crest is his own face, and the old sheets are in no build', () => {
  assert.ok(existsSync(fileURLToPath(CAT_SMALL_URL))); for (const k of ['sits', 'horn', 'after', 'face'] as const) assert.ok(M[k].x + M[k].w <= M.w && M[k].y + M[k].h <= M.h, k); for (const k of ['sits', 'horn', 'after'] as const) assert.ok(M[k].h - M[k].footY <= 8, k);
  assert.equal(CRESTS['3'].url, CAT_SMALL_URL); for (const f of ['prowler-anim.webp', 'prowler-atlas.webp']) assert.ok(!existsSync(new URL(`../assets/enemies/${f}`, import.meta.url)), f);
});
test('no first lesson speaks in his hall, on whatever phone: every word there is his or Dot\'s own ("He\'s a cat. Throw it!" was cut off after 1.2 s by the lesson of the hop, 12-30)', () => {
  for (const s of ['normal', 'easy'] as const) { const st = generateStage(LVL(), s) as unknown as { lessonsWait?: Array<{ x0: number; x1: number }> }, R = CAT_ROW.hall; assert.ok(st.lessonsWait?.some((q) => q.x0 <= R.x0 && q.x1 >= R.x1), s); }
});
