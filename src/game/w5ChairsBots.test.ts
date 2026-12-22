/**
 * THE BOTS AND THE POLITE CHAIRS (ENG-W5C; tools/inspect/firsttimer.ts CHAIR_SKILL; toys 5-60 to 5-64): the level check passes every toy;
 * on 5-64 every bot, both settings, gets up by the chair's back (on Normal there is no other way), unrescued; on 5-61 every bot takes the
 * stump's petal by looking at the chair. Planted: `ladder` off, nobody gets up on Normal unrescued; `look` off, the stump keeps its petal.
 * (Every toy, every bot, seeds 1 to 12: tools/engine/w5ctoybar.ts.)
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layDirect, type DirectLayout, type Setting } from './direct/lay.ts';
import { validateStage } from './levelCheck.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import { onChairToy, w5Of } from './direct/chairsToy.ts';
import * as H from './direct/chairsHarness.ts';
import type { RealPlay } from './realPlay.ts';

const { castRun, CAST_BOTS } = await import('../../tools/inspect/castBots.ts');
const { CHAIR_SKILL, firstTimer } = await import('../../tools/inspect/firsttimer.ts');
const LAY: Record<string, (s: Setting) => DirectLayout> = { [H.CHAIR_TOY]: H.chairToyLayout, [H.CHAIRS_TOY]: H.chairsToyLayout, [H.DINING_TOY]: H.diningToyLayout, [H.CUSHION_TOY]: H.cushionToyLayout, [H.LADDER_TOY]: (s) => H.ladderToyLayout(s) };

test('the level check passes the five toys, both settings', () => {
  for (const id of Object.keys(LAY)) for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s);
    const v = validateStage(layDirect(threadFixtureLevel(id), LAY[id](s), s));
    assert.ok(v.ok, `${id} ${s}: ${v.errors.join('; ')}`);
  }
});

const run = (id: string, bot: string, s: Setting, seed: number, onFrame?: (sim: RealPlay) => void) => onChairToy(id, LAY[id], s, () => {
  if (onFrame) firstTimer(id, seed, CAST_BOTS[bot][s]!, { cap: 300, dotSetting: true, onFrame });
  return castRun(bot, s, id, seed);
});
for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Setting[]) {
  test(`${bot} ${s}: brings the chair and goes up by its back; takes the stump's petal by looking`, () => {
    let onBack = false, petal = false;
    const r = run(H.LADDER_TOY, bot, s, 1, (sim) => { onBack ||= w5Of(sim).chairs.view[0].st.onBack > 0; });
    assert.ok(r.pass && r.rescues === 0, `5-64: ${r.end}, rescues ${r.rescues}`);
    assert.ok(onBack, 'by its wooden back');
    const q = run(H.CHAIRS_TOY, bot, s, 1, (sim) => { petal ||= w5Of(sim).stumpView.spotFull(0); });
    assert.ok(q.pass && q.rescues === 0, `5-61: ${q.end}, rescues ${q.rescues}`);
    assert.ok(petal, 'the petal');
  });
}

/** two ledges to bring a chair to, one after the other, and a 60 px step up on the way to the second (DIRECT-52's find, 12-22: with two such
 *  stretches the far one reset the bot's jump every frame, so it hopped on the first chair's back for good; and from 620 px before a stretch
 *  the skill held the thumb, so it never hopped the step) */
const twoLadders = (s: Setting): DirectLayout => {
  const up = H.LADDER_ROW.up[s], a = 1300, b = a - up, c = b - 60, d = c - up;
  const floor = (x0: number, x1: number, y: number) => ({ x0, x1, y, style: 'moss_stone' as const });
  const chair = (x0: number, face: number, y: number) => ({ x0, x1: face - 64, floor: y, at: [x0 + 400], ladder: { x: face, floor: y - up } });
  return {
    width: 4900, height: 1700, spawn: { x: 160, floor: a }, exit: { x: 4650, floor: d },
    beats: [
      { name: 'A the first', x0: 0, x1: 1700, floors: [floor(0, 1700, a)], chairs: [chair(800, 1700, a)] },
      { name: 'B a step', x0: 1700, x1: 2600, floors: [floor(1700, 2300, b), floor(2300, 2600, c)], flags: [{ x: 1900, floor: b }] },
      { name: 'C the second', x0: 2600, x1: 3700, floors: [floor(2600, 3700, c)], chairs: [chair(2720, 3700, c)] },
      { name: 'D home', x0: 3700, x1: 4900, floors: [floor(3700, 4900, d)], flags: [{ x: 3900, floor: d }] },
    ],
  };
};
for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Setting[]) {
  test(`${bot} ${s}: two ledges in one stage and a 60 px step before the second: up both by the chairs' backs, over the step, unrescued`, (t) => onChairToy(H.LADDER_TOY, twoLadders, s, () => {
    const up = [false, false];
    firstTimer(H.LADDER_TOY, 1, CAST_BOTS[bot][s]!, { cap: 300, dotSetting: true, onFrame: (sim) => w5Of(sim).chairs.view.forEach((v, i) => { up[i] ||= v.st.onBack > 0; }) });
    const r = castRun(bot, s, H.LADDER_TOY, 1);
    t.diagnostic(`${bot} ${s}: ${r.end} in ${r.time.toFixed(1)} s, rescues ${r.rescues}${r.stuck.length ? `, stuck ${JSON.stringify(r.stuck.slice(0, 2))}` : ''}`);
    assert.ok(r.pass && r.rescues === 0, `${r.end}, rescues ${r.rescues}`);
    assert.deepEqual(up, [true, true]);
  }));
}

/** the chair starts ON the road to the ledge, its front to him (`lane: 'left'`; DIRECT-52's find on 5-2's second ledge: the skill owned his
 *  thumb and walked him into its seat every run) */
const onTheRoad = (s: Setting): DirectLayout => { const l = H.ladderToyLayout(s, undefined, 1500); return { ...l, beats: l.beats.map((b) => (b.chairs ? { ...b, chairs: b.chairs.map((c) => ({ ...c, lane: 'left' as const })) } : b)) }; };
for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Setting[]) {
  test(`${bot} ${s}: a ladder's chair standing on his road: he gets past it (walks into its seat once at most, as a child does on 5-60; the adult and the expert never) and goes up by its back`, (t) => onChairToy(H.LADDER_TOY, onTheRoad, s, () => {
    let sits = 0, onBack = false;
    firstTimer(H.LADDER_TOY, 1, CAST_BOTS[bot][s]!, { cap: 300, dotSetting: true, onFrame: (sim) => { const v = w5Of(sim).chairs.view[0]; onBack ||= v.st.onBack > 0; sits = Math.max(sits, v.st.chairs[0].sits); } });
    const r = castRun(bot, s, H.LADDER_TOY, 1);
    t.diagnostic(`sat ${sits}, back ${onBack}, ${r.end}`);
    assert.ok(r.pass && r.rescues === 0, `${r.end}, rescues ${r.rescues}`);
    assert.ok(onBack, 'by its back');
    assert.ok(sits <= (bot === 'adult' || bot === 'expert' ? 0 : 1), `sat ${sits} times`);
  }));
}

test('planted: the ladder skill off, no bot gets up on Normal by itself (RED)', () => {
  CHAIR_SKILL.ladder = false;
  try {
    const r = run(H.LADDER_TOY, 'adult', 'normal', 1);
    assert.ok(!r.pass || r.rescues > 0, `${r.end}, rescues ${r.rescues}`);
  } finally {
    CHAIR_SKILL.ladder = true;
  }
});
test('planted: the look skill off, the stump keeps its petal while the bot stands with his back turned (RED)', () => {
  CHAIR_SKILL.look = false;
  try {
    let petal = false;
    const r = run(H.CHAIRS_TOY, 'adult', 'normal', 1, (sim) => { petal ||= w5Of(sim).stumpView.spotFull(0); });
    assert.ok(!petal || r.rescues > 0, `petal ${petal}, rescues ${r.rescues}`);
  } finally {
    CHAIR_SKILL.look = true;
  }
});
