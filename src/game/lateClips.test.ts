/** Pokey's long clips come last (heroClips.ts LATE_CLIPS): one that is not in yet is not played, and he is drawn as he stands; each is handed to the graphics in a quiet frame, before it plays.
 *  And three no level begins with come right after it opens (SOON_CLIPS: the rub after a hit, the lean, the mega blow; the lead, 12-24): his painted poses stand in, and each has its first drawing before it can play. */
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
const { clipPick, drawArrived, drawLateOnce, hasClip, heroClipsLive, heroClipUrl, IDLE_CLIPS, IDLE_WAIT, LATE_CLIPS, resetHeroClips, SOON_CLIPS, warmHeroClips, warmLateClips } = await import('./heroClips.ts');
const { plainUrls } = await import('./plainSheets.ts');
const { stdFrame, stdPick } = await import('./heroStandard.ts');
const settle = () => new Promise((r) => setTimeout(r, 10));
const calm = { isHurt: () => false, isLanding: () => false, hurtUntil: 0 };
const him = { grounded: true, vx: 0, facing: 1, climbing: false, hanging: false, isVineSwinging: false, punching: false, kicking: false, ducking: false } as PlayerState;

test('the opening waits for none of them; every clip he moves by it does', () => {
  const urls = plainUrls(['hero-clips']);
  for (const n of LATE_CLIPS) assert.ok(!urls.includes(heroClipUrl(n)), n);
  for (const n of ['move-run', 'move-walk', 'move-climb', 'move-jab', 'teeter']) assert.ok(urls.includes(heroClipUrl(n)), n);
  assert.deepEqual([...SOON_CLIPS], ['move-mega', 'push', 'hurt'], 'in this order (the lead): the blow, the lean, the rub');
  for (const n of SOON_CLIPS) assert.ok(!urls.includes(heroClipUrl(n)), n);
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

test('A HIT, A LEAN AND THE MEGA BLOW while their clips are still coming: no clip is picked, and he has a painted pose of his own for each, never nothing', () => {
  for (const n of SOON_CLIPS) assert.equal(hasClip(n), false, n);
  const pose = (p: PlayerState, t: number, ev: Parameters<typeof clipPick>[2]) => { assert.equal(clipPick(p, t, ev), null); const ch = stdPick(p, t, ev); assert.ok(ch && stdFrame(ch.name), `no painted pose (${ch?.name})`); return ch!.name; };
  // (the flinch itself, then standing still after it, where the rub would play)
  const hit = { isHurt: (t: number) => t < 70.4, isLanding: () => false, hurtUntil: 70.4 };
  for (let t = 70; t < 75; t += 1 / 30) pose(him, t, hit);
  for (let t = 80; t < 82; t += 1 / 30) pose({ ...him, pushing: true, vx: 40, walkCycle: t * 6 } as PlayerState, t, calm);
  for (const grounded of [true, false]) for (let u = 0; u < 1; u += 0.05) pose({ ...him, grounded, attackMove: 'mega', attackU: u, punching: true } as PlayerState, 90 + u, calm);
});

test('and once they are in, each has its first drawing at the start of the next frame, before it can play, and only one', async () => {
  const drawn: unknown[] = [], ctx = { drawImage: (im: { url: string }) => { drawn.push(im.url); } } as unknown as CanvasRenderingContext2D;
  assert.equal(drawArrived(ctx), 0, 'nothing is here yet');
  for (const n of SOON_CLIPS) {
    waiting.get(heroClipUrl(n))!(); await settle(); assert.ok(hasClip(n));
    // (engine.ts: a frame begins with this, and he is drawn later in it)
    assert.equal(drawArrived(ctx), 1); assert.equal(drawn.at(-1), heroClipUrl(n)); assert.equal(drawArrived(ctx), 0);
  }
  assert.match(readFileSync(new URL('./engine.ts', import.meta.url), 'utf8'), /drawArrived\(ctx\);\s*drawLateOnce\(ctx, this\.gameTime\);/);
  // (what he does only standing still is not drawn here: it has its own quiet frame)
  assert.ok(LATE_CLIPS.every((n) => !drawn.includes(heroClipUrl(n))));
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
