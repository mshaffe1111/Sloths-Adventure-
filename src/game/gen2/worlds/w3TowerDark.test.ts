/**
 * THE DOWN TOWER OF WORLD 3, second part: w3-still-dark, the stillness 3-1's n1 teaches. Cut out of w3Tower.test.ts (REL-52, 12-24) by whole tests, not a word of one changed:
 * that file alone took 41 minutes on GitHub. The rolls both parts read are built in w3TowerHarness.ts.
 */
import '../../headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCode } from '../nodeCode.ts';
import type { SectionTemplate } from '../types.ts';
import { W3_DOWN_TOWER, W3_LESSON, w3StillDark } from './w3.ts';
import { CODE, SEEDS, BOTH, roll } from './w3TowerHarness.ts';

// ───────────────────────────── w3-still-dark: 3-1's n1 teaches the glowworms' stillness ─────────────────────────────

/** the code's first teach token (`Tg1`, after the arrival: node n2; the REPORT's "n1" is the first beat), as LAID (the realised code,
 *  gen2.codeString: what was built, level.md rule 27), and the brick that laid it, or the throw */
const TEACH_AT = parseCode(CODE).findIndex((t, i) => i > 0 && /^T/.test(CODE.split(/\s+/)[i]));
function n1Of(seed: number, d: (typeof BOTH)[number], tower: readonly SectionTemplate[], tag: string, teaches: string[]): string {
  try {
    const b = roll(seed, d, tower, tag, teaches);
    return `${(b.gen2.codeString ?? '').split(/\s+/)[TEACH_AT] ?? '?'} ${b.gen2.sections.find((s) => s.node === `n${TEACH_AT + 1}`)?.template ?? 'none'}`;
  } catch (e) { return `throw ${(e as Error).message.slice(0, 120)}`; }
}
/** the check: n1 is laid a TEACH (its token T) by the stillness brick, on every seed x both; else each miss is named */
const stillTeachMisses = (tower: readonly SectionTemplate[], tag: string, teaches: string[]) =>
  SEEDS.flatMap((s) => BOTH.map((d) => `${d} ${s}: ${n1Of(s, d, tower, tag, teaches)}`)).filter((l) => !/: T\S* w3-still-dark$/.test(l));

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

test('PLANTED: the stillness key out of the brief -> n1 is laid back as a practise (the check goes red)', () => {
  const misses = stillTeachMisses(W3_DOWN_TOWER, 'nokey', []);
  assert.ok(misses.length === SEEDS.length * BOTH.length && misses.every((l) => /: P\S* /.test(l)), `n1 laid as practise on every roll: ${misses.join('; ')}`);
});

test("PLANTED: w3-still-dark's teaches removed -> no section teaches the stillness, n1 is no teach of it (the check goes red)", () => {
  const planted = W3_DOWN_TOWER.map((t) => (t === w3StillDark ? { ...t, teaches: undefined } : t));
  const misses = stillTeachMisses(planted, 'noteach', [W3_LESSON.still]);
  assert.equal(misses.length, SEEDS.length * BOTH.length, `every roll misses: ${misses.join('; ')}`);
});
