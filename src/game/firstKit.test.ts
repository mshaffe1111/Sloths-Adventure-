/**
 * ONLY WORLDS 1 AND 5 NEED WORLD 1'S SHEET (the lead, 12-29; firstKit.ts; ENG-W6LEAF): 14.6 MB of picture memory in all but five of the other levels. A level that does hold one of its few pictures asks for it before it opens; the journal's
 * log asks when its page is drawn; and nothing in the ground, the climbs or the boughs of those worlds reaches for it
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { generateAllLevels } from './worldsData.ts';
import { generateStage } from './stageGenerator.ts';
import { stageSheets } from './stageSheets.ts';
import { builtStageKeys } from './stageManifest.ts';
import { holdsFirstKit, leansOnFirst } from './firstKit.ts';

const asked = [] as string[], was = globalThis.Image, first = /props-atlas/;
class Loads { onload: null | (() => void) = null; onerror: null | (() => void) = null; complete = true; width = 2048; height = 2048; naturalWidth = 2048; naturalHeight = 2048; url = ''; decode() { return Promise.resolve(); } get src() { return this.url; } set src(v: string) { this.url = v; asked.push(v); queueMicrotask(() => this.onload?.()); } }
const canvas = () => { const drawn: string[] = []; const ctx = new Proxy({} as Record<string, unknown>, { get: (o, k) => (k in o ? o[k as string] : k === 'drawImage' ? (im: { src?: string }) => { drawn.push(im?.src ?? 'baked'); } : k === 'canvas' ? { width: 800, height: 600 } : k === 'getTransform' ? () => ({ a: 1, d: 1, e: 0, f: 0 }) : k === 'measureText' ? () => ({ width: 10 }) : /^create/.test(String(k)) ? () => ({ addColorStop() {} }) : () => undefined), set: (o, k, v) => { o[k as string] = v; return true; } }); return { ctx: ctx as unknown as CanvasRenderingContext2D, drawn }; };
const settle = () => new Promise((r) => setTimeout(r, 5)), on = { hand: true, paint: true }, DONE = [2, 3, 4, 6, 7, 8, 9, 10];
/** the levels after World 1 (and out of World 5) that hold one of its pictures: World 2's swinging lianas (2-10's in round two), and 2-8's golden seed */
const HOLD = ['2-1', '2-4', '2-8', '2-9', '2-10'];

test('a level asks for World 1\'s sheet only if it holds one of its pictures, on both settings: five of them do', () => {
  assert.deepEqual(DONE.filter(leansOnFirst), []); assert.ok(leansOnFirst(1) && leansOnFirst(5));
  const found = new Set<string>(); let n = 0;
  for (const l of generateAllLevels().filter((q) => DONE.includes(q.worldIndex))) for (const s of ['normal', 'easy'] as const) { n++;
    const st = generateStage({ ...l, unlocked: true }, s), keys = [...stageSheets(l, on), ...builtStageKeys(st)], holds = holdsFirstKit(st as never); if (holds) found.add(l.id);
    // (4-D, Dot's own flight, draws no ground at all)
    assert.deepEqual([keys.includes('kit:1'), keys.includes('first-kit')], [false, holds], `${l.id} ${s}`); }
  assert.ok(n >= DONE.length * 18, `${n}`); assert.deepEqual([...found], HOLD);
});
test('a level that would hold one asks for the sheet before it opens: a pushed log, a pool\'s log, the golden seed, the leaves over a nook', () => {
  const l = generateAllLevels().find((q) => q.id === '7-1')!, plain = generateStage({ ...l, unlocked: true }, 'normal'), p = plain.platforms[0];
  const holds = (more: object) => builtStageKeys({ ...plain, ...more } as never).includes('first-kit');
  assert.ok(!holds({})); assert.ok(holds({ platforms: [...plain.platforms, { ...p, push: { min: 0, max: 9 }, art: undefined }] })); assert.ok(holds({ platforms: [...plain.platforms, { ...p, art: 'poolLog' }] }));
  assert.ok(holds({ collectibles: [{ type: 'seed', x: 0, y: 0, collected: false, bobPhase: 0 }] })); assert.ok(holds({ proto: { ...(plain as { proto?: object }).proto, covers: [{ x: 0, y: 0, w: 9, h: 9 }] } }));
});
test('in those worlds the kit is ready without it; a log, a seed and the leaves each ask for it, and are drawn from it once it is in', async () => {
  const A = await import('./protoArt.ts'); globalThis.Image = Loads as unknown as typeof Image;
  try {
    for (const w of DONE) { A.setKitWorld(w); A.warmKit(w); A.protoArtReady(); await settle(); assert.ok(A.protoArtReady(), `World ${w}`); }
    assert.deepEqual(asked.filter((u) => first.test(u)), []);
    const { ctx, drawn } = canvas(), log = { id: 1, x: 0, y: 0, width: 60, height: 20, type: 'moving' } as never;
    assert.equal(A.drawLogArt(ctx, log, false), false, 'not in yet: who asked draws his stand-in'); assert.equal(asked.filter((u) => first.test(u)).length, 1); assert.deepEqual(drawn, []);
    await settle(); assert.ok(A.drawLogArt(ctx, log, false)); assert.ok(A.drawSeedArt(ctx, { x: 0, y: 0, bobPhase: 0 } as never, 0, 7, 1)); assert.ok(A.drawCurtainArt(ctx, 0, 0, 50, 50, 0.5));
    assert.ok(drawn.length >= 4 && drawn.every((u) => first.test(u)), drawn.join()); assert.equal(asked.filter((u) => first.test(u)).length, 1, 'fetched once');
  } finally { globalThis.Image = was; }
});
test('the journal\'s two pages with a log, opened after a level of World 7: no plain bar while the sheet is on its way, then the painted log', async () => {
  const A = await import('./protoArt.ts'), { drawScene } = await import('./journalScenes.ts'), { releaseSheets } = await import('./atlasLoader.ts'); globalThis.Image = Loads as unknown as typeof Image;
  try {
    for (const page of ['moving', 'water'] as const) {
      releaseSheets([A.kitUrl(1)]); A.setKitWorld(7); A.protoArtReady(); await settle(); const bars: string[] = [], a = canvas(); (a.ctx as unknown as { fillRect: () => void }).fillRect = () => { bars.push(String(a.ctx.fillStyle)); };
      drawScene(a.ctx, page, 0.1, 0.1); assert.ok(!bars.includes('#7a5530') && !a.drawn.some((u) => first.test(u)), `${page}: ${bars.join()}`); await settle();
      const b = canvas(); drawScene(b.ctx, page, 0.2, 0.2); assert.ok(b.drawn.some((u) => first.test(u)), `${page}: the painted log`); }
  } finally { globalThis.Image = was; }
});
test('Worlds 2 and 9 swing on World 1\'s liana: not in yet, the caller draws his stand-in; then that sheet\'s, and the other worlds their own', async () => {
  const A = await import('./protoArt.ts'), { releaseSheets } = await import('./atlasLoader.ts'), v = { x: 0, topY: 0, bottomY: 300, id: 1 }; globalThis.Image = Loads as unknown as typeof Image;
  try {
    for (const w of [2, 9, 3]) { releaseSheets([A.kitUrl(1)]); A.setKitWorld(w); A.protoArtReady(); await settle(); assert.ok(A.protoArtReady());
      const a = canvas(), at = A.drawSwingLianaArt(a.ctx, v, 0); assert.equal(at, w === 3, `World ${w}`); assert.ok(!a.drawn.some((u) => first.test(u))); await settle();
      const b = canvas(); assert.ok(A.drawSwingLianaArt(b.ctx, v, 0)); assert.equal(b.drawn.some((u) => first.test(u)), w !== 3, `World ${w}`); }
  } finally { globalThis.Image = was; }
});
