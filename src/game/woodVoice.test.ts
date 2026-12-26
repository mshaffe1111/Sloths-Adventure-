/** WHOEVER SPEAKS, EVERYBODY COMES (woodVoice.ts, pieces/woodVoicePiece.ts; the gray toy of 8-9, ENG-W6BASKET), on the real engine and its toy: what his call does, what Dot's word does, and that it is the place that decides */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { WOOD_ALL_ROW, WOOD_ALL_TOY, WOOD_ONE, WOOD_ONE_ROW, WOOD_TOY, woodAllLayout, woodToyLayout } from './direct/woodVoiceHarness.ts';
import { RealPlay, withFixtureConfig, type Pad } from './realPlay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import type { WoodVoicePiece } from './pieces/woodVoicePiece.ts';

type Setting = 'normal' | 'easy';
function onWood(s: Setting, id: string, f: (q: ReturnType<typeof hand>) => void) {
  setDifficulty(s); DIRECT_LEVELS[WOOD_TOY] = { id: WOOD_TOY, layouts: [{ normal: woodToyLayout('normal'), easy: woodToyLayout('easy') }] }; DIRECT_LEVELS[WOOD_ALL_TOY] = { id: WOOD_ALL_TOY, layouts: [{ normal: woodAllLayout('normal'), easy: woodAllLayout('easy') }] };
  try { withFixtureConfig(threadFixtureLevel(id), () => f(hand(id))); } finally { setDifficulty('normal'); delete DIRECT_LEVELS[WOOD_TOY]; delete DIRECT_LEVELS[WOOD_ALL_TOY]; }
}
function hand(id: string) {
  const r = new RealPlay(id, 1), k = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'woodVoice') as unknown as WoodVoicePiece, W = k.wood; r.safe = false;
  const f = (p: Pad = {}) => r.frame(p), wait = (s: number) => { for (let i = 0; i < s * 30; i++) f(); }, tap = () => { f({ punch: true }); wait(0.2); }, until = (g: () => boolean, p: Pad = {}, s = 12) => { for (let i = 0; i < s * 30 && !g(); i++) f(p); return g(); };
  const to = (x: number) => until(() => Math.abs(r.p.x - x) < 10, { right: r.p.x < x, left: r.p.x > x });
  /** a hop, or a hop and a second one at its top; down again */
  const hop = (n: 1 | 2, each: () => void = () => {}) => { f({ jump: true, press: true }); for (let i = 0; i < 8; i++) f({ jump: true }); if (n > 1) { f({ jump: true, press: true }); for (let i = 0; i < 8; i++) f({ jump: true }); } until(() => { each(); return r.p.grounded; }); f(); };
  return { r, k, W, f, wait, tap, until, to, hop, did: (w: string) => k.log.filter((e) => e.what === w).length };
}
const W1 = WOOD_ONE, M = W1.logs[0], F = W1.floor, STEP = W1.step, FAR = W1.logs[1] + 640;
/** the little one sits at `kidAt` on the ground, he stands at (x, y), calls, and is gone at once, far off: how it went for the little one within six seconds */
function call(q: ReturnType<typeof hand>, kidAt: number, x: number, y: number) {
  Object.assign(q.W.kids[0], { x: kidAt, y: F, mode: 'sits', leaf: 1 }); q.r.stand(x, y); q.wait(0.25); const n = q.W.caught; q.tap(); for (let i = 0; i < 180; i++) { q.r.stand(FAR, F); q.f(); } return { caught: q.W.caught - n, x: q.W.kids[0].x };
}
for (const s of ['normal', 'easy'] as const) {
  test(`${s}: a tap is his call: who hears it runs to that place and sits; nobody follows by himself, out of hearing nobody stirs, and no arm goes up`, () => onWood(s, WOOD_TOY, (q) => {
    const kid = q.W.kids[0]; q.to(640); q.wait(1); assert.equal(kid.x, WOOD_ONE_ROW.kids[0].x); q.f({ punch: true }); for (let i = 0; i < 6; i++) { q.f(); assert.ok(!q.r.p.punching && !q.r.p.kicking); } const at = q.r.p.x; q.to(800); q.wait(2); assert.ok(kid.mode === 'sits' && Math.abs(kid.x - at) < 40, `${kid.x} ${at}`);
    q.r.stand(kid.x + 540, F); q.tap(); q.wait(1); assert.equal(kid.mode, 'sits'); assert.equal(q.did('call'), 2);
  }));
  test(`${s}: a hop is quiet, a second hop is not, nor is a drop off a branch: she stirs as he falls, and says the word as he lands; and she carries further than he does`, () => onWood(s, WOOD_TOY, (q) => {
    q.to(640); let most = 0; const f0 = () => { most = Math.max(most, q.W.stirs); }; q.hop(1, f0); assert.ok(most > 0.6 && most < 1, `on the first hop she only stirs: ${most.toFixed(2)}`); assert.equal(q.did('word'), 0); most = 0; q.hop(2, f0); assert.ok(most === 1 && q.did('word') === 1);
    q.r.stand(W1.far[0] + 20, W1.up); q.until(() => q.r.p.grounded && q.r.p.y === F, { left: true }); q.f(); assert.equal(q.did('word'), 2);
    q.r.stand(W1.far[1] - 20, W1.up); q.until(() => q.r.p.y > W1.up && q.r.p.grounded, { right: true }); assert.ok(q.r.p.y === STEP, `the step takes him: ${q.r.p.y}`); q.wait(0.2); q.until(() => q.r.p.y === F, { right: true }); q.f(); assert.equal(q.did('word'), 2, 'down by the step it is quiet');
  }));
  test(`${s}: the place decides: called on the ground it is taken and set down on its last leaf; under the step, and through the empty log, it is not; right over the moth's own bed it is, as the moth comes home`, () => onWood(s, WOOD_TOY, (q) => {
    q.W.speak(-9000, 0, true); const rest = () => q.until(() => q.W.moths[0].at === 'home'), low = call(q, M - 480, M - 300, F); assert.equal(low.caught, 1); assert.equal(low.x, WOOD_ONE_ROW.leaves[1].x); rest();
    const step = call(q, M - 480, M - 150, STEP); assert.equal(step.caught, 0); assert.ok(Math.abs(step.x - M + 150) < 40); rest();
    const through = call(q, step.x, M + 165, W1.up); assert.equal(through.caught, 0); assert.ok(through.x > M + 130, `${through.x}`); rest(); assert.equal(q.W.caught, 1); assert.equal(call(q, M + 380, M, W1.up).caught, 1);
  }));
  test(`${s}: the first time he sits up on something she says it in her sleep, by herself, once: the moth comes up to him and shoves him off, the little one below is left alone, and nothing is lost`, () => onWood(s, WOOD_TOY, (q) => {
    Object.assign(q.W.kids[0], { x: M - 520, leaf: 1 }); q.r.stand(M - 150, STEP); q.wait(4); assert.equal(q.did('word'), 1); assert.ok(q.did('shoved') > 0 && q.r.p.hp > 0); assert.equal(q.W.caught, 0); assert.ok(Math.abs(q.W.kids[0].x - M + 150) < 40); q.until(() => q.W.moths[0].at === 'home'); q.r.stand(M - 150, STEP); q.wait(3); assert.equal(q.did('word'), 1);
  }));
  test(`${s}: a moth on their road sleeps there for good, and he does not get by it on the ground`, () => onWood(s, WOOD_TOY, (q) => { q.r.stand(M - 420, F); q.wait(20); assert.equal(q.W.moths[0].at, 'home'); q.until(() => false, { right: true }, 3); assert.ok(q.r.p.x < M && q.did('shoved') > 0); }));
  test(`${s}: the night bloom: with a thumb on it he hangs, and they go over him, all three, the slow one too, the moth over his head; let go too soon, and who is on him is back on his leaf; and it holds nobody up without him`, () => onWood(s, WOOD_ALL_TOY, (q) => {
    const B = WOOD_ALL_ROW.bloom!, kids = q.W.kids, put = () => kids.forEach((k, i) => Object.assign(k, { x: B.x - 355 - 30 * i, to: B.x - 355, y: F, mode: 'sits', leaf: 4 })), hang = () => { q.r.stand(B.hole[0] - 28, F); q.f({ right: true, jump: true, press: true }); assert.ok(q.until(() => !!q.W.hang, { right: true, jump: true }, 1), 'he catches it'); }, call = () => { q.f({ right: true, punch: true }); };
    put(); q.r.stand(B.x - 235, F); q.tap(); q.wait(2); assert.ok(kids.every((k) => k.x < B.hole[0]), 'no way over by themselves');
    put(); hang(); call(); q.until(() => kids.some((k) => k.x > B.hole[0] + 50), { right: true }); q.wait(0.8); assert.ok(!q.W.hang && q.did('dropped') > 0 && kids.every((k) => k.x < B.hole[0])); q.wait(3);
    put(); hang(); call(); const n = q.did('dropped'), sh = q.did('shoved'); assert.ok(q.until(() => kids.every((k) => k.x > B.hole[1] || k.mode === 'home'), { right: true }, 7)); assert.ok(q.k.log.some((e) => e.what === 'lands' && Math.abs(e.x - B.x) < 12 && e.y < B.y), 'the moth sat on the bloom'); assert.equal(q.did('shoved'), sh); q.until(() => q.r.p.grounded); assert.ok(q.r.p.x > B.hole[1] && q.did('dropped') === n, 'and he swings across after them'); q.until(() => kids.every((k) => k.mode === 'home')); assert.equal(q.did('home'), 3);
  }));
}
