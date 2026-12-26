/** 8-7 in its place (direct/level87.ts): that it is the painted level and nothing else, what ends it, what its third star asks, and that nothing asks for what it does not lay. How it plays: sleepLevel.test.ts and its neighbours (ENG-W6HERD) */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { goalInfo } from '../components/hud/goalInfo.ts';
import { setDifficulty } from './difficulty.ts';
import { LEVEL_87 } from './direct/level87.ts';
import { sleepPainted } from './direct/sleepwalkHarness.ts';
import { levelConfig, RealPlay } from './realPlay.ts';
import { calculateLevelStars } from './rules.ts';
import { generateStage } from './stageGenerator.ts';
import type { StagePiece } from './stagePiece.types.ts';

for (const s of ['normal', 'easy'] as const) test(`${s}: the level is the painted one, whole, with no gray left and nobody of the old climb in it`, () => {
  const st = generateStage(levelConfig('8-7'), s); assert.equal(st.gray, undefined); assert.ok(st.sleepwalk?.painted && st.sleepwalk.ground?.up?.painted); assert.equal(st.enemies.length, 0); assert.ok(st.collectibles.every((q) => q.type === 'flower'), 'petals, and nothing else to pick up'); assert.equal(st.collectibles.length, 13);
  assert.deepEqual(JSON.parse(JSON.stringify(LEVEL_87.layouts[0][s])), JSON.parse(JSON.stringify({ ...sleepPainted('level', s), lean: true }))); // (`lean`: all of World 8, world8.ts)
});
test('no door is asked for and nothing is counted: it ends by itself, and its card says what he is here for', () => {
  const c = levelConfig('8-7'), st = generateStage(c, 'normal'); assert.equal(st.endsSelf, true); assert.equal(st.collectibles.some((q) => q.type === 'exit_totem'), false); assert.equal(c.targetCount, 1); assert.equal(goalInfo(c).line, 'This stage: get them to\u00a0bed'); assert.equal(c.noTrail, true);
});
test('no clock: the third star is for all seven brought home by him, however long it took', () => {
  const c = levelConfig('8-7'); assert.equal(c.timeLimit, 0);
  setDifficulty('normal'); const t = new RealPlay('8-7', 1), piece = (t.e as unknown as { pieces: StagePiece[] }).pieces.find((q) => q.kind === 'sleepwalk')!; assert.equal(piece.star, false);
  assert.equal(calculateLevelStars(900, c.timeLimit, 1, 0, 0), 2); assert.equal(calculateLevelStars(900, c.timeLimit, 1, 1, 0), 3);
});
test('no fall leaves the world, and none costs anything: into every gap of the ground, from edge to edge and at any speed, he catches himself and hangs; and a pull down there lets nobody through', () => {
  for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s); const st = generateStage(levelConfig('8-7'), s), W = st.config.levelWidth, floor = st.platforms.filter((q) => q.type === 'solid' && q.y >= 1400).map((q) => [q.x, q.x + q.width] as const).sort((a, b) => a[0] - b[0]); assert.equal(st.waterY, undefined);
    const holes: Array<[number, number]> = []; let to = 0; for (const [a, b] of floor) { if (a - to > 20) holes.push([to, a]); to = Math.max(to, b); } assert.ok(to >= W, 'the ground goes on to the right edge'); assert.ok(holes.length >= 4, 'the gaps are there');
    const r = new RealPlay('8-7', 1), run = (r.e as unknown as { pieces: Array<{ kind: string; run: { hangs: unknown } }> }).pieces.find((q) => q.kind === 'sleepwalk')!; for (let i = 0; i < 20; i++) r.frame({});
    r.safe = false; r.p.invincibleTimer = 0; const hp = r.p.hp; // (he can be hurt here: as RealPlay comes he can not, and a heart counted proves nothing)
    for (const [a, b] of holes) for (const u of [0.06, 0.3, 0.5, 0.7, 0.94]) for (const vy of [0, 300, 900, 1500]) for (const down of [false, true]) {
      const x = a + (b - a) * u, at = `${s}: the gap ${a}..${b}, at ${Math.round(x)}, ${vy} px/s${down ? ', pulling down' : ''}`; Object.assign(r.p, { x, y: 1470, vx: 0, vy, grounded: false, climbing: false });
      let low = 0; for (let i = 0; i < 45; i++) { r.frame(down && i > 15 ? { down: true } : {}); low = Math.max(low, r.p.y); }
      assert.ok(low < 1640, `${at}: he went down to ${Math.round(low)}`); assert.ok(r.p.grounded && (run.run.hangs || Math.abs(r.p.y - 1500) < 8), `${at}: he is at ${Math.round(r.p.x)}, ${Math.round(r.p.y)}`); assert.equal(r.p.hp, hp, `${at}: a heart`);
    }
    // (and out of it again, by a flick: straight up, to the left, to the right. Wherever he comes down, he is on a floor or hangs)
    for (const [a, b] of holes) for (const way of [{}, { left: true }, { right: true }]) {
      Object.assign(r.p, { x: (a + b) / 2, y: 1470, vx: 0, vy: 300, grounded: false }); for (let i = 0; i < 30; i++) r.frame({}); let low = 0; for (let i = 0; i < 90; i++) { r.frame({ ...way, ...(i < 6 ? { jump: true, press: i === 0 } : {}) }); low = Math.max(low, r.p.y); }
      assert.ok(low < 1640, `${s}: out of the gap ${a}..${b} ${JSON.stringify(way)}: down to ${Math.round(low)}`); assert.equal(r.p.hp, hp);
    }
  }
});
