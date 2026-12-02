/**
 * R-165.636 (KIT-W3a-ac 11-30), the light half: 3-1's beat 3 is glowing caps, always lit, cap to cap over dark water, and World 3 had no
 * always-lit light (every glowworm sleeps but the cave mouth's). The always-lit CAP light a brick names (dark.ts capLight /
 * DARK_CAP_PROP): over the cap, lit from the first frame, never asleep, and counted lit by the dark judges. A SHAPE toy: two caps between
 * two banks in a glowworm dark over the water; the hop onto each cap lands under the cap's own light, which never sleeps and is lit at
 * once (litAfter 0); laid before or after the dark, the same lights. Planted: the same toy with no caps named lays a SLEEPING glowworm
 * over the first cap's landing, so the cap's light is what lights it.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Platform } from '../types.ts';
import type { StageSink } from './types.ts';
import { awakeLights, DARK_CAP_PROP, DARK_EMIT, DARK_GLOW, DARK_ZONE, darkGaps, darkRims, litAfter } from './dark.ts';

const piece = (id: number, x0: number, x1: number, y: number): Platform => ({ id, x: x0, y, width: x1 - x0, height: 40, type: 'solid' });
function sink(): StageSink {
  const platforms = [piece(1, 0, 300, 1000), piece(2, 400, 520, 1000), piece(3, 640, 760, 1000), piece(4, 880, 1200, 1000), piece(5, 0, 1280, 1500)];
  return { platforms, enemies: [], collectibles: [], proto: {}, extras: {}, zones: [], nextPlatformId: () => 99, nextCollectibleId: () => 99 } as unknown as StageSink;
}
const emit = (id: string, out: StageSink, x: number, y: number) => DARK_EMIT[id]({ x, y } as never, undefined as never, out);
/** the toy laid: the dark from the left bank to the right one (glowworms), and a cap named on each cap, `capsFirst` or after */
function lay(caps: boolean, capsFirst = false) {
  const out = sink();
  const capsOn = () => { if (caps) { emit(DARK_CAP_PROP, out, 460, 1000); emit(DARK_CAP_PROP, out, 700, 1000); } };
  if (capsFirst) capsOn();
  emit('darkFrom', out, 0, 1000);
  emit('darkToGlow', out, 1200, 1000);
  if (!capsFirst) capsOn();
  return out;
}
const capLights = (out: StageSink) => out.zones[0].lights!.filter((l) => l.id === undefined && !l.clock);

test('R-165.636: a cap a brick names hangs an always-lit light over it: no sleep, no id (no glowworm), no clock; over its middle at the firefly lift, the glowworm reach', () => {
  const out = lay(true);
  assert.equal(out.zones.length, 1);
  const caps = capLights(out);
  assert.equal(caps.length, 2, `two cap lights: ${JSON.stringify(out.zones[0].lights)}`);
  for (const [l, mid] of [[caps.find((c) => c.x < 600)!, 460], [caps.find((c) => c.x > 600)!, 700]] as const) {
    assert.deepEqual(l, { x: mid, y: 1000 - DARK_ZONE.lightUp, r: DARK_GLOW.light }, 'lit, over the cap');
    assert.equal(litAfter(l, mid, 1000, 1), 0, 'lit from the first frame (no stop needed)');
  }
  // (the lay's own wake pass never touches it: still no sleep field, and it is not counted as a woken glowworm)
  const awake = awakeLights(out.platforms, out.zones[0]);
  for (const l of caps) { assert.ok(!awake.has(l)); assert.equal('sleep' in l, false); }
});

test('R-165.636: the hop onto each cap lands under the cap\'s own light, counted lit by the judges (darkGaps names neither cap rim); laid before or after the dark, the same lights', () => {
  for (const capsFirst of [false, true]) {
    const out = lay(true, capsFirst);
    const caps = capLights(out);
    for (const [from, onto] of [[1, 2], [2, 3]]) {
      const r = darkRims(out).find((q) => q.piece.id === from && q.dir === 1 && q.onto.id === onto);
      assert.ok(r, `the hop from ${from} onto cap ${onto}`);
      assert.ok(r.light && caps.includes(r.light) && !r.light.sleep, `its landing's light is the cap's, lit (capsFirst ${capsFirst})`);
    }
    const named = darkGaps(out, 'easy');
    assert.ok(!named.some((m) => /right end of (0-300|400-520)\)/.test(m)), `no cap rim named: ${named.join(' | ')}`);
    assert.deepEqual(capLights(out).map((l) => [l.x, l.y]).sort(), capLights(lay(true, !capsFirst)).map((l) => [l.x, l.y]).sort());
  }
});

test('R-165.636 planted: the same toy with no cap named lays a SLEEPING glowworm over the first cap\'s landing (no light is on there)', () => {
  const out = lay(false);
  assert.equal(capLights(out).length, 0);
  const r = darkRims(out).find((q) => q.piece.id === 1 && q.dir === 1 && q.onto.id === 2)!;
  assert.ok(r.light?.sleep, 'without the cap, its landing\'s light sleeps');
});
