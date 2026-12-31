/**
 * WHO MAY LEAVE THE AIR TEST OUT (levelCheck.ts CheckOptions.air; REL-50, the lead's ruling 12-22): only a listed stage's replay on a phone.
 * The search that proves a list, the list's own rules, and the list check that compares a search with its replay always ask it.
 * The last test holds who passes it (a search that left it out is red there); the ones before it hold that the rule is on for everybody
 * else. 1-7's seed 8 shows it: with the air test its first roll is clean (gen2.seed 8); without it the route the quiet line measures walks
 * through a step, that roll is refused, and the search takes its second (gen2.seed 15991, 0.10.17's).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import '../headlessDom.ts';
import { generateAllLevels } from '../worldsData.ts';
import { validateStage, type CheckGraph } from '../levelCheck.ts';
import { buildGen2Stage } from './pipeline.ts';
import { listedStage, playFinish } from './listed.ts';
import { loadSeedList, provenList, seedListBreaches, stageParts, unpackPlan } from './seedList.ts';
import { listJudge } from '../../../tools/engine/listRules.ts';

const ID = '1-7', SEED = 8;
const row = listedStage(ID)!, kit = row.kit;
const config = { ...generateAllLevels().find((l) => l.id === ID)!, unlocked: true };
const also = listJudge(config, (st, d) => playFinish(row, st, d), undefined, kit);
await loadSeedList(ID);
const list = provenList(ID)!, at = list.seeds.indexOf(SEED);

test("the list's rules ask the air test: 1-7 seed 8 keeps its first roll", () => {
  assert.ok(at >= 0, 'seed 8 is listed');
  const st = buildGen2Stage({ config, kit: kit(), seed: SEED, difficulty: 'normal', also });
  assert.equal(st.gen2.seed, SEED, 'the search took a later roll: the route its quiet line measures no longer asks the air test');
});

test("the list check lays the search and the replay and compares them: the listed plan passes, another seed's plan is named", () => {
  const of = (i: number) => ({ dict: list.dict, plans: [list.plans[i]] });
  assert.deepEqual(seedListBreaches(config, kit, [SEED], 1, of(at), also), []);
  const planted = seedListBreaches(config, kit, [SEED], 1, of(at + 1), also);
  assert.ok(planted.length > 0 && planted.every((l) => /its replay differs from its search/.test(l)), `planted: ${planted.join(' | ')}`);
});

test('the replay is the search part by part, both settings, on seed 8 and its neighbours', () => {
  for (const i of [at - 1, at, at + 1]) for (const difficulty of ['normal', 'easy'] as const) {
    const a = stageParts(buildGen2Stage({ config, kit: kit(), seed: list.seeds[i], difficulty, also }));
    const b = stageParts(buildGen2Stage({ config, kit: kit(), seed: list.seeds[i], difficulty, replay: unpackPlan(list.plans[i], list.dict) }));
    assert.deepEqual(b, a, `seed ${list.seeds[i]} ${difficulty}`);
  }
});

test('unasked means asked: the check by default links what it links with the air test on, and leaving it out only adds links', () => {
  const st = buildGen2Stage({ config, kit: kit(), seed: SEED, difficulty: 'normal', also });
  const links = (air?: boolean) => { let n = 0; validateStage(st, { slots: false, ...(air === undefined ? {} : { air }), inspect: (g: CheckGraph) => { n = [...g.adj.values()].reduce((s, q) => s + [...q].length, 0); } }); return n; };
  assert.equal(links(), links(true));
  assert.ok(links(false) > links(), `the option does nothing here: ${links(false)} links without the air test, ${links()} with it`);
});

test('nobody else passes it: the one replay check in pipeline.ts, asked by its two replays alone, and no `air: false` in any file of the game or the tools that runs the check', () => {
  const src = fs.readFileSync(new URL('./pipeline.ts', import.meta.url), 'utf8');
  const calls = [...src.matchAll(/checkAndRepair\((.*)\);/g)].map((m) => m[1]).filter((a) => !a.startsWith('b: Built'));
  const air = calls.filter((a) => a.split(',').length > 5);
  // (one call, in checkReplay, whose R is the proven plan it checks; without one, Easy on Normal's fresh build, the air test is asked)
  assert.deepEqual(air, ['b, budget, repairs, new Set(), true, !R']);
  assert.match(src, /function checkReplay\(b: Built, budget: StageBudget, repairs: Repair\[\], R: BuildRequest\['replay'\]\): Verdict \{\n(?:(?!\n\}).*\n){1,4}?\s+const v = checkAndRepair\(/, 'the call stands in checkReplay');
  const asked = [...src.matchAll(/checkReplay\((.*)\);/g)].map((m) => m[1]);
  assert.deepEqual(asked, ['b, budget, repairs, R', 'b, budget, repairs, req.replay'], 'who checks a replay: Easy from its plan, and the replay branch');
  assert.match(src, /const R = req\.replay\?\.foes \? req\.replay : undefined;/, 'R is the replay, and only that');
  assert.match(src, /if \(req\.replay\) \{\n(?:.*\n){3}\s+const v = checkReplay\(b, budget, repairs, req\.replay\);/, 'the second stands in the replay branch');
  const root = new URL('../../../', import.meta.url);
  for (const dir of ['src', 'tools']) for (const f of fs.readdirSync(new URL(dir, root), { recursive: true }) as string[]) {
    if (!/\.(ts|tsx|mjs)$/.test(f) || /\.test\.ts$/.test(f)) continue;
    const text = fs.readFileSync(new URL(`${dir}/${f}`, root), 'utf8');
    // (only a file that runs the check: other things have an `air` of their own, dotGuideWatch.ts's among them)
    if (/\b(validateStage|validateAsJudged|checkStage|checkAndRepair)\(/.test(text)) assert.doesNotMatch(text, /\bair:\s*false\b/, `${dir}/${f} leaves the air test out`);
  }
});
