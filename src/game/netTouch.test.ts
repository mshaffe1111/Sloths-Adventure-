/**
 * THE NET BY THUMB (ENG-45A piece 1; net.ts, touchGestures.ts onNet, padControl.ts onNet): the whole touch chain (touchRig.ts: the real
 * recogniser, the real InputEngine, the real engine at 30 fps) on the net toy (direct/netHarness.ts, 4-50). On a trunk a climbing stroke's
 * sideways drift is held off (CT-4) and a climb that starts re-centres the steer; on a net that pinned him to straight up and down. Here:
 * a slide up and over climbs up AND across at once, a slide across climbs across and never hops him off, on the Pad and by touch, phone
 * held sideways (1034) and upright (390).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { TouchRig, stroke } from './touchRig.ts';
import { PadInput } from './padControl.ts';
import { withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { NET_ROW as T, NET_TOY, netToyLayout } from './direct/netHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';

type Way = 'pad' | 'touch';
const WAYS: Array<[Way, number]> = [['pad', 1034], ['touch', 1034], ['touch', 390]];

function onToy(width: number, fn: (r: TouchRig) => void) {
  DIRECT_LEVELS[NET_TOY] = { id: NET_TOY, layouts: [{ normal: netToyLayout('normal'), easy: netToyLayout('easy') }] };
  try {
    withFixtureConfig(threadFixtureLevel(NET_TOY), () => fn(new TouchRig(NET_TOY, 1, width)));
  } finally {
    delete DIRECT_LEVELS[NET_TOY];
  }
}

/** hold the thumb pushed (dx, dy) for `ms` (screen px: + right, + down), then lift */
function hold(r: TouchRig, way: Way, dx: number, dy: number, ms: number) {
  if (way === 'pad') {
    r.input.source = 'pad';
    const pad = new PadInput(r.input);
    pad.pad(dx, dy);
    r.run(ms);
    pad.padUp();
    r.run(100);
  } else {
    r.input.source = 'gesture';
    // (a slide, not a flick: a quick flick up and over lets go, as off a trunk, the test after)
    r.push(stroke(1, [[0, 160, 600], [450, 160 + dx * 2, 600 + dy * 2]], false));
    r.run(ms);
    r.push([{ t: 0, k: 'u', id: 1, x: 160 + dx * 2, y: 600 + dy * 2 }]);
    r.run(100);
  }
}

for (const [way, width] of WAYS) {
  test(`${way} ${width}: up takes the net; a slide up and over climbs up and across at once; a slide across climbs across, never off`, (t) => {
    onToy(width, (r) => {
      r.r.stand(760, T.floor);
      r.clear();
      r.run(300);
      hold(r, way, 0, -45, 400);
      assert.equal(r.p.netId, 1, 'up took the net');
      const a = { x: r.p.x, y: r.p.y };
      hold(r, way, 34, -34, 900);
      const b = { x: r.p.x, y: r.p.y };
      t.diagnostic(`${way} ${width}: up-and-over moved ${(b.x - a.x).toFixed(0)} across, ${(a.y - b.y).toFixed(0)} up`);
      assert.equal(r.p.netId, 1, 'still on the net');
      assert.ok(b.x - a.x > 30 && a.y - b.y > 30, `up AND across (${(b.x - a.x).toFixed(0)}, ${(a.y - b.y).toFixed(0)})`);
      hold(r, way, -45, 0, 1500);
      t.diagnostic(`${way} ${width}: across moved ${(r.p.x - b.x).toFixed(0)}`);
      assert.equal(r.p.netId, 1, 'a long slide across never hops him off a net');
      assert.ok(b.x - r.p.x > 60, `across (${(b.x - r.p.x).toFixed(0)})`);
    });
  });
}

test('touch: a quick flick up and over still leaps off the net, the way it leans (as off a trunk)', () => {
  onToy(1034, (r) => {
    r.r.stand(760, T.floor);
    r.clear();
    r.run(300);
    hold(r, 'touch', 0, -45, 400);
    assert.equal(r.p.netId, 1);
    r.push(stroke(1, [[0, 160, 600], [90, 220, 520]]));
    r.run(300);
    assert.equal(r.p.netId, undefined, 'let go');
    assert.ok(r.p.vx > 0 || r.p.x > 800, 'leapt the way it leaned');
  });
});
