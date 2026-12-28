/** World 7's short carved slabs (shortSlab.ts): never the long carving pressed together */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { KIT_FRAMES } from './kitAtlasData.ts';
import { LENGTHS, SLAB_TALL, lengthFor, slabsIn } from './shortSlab.ts';
import { generateAllLevels } from './worldsData.ts';
import { generateStage } from './stageGenerator.ts';

const { w: WHOLE, h: TALL } = KIT_FRAMES[7].branch, K = 30 / TALL;

test('the lengths: as tall as the kit\'s own ledge, each a little longer than the last, whole in the picture', () => {
  assert.equal(TALL, SLAB_TALL, 'the kit\'s ledge was painted anew: run tools/art/w7/shortslab.py again');
  LENGTHS.forEach(([x, y, w], i) => { assert.ok(x >= 0 && y >= 0 && w > 100); if (i) assert.ok(w > LENGTHS[i - 1][2] && w / LENGTHS[i - 1][2] < 1.12, `${LENGTHS[i - 1][2]} to ${w}`); });
});

test('whatever a slab\'s length, its picture is pressed or pulled by a sixteenth at the most; a long one is the kit\'s own', () => {
  for (let w = 40; w < (WHOLE * 0.95) * K; w += 0.5) { const at = lengthFor(w / K, WHOLE); assert.ok(at, `${w} px has none`); const pull = w / K / at[2]; assert.ok(pull > 0.94 && pull < 1.065, `${w} px: ${pull.toFixed(3)}`); }
  assert.equal(lengthFor(WHOLE * 0.96, WHOLE), null); assert.equal(lengthFor(WHOLE * 3, WHOLE), null); assert.equal(lengthFor(20 / K, WHOLE), null, 'a sliver is no ledge');
});

test('every short ledge of World 7\'s levels has its length, on both settings', () => {
  let n = 0;
  for (const l of generateAllLevels().filter((q) => q.worldIndex === 7)) for (const s of ['normal', 'easy'] as const)
    for (const p of generateStage({ ...l, unlocked: true }, s).platforms) if (p.height < 50 && !p.art && !p.stone && p.width >= 40 && p.width / K < WHOLE * 0.95) { n++; assert.ok(lengthFor(p.width / K, WHOLE), `${l.id} ${s}: ${p.width} px`); }
  assert.ok(n > 100, `${n} of them`);
});

test('a long ledge is several slabs end to end, each near the length it is painted; one up to a third longer is one', () => {
  const one = (54 * WHOLE) / TALL;
  for (let w = 340; w < 4000; w += 3) { const n = slabsIn(w, one), pull = w / n / one; assert.ok(n === 1 ? pull <= 1.33 : pull > 0.66 && pull < 1.26, `${w} px in ${n}: ${pull.toFixed(2)}`); }
  assert.deepEqual([420, 520, 960, 1500].map((w) => slabsIn(w, one)), [1, 2, 3, 5]);
});
