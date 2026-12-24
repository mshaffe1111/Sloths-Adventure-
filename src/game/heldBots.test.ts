/**
 * THE BOTS WITH A THUMB THAT STAYS DOWN (ENG-BOTS2, 12-22; the shape is ENG-W5D's, heldThumb.test.ts; DIRECT-53 found the fault on the real page).
 * On the game's own input a direction is sent only when it changes. If the game wipes one he is still holding, he stands, as a child does, and the run is
 * no pass (firsttimer.ts heldLost). Every level of World 5's own, once per tier and setting; the toys of the pieces that take his thumb for a
 * moment; and the wipe planted: caught.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { withFixtureConfig } from './realPlay.ts';
import { threadFixtureLevel, toyLayoutOf } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';

const { castRun, CAST_BOTS } = await import('../../tools/inspect/castBots.ts');
const { FirstTimerRun, freshPhone } = await import('../../tools/inspect/firsttimer.ts');
const SETTINGS = ['normal', 'easy'] as const;

/** every tier once on `id`, seed 1, the thumb held: where the game dropped it */
function dropped(id: string): string[] {
  const out: string[] = [];
  for (const s of SETTINGS) for (const bot of Object.keys(CAST_BOTS)) {
    if (!CAST_BOTS[bot][s]) continue;
    const r = castRun(bot, s, id, 1, 'touch');
    for (const h of r.heldLost ?? []) out.push(`${id} ${bot} ${s}: x ${h.x}, ${h.t} s, ${h.frames} frames, going ${h.dir > 0 ? 'right' : 'left'}`);
  }
  return out;
}

for (const id of Object.keys(DIRECT_LEVELS).filter((q) => /^5-\d$|^5-10$/.test(q))) test(`${id}: no bot's held thumb is dropped by the game`, () => assert.deepEqual(dropped(id), []));

test('every World 5 toy: no bot\'s held thumb is dropped by the game', () => {
  const out: string[] = [], ran: string[] = [];
  for (let k = 50; k < 100; k++) {
    const id = `5-${k}`, layout = toyLayoutOf(id);
    if (!layout) continue;
    DIRECT_LEVELS[id] = { id, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
    try { withFixtureConfig(threadFixtureLevel(id), () => out.push(...dropped(id))); ran.push(id); } finally { delete DIRECT_LEVELS[id]; setDifficulty('normal'); }
  }
  assert.ok(ran.length >= 20, `toys: ${ran.join(' ')}`);
  assert.deepEqual(out, []);
});

test('planted: the game wipes his held direction once: written down, he stands, and the run is no pass; on the fake input nobody would see it', () => {
  const play = (realInput: boolean) => {
    freshPhone('normal');
    const r = new FirstTimerRun('1-1', 1, CAST_BOTS.adult.normal!, { cap: 12, ...(realInput ? { realInput: true } : {}) });
    const frame = r.sim.frame.bind(r.sim);
    let n = 0;
    r.sim.frame = (pad = {}) => { frame(pad); if (pad.right && r.sim.p.grounded && ++n === 60) r.e.input.state.right = false; };
    return r.play().heldLost;
  };
  const lost = play(true);
  assert.ok(lost.length >= 1 && lost[0].dir === 1 && lost[0].frames >= 1, JSON.stringify(lost));
  assert.equal(play(false).length, 0);
});
