/**
 * THE DOWN TOWER OF WORLD 3, second part: w3-still-dark, the stillness 3-1's n1 teaches. Cut out of w3Tower.test.ts (REL-52, 12-24) by whole tests, not a word of one changed:
 * that file alone took 41 minutes on GitHub. The rolls both parts read are built in w3TowerHarness.ts. Cut once more the same way (REL-52, 12-30: 35 minutes): its two planted faults are w3TowerDarkPlanted.test.ts.
 */
import '../../headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { W3_DOWN_TOWER, W3_LESSON, w3StillDark } from './w3.ts';
import { stillTeachMisses } from './w3TowerDarkHarness.ts';

// ───────────────────────────── w3-still-dark: 3-1's n1 teaches the glowworms' stillness ─────────────────────────────

test('w3-still-dark: with the brief teaching the stillness, n1 is laid a teach by it on every seed x both', () => {
  assert.equal(w3StillDark.teaches, W3_LESSON.still);
  assert.deepEqual(stillTeachMisses(W3_DOWN_TOWER, 'still', [W3_LESSON.still]), []);
});

test('w3-still-dark: a short safe dark, one sleeping glowworm, a walk-off drop 8-20 px across, every shelf at least 120 px', () => {
  const [a, b] = w3StillDark.pieces;
  assert.equal(w3StillDark.pieces.length, 2);
  for (const p of w3StillDark.pieces) assert.ok((typeof p.w === 'number' ? p.w : p.w[0]) >= 120, `${p.key} at least 120 px`);
  const pl = b.place as { kind: string; dy: [number, number]; gapPx: [number, number] };
  assert.equal(pl.kind, 'jump');
  assert.ok(pl.gapPx[1] <= 20 && pl.dy[1] <= 110, 'a step off the rim lands on the next shelf, a short drop: nothing under it to fall into');
  const lights = w3StillDark.sockets.filter((k) => k.role === 'prop').flatMap((k) => k.allow ?? []);
  assert.deepEqual(lights, ['darkFrom', 'darkToGlow'], 'the glowworms\' dark, from the first shelf to the landing');
  assert.equal(a.key, w3StillDark.entry.piece);
});
