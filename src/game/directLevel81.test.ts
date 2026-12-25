/** 8-1 in its place in the game: what must stay true of it, whatever is changed (ENG-W5T). Its leaves, its shadow and the way they play: sunLeaves.test.ts */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { getStageClue } from '../components/stageClue.ts';
import { setDifficulty } from './difficulty.ts';
import { sunPaintLayout } from './direct/sunHarness.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { LEVEL_81 } from './direct/level81.ts';
import type { SunPiece } from './pieces/sunPiece.ts';
import { RealPlay } from './realPlay.ts';
import type { StageStats } from './badges.ts';
import { stageBackdropStem } from './stageBackdrops.ts';
import { hurtLine, stageLine, waysideApplies } from './wayside.ts';

const BOTH = ['normal', 'easy'] as const;
const open = (s: (typeof BOTH)[number]) => { setDifficulty(s); const r = new RealPlay('8-1', 1), e = r.e as unknown as { pieces: Array<{ kind: string }>; callbacks: { onVictory(stars: number, t: number, q: number): void; onStageStats?(s: StageStats): void }; currentStage: { config: { timeLimit: number; objectiveType: string; worldIndex: number; miniIndex: number }; enemies: unknown[]; collectibles: Array<{ type: string }>; gray?: unknown } }; return { r, e, P: e.pieces.find((q) => q.kind === 'sun') as unknown as SunPiece }; };

test('the game plays the painted one under its own number, on both settings: no gray, no animals, no clock, nothing counted', () => {
  assert.equal(DIRECT_LEVELS['8-1'], LEVEL_81);
  for (const s of BOTH) {
    assert.deepEqual(LEVEL_81.layouts[0][s], { ...sunPaintLayout(s), lean: true }); const { e, P } = open(s), st = e.currentStage;
    assert.ok(P && P.ownAir, 'its piece, and in paint'); assert.equal(st.gray, undefined); assert.equal(st.enemies.length, 0); assert.deepEqual(st.collectibles.map((q) => q.type), ['exit_totem']); assert.equal(st.config.timeLimit, 0); assert.equal(st.config.objectiveType, 'sprint');
  }
  assert.equal(stageBackdropStem('8-1'), 'w8sunset', 'it begins in the last light');
});

/** he is at the door with his lights; `found`: he has stood by the tied leaf */
function end(found: boolean): { stars: number; told?: StageStats } {
  const { r, e, P } = open('normal'); let stars = 0, told: StageStats | undefined; const was = e.callbacks.onVictory; e.callbacks.onVictory = (n, t, q) => { stars ||= n; was?.(n, t, q); }; e.callbacks.onStageStats = (q) => { told = q; };
  const X = P.sun.row.find!, D = P.sun.row.last!.out!.door; if (found) { r.p.x = X.x; r.p.y = X.y; for (let i = 0; i < 6; i++) r.frame({}); }
  P.sun.reach(P.sun.row.trees.length - 1); r.p.x = D.x - 150; r.p.y = D.y; for (let i = 0; i < 30 * 40 && !stars; i++) r.frame({ right: r.p.x < D.x - 4 }); return { stars, told };
}
test('the shrine ends it, and the third star is for standing by the leaf somebody tied back; who ran past it reads a line about it', () => {
  const past = end(false), was = end(true); assert.equal(past.stars, 2); assert.equal(was.stars, 3);
  const said = getStageClue('8-1', 2), usual = getStageClue('8-1', 3); assert.notEqual(said.text, usual.text); assert.equal(said.text, "Somebody tied a leaf open, up high. I'd love to know who.", 'the lead\'s words, 12-25: curious, never cross'); assert.equal(getStageClue('8-2', 2), getStageClue('8-2', 3), 'a level with no such line keeps its clue');
});
test('its words: Pokey says one line on the way, halfway; nothing hurts him there, so nobody says he is hurt', () => {
  assert.ok(waysideApplies({ worldIndex: 8, miniIndex: 1 })); const l = stageLine(8, 1)!; assert.equal(l.who, 'Pokey'); assert.equal(l.at, 'half'); assert.ok(hurtLine(8, 1), 'the world has such lines');
});
test('nothing in it can take a heart, on either setting: he falls at every tree of it, and in the way out, with nothing to keep him from harm, and is back near where he was', () => {
  for (const s of BOTH) {
    const { r, P } = open(s), T = P.sun.row.trees, O = P.sun.row.last!.out!, hp = r.p.hp; r.safe = false;
    const falls = (x: number, y: number, plant = false) => { r.p.x = x; r.p.y = y; r.p.vx = 0; r.p.vy = 300; r.p.grounded = false; r.p.invincibleTimer = 0; for (let i = 0; i < 30 * 7; i++) { r.frame({}); if (plant && i === 60) { r.p.invincibleTimer = 0; (r.e as unknown as { damagePlayer(n: number, x: number): void }).damagePlayer(1, x); } } };
    for (let i = 1; i < T.length; i++) { P.sun.reach(i); const next = T[i + 1]; falls(next ? (T[i].x + next.x) / 2 : T[i].x + 520, T[i].y + 150); assert.equal(r.p.hp, hp, `${s}, tree ${i}: a fall takes no heart`); assert.equal(P.sun.tree >= i, true); }
    falls(O.low[0].x0 + 900, O.low[0].y - 40); assert.equal(r.p.hp, hp, 'nor in the way out');
    falls(T.at(-1)!.x, T.at(-1)!.y - 40, true); assert.equal(r.p.hp, hp - 1, 'and this test would have seen one: a sure hurt shows');
  }
});
