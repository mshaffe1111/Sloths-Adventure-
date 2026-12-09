/**
 * THE PLAIN BOTS (ENG-34E; plainBots.ts) on both of 3-4's toys (the bar toy, direct/barHarness.ts; the hum toy, threadFixtureStage.ts),
 * Normal and Easy, seeds 1-16 (never seed 1 alone), in the real engine through the game's own InputEngine, with no rescue:
 *   - THE NEW PLAYER (knows only what the screen shows or says) and THE CAREFUL PLAYER (moves only on what a piece shows) each reach the
 *     exit of both toys on both settings on every seed, no life lost, and the never-stuck guard finds no span.
 *   - THE SAME TWO WITH THE CHILD'S THUMB (castBots CAST_BOTS.child: FT_CHILD on Normal, FT_CHILD_EASY on Easy; the lead, 9:55 PM: 3-4 is
 *     a timing stage, the child is the player that matters): the same bar.
 *   - No phrase sets any of them back on its ledge 3 times running (the lead, 9:51 PM): that is a piece finding, never a bot change. A
 *     put-back from a stretch the ledge's row NAMES as its intent (`putBack`, toys only) is exempt (the lead, 10:04 PM).
 *   - PLANTED: a player who stands for good past a point (a player and a piece waiting on each other, made sure): the guard names the
 *     span with the toy, his x and his phase, on both toys.
 * A failed run is a PIECE FAULT for the lead (the toy is not changed to pass): the assertion prints the run's last moves.
 */
import '../../src/game/headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PLAIN, plainPlay, putsBy, spanLine, type PlainKind, type PlainRun } from './plainBots.ts';
import { CAST_BOTS } from './castBots.ts';
import { BAR_TOY, withBarToy } from '../../src/game/direct/barHarness.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { withFixtureConfig } from '../../src/game/realPlay.ts';
import { HUM_FIXTURE_ID, humToyLayout, threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';

const SEEDS = Array.from({ length: 16 }, (_, i) => i + 1);
const SETTINGS = ['normal', 'easy'] as const;
function onToy(toy: 'bar' | 'hum', kind: PlainKind, setting: 'normal' | 'easy', seed: number, standAt = Infinity, child = false): PlainRun {
  const thumb = child ? CAST_BOTS.child[setting] : undefined;
  if (toy === 'bar') return withBarToy(() => plainPlay('bar', BAR_TOY, kind, setting, seed, 240, standAt, thumb));
  DIRECT_LEVELS[HUM_FIXTURE_ID] = { id: HUM_FIXTURE_ID, layouts: [{ normal: humToyLayout('normal'), easy: humToyLayout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(HUM_FIXTURE_ID), () => plainPlay('hum', HUM_FIXTURE_ID, kind, setting, seed, 240, standAt, thumb)); } finally { delete DIRECT_LEVELS[HUM_FIXTURE_ID]; }
}
const sum = (rs: PlainRun[], k: 'hits' | 'lives' | 'splashes' | 'knocks') => rs.reduce((a, r) => a + r[k], 0);

for (const [kind, child] of [['new', false], ['careful', false], ['new', true], ['careful', true]] as Array<[PlainKind, boolean]>) {
  const who = `${kind}${child ? ' child' : ''} player`;
  test(`THE ${kind === 'new' ? 'NEW' : 'CAREFUL'} PLAYER${child ? " WITH THE CHILD'S THUMB (castBots CAST_BOTS.child)" : ''}, both toys, both settings, seeds 1-16, no rescue: every run reaches the exit, no life lost, the guard finds no span`, () => {
    const all: PlainRun[] = [];
    for (const toy of ['bar', 'hum'] as const) for (const s of SETTINGS) for (const seed of SEEDS) all.push(onToy(toy, kind, s, seed, Infinity, child));
    assert.equal(all.length, 64);
    const bad = all.filter((r) => r.end !== 'exit' || r.lives || r.still.length);
    // (no phrase loops him: never 3 put-backs running onto one listening ledge)
    const loops = all.filter((r) => putsBy(r, r.waters).ledgeRun.n >= 3);
    for (const toy of ['bar', 'hum']) for (const s of SETTINGS) {
      const rs = all.filter((r) => r.toy === toy && r.setting === s);
      // (the put-backs, by place and by phrase: a phrase that sets him back on its ledge 3 times running is a wall, the lead's 9:51 PM ask)
      const agg: Record<string, number> = {}, onLedge: Record<string, number> = {};
      let named = 0;
      let worst = { at: '', n: 0, seed: 0 }, ledgeRun = { at: '', n: 0, seed: 0 };
      for (const r of rs) {
        const p = putsBy(r, r.waters);
        for (const [k, v] of Object.entries(p.by)) agg[k] = (agg[k] ?? 0) + v;
        for (const [k, v] of Object.entries(p.ledges)) onLedge[k] = (onLedge[k] ?? 0) + v;
        named += p.named;
        if (p.worst.n > worst.n) worst = { ...p.worst, seed: r.seed };
        if (p.ledgeRun.n > ledgeRun.n) ledgeRun = { ...p.ledgeRun, seed: r.seed };
      }
      console.log(`# ${who}, ${toy} toy, ${s}: put-backs by place ${JSON.stringify(agg)}; onto a phrase's ledge ${JSON.stringify(onLedge)} (and ${named} from a stretch its ledge names as the intent, exempt), the longest run onto one ledge ${ledgeRun.n}${ledgeRun.n ? ` ('${ledgeRun.at}', seed ${ledgeRun.seed})` : ''}; the longest run from one place ${worst.n} (${worst.at}, seed ${worst.seed})`);
      console.log(`# ${who}, ${toy} toy, ${s}, 16 seeds: exit ${rs.filter((r) => r.end === 'exit').length}, rescues 0, lives ${sum(rs, 'lives')}, still spans ${rs.reduce((a, r) => a + r.still.length, 0)}; counted: hits ${sum(rs, 'hits')}, drip knocks ${sum(rs, 'knocks')}, splashes ${sum(rs, 'splashes')}, slowest ${Math.max(...rs.map((r) => r.t))} s`);
    }
    assert.deepEqual(loops.map((r) => `${r.toy} ${r.setting} seed ${r.seed}: ${putsBy(r, r.waters).ledgeRun.n} put-backs running onto '${putsBy(r, r.waters).ledgeRun.at}'`), [], 'a phrase loops him (a piece finding for the lead)');
    assert.deepEqual(bad.map((r) => `${r.toy} ${r.setting} seed ${r.seed}: ${r.end} at x ${r.x} after ${r.t} s, lives ${r.lives}; ${r.still.map(spanLine).join('; ')}; last: ${r.log.slice(-6).join(' / ')}`), []);
  });
}

test(`PLANTED: a player who stands for good past a point: the never-stuck guard (bound ${PLAIN.bound} s) names the span with the toy, his x and his phase, both toys, both settings`, () => {
  for (const [toy, at] of [['bar', 1500], ['hum', 300]] as const) for (const s of SETTINGS) {
    const r = onToy(toy, 'new', s, 1, at);
    console.log(`# planted stand (${toy}, ${s}): ${r.end}; ${r.still.map(spanLine).join('; ')}`);
    assert.equal(r.end, 'time');
    assert.ok(r.still.length >= 1, `${toy} ${s}: the guard found no span`);
    assert.match(spanLine(r.still[0]), new RegExp(`^${toy} x \\d+: nothing changed for \\d+(\\.\\d)? s from .*PLANT: stands for good`));
  }
});
