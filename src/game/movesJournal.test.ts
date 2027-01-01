import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { CHAPTERS, PAGES, isOpen, takeNewlyOpened, isNew, markLooked, type Progress } from './movesJournal.ts';
import { LESSONS } from './lessons.ts';
import './headlessDom.ts';
import { buildGen2Stage } from './gen2/pipeline.ts';
import { w1World } from './gen2/worlds/w1.ts';
import { generateAllLevels } from './worldsData.ts';
import { generateStage, listedRoll, setLayoutVariant } from './stageGenerator.ts';

const none: Progress = { lessons: new Set(), tipHeard: () => false, cleared: () => false, skills: new Set(), finds: [] };

test('every page is complete: an id, a chapter, words and moves for touch, pad and keyboard', () => {
  const ids = new Set<string>();
  for (const p of PAGES) {
    assert.ok(!ids.has(p.id), `${p.id} is unique`);
    ids.add(p.id);
    assert.ok(CHAPTERS.some((c) => c.id === p.chapter), `${p.id} has a chapter`);
    assert.ok(p.title && p.intro.length > 20, `${p.id} has a title and an intro`);
    for (const mode of ['screen', 'pad', 'keys'] as const) assert.ok(p.lines[mode].length > 0, `${p.id} has ${mode} lines`);
    if (!p.open.always) assert.ok(p.where && p.riddle, `${p.id} says where it is learned, with a riddle`);
  }
  for (const c of CHAPTERS) assert.ok(PAGES.filter((p) => p.chapter === c.id).length >= 2, `${c.name} has pages`);
});

test('every lesson card the game can show opens a journal page', () => {
  const opened = new Set<string>(PAGES.flatMap((p) => p.open.lesson ?? []));
  for (const id of Object.keys(LESSONS)) assert.ok(opened.has(id), `lesson ${id} has a page`);
});

test('every tip a page waits for is one the game really says', () => {
  // (the stage builders' hints: protoStage.ts, and the mixer's stage specs, whose node lines are the hints it lays: mixer/stages.ts)
  // (and a generated stage's own lines, which live with its world's kit: 1-3's, gen2/worlds/w1Arc13.ts)
  const proto = ['./protoStage.ts', './mixer/stages.ts', './gen2/worlds/w1Arc13.ts'].map((f) => readFileSync(new URL(f, import.meta.url), 'utf8')).join('\n');
  const engine = readFileSync(new URL('./engine.ts', import.meta.url), 'utf8');
  // (1-3 is generated: its tips are what its build lays, on both settings. Read from its source, a page waited for 1-3's old first line
  //  alone after the lesson became one card, and the test still passed: F13 11-12, D19)
  // (and so is every LISTED stage, rolled from its world's kit (stageGenerator.ts listedRoll): what the game builds says its tips, on
  //  both settings; a page waited on 1-7's deleted line until BUILD-17b)
  const levels = generateAllLevels().filter((l) => !l.secret);
  const cfg13 = levels.find((l) => l.id === '1-3')!;
  const said13 = new Set((['normal', 'easy'] as const).flatMap((difficulty) => (buildGen2Stage({ config: cfg13, kit: w1World(), seed: 1, difficulty }) as unknown as { proto: { hints: Array<{ text: string }> } }).proto.hints.map((h) => h.text)));
  const builtSaid = (stage: string): Set<string> => {
    const cfg = levels.find((l) => l.id === stage)!;
    setLayoutVariant(1);
    try {
      return new Set((['normal', 'easy'] as const).flatMap((d) => ((generateStage(cfg, d) as unknown as { proto?: { hints?: Array<{ text: string }> } }).proto?.hints ?? []).map((h) => h.text)));
    } finally {
      setLayoutVariant(null);
    }
  };
  for (const p of PAGES) {
    for (const [stage, id] of p.open.tip ?? []) {
      const cfg = levels.find((l) => l.id === stage);
      if (id.startsWith('tip:') && stage === '1-3') assert.ok(said13.has(id.slice(4)), `${p.id}: 1-3 as built says "${id.slice(4)}"`);
      else if (id.startsWith('tip:') && cfg && listedRoll(cfg)) assert.ok(builtSaid(stage).has(id.slice(4)), `${p.id}: ${stage} as built says "${id.slice(4)}"`);
      else if (id.startsWith('tip:')) assert.ok(proto.includes(`'${id.slice(4)}'`), `${p.id}: the stage hint "${id.slice(4)}" exists`);
      else assert.ok(engine.includes(`'${id.split(':')[0]}:`) || engine.includes(`'${id}'`), `${p.id}: the engine says ${id}`);
    }
  }
});

test('a new player has only the basics; the game teaching something opens its page', () => {
  const basics = PAGES.filter((p) => isOpen(p, none)).map((p) => p.id);
  assert.deepEqual(basics.sort(), ['duck', 'jump', 'punch', 'run']);
  const afterFoe = PAGES.filter((p) => isOpen(p, { ...none, lessons: new Set(['foe']) })).map((p) => p.id);
  for (const id of ['kick', 'mega', 'stomp']) assert.ok(afterFoe.includes(id));
  assert.ok(isOpen(PAGES.find((p) => p.id === 'shimmy')!, { ...none, skills: new Set(['shimmy']) }));
  assert.ok(isOpen(PAGES.find((p) => p.id === 'hide')!, { ...none, cleared: (s) => s === '1-7' }));
  assert.ok(isOpen(PAGES.find((p) => p.id === 'ferns')!, { ...none, finds: ['w1_keepsake'] }));
  assert.ok(!isOpen(PAGES.find((p) => p.id === 'ferns')!, { ...none, finds: ['w1_note'] }));
});

test('new pages are announced once, and an older save meeting the journal is not flooded', () => {
  const store = new Map<string, string>();
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  };
  try {
    assert.deepEqual(takeNewlyOpened(new Set(['run', 'jump', 'kick'])), [], 'the first look takes what is open as known');
    assert.deepEqual(takeNewlyOpened(new Set(['run', 'jump', 'kick', 'climb'])).map((p) => p.id), ['climb']);
    assert.deepEqual(takeNewlyOpened(new Set(['run', 'jump', 'kick', 'climb'])), [], 'only once');
    const open = new Set(['run', 'kick']);
    assert.equal(isNew('run', open), false, 'the basics are never NEW');
    assert.equal(isNew('kick', open), true);
    markLooked('kick');
    assert.equal(isNew('kick', open), false);
  } finally {
    delete (globalThis as { localStorage?: unknown }).localStorage;
  }
});

test('a move whose world is behind him is never still locked: a save loaded on a new phone brings the stages, not which lesson cards were shown (MENUS, 1-1)', () => {
  const upTo = (w: number): Progress => ({ ...none, cleared: (s) => Number(s.split('-')[0]) <= w, skills: new Set(['shimmy', ...(w >= 4 ? ['glide'] : [])]) });
  for (const p of PAGES) {
    const w = Number(/World (\d+)/.exec(p.where)?.[1] ?? /clearing (\d+)-/.exec(p.where)?.[1] ?? 10);
    assert.ok(p.open.always || p.open.found || isOpen(p, upTo(w)), `${p.id} (${p.where}) is still locked with World ${w} finished`);
  }
});

test('every page has its scene or its picture, and every picture its page (MENUS, 1-1)', () => {
  const pics = readdirSync(new URL('../assets/moves/', import.meta.url)).map((f) => f.replace(/\.webp$/, '')).sort();
  for (const p of PAGES) assert.equal(!!p.demo, !p.pic, `${p.id}: one of the two`);
  assert.deepEqual(PAGES.filter((p) => p.pic).map((p) => p.id).sort(), pics);
  assert.ok(pics.length >= 24);
});
