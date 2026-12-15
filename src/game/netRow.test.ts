/**
 * THE CLIMBABLE NET in the REAL engine (ENG-45A piece 1; net.ts, engine.ts updateNet; the toy row direct/netHarness.ts, 4-50), both
 * settings: up grabs it from the ground; on it he climbs up, across and down slowly and stops where his thumb stops (held there, no
 * fall); up at the top puts him on the shelf; across the cascade's net he crosses a gap no jump makes and climbs onto the far ledge; a
 * jump leaps off it.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { NET_ROW as T, NET_TOY, netToyLayout } from './direct/netHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';

const play = (s: 'normal' | 'easy', fn: (r: RealPlay) => void) => {
  setDifficulty(s);
  DIRECT_LEVELS[NET_TOY] = { id: NET_TOY, layouts: [{ normal: netToyLayout('normal'), easy: netToyLayout('easy') }] };
  try {
    withFixtureConfig(threadFixtureLevel(NET_TOY), () => fn(new RealPlay(NET_TOY, 1)));
  } finally {
    delete DIRECT_LEVELS[NET_TOY];
    setDifficulty('normal');
  }
};
const run = (r: RealPlay, pad: Parameters<RealPlay['frame']>[0], frames: number) => { for (let i = 0; i < frames; i++) r.frame(pad); };

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: up grabs the net; he climbs up, across and down slowly, and stops where his thumb stops`, (t) => {
    play(s, (r) => {
      assert.equal((r.e.currentStage.nets ?? []).length, 2, 'the toy lays its two nets');
      r.stand(850, T.floor);
      run(r, {}, 10);
      run(r, { up: true }, 3);
      assert.equal(r.p.climbing, true, 'up took the net');
      assert.equal(r.p.netId, 1);
      const a = { x: r.p.x, y: r.p.y };
      run(r, { up: true }, 30);
      const up = a.y - r.p.y;
      run(r, { right: true }, 30);
      const across = r.p.x - a.x;
      const b = { x: r.p.x, y: r.p.y };
      run(r, { down: true }, 15);
      const down = r.p.y - b.y;
      const c = { x: r.p.x, y: r.p.y };
      run(r, {}, 60);
      t.diagnostic(`${s}: up ${up.toFixed(0)} px/s, across ${across.toFixed(0)} px/s, down ${(down * 2).toFixed(0)} px/s; held 2 s, moved ${Math.hypot(r.p.x - c.x, r.p.y - c.y).toFixed(1)} px`);
      assert.ok(up > 80 && up < 140, `up slowly (${up})`);
      assert.ok(across > 60 && across < 120, `across slowly (${across})`);
      assert.ok(down > 40, `down (${down})`);
      assert.ok(Math.hypot(r.p.x - c.x, r.p.y - c.y) < 1 && r.p.climbing && r.p.netId === 1, 'held still where he stopped, still on the net');
      assert.ok((r.p.netStill ?? 0) > 1.5, `counted as holding still (${r.p.netStill})`);
    });
  });

  test(`${s}: up at the top puts him on the shelf; across the cascade on the second net and up onto the far ledge`, (t) => {
    play(s, (r) => {
      r.stand(900, T.floor);
      run(r, {}, 10);
      let i = 0;
      for (; i < 30 * 8 && !(r.p.grounded && Math.abs(r.p.y - T.shelf.y) < 2); i++) r.frame({ up: true, right: true });
      assert.ok(r.p.grounded && Math.abs(r.p.y - T.shelf.y) < 2, `on the shelf (${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)})`);
      // onto the second net from the shelf's end, across the gap, up onto the far ledge
      r.stand(T.shelf.x1 - 20, T.shelf.y);
      run(r, {}, 15);
      run(r, { up: true }, 3);
      assert.equal(r.p.netId, 2, 'the cascade net taken from the shelf');
      // across at the top of the net: he never lets go over the gap, and at its far side he climbs onto the far ledge
      let j = 0, fell = false;
      for (; j < 30 * 15 && !(r.p.grounded && r.p.x >= T.far.x0 && Math.abs(r.p.y - T.far.y) < 2); j++) {
        r.frame({ right: true });
        if (!r.p.climbing && r.p.y > T.far.y + 60) fell = true;
      }
      assert.equal(fell, false, 'held the net all the way over the gap');
      const k = 0;
      t.diagnostic(`${s}: shelf in ${(i / 30).toFixed(1)} s, across and onto the far ledge in ${(j / 30).toFixed(1)} s${k ? '' : ''}`);
      assert.ok(r.p.grounded && Math.abs(r.p.y - T.far.y) < 2 && r.p.x >= T.far.x0, `on the far ledge (${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)})`);
    });
  });

  test(`${s}: a jump leaps off the net; down at its foot over the ground steps off`, () => {
    play(s, (r) => {
      r.stand(850, T.floor);
      run(r, {}, 10);
      run(r, { up: true }, 20);
      assert.equal(r.p.netId, 1);
      r.frame({ press: true, right: true });
      run(r, {}, 2);
      assert.equal(r.p.climbing, false, 'the jump let go');
      assert.equal(r.p.netId, undefined);
      run(r, {}, 60);
      assert.ok(r.p.grounded, 'and he lands');
      r.stand(850, T.floor);
      run(r, {}, 10);
      run(r, { up: true }, 10);
      let i = 0;
      for (; i < 90 && r.p.climbing; i++) r.frame({ down: true });
      run(r, {}, 20);
      assert.ok(!r.p.climbing && r.p.grounded && Math.abs(r.p.y - T.floor) < 2, `stepped off onto the ground (${r.p.y})`);
    });
  });
}

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: REAL FLIGHT (the game's InputEngine, a touch flick): a jump at the net from the ledge beside it catches it`, (t) => {
    play(s, (r) => {
      r.useRealInput();
      r.stand(T.far.x0 + 50, T.far.y);
      run(r, {}, 10);
      // a flick toward the net, then the thumb held toward it and up: he is caught on the net, well above the basin
      r.frame({ press: true, jump: true, left: true });
      let i = 0;
      for (; i < 45 && r.p.netId === undefined; i++) r.frame({ left: true, up: true });
      t.diagnostic(`${s}: caught on net ${r.p.netId} after ${i + 1} frames at (${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)})`);
      assert.equal(r.p.netId, 2, 'caught the net');
      assert.ok(r.p.y < T.far.y + 140, `caught high on it, not at the basin (${r.p.y.toFixed(0)})`);
      assert.ok(r.p.climbing);
    });
  });
}
