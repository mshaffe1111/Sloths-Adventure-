// A kept plan (kept.ts; the lead, 12-30: the rolled stages' start): Play takes the short way only under the generator's own stamp, the
// short way is the long way's stage, and whatever is wrong with a record the player gets the long way's. Every listed seed is held to
// this by tools/engine/seedlist.ts --check; here a few, and each fault planted.
import test from 'node:test';
import assert from 'node:assert/strict';
import '../headlessDom.ts';
import { figure, finishBy, keptOf, layNoting, layWith, listen, listsLaid, reachFigure, wholeStart, type Kept } from './kept.ts';
import { listStamped, listVersion, loadSeedList, plantGenStamp, provenList } from './seedList.ts';
import { setLayoutVariant } from '../stageGenerator.ts';
import { playStage } from '../playStage.ts';
import { generateAllLevels } from '../worldsData.ts';
import { keptSeed, partsApart, stampBreach } from '../../../tools/engine/keptCheck.ts';
import { genBundle, genStamp } from '../../../tools/engine/genStamp.mjs';
import type { Gen2Stage } from './types.ts';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const config = (id: string) => generateAllLevels().find((l) => l.id === id)!;
/** a stage's i-th layout as the engine gets it with this record under a stamp, and how many times the long way was built for it */
async function played(id: string, i: number, stamp: string | undefined, game: string | undefined, kept?: { normal: Kept; easy: Kept }) {
  await loadSeedList(id);
  const L = provenList(id)!, was = { stamp: L.stamp, kept: L.kept };
  let long = 0;
  const deaf = listen({ built: () => long++, finished: () => {} }), back = plantGenStamp(game);
  L.stamp = stamp; L.kept = kept && L.seeds.map((_, j) => (j === i ? kept : null));
  setLayoutVariant(i);
  try { return { st: playStage(config(id), 'normal') as unknown as Gen2Stage, long }; } finally { setLayoutVariant(null); deaf(); back(); L.stamp = was.stamp; L.kept = was.kept; }
}

test('the short way only under the very stamp the game was built with; the same stage either way', async () => {
  await loadSeedList('2-3');
  const { kept, bad } = keptSeed('2-3', 3);
  assert.deepEqual(bad, []);
  assert.ok(kept?.normal.c?.length, 'planted on a stage whose check takes a pickup out');
  const long = await played('2-3', 3, undefined, 'one', kept), short = await played('2-3', 3, 'one', 'one', kept);
  assert.deepEqual([long.long, short.long], [1, 0]);
  assert.deepEqual(partsApart(long.st, short.st), []);
  for (const [list, game] of [['old', 'one'], ['one', undefined], [undefined, undefined]] as const) assert.equal((await played('2-3', 3, list, game, kept)).long, 1, `a list under ${list}, a game under ${game}`);
});

test('a record that does not fit its plan costs a slow start, never another stage', async () => {
  await loadSeedList('1-7');
  const { kept, bad } = keptSeed('1-7', 2);
  assert.deepEqual(bad, []);
  assert.ok(kept!.normal.t?.length, 'planted on a stage with lianas');
  const right = (await played('1-7', 2, undefined, 'one')).st;
  const { t, f } = kept!.normal;
  for (const [what, off] of [['a swing short', { t: t!.slice(1) }], ['a swing over', { t: [...t!, 1] }], ['no swings', { t: [] }], ['an answer of the finish short', { f: f!.slice(1) }], ['one over', { f: [...f!, []] }]] as const) {
    const got = await played('1-7', 2, 'one', 'one', { ...kept!, normal: { ...kept!.normal, ...off } as Kept });
    assert.equal(got.long, 1, what);
    assert.deepEqual(partsApart(right, got.st), [], what);
  }
});

test('the proof names a record that is not its check\'s', async () => {
  await loadSeedList('2-3');
  const { kept } = keptSeed('2-3', 3);
  const lost = { ...kept!, normal: { ...kept!.normal, c: undefined } };
  delete lost.normal.c;
  assert.match(keptSeed('2-3', 3, lost).bad[0], /2-3 seed \d+ normal: its list keeps another record than its check makes/);
});

test('what a record cannot say is not kept: a stone laid, a list in another order', () => {
  const st = () => ({ platforms: [{ id: 1 }, { id: 2 }], enemies: [{ id: 1 }], collectibles: [{ x: 1, y: 2 }, { x: 3, y: 4 }] }) as never as Parameters<typeof keptOf>[1];
  const a = st(), was = listsLaid(a);
  assert.deepEqual(keptOf(was, a), {});
  a.collectibles[1].x = 9; a.platforms = [a.platforms[1]];
  assert.deepEqual(keptOf(was, a), { p: [0], m: [[1, 9, 4]] });
  a.platforms = [...a.platforms, { id: 3 } as never];
  assert.equal(keptOf(was, a), null, 'a stone laid');
  const b = st(), wasB = listsLaid(b);
  b.collectibles.reverse();
  assert.equal(keptOf(wasB, b), null, 'another order');
});

test('figures: one inside another is part of it; a lay that asks for more or fewer than are kept throws', () => {
  const at: unknown[] = [];
  const lay = () => figure(() => 1 + figure(() => 2)) + figure(() => 5);
  assert.equal(layNoting(at, lay), 8);
  assert.deepEqual(at, [3, 5]);
  assert.equal(layWith([30, 50], lay), 80);
  assert.throws(() => layWith([30], lay), /more figures/);
  assert.throws(() => layWith([30, 50, 1], lay), /2 of the 3 figures/);
  assert.equal(lay(), 8, 'nothing of it stays on');
});

test('the stamp: a word in a comment moves nothing, a number does; a stale or missing one is named with the command', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stamp-'));
  const of = (s: string) => { fs.writeFileSync(path.join(dir, 'a.ts'), s); return genStamp(dir, 'a.ts'); };
  const one = of('// a word\nexport const reach = (x: number) => x + 1;\n');
  assert.equal(of('/** other words */\nexport const reach = (x: number): number =>\n  x + 1;\nconst idle = 3;\n'), one);
  assert.notEqual(of('export const reach = (x: number) => x + 2;\n'), one);
  fs.rmSync(dir, { recursive: true });
  await loadSeedList('2-3');
  const L = provenList('2-3')!, was = L.stamp;
  try {
    L.stamp = 'old';
    assert.match(stampBreach('2-3', 'new')!, /written under generator old, this one is new.*provenKept\.ts --write/);
    L.stamp = undefined;
    assert.match(stampBreach('2-3', 'new')!, /no stamp.*provenKept\.ts --write/);
    assert.equal(listStamped('2-3'), false);
  } finally { L.stamp = was; }
  assert.equal(listVersion({ ...L, stamp: 'x', kept: [] }), listVersion(L), 'the list\'s version names its layouts, not its stamp');
});

test('an answer nobody can keep: the plan is not kept, and the stage is as ever', () => {
  let f: unknown = 'none';
  const deaf = listen({ built: () => {}, finished: (x) => { f = x; } });
  try {
    const ps = [{ id: 1 }, { id: 2 }, { id: 3 }];
    assert.deepEqual(wholeStart(() => { finishBy(undefined); return reachFigure(ps, () => [3, 1]); }), [1, 3]);
    assert.deepEqual(f, [[2]]);
    wholeStart(() => { finishBy(undefined); return reachFigure(ps, () => [3, 9]); });
    assert.equal(f, null, 'a walk that reached what is no platform of the stage');
  } finally { deaf(); }
  assert.deepEqual(reachFigure([{ id: 1 }], () => [9, 1]), [9, 1], 'with nothing kept or noted, the walk\'s own answer');
});

test('the stamp holds every step from a plan to the stage the engine gets, and moves with each (a builder it did not name was dropped as unused, 12-30)', () => {
  const b = genBundle();
  // (one from each: the road Play takes, the plan's lay, its check and repair, the level check, the physics, a tower, the dark, each world's
  //  kit and finish, the finish, the petals, the finds, the goals, Easy's hand)
  for (const f of ['buildPlayStage', 'buildRolledOn', 'layStage', 'checkAndRepair', 'validateStageOn', 'pressWindow', 'towerCatches', 'awakeLights', 'layChaseStage', 'w1Finish', 'w2Finish', 'finish14', 'finish29', 'playFinish', 'finishGen2', 'finishStage', 'addFinds', 'petalPass', 'withGoals', 'easyStageOn', 'easyHoldSoften'])
    assert.ok(new RegExp(`function ${f}\\b`).test(b), `${f} is not in the stamp`);
  // (gen2/game.ts too, whose table the finish and Easy's hand ask: a stage put back in it moves the stamp)
  assert.match(b, /GEN2_STAGES=\{\}/);
  // (and what must not be: a proven list, which carries the stamp, and any hand-made level)
  assert.ok(!/"plans":|WORDS_9[0-9]/.test(b));
});

test('the lists are data: the search for class names leaves them out (src/index.css); it took over a minute on them, at every build and on the first page of every dev server, and the keyboard check gave up (12-31)', () => {
  assert.match(fs.readFileSync(new URL('../../index.css', import.meta.url), 'utf8'), /^@source not "\.\/game\/gen2\/proven";$/m);
  assert.ok(fs.existsSync(new URL('./proven/', import.meta.url)), 'and that is where they lie');
  // (and so does a build of the game that lies in the tree: in CI the clip check leaves two beside the keyboard check, whose first page took 48 s for it; what git ignores is not searched)
  const root = new URL('../../../', import.meta.url), read = (f: string) => fs.readFileSync(new URL(f, root), 'utf8'), out = /CLIPCHECK_OUT: ([\w-]+)$/m.exec(read('.github/workflows/gates.yml'))?.[1];
  assert.ok(out && read('.gitignore').split('\n').includes(`${out}/`), `the clip check's folder in CI, ${out}, is on .gitignore`);
});
test('our reports are no screens: the search for class names leaves reference/ out (src/index.css); 20 rules no screen uses went to every player (12-31)', () => {
  assert.match(fs.readFileSync(new URL('../../index.css', import.meta.url), 'utf8'), /^@source not "\.\.\/reference";$/m);
  assert.ok(fs.existsSync(new URL('../../../reference/', import.meta.url)), 'and that is where they lie');
});
