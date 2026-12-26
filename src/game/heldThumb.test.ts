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
import { threadFixtureLevel, toyLayoutOf } from './threadFixtureStage.ts';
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

test("Meeca's trunk: a slide held at a carving spot waits a moment, then walks her away, the finger never lifted", () => {
  setDifficulty('normal');
  const sim = new RealPlay('5-M', 1);
  Object.assign(sim.e, { viewCssW: 844, viewCssH: 390, introT: 99 });
  sim.e.applyZoom();
  const bot = new MeecaBot(sim);
  bot.card();
  const { mc } = sim.e as unknown as { mc: MeecaPlay };
  // (put at the trunk she carves next)
  const tr = (mc as unknown as { next: { standX: number; standY: number } }).next;
  sim.stand(tr.standX, tr.standY);
  for (let i = 0; i < 3; i++) sim.frame();
  assert.ok(mc.carveSpot, 'she stands at a trunk');
  for (let i = 0; i < 12; i++) sim.frame();
  sim.useRealInput();
  const x = sim.p.x;
  for (let i = 0; i < 45; i++) sim.frame({ left: true });
  assert.ok(x - sim.p.x > 80, `she walked ${(x - sim.p.x).toFixed(0)} px`);
});

test("7-4: the floor goes from under him with his thumb held, and on the slide the thumb still steers", () => {
  setDifficulty('normal');
  const sim = new RealPlay('7-4', 1), inp = sim.useRealInput();
  const run = (sim.e as unknown as { slideRun: { phase: string; st: { crumbleX: number; breaks: { y: number } }; sim: { x: number } } }).slideRun;
  sim.stand(run.st.crumbleX - 160, run.st.breaks.y);
  let k = 0;
  for (; k < 30 * 8 && run.phase !== 'slide'; k++) sim.frame({ right: true });
  assert.equal(run.phase, 'slide');
  for (let i = 0; i < 6; i++) sim.frame({ right: true });
  assert.ok(inp.state.right, 'the finger never lifted: the slide is steered right');
});

// EVERY WORLD 5 TOY, every lane's beats (a cloth he ducks under, a pour he dozes by, a chair that follows, a trolley, a spider's bow, rooms,
// webs, moon steps ...): a thumb on the glass, right or slid down, hops now and then. After every frame the input still says what is held
test('every World 5 toy, both settings: whatever a beat takes of a held thumb is given back the same frame', (t) => {
  const ids = Array.from({ length: 50 }, (_, i) => `5-${50 + i}`), ran: string[] = [], took: string[] = [];
  let frames = 0;
  for (const id of ids) for (const s of ['normal', 'easy'] as const) {
    const layout = toyLayoutOf(id);
    if (!layout) continue;
    setDifficulty(s);
    DIRECT_LEVELS[id] = { id, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
    let sim: RealPlay;
    try { sim = withFixtureConfig(threadFixtureLevel(id), () => new RealPlay(id, 1)); } finally { delete DIRECT_LEVELS[id]; }
    const inp = sim.useRealInput();
    const e = sim.e as unknown as { giveBackThumb(): void; thumbTaken: number; irisOpen?: number };
    let n = 0;
    const give = e.giveBackThumb.bind(sim.e);
    e.giveBackThumb = () => { if (e.thumbTaken) n++; give(); };
    let was = inp.state.right;
    for (let k = 0; k < 30 * 25 && !sim.died; k++) {
      const down = k % 90 > 60, hop = !down && k % 45 < 8;
      const x = sim.p.x;
      sim.frame({ right: true, ...(down ? { down: true } : {}), ...(hop ? { jump: true, ...(k % 45 === 0 ? { press: true } : {}) } : {}) });
      // (put back somewhere, or a new start, drops every press on purpose: InputEngine.clearAll)
      if (Math.abs(sim.p.x - x) > 60) { was = inp.state.right; continue; }
      if (was) assert.ok(inp.state.right, `${id} ${s}, frame ${k}, x ${sim.p.x.toFixed(0)}: his thumb is right, the input forgot it`);
      if (was && down && k % 90 > 62) assert.ok(inp.state.down, `${id} ${s}, frame ${k}, x ${sim.p.x.toFixed(0)}: his slide down is held, the input forgot it`);
      was = inp.state.right;
      frames++;
    }
    ran.push(id);
    if (n) took.push(`${id} ${s} ${n}`);
  }
  setDifficulty('normal');
  t.diagnostic(`COUNTS toys ${new Set(ran).size} x settings, frames ${frames}; a beat took his thumb in: ${took.join(', ')}`);
  assert.ok(new Set(ran).size > 20 && took.length > 4);
});

test('planted: nothing given back, and the input forgets the thumb at the first sniff: RED', () => {
  const sim = toy(SNIFF_TOY, 'normal'), inp = sim.useRealInput(), e = sim.e as unknown as { giveBackThumb(): void; thumbTaken: number };
  e.giveBackThumb = () => { e.thumbTaken = 0; };
  sim.stand(SNIFF_ROW.cakes[0] - 130, SNIFF_ROW.floor);
  for (let k = 0; k < 120; k++) sim.frame({ right: true });
  assert.ok(!inp.state.right);
});
