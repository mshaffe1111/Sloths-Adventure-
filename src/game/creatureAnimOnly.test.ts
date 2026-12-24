/** A stage that shows a few of a creature's clips holds just those frames, and the sheet is let go (creatureAnim.ts only(); ENG-LIGHT, 12-22: 5-4 held
 *  the Seamstress's whole 52 MB sheet, and a copy of it, for a knitting figure). A fake picture and canvas: what is held is counted from them. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeCreatureAnim, packFrames, type AnimFrame } from './creatureAnim.ts';
import { releaseWorldArt, unwarmedSheets, warmSheets } from './atlasLoader.ts';
import { SEAMSTRESS_ANIM, SEAMSTRESS_ANIM_URL, SEAMSTRESS_SEQ } from './seamstressAnimData.ts';

interface Cv { width: number; height: number; drew: unknown[][]; getContext(): unknown }
const made: Cv[] = [], asked: Array<{ src: string; onload: null | (() => void); naturalWidth: number; naturalHeight: number }> = [];
const canvas = (): Cv => {
  const cv: Cv = { width: 300, height: 150, drew: [], getContext: () => ctx };
  const ctx = { drawImage: (...a: unknown[]) => void cv.drew.push(a), clearRect() {}, isContextLost: () => false, getTransform: () => ({ a: 1, b: 0 }) };
  made.push(cv);
  return cv;
};
const G = globalThis as Record<string, unknown>;
G.document = { createElement: () => canvas() };
G.Image = class { src = ''; onload = null; onerror = null; naturalWidth = 2048; naturalHeight = 6664; constructor() { asked.push(this as never); } };
/** how many pictures have been asked for */
const asks = (): number => asked.length;
/** the last picture asked for arrives */
const arrive = () => asked[asked.length - 1].onload!();
const fresh = () => { releaseWorldArt(); made.length = 0; asked.length = 0; };
const F: Record<string, AnimFrame> = {}, SEQ: Record<string, string[]> = { sit: [], run: [] };
for (let i = 0; i < 20; i++) {
  const n = `${i < 5 ? 'sit' : 'run'}_${i}`;
  F[n] = { x: (i % 7) * 201 + 3, y: Math.floor(i / 7) * 333 + 5, w: 190, h: 320 - i, ax: 90, ay: 320 };
  SEQ[i < 5 ? 'sit' : 'run'].push(n);
}
const anim = () => makeCreatureAnim(`x/thing${Math.random().toString(36).slice(2, 8)}-anim.webp`, F, SEQ, 1.6);
const screen = () => { const cv = canvas(); return { cv, ctx: cv.getContext() as CanvasRenderingContext2D }; };

test('packed frames never overlap, each on the sheet\'s own grid of eighths, in one picture no wider than 2048', () => {
  for (const [frames, names] of [[F, SEQ.sit], [F, Object.keys(F)], [SEAMSTRESS_ANIM, SEAMSTRESS_SEQ.idle], [SEAMSTRESS_ANIM, [SEAMSTRESS_SEQ.idle[0]]]] as const) {
    const p = packFrames(frames, names), all = [...p.at];
    assert.equal(all.length, new Set(names).size);
    assert.ok(p.w <= 2048 && p.w % 8 === 0 && p.h % 8 === 0, `${p.w}x${p.h}`);
    for (const [n, q] of all) {
      assert.ok((q.x - frames[n].x) % 8 === 0, `${n} x`);
      assert.ok((q.y - frames[n].y) % 8 === 0, `${n} y`);
      assert.ok(q.x >= 0 && q.y >= 0 && q.x + frames[n].w <= p.w && q.y + frames[n].h <= p.h, `${n} is inside`);
      for (const [m, r] of all) if (m !== n) assert.ok(q.x + frames[n].w < r.x || r.x + frames[m].w < q.x || q.y + frames[n].h < r.y || r.y + frames[m].h < q.y, `${n} over ${m}`);
    }
  }
});

test('only(): the frames named are drawn from a small picture, and nothing holds or draws the sheet again', () => {
  fresh();
  const a = anim(), s = screen();
  assert.equal(a.only(['sit']), false);
  arrive();
  assert.ok(a.only(['sit']) && a.ready());
  assert.equal(asks(), 1);
  const sheet = asked[0], pack = made.find((c) => c.drew.length === 5 && c.drew.every((d) => d[0] === sheet))!;
  assert.ok(pack && pack.width * pack.height < 0.05 * 2048 * 6664, `the small picture is ${pack?.width}x${pack?.height}`);
  // (the one drawing of a sheet as a stage starts draws the small one)
  assert.equal(warmSheets(unwarmedSheets(), s.ctx), 1);
  for (const n of SEQ.sit) assert.ok(a.draw(s.ctx, n, 1), n);
  assert.ok(s.cv.drew.length === 6 && s.cv.drew.every((d) => d[0] !== sheet));
  // (each frame where it was packed, its own size, at its own anchor)
  const at = packFrames(F, SEQ.sit).at;
  SEQ.sit.forEach((n, i) => {
    const d = s.cv.drew[i + 1] as number[], r = (d[3] + 1) / F[n].w;
    assert.deepEqual([(d[1] - 0.5) / r, (d[2] - 0.5) / r].map(Math.round), [at.get(n)!.x, at.get(n)!.y], n);
    assert.deepEqual(d.slice(5).map((v) => +v.toFixed(4)), [-F[n].ax / 1.6, -F[n].ay / 1.6, F[n].w / 1.6, F[n].h / 1.6].map((v) => +v.toFixed(4)), n);
  });
  assert.equal(asks(), 1, 'nothing was asked for again');
});

test('a frame the stage never named brings the whole sheet back; whole() does too; its world\'s end lets the small one go', () => {
  fresh();
  const a = anim(), s = screen();
  a.only(['sit_0']);
  arrive();
  assert.ok(a.draw(s.ctx, 'sit_0', 1) && !a.draw(s.ctx, 'run_9', 1));
  assert.equal(asks(), 2);
  arrive();
  assert.ok(a.draw(s.ctx, 'run_9', 1));
  a.only(['run', 'sit_1']);
  assert.ok(a.draw(s.ctx, 'run_9', 1) && a.draw(s.ctx, 'sit_1', 1) && asks() === 2, 'cut from the sheet in hand');
  // (a name more: both are kept)
  a.only(['sit_2']);
  arrive();
  assert.ok(asks() === 3 && a.draw(s.ctx, 'sit_2', 1) && a.draw(s.ctx, 'sit_1', 1));
  assert.equal(a.whole(), false);
  arrive();
  assert.ok(asks() === 4 && a.draw(s.ctx, 'sit_4', 1));
  a.only(['sit']);
  releaseWorldArt();
  assert.ok(!a.draw(s.ctx, 'sit_0', 1), 'let go with its world');
});

test('the sleeping soldier: one frame of his sheet is held, and he is drawn from it at every breath (45 MB of sheet and a 34 MB copy, ENG-LIGHT)', async () => {
  fresh();
  const { drawRude, warmRude } = await import('./w5RudeLook.ts');
  const { SOLDIER_ANIM_URL } = await import('./soldierAnimData.ts');
  warmRude({ guard: true });
  const sheet = asked.find((q) => q.src === SOLDIER_ANIM_URL)!;
  assert.ok(sheet, 'his sheet is asked for');
  for (const q of [...asked]) q.onload!();
  const pack = made.find((c) => c.drew.length === 1 && c.drew[0][0] === sheet)!;
  assert.ok(pack && pack.width * pack.height * 4 < 1048576, `${pack?.width}x${pack?.height} kept`);
  const cv = canvas(), n = asks();
  const ctx = new Proxy({}, { get: (_o, k) => (k === 'drawImage' ? (...a: unknown[]) => void cv.drew.push(a) : k === 'getTransform' ? () => ({ a: 2, b: 0 }) : () => {}), set: () => true }) as unknown as CanvasRenderingContext2D;
  const pose = () => cv.drew.filter((d) => made.includes(d[0] as Cv) && (d[0] as Cv).drew.some((q) => q[0] === pack || q[0] === sheet));
  for (let i = 0; i < 90; i++) assert.ok(drawRude(ctx, i % 2 ? 'sleeperIn' : 'sleeperOut', 0, 0, { t: i / 30 }), `he is there at frame ${i}`);
  assert.equal(pose().length, 90, 'drawn once a frame, from the small picture or its copy');
  assert.ok(cv.drew.every((d) => d[0] !== sheet) && asks() === n);
});

test('the sheet itself is freed, not only unused: nothing keeps it after its frames are cut (found on the page: 45 MB of it stayed)', async () => {
  fresh();
  const { setFlagsFromString } = await import('node:v8'), { runInNewContext } = await import('node:vm');
  setFlagsFromString('--expose_gc');
  const gc = runInNewContext('gc') as () => void, a = anim();
  const ref = (() => { a.only(['sit']); arrive(); return new WeakRef(asked[0]); })();
  asked.length = 0;
  for (const c of made) c.drew.length = 0;
  for (let i = 0; i < 5; i++) { await new Promise((r) => setTimeout(r, 5)); gc(); }
  assert.ok(a.ready() && ref.deref() === undefined, 'something still holds the whole sheet');
});
