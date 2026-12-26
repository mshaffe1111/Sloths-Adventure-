/**
 * THE TROLLEY'S SILK RAIL (ENG-W5G; 5-6 beat 6, the lead's ruling 12-22; w5Kit.ts Trolley.rail, lay.ts trolleyFaults, tools/inspect/rudeBot.ts `ride`), on toy
 * 5-52's last beat: the maker lays one gap on a rail only with banks, bark and a pool or a flag close before it; the real engine carries him over it on the
 * tray, dipping with the silk, never dropped, both settings; the bots ride it. Planted: RED.
 * IT WAITS FOR ITS GUEST (the lead's ruling 12-22; stepRail): on a gap no jump clears (WIDE, over a teaching pool; two of them in one level) it stands at the bank
 * he is on, leaves only with him on its tray, stands at the far bank till he is off, and after a miss is back at his bank, never on him.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { validateStage } from './levelCheck.ts';
import { RAIL, TROLLEY, W5_TEACH, type Trolley, type TrolleyState } from './w5Kit.ts';
import { TUG_ROW as T, TUG_TOY, tugToyLayout } from './direct/rudeHarness.ts';

const { firstTimer } = await import('../../tools/inspect/firsttimer.ts');
const { CAST_BOTS } = await import('../../tools/inspect/castBots.ts');
const { RUDE_SKILL } = await import('../../tools/inspect/rudeBot.ts');
const cfg = threadFixtureLevel(TUG_TOY);
function onToy<X>(fn: () => X): X {
  DIRECT_LEVELS[TUG_TOY] = { id: TUG_TOY, layouts: [{ normal: tugToyLayout('normal'), easy: tugToyLayout('easy') }] };
  try { return withFixtureConfig(cfg, fn); } finally { delete DIRECT_LEVELS[TUG_TOY]; setDifficulty('normal'); }
}
type W5 = { trolleyView: ReadonlyArray<{ tr: Trolley; st: TrolleyState }>; drawSink: number };
const w5Of = (sim: RealPlay) => (sim.e as unknown as { w5: W5 }).w5;
const y = T.y2, tray = y - TROLLEY.h;

const S = 'moss_stone' as const;
const lay = (o: { rail?: true | 'only'; gap?: [number, number]; flag?: number; pool?: boolean; second?: boolean }) => {
  const [a, b] = o.gap ?? [1300, 1600];
  const floors = [{ x0: 0, x1: a, y: 900, style: S }, ...(o.second ? [{ x0: b, x1: 1640, y: 900, style: S }, { x0: 1700, x1: 4000, y: 900, style: S }] : [{ x0: b, x1: 4000, y: 900, style: S }])];
  const L: DirectLayout = {
    width: 4000, height: 1300, ...(o.pool ? { waterY: 960 } : {}), spawn: { x: 160, floor: 900 }, exit: { x: 3800, floor: 900 },
    beats: [{ name: 'A', x0: 0, x1: 4000, floors, trolleys: [{ x0: 1190, x1: 1800, floor: 900, ...(o.rail ? { rail: o.rail } : {}) }], ...(o.flag ? { flags: [{ x: o.flag, floor: 900 }] } : {}), ...(o.pool ? { softWater: [{ x0: a, x1: b, back: { x: a - 80, floor: 900 } }] } : {}) }],
  };
  return withFixtureConfig(cfg, () => layDirect(cfg, L, 'normal'));
};
test('the maker: a gap only on a rail, one gap, a bank under its body at each end, and a pool under it or a flag close before', () => {
  lay({ rail: true, flag: 900 });
  lay({ rail: true, pool: true });
  assert.throws(() => lay({ flag: 900 }), /over a gap/, 'no rail');
  assert.throws(() => lay({ rail: true }), /no teaching pool under it and no flag/);
  assert.throws(() => lay({ rail: true, flag: 400 }), /no teaching pool under it and no flag/, 'a flag too far back');
  assert.throws(() => lay({ rail: true, flag: 900, gap: [1300, 1300] }), /no gap under it/);
  assert.throws(() => lay({ rail: true, flag: 900, second: true }), /more than one gap/);
  assert.throws(() => lay({ rail: true, flag: 900, gap: [1230, 1600] }), /stand on a bank/);
});
test("marked the only way, its gap is one he cannot fly: the maker says the number; no shy orchid on a landing; Dot's words, verbatim", () => {
  assert.throws(() => lay({ rail: 'only', flag: 900 }), /only way, but he can fly its gap of 300 px: 720 px or wider/);
  const L = wide(), at = (x: number) => { const M = { ...L, beats: [{ ...L.beats[0], shyOrchids: [{ x, floor: 900 }] }] } as DirectLayout; return withFixtureConfig(cfg, () => layDirect(cfg, M, 'normal')); };
  at(A0 - RAIL.clear - 20);
  assert.throws(() => at(A0 - RAIL.clear + 20), /within 200 px of a trolley rail's gap/);
  assert.throws(() => at(gaps[0][1] + RAIL.clear - 20), /within 200 px of a trolley rail's gap/);
  assert.equal(W5_TEACH.rail, 'It waits for you! Hop on and ride across.');
});
test('the level check sees he can always ride over; in play the plank it walks is never there', () => {
  const v = validateStage(withFixtureConfig(cfg, () => layDirect(cfg, tugToyLayout('normal'), 'normal')));
  assert.ok(v.ok, v.errors.join('; '));
  const sim = onToy(() => new RealPlay(TUG_TOY, 1));
  assert.ok(sim.platforms.find((q) => q.id === w5Of(sim).trolleyView[0].tr.rail!.plank)!.broken);
});
for (const s of ['normal', 'easy'] as const) test(`5-52 (${s}): it comes right in to him on the bank, and on its tray he is driven over the gap, dipping with the silk, never dropped`, () => {
  setDifficulty(s);
  const sim = onToy(() => { setDifficulty(s); return new RealPlay(TUG_TOY, 1); }), p = sim.p, v = () => w5Of(sim).trolleyView[0].st;
  sim.stand(T.rail.x0 - 48, y);
  for (let i = 0; i < 60; i++) { sim.frame(); assert.equal(v().x, T.rail.x0, 'waiting at his bank'); }
  sim.stand(v().x + TROLLEY.w / 2, tray);
  let dip = 0, off = 0, i = 0;
  for (; i < 30 * 30 && p.x < T.gap.x1 + 40; i++) { sim.frame(); dip = Math.max(dip, w5Of(sim).drawSink); if (!p.grounded || Math.abs(p.y - tray) > 1) off++; }
  assert.ok(p.x >= T.gap.x1 + 40 && !sim.died, `over (${p.x.toFixed(0)}) in ${(i / 30).toFixed(1)} s`);
  assert.deepEqual([off, dip], [0, RAIL.sag]);
});
const rode = (bot: string, seed: number) => { let r = 0; const o = firstTimer(TUG_TOY, seed, CAST_BOTS[bot].normal!, { cap: 200, dotSetting: true, onFrame: (sim: RealPlay) => { if (sim.p.x > T.gap.x0 && sim.p.x < T.gap.x1 && sim.p.grounded && Math.abs(sim.p.y - tray) < 2) r++; } }); return { r, o }; };
test('the bots ride it (every tier on Normal, seeds 1 and 2); planted: the skill off, the kid leaps for the far bank and falls (RED)', () => onToy(() => {
  for (const bot of Object.keys(CAST_BOTS)) for (const seed of [1, 2]) { const w = rode(bot, seed); assert.ok(w.r > 60 && w.o.end === 'shrine' && w.o.rescues === 0 && w.o.harms.length === 0, `${bot} ${seed}: ${w.r} frames on the tray over the gap, ${w.o.end}, rescues ${w.o.rescues}, harms ${w.o.harms.length}`); }
  RUDE_SKILL.ride = false;
  try { const w = rode('kid', 1); assert.ok(w.o.harms.length > 0 || w.o.rescues > 0, `${w.r} ${w.o.end}`); } finally { RUDE_SKILL.ride = true; }
}));

/** a gap wider than he can fly (MEASURED in the engine 12-22: a double jump with the leaf at a full run clears 620 px on Normal, 680 on Easy) */
const WIDE = RAIL.only, FLOWN = { normal: 620, easy: 680 } as const;
const A0 = 1300, W = 1000, top2 = 900 - TROLLEY.h;
const gaps = [[A0, A0 + WIDE], [A0 + WIDE + W, A0 + 2 * WIDE + W]] as const, end = gaps[1][1];
const wide = (): DirectLayout => ({
  width: end + 900, height: 1300, waterY: 960, spawn: { x: 160, floor: 900 }, exit: { x: end + 600, floor: 900 },
  beats: [{ name: 'A', x0: 0, x1: end + 900, floors: [{ x0: 0, x1: A0, y: 900, style: S }, { x0: gaps[0][1], x1: gaps[1][0], y: 900, style: S }, { x0: end, x1: end + 900, y: 900, style: S }],
    trolleys: gaps.map(([a, b]) => ({ x0: a - 110, x1: b + 110, floor: 900, rail: 'only' as const })), softWater: gaps.map(([a, b]) => ({ x0: a, x1: b, back: { x: a - 80, floor: 900 } })) }],
});
function onWide<X>(fn: () => X): X {
  DIRECT_LEVELS[TUG_TOY] = { id: TUG_TOY, layouts: [{ normal: wide(), easy: wide() }] };
  try { return withFixtureConfig(cfg, fn); } finally { delete DIRECT_LEVELS[TUG_TOY]; setDifficulty('normal'); }
}
const livesOf = (sim: RealPlay): number => { const n = (sim.e as unknown as { lives?: number }).lives; assert.equal(typeof n, 'number'); return n!; };
const inside = (sim: RealPlay, st: TrolleyState) => sim.p.x > st.x + 2 && sim.p.x < st.x + TROLLEY.w - 2 && sim.p.y > top2 + 6 && sim.p.y <= 902;
for (const s of ['normal', 'easy'] as const) test(`it waits for its guest (${s}): never leaves without him, stands at the far bank till he is off, comes to whichever bank he is on`, () => onWide(() => {
  setDifficulty(s);
  const sim = new RealPlay(TUG_TOY, 1), v = (i = 0) => w5Of(sim).trolleyView[i].st, L = A0 - 110, R = gaps[0][1] + 110 - TROLLEY.w;
  sim.stand(700, 900);
  for (let i = 0; i < 30 * 45; i++) { sim.frame(); assert.equal(v().x, L, 'half a minute and more: it stays'); }
  sim.stand(L + TROLLEY.w / 2, top2);
  let i = 0;
  for (; i < 600 && v().x < R; i++) sim.frame();
  assert.ok(i / 30 > 7 && i / 30 < 11, `over in ${(i / 30).toFixed(1)} s`);
  for (i = 0; i < 200; i++) { sim.frame(); assert.equal(v().x, R, 'he stands on it still: it does not take him back'); }
  // (off it on the far bank, and on again: back over)
  sim.stand(R + TROLLEY.w + 60, 900);
  for (i = 0; i < 90; i++) { sim.frame(); assert.equal(v().x, R); }
  sim.stand(R + TROLLEY.w / 2, top2);
  for (i = 0; i < 600 && v().x > L; i++) sim.frame();
  assert.equal(v().x, L, 'and back with him');
}));
for (const s of ['normal', 'easy'] as const) test(`a miss (${s}): he leaps off it over the pool, is put back on his bank, it comes back beside him, never on him, and he rides over`, () => onWide(() => {
  for (const at of [0.2, 0.5, 0.8]) {
    setDifficulty(s);
    const sim = new RealPlay(TUG_TOY, 1), v = () => w5Of(sim).trolleyView[0].st, L = A0 - 110, lives = livesOf(sim);
    sim.stand(1100, 900);
    for (let i = 0; i < 20; i++) sim.frame();
    sim.stand(L + TROLLEY.w / 2, top2);
    let i = 0;
    for (; i < 600 && sim.p.x < A0 + WIDE * at; i++) sim.frame();
    sim.frame({ left: true, jump: true, press: true });
    for (i = 0; i < 12; i++) sim.frame({ left: true });
    let wet = false;
    for (i = 0; i < 300 && !(wet && sim.p.grounded && sim.p.x < A0 && sim.p.y > 895); i++) { sim.frame(); if (sim.p.y > 940) wet = true; }
    assert.ok(wet && sim.p.x < A0, `at ${at}: in the pool and back on the bank (${sim.p.x.toFixed(0)}, ${sim.p.y.toFixed(0)})`);
    let back = 0;
    for (i = 0; i < 180; i++) { sim.frame(); assert.ok(!inside(sim, v()), `at ${at}: never on him (${sim.p.x.toFixed(0)}, body ${v().x.toFixed(0)})`); if (!back && Math.abs(v().x - sim.p.x) < 140) back = i / 30 + 0.03; }
    assert.ok(back > 0 && back < 4 && livesOf(sim) === lives, `at ${at}: beside him after ${back.toFixed(1)} s`);
    sim.stand(v().x + TROLLEY.w / 2, top2);
    for (i = 0; i < 600 && sim.p.x < gaps[0][1] + 20; i++) sim.frame();
    assert.ok(sim.p.x >= gaps[0][1] + 20 && !sim.died, `at ${at}: over`);
  }
}));
test('two rails in one level, each wider than he can fly: every bot tier rides both, both settings, and never waits long', () => onWide(() => {
  assert.ok(WIDE > FLOWN.easy + 30);
  for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Array<'normal' | 'easy'>) {
    setDifficulty(s);
    const in0 = [-1, -1], out = [-1, -1];
    const o = firstTimer(TUG_TOY, 1, CAST_BOTS[bot][s]!, { cap: 200, dotSetting: true, onFrame: (sim: RealPlay) => gaps.forEach(([a, b], i) => { if (in0[i] < 0 && sim.p.x > a - 200) in0[i] = sim.t; if (out[i] < 0 && sim.p.x > b + 60) out[i] = sim.t; }) });
    assert.ok(o.end === 'shrine' && o.rescues === 0 && o.harms.length === 0, `${bot} ${s}: ${o.end}, rescues ${o.rescues}, harms ${o.harms.length}`);
    for (const i of [0, 1]) assert.ok(out[i] - in0[i] < 14, `${bot} ${s}: rail ${i + 1} took ${(out[i] - in0[i]).toFixed(1)} s, bank to bank`);
  }
}));
