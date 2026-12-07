// The rolled job's plan (tools/engine/rolledplan.ts, ENG-SPLITROLLED 12-06): gates.yml's rolled matrix runs every unit of
// rolled.units.json exactly once, whatever the shard count; a plan that drops or repeats one is refused by name (planted); a test file
// that runs in parts walks every listed stage in exactly one part.
//   npx tsx --test tools/engine/rolledplan.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { planLines, readUnits, ROLLED_SHARD_MINUTES, rolledBreaches, rolledMinutes, rolledPlan, rolledTests, runCommands, shardCommands, unitBreaches, unitName, unitParts, UNITS_FILE, type RolledUnit } from './rolledplan.ts';
import { parseUnit } from './listParts.ts';

const units = readUnits();
const plan = rolledPlan(units);
const cli = (...args: string[]) => spawnSync(process.execPath, ['--import', 'tsx', 'tools/engine/rolledplan.ts', ...args], { encoding: 'utf8' });

test('the real units: the plan runs every unit exactly once across all shards, each part of a test file in parts once, and no shard of several lines is over ROLLED_SHARD_MINUTES', () => {
  assert.deepEqual(unitBreaches(units), [], 'the units file is sound');
  assert.deepEqual(rolledBreaches(plan, units), [], 'the plan runs every unit once');
  assert.deepEqual(plan.flat().sort(), planLines(units).map((l) => l.line).sort(), 'the shards hold the plan\'s lines, each once');
  // what --run really executes, all shards together: every test file in exactly one `tsx --test` (a file in parts: once a part, each
  // with its own TEST_PART), every command exactly once
  const cmds = plan.flatMap((s) => shardCommands(s, units));
  const ran: string[] = [];
  for (const c of cmds) {
    const m = /^npx tsx --test (.+)$/.exec(c.cmd);
    if (m) ran.push(...m[1].split(' ').map((f) => (c.env ? `${f} ${c.env.TEST_PART}` : f)));
    else ran.push(units.find((u) => u.run === c.cmd)!.id!);
  }
  assert.deepEqual([...ran].sort(), planLines(units).map((l) => l.line).sort(), 'the commands run every line exactly once');
  for (const u of units.filter((x) => x.test)) {
    const k = unitParts(u);
    const mine = ran.filter((r) => r === u.test || r.startsWith(`${u.test} `));
    assert.deepEqual(mine.sort(), k === 1 ? [u.test] : Array.from({ length: k }, (_, j) => `${u.test} ${j + 1}/${k}`), `${u.test}: run once${k > 1 ? `, in ${k} parts` : ''}`);
  }
  assert.ok(units.some((u) => unitParts(u) > 1), 'a test file today runs in parts');
  for (const s of plan) assert.ok(s.length >= 1 && (s.length === 1 || rolledMinutes(s, units) <= ROLLED_SHARD_MINUTES + 1e-9), `shard ${s.join(', ')}: ${rolledMinutes(s, units).toFixed(1)} min`);
  assert.deepEqual(rolledPlan([...units].reverse()), plan, 'the same plan whatever order the units come in');
  console.log(`  ${units.length} units (${rolledTests(units).length} test files, ${units.filter((u) => u.run).length} commands) in ${planLines(units).length} lines over ${plan.length} shards: ${plan.map((s) => `${s.length} lines ${rolledMinutes(s, units).toFixed(1)} min`).join('; ')}`);
});

test('planted: a plan that drops a unit, drops a part, runs a line twice or holds an empty shard is refused by name; so is a units file with a name twice, a command in parts, or no minutes', () => {
  const whole = plan.flat().find((l) => !parseUnit(l)!.part)!;
  const drop = (line: string) => plan.map((s) => s.filter((l) => l !== line));
  assert.deepEqual(rolledBreaches(drop(whole), units).filter((b) => !/is empty/.test(b)), [`${whole}: no line checks it`]);
  const part = plan.flat().find((l) => parseUnit(l)!.part && parseUnit(l)!.part!.i > 1)!;
  const red = rolledBreaches(drop(part), units).filter((b) => !/is empty/.test(b));
  assert.equal(red.length, 1, red.join('\n'));
  assert.match(red[0], new RegExp(`^${parseUnit(part)!.id.replace(/[.]/g, '\\.')}: 1 of its \\d+ seeds are checked by no line`));
  assert.match(rolledBreaches([...plan, [whole]], units).join('\n'), /seeds are checked by more than one line/);
  assert.match(rolledBreaches([...plan, []], units).join('\n'), new RegExp(`shard ${plan.length + 1} is empty`));
  assert.match(rolledBreaches([...plan, ['tools/engine/nosuch.test.ts']], units).join('\n'), /no such list/);
  const cmd = units.find((u) => u.run)!;
  assert.match(unitBreaches([...units, { ...cmd }]).join('\n'), new RegExp(`"${cmd.id}" is a unit twice`));
  assert.match(unitBreaches([{ ...cmd, parts: true }]).join('\n'), /only a test file runs in parts/);
  assert.match(unitBreaches([{ ...cmd, minutes: 0 }]).join('\n'), /has no measured minutes/);
  assert.match(unitBreaches([{ test: 'tools/engine/nosuch.test.ts', minutes: 1 }]).join('\n'), /no such test file/);
  assert.match(unitBreaches([{ minutes: 1 } as RolledUnit]).join('\n'), /a unit is a test file/);
});

test('for 1..60 planted units of any minutes the plan runs every one once, a slow file that runs in parts in the fewest parts that fit, and no shard of several lines is over the line', () => {
  for (let n = 1; n <= 60; n++) {
    const us: RolledUnit[] = Array.from({ length: n }, (_, i) => (i % 5 === 4
      ? { id: `cmd${i}`, run: `true ${i}`, minutes: 0.2 + ((i * 7) % 60) / 10 }
      : { test: UNITS_FILE.replace('rolled.units.json', `planted${i}.test.ts`), minutes: i % 7 === 3 ? 20 + ((i * 13) % 50) : 0.1 + ((i * 11) % 80) / 10, ...(i % 7 === 3 && i % 2 ? { parts: true } : {}) }));
    const p = rolledPlan(us);
    assert.deepEqual(rolledBreaches(p, us).filter((b) => !/no such test file/.test(b)), [], `${n} units`);
    for (const u of us) assert.equal(p.flat().filter((l) => parseUnit(l)!.id === unitName(u)).length, u.parts ? Math.ceil(u.minutes / ROLLED_SHARD_MINUTES) : 1);
    for (const s of p) assert.ok(s.length === 1 || rolledMinutes(s, us) <= ROLLED_SHARD_MINUTES + 1e-9, `${n} units: shard ${s.join(', ')}`);
  }
});

test('--run runs EVERY command of its shard even after one fails, and names each that failed (planted failures)', () => {
  const cmds = [{ name: 'a', cmd: 'a' }, { name: 'b', cmd: 'b', env: { TEST_PART: '1/2' } }, { name: 'c', cmd: 'c' }];
  const ran: string[] = [], log: string[] = [];
  assert.deepEqual(runCommands(cmds, (c) => { ran.push(c.name); return c.name === 'c' ? 0 : c.name === 'a' ? 1 : null; }, (l) => log.push(l)), ['a', 'b']);
  assert.deepEqual(ran, ['a', 'b', 'c'], 'every command ran');
  assert.ok(log.some((l) => /^== a: FAIL \(exit 1\)/.test(l)) && log.some((l) => /^== b \(TEST_PART=1\/2\): b$/.test(l)) && log.some((l) => /^== c: PASS/.test(l)), log.join('\n'));
  assert.deepEqual(runCommands(cmds, () => 0, () => {}), []);
});

test('the tool: --shards is [1..n]; --shard i/n prints that shard\'s lines; a stale n, an i out of range and no flag exit non-zero by name; gates.yml plans and runs its rolled matrix through it and names no engine tools test itself', () => {
  const sh = cli('--shards', '--print');
  assert.equal(sh.status, 0, sh.stderr);
  assert.deepEqual(JSON.parse(sh.stdout), plan.map((_, i) => i + 1));
  const got = plan.map((_, i) => { const r = cli('--shard', `${i + 1}/${plan.length}`); assert.equal(r.status, 0, r.stderr); return r.stdout.trim().split('\n'); });
  assert.deepEqual(got, plan);
  for (const bad of [`1/${plan.length + 1}`, `0/${plan.length}`, `${plan.length + 1}/${plan.length}`, 'x']) {
    const r = cli('--run', bad);
    assert.equal(r.status, 1, `${bad}: ${r.stdout}${r.stderr}`);
    assert.match(r.stderr, new RegExp(`today's units make ${plan.length} shards`));
  }
  assert.equal(cli().status, 2);
  const yml = fs.readFileSync('.github/workflows/gates.yml', 'utf8');
  assert.match(yml, /^\s+run: S=\$\(npx tsx tools\/engine\/rolledplan\.ts --shards --print\) \|\| exit 1; echo "shards=\$S" >> "\$GITHUB_OUTPUT"$/m, 'the matrix is the plan\'s, and a plan that exits 1 stops the job');
  assert.match(yml, /^\s+- run: npx tsx tools\/engine\/rolledplan\.ts --run \$\{\{ matrix\.shard \}\}\/\$\{\{ strategy\.job-total \}\}$/m, 'each matrix job runs its shard');
  const runs = yml.split('\n').filter((l) => /^\s*-?\s*run:/.test(l));
  const runsIt = (u: RolledUnit) => runs.some((l) => (u.test ? l.split(/\s+/).includes(u.test) : l.replace(/^\s*-?\s*run:\s*/, '').trim() === u.run));
  for (const u of units) assert.ok(!runsIt(u), `${unitName(u)} is a unit and is not also run by a gates.yml line of its own (once, not twice)`);
});

test('a test file in parts makes every one of its rolls in exactly one part: libstage.test.ts under each TEST_PART the plan gives it (union = every roll, no overlap); a TEST_PART that is not p/k, or a part with no roll, fails', () => {
  // (a test run started from inside a test: without the runner's own marker, so the inner run reports in plain text)
  const { NODE_TEST_CONTEXT: _inner, ...env } = process.env;
  const rolls = (part?: string) => {
    const r = spawnSync(process.execPath, ['--import', 'tsx', '--test', '--test-name-pattern', 'the rolls this run makes', 'tools/engine/libstage.test.ts'], { encoding: 'utf8', env: { ...env, TEST_PART: part ?? '' } });
    const m = /libstage rolls (\d+) of (\d+) items(?: \(part [\d/]+\))?: ([^\n]+)/.exec(r.stdout);
    return { status: r.status, items: m ? m[3].trim().split(' ') : [], out: r.stdout + r.stderr };
  };
  const all = rolls();
  assert.equal(all.status, 0, all.out);
  assert.ok(all.items.length >= 2 && new Set(all.items).size === all.items.length, all.out);
  for (const u of units.filter((x) => x.parts)) {
    const k = unitParts(u);
    assert.ok(k >= 2, `${u.test} runs in parts today`);
    const got: string[] = [];
    const counts: number[] = [];
    for (let i = 1; i <= k; i++) { const w = rolls(`${i}/${k}`); assert.equal(w.status, 0, w.out); got.push(...w.items); counts.push(w.items.length); }
    console.log(`  ${u.test}: ${counts.join(' + ')} = ${got.length} of ${all.items.length} rolls, in ${k} parts`);
    assert.deepEqual([...got].sort(), [...all.items].sort(), `${u.test}: union = every roll, no overlap`);
  }
  assert.notEqual(rolls('0/2').status, 0, 'TEST_PART=0/2 fails');
  assert.notEqual(rolls(`${all.items.length + 1}/${all.items.length + 1}`).status, 0, 'a part with no roll fails');
});
