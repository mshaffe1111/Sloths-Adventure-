/**
 * THE FLIGHT (ENG-35H item 3; engine card rule 4): Pokey's REAL run on the real engine (RealPlay, the held arrow as the phone's held
 * thumb) against the Old Thorn's chase, both settings, on the roof-rail toy (direct/railHarness.ts). The race Pitch 3 sets: it sees him
 * moving under it, its tell, the chase; the next lantern's light 600 px on. Measured: when he is in the light, when its head comes to the
 * light's edge (it never enters), the margin between, and whether its tip ever touched him. Then the other half: he stops in the OPEN
 * mid-race, and its tip finds him (after its shadow). The counts lines are the report's (reference/qa-reports/ENG-35H/REPORT.md).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { THORN_LANTERN, THORN_TOY, thornToyLayout, thornToyLures } from './direct/railHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import { chaseOf, railHurt, railY, shadowOf } from './predators/rail.ts';
import { tellOf } from './predators/core.ts';
import { PHYS } from './physics.ts';
import type { CastPlay } from './castPlay.ts';

const DT = 1 / 30;
const FLOOR = 770;
const EDGE = THORN_LANTERN.x - THORN_LANTERN.reach;
const START = EDGE - 600;

function played<T>(easy: boolean, fn: (sim: RealPlay, cast: CastPlay) => T): T {
  if (DIRECT_LEVELS[THORN_TOY]) throw new Error(`${THORN_TOY} is already a direct level`);
  DIRECT_LEVELS[THORN_TOY] = { id: THORN_TOY, layouts: [{ normal: thornToyLayout('normal'), easy: thornToyLayout('easy') }] };
  try {
    return withFixtureConfig({ ...threadFixtureLevel(THORN_TOY), unlocked: true }, () => {
      setDifficulty(easy ? 'easy' : 'normal');
      try {
        const sim = new RealPlay(THORN_TOY, 1);
        const e = sim.e as unknown as { proto: { cast: { lures?: unknown[] } }; cast: CastPlay; startCast(): void };
        // (the toy's lantern into its cast, as the page's loader lays it: threadFixtureStage.ts)
        e.proto.cast.lures = thornToyLures();
        e.startCast();
        return fn(sim, e.cast);
      } finally { setDifficulty('normal'); }
    });
  } finally { delete DIRECT_LEVELS[THORN_TOY]; }
}

/** the head wary right over him, looking (it heard him land there): what he does next is the race */
function waryOver(cast: CastPlay, x: number): void {
  const s = cast.railers[0].s;
  Object.assign(s, { asleep: false, phase: 'hunt', t: 0, drawn: true, goalX: x, look: 0, x, y: railY(s.rail!.pts, x) });
  Object.assign(s.rail!, { mood: 'wary', search: -1, tip: 'none' });
}

test('the race: his real run to the lantern 600 px on against the chase, both settings (the flown margin; the board\'s 230 flown beside it)', () => {
  for (const chase of [undefined, 230]) {
    for (const easy of [false, true]) {
      played(easy, (sim, cast) => {
        const m = cast.railers[0];
        // (a chase flown beside the data's: its Normal speed set, Easy's multiple kept)
        if (chase) m.def = { ...m.def, speed: { ...m.def.speed, hunt: chase } };
        sim.stand(START, FLOOR);
        sim.wait(0.6);
        waryOver(cast, START);
        const s = m.s;
        let tTell = -1, tChase = -1, tHim = -1, gap = NaN, touched = false, top = 0;
        const t0 = sim.t;
        for (let i = 0; i < 30 * 12 && tHim < 0; i++) {
          sim.frame({ right: true });
          top = Math.max(top, Math.abs(sim.p.vx));
          if (tTell < 0 && s.phase === 'tell') tTell = sim.t - t0;
          if (tChase < 0 && s.phase === 'act') tChase = sim.t - t0;
          if (railHurt(m.def, s)) touched = true;
          if (tHim < 0 && sim.p.x >= EDGE) { tHim = sim.t - t0; gap = sim.p.x - s.x; }
        }
        // (the margin: how far behind him its head is when he steps into the light, in seconds of its chase)
        const v = chaseOf(m.def, easy);
        console.log(`RACE ${chase ? `chase ${chase} (flown beside)` : 'chase as data'} ${easy ? 'easy' : 'normal'}: his top speed ${top.toFixed(0)} px/s (PHYS.maxRun ${PHYS.maxRun}); chase ${v.toFixed(0)} px/s; tell ${tellOf(m.def, easy).toFixed(2)} s from ${tTell.toFixed(2)} s; chase from ${tChase.toFixed(2)} s; he in the light at ${tHim.toFixed(2)} s, its head ${gap.toFixed(0)} px behind: MARGIN ${(gap / v).toFixed(2)} s; touched ${touched}`);
        assert.ok(tTell >= 0 && tChase >= 0, 'it saw him run under it and gave chase');
        assert.ok(tHim > 0 && gap > 0, 'he made the light first');
        assert.equal(touched, false, 'a runner who keeps running reaches the light untouched');
      });
    }
  }
});

test('the other half: he stops in the OPEN mid-race; its tip finds him after its shadow, both settings', () => {
  for (const easy of [false, true]) {
    played(easy, (sim, cast) => {
      sim.stand(START, FLOOR);
      sim.wait(0.6);
      waryOver(cast, START);
      const s = cast.railers[0].s;
      const def = cast.railers[0].def;
      const t0 = sim.t;
      let shadowAt = -1, touchAt = -1;
      // (he runs 1.2 s, then lets go in the open: between the toy's curtains, short of the light)
      for (let i = 0; i < 30 * 12 && touchAt < 0; i++) {
        sim.frame(sim.t - t0 < 1.2 ? { right: true } : {});
        if (shadowAt < 0 && s.rail!.tip === 'shadow') shadowAt = sim.t - t0;
        if (touchAt < 0 && railHurt(def, s)) touchAt = sim.t - t0;
      }
      console.log(`STOP ${easy ? 'easy' : 'normal'}: he stopped at x ${Math.round(sim.p.x)} (open: the curtains are 1150-1320, 2050-2220); tip shadow at ${shadowAt.toFixed(2)} s, touch at ${touchAt.toFixed(2)} s: shadow showed ${(touchAt - shadowAt).toFixed(2)} s (rule ${shadowOf(def, easy)} s)`);
      assert.ok(shadowAt > 0 && touchAt > shadowAt, 'its tip found him');
      assert.ok(touchAt - shadowAt >= shadowOf(def, easy) - 1e-6, 'after its full shadow');
    });
  }
});

test('the hide: he runs into a moss curtain and lets go; it loses him, searches the spot, and goes back to sleep, never touching him', () => {
  for (const easy of [false, true]) {
    played(easy, (sim, cast) => {
      // (he starts under it, 200 px short of the curtain at 2050-2220; it sees him go)
      const from = 1880;
      sim.stand(from, FLOOR);
      sim.wait(0.6);
      waryOver(cast, from);
      const s = cast.railers[0].s;
      const def = cast.railers[0].def;
      const t0 = sim.t;
      let lostAt = -1, sleptAt = -1, touched = false, hunted = false;
      for (let i = 0; i < 30 * 20 && sleptAt < 0; i++) {
        // (he runs until he is well inside the curtain, then lets go)
        sim.frame(sim.p.x < 2135 ? { right: true } : {});
        // (hunting: its tell or its chase; on Easy he is in the curtain and still before its 1.6 s tell ends, so it never chases)
        if (s.phase === 'tell' || s.phase === 'act') hunted = true;
        if (railHurt(def, s)) touched = true;
        if (hunted && lostAt < 0 && s.rail!.search >= 0) lostAt = sim.t - t0;
        if (lostAt >= 0 && s.rail!.mood === 'asleep') sleptAt = sim.t - t0;
      }
      console.log(`HIDE ${easy ? 'easy' : 'normal'}: hunted ${hunted}; he let go at x ${Math.round(sim.p.x)}; lost at ${lostAt.toFixed(2)} s, asleep again at ${sleptAt.toFixed(2)} s; touched ${touched}`);
      assert.ok(hunted, 'it hunted him');
      assert.ok(lostAt > 0 && sleptAt > lostAt, 'it lost him in the curtain and slept again');
      assert.equal(touched, false);
    });
  }
});
