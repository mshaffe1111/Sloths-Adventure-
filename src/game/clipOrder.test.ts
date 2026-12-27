/** Pokey's clips on a slow line (heroClips.ts): while a level's pictures are on their way none of the three no level begins with is asked for; then the mega blow, the lean, the rub, one after the other; and what he shows only standing still after them */
import test from 'node:test';
import assert from 'node:assert/strict';

const asked: string[] = [], waiting = new Map<string, () => void>();
class Bitmap { constructor(readonly url: string) {} width = 100; height = 100; close() {} }
(globalThis as Record<string, unknown>).ImageBitmap = Bitmap;
(globalThis as Record<string, unknown>).document ??= { createElement: () => ({ getContext: () => null }) };
(globalThis as Record<string, unknown>).Image = class { src = ''; complete = false; };
(globalThis as Record<string, unknown>).fetch = (u: string) => new Promise((r) => { const n = String(u).split('/').pop()!.replace('.webp', ''); asked.push(n); waiting.set(n, () => r({ ok: true, blob: async () => ({ u }) })); });
(globalThis as Record<string, unknown>).createImageBitmap = async (b: { u: string }) => new Bitmap(b.u);
const { LATE_CLIPS, SOON_CLIPS, warmHeroClips, warmLateClips } = await import('./heroClips.ts');
const { holdLine } = await import('../audio/line.ts');
const settle = () => new Promise((r) => { setTimeout(r, 5); });

test('the blow, the lean, the rub, then his idling', async () => {
  const off = holdLine(); warmHeroClips(); await settle();
  assert.ok(asked.includes('move-run')); assert.ok(![...SOON_CLIPS, ...LATE_CLIPS].some((n) => asked.includes(n)));
  asked.length = 0; off(); warmLateClips(); await settle();
  for (const n of SOON_CLIPS) { assert.deepEqual(asked, [n]); asked.length = 0; waiting.get(n)!(); await settle(); }
  assert.deepEqual(asked, [...LATE_CLIPS]);
});
