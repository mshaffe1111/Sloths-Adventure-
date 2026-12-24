/** "COME... WAIT!" (woodVoice.ts, pieces/woodVoicePiece.ts; the gray toy of 8-9, ENG-W6BASKET), on the real engine and its toy: what his voice does, what Dot's does, and that neither running together nor waiting opens the way */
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
const MOTH = WOOD_ONE_ROW.moths[1].x, F = WOOD_ONE.low;

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: his tap is his voice: come, and it runs after him; wait, and it sits; and he never swings his arm`, () => onWood(s, (q) => {
    const kid = q.W.kids[0]; q.to(800); assert.equal(kid.x, WOOD_ONE_ROW.kids[0].x, 'nobody follows by himself'); q.tap(); q.wait(2.5); assert.ok(kid.mode === 'comes' && Math.abs(kid.x - q.r.p.x) < 80); q.tap(); const at = kid.x; q.to(600); q.wait(1); assert.deepEqual([kid.mode as string, kid.x], ['sits', at]);
    q.f({ punch: true }); assert.ok(!q.r.p.punching && !q.r.p.kicking);
  }));
  test(`${s}: a hop is quiet, a second hop and the road's edge are not; every moth in hearing comes to the very place`, () => onWood(s, (q) => {
    q.to(700); q.hop(1); q.hop(1); assert.equal(q.did('word'), 0); q.hop(2); assert.equal(q.did('word'), 1); const x = q.r.p.x; q.to(x - 200); assert.ok(q.until(() => q.W.moths[0].at === 'listens', {}, 5)); assert.ok(Math.abs(q.W.moths[0].x - x) < 12);
    q.until(() => q.W.moths[0].at === 'home'); q.until(() => q.did('word') === 2, { right: true }); assert.ok(q.r.p.x > WOOD_ONE.edge && q.r.p.y === F, 'over the edge at a run');
  }));
  test(`${s}: who runs is seen and carried back to his leaf; who sits is not, right under it`, () => onWood(s, (q) => {
    const kid = q.W.kids[0], drop = (hush: boolean) => { q.r.stand(1180, WOOD_ONE.up); Object.assign(kid, { x: 1120, y: WOOD_ONE.up, mode: 'comes', leaf: 1 }); q.W.told = 'come'; const n = q.did('word'); q.until(() => q.did('word') > n, { right: true }); for (let i = 0; i < 10; i++) q.f({ right: true }); if (hush) q.tap(); q.wait(6); };
    drop(true); assert.equal(q.W.caught, 0); drop(false); assert.equal(q.W.caught, 1); assert.ok(kid.mode === 'sits' && kid.x === WOOD_ONE_ROW.leaves[1].x);
  }));
  test(`${s}: the moth on their road never leaves it by itself, and he does not get by it either; said out there, it opens the way; run through together, it does not`, () => onWood(s, (q) => {
    const kid = q.W.kids[0], place = (x: number, mode: 'comes' | 'sits') => { Object.assign(kid, { x, y: F, mode, leaf: 2 }); q.W.told = mode === 'comes' ? 'come' : 'wait'; };
    q.r.stand(MOTH - 300, F); place(MOTH - 160, 'sits'); q.wait(20); assert.equal(q.W.moths[1].at, 'home'); q.until(() => false, { right: true }, 2); assert.ok(q.r.p.x < MOTH && q.did('shoved') > 0);
    q.to(MOTH - 420); q.wait(0.5); q.hop(2); q.to(MOTH + 170); q.tap(); assert.ok(q.until(() => kid.x > MOTH + 110, { right: q.r.p.x < MOTH + 260 }, 5), 'through'); assert.equal(q.W.caught, 0);
    q.until(() => q.W.moths[1].at === 'home'); q.r.stand(MOTH - 420, F); place(MOTH - 470, 'comes'); q.hop(2); q.until(() => q.W.caught > 0 || kid.x > MOTH + 110, { right: true }, 8); assert.equal(q.W.caught, 1, 'together they run right under it');
  }));
}
