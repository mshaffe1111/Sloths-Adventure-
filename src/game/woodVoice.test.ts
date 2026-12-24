/** WHOEVER SPEAKS, EVERYBODY COMES (woodVoice.ts, pieces/woodVoicePiece.ts; the gray toy of 8-9, ENG-W6BASKET), on the real engine and its toy: what his call does, what Dot's word does, and that it is the place that decides */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { WOOD_ONE, WOOD_ONE_ROW, WOOD_TOY, woodToyLayout } from './direct/woodVoiceHarness.ts';
import { RealPlay, withFixtureConfig, type Pad } from './realPlay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import type { WoodVoicePiece } from './pieces/woodVoicePiece.ts';

type Setting = 'normal' | 'easy';
function onWood(s: Setting, f: (q: ReturnType<typeof hand>) => void) {
  setDifficulty(s); DIRECT_LEVELS[WOOD_TOY] = { id: WOOD_TOY, layouts: [{ normal: woodToyLayout('normal'), easy: woodToyLayout('easy') }] };
  try { withFixtureConfig(threadFixtureLevel(WOOD_TOY), () => f(hand())); } finally { setDifficulty('normal'); delete DIRECT_LEVELS[WOOD_TOY]; }
}
function hand() {
  const r = new RealPlay(WOOD_TOY, 1), k = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'woodVoice') as unknown as WoodVoicePiece, W = k.wood; r.safe = false;
  const f = (p: Pad = {}) => r.frame(p), wait = (s: number) => { for (let i = 0; i < s * 30; i++) f(); }, tap = () => { f({ punch: true }); wait(0.2); }, until = (g: () => boolean, p: Pad = {}, s = 12) => { for (let i = 0; i < s * 30 && !g(); i++) f(p); return g(); };
  const to = (x: number) => until(() => Math.abs(r.p.x - x) < 10, { right: r.p.x < x, left: r.p.x > x });
  /** a hop, or a hop and a second one at its top; down again */
  const hop = (n: 1 | 2) => { f({ jump: true, press: true }); for (let i = 0; i < 8; i++) f({ jump: true }); if (n > 1) { f({ jump: true, press: true }); for (let i = 0; i < 8; i++) f({ jump: true }); } until(() => r.p.grounded); f(); };
  return { r, k, W, f, wait, tap, until, to, hop, did: (w: string) => k.log.filter((e) => e.what === w).length };
}
const W1 = WOOD_ONE, M = W1.logs[0], F = W1.floor, STEP = F - 95;
/** the little one sits at x on the ground, he stands at (x, y), and calls: how it went for the little one within six seconds. `off`: he is gone from there at once, on sound ground far off */
function call(q: ReturnType<typeof hand>, kidAt: number, x: number, y: number) {
  Object.assign(q.W.kids[0], { x: kidAt, y: F, mode: 'sits', leaf: 1 }); q.r.stand(x, y); q.wait(0.4); const n = q.W.caught; q.tap(); q.wait(0.2); q.r.stand(3000, F - 700); q.r.p.vy = 0; for (let i = 0; i < 180; i++) { q.r.stand(3080, F); q.f(); } return { caught: q.W.caught - n, x: q.W.kids[0].x };
}
for (const s of ['normal', 'easy'] as const) {
  test(`${s}: a tap is his call: who hears it runs to that place and sits; nobody follows by himself, out of hearing nobody stirs, and no arm goes up`, () => onWood(s, (q) => {
    const kid = q.W.kids[0]; q.to(700); q.wait(1); assert.equal(kid.x, WOOD_ONE_ROW.kids[0].x); q.f({ punch: true }); for (let i = 0; i < 6; i++) { q.f(); assert.ok(!q.r.p.punching && !q.r.p.kicking); } const at = q.r.p.x; q.to(900); q.wait(2); assert.ok(kid.mode === 'sits' && Math.abs(kid.x - at) < 40, `${kid.x} ${at}`);
    q.r.stand(kid.x + 660, F); q.tap(); q.wait(1); assert.equal(kid.mode, 'sits'); assert.equal(q.did('call'), 2);
  }));
  test(`${s}: a hop is quiet, a second hop is not, nor is a drop off a branch: Dot says the word, and she carries where he does not`, () => onWood(s, (q) => {
    q.to(700); q.hop(1); q.hop(1); assert.equal(q.did('word'), 0); q.hop(2); assert.equal(q.did('word'), 1); q.r.stand(W1.far[0] + 20, W1.up); q.until(() => q.r.p.grounded && q.r.p.y === F, { left: true }); q.f(); assert.equal(q.did('word'), 2);
    q.r.stand(W1.branch[1] - 20, W1.up); q.until(() => q.r.p.y > W1.up && q.r.p.grounded, { right: true }); assert.ok(q.r.p.y === STEP, `the step takes him: ${q.r.p.y}`); q.wait(0.2); q.until(() => q.r.p.y === F, { right: true }); assert.equal(q.did('word'), 2, 'down by the step it is quiet');
  }));
  test(`${s}: the place decides: called on the ground it is taken, under the step and through the empty log it is not; and it is set down on its last leaf`, () => onWood(s, (q) => {
    const low = call(q, M - 480, M - 300, F); assert.equal(low.caught, 1); assert.equal(low.x, WOOD_ONE_ROW.leaves[1].x); q.until(() => q.W.moths[0].at === 'home');
    const step = call(q, M - 480, M - W1.before, STEP); assert.equal(step.caught, 0); assert.ok(Math.abs(step.x - M + W1.before) < 40); q.until(() => q.W.moths[0].at === 'home');
    const through = call(q, step.x, W1.branch[0] + 65, W1.up); assert.equal(through.caught, 0); assert.ok(through.x > M + 150, `${through.x}`);
  }));
  test(`${s}: a moth on their road sleeps there for good, and he does not get by it on the ground; where it comes down on him it shoves him off, and nothing is lost`, () => onWood(s, (q) => {
    q.r.stand(M - 420, F); q.wait(20); assert.equal(q.W.moths[0].at, 'home'); q.until(() => false, { right: true }, 3); assert.ok(q.r.p.x < M && q.did('shoved') > 0); q.r.stand(M - W1.before, STEP); q.tap(); q.wait(3); assert.ok(q.did('shoved') > 1 && q.r.p.hp > 0);
  }));
}
