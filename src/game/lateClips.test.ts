/** Pokey's long clips come last (heroClips.ts LATE_CLIPS): one that is not in yet is not played, and he is drawn as he stands; each is handed to the graphics in a quiet frame, before it plays. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import type { PlayerState } from './types.ts';

const waiting = new Map<string, () => void>();
class Bitmap { constructor(readonly url: string) {} width = 100; height = 100; close() {} }
(globalThis as Record<string, unknown>).ImageBitmap = Bitmap;
(globalThis as Record<string, unknown>).document ??= { createElement: () => ({ getContext: () => null }) };
(globalThis as Record<string, unknown>).Image = class { src = ''; complete = false; };
(globalThis as Record<string, unknown>).fetch = (u: string) => new Promise((r) => { waiting.set(String(u), () => r({ ok: true, blob: async () => ({ u: String(u) }) })); });
(globalThis as Record<string, unknown>).createImageBitmap = async (b: { u: string }) => new Bitmap(b.u);
const { clipPick, drawLateOnce, hasClip, heroClipsLive, heroClipUrl, IDLE_CLIPS, IDLE_WAIT, LATE_CLIPS, resetHeroClips, warmHeroClips, warmLateClips } = await import('./heroClips.ts');
const { plainUrls } = await import('./plainSheets.ts');
const settle = () => new Promise((r) => setTimeout(r, 10));
const calm = { isHurt: () => false, isLanding: () => false, hurtUntil: 0 };
const him = { grounded: true, vx: 0, facing: 1, climbing: false, hanging: false, isVineSwinging: false, punching: false, kicking: false, ducking: false } as PlayerState;

test('the opening waits for none of them; every clip he moves by it does', () => {
  const urls = plainUrls(['hero-clips']);
  for (const n of LATE_CLIPS) assert.ok(!urls.includes(heroClipUrl(n)), n);
  for (const n of ['move-run', 'move-walk', 'move-climb', 'hurt', 'teeter']) assert.ok(urls.includes(heroClipUrl(n)), n);
  assert.deepEqual([...LATE_CLIPS], [...IDLE_CLIPS, 'cheer']);
});

test('ONE THAT IS MISSING never leaves him without a picture: standing for a minute, and cheering at the exit, he is drawn by his plain pose (no clip is picked)', async () => {
  heroClipsLive(true); resetHeroClips(); warmHeroClips(); warmLateClips(); await settle();
  for (const n of LATE_CLIPS) assert.equal(hasClip(n), false, n);
  for (let t = 0; t < 60; t += 1 / 30) assert.equal(clipPick(him, t, calm), null, `standing, ${t.toFixed(1)} s`);
  for (let t = 60; t < 63; t += 1 / 30) assert.equal(clipPick({ ...him, cheerAt: 60 } as typeof him, t, calm), null, 'cheering');
  // (and the exit waits only for a cheer that is there: else the stage clears at once)
  assert.match(readFileSync(new URL('./engine.ts', import.meta.url), 'utf8'), /isWin && !this\.isGameOver && this\.exitTotemReached && [^\n]*hasClip\('cheer'\)/);
});

test('once in, each is drawn once a second into his standing still, one at a time, and all before the first of them plays', async () => {
  for (const f of waiting.values()) f(); await settle();
  for (const n of LATE_CLIPS) assert.ok(hasClip(n), n);
  resetHeroClips();
  const drawn: number[] = [], ctx = { drawImage: () => {} } as unknown as CanvasRenderingContext2D; let first = NaN;
  for (let t = 100; t < 110; t += 1 / 30) { if (clipPick(him, t, calm) && Number.isNaN(first)) first = t; if (drawLateOnce(ctx, t)) drawn.push(t); }
  assert.equal(drawn.length, LATE_CLIPS.length); assert.ok(drawn[0] - 100 >= 1 && drawn.every((t, i) => !i || t - drawn[i - 1] >= 0.49));
  assert.ok(drawn.at(-1)! < first && first - 100 >= IDLE_WAIT - 0.05, `${drawn.map((t) => (t - 100).toFixed(1))}; the first clip at ${(first - 100).toFixed(1)}`);
});
