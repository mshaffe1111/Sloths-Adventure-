/**
 * AN ANIMAL'S SHEETS GO WHEN NEITHER THE STAGE NOR THE ONE BEFORE IT USES IT (stagePreload.ts letAnimalsGo). They stayed until the world changed: by 5-9 about
 * 190 MB of animals 5-9 never shows.
 *   a. a stage that is up keeps its own animals and the last stage's, so two neighbours go back and forth for nothing; the rest go, clips and
 *      painted poses
 *   b. an animal its data does not name but that was asked for as it was made (the Seamstress, w5Play.ts) stays
 *   c. nothing is fetched twice within a stage, and the same stage started again fetches nothing and lets nothing go
 *   d. a lair's helpers, which only its plan names, stay for the fight
 *   e. one that never came, and that this stage does not use, is not kept for the last stage's sake (DIRECT-63)
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

/** every picture address asked for, in order */
const fetched: string[] = [];
class FakeImage {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  naturalWidth = 64;
  naturalHeight = 64;
  complete = true;
  url = '';
  set src(v: string) { this.url = v; fetched.push(v.split('/').pop()!); queueMicrotask(() => this.onload?.()); }
  get src() { return this.url; }
  decode() { return Promise.resolve(); }
}
(globalThis as Record<string, unknown>).Image = FakeImage;
const { letAnimalsGo, start } = await import('./stagePreload.ts');
const { creatureAnimsReady, stageMade } = await import('./creatureAnim.ts');
const { warmW5Seamstress } = await import('./w5Creatures.ts');
const { releaseWorldArt } = await import('./atlasLoader.ts');
const { stageSheets } = await import('./stageSheets.ts');

const settle = () => new Promise((r) => setTimeout(r, 5));
const cfg = (id: string, objectiveType = 'sprint') => ({ id, worldIndex: Number(id.split('-')[0]), objectiveType }) as Parameters<typeof letAnimalsGo>[0];
/** a stage is made, asks for what it asks for, and is up (stageReady.ts) */
async function up(id: string, keys: string[], asks: () => void = () => {}, kind = 'sprint'): Promise<{ let: number; fetched: string[] }> {
  fetched.length = 0;
  stageMade();
  asks();
  start(keys);
  const n = letAnimalsGo(cfg(id, kind), keys);
  await settle();
  return { let: n, fetched: [...fetched] };
}
/** is this file fetched afresh when asked for now (it was let go)? */
async function gone(keys: string[]): Promise<string[]> {
  fetched.length = 0;
  start(keys);
  await settle();
  return [...fetched];
}

test('a. a stage keeps its own animals and the last one\'s, and lets the others go, clips and poses', async () => {
  releaseWorldArt();
  // (one with painted poses and no clips, which only its key tells of)
  const pose = 'foe:harpy';
  assert.ok(!stageSheets(cfg('5-6'), { hand: true, paint: true }).includes(pose));
  await up('5-3', [pose]);
  assert.deepEqual(await gone([pose]), [], 'a stage keeps the animals its contents name');
  releaseWorldArt();
  const one = await up('5-6', ['foe:eagle', 'foe:ocelot', 'foe:spider']);
  assert.ok(one.fetched.includes('eagle-anim.webp') && one.fetched.includes('ocelot-atlas.webp'), one.fetched.join());
  const two = await up('5-7', ['foe:spider']);
  assert.deepEqual(two, { let: 0, fetched: [] }, 'the last one\'s stay one stage longer');
  assert.deepEqual((await up('5-6', ['foe:eagle', 'foe:ocelot', 'foe:spider'])).fetched, [], 'back and forth fetches nothing');
  await up('5-7', ['foe:spider']);
  const three = await up('5-9', ['foe:spider']);
  assert.ok(three.let >= 4, `${three.let} sheets let go`);
  assert.deepEqual(three.fetched, [], 'the spider it shares is not fetched again');
  const back = await gone(['foe:eagle', 'foe:ocelot']);
  for (const f of ['eagle-anim.webp', 'eagle-atlas.webp', 'ocelot-anim.webp', 'ocelot-atlas.webp']) assert.ok(back.includes(f), `${f} was let go`);
});

test('b. one the stage asked for as it was made stays, though its data never names it', async () => {
  releaseWorldArt();
  // (what a stage of hers asks for is the small sheet she knits from: seamKnit.test.ts)
  const knit = ['seamstress-knit'], first = await up('5-5', ['foe:spider'], warmW5Seamstress);
  assert.ok(first.fetched.includes('seamstress-knit.webp') && !first.fetched.includes('seamstress-anim.webp'), first.fetched.join());
  assert.ok(creatureAnimsReady(knit));
  const next = await up('5-6', ['foe:spider'], warmW5Seamstress);
  assert.ok(!next.fetched.includes('seamstress-knit.webp'), next.fetched.join());
  assert.ok(creatureAnimsReady(knit));
  await up('5-7', ['foe:spider']);
  assert.ok(creatureAnimsReady(knit));
  // (creatureAnimsReady is itself an asking: the next stage is one after that)
  await up('5-9', ['foe:spider']);
  await up('5-3', ['foe:spider']);
  assert.ok(!creatureAnimsReady(knit), 'and goes once two stages have had none');
  await settle();
  assert.ok(fetched.includes('seamstress-knit.webp'), 'asked for again, it is fetched again');
});

test('c. an animal that first came late in a stage is the last stage\'s too', async () => {
  releaseWorldArt();
  await up('5-7', ['foe:spider']);
  assert.ok((await gone(['foe:turtle'])).length);
  await up('5-9', ['foe:spider']);
  assert.ok(!(await gone(['foe:turtle'])).includes('turtle-anim.webp'), 'its clips are still there');
});

test('c. a retry fetches nothing and lets nothing go, not even an animal that first came late in the stage', async () => {
  releaseWorldArt();
  await up('5-6', ['foe:spider']);
  const late = ['foe:turtle'];
  assert.ok(!stageSheets(cfg('5-6'), { hand: true, paint: true }).includes(late[0]), 'one its plan does not name');
  assert.ok((await gone(late)).length, 'it came on screen in the middle of play');
  for (let i = 0; i < 3; i++) assert.deepEqual(await up('5-6', ['foe:spider']), { let: 0, fetched: [] }, `retry ${i + 1}`);
  assert.deepEqual(await gone(late), []);
});

test('d. a lair keeps the helpers its plan names', async () => {
  releaseWorldArt();
  const lair = cfg('10-10', 'boss_lair'), foes = stageSheets(lair, { hand: true, paint: true }).filter((k) => k.startsWith('foe:'));
  assert.ok(foes.length > 0);
  start(foes);
  await settle();
  await up('10-10', [], () => {}, 'boss_lair');
  assert.deepEqual(await gone(foes), []);
});

test('it is wired: the engine counts itself made, and the stage lets go once its first frame is drawn', () => {
  const src = (f: string) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
  assert.match(src('./engine.ts'), /constructor\([^)]*\) \{\n\s*stageMade\(\);/);
  assert.match(src('./stageReady.ts'), /\n  early\(\);\n  letAnimalsGo\(cfg, keys\);\n/);
});

test('e. an animal only the last stage (or the story after it) asked for, and that has not come yet, goes at once: no title card waits for it', async () => {
  releaseWorldArt();
  await up('7-5', []);
  const was = Object.getOwnPropertyDescriptor(FakeImage.prototype, 'src')!;
  // (a line on which nothing comes any more)
  Object.defineProperty(FakeImage.prototype, 'src', { configurable: true, get: was.get, set(this: FakeImage, v: string) { this.url = v; this.complete = false; fetched.push(v.split('/').pop()!); } });
  try {
    const { pendingSheets } = await import('./atlasLoader.ts');
    start(['foe:flicker']);
    const url = pendingSheets().find((u) => /flicker/.test(u));
    assert.ok(url, 'it is on its way');
    stageMade();
    letAnimalsGo(cfg('7-6'), []);
    assert.ok(!pendingSheets().includes(url!));
    // (and one this stage asks for itself stays on its way)
    stageMade();
    start(['foe:flicker']);
    letAnimalsGo(cfg('7-7'), ['foe:flicker']);
    assert.ok(pendingSheets().includes(url!));
  } finally { Object.defineProperty(FakeImage.prototype, 'src', was); releaseWorldArt(); }
});
