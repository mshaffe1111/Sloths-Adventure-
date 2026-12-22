/**
 * THE HALF-PIPE (ENG-47A; World 4's mix, 4-7: "a mossy half-pipe throws him up, back and down, if the slide piece allows it", R3).
 * The lead's ruling (12-15, 9:29 PM ET): no new engine piece; the half-pipe is "down, up the far wall and out on its lip". The slide
 * allows that, and refuses the rest:
 *   - a deep U (its near wall about 31°, its far wall about 32°, the cap) whose far wall ends in a LIP lays clean (the builder's check and
 *     the level check), and in the REAL engine, both settings, nothing pressed, he rides down, up the far wall and is thrown UP out of
 *     it onto the flat beyond: no rocking back, no set-back;
 *   - the same U with its far lip higher than he can climb (planted): the ride rocks back and forth and stops in the valley, where only
 *     the set-back (MOSS.stuck) gets him out. The builder's check (mossFaults' way in) refuses it at lay time, both settings, naming
 *     the rocks and the valley (what the engine then does, the set-back from a valley, is mossSlide.test.ts's ruling (A) test).
 * (At the top speed, 600 px/s, a wall takes him up v²/2g, about 144 px; 104 on Easy: a half-pipe's far wall is short.)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout, type Setting } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { validateStage } from './levelCheck.ts';
import { MOSS_TOY } from './direct/mossHarness.ts';
import { mossFaults, type MossRun } from './mossSlide.ts';
import { GameEngine } from './engine.ts';

/** the pipe's row: the top floor, the U, the flat past its far lip, the shrine */
const P = { width: 3200, top: 500, start: 900, bottom: { x: 1650, y: 960 }, lip: { x: 1795, y: 870 }, flat: 900, flat0: 1800, exit: 2900 } as const;
/** the planted pipe: its far wall climbs 200 px (past what he can climb), so he comes back */
const HIGH_LIP = { x: 2000, y: 760 } as const;

const pipe = (lip: { x: number; y: number }): MossRun => ({ pts: [{ x: P.start, y: P.top }, P.bottom, lip], ends: ['ground', 'lip'] });

function layout(lip: { x: number; y: number } = P.lip): DirectLayout {
  const flat0 = Math.max(P.flat0, lip.x + 5);
  return {
    width: P.width, height: 1400, spawn: { x: 160, floor: P.top }, exit: { x: P.exit, floor: P.flat },
    beats: [
      { name: 'A the top', x0: 0, x1: P.start, floors: [{ x0: 0, x1: P.start, y: P.top, style: 'moss_stone' }] },
      { name: 'B the pipe', x0: P.start, x1: lip.x, moss: [pipe(lip)], floors: [{ x0: P.bottom.x - 40, x1: lip.x, y: 1300, style: 'moss_stone' }] },
      { name: 'C the flat', x0: lip.x, x1: P.width, floors: [{ x0: flat0, x1: P.width, y: P.flat, style: 'moss_stone' }] },
    ],
  };
}

let setBacks = 0;
const proto = GameEngine.prototype as unknown as { mossSetBack: (this: unknown) => void };
const setBack = proto.mossSetBack;
proto.mossSetBack = function (this: unknown) { setBacks++; return setBack.call(this); };

/** from the top: Right until he is on the moss, then nothing; how the ride went */
function ride(s: Setting, L: DirectLayout) {
  setDifficulty(s);
  DIRECT_LEVELS[MOSS_TOY] = { id: MOSS_TOY, layouts: [{ normal: L, easy: L }] };
  try {
    return withFixtureConfig(threadFixtureLevel(MOSS_TOY), () => {
      const r = new RealPlay(MOSS_TOY, 1);
      const e = r.e as unknown as { mossRide: { v: number } | null };
      r.useRealInput();
      r.stand(P.start - 60, P.top);
      setBacks = 0;
      let on = false, rocks = 0, last = 1, thrown = false, rise = Infinity;
      for (let i = 0; i < 30 * 25; i++) {
        r.frame(on ? {} : { right: true });
        const m = e.mossRide;
        on ||= !!m;
        if (m && m.v !== 0 && Math.sign(m.v) !== last) { rocks++; last = Math.sign(m.v); }
        if (on && !m && !r.p.grounded && r.p.x >= P.lip.x - 2) { thrown = true; rise = Math.min(rise, r.p.y); }
        if (on && !m && r.p.grounded) return { landed: { x: r.p.x, y: r.p.y }, rocks, thrown, rise, setBacks };
        if (setBacks) return { landed: null, rocks, thrown, rise, setBacks };
      }
      return { landed: null, rocks, thrown, rise, setBacks };
    });
  } finally {
    delete DIRECT_LEVELS[MOSS_TOY];
    setDifficulty('normal');
  }
}

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: the half-pipe (down, up the far wall, out on its lip) lays clean; he is thrown up out of it onto the flat, no rocking, no set-back`, () => {
    const L = layout();
    assert.deepEqual(mossFaults([pipe(P.lip)], () => true), []);
    setDifficulty(s);
    const st = layDirect(threadFixtureLevel(MOSS_TOY), L, s);
    assert.deepEqual(validateStage(st).errors, []);
    setDifficulty('normal');
    const g = ride(s, L);
    assert.ok(g.thrown && g.rise < P.lip.y, `not thrown up off the far lip: ${JSON.stringify(g)}`);
    assert.ok(g.landed && g.landed.x > P.lip.x && Math.abs(g.landed.y - P.flat) < 2, `not down on the flat past the lip: ${JSON.stringify(g)}`);
    assert.equal(g.rocks, 0, 'he rocked back');
    assert.equal(g.setBacks, 0, 'he was set back');
  });

  test(`${s} (planted): a far lip higher than he can climb brings him back: the builder's check refuses it`, () => {
    setDifficulty(s);
    try {
      assert.throws(() => layDirect(threadFixtureLevel(MOSS_TOY), layout(HIGH_LIP), s), /a ride in from its left end rocks back and forth \d+ times and stops in a valley/);
    } finally {
      setDifficulty('normal');
    }
  });
}
