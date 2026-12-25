/** WHOEVER SPEAKS, EVERYBODY COMES (woodVoice.ts, pieces/woodVoicePiece.ts; the gray toy of 8-9, ENG-W6BASKET), on the real engine and its toy: what his call does, what Dot's word does, and that it is the place that decides */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { DOOR_SAYS, PLACE, WOOD_FULL, WOOD_FULL_ROW, WOOD_FULL_TOY, woodFullLayout, WOOD_ALL_ROW, WOOD_ALL_TOY, WOOD_ONE, WOOD_ONE_ROW, WOOD_LAST, WOOD_LAST_ROW, WOOD_LAST_TOY, WOOD_SLEEP, WOOD_SLEEP_TOY, woodAllLayout, woodLastLayout, woodSleepLayout } from './direct/woodVoiceHarness.ts';
import { RealPlay, withFixtureConfig, type Pad } from './realPlay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import { FIRST, WOOD } from './woodVoice.ts';
import type { WoodVoicePiece } from './pieces/woodVoicePiece.ts';

type Setting = 'normal' | 'easy';
/** the whole wood as far as the far branch, with one little one and its two moths */
const ONE = 'one';
function onWood(s: Setting, id: string, f: (q: ReturnType<typeof hand>) => void) {
  setDifficulty(s); DIRECT_LEVELS[WOOD_ALL_TOY] = { id: WOOD_ALL_TOY, layouts: [{ normal: woodAllLayout('normal'), easy: woodAllLayout('easy') }] }; DIRECT_LEVELS[WOOD_SLEEP_TOY] = { id: WOOD_SLEEP_TOY, layouts: [{ normal: woodSleepLayout('normal'), easy: woodSleepLayout('easy') }] }; DIRECT_LEVELS[WOOD_LAST_TOY] = { id: WOOD_LAST_TOY, layouts: [{ normal: woodLastLayout('normal'), easy: woodLastLayout('easy') }] }; DIRECT_LEVELS[WOOD_FULL_TOY] = { id: WOOD_FULL_TOY, layouts: [{ normal: woodFullLayout('normal'), easy: woodFullLayout('easy') }] };
  const at = id === ONE ? WOOD_ALL_TOY : id; try { withFixtureConfig(threadFixtureLevel(at), () => f(hand(at, id === ONE))); } finally { setDifficulty('normal'); delete DIRECT_LEVELS[WOOD_ALL_TOY]; delete DIRECT_LEVELS[WOOD_SLEEP_TOY]; delete DIRECT_LEVELS[WOOD_LAST_TOY]; delete DIRECT_LEVELS[WOOD_FULL_TOY]; }
}
function hand(id: string, one = false) {
  const r = new RealPlay(id, 1), k = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'woodVoice') as unknown as WoodVoicePiece, W = k.wood; r.safe = false; if (one) { W.kids.length = 1; W.moths.length = 2; } W.kids.forEach((k) => { k.seen = 9; }); // (he has met them all)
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
  test(`${s}: a tap is his call: who hears it runs to that place and sits; nobody follows by himself, out of hearing nobody stirs, and no arm goes up`, () => onWood(s, ONE, (q) => {
    const kid = q.W.kids[0]; q.to(520); q.wait(1); assert.equal(kid.x, WOOD_ONE_ROW.kids[0].x); q.f({ punch: true }); for (let i = 0; i < 6; i++) { q.f(); assert.ok(!q.r.p.punching && !q.r.p.kicking); } const at = q.r.p.x; q.to(800); q.wait(2); assert.ok(kid.mode === 'sits' && kid.x > at && kid.x - at < 60, `${kid.x} ${at}`) /* (the first call: past him and on his far side, 12-24) */;
    q.r.stand(kid.x + 540, F); q.tap(); q.wait(1); assert.equal(kid.mode, 'sits'); assert.equal(q.did('call'), 2);
  }));
  // (changed to the ruling of 12-24, 7:05 PM: a loud landing on the ground called the moths, and three players lost little ones to a call they had not made)
  test(`${s}: down on the ground she only mumbles, however loudly he lands, and nobody stirs, little one or moth; up on a bough a second hop wakes her, quick or late, her feather is up before it, and she carries further than he does`, () => onWood(s, ONE, (q) => {
    const kid = q.W.kids[0], m = q.W.moths[0]; let most = 0, warned = 0; const f0 = () => { most = Math.max(most, q.W.stirs); if (q.W.warns(q.r.p)) warned++; };
    q.to(1000); Object.assign(kid, { x: 900, to: 900 }); q.hop(1, f0); q.wait(0.5); q.hop(2, f0); q.wait(0.5); q.hop(2, f0); assert.equal(q.did('mumbles'), 2, `on the ground: ${q.did('mumbles')}`); q.r.stand(W1.far[0] + 15, W1.up); q.until(() => q.r.p.grounded && q.r.p.y === F, { left: true }); q.wait(2);
    assert.equal(q.did('mumbles'), 3, 'off the branch too'); assert.equal(q.did('word'), 0); assert.ok(kid.mode === 'sits' && kid.x === 900 && m.at === 'home' && q.did('feelers') === 0, 'nobody stirs'); assert.equal(warned, 0);
    const mid = (W1.far[0] + W1.far[1]) / 2; q.r.stand(mid, W1.up); q.wait(1.4); assert.equal(q.did('word'), 0, 'she waits: he may call first (READ-1, 12-24)'); q.wait(0.6); assert.equal(q.did('word'), 1, 'the first time up there, in her sleep'); q.r.stand(900, F); q.wait(4); q.r.stand(mid, W1.up); q.wait(0.3);
    most = 0; q.hop(1, f0); assert.ok(warned === 0 && most > 0.6 && most < 1, `on the first hop she only stirs: ${most.toFixed(2)}`); assert.equal(q.did('word'), 1); Object.assign(kid, { x: mid - 700, to: mid - 700, mode: 'sits' }); q.hop(2, f0); assert.equal(q.did('word'), 2, `on the bough: ${q.did('word')} ${q.did('mumbles')} ${q.r.p.x},${q.r.p.y}`); assert.ok(warned >= 9, `her feather is up well before he comes down: ${warned}`); assert.equal(kid.mode, 'comes', 'further than his own voice goes');
    // (a late second flick brings him down softly, and wakes her all the same: over the gap that is what brings them)
    q.r.stand(900, F); q.wait(4); q.r.stand(mid, W1.up); q.wait(0.3); q.f({ jump: true, press: true }); for (let i = 0; i < 8; i++) q.f({ jump: true }); q.until(() => q.r.p.vy > 250); q.f({ jump: true, press: true }); let v = 0; q.until(() => { v = Math.max(v, q.r.p.vy); return q.r.p.grounded; }); q.f(); assert.ok(v < 690, `soft: ${v}`); assert.equal(q.did('word'), 3);
  }));
  test(`${s}: the very first call, wherever he makes it: the little one ends nearer the door than it began, and it is in the picture as he starts`, () => {
    for (const x of [0, 60, 100, 160, 260, 400, 560]) onWood(s, WOOD_ALL_TOY, (q) => { const k = q.W.kids[0], from = k.x; if (!x) q.until(() => false, { left: true }, 1.5); else if (x > 60) q.r.stand(x, F); else q.r.stand(75, F); q.wait(0.2); q.tap(); q.wait(4); assert.ok(k.x > from, `called at ${Math.round(q.r.p.x)}: ${from} to ${k.x}`); });
    onWood(s, WOOD_ALL_TOY, (q) => assert.ok(q.r.p.x > q.W.kids[0].x && q.r.p.x - q.W.kids[0].x < 110, 'close behind him'));
  });
  test(`${s}: the place decides: called on the ground it is taken and set down on its last leaf; under the step, and through the empty log, it is not; right over the moth's own bed it is, as the moth comes home`, () => onWood(s, ONE, (q) => {
    q.W.speak(-9000, 0, true); const rest = () => q.until(() => q.W.moths[0].at === 'home'), low = call(q, M - 480, M - 300, F); assert.equal(low.caught, 1); assert.equal(low.x, WOOD_ONE_ROW.leaves[1].x); rest();
    const step = call(q, M - 480, M - 150, STEP); assert.equal(step.caught, 0); assert.ok(Math.abs(step.x - M + 150) < 40, `${step.x - M + 150}`); rest();
    const through = call(q, step.x, M + 165, W1.up); assert.equal(through.caught, 0); assert.ok(through.x > M + 130, `${through.x}`); rest(); assert.equal(q.W.caught, 1); assert.equal(call(q, M + 380, M, W1.up).caught, 1);
  }));
  test(`${s}: the first time he sits up on something she says it in her sleep, by herself, once: the moth comes up to him and shoves him off, the little one below is left alone, and nothing is lost`, () => onWood(s, ONE, (q) => {
    Object.assign(q.W.kids[0], { x: M - 520, leaf: 1 }); q.r.stand(M - 150, STEP); q.wait(4); assert.equal(q.did('word'), 1); assert.ok(q.did('shoved') > 0 && q.r.p.hp > 0); assert.equal(q.W.caught, 0); assert.ok(Math.abs(q.W.kids[0].x - M + 150) < 40); q.until(() => q.W.moths[0].at === 'home'); q.r.stand(M - 150, STEP); q.wait(3); assert.equal(q.did('word'), 1);
  }));
  test(`${s}: over the gap to the far branch: two flicks reach it, quick or late, from near the edge or a step before it, and each time she says her word up there; and who comes over by one quiet hop hears it the first time all the same`, () => onWood(s, ONE, (q) => {
    q.W.moths.forEach((m) => { m.row = { ...m.row, x: -4000 }; m.x = -4000; }); const edge = W1.logs[1] + PLACE.half;
    q.r.stand(W1.far[0] + 40, W1.up); q.wait(2); assert.equal(q.did('word'), 1, 'in her sleep'); q.wait(2); q.r.stand(edge - 60, W1.up); q.wait(0.3); q.r.stand(W1.far[0] + 40, W1.up); q.wait(1); assert.equal(q.did('word'), 1, 'once');
    for (const short of [8, 18, 30]) for (const second of [4, 7, 10, 14, 18]) {
      const n = q.did('word'); q.r.stand(edge - 110, W1.up); q.until(() => q.r.p.x > edge - short, { right: true }); q.f({ right: true, jump: true, press: true }); for (let i = 1; i < 40 && (i < 3 || !q.r.p.grounded); i++) q.f({ right: true, jump: i < Math.min(8, second - 1) || (i >= second && i < second + 8), press: i === second }); q.f();
      assert.equal(q.r.p.y, W1.up, `second flick ${second} frames on, from ${short} px before the edge: ${q.r.p.x}`); assert.equal(q.did('word'), n + 1);
    }
  }));
  test(`${s}: he misses the far branch and comes down between: from there he gets up on it by the low bough beyond, she calls, and all three come through`, () => onWood(s, WOOD_ALL_TOY, (q) => {
    const step = W1.far[1] + 97; q.W.speak(-9000, 0, true); q.wait(0.5); q.W.kids.forEach((k, i) => Object.assign(k, { x: 2020 - 28 * i, to: 2020, mode: 'sits', leaf: 2, asleep: false })); q.r.stand(2330, F); q.wait(0.5); assert.equal(q.did('word'), 0);
    q.to(step); q.wait(0.3); q.hop(1); assert.equal(q.r.p.y, STEP, 'up on the low bough'); q.f({ left: true, jump: true, press: true }); for (let i = 0; i < 8; i++) q.f({ left: true, jump: true }); q.until(() => q.r.p.grounded, { left: true }, 2); assert.equal(q.r.p.y, W1.up, `and on the far one: ${q.r.p.x}`);
    assert.ok(q.until(() => q.did('word') === 1, {}, 2.2)); q.r.stand(2980, STEP); q.wait(4.5); assert.ok(q.W.kids.every((k) => k.x > W1.far[0]) && q.W.caught === 0, q.W.kids.map((k) => k.mode + Math.round(k.x)).join(' '));
  }));
  test(`${s}: he stands too long where she has spoken and a moth pushes him off the high branch: she sleeps through that fall, and nobody is taken for it; the next loud one counts again`, () => onWood(s, ONE, (q) => {
    q.W.speak(-9000, 0, true); q.wait(0.5); Object.assign(q.W.kids[0], { x: 2020, to: 2020, leaf: 2 }); q.r.stand(W1.far[1] - 40, W1.up); q.wait(0.3); const n = q.did('word'); q.hop(2); assert.equal(q.did('word'), n + 1); assert.ok(q.until(() => q.did('shoved') > 0, {}, 3)); q.until(() => q.r.p.grounded && q.r.p.y > W1.up); q.wait(3); assert.equal(q.did('word'), n + 1, 'she slept through it'); assert.equal(q.W.caught, 0);
    q.until(() => q.W.moths.every((m) => m.at === 'home')); q.r.stand(W1.far[1] - 40, W1.up); q.wait(0.3); q.hop(2); assert.equal(q.did('word'), n + 2);
  }));
  // (changed to the lead's ruling of 12-24, 8:39 PM: a held thumb is what children do; it was "he does not get by it on the ground")
  test(`${s}: a moth on their road sleeps there for good; a thumb held against any but the first, and after the second shove it turns over in its sleep and he is by in four seconds, from both sides; it wakes nobody, takes nobody, and lies there as before when he has gone`, () => onWood(s, ONE, (q) => {
    const M = W1.logs[1], m = q.W.moths[1], kid = q.W.kids[0]; q.W.moths[0].row = { ...q.W.moths[0].row, x: -4000 }; q.W.moths[0].x = -4000; q.r.stand(M - 420, F); q.wait(20); assert.equal(m.at, 'home');
    for (const side of [-1, 1] as const) {
      Object.assign(kid, { x: M + side * 130, to: M + side * 130, y: F, mode: 'sits', leaf: 1 }); q.r.stand(M + side * 90, F); q.wait(0.3); const n = q.did('shoved'), at = q.W.moths.map((z) => z.at), pad: Pad = side < 0 ? { right: true } : { left: true }; q.until(() => q.did('shoved') > n, pad, 1);
      const t0 = q.k.log.length; let i = 0; for (; i < 150 && (q.r.p.x - M) * side > -80; i++) { q.f(pad); assert.equal(m.at, 'home'); } assert.ok(i / 30 <= 4, `by it after ${(i / 30).toFixed(1)} s, at ${q.r.p.x - M}`); assert.equal(q.did('shoved'), n + 2); void t0;
      assert.deepEqual(q.W.moths.map((z) => z.at), at); assert.ok(q.did('caught') === 0 && q.did('feelers') === 0 && kid.mode === 'sits'); q.until(() => Math.abs(q.r.p.x - M) > 200, pad, 2); q.wait(0.5); assert.equal(m.over, false);
    }
    // (one shove, and he waits: that is not in a row. And a call beside it wakes it, turned over or not)
    q.r.stand(M - 90, F); q.wait(3); const n = q.did('shoved'); q.until(() => q.did('shoved') > n, { right: true }, 1); q.wait(3); q.until(() => q.did('shoved') > n + 1, { right: true }, 2); assert.ok(!m.over); q.until(() => m.over, { right: true }, 2); assert.ok(m.over); q.tap(); assert.ok(!m.over && m.at !== 'home');
  }));
  // (the lead's ruling of 12-24, 8:55 PM: the first one teaches the step, and there is nothing there to be shoved by)
  test(`${s}: the first moth sleeps in a low burrow: he does not get in, from neither side, and is not shoved; called from the step it comes up to him, and the little one runs through under him`, () => onWood(s, ONE, (q) => {
    const kid = q.W.kids[0], m = q.W.moths[0], b = WOOD_ONE_ROW.burrows![0]; for (const side of [-1, 1] as const) { q.r.stand(M + side * 220, F); q.until(() => false, side < 0 ? { right: true } : { left: true }, 5); assert.ok((q.r.p.x - M) * side > b.x1 - M, `${q.r.p.x}`); assert.equal(q.r.p.y, F); } assert.equal(q.did('shoved'), 0); assert.equal(m.at, 'home');
    for (const x of [M - 165, M - 150, M - 130]) { q.until(() => m.at === 'home'); q.r.stand(x, STEP); q.wait(0.3); q.tap(); const n = q.did('shoved'); let far = -Infinity; q.until(() => { far = Math.max(far, q.r.p.x); return false; }, {}, 4); assert.ok(q.did('shoved') > n && far < b.x0, `he stays where the moth finds him, and is shoved into the block: ${far}`); }
    Object.assign(kid, { x: 900, to: 900, y: F, mode: 'sits', leaf: 1 }); q.r.stand(M - 150, STEP); q.wait(1.2); q.tap(); q.wait(2); assert.ok(m.y < F - 60 && Math.abs(kid.x - M + 150) < 60, `${m.y} ${kid.x}`); q.until(() => q.r.p.x > M + 150, { right: true, jump: true, press: true }, 3); q.r.stand(M + 170, W1.up); q.tap(); assert.ok(q.until(() => kid.x > b.x1 + 30 && kid.mode === 'sits', {}, 4), `${kid.x}`); assert.equal(q.did('caught'), 0);
  }));
  // (the lead's rulings of 12-24, 8:55 and 9:50 PM: a flick swings him off; and since READ-1 he hangs on by himself, as on every vine: it was "a lift drops him")
  test(`${s}: the flower: he hangs on by himself, ten seconds and more, thumb or no thumb; a flick, sideways or up, swings him off that way and beyond the hole, whatever the other thumb does; the second flick of his jump does not; a pull down drops him, and it does not take him again within a second`, () => onWood(s, WOOD_FULL_TOY, (q) => {
    for (const B of WOOD_FULL_ROW.blooms!) {
      const far = () => q.W.kids.forEach((k) => Object.assign(k, { x: 1800, to: 1800, mode: 'sits', asleep: false })), hang = () => { far(); q.wait(1.2); q.r.stand(B.hole[0] - 90, F); q.until(() => q.r.p.x > B.hole[0] - 26, { right: true }); q.f({ right: true, jump: true, press: true }); assert.ok(q.until(() => !!q.W.hang, { right: true, jump: true }, 1), 'he catches it'); };
      hang(); q.until(() => false, {}, 10); assert.ok(q.W.hang, 'by himself'); q.until(() => false, { hold: true }, 2); q.until(() => false, { left: true }, 1); q.until(() => false, { right: true }, 1); assert.ok(q.W.hang, 'a thumb, still or pushing, changes nothing');
      // (a push is answered: he swings a little that way, stays on, and comes back)
      for (const [way, pad] of [[-1, { left: true }], [1, { right: true }]] as const) { let far = 0; q.until(() => { far = Math.max(far, (q.r.p.x - B.x) * way); return false; }, pad, 0.6); assert.ok(far > 18 && far < 46 && q.W.hang, `he swings ${far}`); q.wait(3); assert.ok(q.W.hang && Math.abs(q.r.p.x - B.x) < 4, `${q.r.p.x - B.x}`); }
      const off = (p: Pad, way: 1 | -1, rest: Pad) => { q.f(p); assert.ok(!q.W.hang, 'off'); let least = Infinity; q.until(() => { least = Math.min(least, F + 1 - q.r.p.y); return q.r.p.grounded; }, rest, 2); assert.ok(q.r.p.y === F && (way > 0 ? q.r.p.x > B.hole[1] + 20 : q.r.p.x < B.hole[0] - 20) && least >= 0, `${way}: ${q.r.p.x},${q.r.p.y}`); q.wait(1.5); assert.ok(!q.W.hang && q.r.p.y === F); };
      off({ kick: 1, hold: true }, 1, { hold: true }); hang(); q.wait(0); q.until(() => false, { hold: true }, 0.7); off({ kick: -1, hold: true }, -1, { hold: true }); hang(); q.until(() => false, { right: true }, 0.7); off({ kick: -1, right: true }, -1, {}); hang(); q.until(() => false, { left: true }, 0.7); off({ jump: true, press: true, left: true }, -1, {}); hang(); q.until(() => false, { hold: true }, 0.7); q.until(() => false, { left: true, hold: true }, 0.1); q.f({}); assert.ok(!q.W.hang, 'the steering thumb brushes the glass and is gone'); q.until(() => q.r.p.grounded); assert.ok(q.r.p.x < B.hole[0]);
      hang(); q.until(() => false, { right: true }, 0.1); q.f({ right: true, jump: true, press: true }); q.until(() => false, { right: true }, 0.4); assert.ok(q.W.hang, 'the second flick of the jump that brought him');
      q.f({ down: true }); assert.ok(!q.W.hang); q.until(() => q.r.p.grounded, {}, 2); assert.ok(q.r.p.y > F); q.wait(1.2); q.r.stand(B.x, q.r.p.y); const n = q.did('hangs'); q.hop(1); q.wait(0.5); q.hop(2); assert.equal(q.did('hangs'), n, 'jumping up out of the hole he is not caught'); hang(); q.wait(0.6); q.f({ down: true }); assert.ok(!q.W.hang); const t = q.r.e.gameTime; q.until(() => q.r.p.grounded, { hold: true }, 2); assert.ok(q.r.p.y > F, 'he drops'); assert.ok(!q.W.hang && q.r.e.gameTime - t < 2);
    }
  }));
  test(`${s}: the night bloom: he hangs, and they go over him, all three, the slow one too, the moth over his head; let go too soon, and who is on him is back on his leaf; and it holds nobody up without him`, () => onWood(s, WOOD_ALL_TOY, (q) => {
    const B = WOOD_ALL_ROW.blooms![0], kids = q.W.kids, put = () => kids.forEach((k, i) => Object.assign(k, { x: B.x - 355 - 30 * i, to: B.x - 355, y: F, mode: 'sits', leaf: 4 })), hang = () => { q.r.stand(B.hole[0] - 28, F); q.f({ right: true, jump: true, press: true }); assert.ok(q.until(() => !!q.W.hang, { right: true, jump: true }, 1), 'he catches it'); }, call = () => { q.f({ right: true, punch: true }); };
    put(); q.r.stand(B.x - 235, F); q.tap(); q.wait(2); assert.ok(kids.every((k) => k.x < B.hole[0]), 'no way over by themselves');
    put(); hang(); call(); q.until(() => kids.some((k) => k.x > B.hole[0] + 50), { right: true }); q.f({ down: true }); q.wait(0.8); assert.ok(!q.W.hang && q.did('dropped') > 0 && kids.every((k) => k.x < B.hole[0])); q.wait(3);
    put(); hang(); call(); const n = q.did('dropped'), sh = q.did('shoved'); assert.ok(q.until(() => kids.every((k) => k.x > B.hole[1] || k.mode === 'home'), { right: true }, 7)); assert.ok(q.k.log.some((e) => e.what === 'lands' && Math.abs(e.x - B.x) < 12 && e.y < B.y), 'the moth sat on the bloom'); assert.equal(q.did('shoved'), sh); q.wait(1); assert.ok(q.W.hang, 'he hangs on'); q.until(() => q.r.p.grounded, { right: true }, 3); assert.ok(q.r.p.x > B.hole[1] && q.did('dropped') === n, 'and he swings across after them'); q.until(() => kids.every((k) => k.mode === 'home')); assert.equal(q.did('home'), 3);
  }));
  test(`${s}: the sleeper: called, she only turns over, and no moth takes her; the others running over her wake her and she comes too; the first time that happens by itself; and she lies on each pillow once`, () => onWood(s, WOOD_SLEEP_TOY, (q) => {
    const [a, b, small] = q.W.kids, P = WOOD_SLEEP.pillow; assert.ok(small.asleep); q.W.moths.forEach((m) => { if (m.row.x < 3000) { m.row = { ...m.row, x: -4000 }; m.x = -4000; } }); q.wait(0.5); // (no moth near: this is about her)
    q.r.stand(1950, F); q.tap(); q.wait(0.1); assert.ok(small.turns > 0); q.wait(0.5); assert.ok(small.trod && small.asleep, 'she has said it, and been run over, before she is up'); q.until(() => !small.asleep, {}, 2); assert.ok(q.did('trodden') === 1 && q.did('wakes') === 1, 'the one beside her runs over her');
    const all = (x: number) => { for (const [i, k] of [a, b, small].entries()) Object.assign(k, { x: x - 30 * i, to: x, y: F, mode: 'sits', asleep: false, leaf: 2 }); };
    all(2700); q.r.stand(WOOD_SLEEP.meet, F); q.tap(); q.wait(4); assert.ok(small.asleep && small.x === P && a.x > P + 60 && b.x > P + 60, `two go on, she does not: ${[a, b, small].map((k) => k.mode + Math.round(k.x) + (k.asleep ? 'z' : '')).join(' ')}`); q.tap(); q.wait(2); assert.ok(small.asleep, 'from there she cannot be woken');
    q.r.stand(P - 130, F); q.tap(); q.wait(3); assert.ok([a, b, small].every((k) => !k.asleep && k.x < P), 'called back over her, all three come'); q.r.stand(WOOD_SLEEP.meet, F); q.tap(); q.wait(4); assert.ok([a, b, small].every((k) => k.x > P + 60), 'and she does not lie down there again');
    // (changed to the lead's ruling of 12-24, 9:25 PM: no pillow between the two moths, there they only got tired: called out from in between, all three come, she too)
    const calls = (s: number) => { q.tap(); q.r.stand(300, F); q.wait(s); }; // (he calls, and is gone from there)
    for (const pause of [0.3, 2, 6]) { const Q = WOOD_SLEEP.mid; [a, b, small].forEach((k, i) => Object.assign(k, { x: WOOD_SLEEP.pair[0] - 150 - 28 * i, to: WOOD_SLEEP.pair[0] - 150, mode: 'sits', asleep: false })); q.W.moths.slice(2, 4).forEach((m) => { m.row = { ...m.row, x: -4000 }; }); q.wait(3); (q.W as unknown as { lain: Set<number> }).lain.clear(); (q.W as unknown as { lain: Set<number> }).lain.add(P);
      q.r.stand(Q, W1.up); calls(0.2); q.until(() => small.mode === 'sits', {}, 5); q.wait(pause); assert.ok(!small.asleep, `they wait together: ${[a, b, small].map((k) => Math.round(k.x))}`); q.r.stand(WOOD_SLEEP.out, W1.up); calls(5); assert.ok([a, b, small].every((k) => !k.asleep && k.x > Q + 200), `after ${pause} s: ${[a, b, small].map((k) => Math.round(k.x))}`); }
    // (a moth right on her takes nobody who sleeps)
    for (const k of [a, b]) Object.assign(k, { x: P + 460, to: P + 460, mode: 'sits' }); Object.assign(small, { x: P, to: P, mode: 'sits', asleep: true, trod: false, since: -1, t: 1 }); const m = q.W.moths[2], n = q.W.caught; Object.assign(m, { x: P, y: F, at: 'home' }); q.wait(1); assert.ok(small.asleep && q.W.caught === n);
    // (he steps on her himself, as she seems to ask: "oof", and she says whose step it must be; every time, a double hop on to her too; she sleeps on)
    { Object.assign(m, { x: -4000 }); const t0 = q.did('trodden'); q.r.stand(P - 90, F); q.until(() => q.r.p.x > P, { right: true }, 2); q.wait(0.3); assert.ok(small.soft > 0 && small.asleep && q.did('trodden') === t0 + 1); q.wait(0.6); assert.ok(small.soft > 0, 'and it can be read'); q.wait(3); assert.equal(q.did('trodden'), t0 + 1, 'once, while he stands there'); q.hop(2); q.wait(0.2); assert.ok(small.soft > 0 && small.asleep && q.did('trodden') === t0 + 2); }
    // (nobody left on her side to run over her: his own steps do)
    a.mode = b.mode = 'home'; Object.assign(m, { x: -4000 }); q.r.stand(P - 100, F); q.until(() => !small.asleep, { right: true }, 1); q.until(() => !small.asleep, {}, 2); assert.ok(!small.asleep);
  }));
  test(`${s}: from the far side of every moth he gets back up to where he must call from, and so he does out of the hole, both ways`, () => onWood(s, WOOD_SLEEP_TOY, (q) => {
    q.W.moths.forEach((m) => { m.row = { ...m.row, x: -4000 }; }); q.W.speak(-4000, 0, true); q.wait(0.5);
    // (from right under the low bough a hop goes up on it, one more to the high one, and along it)
    const hop1 = (d: Pad) => { q.f({ ...d, jump: true, press: true }); for (let n = 0; n < 8; n++) q.f({ ...d, jump: true }); q.until(() => q.r.p.grounded, d, 2); q.until(() => Math.abs(q.r.p.vx) < 20, {}, 1); };
    const back = (step: number, goal: number) => { q.r.stand(step + 90, F); q.to(step); q.wait(0.3); hop1({}); assert.equal(q.r.p.y, STEP, `up on the bough at ${step}: ${q.r.p.x}`); hop1({ left: true }); assert.equal(q.r.p.y, W1.up, `and on the branch: ${q.r.p.x}`); q.to(goal); return q.r.p.y === W1.up; };
    for (const [m, goal] of [[WOOD_ONE.logs[0], WOOD_ONE.logs[0] + PLACE.beyond], [WOOD_SLEEP.pair[1], WOOD_SLEEP.mid]]) assert.ok(back(m + PLACE.down, goal), `back over the moth at ${m}`);
    for (const d of [-1, 1]) { q.r.stand(WOOD_SLEEP.hole[0] - 25, F); q.until(() => q.r.p.y > F, { right: true }, 1); q.until(() => q.r.p.y > F && q.r.p.grounded, {}, 4); q.until(() => Math.abs(q.r.p.vx) < 20); assert.ok(q.r.p.y > F && !q.W.hang); const go = d < 0 ? { left: true } : { right: true }; for (let i = 0; i < 6 && q.r.p.y > F; i++) { q.f({ ...go, jump: true, press: true }); for (let n = 0; n < 8; n++) q.f({ ...go, jump: true }); q.until(() => q.r.p.grounded, go, 2); } assert.ok(q.r.p.y === F, `out of the hole ${d}`); }
  }));
  test(`${s}: nobody goes out by the big door while one is still in the wood: he stops, turns round and calls, once; when they are all home it lets him through`, () => onWood(s, WOOD_ALL_TOY, (q) => {
    const O = WOOD_ALL_ROW.out!; q.r.stand(O - 60, F); assert.ok(q.until(() => q.did('call') === 1, { right: true }, 2)); q.f(); assert.equal(q.r.p.facing, -1); q.until(() => { assert.ok(q.r.p.x < O + 6); return false; }, { right: true }, 2); assert.equal(q.did('call'), 1);
    q.W.kids.forEach((k) => { k.mode = 'home'; }); q.until(() => q.W.moths.at(-1)!.at === 'home'); assert.ok(q.until(() => q.r.p.x > O + 20, { right: true }, 3));
  }));
  test(`${s}: he goes on without them: \"...wait...\", once, and nobody stirs for it; back with them and away again, once more; not while they are running after him`, () => onWood(s, WOOD_ALL_TOY, (q) => {
    q.W.moths.forEach((m) => { m.row = { ...m.row, x: -4000 }; m.x = -4000; }); const kids = q.W.kids; kids.forEach((k, i) => Object.assign(k, { x: 2700 - 28 * i, to: 2700, mode: 'sits' })); q.r.stand(3100, F); q.wait(1); assert.equal(q.did('waits'), 0);
    q.r.stand(3420, F); q.wait(2); assert.equal(q.did('waits'), 1); q.r.stand(4000, F); q.wait(2); assert.equal(q.did('waits'), 1, 'once'); assert.ok(kids.every((k) => k.mode === 'sits') && q.did('feelers') === 0 && (q.k as unknown as { lost: unknown[] }).lost.length === 3);
    q.r.stand(2800, F); q.wait(0.5); q.r.stand(3500, F); q.wait(0.5); assert.equal(q.did('waits'), 2); q.r.stand(2800, F); q.wait(0.5); kids.forEach((k) => Object.assign(k, { mode: 'comes', to: 3500 })); q.r.stand(3500, F); q.wait(0.5); assert.equal(q.did('waits'), 2);
  }));
  test(`${s}: called, and somebody is too far off: the bubble with their faces stands over his head, and does not run out while he is in the air`, () => onWood(s, WOOD_ALL_TOY, (q) => {
    const left = () => (q.k as unknown as { waits: number }).waits; (q.k as unknown as { seen: { x0: number; x1: number } }).seen = { x0: 4000, x1: 4500 }; q.r.stand(4275, F); q.tap(); assert.ok(left() > 1); q.r.stand(4275, F - 300); q.f(); const was = left(); assert.ok(!q.r.p.grounded); for (let i = 0; i < 5; i++) q.f(); assert.equal(left(), was); q.until(() => q.r.p.grounded); q.wait(3); assert.equal(left(), 0);
  }));
  test(`${s}: at its big door the wood says its own words, not another world's`, () => onWood(s, WOOD_FULL_TOY, (q) => {
    const e = q.r.e as unknown as { currentStage: { doorSays?: string }; popups?: unknown }, got: string[] = [], was = (q.r.e as unknown as { addFloatingText(...a: unknown[]): void }).addFloatingText; (q.r.e as unknown as { addFloatingText(...a: unknown[]): void }).addFloatingText = function (this: unknown, ...a: unknown[]) { got.push(`${a[0]} ${a[3]}`); return was.apply(this, a); };
    assert.equal(e.currentStage.doorSays, DOOR_SAYS); assert.ok(DOOR_SAYS.split(' ').length <= 8); q.W.kids.forEach((k) => { k.mode = 'home'; }); q.r.stand(WOOD_FULL_ROW.door.x + 40, F); q.until(() => got.length > 0, { right: true }, 8); assert.deepEqual(got.filter((t) => !/CHECKPOINT/.test(t)), [`${DOOR_SAYS} #fffbe8`]);
  }));
  test(`${s}: the watch handed over: he stands still, and she is asleep on his head in under five seconds, and only then says the first word; who runs, hops or calls at once waits for nobody, and moves from the first moment; it never comes again`, () => {
    const begin = (f: (q: ReturnType<typeof hand>) => void) => onWood(s, WOOD_FULL_TOY, f), said = (q: ReturnType<typeof hand>) => q.W.words.some((w) => w.text === FIRST);
    begin((q) => { assert.ok(q.W.watch); let n = 0; while (q.W.watch && n++ < 300) { assert.ok(!said(q)); q.f(); } assert.ok(n / 30 < 5, `${n / 30}`); q.wait(1); assert.ok(said(q)); assert.equal(q.did('call') + q.did('word'), 0); q.to(700); q.to(184); q.wait(2); assert.equal(q.W.watch, null); });
    for (const [name, p] of [['runs', { right: true }], ['hops', { jump: true, press: true }], ['calls', { punch: true }]] as const) begin((q) => { q.wait(0.4); const x = q.r.p.x; q.f(p); q.until(() => !q.W.watch, name === 'runs' ? p : {}, 2); assert.ok(!q.W.watch, name); if (name === 'runs') assert.ok(q.r.p.x > x + 30); q.wait(0.3); assert.equal(q.did('call'), name === 'calls' ? 1 : 0); });
    // (from the first moment he runs exactly as he does where nobody hands anything over)
    const run = (off: boolean) => { let x = 0; begin((q) => { if (off) q.W.watch = null; for (let i = 0; i < 45; i++) q.f({ right: true }); x = q.r.p.x; }); return x; }; assert.equal(run(false), run(true));
  });
  // (READ-1's finds of 12-24, 9:49 PM)
  test(`${s}: his tap always counts, whatever Dot has just said; and where he has called himself, up on the step, she need not`, () => onWood(s, ONE, (q) => {
    const kid = q.W.kids[0]; q.W.moths.forEach((m) => { m.row = { ...m.row, x: -4000 }; m.x = -4000; }); q.r.stand(1270, STEP); q.until(() => q.did('word') === 1, {}, 3); q.r.stand(1270, STEP); const n = q.did('call'); q.f({ punch: true }); q.wait(0.15); assert.equal(q.did('call'), n + 1); void kid;
  }));
  test(`${s}: called first by him, up on the step, she says nothing there`, () => onWood(s, ONE, (q) => { q.r.stand(1270, STEP); q.wait(0.4); q.tap(); q.wait(4); assert.equal(q.did('word'), 0); }));
  test(`${s}: caught between two moths that have come: each shoves him once at most, and he is out of there in two and a half seconds`, () => onWood(s, WOOD_FULL_TOY, (q) => {
    const [m, n] = [q.W.moths[2], q.W.moths[3]]; for (const pad of [{ right: true }, { left: true }] as Pad[]) { q.r.stand(3890, STEP); q.wait(0.3); [[m, 3810], [n, 3970]].forEach(([k, x]) => Object.assign(k as object, { at: 'looks', t: -3, x, y: STEP })); q.r.stand(3890, F); [m, n].forEach((k) => { k.y = F; }); const c = q.did('shoved'); assert.ok(q.until(() => q.r.p.x > 4060 || q.r.p.x < 3720, pad, 2.5), `${q.r.p.x}`); assert.ok(q.did('shoved') - c <= 1); }
  }));
  test(`${s}: who is taken is set down on the last leaf behind that place, or nearer: never further back than ${WOOD.moth.back} px and a moth's bed; in no hole, under no moth`, () => onWood(s, WOOD_FULL_TOY, (q) => {
    const R = WOOD_FULL_ROW; for (let x = 100; x < R.door.x; x += 10) { const l = q.W.behindOf(x); assert.ok(l.x <= x + 60 && x - l.x <= WOOD.moth.back + 2 * WOOD.moth.off + 20, `${x} -> ${l.x}`); assert.ok(R.moths.every((m) => m.floor !== F || Math.abs(m.x - l.x) >= WOOD.moth.reach + 40), `${x} -> ${l.x}: under a moth`); assert.ok(R.blooms!.every((b) => l.x < b.hole[0] || l.x > b.hole[1]), `${x} -> ${l.x}: in the hole`); }
  }));
  test(`${s}: the bubble shows only who is missing, on the one side where they are; and whoever goes back for one is not told to wait for those who are ahead`, () => onWood(s, WOOD_FULL_TOY, (q) => {
    const [a, b, c] = q.W.kids, lost = () => (q.k as unknown as { lost: typeof a[] }).lost; Object.assign(a, { x: 5230, to: 5230, mode: 'sits', asleep: false }); Object.assign(b, { x: 5258, to: 5258, mode: 'sits', asleep: false }); Object.assign(c, { x: 3700, to: 3700, mode: 'sits', asleep: false }); q.W.moths.forEach((m) => { m.row = { ...m.row, x: -4000 }; m.x = -4000; });
    q.r.stand(5200, F); q.wait(0.3); assert.deepEqual(lost(), [c]); assert.equal(q.did('waits'), 1); q.r.stand(4100, F); q.wait(1); assert.equal(q.did('waits'), 1, 'those ahead of him are not left behind');
  }));
  test(`${s}: Dot says the first word, in her sleep, at most eight words, till he has called; and never again`, () => onWood(s, ONE, (q) => {
    const said = () => q.W.words.some((w) => w.text === FIRST); assert.ok(FIRST.split(/\s+/).length <= 8); q.wait(1); assert.ok(said()); q.wait(20); assert.ok(said()); assert.equal(q.did('word'), 0); q.to(400); assert.ok(said()); q.tap(); q.f(); assert.ok(!said()); q.wait(5); assert.ok(!said());
  }));
  test(`${s}: whom he has not seen yet does not come: \"...hm?\" from where it sits, and no moth finds it at his feet; seen, it comes`, () => onWood(s, WOOD_ALL_TOY, (q) => {
    const k = q.W.kids[1]; k.seen = 0; q.r.stand(k.x - 460, F); q.W.meet(-900, -800, 1); q.tap(); assert.ok(k.mode === 'sits' && k.hm > 0, `${k.mode} ${k.seen}`); q.W.moths.forEach((m) => { m.row = { ...m.row, x: -4000 }; });
    q.W.meet(k.x - 300, k.x + 100, WOOD.word.meets); q.wait(0.4); q.tap(); assert.ok((k.mode as string) === 'comes' || Math.abs(k.x - q.r.p.x) < 60);
  }));
  test(`${s}: the last stretch: the littlest falls asleep on him as he hangs; he calls the two back over her, she wakes, and all go over; without a call it comes to the same, only later; who is on him when he lets go is back on the leaf, and she lies down on him the next time too`, () => onWood(s, WOOD_LAST_TOY, (q) => {
    const B = WOOD_LAST_ROW.blooms![1], [a, b, small] = q.W.kids, kids = q.W.kids, put = () => { (q.W as unknown as { lain: Set<number> }).lain.delete(B.x); kids.forEach((k, i) => Object.assign(k, { x: WOOD_LAST.leaf + 28 - 28 * i, to: WOOD_LAST.leaf, y: F, mode: 'sits', asleep: false, leaf: 6 })); };
    const hang = () => { q.r.stand(B.hole[0] - 90, F); q.until(() => q.r.p.x > B.hole[0] - 26, { right: true }); q.f({ right: true, jump: true, press: true }); assert.ok(q.until(() => !!q.W.hang, { right: true, jump: true }, 1), 'he catches it'); }, hold = (g: () => boolean, n: number) => { const t = q.k.log.length; let i = 0; for (; i < n * 30 && !g(); i++) q.f({ right: true }); void t; assert.ok(g(), kids.map((k) => k.mode + Math.round(k.x) + (k.asleep ? 'z' : '')).join(' ')); return i / 30; }, call = () => q.f({ right: true, punch: true }), over = (k: typeof a) => k.x > B.hole[1] || k.mode === 'home';
    assert.equal(WOOD_LAST_ROW.leaves[6].x, WOOD_LAST.leaf); put(); hang(); call(); let held = hold(() => small.asleep && over(a) && over(b), 6); assert.ok(Math.abs(small.x - B.x) < 12 && q.W.onHim(small), 'she lies on him'); call(); held += hold(() => a.x < B.hole[0] && b.x < B.hole[0] && !small.asleep, 6); call(); held += hold(() => kids.every(over), 6); assert.ok(q.W.hang && held < 13, `a thumb held ${held.toFixed(1)} s`);
    q.f({}); q.until(() => q.r.p.grounded, { right: true }, 3); q.wait(0.3); assert.ok(q.r.p.x > B.hole[1] && q.r.p.y === F, `he swings over after them: ${q.r.p.x},${q.r.p.y}`);
    put(); hang(); held = hold(() => kids.every(over), 34); assert.ok(held > 15, `with no call ${held.toFixed(1)} s`); q.f({}); q.until(() => q.r.p.grounded, { right: true }, 3); q.wait(3);
    put(); hang(); call(); hold(() => small.asleep, 6); q.f({ down: true }); q.f({}); assert.ok(!small.asleep && small.x === WOOD_LAST.leaf && q.did('dropped') > 0); q.until(() => q.r.p.grounded); assert.ok(q.r.p.y > F, 'he is in the hole');
    kids.forEach((k, i) => Object.assign(k, { x: WOOD_LAST.leaf + 28 - 28 * i, to: WOOD_LAST.leaf, y: F, mode: 'sits', asleep: false })); q.wait(1); hang(); call(); hold(() => small.asleep && q.W.onHim(small), 6);
  }));
  test(`${s}: the quiet place: they come to it by themselves and sit in a row; he stands still, and one after another leans on him, and she says something, twice, and it is no call; he goes, and it is over; he may walk straight through`, () => onWood(s, WOOD_FULL_TOY, (q) => {
    const R = WOOD_FULL.rest, kids = q.W.kids; assert.ok(q.W.moths.every((m) => Math.abs(m.row.x - R.x) > WOOD.hears.him && m.row.x > 0), 'no moth hears it there'); kids.forEach((k, i) => Object.assign(k, { x: 2540 - 28 * i, to: 2540, mode: 'sits', asleep: false, leaf: 2 }));
    q.r.stand(R.x0 - 40, F); q.to(R.x + 60); q.wait(0.4); assert.equal(q.did('call'), 0); assert.ok(kids.every((k) => k.mode === 'comes')); assert.ok(q.until(() => kids.some((k) => k.lean), {}, 6)); const first = kids.filter((k) => k.lean).length; assert.ok(q.until(() => kids.every((k) => k.lean), {}, 4)); assert.ok(first < 3, 'one after another');
    q.wait(8); assert.equal(q.did('mumbles'), 2); assert.ok(q.did('feelers') === 0 && q.did('word') === 0); q.to(R.x + 200); assert.ok(kids.every((k) => !k.lean && k.mode === 'sits')); q.wait(12); assert.equal(q.did('mumbles'), 2, 'she says it once');
    kids.forEach((k, i) => Object.assign(k, { x: R.x - 28 * i })); q.r.stand(R.x0 - 40, F); const t = q.until(() => q.r.p.x > R.x1 + 60, { right: true }, 2.5); assert.ok(t, 'straight through');
  }));
  test(`${s}: at the first flower's edge, on the ground, the moth of the last stretch does not hear him; from the flower itself she comes`, () => onWood(s, WOOD_FULL_TOY, (q) => {
    const B = WOOD_FULL_ROW.blooms![0], m = q.W.moths[4]; q.W.moths.slice(0, 4).forEach((k) => { k.row = { ...k.row, x: -4000 }; k.x = -4000; }); for (const x of [B.hole[0] - 25, B.hole[0] - 80]) { q.r.stand(x, F); q.wait(0.4); q.tap(); q.wait(1); assert.equal(m.at, 'home', `${x}`); } q.W.speak(B.x, F, false); assert.equal(m.at, 'feelers');
  }));
  test(`${s}: who is asleep never moves: neither his step, nor his call, nor his standing still in the quiet place beside the pillow brings her a step nearer`, () => onWood(s, WOOD_FULL_TOY, (q) => {
    const [a, b, small] = q.W.kids, P = WOOD_FULL_ROW.pillows![0], R = WOOD_FULL.rest; assert.ok(P - R.x1 < 260, 'she lies near enough'); const put = () => { [a, b].forEach((k, i) => Object.assign(k, { x: P + 170 + 28 * i, to: P + 170 + 28 * i, y: F, mode: 'sits', asleep: false })); Object.assign(small, { x: P, to: P, y: F, mode: 'sits', asleep: true, since: -1, asked: 0, trod: false, soft: 0, off: true, t: 9 }); (q.W as unknown as { lain: Set<number> }).lain.add(P); };
    for (const x of [R.x1 - 10, R.x1 - 60, R.x1 - 140]) { put(); q.r.stand(P, F); q.wait(0.6); q.r.stand(x, F); for (let i = 0; i < 180; i++) { q.f(i === 40 ? { punch: true } : {}); assert.ok(!small.asleep || (small.x === P && small.mode === 'sits'), `${x}: ${small.x} ${small.mode}`); } }
  }));
  test(`${s}: the find: his own voice never reaches the old one; her first word he answers, her second he comes for; he goes home by himself, over the sleeper and the holes, wakes nobody, and the door waits for the three only`, () => onWood(s, WOOD_FULL_TOY, (q) => {
    const e = q.W.elder!, mid = (W1.far[0] + W1.far[1]) / 2, [a, b, small] = q.W.kids; q.W.moths.forEach((m) => { m.row = { ...m.row, x: -4000 }; m.x = -4000; }); q.r.stand(mid, W1.up); q.tap(); assert.equal(e.heard, 0); q.wait(2); assert.equal(e.heard, 1, 'her first word up there'); assert.ok(e.mode === 'sleeps' && e.hm > 0);
    q.wait(3); q.hop(2); assert.equal(e.mode, 'comes'); [a, b].forEach((k) => Object.assign(k, { x: 5000, to: 5000, mode: 'sits' })); const P = WOOD_FULL_ROW.pillows![0]; Object.assign(small, { x: P, to: P, mode: 'sits', asleep: true, trod: false, since: -1, off: true, t: 9 }); q.r.stand(4300, F);
    assert.ok(q.until(() => e.x > P + 200, {}, 40), `${e.x}`); assert.ok(small.asleep && !small.trod && e.y === F); q.r.stand(WOOD_FULL_ROW.door.x - 300, F); assert.ok(q.until(() => e.wings > 0.9, {}, 60), 'over a hole on his wings'); q.W.kids.forEach((k) => { k.mode = 'home'; }); assert.ok(q.until(() => e.mode === 'home', {}, 40));
  }));
  test(`${s}: three taken by the same moth, and that one is kinder: later up, longer away; the others stay as they are`, () => onWood(s, ONE, (q) => {
    const away = () => { q.until(() => q.W.moths[0].at === 'home'); q.r.stand(M - 150, STEP); q.tap(); let n = 0; q.until(() => { if (q.W.moths[0].at !== 'home') n++; return n > 3 && q.W.moths[0].at === 'home'; }); return n / 30; };
    q.W.speak(-9000, 0, true); Object.assign(q.W.kids[0], { x: 460, to: 460 }); const was = away(); for (let i = 0; i < 3; i++) { assert.ok(!q.W.kind(0)); call(q, M - 480, M - 300, F); q.until(() => q.W.moths[0].at === 'home'); } assert.ok(q.W.kind(0) && !q.W.kind(1)); Object.assign(q.W.kids[0], { x: 460, to: 460, mode: 'sits' }); const now = away(); assert.ok(now > was + 1.2, `${was} ${now}`);
  }));
}
