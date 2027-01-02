/**
 * HOW TO PLAY: A PAGE ASKS FOR ITS OWN PICTURES, when it is opened or about to be, never the whole book (the lead, 1-1; journalScenes.ts askScene; ENG-W6A): 4 MB for
 * pages he was not shown stood on the line before a new player's first level. And a page waits for what it shows: no scene with holes on a slow line.
 */
import './headlessDom.ts';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import type { DemoId } from './movesJournal.ts';

const asked: string[] = [], coming: Array<() => void> = [], gone = /venom-small/;
class Pic {
  onload: null | (() => void) = null; onerror: null | (() => void) = null; complete = true; width = 2048; height = 2048; naturalWidth = 2048; naturalHeight = 2048; url = '';
  decode() { return Promise.resolve(); }
  get src() { return this.url; }
  set src(v: string) { this.url = v; asked.push(v.split('/').pop()!); coming.push(() => (gone.test(v) ? this.onerror : this.onload)?.()); }
}
globalThis.Image = globalThis.HTMLImageElement = Pic as never;
const ctx = (): CanvasRenderingContext2D => new Proxy({} as Record<string, unknown>, { get: (o, k) => (k in o ? o[k as string] : k === 'canvas' ? { width: 300, height: 188 } : k === 'getTransform' ? () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }) : k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' || k === 'createImageData' ? (...a: number[]) => { const w = a.at(-2) ?? 1, h = a.at(-1) ?? 1; return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; } : () => ({ addColorStop() {}, setTransform() {} })), set: (o, k, v) => { o[k as string] = v; return true; } }) as unknown as CanvasRenderingContext2D;
const doc = document as unknown as { createElement: (t: string) => unknown }, el = doc.createElement.bind(doc);
doc.createElement = (t) => (t === 'canvas' ? { width: 300, height: 188, style: {}, getContext: ctx } : el(t));
const { askScene, drawScene, openBook, sceneIn, SCENE_LEN } = await import('./journalScenes.ts');
const ids = Object.keys(SCENE_LEN) as DemoId[], of = (f: () => void) => { const n = asked.length; f(); return [...new Set(asked.slice(n))]; };
/** the line brings what was asked for, again and again till nothing more is */
const arrive = async () => { while (coming.length) { coming.splice(0).forEach((f) => f()); await new Promise((r) => setTimeout(r, 2)); } };

test('a new player\'s three pages ask for the forest, the ground, Pokey and the snake he punches, and for nothing else', () => {
  openBook(); const got = of(() => { askScene('run'); askScene('jump'); askScene('punch'); });
  assert.deepEqual(got.filter((u) => !/^(w1c-mid|hero-standard|props-atlas|goldsnake-(head|sleep|wake))\.webp$/.test(u)), []); assert.ok(got.length >= 6, got.join(' '));
});

test('the page that is opened brings its own pictures, then the next one its own, each by name, and never the whole book', () => {
  // (nothing else has been asked for yet but the three pages above)
  const asks = (id: DemoId) => of(() => askScene(id)).sort();
  assert.deepEqual(asks('double'), []); assert.deepEqual(asks('sit'), ['w5-props.webp']); assert.deepEqual(asks('knock'), ['sentry-anim-0.webp', 'sentry-anim-1.webp']);
  const rest = ids.flatMap(asks); assert.ok(rest.length >= 17, `${rest.length} files more in the rest of the book`);
});

test('asked once, a page asks for all it will ever draw: played through at every moment while nothing has come yet, it asks for nothing more', () => {
  for (const id of ids) { askScene(id); const more = of(() => { const g = ctx(); for (let k = 0; k < 240; k++) drawScene(g, id, (SCENE_LEN[id] * k) / 240, 3 + (SCENE_LEN[id] * k) / 240); }); assert.deepEqual(more, [], id); }
});

test('a page is not shown before its pictures are in; then it is; one whose file will not come plays without it', async () => {
  for (const id of ids) assert.equal(sceneIn(id), false, id);
  await arrive(); for (const id of ids) assert.equal(sceneIn(id), true, id);
  assert.ok(asked.some((u) => gone.test(u)));
});

test('a page that is in asks for nothing of the others, and the book asks for nothing as it opens', () => {
  const S = (f: string) => fs.readFileSync(new URL(f, import.meta.url), 'utf8'), page = S('../components/HowToPlay.tsx'), demo = S('../components/JournalDemo.tsx');
  assert.ok(!/warm[A-Z]/.test(page), 'no warming of the book'); assert.match(page, /onIn=\{\(\) => askPage\(next\)\}/); assert.match(page, /onLoad=\{\(\) => askPage\(next\)\}/);
  // (his pose lies under the picture, scene or file, so that the box is never empty)
  assert.match(page, /jr-waits[^\n]*\n\s*<Stand pose=\{p\.pose\} \/>\n\s*\{p\.demo && <JournalDemo/); assert.match(demo, /if \(!sceneIn\(demo\)\) \{/);
  // (the running one is in the code, and stands in till the sheet of the others is whole)
  assert.match(page, /<Pose pose=\{isIn \? pose : 'run'\} \/>/);
  const run = /POSE_RUN = 'data:image\/webp;base64,([^']+)'/.exec(S('../components/poseRun.ts'))![1]; assert.ok(run.length > 4000 && run.length < 14000, `${run.length}`); assert.match(page, /pose === 'run' \? \{ backgroundImage: `url\(\$\{POSE_RUN\}\)`/);
});
