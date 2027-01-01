/** Nothing opens on a gray box (pictureHold.ts): the title card waits for every picture on its way, for the ones asked for once those are in, and for a failed one asked for again; and not for ever. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

class Pic {
  static all: Pic[] = [];
  onload: (() => void) | null = null; onerror: (() => void) | null = null; complete = false; naturalWidth = 0; src = '';
  constructor() { Pic.all.push(this); }
  in() { this.complete = true; this.naturalWidth = 9; this.onload?.(); }
  bad() { this.complete = true; this.onerror?.(); }
}
(globalThis as Record<string, unknown>).Image = Pic;
const { cardWaits, FAILS, PICTURES_MS, SILENT_MS, picturesIn, picturesLate, waitsForPictures, watchPictures } = await import('./pictureHold.ts');
const { trackAtlas } = await import('./atlasLoader.ts');
/** a clock that only the waiting moves; `at`: what happens when */
function clock(at: Array<[number, () => void]>) { let t = 0; return { now: () => t, sleep: async (ms: number) => { t += ms; for (const q of at.splice(0).sort((a, b) => a[0] - b[0])) { if (q[0] <= t) q[1](); else at.push(q); } } }; }
const sheet = (url: string, onFail = () => {}) => { const im = new Image(); trackAtlas(im, url, () => {}, onFail); return im as unknown as Pic; };

test('all in hand: it opens at once, and draws no frame for it', async () => {
  const off = watchPictures(); let frames = 0;
  assert.equal(await picturesIn(() => { frames++; }, () => false), true);
  assert.equal(frames, 0); off();
});

test('a late sheet and a late plain picture are both waited for, long past the ordinary wait; and what is asked for once they are in is too', async () => {
  const off = watchPictures(), a = sheet('a.webp'), b = new Image() as unknown as Pic; b.src = 'b.webp';
  assert.ok(picturesLate() >= 2);
  let c: Pic | null = null, held = false;
  const k = clock([[8000, () => { held = waitsForPictures(); a.in(); }], [14000, () => b.in()], [20000, () => c!.in()]]);
  assert.equal(await picturesIn(() => { if (a.complete && b.complete && !c) c = sheet('c.webp'); }, () => false, PICTURES_MS, k.now, k.sleep), true);
  assert.ok(held && waitsForPictures(), 'the card knows it is only pictures, and waits on while they are baked'); assert.ok(k.now() >= 20000 && k.now() < 20400, `${k.now()}`); off(); assert.ok(!waitsForPictures(), 'till the stage opens');
});

test('one that failed is asked for again and waited for; one that never comes is given up after a few tries; and nothing holds the card for ever', async () => {
  let off = watchPictures(), again: Pic | null = null; const d = sheet('d.webp');
  let k = clock([[500, () => d.bad()], [4600, () => { again = sheet('d.webp'); }], [6000, () => again!.in()]]);
  assert.equal(await picturesIn(() => {}, () => false, PICTURES_MS, k.now, k.sleep), true); assert.ok(k.now() >= 6000); off();
  off = watchPictures();
  k = clock(Array.from({ length: FAILS }, (_, i): [number, () => void] => [i * 4000 + 100, () => sheet('gone.webp').bad()])); sheet('gone.webp').bad();
  assert.equal(await picturesIn(() => {}, () => false, PICTURES_MS, k.now, k.sleep), true); assert.ok(k.now() > 3000 && k.now() < 14000, `${k.now()}`); off();
  off = watchPictures(); sheet('never.webp'); k = clock([]);
  assert.equal(await picturesIn(() => {}, () => false, PICTURES_MS, k.now, k.sleep), false); assert.ok(k.now() >= SILENT_MS && k.now() < SILENT_MS + 200, 'nothing at all for so long: it lets go'); Pic.all.at(-1)!.in(); off();
});

test('a line that is cut: what fails and is asked for again, over and over, is no sign of life; the card lets go after SILENT_MS', async () => {
  const off = watchPictures(); let k0 = 0; sheet('one.webp').bad();
  const k = clock(Array.from({ length: 40 }, (_, i): [number, () => void] => [i * 1500 + 700, () => { sheet(`cut${k0++}.webp`).bad(); }]));
  assert.equal(await picturesIn(() => {}, () => false, PICTURES_MS, k.now, k.sleep), false); assert.ok(k.now() >= SILENT_MS && k.now() < SILENT_MS + 200, `${k.now()}`); off();
});

test('one start has one wait: what the first call waited is gone from the second, and the next stage has it all again', async () => {
  // (a line that still brings one now and then: a silent one is let go of sooner, above)
  let off = watchPictures(); const some = [0, 1, 2].map((i) => sheet(`some${i}.webp`)), never = sheet('slow.webp'); let k = clock(some.map((im, i): [number, () => void] => [(i + 1) * 8000, () => im.in()]));
  assert.equal(await picturesIn(() => {}, () => false, undefined, k.now, k.sleep), false); const first = k.now(); assert.ok(first >= PICTURES_MS && first < PICTURES_MS + 200);
  assert.equal(await picturesIn(() => {}, () => false, undefined, k.now, k.sleep), false); assert.ok(k.now() - first < 100, `${k.now() - first} ms more`); never.in(); off();
  off = watchPictures(); const s = sheet('later.webp'); k = clock([[9000, () => s.in()]]);
  assert.equal(await picturesIn(() => {}, () => false, undefined, k.now, k.sleep), true); assert.ok(k.now() >= 9000); off();
});

test('the watch ends with its own stage: Image is the browser\'s again, and an earlier stage\'s end does not end a later one\'s', () => {
  const was = globalThis.Image, one = watchPictures(), two = watchPictures(); assert.notEqual(globalThis.Image, was);
  one(); assert.notEqual(globalThis.Image, was); two(); assert.equal(globalThis.Image, was);
});

test('it is wired: the stage waits under its card, and the card\'s own limit waits with it', () => {
  const read = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8');
  const ready = read('./stageReady.ts'); assert.equal(ready.match(/await picturesIn\((early|frame), live\);/g)?.length, 3);
  // (the third after the pieces' last step: what they ask for there is waited for too, 12-30)
  assert.match(ready, /engine\.settlePieces\?\.\(\); hourDone\(\); \}\n(?:\s*\/\/[^\n]*\n)*\s*await picturesIn\(frame, live\);/);
  assert.match(read('../components/ScreenVeil.tsx'), /if \(waitsForPictures\(\)\) \{ again = window\.setTimeout\(open, 250\); return; \}/);
  // (every way out of a start ends the watch: he may leave while it loads)
  const app = read('../App.tsx'); assert.match(app, /const unwatch = watchPictures\(\);/); assert.equal(app.match(/unwatch\(\);/g)?.length, 4);
  // (the leaf on the card moves as long as the card is up, with less motion asked for too: up to half a minute, and never looking frozen)
  const css = read('../index.css'); assert.match(css, /\.sv-leaf \.ic \{ animation: sv-leaf [^;]*infinite; \}/); assert.match(css, /\.sv-leaf \.ic \{ animation: sv-breathe [^;]*infinite; \}/); assert.ok(!/\.sv-leaf \.ic[^{]*\{ animation: none/.test(css));
  // (and it is in the page itself, never a picture that may come late)
  assert.match(read('../components/ScreenVeil.tsx'), /<img className="ic" src=\{VEIL_LEAF\}/); assert.match(read('../components/veilLeaf.ts'), /'data:image\/webp;base64,[A-Za-z0-9+/=]{400,}'/);
});

test('what the files took before the level was built is off the card\'s limit, and the forest\'s wait with it; never less than a moment', async () => {
  let off = watchPictures(); cardWaits()(22000); assert.ok(waitsForPictures(), 'the card stands for it'); sheet('never-a.webp'); let k = clock([]);
  assert.equal(await picturesIn(() => {}, () => false, undefined, k.now, k.sleep), false); assert.ok(k.now() <= 1600, `${k.now()}`); off(); assert.ok(!waitsForPictures());
  off = watchPictures(); cardWaits()(0); assert.ok(!waitsForPictures(), 'nothing was missing: the card has its own limit again'); off();
});
