/**
 * THE HALF INKED PICTURES ARE MADE AGAIN ONLY WHERE COLOUR CAME IN (6-8's frame time, ENG-W6MUD; strokeArt.ts Pressed, soaked): on canvases that write down what is done to them.
 * That the picture is the same to the pixel was read on the real page (reference/qa-reports/ENG-W6MUD/speed-66/SPEED.md).
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Inked, Pressed, SHEET } from './strokeArt.ts';

test('what came in since: the box round the ones that touch, none, or too long ago to say', () => {
  const log = new Pressed();
  log.add(0, 0, 10, 10); log.add(100, 100, 110, 110); log.add(104, 90, 120, 104);
  assert.equal(log.n, 3);
  assert.deepEqual(log.since(0, 3, [90, 80, 130, 130]), [100, 90, 120, 110]);
  assert.deepEqual(log.since(2, 3, [90, 80, 130, 130]), [104, 90, 120, 104], 'only what came after');
  assert.deepEqual(log.since(0, 1, [0, 0, 130, 130]), [0, 0, 10, 10], 'and before the look');
  assert.equal(log.since(1, 3, [0, 0, 50, 50]), null);
  assert.equal(log.since(3, 3, [0, 0, 500, 500]), null);
  for (let i = 0; i < 9000; i++) log.add(1, 1, 2, 2);
  assert.equal(log.since(1, log.n, [0, 0, 5, 5]), 'all', 'forgotten: the whole picture again');
  assert.deepEqual(log.since(log.n - 50, log.n, [0, 0, 5, 5]), [1, 1, 2, 2]);
});

/** a canvas that remembers the boxes it was clipped to and what was drawn on it */
interface Fake { width: number; height: number; clips: number[][]; draws: number; getContext(): unknown }
function fakes(): Fake[] {
  const all: Fake[] = [];
  (globalThis as unknown as { document: { createElement: () => unknown } }).document.createElement = () => {
    let box: number[] = [];
    const cv: Fake = { width: 0, height: 0, clips: [], draws: 0, getContext: () => g }, plain = { save() {}, restore() {}, beginPath() {}, translate() {}, fillRect() {}, clearRect() {}, rect(...a: number[]) { box = a; }, clip() { cv.clips.push(box); }, drawImage() { cv.draws++; } }, g = { ...plain, canvas: cv };
    all.push(cv);
    return cv;
  };
  return all;
}
const field = () => { let k = (_x: number, _y: number) => 0; return { field: new Uint8Array(4), colour: (x: number, y: number) => k(x, y), set: (f: (x: number, y: number) => number) => { k = f; } }; };

test('a picture half inked: whole the first time; then only the part where colour came in; nothing at all when none did on it', () => {
  const all = fakes(), mk = (w: number, h: number) => Object.assign((globalThis as unknown as { document: { createElement: () => Fake } }).document.createElement(), { width: w, height: h }) as unknown as HTMLCanvasElement;
  const paper = mk(300, 300), pic = mk(2000, 800), grid = field(), log = new Pressed(), q = new Inked(paper, grid, log), ctx = { drawImage() {} } as unknown as CanvasRenderingContext2D;
  let reach = 300;
  grid.set((x) => (x < reach ? 1 : 0));
  const W = Math.ceil(2000 * 0.62), H = Math.ceil(800 * 0.62), show = () => q.draw(ctx, pic, 100, 100, 1000, 400), look = () => { for (let i = 0; i < 8; i++) { show(); q.step(1 / 30, i === 0); } };
  show();
  const mixes = () => all.filter((c) => c.width === W && c.height === H && c.clips.length);
  assert.deepEqual(mixes()[0].clips, [[0, 0, W, H]], 'whole');
  // (colour comes in: a dab 40 texels in, 6 wide; the second picture begins as a copy of the one he sees, and only that part is made)
  const press = (x: number) => { log.add(x / SHEET - 3, 30, x / SHEET + 3, 36); reach = x; };
  for (let i = 0; i < 6; i++) { press(340 + i * 60); look(); }
  const boxes = mixes().flatMap((c) => c.clips), whole = boxes.filter((b) => b[2] === W && b[3] === H), parts = boxes.filter((b) => b[2] < W);
  assert.equal(whole.length, 1, `${whole.length} times whole`);
  assert.ok(parts.length >= 3, `${parts.length} parts`);
  for (const b of parts) assert.ok(b[2] * b[3] < W * H * 0.35 && b[0] >= 0 && b[1] >= 0 && b[0] + b[2] <= W && b[1] + b[3] <= H, `${b} of ${W} x ${H}`);
  // (the part holds the dab and two texels round it)
  const last = parts.at(-1)!, k = (W * SHEET) / 1000, at = (640 / SHEET - 100 / SHEET) * k;
  assert.ok(last[0] <= at - 4 * k + 1 && last[0] + last[2] >= at + 4 * k - 1, `${last} round ${at.toFixed(0)}`);
  // (a look that finds too little new keeps the picture it has: one more, and it is up to date)
  reach += 60; look();
  const n = mixes().flatMap((c) => c.clips).length;
  log.add(280, 280, 286, 286); reach += 60; look();
  assert.equal(mixes().flatMap((c) => c.clips).length, n, 'colour came in elsewhere: this one is not made again');
});
