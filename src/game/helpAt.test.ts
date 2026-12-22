/**
 * HELP AT THE SECOND FALL (the lead, 12-22; DIRECT-53's thumb that jumps once at every edge and never a second time): on World 5's hand-made
 * levels, where a fall costs a heart, Dot says the move a piece asks at the 2nd put-back there, on both settings (fallPrice.ts WORLD_HELP_AT,
 * DirectLayout.helpAt; reference/specs/help.md §4). A real fall each time, in the engine. Planted: 3, the ladder's own, and it comes a fall later.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import type { DirectLayout } from './direct/lay.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { generateAllLevels } from './worldsData.ts';
import { generateStage } from './stageGenerator.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { RUN_TOY } from './direct/feastHarness.ts';
import { MOVE_LINES, RUNGS } from './helpLadder.ts';
import { LINES_53 } from './direct/level53.ts';
import { dotText } from './dotLines.ts';

const stone = (x0: number, x1: number, y: number) => ({ x0, x1, y, style: 'moss_stone' as const });
/** a ledge, then one 142 px up over nothing (5-3's middle step): only a second jump in the air gets on it */
const step = (helpAt?: number): DirectLayout => ({
  width: 2400, height: 1500, spawn: { x: 160, floor: 900 }, exit: { x: 2200, floor: 758 }, ...(helpAt === undefined ? {} : { helpAt }),
  beats: [
    { name: 'A the ledge', x0: 0, x1: 700, floors: [stone(0, 700, 900)], flags: [{ x: 300, floor: 900 }] },
    { name: 'B the step', x0: 700, x1: 2400, floors: [stone(800, 2400, 758)] },
  ],
});
/** he runs right and jumps once at the edge, every time: at which fall Dot says it (null: not in 5) */
const saidAtFall = (s: 'normal' | 'easy', helpAt?: number): number | null => {
  setDifficulty(s);
  DIRECT_LEVELS[RUN_TOY] = { id: RUN_TOY, layouts: [{ normal: step(helpAt), easy: step(helpAt) }] };
  try {
    return withFixtureConfig(threadFixtureLevel(RUN_TOY), () => {
      const sim = new RealPlay(RUN_TOY, 1);
      sim.safe = false;
      for (let fall = 1; fall <= 4; fall++) {
        let out = false;
        for (let f = 0; f < 30 * 12; f++) {
          const at = sim.p.grounded && sim.p.x > 660;
          sim.frame({ right: true, ...(at ? { press: true, jump: true } : sim.p.vy < 0 ? { jump: true } : {}) });
          if (sim.p.y > 1000) out = true;
          if (out && sim.p.grounded && sim.p.y <= 901) break;
        }
        assert.ok(out, `${s}: fall ${fall} never came`);
        for (let f = 0; f < 10; f++) sim.frame({});
        if (sim.said.some((l) => l.text === MOVE_LINES.double.touch || l.text === MOVE_LINES.double.pad)) return fall;
      }
      return null;
    });
  } finally {
    delete DIRECT_LEVELS[RUN_TOY];
    setDifficulty('normal');
  }
};

for (const s of ['normal', 'easy'] as const) test(`${s}: the second jump is said at the 2nd fall in one place; planted, the ladder's own ${RUNGS.move}: at the ${RUNGS.move}rd`, () => {
  assert.equal(saidAtFall(s), 2);
  assert.equal(saidAtFall(s, RUNGS.move), RUNGS.move);
});

test('only the hand-made levels of the world whose falls take a heart carry it: 5-1 says 2, every other stage nothing', () => {
  for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s);
    const got = generateAllLevels().filter((c) => generateStage(c, s).helpAt !== undefined).map((c) => [c.id, generateStage(c, s).helpAt]);
    assert.deepEqual(got, Object.keys(DIRECT_LEVELS).filter((id) => /^5-\d+$/.test(id)).map((id) => [id, 2]), s);
  }
  setDifficulty('normal');
});

// ── DIRECT-53, 12-22: 5-3's four cookies, a thumb that holds right and never jumps: five falls, a life gone, Dot silent ──
/** 5-3 itself, from the bank before the cookies; `hop`: he jumps once off the bank, then runs: at which fall Dot says `text` (null: not in 4) */
const cookies = (text: string, hop: boolean): number | null => {
  setDifficulty('normal');
  const sim = new RealPlay('5-3', 1), run = sim.platforms.filter((p) => p.type === 'fragile' && p.x > 26000 && p.x < 27100).sort((a, b) => a.x - b.x);
  assert.equal(run.length, 4, 'four cookies over nothing');
  const bank = sim.platforms.filter((p) => p.type === 'solid' && p.x < run[0].x && p.x + p.width > run[0].x - 200 && p.y < run[0].y).sort((a, b) => a.y - b.y)[0];
  sim.safe = false;
  sim.stand(bank.x + bank.width - 150, bank.y);
  for (let fall = 1; fall <= 4; fall++) {
    const hp = sim.p.hp;
    let hopped = false;
    for (let f = 0; f < 30 * 10 && sim.p.hp === hp; f++) {
      const at = hop && !hopped && sim.p.grounded && sim.p.x > bank.x + bank.width - 40;
      if (at) hopped = true;
      sim.frame({ right: true, ...(at ? { press: true, jump: true } : {}) });
    }
    assert.ok(sim.p.hp < hp, `fall ${fall} never came`);
    for (let f = 0; f < 6; f++) sim.frame({});
    if (sim.said.some((l) => l.text === text)) return fall;
  }
  return null;
};
test("5-3's cookies: running off the very end of one is not past it; without a jump she names the cookies at the 2nd fall, with one the crumbling lesson's words", () => {
  assert.equal(cookies(LINES_53.cookies, false), 2);
  assert.equal(cookies(LINES_53.cookies, true), null, 'he jumped: he knows to');
});
/** a ledge, then `n` crumbling boughs over nothing: he runs right and never jumps; what Dot has said after two falls */
const boughs = (n: number, own?: string): string[] => {
  setDifficulty('normal');
  const bough = (k: number) => ({ x0: 720 + k * 210, x1: 850 + k * 210, y: 900, style: 'branch' as const, thin: 24, crumble: true as const });
  const L: DirectLayout = { width: 2600, height: 1500, spawn: { x: 160, floor: 900 }, exit: { x: 2400, floor: 900 }, ...(own ? { crumbleHelp: own } : {}), beats: [
    { name: 'A the ledge', x0: 0, x1: 700, floors: [stone(0, 700, 900)], flags: [{ x: 300, floor: 900 }] },
    { name: 'B the boughs', x0: 700, x1: 2600, floors: [...Array.from({ length: n }, (_, k) => bough(k)), stone(720 + n * 210, 2600, 900)] },
  ] };
  DIRECT_LEVELS[RUN_TOY] = { id: RUN_TOY, layouts: [{ normal: L, easy: L }] };
  try {
    return withFixtureConfig(threadFixtureLevel(RUN_TOY), () => {
      const sim = new RealPlay(RUN_TOY, 1);
      sim.safe = false;
      for (let fall = 0; fall < 2; fall++) { const hp = sim.p.hp; for (let f = 0; f < 600 && sim.p.hp === hp; f++) sim.frame({ right: true }); assert.ok(sim.p.hp < hp); for (let f = 0; f < 6; f++) sim.frame({}); }
      return sim.said.map((l) => l.text);
    });
  } finally { delete DIRECT_LEVELS[RUN_TOY]; }
};
test('boughs that crumble, two or more in a row: "It won\'t hold. Jump to the next one!", or the level\'s own word; one alone: the lesson\'s, as before', () => {
  const words = dotText('help.crumbleRun');
  assert.equal(words, "It won't hold. Jump to the next one!");
  assert.ok(boughs(3).includes(words));
  assert.ok(boughs(3, 'Leaves!').includes('Leaves!') && !boughs(3, 'Leaves!').includes(words));
  assert.ok(!boughs(1).includes(words));
});
