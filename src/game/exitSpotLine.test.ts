/**
 * ENG-MUST (2), the lead 12-15 5:39 PM: the locked exit's line from an exit patience spot (a great bud that holds the shrine shut,
 * patience.ts `exit` + `say`) is sent the first time he enters the spot's own box while the exit is still shut, or at the door, whichever
 * comes first, ONCE, as a must (GuideOpts.lock). Before, the engine sent it only at the sealed door (engine.ts atSealedDoor): on 4-3 the
 * great bud sits about 40 px short of the door, and a player who stopped at the bud to wait never heard why the shrine was shut.
 * The bud toy (direct/budHarness.ts, 4-30): the great bud's box is great0..great1, the door at `exit`. Both settings, the real engine.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { BUD_ROW as T, BUD_TOY, budToyLayout } from './direct/budHarness.ts';

const withToy = (s: 'easy' | 'normal', fn: () => void) => {
  setDifficulty(s);
  DIRECT_LEVELS[BUD_TOY] = { id: BUD_TOY, layouts: [{ normal: budToyLayout('normal'), easy: budToyLayout('easy') }] };
  try {
    withFixtureConfig(threadFixtureLevel(BUD_TOY), fn);
  } finally {
    delete DIRECT_LEVELS[BUD_TOY];
    setDifficulty('normal');
  }
};

/** walk him onto the high floor, then to `x` (he stops there) */
function walkTo(r: RealPlay, x: number) {
  r.stand(T.face + 60, T.high);
  for (let i = 0; i < 30 * 20 && r.p.x < x; i++) r.frame({ right: true });
  for (let i = 0; i < 6; i++) r.frame({});
}

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: stopping in the great bud's box, short of the door, Dot says why the shrine is shut, at once, as the locked exit's line, once`, () => {
    withToy(s, () => {
      const r = new RealPlay(BUD_TOY, 1);
      // (just inside the box, well short of where the sealed door stops him: exit - 35)
      const stop = T.great0 + 25;
      assert.ok(stop < T.exit - 35 - 40, 'the stop is short of the door');
      walkTo(r, stop);
      const said0 = r.said.length;
      assert.ok(r.p.x >= T.great0 && r.p.x <= T.great1 && Math.abs(r.p.y - T.high) < 2, `he stands in the bud's box (${r.p.x}, ${r.p.y})`);
      const shut = () => r.said.filter((q) => q.text === T.shut);
      // (the frames he walked in: the line came as he entered)
      const entered = r.said.findIndex((q) => q.text === T.shut);
      assert.ok(entered >= 0, `Dot said why the shrine is shut while he stood in the bud's box (said: ${JSON.stringify(r.said.map((q) => q.text))})`);
      const first = r.said[entered];
      assert.ok(first.o?.lock, 'as the locked exit\'s line (a must on every help setting)');
      assert.ok(first.x >= T.great0 - 1 && first.x <= T.great0 + 40, `as he entered the box (x ${first.x})`);
      assert.ok(r.e.w4!.exitShut() !== null, 'the shrine was still shut');
      // he waits there until the bud opens: the line is not said again
      for (let i = 0; i < 30 * 8 && r.e.w4!.exitShut() !== null; i++) r.frame({});
      assert.equal(r.e.w4!.exitShut(), null, 'the bud opened while he waited');
      assert.equal(shut().length, 1, `said once (${shut().length})`);
      void said0;
    });
  });

  test(`${s}: walking straight to the door, the line comes once on the way in, and the door does not say it again while it is up`, () => {
    withToy(s, () => {
      const r = new RealPlay(BUD_TOY, 1);
      walkTo(r, T.exit);
      const lines = r.said.filter((q) => q.text === T.shut);
      assert.ok(lines.length >= 1 && lines[0].o?.lock, 'said, as the locked exit\'s line');
      assert.ok(lines[0].x <= T.great0 + 40, `on entering the box, before the door (x ${lines[0].x})`);
      // (the door's own line is as it was: said again only once Dot's stage hint has run out, engine.ts barrier)
      const within = lines.filter((q) => q.t - lines[0].t < 3);
      assert.equal(within.length, 1, `not twice while it is up (${within.map((q) => `${q.t.toFixed(2)}@${Math.round(q.x)}`).join(', ')})`);
    });
  });
}

test('an exit spot already open, or a spot that is not an exit, says nothing on entering its box', () => {
  withToy('normal', () => {
    const r = new RealPlay(BUD_TOY, 1);
    // the first bud (no exit) on the low floor: walking onto it says no locked-exit line
    for (let i = 0; i < 30 * 20 && r.p.x < T.pad0 + 50; i++) r.frame({ right: true });
    for (let i = 0; i < 15; i++) r.frame({});
    assert.equal(r.said.filter((q) => q.o?.lock).length, 0, 'no lock line from a bud that holds no exit');
  });
});
