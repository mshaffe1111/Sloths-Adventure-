/** 8-1 in its place in the game: what must stay true of it, whatever is changed (ENG-W5T). Its leaves, its shadow and the way they play: sunLeaves.test.ts */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { getStageClue } from '../components/stageClue.ts';
import { setDifficulty } from './difficulty.ts';
import { sunPaintLayout } from './direct/sunHarness.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { LEVEL_81, WALK_81 } from './direct/level81.ts';
import { LAMP_LINE, THROW_LINE, type SunPiece } from './pieces/sunPiece.ts';
type TipsLine = NonNullable<ReturnType<typeof engineGuideLine>>;
import { RealPlay } from './realPlay.ts';
import type { StageStats } from './badges.ts';
import { clearFlag, flagFor } from './flagResume.ts';
import { asNativeApp, run, step } from './saveEngineHarness.ts';
import { stageBackdropStem } from './stageBackdrops.ts';
import { engineGuideLine } from './dotLines.ts';
import { helpAllows } from './dotGuideHelp.ts';
import { withRun } from './playRecords.ts';
import { hurtLine, stageLine, waysideApplies } from './wayside.ts';

const BOTH = ['normal', 'easy'] as const;
const open = (s: (typeof BOTH)[number]) => { setDifficulty(s); const r = new RealPlay('8-1', 1), e = r.e as unknown as { pieces: Array<{ kind: string }>; callbacks: { onVictory(stars: number, t: number, q: number): void; onStageStats?(s: StageStats): void }; currentStage: { config: { timeLimit: number; objectiveType: string; worldIndex: number; miniIndex: number }; enemies: unknown[]; collectibles: Array<{ type: string }>; gray?: unknown } }; return { r, e, P: e.pieces.find((q) => q.kind === 'sun') as unknown as SunPiece }; };

test('the game plays the painted one under its own number, on both settings: no gray, no animals, no clock, nothing counted', () => {
  assert.equal(DIRECT_LEVELS['8-1'], LEVEL_81);
  for (const s of BOTH) {
    const L = LEVEL_81.layouts[0][s]; assert.deepEqual({ ...L, beats: L.beats.map(({ says: _says, ...b }) => b) }, { ...sunPaintLayout(s), lean: true }); const { e, P } = open(s), st = e.currentStage;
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
test('its words: Pokey says one line on the way, his own, on the long bough before the first great trunk; none of the wayside\'s; nothing hurts him there, so nobody says he is hurt', () => {
  assert.ok(waysideApplies({ worldIndex: 8, miniIndex: 1 })); assert.equal(stageLine(8, 1), undefined); assert.ok(hurtLine(8, 1), 'the world has such lines');
  assert.equal(WALK_81, "I'm not running. This is walking, with a reason.");
  for (const s of BOTH) {
    const b = LEVEL_81.layouts[0][s].beats[0], T = b.sun!.trees, says = b.says!; assert.equal(says.length, 1); const q = says[0]; assert.deepEqual([q.text, q.story], [WALK_81, 'Pokey']);
    const on = b.floors!.find((f) => q.x > f.x0 && q.x < f.x1 && T.some((t) => t.trunk && t.vine && t.y === f.y && t.x < f.x1 && t.x > f.x0))!; assert.ok(on && on.x1 - q.x > 550, 'a run and a breath of bough after it'); assert.ok(q.passX! > on.x1);
  }
});
test('nothing in it can take a heart, on either setting: he falls at every tree of it, and in the way out, with nothing to keep him from harm, and is back near where he was', () => {
  for (const s of BOTH) {
    const { r, P } = open(s), T = P.sun.row.trees, O = P.sun.row.last!.out!, hp = r.p.hp; r.safe = false;
    const falls = (x: number, y: number, plant = false) => { r.p.x = x; r.p.y = y; r.p.vx = 0; r.p.vy = 300; r.p.grounded = false; r.p.invincibleTimer = 0; for (let i = 0; i < 30 * 7; i++) { r.frame({}); if (plant && i === 60) { r.p.invincibleTimer = 0; (r.e as unknown as { damagePlayer(n: number, x: number): void }).damagePlayer(1, x); } } };
    for (let i = 1; i < T.length; i++) { P.sun.reach(i); const next = T[i + 1]; for (const k of [0.3, 0.5, 0.75]) { falls(next ? T[i].x + (next.x - T[i].x) * k : T[i].x + 480 + 700 * k, T[i].y + 150); const at = T[P.sun.tree]; assert.equal(r.p.hp, hp, `${s}, tree ${i}: a fall takes no heart`); assert.ok(P.sun.tree >= i && r.p.grounded && [at.y, at.ground ?? at.y, T[P.sun.tree - 1]?.ground ?? at.y].some((y) => Math.abs(r.p.y - y) < 8), `${s}, tree ${i}, ${k}: the fall ends on his tree or the ground under it: ${Math.round(r.p.y - at.y)}, tree ${P.sun.tree}`); } }
    for (let x = O.low[0].x0 + 60; x < O.door.x; x += 260) { falls(x, O.low[0].y - 500); assert.equal(r.p.hp, hp, 'nor in the way out'); assert.ok(r.p.grounded && r.p.y <= O.low[0].y + 8, `and there a floor is under ${Math.round(x)}`); }
    falls(T.at(-1)!.x, T.at(-1)!.y - 40, true); assert.equal(r.p.hp, hp - 1, 'and this test would have seen one: a sure hurt shows');
  }
});
test('two flags, and the phone closes the game at each: he goes on there, the shadow and the light as they belong to that tree, the leaf he stood by and his petals still his; on both settings', () => {
  for (const s of BOTH) {
    setDifficulty(s); asNativeApp(true);
    try {
      for (const k of [0, 1]) {
        clearFlag(); const a = run('8-1', 1), P = a.e.pieces.find((q: { kind: string }) => q.kind === 'sun') as SunPiece, F = a.e.currentStage.checkpoints as Array<{ x: number; y: number; reached: boolean }>, T = P.sun.row.trees; assert.equal(F.length, 2); a.e.start(); a.e.isRunning = true;
        const stand = (e: typeof a.e, x: number, y: number) => { Object.assign(e.player, { x, y, vx: 0, vy: 0, grounded: true }); }, tree = k ? T.findIndex((t, i) => T[i - 1]?.rest) : T.findIndex((t) => t.wakes);
        // (before the flag: the tied leaf at the second one, and two petals)
        if (k) { stand(a.e, P.sun.row.find!.x, P.sun.row.find!.y); step(a, 4); } P.has.add(0); P.has.add(1001); P.sun.reach(tree);
        stand(a.e, F[k].x, F[k].y); step(a, 3); const kept = flagFor('8-1')!; assert.ok(kept && Math.abs(kept.x - F[k].x) < 2, `${s}, flag ${k + 1} is kept`); a.e.isRunning = false;
        // the app is gone; he opens the game again and enters the level
        const b = run('8-1', 1), Q = b.e.pieces.find((q: { kind: string }) => q.kind === 'sun') as SunPiece; b.e.start(); assert.ok(Math.abs(b.e.player.x - F[k].x) < 50 && Math.abs(b.e.player.y - F[k].y) < 8, 'he is at his flag'); assert.equal(Q.sun.tree, tree, 'and that is his tree');
        assert.deepEqual([...Q.has], [0, 1001]); assert.equal(Q.star, k === 1, 'the leaf he stood by is still his');
        // he does nothing for 5 s, and beside him runs a game nobody closed: at the first flag he has just come to his tree, at the second he has just fallen there. The shadow and every leaf are the same
        const c = run('8-1', 1), R = c.e.pieces.find((q: { kind: string }) => q.kind === 'sun') as SunPiece; clearFlag(); c.e.isRunning = true; stand(c.e, F[k].x, F[k].y); if (k) { R.sun.reach(tree + 1); R.sun.returns(tree); } else R.sun.reach(tree);
        step(b, 30 * 5); step(c, 30 * 5); assert.ok(Math.abs(Q.sun.foot - R.sun.foot) < 12, `${s}, flag ${k + 1}: the shadow ${Math.round(Q.sun.foot)}, in the other ${Math.round(R.sun.foot)}`); assert.deepEqual(Q.sun.leaves.map((l) => l.is), R.sun.leaves.map((l) => l.is));
        if (k) assert.ok(Q.sun.holds(Q.sun.row.leaves.findIndex((l) => l.of === tree)), 'and the climb\'s first leaf is open');
        assert.equal(b.e.lives, a.e.lives); b.e.stop();
      }
    } finally { asNativeApp(false); clearFlag(); setDifficulty('normal'); }
  }
});
test('no card may lie on a leaf he has yet to choose from, nor on its petal: the guide is told of every open one ahead on this tree and the next, and of none behind him', () => {
  const { r, P } = open('normal'), T = P.sun.row.trees, i = 12; P.sun.reach(i); r.p.x = T[i].x; r.p.y = T[i].y; for (let k = 0; k < 5; k++) r.frame({});
  const out: Array<{ x0: number; y0: number; x1: number; y1: number }> = []; P.guideWants(out); const ahead = P.sun.leaves.filter((l) => l.row.of === i && l.is !== 'shut'); assert.ok(ahead.length >= 3);
  for (const l of ahead) assert.ok(out.some((b) => b.x0 < l.row.x - 40 && b.x1 > l.row.x + 40 && b.y0 <= l.row.y - (l.row.petal ? 70 : 10) && b.y1 > l.row.y), `the leaf ${Math.round(l.row.x - T[i].x)} along`);
  assert.ok(out.every((b) => b.x1 > r.p.x - 60));
});
test('Dot\'s help is heard on Normal too, whose own setting lets only a struggle through: at the throw\'s lesson, in the tower, and at night (SCOUT-W6, 12-26: three lines nobody on Normal ever got)', () => {
  /** he is put on tree `i` (or on the way out), and `plays`; every line the piece sends for help meanwhile, as the card gets it */
  const heard = (plays: (q: ReturnType<typeof open>, T: SunPiece['sun']['row']['trees']) => void): TipsLine[] => {
    const q = open('normal'), out: TipsLine[] = [], cb = q.e.callbacks as unknown as { onGuide?: (text: string, s: number, passed?: boolean, o?: object) => void }, was = cb.onGuide;
    cb.onGuide = (text, s, passed, o = {}) => { was?.(text, s, passed, o); const l = text && !passed && (o as { lost?: unknown }).lost ? engineGuideLine(text, '8-1', { dot: true, ms: s * 1000, ...o }) : null; if (l) out.push(l); };
    plays(q, q.P.sun.row.trees); return out;
  };
  const lesson = heard(({ r, P }, T) => { const k = T.findIndex((t) => t.throws); P.sun.reach(k); r.p.x = T[k].x + 330; r.p.y = T[k].ground!; for (let t = 0; t < 300; t++) r.frame({ right: true, press: t % 36 === 20, jump: t % 36 >= 20 && t % 36 < 32 }); });
  const tower = heard(({ r, P }, T) => { const k = T.findIndex((t, i) => !!t.lean && P.sun.row.leaves.some((l, n) => l.of === i && P.sun.needs(n))), n = P.sun.row.leaves.findIndex((l, i) => l.of === k && P.sun.needs(i)), L = P.sun.row.leaves[n]; P.sun.reach(k); for (let i = 0; i < 4; i++) { P.sun.again(); Object.assign(r.p, { x: L.x, y: L.y, vx: 0, vy: 0 }); for (let t = 0; t < 4; t++) r.frame({}); for (let t = 0; t < 110; t++) r.frame({ press: t === 0, jump: t < 8, left: t > 4 }); } });
  const night = heard(({ r, P }, T) => { const O = P.sun.row.last!.out!, up = P.sun.row.leaves.findIndex((l) => l.lamp && l.x > O.boughs[0].x1), L = P.sun.row.leaves[up]; P.sun.reach(T.length - 1); P.sun.last!.out = 5; P.sun.last!.at = P.sun.last!.n; Object.assign(r.p, { x: O.boughs[0].x0 + 60, y: O.boughs[0].y, vx: 0, vy: 0 }); for (let i = 0; i < 3; i++) { for (let t = 0; t < 40; t++) r.frame({}); Object.assign(P.sun.leaves[up], { is: 'open', t: 0 }); Object.assign(r.p, { x: L.x, y: L.y, vx: 0, vy: 0 }); for (let t = 0; t < 4; t++) r.frame({}); for (let t = 0; t < 60; t++) r.frame({ right: t < 20 }); } });
  for (const [where, lines, text] of [['the lesson', lesson, THROW_LINE.text], ['the tower', tower, THROW_LINE.text], ['the night', night, LAMP_LINE.text]] as const) { const l = lines.find((q) => q.text === text); assert.ok(l, `${where}: she says it`); assert.ok(helpAllows(l, 'reminders', new Set()), `${where}: and Normal lets it through`); assert.ok(!helpAllows({ ...l, help: undefined }, 'reminders', new Set()), 'planted: not known for help, it is dropped'); }
});
test('who falls in it has fallen, as its report says it: no heart, no life, and yet no clean run in the journal; who does not fall has one', () => {
  const play = (falls: number) => { const { r, e, P } = open('normal'), T = P.sun.row.trees; r.safe = false; P.sun.reach(12); for (let i = 0; i < falls; i++) { r.p.x = T[12].x + 300; r.p.y = T[12].y + 150; r.p.vy = 300; r.p.grounded = false; for (let t = 0; t < 120; t++) r.frame({}); } const s = (e as unknown as { buildStats(win: boolean, stars: number): StageStats }).buildStats(true, 2); return { s, first: withRun(null, s, { finds: [], medals: [], now: 1e12 }).first! }; };
  const fell = play(2), whole = play(0); assert.deepEqual([fell.s.livesLost, fell.s.heartsLost, fell.first.ff], [0, 0, 2]); assert.equal(whole.first.ff, undefined);
});
