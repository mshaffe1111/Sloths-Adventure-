/**
 * THE REAL-REACH SEARCH ON THE FEAST'S TOYS (ENG-W5D; realReach.ts): it plays every toy from the start to the shrine, on both settings, and
 * from every place it gets to there is a way on. Two moves are the feast's: stand on a cookie till it breaks and be thrown over the cliff
 * (LET IT BREAK), and a run of cookies over a real drop, each try on whole cookies (a set-back makes them whole). Planted: each off, RED.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { withFixtureConfig } from './realPlay.ts';
import { REACH_FEAST, RealReach } from './realReach.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { FEAST_TOY, FEAST_TOYS, JELLY_TOY, RUN_TOY } from './direct/feastHarness.ts';
import { STUMP_TOY, stumpToyLayout } from './direct/stumpHarness.ts';

const play = (id: string, s: 'normal' | 'easy', lay = FEAST_TOYS[id]) => {
  setDifficulty(s);
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(id), () => new RealReach(id, 1).search());
  } finally {
    delete DIRECT_LEVELS[id];
    setDifficulty('normal');
  }
};

for (const id of Object.keys(FEAST_TOYS)) test(`${id}: the real-reach search gets to the shrine and finds no trap, both settings`, (t) => {
  for (const s of ['normal', 'easy'] as const) {
    const r = play(id, s);
    t.diagnostic(`${s}: exit ${r.exitReached}, traps ${r.traps.map((a) => `${a.key}@${Math.round(a.a ?? a.x ?? 0)}`).join(' ') || 0}, die-only ${r.dieOnly.map((a) => a.key).join(' ') || 0}, missed ${r.missed.length}, moves ${r.trials}`);
    assert.ok(r.exitReached, `${s}: the shrine is never reached`);
    assert.deepEqual(r.traps.map((a) => a.key), [], s);
    assert.deepEqual(r.missed.map((c) => `${c.type} ${Math.round(c.x)},${Math.round(c.y)}`), [], s);
  }
});

test('planted: each of the three moves off, and its toy is RED', (t) => {
  const off = (k: keyof typeof REACH_FEAST, id: string) => {
    REACH_FEAST[k] = false;
    try { const r = play(id, 'normal'); return { exit: r.exitReached, missed: r.missed.length, traps: r.traps.length, moves: r.trials }; } finally { REACH_FEAST[k] = true; }
  };
  const drop = off('letBreak', FEAST_TOY), swell = off('swell', JELLY_TOY), whole = off('whole', RUN_TOY), run = play(RUN_TOY, 'normal');
  t.diagnostic(`no letBreak ${JSON.stringify(drop)}; no swell ${JSON.stringify(swell)}; cookies left broken ${JSON.stringify(whole)}`);
  assert.ok(!drop.exit, 'nobody gets over the cliff without letting it break');
  assert.ok(swell.missed === 1, 'the hidden petal wants the swell');
  // (left as earlier moves broke them, some of his tries go on cookies that are not there)
  assert.ok(whole.moves > run.trials, `cookies left broken: ${whole.moves} moves, whole ${run.trials}`);
});

test('a petal by a stump is his when he stops there, and the search stops', () => {
  for (const s of ['normal', 'easy'] as const) {
    const r = play(STUMP_TOY, s, stumpToyLayout);
    assert.deepEqual(r.missed.map((c) => `${c.type} ${Math.round(c.x)},${Math.round(c.y)}`), [], s);
  }
});

test('the floor under a bridge of jellies counts as buried, and a floor beside one does not', () => {
  setDifficulty('normal');
  DIRECT_LEVELS[JELLY_TOY] = { id: JELLY_TOY, layouts: [{ normal: FEAST_TOYS[JELLY_TOY]('normal'), easy: FEAST_TOYS[JELLY_TOY]('easy') }] };
  try {
    const rr = withFixtureConfig(threadFixtureLevel(JELLY_TOY), () => new RealReach(JELLY_TOY, 1, { traps: false }));
    const floors = rr.sim.platforms.filter((q) => q.type === 'solid');
    const under = floors.filter((f) => rr.sim.platforms.some((q) => q.type === 'bouncy' && Math.abs(q.y + q.height - f.y) < 1));
    assert.equal(under.length, 2);
    assert.ok(under.every((f) => rr.buried(f.id)) && floors.filter((f) => !under.includes(f)).every((f) => !rr.buried(f.id)));
  } finally { delete DIRECT_LEVELS[JELLY_TOY]; }
});
