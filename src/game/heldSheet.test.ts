/**
 * ENG-ZOOMFLUSH (12-20): Pokey's clip sheets are held decoded, as ImageBitmaps (heldSheet.ts, PERFORMANCE-RULES §2.12), and a clip draws
 * from that bitmap. As plain pictures they were decoded into the browser's cache at the stage's start, thrown out of it on a stage with
 * many sheets, and decoded again on the frame of the clip's first draw: on 4-9 the yawn (1712x2310) cost one frame of 96-134 ms, ten
 * seconds into a look. The stage's wait and warm-up (plainSheets.ts) use the same held copy, never a second picture of the sheet. The
 * HUD sheet, drawn into canvases by Dot's bubble and her panels, is held the same way (it was decoded again twice in play on 4-9).
 * node has no Image, fetch of an asset or createImageBitmap: all three are stubbed, the bitmap as its own class.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import type { PlayerState } from './types.ts';

let pictures = 0;
class FakeImage {
  onload: (() => void) | null = null;
  complete = true;
  naturalWidth = 1;
  naturalHeight = 1;
  constructor() {
    pictures++;
  }
  set src(_v: string) {
    this.onload?.();
  }
}
class FakeBitmap {
  constructor(public url: string, public width = 64, public height = 64) {}
  close() {
    this.width = this.height = 0;
  }
}
const g = globalThis as unknown as Record<string, unknown>;
g.Image = FakeImage;
g.ImageBitmap = FakeBitmap;
const fetched: string[] = [];
g.fetch = async (url: string) => {
  fetched.push(String(url));
  return { ok: true, blob: async () => ({ url: String(url) }) };
};
g.createImageBitmap = async (b: { url: string }) => new FakeBitmap(b.url);
// (plainSheets.ts lists the clips only with a document, as in the browser)
g.document = { createElement: () => ({ getContext: () => null }) };

const { clipPick, hasClip, heroClipsLive, resetHeroClips, warmHeroClips, warmLateClips, SOON_CLIPS, LATE_CLIPS, IDLE_CLIPS, heroClipUrl } = await import('./heroClips.ts');
const { HERO_CLIPS } = await import('./heroClipsData.ts');
const { loadPlain, plainUrls, warmPlain } = await import('./plainSheets.ts');

const calm = { isHurt: () => false, isLanding: () => false, hurtUntil: 0 };
const still = { grounded: true, vx: 0, facing: 1, climbing: false, hanging: false, isVineSwinging: false, punching: false, kicking: false, ducking: false } as PlayerState;
const settle = () => new Promise((r) => setTimeout(r, 10));

test('every clip sheet is held as a bitmap, and the idle clips draw from it (no plain picture of a clip is made)', async () => {
  warmHeroClips(); warmLateClips();
  await settle();
  for (const n of Object.keys(HERO_CLIPS)) assert.ok(hasClip(n), `${n}: not ready after its bitmap came`);
  assert.equal(pictures, 0, `${pictures} plain pictures made for the clips: a plain picture's decoded copy is the browser's to throw away`);
  for (const n of Object.keys(HERO_CLIPS)) assert.ok(fetched.includes(heroClipUrl(n)), `${n}: its sheet was not fetched as bytes for a bitmap`);
  // standing still for a minute: every idle clip plays, every frame drawn from its held bitmap
  heroClipsLive(true);
  resetHeroClips();
  const seen = new Set<string>();
  for (let k = 0; k <= 60 * 30; k++) {
    const c = clipPick(still, 200 + k / 30, calm);
    if (!c) continue;
    const name = c.name.split('#')[0];
    seen.add(name);
    assert.ok(c.img instanceof FakeBitmap, `${c.name}: drawn from a ${c.img?.constructor?.name}, not its held bitmap`);
    assert.equal((c.img as unknown as FakeBitmap).url, heroClipUrl(name), `${c.name}: drawn from another sheet's bitmap`);
  }
  heroClipsLive(false);
  for (const n of IDLE_CLIPS) assert.ok(seen.has(n), `${n}: did not play in a minute of standing`);
});

test("the stage's wait and warm-up use the clips' held bitmaps: no second picture, each drawn once", async () => {
  const before = pictures;
  const urls = plainUrls(['hero-clips']);
  assert.equal(urls.length, Object.keys(HERO_CLIPS).length - LATE_CLIPS.length - SOON_CLIPS.length, 'all but what he does only after standing still, or at the exit, and the three no level begins with (the lead, 12-24): those come once the stage is open');
  await loadPlain(urls);
  assert.equal(pictures - before, 0, 'the wait made a second, plain picture of a clip sheet');
  const drawn: unknown[] = [];
  const ctx = { drawImage: (im: unknown) => drawn.push(im), clearRect: () => {} } as unknown as CanvasRenderingContext2D;
  assert.equal(warmPlain(urls, ctx), urls.length);
  assert.ok(drawn.every((im) => im instanceof FakeBitmap), 'the warm-up drew something other than the held bitmaps');
  assert.equal(warmPlain(urls, ctx), 0, 'a sheet was warmed twice');
});

test("the HUD sheet drawn into canvases (Dot's bubble, her panels) is its held bitmap once in, asked for as soon as the picture loads", async () => {
  const { hudArtReady, hudArtImage, HUD_ATLAS_URL } = await import('../components/hud/painted.tsx');
  hudArtReady();
  await settle();
  assert.ok(fetched.includes(HUD_ATLAS_URL), 'the HUD sheet was not fetched as bytes for a bitmap once its picture was in');
  const im = hudArtImage();
  assert.ok(im instanceof FakeBitmap, `the canvases draw the HUD sheet from a ${im?.constructor?.name}, not its held bitmap`);
});

test('a sheet nobody wants any more stops on its way, and is not asked for a second time as a plain picture; one that fails by itself is', async () => {
  const { holdSheet } = await import('./heldSheet.ts'), was = g.fetch, before = pictures;
  g.fetch = (_u: string, o?: { signal?: AbortSignal }) => new Promise((_r, no) => o?.signal?.addEventListener('abort', () => no(new Error('stopped'))));
  const out: string[] = [], stop = new AbortController();
  holdSheet('/moment.webp', () => out.push('in'), () => out.push('stopped'), stop.signal);
  await settle(); assert.equal(out.length, 0);
  stop.abort(); await settle();
  assert.deepEqual(out, ['stopped']); assert.equal(pictures, before);
  g.fetch = async () => { throw new Error('no line'); };
  holdSheet('/moment.webp', () => out.push('in'), () => out.push('failed'), new AbortController().signal); await settle();
  assert.equal(pictures, before + 1); assert.equal(out.at(-1), 'in', 'the plain picture');
  g.fetch = was;
});
