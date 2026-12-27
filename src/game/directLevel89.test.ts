/** 8-9 in its place (direct/level89.ts): that it is the painted wood and nothing else, what ends it, what its third star asks, and that nothing asks for what it does not lay. How it plays: woodVoice.test.ts */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { goalInfo } from '../components/hud/goalInfo.ts';
import { playWood } from '../../tools/difficulty/woodHand.ts';
import { setDifficulty } from './difficulty.ts';
import { LEVEL_89 } from './direct/level89.ts';
import { woodPaintLayout } from './direct/woodVoiceHarness.ts';
import { levelConfig, RealPlay } from './realPlay.ts';
import { calculateLevelStars } from './rules.ts';
import { generateStage } from './stageGenerator.ts';
import type { StagePiece } from './stagePiece.types.ts';

for (const s of ['normal', 'easy'] as const) test(`${s}: the level is the painted wood, whole, with no gray left and nobody of the old one in it`, () => {
  const st = generateStage(levelConfig('8-9'), s); assert.equal(st.gray, undefined); assert.ok(st.woodVoice); assert.equal(st.enemies.length, 0); assert.equal(st.woodVoice!.kids.length, 3);
  assert.deepEqual(JSON.parse(JSON.stringify(LEVEL_89.layouts[0][s])), JSON.parse(JSON.stringify({ ...woodPaintLayout(s), lean: true }))); // (`lean`: all of World 8, world8.ts)
});
test('its card says what he is here for; no clock, and the third star is for Dot, who has slept through', () => {
  const c = levelConfig('8-9'); assert.equal(c.timeLimit, 0); assert.match(goalInfo(c).line, /don.t wake\u00a0?\s?Dot/); setDifficulty('normal'); const r = new RealPlay('8-9', 1), k = (r.e as unknown as { pieces: StagePiece[] }).pieces.find((q) => q.kind === 'woodVoice') as StagePiece & { wood: { jolts: number } };
  assert.equal(k.star, true, 'nothing has woken her yet'); k.wood.jolts = 1; assert.equal(k.star, false); assert.equal(calculateLevelStars(900, c.timeLimit, 1, 0, 0), 2); assert.equal(calculateLevelStars(900, c.timeLimit, 1, 1, 0), 3);
});
test('without the little ones the way out stays shut; with all three home it opens, and whoever knows the wood brings them home with nobody taken and Dot asleep, on both settings', () => {
  setDifficulty('normal'); const r = new RealPlay('8-9', 1), e = r.e as unknown as { exitOn: boolean; stage: { config: { levelWidth: number } } }, door = generateStage(levelConfig('8-9'), 'normal').collectibles.find((q) => q.type === 'exit_totem')!; r.stand(door.x - 150, 900); for (let i = 0; i < 240; i++) r.frame({ right: true }); assert.equal(e.exitOn, false, 'he is alone');
  for (const s of ['normal', 'easy'] as const) { const q = playWood(s, 'quick', 2); assert.ok(q.out && q.jolts === 0 && q.caught === 0, `${s}: ${JSON.stringify(q)}`); }
});
test('a fall into any hole costs nothing', () => {
  for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s); const st = generateStage(levelConfig('8-9'), s), road = st.platforms.filter((q) => q.type === 'solid' && q.y === 900).map((q) => [q.x, q.x + q.width] as const).sort((a, b) => a[0] - b[0]), holes: Array<[number, number]> = []; let to = 0; for (const [a, b] of road) { if (a - to > 20 && to) holes.push([to, a]); to = Math.max(to, b); } assert.equal(holes.length, 3, JSON.stringify(holes)); assert.equal(st.waterY, undefined);
    const r = new RealPlay('8-9', 1); for (let i = 0; i < 20; i++) r.frame({}); r.safe = false; r.p.invincibleTimer = 0; const hp = r.p.hp;
    for (const [a, b] of holes) for (const u of [0.06, 0.3, 0.5, 0.7, 0.94]) for (const vy of [0, 600, 1500]) { Object.assign(r.p, { x: a + (b - a) * u, y: 880, vx: 0, vy, grounded: false, climbing: false }); for (let i = 0; i < 60; i++) r.frame({}); assert.ok(r.p.grounded && r.p.y >= 900 /* (or on its rim) */ && r.p.y < 1300, `${s}: ${a}..${b}, ${u}: at ${Math.round(r.p.y)}`); assert.equal(r.p.hp, hp); }
  }
});
