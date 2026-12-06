// The registry gate (tools/engine/registrycheck.ts, ADD-LEVEL R-165.187): the shipped table passes with no known list, and every
// need is proven by a planted fault on the real inputs (one registration taken away, nothing else changed), each failing by its name.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { allMisses, ciChecks, CI_LOOP, DEFAULT_LIST_MINUTES, listMinutes, listPartCount, LONE_LIST_MINUTES, planUnits, realInputs, realSheetMisses, SHARD_LISTS, SHARD_MINUTES, shardCount, shardLists, shardMinutes, shardPlan, stageMisses, type RegistryInputs } from './registrycheck.ts';
import { checksWhole, parseUnit, partIndexes, planBreaches } from './listParts.ts';
import { PROVEN_INDEX } from '../../src/game/gen2/provenIndex.ts';
import { loadSeedList, provenSeeds } from '../../src/game/gen2/seedList.ts';
import { stageSheets } from '../../src/game/stageSheets.ts';

const real = realInputs();
/** the real inputs with the slow sheet builds stubbed (the sheets need has its own plant below and the gate test runs the real builds) */
const quick = (o: Partial<RegistryInputs> = {}): RegistryInputs => ({ ...real, sheetMisses: async () => [], ...o });
const needs = async (id: string, I: RegistryInputs) => (await stageMisses(id, I)).map((m) => m.need);
const listed = real.lists[0];

test('the shipped table passes the gate: every stage-table stage registered everywhere, every list checked in CI (no known list)', async () => {
  assert.deepEqual((await allMisses(real)).map((x) => `${x.stage} ${x.need}: ${x.line}`), []);
});

test('planted: a stage taken out of drawcheck\'s scenarios fails "drawcheck" (D51), and the gate fails on it', async () => {
  const id = real.stages.find((s) => real.scenarios.includes(s))!;
  const I = quick({ scenarios: real.scenarios.filter((s) => s !== id) });
  assert.ok((await needs(id, I)).includes('drawcheck'));
  const fail = (await allMisses(I)).map((x) => `${x.stage} ${x.need}`);
  assert.ok(fail.includes(`${id} drawcheck`), fail.join('\n'));
});

test('planted: a listed stage with its list taken away and no stand-in fails "seeds"; a stand-in alone passes', async () => {
  const I = quick({ lists: real.lists.filter((s) => s !== listed), row: (id) => (id === listed ? { ...real.row(id), standIn: undefined } : real.row(id)) });
  assert.ok((await needs(listed, I)).includes('seeds'));
  const J = quick({ lists: real.lists.filter((s) => s !== listed), row: (id) => (id === listed ? { ...real.row(id), standIn: { seed: 1 } } : real.row(id)) });
  assert.ok(!(await needs(listed, J)).includes('seeds'));
});

test('planted: a kit name listed.ts does not hold fails "kit"; a stage with no row fails "row"', async () => {
  const id = real.stages[0];
  assert.ok((await needs(id, quick({ hasKit: (s) => s !== id && real.hasKit(s) }))).includes('kit'));
  assert.deepEqual(await needs('9-99', quick()), ['row']);
});

test('planted: no config, a hand-built plan shadowing the row, no levelSeeds entry each fail by name', async () => {
  const id = real.stages[real.stages.length - 1];
  assert.ok((await needs(id, quick({ config: (s) => (s === id ? undefined : real.config(s)) }))).includes('config'));
  assert.ok((await needs(id, quick({ routed: (s) => s !== id && real.routed(s) }))).includes('routed'));
  const { [id]: _gone, ...attempts } = real.attempts;
  assert.ok((await needs(id, quick({ attempts }))).includes('attempts'));
});

test('planted: an unjudged row, a judged scope with no rows, and a scope missing one of Easy\'s moves each fail "flown"', async () => {
  const id = Object.keys(real.judged).find((s) => real.stages.includes(s))!;
  const scope = real.judged[id];
  assert.ok(!(await needs(id, quick())).includes('flown'), 'the shipped judged stage is flown');
  const { [id]: _j, ...unjudged } = real.judged;
  assert.ok((await needs(id, quick({ judged: unjudged }))).includes('flown'));
  assert.ok((await needs(id, quick({ flown: real.flown.filter((r) => r.scope !== scope) }))).includes('flown'));
  const move = real.flown.find((r) => r.scope === 'easy-any')!.move;
  const m = (await stageMisses(id, quick({ flown: real.flown.filter((r) => !(r.scope === scope && r.move === move)) }))).find((x) => x.need === 'flown');
  assert.ok(m && m.line.includes(move), m?.line);
});

test('planted: a sheet the rolls draw that the preload list lacks fails "sheets"', async () => {
  const id = real.stages[0];
  const m = (await stageMisses(id, quick({ sheetMisses: async (s) => (s === id ? ['foe:planted (seed 1 normal)'] : []) }))).find((x) => x.need === 'sheets');
  assert.ok(m && m.line.includes('foe:planted'));
});

test('planted on the real builds: a stage whose rolls lay a creature, with the creature sheets taken out of its preload list, is caught', async () => {
  // (the shipped preload lists cover every stage-table stage's rolls; then each list with its creature sheets removed: the stages whose
  // rolls lay a creature (1-3's snakes) must be caught by name, on the real builds)
  const caught: string[] = [];
  for (const id of real.stages) {
    assert.deepEqual(await realSheetMisses(id), [], `${id}: the shipped preload list covers its rolls`);
    const out = await realSheetMisses(id, (cfg) => stageSheets(cfg, { hand: true, paint: true, ctest: false }).filter((k) => !k.startsWith('foe:')));
    if (out.length) { assert.ok(out.every((k) => k.startsWith('foe:')), out.join(', ')); caught.push(id); }
  }
  assert.ok(caught.length >= 1, 'a stage-table stage lays a creature and is caught');
});

test('R-165.365 planted: the sheet check reads the FINISHED roll; on the unfinished roll a follow stage (2-3) counts its herons as an eagle', async () => {
  // (2-3's finish sets proto.follow, so sheetWarm draws herons in the watcher's place; the roll before its finish has no follow and asks
  // for foe:eagle, which 2-3 never draws: the old read failed the gate on a sheet Play never loads)
  const id = '2-3';
  assert.ok(real.stages.includes(id), `${id} is a stage-table row`);
  const raw = await realSheetMisses(id, undefined, (_id, st) => st);
  assert.ok(raw.some((k) => k.startsWith('foe:eagle')), `the unfinished read asks for an eagle: ${raw.join(', ')}`);
  const played = await realSheetMisses(id);
  assert.ok(!played.some((k) => k.startsWith('foe:eagle')), `the finished read draws no eagle: ${played.join(', ')}`);
});

test('planted: gates.yml without a seed-list check for a list fails "ci-seedlist"; a named line or the --lists loop passes', async () => {
  const bare = 'jobs:\n  g:\n    steps:\n      - run: npx tsx tools/engine/seedlist.ts 1-1 --check\n';
  assert.ok(ciChecks(bare, '1-1') && !ciChecks(bare, '1-3'));
  const loop = `      - run: for s in $(npx tsx ${CI_LOOP}); do npx tsx tools/engine/seedlist.ts "$s" --check || exit 1; done\n`;
  assert.ok(ciChecks(loop, '1-3') && ciChecks(loop, '7-7'));
  assert.ok(!ciChecks('      # - run: npx tsx tools/engine/seedlist.ts 1-3 --check\n', '1-3'), 'a commented-out line checks nothing');
  const I = quick({ gatesYml: bare, lists: ['1-1', '1-3'] });
  const miss = (await allMisses(I)).filter((x) => x.need === 'ci-seedlist').map((x) => x.stage);
  assert.deepEqual(miss, ['1-3']);
});

test('R-165.278: the seed-list shards hold every list exactly once, at most SHARD_LISTS each, for 1..40 lists; the gates.yml matrix line still counts as the loop', () => {
  for (let L = 1; L <= 40; L++) {
    const lists = Array.from({ length: L }, (_, i) => ({ id: `${1 + Math.floor(i / 9)}-${1 + (i % 9)}`, n: i === 0 ? 161 : 100 + ((i * 37) % 60) }));
    const n = shardCount(L);
    const sh = shardLists(lists, n);
    assert.equal(sh.length, n);
    const all = sh.flat().sort();
    assert.deepEqual(all, lists.map((l) => l.id).sort(), `${L} lists: every list in exactly one shard`);
    assert.ok(sh.every((s) => s.length >= 1 && s.length <= SHARD_LISTS), `${L} lists: ${sh.map((s) => s.length)}`);
    assert.deepEqual(shardLists([...lists].reverse(), n), sh, 'the same split whatever order the index lists them in');
  }
  // planted: a shard plan that drops a list is caught by the union check above
  const ids = real.lists.map((id) => ({ id, n: 100 }));
  assert.equal(shardLists(ids, shardCount(ids.length)).flat().length, ids.length);
  const yml = fs.readFileSync('.github/workflows/gates.yml', 'utf8');
  assert.ok(yml.includes('registrycheck.ts --shards'), 'gates.yml plans its seed-list matrix from --shards');
  assert.ok(ciChecks(yml, ids[0].id), 'the matrix line is still the --lists loop registrycheck accepts');
  assert.ok(!/^\s*- run: for s in \$\(npx tsx tools\/engine\/registrycheck\.ts --lists\);/m.test(yml), 'the one-job loop is gone (new replaces old)');
});

test("R-165.352: the shards weigh each list by its measured CI minutes, and a list of LONE_LIST_MINUTES or more checks in a shard alone (3-1: run 47558867538's shard 5 was cut at the 45-min cap 35.3 min into 3-1's check) (planted)", () => {
  // the placing rule on the real index's lists, each WHOLE (CI's plan now splits a slow list in parts first, shardPlan: the ENG-SPLIT31
  // tests below): every list in exactly one shard, at most SHARD_LISTS a shard, each slow list ALONE, and the count says so
  const lists = real.lists.map((id) => ({ id, n: 100 }));
  const n = shardCount(lists);
  const sh = shardLists(lists, n);
  assert.equal(sh.length, n);
  assert.deepEqual(sh.flat().sort(), [...real.lists].sort(), 'every list in exactly one shard');
  assert.ok(sh.every((s) => s.length >= 1 && s.length <= SHARD_LISTS), `${sh.map((s) => s.length)}`);
  const slow = real.lists.filter((id) => listMinutes(id) >= LONE_LIST_MINUTES);
  assert.ok(slow.includes('3-1'), "3-1's measured minutes are over the line");
  for (const id of slow) assert.deepEqual(sh.find((s) => s.includes(id)), [id], `${id} checks in a shard alone`);
  assert.equal(n, slow.length + Math.ceil((real.lists.length - slow.length) / SHARD_LISTS));
  assert.deepEqual(shardLists([...lists].reverse(), n), sh, 'the same split whatever order the index lists them in');
  // planted: a slow list among plain ones takes a shard alone, and the plain ones share the others by time
  const mins = (id: string) => (id === '9-9' ? 50 : id === '9-1' ? 9 : 1);
  const withSlow = [...Array.from({ length: 8 }, (_, i) => ({ id: `9-${i + 1}`, n: 100 })), { id: '9-9', n: 100 }];
  const p = shardLists(withSlow, shardCount(withSlow, mins), mins);
  assert.equal(p.length, 3, '1 shard for the slow list + 8 plain lists in 2');
  assert.deepEqual(p.find((s) => s.includes('9-9')), ['9-9'], 'the planted slow list is alone');
  assert.deepEqual(p.find((s) => s.includes('9-2')), ['9-2', '9-3', '9-4', '9-5'], "by time: the 9-minute list's shard takes no 1-minute list while the other has room");
  // planted: with no room for the rest (2 shards: 8 plain lists over 1 shard's cap of 5), it is placed like any other, and nothing is dropped
  const tight = shardLists(withSlow, 2, mins);
  assert.deepEqual(tight.flat().sort(), withSlow.map((l) => l.id).sort());
  assert.ok((tight.find((s) => s.includes('9-9'))?.length ?? 0) > 1, 'no room: the slow list shares a shard');
  // a list with no measured time weighs the measured mean, and a count alone keeps the plain rule
  assert.equal(listMinutes('9-9'), DEFAULT_LIST_MINUTES);
  assert.equal(shardCount(9), 3);
});

// ---- ENG-SPLIT31 (12-06): a slow list's check runs in PARTS on several shards, every seed exactly once ----
const indexLists = Object.entries(PROVEN_INDEX).map(([id, v]) => ({ id, n: v.n }));
/** the seeds a plan checks of one list, a seed once for each line that checks it: each line's part of the list's REAL seeds (the part
 *  seedlist.ts --check --part gives it: listParts.ts partIndexes, the function the check itself reads) */
const seedsChecked = (plan: readonly string[], id: string, seeds: readonly number[]): number[] =>
  plan.map((l) => parseUnit(l)!).filter((u) => u.id === id).flatMap((u) => partIndexes(seeds.length, u.part).map((j) => seeds[j]));
const sorted = (a: readonly number[]) => [...a].sort((x, y) => x - y);

test("ENG-SPLIT31: CI's seed-list plan checks every seed of every listed stage exactly once across all shards, and each list's whole-list checks once; a part dropped or run twice is red (planted)", async () => {
  const plan = shardPlan(indexLists);
  const lines = plan.flat();
  assert.deepEqual(planBreaches(lines, indexLists), [], 'the plan checks every seed of every list once');
  let seedsTotal = 0;
  for (const { id, n } of indexLists) {
    assert.ok(await loadSeedList(id), `${id}'s list loads`);
    const seeds = provenSeeds(id);
    assert.equal(seeds.length, n, `${id}: the index's count is its list's`);
    // union = the list, no overlap: the seeds the lines check, each as often as it is checked, are the list's seeds, each once
    assert.deepEqual(sorted(seedsChecked(lines, id, seeds)), sorted(seeds), `${id}: every seed checked exactly once`);
    const mine = lines.map((l) => parseUnit(l)!).filter((u) => u.id === id);
    assert.equal(mine.filter((u) => checksWhole(u.part)).length, 1, `${id}: its whole-list checks run in exactly one line`);
    seedsTotal += seeds.length;
  }
  assert.equal(lines.reduce((t, l) => { const u = parseUnit(l)!; return t + partIndexes(PROVEN_INDEX[u.id].n, u.part).length; }, 0), seedsTotal, 'the lines\' seed counts sum to every list\'s length');
  // a list over the line is in parts, each part's share at or under it; no shard holds more than the line
  const slow = indexLists.filter((l) => listMinutes(l.id) > SHARD_MINUTES);
  assert.ok(slow.length >= 1, 'a list today is slower than a shard may be');
  for (const l of slow) {
    const k = listPartCount(l.id, l.n);
    assert.ok(k >= 2 && listMinutes(l.id) / k <= SHARD_MINUTES && listMinutes(l.id) / (k - 1) > SHARD_MINUTES, `${l.id}: ${k} parts, the fewest that fit`);
    assert.deepEqual(lines.filter((x) => parseUnit(x)!.id === l.id).sort(), Array.from({ length: k }, (_, j) => `${l.id} ${j + 1}/${k}`), `${l.id}: one line a part`);
    assert.equal(new Set(plan.map((sh, i) => (sh.some((x) => parseUnit(x)!.id === l.id) ? i : -1)).filter((i) => i >= 0)).size, k, `${l.id}: each part on a shard of its own`);
  }
  for (const sh of plan) assert.ok(sh.length >= 1 && sh.length <= SHARD_LISTS && shardMinutes(sh, indexLists) <= SHARD_MINUTES, `shard ${sh.join(', ')}: ${shardMinutes(sh, indexLists).toFixed(1)} min`);
  assert.deepEqual(shardPlan([...indexLists].reverse()), plan, 'the same plan whatever order the index lists them in');

  // PLANTED: one part of a slow list dropped from the plan: red, once, by name, on the plan check and on the real seeds
  const part = lines.find((l) => parseUnit(l)!.part && parseUnit(l)!.part!.i > 1)!;
  const id = parseUnit(part)!.id, n = PROVEN_INDEX[id].n, lost = partIndexes(n, parseUnit(part)!.part).length;
  const dropped = lines.filter((l) => l !== part);
  const red = planBreaches(dropped, indexLists);
  assert.equal(red.length, 1, red.join('\n'));
  assert.match(red[0], new RegExp(`^${id}: ${lost} of its ${n} seeds are checked by no line`));
  const seeds = provenSeeds(id);
  assert.equal(seedsChecked(dropped, id, seeds).length, n - lost, 'the dropped part\'s seeds are not checked');
  assert.throws(() => assert.deepEqual(sorted(seedsChecked(dropped, id, seeds)), sorted(seeds)), 'the union check above is red on the planted plan');
  // PLANTED: a part run twice (an overlap); part 1 dropped (no line runs the whole-list checks); a whole list beside its parts; a list
  // with no line; a line that is no line
  assert.match(planBreaches([...lines, part], indexLists).join('\n'), new RegExp(`${id}: ${lost} of its ${n} seeds are checked by more than one line`));
  const first = lines.find((l) => parseUnit(l)!.id === id && parseUnit(l)!.part!.i === 1)!;
  assert.match(planBreaches(lines.filter((l) => l !== first), indexLists).join('\n'), new RegExp(`${id}: its whole-list checks run in 0 lines, not 1`));
  assert.match(planBreaches([...lines, id], indexLists).join('\n'), new RegExp(`${id}: ${n} of its ${n} seeds are checked by more than one line`));
  const plain = lines.find((l) => !parseUnit(l)!.part)!;
  assert.deepEqual(planBreaches(lines.filter((l) => l !== plain), indexLists), [`${plain}: no line checks it`]);
  assert.match(planBreaches([...lines, `${id} 0/3`], indexLists).join('\n'), /is not a plan line/);
  assert.match(planBreaches([...lines.filter((l) => l !== plain), `${plain} ${PROVEN_INDEX[plain].n + 1}/${PROVEN_INDEX[plain].n + 1}`], indexLists).join('\n'), /the part holds no seed/);
});

test('ENG-SPLIT31: for 1..40 lists of any minutes the plan checks every seed once, splits each list over SHARD_MINUTES in the fewest parts that fit, and no shard of several lines is over it (planted minutes)', () => {
  for (let L = 1; L <= 40; L++) {
    const lists = Array.from({ length: L }, (_, i) => ({ id: `${1 + Math.floor(i / 9)}-${1 + (i % 9)}`, n: 100 + ((i * 37) % 60) }));
    // (a spread of minutes: most lists short, some near the line, one in six far over it)
    const mins = (id: string) => { const i = lists.findIndex((l) => l.id === id); return i % 6 === 5 ? 30 + ((i * 53) % 90) : i % 4 === 3 ? 12 + (i % 9) : 0.3 + ((i * 7) % 50) / 10; };
    const plan = shardPlan(lists, mins);
    assert.deepEqual(planBreaches(plan.flat(), lists), [], `${L} lists`);
    for (const l of lists) assert.equal(plan.flat().filter((x) => parseUnit(x)!.id === l.id).length, Math.max(1, Math.ceil(mins(l.id) / SHARD_MINUTES)), `${l.id}: its parts`);
    for (const sh of plan) {
      assert.ok(sh.length >= 1, `${L} lists: no empty shard`);
      assert.ok(shardMinutes(sh, lists, mins) <= SHARD_MINUTES + 1e-9, `${L} lists: shard ${sh.join(', ')} holds ${shardMinutes(sh, lists, mins).toFixed(1)} min`);
    }
    assert.deepEqual(shardPlan([...lists].reverse(), mins), plan, 'the same plan whatever order the lists come in');
  }
  // a part is never empty: a list of 2 seeds measured at 10 times the line is 2 parts, not 10
  assert.equal(listPartCount('9-9', 2, () => SHARD_MINUTES * 10), 2);
  assert.deepEqual(planUnits([{ id: '9-9', n: 5 }], () => SHARD_MINUTES * 2.5).map((u) => [u.id, u.n]), [['9-9 1/3', 2], ['9-9 2/3', 2], ['9-9 3/3', 1]]);
  // with no list over the line and none near it, the plan is the plain rule's: SHARD_LISTS a shard
  const plain = Array.from({ length: 9 }, (_, i) => ({ id: `8-${i + 1}`, n: 100 }));
  assert.deepEqual(shardPlan(plain, () => 1), shardLists(plain, shardCount(9), () => 1));
});

test("ENG-SPLIT31: gates.yml's own seed-list line runs every line of every shard's plan exactly once, each part with its --part, even when a check reads its input (the line itself, run in bash on the real plan; planted: the lines read from stdin lose all but the first)", () => {
  const yml = fs.readFileSync('.github/workflows/gates.yml', 'utf8');
  const step = yml.split('\n').find((l) => /^\s*- run:/.test(l) && l.includes(`${CI_LOOP} --shard`));
  assert.ok(step, 'gates.yml has the seed-list line');
  assert.ok(/registrycheck\.ts --shards --print\) \|\| exit 1/.test(yml), 'a plan that exits 1 stops the seedplan job (no empty matrix)');
  const plan = shardPlan(indexLists);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'seedloop-'));
  try {
    // (npx is stubbed: `registrycheck.ts --lists --shard i/n` prints that shard's real lines; `seedlist.ts` records its arguments and
    // READS ITS INPUT TO THE END, as a tool may: a loop that fed the lines on stdin would lose every line after the first)
    plan.forEach((sh, i) => fs.writeFileSync(path.join(dir, `shard-${i + 1}`), `${sh.join('\n')}\n`));
    const stub = `npx() { if [ "$2" = tools/engine/registrycheck.ts ]; then cat "${dir}/shard-\${5%%/*}"; else shift 2; echo "$*" >> "${dir}/ran"; cat > /dev/null; fi; }\n`;
    const runShard = (line: string, i: number) => {
      const script = line.replace(/^\s*- run:\s*/, '').replace('${{ matrix.shard }}', String(i)).replace('${{ strategy.job-total }}', String(plan.length));
      assert.ok(!script.includes('${{'), script);
      return spawnSync('bash', ['-e', '-c', stub + script], { encoding: 'utf8', input: '' });
    };
    const ran = (line: string) => {
      fs.rmSync(path.join(dir, 'ran'), { force: true });
      plan.forEach((_, i) => { const r = runShard(line, i + 1); assert.equal(r.status, 0, r.stderr); });
      return fs.readFileSync(path.join(dir, 'ran'), 'utf8').trim().split('\n').sort();
    };
    const want = plan.flat().map((l) => { const u = parseUnit(l)!; return `${u.id} --check${u.part ? ` --part ${u.part.i}/${u.part.k}` : ''}`; }).sort();
    assert.ok(want.some((w) => w.includes('--part')), 'today\'s plan has a list in parts');
    assert.deepEqual(ran(step!), want, 'every plan line run exactly once, each part with its --part');
    // PLANTED: the same loop reading its lines from stdin: the first check swallows the rest, and lines go unchecked
    const leaky = step!.replace('<&3', '').replace('3<<<', '<<<');
    assert.notEqual(leaky, step);
    assert.ok(ran(leaky).length < want.length, 'the planted loop loses lines');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
