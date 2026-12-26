/**
 * THE REAL-REACH SEARCH ON THE MUSICAL WEB'S TOYS (ENG-W5E; realReach.ts, REACH_PADS): it plays every toy from the start to the shrine, on
 * both settings, every petal picked up, and from every place it gets to there is a way on. Planted: the tune off, and a bell that plays
 * nothing, each RED (the shrine never reached).
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { withFixtureConfig } from './realPlay.ts';
import { REACH_PADS, RealReach } from './realReach.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { PADS_TOY, RING_TOY, WEB_TOY, WEB_TOYS } from './direct/webHarness.ts';

const play = (id: string, s: 'normal' | 'easy') => {
  setDifficulty(s);
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: WEB_TOYS[id]('normal'), easy: WEB_TOYS[id]('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(id), () => {
      const rr = new RealReach(id, 1), r = rr.search();
      const web = (rr.sim.e.w5 as unknown as { web: { groups: Array<{ ring?: unknown; pads: Array<{ plat: number }> }> } | null }).web;
      const leaves = (bell: boolean) => (web?.groups ?? []).filter((g) => !!g.ring === bell).flatMap((g) => g.pads.map((q) => q.plat));
      return { r, trod: (bell: boolean) => { const l = leaves(bell); return [l.filter((q) => r.platforms.has(q)).length, l.length]; } };
    });
  } finally {
    delete DIRECT_LEVELS[id];
    setDifficulty('normal');
  }
};

for (const id of Object.keys(WEB_TOYS)) test(`${id}: the real-reach search gets to the shrine, stands on every leaf and finds no trap, both settings`, (t) => {
  for (const s of ['normal', 'easy'] as const) {
    const { r, trod } = play(id, s), open = trod(false), bell = trod(true);
    t.diagnostic(`${s}: exit ${r.exitReached}, leaves ${open.join('/')}, a bell's ${bell.join('/')}, traps ${r.traps.map((a) => a.key).join(' ') || 0}, missed ${r.missed.length}, moves ${r.trials}`);
    assert.ok(r.exitReached, `${s}: the shrine is never reached`);
    assert.deepEqual([open[0], bell[0]], [open[1], bell[1]], `${s}: leaves stood on`);
    assert.deepEqual(r.traps.map((a) => a.key), [], s);
    assert.deepEqual(r.missed.map((c) => `${c.type} ${Math.round(c.x)},${Math.round(c.y)}`), [], s);
  }
});

test('planted: with the tune off, or a bell that plays nothing, the shrine past the leaves is never reached', (t) => {
  const off = (k: keyof typeof REACH_PADS, id: string) => {
    REACH_PADS[k] = false;
    try { const { r, trod } = play(id, 'normal'); return { id, exit: r.exitReached, open: trod(false).join('/'), bell: trod(true).join('/') }; } finally { REACH_PADS[k] = true; }
  };
  // (a leaf that happens to be open as a move passes is still landed on, one at most: the row is never crossed. The swing's toy is not asked:
  //  its leaves wake by themselves while he swings, and it is crossed either way)
  const got = [...[PADS_TOY, WEB_TOY, RING_TOY].map((id) => off('tune', id)), off('rung', RING_TOY)];
  for (const q of got) t.diagnostic(JSON.stringify(q));
  assert.deepEqual(got.map((q) => q.exit), [false, false, false, false]);
});
