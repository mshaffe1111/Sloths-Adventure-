import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// the real draw call, with every picture asked for written down
class FakeImage {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  complete = false;
  naturalWidth = 1;
  private _src = '';
  static asked: string[] = [];
  decode() {
    return Promise.resolve();
  }
  set src(v: string) {
    this._src = v;
    FakeImage.asked.push(v);
    // only the standard hero's sheet ever arrives
    if (/hero-standard/.test(v)) queueMicrotask(() => this.onload?.());
  }
  get src() {
    return this._src;
  }
}
(globalThis as unknown as { Image: unknown }).Image = FakeImage;

const calls: string[] = [];
const ctx = new Proxy(
  {},
  {
    get: (_t, k) => {
      if (k === 'drawImage') return (img: FakeImage) => calls.push(img.src);
      return () => undefined;
    },
    set: () => true,
  },
) as unknown as CanvasRenderingContext2D;

const player = (o: Record<string, unknown> = {}) =>
  ({ x: 100, y: 200, vx: 0, vy: 0, facing: 1, grounded: true, somersaultAngle: 0, attackType: 'none', walkCycle: 0, squashX: 1, squashY: 1, invincibleTimer: 0, hp: 5, ...o }) as never;

test('while his sheet loads the code-drawn hero stands in, then the painted one draws; no older sheet is fetched behind him', async () => {
  const { drawHeroSprite, warmHeroAtlas } = await import('./heroSprite.ts');
  // before anything has loaded there is nothing painted to draw
  assert.equal(drawHeroSprite(ctx, player(), 1), false, 'while the sheets load the classic hero draws');
  warmHeroAtlas();
  await new Promise((r) => setTimeout(r, 10));
  calls.length = 0;
  assert.equal(drawHeroSprite(ctx, player(), 1.1), true, 'the painted hero draws');
  assert.equal(calls.length, 1);
  assert.match(calls[0], /hero-standard/, 'and it is the standard sheet that was drawn');
  // a pose with its own frames draws too
  assert.equal(drawHeroSprite(ctx, player({ grounded: false, vy: -500 }), 1.2), true);
  assert.equal(drawHeroSprite(ctx, player({ ducking: true }), 1.3), true);
  assert.ok(!FakeImage.asked.some((u) => /hero-atlas|hero-studies/.test(u)), FakeImage.asked.join(' '));
});

test('a sheet that fails to come is asked for again, so he is painted as soon as it does', async () => {
  const S = fs.readFileSync(new URL('./heroStandard.ts', import.meta.url), 'utf8');
  assert.match(S, /trackAtlas\(img, STD_ATLAS_URL, \(\) => \{ ready = true; \}, \(\) => \{ atlas = null; \}\);/);
});

test('the older Pokey and the action studies are gone: no file of theirs, and nobody names one (ENG-W6A, 1-1: 550 KB fetched and 15 MB unpacked at every start, never drawn)', () => {
  for (const f of ['../assets/hero/hero-atlas.webp', '../assets/hero/hero-studies.webp', './heroAtlasData.ts', './heroStudies.ts', './heroStudiesData.ts']) assert.ok(!fs.existsSync(new URL(f, import.meta.url)), f);
  const root = new URL('../', import.meta.url), named = (fs.readdirSync(root, { recursive: true }) as string[]).filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f) && /hero-atlas\.webp|hero-studies\.webp|heroAtlasData|heroStudies/.test(fs.readFileSync(new URL(f, root), 'utf8')));
  assert.deepEqual(named, []);
});
