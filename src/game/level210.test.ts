/** 2-10, THE FERRY IN THE LEVEL'S PLACE (direct/level210.ts, DIRECT-64): what happens on his back is ferry.test.ts; here, that the map opens it, that nobody is fought in it, that every word of Dot's is one the frame lets through, and how it ends. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { BOSS_DOT_LINE, bossSpeaker } from '../components/BossCards.tsx';
import { storyBefore } from '../components/screenFlow.ts';
import { goalInfo } from '../components/hud/goalInfo.ts';
import { BOSS_DEFS, BOSS_TIPS } from './bossDefs.ts';
import { bossCardLine } from './bossCardLines.ts';
import { setControlStyle } from './controlPrefs.ts';
import { setDifficulty } from './difficulty.ts';
import { CREATURE_LORE } from './creatureLore.ts';
import { FERRY_GUARDIAN } from './direct/level210.ts';
import { GameEngine } from './engine.ts';
import { guardianFaults } from './guardian.ts';
import { validateStage } from './levelCheck.ts';
import type { FerryPiece } from './pieces/ferryPiece.ts';
import { RealPlay } from './realPlay.ts';
import { sceneList, unlockedScenes } from './sceneList.ts';
import { generateStage } from './stageGenerator.ts';
import { builtStageKeys } from './stageManifest.ts';
import { BOSS_STORIES, bossPanels } from './storyBosses.ts';
import { generateAllLevels, stageDescription } from './worldsData.ts';

const LVL = () => generateAllLevels().find((l) => l.id === '2-10')!;
const open = () => { const r = new RealPlay('2-10', 1), e = r.e as unknown as { pieces: Array<{ kind: string }>; fightWon: boolean; pieceHost: unknown; camera: { x: number; y: number; viewportWidth: number }; zoom: number; applyZoom(): void; input: { touchesDown: number } }; return { r, e, q: e.pieces.find((k) => k.kind === 'guardian') as unknown as FerryPiece }; };

test('the level the map opens is his back in the river, on both settings: no guardian to strike, no arena, no old lair, and nobody is told to hit anything', () => {
  const l = LVL();
  for (const s of ['normal', 'easy'] as const) {
    const st = generateStage(l, s); assert.equal(st.ferry?.row.guardian.cast, 'ferryman', s); assert.ok(st.ferry?.row.painted); assert.equal(st.gray, undefined); assert.equal(st.boss ?? null, null); assert.equal(st.arena ?? null, null); assert.ok(!builtStageKeys(st).some((k) => /lair|boss/.test(k)), builtStageKeys(st).join());
  }
  assert.equal(l.objectiveType, 'boss_lair', "it is still World 2's guardian: its medal, its stars and World 3 hang on that"); assert.equal(BOSS_DEFS[2], undefined, 'the old fight is gone');
  assert.equal(storyBefore(l, { firstStage: false, worldSeen: true }), 'boss_intro', 'he does speak first');
  const said = [stageDescription(l, 'normal'), goalInfo(l).line, bossSpeaker(l).line, bossCardLine(2).text, BOSS_STORIES[2].tip, BOSS_TIPS[2], CREATURE_LORE.guardian_2, bossPanels(2, 'defeat', 'Crocus Rex')[0].chapter ?? '', ...FERRY_GUARDIAN.words.map((w) => w.text), ...sceneList().filter((q) => q.id === 'beaten2').flatMap((q) => [q.title, q.hint])];
  assert.ok(said.length > 25); assert.equal(bossSpeaker(l).line, BOSS_DOT_LINE[2]); assert.equal(bossCardLine(2).text, BOSS_DOT_LINE[2]);
  for (const t of said) assert.doesNotMatch(t, /\b(punch|hit|dodge|fight|beat|beaten|victory|falls)\b/i, t);
  assert.ok(unlockedScenes({ cleared: new Set(['2-9', '2-10']), memories: [], gateFound: false, thornHeart: false }).map((e) => e.id).includes('beaten2'));
});

test('his row has no fault, his line is said once, and every word of Dot\'s is one of the row: said past the frame it is never on the screen (12-30: six of them were not)', () => {
  assert.deepEqual(guardianFaults(FERRY_GUARDIAN, BOSS_STORIES[2]), []); assert.doesNotMatch(readFileSync(new URL('./pieces/ferryPiece.ts', import.meta.url), 'utf8'), /host\.says/);
  // (a name the piece calls is a word of the row, and none waits for a name nobody calls)
  const called = new Set([...readFileSync(new URL('./pieces/ferryPiece.ts', import.meta.url), 'utf8').matchAll(/cues\.push\('(\w+)'\)/g)].map((m) => m[1])), rows = FERRY_GUARDIAN.words.filter((w) => w.when === 'cue').map((w) => w.cue!); assert.deepEqual([...called].sort(), [...rows].sort()); assert.equal(rows.length, 7);
  assert.ok(readdirSync(new URL('./direct/', import.meta.url)).includes('level210.ts'));
});

test('he walks from the first step: nothing in the level stands in his way to the back (the exit stood by the start, and held him fast in the real game alone)', () => {
  const { r, q } = open(); for (let i = 0; i < 30 * 12 && !q.f.count.first; i++) r.frame({ right: true }); assert.ok(q.f.count.first > 0, `${r.p.x}`); for (let i = 0; i < 30; i++) r.frame({ right: true }); assert.ok(r.p.x > q.laid.row.x - 200, `${r.p.x}`);
});

test('the real level is won by who knows it, on both settings: three rounds, his own end, then the card, and only then the level', () => {
  for (const set of ['normal', 'easy'] as const) {
    setDifficulty(set); const r = new RealPlay('2-10', 1), e = r.e as unknown as { pieces: Array<{ kind: string }>; fightWon: boolean }, q = e.pieces.find((k) => k.kind === 'guardian') as unknown as FerryPiece; let card = 0, t = 0;
    for (; t < 30 * 200 && !e.fightWon; t++) { const p = r.p, d = (q as unknown as { cast: { knows(g: unknown, him: unknown): { goes?: number } } }).cast.knows(q.g, { x: p.x, y: p.y, vx: p.vx, vy: p.vy, grounded: p.grounded, facing: p.facing, thumb: true, pushes: 0 }); if (q.endCard()) card++; r.frame({ ...((d.goes ?? 0) > 0 ? { right: true } : {}), ...((d.goes ?? 0) < 0 ? { left: true } : {}) } as Parameters<typeof r.frame>[0]); }
    assert.ok(e.fightWon, `${set}: ${q.g.i} ${q.g.part}`); assert.ok(card > 60, `the card stood for ${card} frames`); assert.equal(q.g.i, 2); assert.equal(q.g.need, set === 'normal' ? 3 : 2);
  } setDifficulty('normal');
});

test('on the drawn buttons, upright, his feet stand over the top of Kick in every round, on every size of phone', () => {
  const step = (GameEngine.prototype as unknown as { updateCamera: (dt: number) => void }).updateCamera; setControlStyle('pad');
  try {
    for (const [w, h] of [[320, 568], [360, 640], [375, 667], [390, 844], [412, 915]]) {
      const kick = h - 2.45 * Math.max(54, Math.min(80, 0.15 * h)) - 10, { r, e, q } = open(); Object.assign(e, { viewCssW: w, viewCssH: h, introT: 99 }); e.applyZoom();
      for (const n of [0, 1, 2]) {
        if (n) q.resume(e.pieceHost as never, [n]);
        for (let i = 0; i < 100; i++) { e.input.touchesDown = 1; r.frame(q.f.s(r.p.x) < -40 ? { right: true } : {}); step.call(e, 1 / 30); }
        assert.ok((r.p.y - e.camera.y) * e.zoom <= kick, `${w} x ${h}, round ${n + 1}: his feet at ${((r.p.y - e.camera.y) * e.zoom).toFixed(0)}, Kick from ${kick.toFixed(0)}`);
      }
    }
  } finally { setControlStyle('screen'); }
});
test('THE LEVEL CHECK knows who carries him over: the far bank is reached on his back, and without him it is not (ENG-W6MUD, 12-30)', () => {
  const l = LVL(); assert.equal(stageDescription(l, 'normal'), 'Ride him across the river.');
  for (const s of ['normal', 'easy'] as const) { const st = generateStage(l, s); assert.deepEqual(validateStage(st).errors, [], s); assert.ok(validateStage({ ...st, ferry: undefined }).errors.some((e) => /^exit platform \d+ is not reachable$/.test(e)), `${s}: no back, no way over`); }
});
test('ONLY WHAT IS PAINTED GROWS ON THE TWO BANKS, on both settings: drawn stones and mushrooms made nine colour runs in the one frame the far bank came into the picture (the draw check, ENG-W5H, 12-30)', () => {
  for (const s of ['normal', 'easy'] as const) assert.deepEqual(generateStage(LVL(), s).grows, ['pflower', 'pplant'], s);
});
