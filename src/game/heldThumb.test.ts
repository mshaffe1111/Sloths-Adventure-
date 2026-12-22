/**
 * A THUMB HELD THROUGH A SCRIPTED BEAT IS STILL HELD AFTER IT (DIRECT-53, 5-3 on the page; ENG-W5D). A sniff, a soft seat or a trap chair
 * takes his steering for a moment (engine.ts w5Controls, kitControls). It cleared the input's own state, and a finger that has not moved
 * sends nothing again: Pokey stood still till the child lifted and pressed once more. Played through the game's own InputEngine, as the
 * touch layer drives it (a direction is sent only when it changes); a sim that sets the pad on every frame never sees it.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { FEAST_TOYS, HILL_ROW, HILL_TOY, SNIFF_ROW, SNIFF_TOY } from './direct/feastHarness.ts';
import { CUBE } from './w5Feast.ts';
import { MeecaBot } from './meecaBot.ts';
import type { MeecaPlay } from './meecaPlay.ts';
import type { KitPlay } from './puzzlePlay.ts';

type W5 = { held: boolean; feast: { held: boolean } | null };
const toy = (id: string, s: 'normal' | 'easy'): RealPlay => {
  setDifficulty(s);
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: FEAST_TOYS[id]('normal'), easy: FEAST_TOYS[id]('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(id), () => new RealPlay(id, 1)); } finally { delete DIRECT_LEVELS[id]; }
};
const w5 = (sim: RealPlay) => (sim.e as unknown as { w5: W5 }).w5;

for (const s of ['normal', 'easy'] as const) {
  test(`the sniff (${s}): held right all the way, he walks on into the cake after it; let go during it, he stands; turned during it, he turns`, () => {
    for (const how of ['held', 'let go', 'turned'] as const) {
      const sim = toy(SNIFF_TOY, s), inp = sim.useRealInput();
      sim.stand(SNIFF_ROW.cakes[0] - 130, SNIFF_ROW.floor);
      let k = 0;
      for (; k < 90 && !w5(sim).feast!.held; k++) sim.frame({ right: true });
      assert.ok(w5(sim).feast!.held, 'a sniff');
      for (let i = 0; i < 6; i++) sim.frame({ right: true });
      const pad = how === 'held' ? { right: true } : how === 'turned' ? { left: true } : {};
      for (k = 0; k < 90 && w5(sim).feast!.held; k++) sim.frame(pad);
      const x = sim.p.x;
      for (let i = 0; i < 20; i++) sim.frame(pad);
      assert.equal(inp.state.right, how === 'held', `${how}: what the input says is held`);
      const went = sim.p.x - x;
      if (how === 'held') assert.ok(went > 10, `held: he went ${went.toFixed(0)} px`);
      else if (how === 'turned') assert.ok(went < -60, `turned: he went ${went.toFixed(0)} px`);
      else assert.ok(Math.abs(went) < 12, `let go: he went ${went.toFixed(0)} px`);
    }
  });

  test(`a jump out of the sniff (${s}), the thumb still held: he jumps ON, not straight up`, () => {
    const sim = toy(SNIFF_TOY, s);
    sim.useRealInput();
    sim.stand(SNIFF_ROW.cakes[0] - 130, SNIFF_ROW.floor);
    for (let k = 0; k < 90 && !w5(sim).feast!.held; k++) sim.frame({ right: true });
    for (let i = 0; i < 4; i++) sim.frame({ right: true });
    const x = sim.p.x;
    for (let i = 0; i < 20; i++) sim.frame({ right: true, jump: true, ...(i === 0 ? { press: true } : {}) });
    assert.ok(sim.p.x - x > 60, `he went ${(sim.p.x - x).toFixed(0)} px`);
  });

  test(`a soft seat (${s}): the cream lets him go with his thumb still on the glass, and he walks on`, () => {
    const sim = toy(HILL_TOY, s), inp = sim.useRealInput(), top = HILL_ROW.floor - 4 * CUBE.h, c = HILL_ROW.cream[0];
    // (he stops on it and sits; the thumb wiggles him off, and stays on the glass, right)
    sim.stand(c.x0 - 60, top);
    let k = 0;
    for (; k < 30 * 4 && !w5(sim).held; k++) sim.frame(sim.p.x < c.x0 + 40 ? { right: true } : {});
    assert.ok(w5(sim).held, 'he sits');
    for (k = 0; k < 30 * 9 && w5(sim).held; k++) sim.frame(k < 40 && Math.floor(k / 8) % 2 ? { left: true } : { right: true });
    assert.ok(!w5(sim).held, 'off it');
    assert.ok(inp.state.right, 'his thumb is still held');
    const x = sim.p.x;
    for (k = 0; k < 15; k++) sim.frame({ right: true });
    assert.ok(sim.p.x - x > 60, `and he walks on: ${(sim.p.x - x).toFixed(0)} px`);
  });
}

test('a trap chair of the puzzle kit: wiggled free with the thumb still on the glass, she walks on', () => {
  setDifficulty('normal');
  const sim = new RealPlay('5-M', 1);
  Object.assign(sim.e, { viewCssW: 844, viewCssH: 390, introT: 99 });
  sim.e.applyZoom();
  const bot = new MeecaBot(sim);
  bot.card();
  const { mc, kit } = sim.e as unknown as { mc: MeecaPlay; kit: KitPlay };
  mc.marked = 1;
  mc.flicker.on = true;
  mc.flicker.show = 1;
  const r = kit.rooms.find((q) => q.spec.id === 'sit')!, chair = r.chairs[0];
  sim.stand(r.resets[0].x + 30, r.resets[0].y);
  sim.frame();
  bot.walkTo(chair.x - 70);
  const inp = sim.useRealInput();
  sim.frame({ right: true, press: true });
  for (let i = 0; i < 24 && chair.state === 'empty'; i++) sim.frame({ right: true, jump: true });
  assert.equal(kit.hold(), 'chair', 'she sat in it');
  for (let k = 0; k < 30 * 9 && kit.hold(); k++) sim.frame(k < 40 && Math.floor(k / 6) % 2 ? { right: true } : { left: true });
  assert.equal(kit.hold(), null, 'free');
  assert.ok(inp.state.left, 'the thumb is still held');
  const x = sim.p.x;
  for (let k = 0; k < 15; k++) sim.frame({ left: true });
  assert.ok(x - sim.p.x > 40, `she walks on: ${(x - sim.p.x).toFixed(0)} px`);
});
