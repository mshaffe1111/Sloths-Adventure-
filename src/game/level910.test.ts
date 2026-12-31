/** 9-10, FOR VISITORS, IN ITS PLACE (direct/level910.ts, drakeCast.ts; ENG-W5F): what happens in his hall is drakeWall.test.ts; here, that the map opens it, that nobody is told to hit anybody, and how the story has him after it and later. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CRESTS } from '../components/icons/crests.ts';
import { goalInfo } from '../components/hud/goalInfo.ts';
import { storyBefore } from '../components/screenFlow.ts';
import { NOT_DIZZY } from './bossArt.ts';
import { BOSS_DEFS, BOSS_TIPS } from './bossDefs.ts';
import { CREATURE_LORE } from './creatureLore.ts';
import { DRAKE_ROW } from './direct/level910.ts';
import { DRAKE_CUP_URL, DRAKE_SITS_URL, DRAKE_SMALL as M } from './drakeSmall.ts';
import { setControlStyle } from './controlPrefs.ts';
import { GameEngine } from './engine.ts';
import { guardianFaults } from './guardian.ts';
import type { GuardianPiece } from './pieces/guardianPiece.ts';
import { RealPlay } from './realPlay.ts';
import { scenePanels, sceneList, unlockedScenes } from './sceneList.ts';
import { generateStage } from './stageGenerator.ts';
import { builtStageKeys } from './stageManifest.ts';
import { BOSS_STORIES, bossPanels, bossSpeaksFirst } from './storyBosses.ts';
import { generateAllLevels, stageDescription } from './worldsData.ts';

/** (as artCutin.test.ts) */
function webpSize(path: string): { w: number; h: number } {
  const b = readFileSync(path);
  assert.equal(b.toString('ascii', 0, 4), 'RIFF');
  assert.equal(b.toString('ascii', 8, 12), 'WEBP');
  const kind = b.toString('ascii', 12, 16);
  if (kind === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  if (kind === 'VP8L') {
    const v = b.readUInt32LE(21);
    return { w: 1 + (v & 0x3fff), h: 1 + ((v >> 14) & 0x3fff) };
  }
  return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
}

const LVL = () => generateAllLevels().find((l) => l.id === '9-10')!;

test('the level the map opens is his hall, on both settings: no guardian to strike, no arena, and nobody is told to hit anybody', () => {
  const l = LVL();
  for (const s of ['normal', 'easy'] as const) {
    const st = generateStage(l, s);
    assert.equal(st.guardian?.cast, 'magmaDrake', s); assert.ok(st.ownLight && st.room); assert.equal(st.gray, undefined); assert.ok(st.endsSelf && !st.collectibles.some((q) => q.type === 'exit_totem'), 'it ends by itself: no shrine');
    assert.equal(st.boss ?? null, null); assert.equal(st.arena ?? null, null); assert.ok(st.platforms.every((p) => p.art === 'hidden'), 'no ground of the world\'s own under his');
    assert.ok(!builtStageKeys(st).some((k) => /lair|boss/.test(k)), builtStageKeys(st).join());
  }
  assert.equal(l.objectiveType, 'boss_lair', "he is still World 9's guardian: its medal, its stars and World 10 hang on that"); assert.equal(l.untimed, true);
  assert.equal(BOSS_DEFS[9], undefined, 'the old fight is gone'); assert.deepEqual(guardianFaults(DRAKE_ROW, BOSS_STORIES[9]), []);
  assert.equal(stageDescription(l, 'normal'), 'Pay the Drake a visit.'); assert.equal(goalInfo(l).line, 'This stage: pay the Drake a\u00a0visit');
  const said = [stageDescription(l, 'normal'), goalInfo(l).line, BOSS_TIPS[9], BOSS_STORIES[9].tip, CREATURE_LORE.guardian_9, ...BOSS_STORIES[9].defeat.map((q) => q.text), ...DRAKE_ROW.words.filter((w) => w.who !== 'Dot').map((w) => w.text), bossPanels(9, 'defeat', 'Magma Drake')[0].chapter ?? '', ...sceneList().filter((q) => q.id === 'beaten9').flatMap((q) => [q.title, q.hint])];
  for (const t of said) assert.doesNotMatch(t, /\b(punch|hit|dodge|fight|beat|beaten|victory|falls)\b/i, t);
});

test('nobody talks before it: the level opens on "There is nobody here."; and no page of scenes offers a talk that never plays', () => {
  assert.equal(bossSpeaksFirst({ worldIndex: 9 }), false); assert.equal(storyBefore(LVL(), { firstStage: false, worldSeen: true }), null); assert.equal(DRAKE_ROW.words[0].text, 'There is nobody here.');
  const ids = sceneList().map((e) => e.id); assert.ok(!ids.includes('boss9') && ids.includes('beaten9') && ids.includes('boss10'));
});

test('what he says is said once: no line of the talk after it is in the level, and the other way round; and nothing he used to say there is lost', () => {
  const level = DRAKE_ROW.words.map((w) => w.text), after = BOSS_STORIES[9].defeat.map((q) => q.text); for (const t of after) assert.ok(!level.includes(t), t);
  const all = [...level, ...after].join(' | '); for (const t of ['You came.', 'I am to burn you.', 'I have lost my place.', 'It starts with "I am to burn you." You did that part.', 'What is that? On your wrist. It glows. Is it for me?', 'A hundred years I kept that going.', 'the first visitor puts it out.', 'You sound terrible.', 'Bring tea. Two cups.', 'Maybe. If you tidy.', 'Before I say something nice.']) assert.ok(all.includes(t), t);
});

test('won, the save opens World 10', () => {
  const open = unlockedScenes({ cleared: new Set(['9-9', '9-10']), memories: [], gateFound: false, thornHeart: false }).map((e) => e.id); assert.ok(open.includes('beaten9') && open.includes('open10'));
});

test('in the real game his card stands over the last picture, WELCOME and his name, and only then is the level won, once', () => {
  const r = new RealPlay('9-10', 1), e = r.e as unknown as { pieces: Array<{ kind: string }>; fightWon: boolean; runScore: number }, q = e.pieces.find((k) => k.kind === 'guardian') as unknown as GuardianPiece, g = q.g;
  for (let i = 0; i < 30; i++) r.frame({});
  assert.equal(e.fightWon, false); assert.equal(q.endCard(), null);
  // (the three rounds are drakeWall.test.ts's: here each is given as won, by its own doors)
  let cards = 0;
  for (let i = 0; i < 30 * 130 && !e.fightWon; i++) { if (g.part === 'plays') g.have = g.need; r.frame({}); const c = q.endCard(); if (c && !e.fightWon) { cards++; assert.deepEqual([c.big, c.small], ['WELCOME', 'Magma Drake']); } }
  assert.ok(e.fightWon, `${g.part} ${g.i}`); assert.ok(cards > 60, `${cards} frames of the card`);
});

test('A SAVE FROM THE MIDDLE: a play cut off in round two or three goes on there, in his hall, and is won from there', () => {
  for (const at of [1, 2]) { const r = new RealPlay('9-10', 1), e = r.e as unknown as { pieces: Array<{ kind: string }>; pieceHost: never; fightWon: boolean }, q = e.pieces.find((k) => k.kind === 'guardian') as unknown as GuardianPiece; q.resume(e.pieceHost, [at]); for (let i = 0; i < 60; i++) r.frame({}); assert.equal(q.g.i, at); assert.equal(r.p.hp, r.p.maxHp); for (let i = 0; i < 30 * 130 && !e.fightWon; i++) { if (q.g.part === 'plays') q.g.have = q.g.need; r.frame({}); } assert.ok(e.fightWon, `from round ${at + 1}`); }
});

// ── the story's ──
type Cast = { kind?: string; world?: number; silhouette?: boolean; beaten?: boolean; angry?: boolean };
const his = (panel: { scene: unknown }): Cast[] => (panel.scene as { actors: Cast[] }).actors.filter((a) => a.kind === 'boss' && a.world === 9);
test('after his level he is there with his cup, never dizzy', () => {
  assert.ok(NOT_DIZZY.has(9)); const P = bossPanels(9, 'defeat', 'Magma Drake'); assert.equal(P.length, 3); for (const p of P) { const h = his(p); assert.equal(h.length, 1, p.text); assert.ok(h[0].beaten && !h[0].angry, p.text); }
  const art = readFileSync(new URL('./storyArt.ts', import.meta.url), 'utf8'); assert.equal(art.match(/a\.beaten && !NOT_DIZZY\.has\(a\.world \?\? 1\)/g)?.length, 2, 'the tilt and the stars both ask');
});
test('no scene before his level shows more of him than his shadow', () => {
  const cx = { bossName: () => 'x', finds: [], thornHeart: false } as unknown as Parameters<typeof scenePanels>[1]; let met = false, seen = 0;
  for (const s of sceneList()) { if (s.id === 'beaten9') { met = true; break; } for (const p of scenePanels(s, cx)) for (const h of his(p)) { seen++; assert.equal(h.silhouette, true, `${s.id}: ${p.text}`); } }
  assert.ok(met); assert.ok(seen > 0);
});
test('his pictures are the size they say, his crest is his own face, and the old sheet is in no build', () => {
  for (const [u, k] of [[DRAKE_SITS_URL, 'sits'], [DRAKE_CUP_URL, 'cup']] as const) { assert.deepEqual(webpSize(fileURLToPath(u)), { w: M[k].w, h: M[k].h }); assert.ok(M[k].footY < M[k].h); }
  assert.equal(CRESTS['9'].url, DRAKE_SITS_URL); assert.ok(!existsSync(new URL('../assets/enemies/drake-atlas.webp', import.meta.url)));
});

test('on the drawn buttons, upright, his feet stand over the top of Kick, on every size of phone, on the ground and on the stones', () => {
  const step = (GameEngine.prototype as unknown as { updateCamera: (dt: number) => void }).updateCamera;
  setControlStyle('pad');
  try {
    for (const at of [0, 1]) for (const [w, h] of [[320, 568], [360, 640], [375, 667], [390, 844], [412, 915]]) {
      const kick = h - 2.45 * Math.max(54, Math.min(80, 0.15 * h)) - 10, r = new RealPlay('9-10', 1), e = r.e as unknown as { camera: { y: number }; zoom: number; applyZoom: () => void; input: { touchesDown: number }; pieces: Array<{ kind: string }>; pieceHost: never };
      Object.assign(e, { viewCssW: w, viewCssH: h, introT: 99 }); e.applyZoom(); if (at) (e.pieces.find((k) => k.kind === 'guardian') as unknown as GuardianPiece).resume(e.pieceHost, [at]);
      for (let i = 0; i < 150; i++) { e.input.touchesDown = 1; r.frame({}); step.call(e, 1 / 30); }
      assert.ok((640 - e.camera.y) * e.zoom <= kick, `${w} x ${h}, round ${at + 1}: his floor at ${((640 - e.camera.y) * e.zoom).toFixed(0)}, Kick from ${kick.toFixed(0)}`);
    }
  } finally { setControlStyle('screen'); }
});
