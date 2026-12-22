/**
 * THE TROLLEY'S SILK RAIL (ENG-W5G; 5-6 beat 6, the lead's ruling 12-22; w5Kit.ts Trolley.rail, lay.ts trolleyFaults, tools/inspect/rudeBot.ts `ride`), on toy
 * 5-52's last beat: the maker lays one gap on a rail only with banks, bark and a pool or a flag close before it; the real engine carries him over it on the
 * tray, dipping with the silk, never dropped, both settings; it comes all the way in to one who waits on the bank; the bots ride it. Planted: RED.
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
import { RAIL, TROLLEY, type Trolley, type TrolleyState } from './w5Kit.ts';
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
const lay = (o: { rail?: true; gap?: [number, number]; flag?: number; pool?: boolean; second?: boolean }) => {
  const [a, b] = o.gap ?? [1300, 1600];
  const floors = [{ x0: 0, x1: a, y: 900, style: S }, ...(o.second ? [{ x0: b, x1: 1640, y: 900, style: S }, { x0: 1700, x1: 4000, y: 900, style: S }] : [{ x0: b, x1: 4000, y: 900, style: S }])];
  const L: DirectLayout = {
    width: 4000, height: 1300, ...(o.pool ? { waterY: 960 } : {}), spawn: { x: 160, floor: 900 }, exit: { x: 3800, floor: 900 },
    beats: [{ name: 'A', x0: 0, x1: 4000, floors, trolleys: [{ x0: 1190, x1: 1800, floor: 900, ...(o.rail ? { rail: true } : {}) }], ...(o.flag ? { flags: [{ x: o.flag, floor: 900 }] } : {}), ...(o.pool ? { softWater: [{ x0: a, x1: b, back: { x: a - 80, floor: 900 } }] } : {}) }],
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
  for (let i = 0; i < 30 * 40 && !(v().x === T.rail.x0 && v().phase !== 'roll'); i++) sim.frame();
  assert.equal(v().x, T.rail.x0, 'in at his bank');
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
