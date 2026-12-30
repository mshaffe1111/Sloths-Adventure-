/** 5-10, TABLE FOR TWO, IN ITS PLACE (direct/level510.ts, teaCast.ts; ENG-W89): what happens at her tables is teaToy.test.ts; here, that the map opens it, that nobody is told to hit anybody, and how the story has her before, after and later. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BOSS_DOT_LINE, bossSpeaker } from '../components/BossCards.tsx';
import { CRESTS } from '../components/icons/crests.ts';
import { storyBefore } from '../components/screenFlow.ts';
import { goalInfo } from '../components/hud/goalInfo.ts';
import { BADGES } from './badges.ts';
import { BOSS_DEFS, BOSS_TIPS } from './bossDefs.ts';
import { setControlStyle } from './controlPrefs.ts';
import { CREATURE_LORE } from './creatureLore.ts';
import { QUEEN_ROW } from './direct/level510.ts';
import { GameEngine } from './engine.ts';
import { guardianFaults } from './guardian.ts';
import type { GuardianPiece } from './pieces/guardianPiece.ts';
import { STAGE_LINES } from './pokeyJournal.ts';
import { QUEEN_SMALL as M, QUEEN_SMALL_URL } from './queenSmall.ts';
import { RealPlay } from './realPlay.ts';
import { scenePanels, sceneList, unlockedScenes } from './sceneList.ts';
import { generateStage } from './stageGenerator.ts';
import { builtStageKeys } from './stageManifest.ts';
import { BOSS_STORIES, bossPanels } from './storyBosses.ts';
import { anyCakeEaten, recordCake } from './w5Kit.ts';
import { generateAllLevels, stageDescription } from './worldsData.ts';

const LVL = () => generateAllLevels().find((l) => l.id === '5-10')!;

test('the level the map opens is her parlour, on both settings: no guardian to strike, no arena, and nobody is told to hit anything', () => {
  const l = LVL();
  for (const s of ['normal', 'easy'] as const) {
    const st = generateStage(l, s);
    assert.equal(st.guardian?.cast, 'hostess', s); assert.ok(st.ownLight && st.room); assert.equal(st.gray, undefined); assert.ok(st.endsSelf && !st.collectibles.some((c) => c.type === 'exit_totem'), 'no shrine: it ends with her');
    assert.equal(st.boss ?? null, null); assert.equal(st.arena ?? null, null); assert.ok(st.platforms.every((p) => p.art === 'hidden'), 'no ground of the world\'s own under hers');
    assert.ok(!builtStageKeys(st).some((k) => /lair|boss/.test(k)));
  }
  assert.equal(l.objectiveType, 'boss_lair', "she is still World 5's guardian: its medal, its stars and World 6 hang on that"); assert.equal(l.untimed, true);
  assert.equal(BOSS_DEFS[5], undefined, 'the old fight is gone'); assert.deepEqual(guardianFaults(QUEEN_ROW, BOSS_STORIES[5]), []);
  assert.equal(storyBefore(l, { firstStage: false, worldSeen: true }), 'boss_intro', 'she does speak first');
  const said = [stageDescription(l, 'normal'), goalInfo(l).line, bossSpeaker(l).line, BOSS_TIPS[5], BOSS_STORIES[5].tip, CREATURE_LORE.guardian_5, STAGE_LINES['5-10'], ...BADGES.filter((b) => b.id === 'not_one_crumb').map((b) => b.desc), ...[...BOSS_STORIES[5].intro, ...BOSS_STORIES[5].defeat].map((q) => q.text), ...QUEEN_ROW.words.map((w) => w.text), bossPanels(5, 'defeat', 'Tarantula Queen')[0].chapter ?? '', ...sceneList().filter((q) => q.id === 'beaten5').flatMap((q) => [q.title, q.hint])];
  assert.equal(bossSpeaker(l).line, BOSS_DOT_LINE[5]);
  for (const t of said) { assert.equal(typeof t, 'string'); assert.doesNotMatch(t, /\b(punch|hit|dodge|fight|beat|beaten|victory|falls)\b/i, t); }
});

test('won, the save opens World 6', () => {
  const open = unlockedScenes({ cleared: new Set(['5-9', '5-10']), memories: [], gateFound: false, thornHeart: false }).map((e) => e.id); assert.ok(open.includes('beaten5') && open.includes('open6'));
});

test('in the real game her card stands over the last picture, ANOTHER CUP? and her name, and only then is the level won, once', () => {
  const r = new RealPlay('5-10', 1), e = r.e as unknown as { pieces: Array<{ kind: string }>; fightWon: boolean }, q = e.pieces.find((k) => k.kind === 'guardian') as unknown as GuardianPiece, g = q.g;
  for (let i = 0; i < 30; i++) r.frame({});
  assert.equal(e.fightWon, false); assert.equal(q.endCard(), null);
  // (the rounds are teaToy.test.ts's: here each is given as won, by its own doors)
  let cards = 0;
  for (let i = 0; i < 30 * 90 && !e.fightWon; i++) { if (g.part === 'plays') g.have = g.need; r.frame({}); const c = q.endCard(); if (c && !e.fightWon) { cards++; assert.deepEqual([c.big, c.small], ['ANOTHER CUP?', 'Tarantula Queen']); } }
  assert.ok(e.fightWon, `${g.part} ${g.i}`); assert.ok(cards > 60, `${cards} frames of the card`);
  const seen: number[] = []; const f = new RealPlay('5-10', 1), h = f.e as unknown as { pieces: Array<{ kind: string }>; callbacks: { onVictory(s: number): void } }, u = h.pieces.find((k) => k.kind === 'guardian') as unknown as GuardianPiece; h.callbacks.onVictory = (n) => { seen.push(n); };
  for (let i = 0; i < 30 * 95; i++) { if (u.g.part === 'plays') u.g.have = u.g.need; f.frame({}); } assert.deepEqual(seen, [3], 'won once, three stars with every heart');
});

test('the cup she pours him at the end is hers to give: the medal for a World 5 without a crumb is still his', () => {
  const G = globalThis as unknown as { localStorage?: unknown }, was = Object.getOwnPropertyDescriptor(G, 'localStorage'), m = new Map<string, string>(); Object.defineProperty(G, 'localStorage', { configurable: true, value: { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) } });
  try {
    recordCake('5-1'); assert.equal(anyCakeEaten(), true, 'the record is kept here'); m.clear();
    const r = new RealPlay('5-10', 1), e = r.e as unknown as { pieces: Array<{ kind: string }>; fightWon: boolean }, g = (e.pieces.find((k) => k.kind === 'guardian') as unknown as GuardianPiece).g; for (let i = 0; i < 30 * 95 && !e.fightWon; i++) { if (g.part === 'plays') g.have = g.need; r.frame({}); }
    assert.ok(e.fightWon); assert.equal(anyCakeEaten(), false);
  } finally { if (was) Object.defineProperty(G, 'localStorage', was); else delete G.localStorage; }
});

test('on the drawn buttons, upright, his feet stand over the top of Kick, on every size of phone', () => {
  const step = (GameEngine.prototype as unknown as { updateCamera: (dt: number) => void }).updateCamera;
  setControlStyle('pad');
  try {
    for (const [w, h] of [[320, 568], [360, 640], [375, 667], [390, 844], [412, 915]]) {
      const kick = h - 2.45 * Math.max(54, Math.min(80, 0.15 * h)) - 10, r = new RealPlay('5-10', 1), e = r.e as unknown as { camera: { y: number }; zoom: number; applyZoom: () => void; input: { touchesDown: number } };
      Object.assign(e, { viewCssW: w, viewCssH: h, introT: 99 }); e.applyZoom();
      for (let i = 0; i < 150; i++) { e.input.touchesDown = 1; r.frame({}); step.call(e, 1 / 30); }
      assert.ok((r.p.y - e.camera.y) * e.zoom <= kick, `${w} x ${h}: his feet at ${((r.p.y - e.camera.y) * e.zoom).toFixed(0)}, Kick from ${kick.toFixed(0)}`);
    }
  } finally { setControlStyle('screen'); }
});

// ── the story's ──
type Cast = { kind?: string; world?: number; silhouette?: boolean; beaten?: boolean; angry?: boolean };
const hers = (panel: { scene: unknown }): Cast[] => (panel.scene as { actors: Cast[] }).actors.filter((a) => a.kind === 'boss' && a.world === 5);
test('she is there before and after, and she is never dizzy: after her level she smiles, her iron still on her', () => {
  for (const kind of ['intro', 'defeat'] as const) { const P = bossPanels(5, kind, 'Tarantula Queen'); assert.ok(P.length > 1); for (const p of P) { const h = hers(p); assert.equal(h.length, 1, p.text); assert.equal(!!h[0].beaten, kind === 'defeat', p.text); } }
  const art = readFileSync(new URL('./storyArt.ts', import.meta.url), 'utf8'); assert.equal(art.match(/a\.beaten && !NOT_DIZZY\.has\(a\.world \?\? 1\)/g)?.length, 2, 'the tilt and the stars both ask');
});
test('nobody has met her before her own talk: till then the story shows her shadow or nothing', () => {
  const cx = { bossName: () => 'x', finds: [], thornHeart: false } as unknown as Parameters<typeof scenePanels>[1]; let met = false;
  for (const s of sceneList()) { if (s.id === 'boss5' || s.id === 'beaten5') { met = true; break; } for (const p of scenePanels(s, cx)) for (const h of hers(p)) assert.equal(h.silhouette, true, `${s.id}: ${p.text}`); }
  assert.ok(met);
});
test('her pictures lie inside their sheet, her crest is her own face, and the old sheets are in no build', () => {
  assert.ok(existsSync(fileURLToPath(QUEEN_SMALL_URL))); for (const k of ['calm', 'polite', 'after', 'face'] as const) assert.ok(M[k].x + M[k].w <= M.w && M[k].y + M[k].h <= M.h, k); for (const k of ['calm', 'polite', 'after'] as const) assert.ok(M[k].h - M[k].footY <= 8, k);
  assert.equal(CRESTS['5'].url, QUEEN_SMALL_URL); for (const f of ['queen-anim.webp', 'queen-atlas.webp']) assert.ok(!existsSync(new URL(`../assets/enemies/${f}`, import.meta.url)), f);
});
