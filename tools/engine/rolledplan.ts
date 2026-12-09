/**
 * The rolled job's plan (ENG-SPLITROLLED, 12-06): gates.yml's `rolled` job ran the engine tools' tests and five tool steps on ONE runner,
 * 30.5 min on candidate run 47710567752 and 45.6 min on run 47715722105 of a 60-min cap. Its work is now units (rolled.units.json: a test
 * file or a command, each with its measured minutes), split over a matrix by those minutes, every unit exactly once. A test file that
 * walks every listed stage (its unit says `parts`) runs in k parts, each a line of its own (`file p/k`: the file reads TEST_PART=p/k and
 * checks that part of its stages, listParts.ts partIndexes), as a slow seed list does (registrycheck.ts shardPlan).
 *   npx tsx tools/engine/rolledplan.ts --shards [--print]   the matrix, a JSON array [1..n]; with --print each shard's lines and minutes on stderr
 *   npx tsx tools/engine/rolledplan.ts --shard i/n          shard i's lines, one a line
 *   npx tsx tools/engine/rolledplan.ts --run i/n            run shard i: its test files in one `tsx --test` (a part on its own, with its
 *                                                           TEST_PART), then its commands; every unit runs even after a failure, and
 *                                                           the exit is 1 if any failed
 * Every one of the three exits 1, by name, on a plan that does not run every unit exactly once (planBreaches), on an n that is not
 * today's shard count, and on an empty shard: a stale plan never runs nothing. No game file is read here: the plan is seconds.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseUnit, planBreaches, unitLine } from './listParts.ts';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
/** a unit of the rolled job: a test file (`test`; `parts` when it can run in parts) or a command (`id`, `run`), with its measured minutes */
export interface RolledUnit { test?: string; id?: string; run?: string; minutes: number; parts?: boolean }
export const UNITS_FILE = 'tools/engine/rolled.units.json';
export const readUnits = (): RolledUnit[] => (JSON.parse(fs.readFileSync(path.join(root, UNITS_FILE), 'utf8')) as { units: RolledUnit[] }).units;
/** a unit's name in the plan: its test file, or its command's id (no spaces: a plan line is `name` or `name p/k`) */
export const unitName = (u: RolledUnit): string => u.test ?? u.id ?? '';
/** the test files the units run (ciTests.test.ts: a test file no workflow or unit runs fails there) */
export const rolledTests = (units: readonly RolledUnit[] = readUnits()): string[] => units.flatMap((u) => (u.test ? [u.test] : []));

/**
 * A rolled shard's measured minutes are at most this: a unit that can run in parts and takes longer is planned in parts, and no shard of
 * several lines adds up to more. Why 12: the minutes in the units file are the slower of two runs, and a runner has run the same code
 * 38% slower again (3-1's list, run 47565268323 against 47573671196), so 12 is at most about 16.6, 18 with the job's install: 60% of
 * the job's 30-min cap, with room for the one test file that cannot run in parts and is over the line alone (registrycheck.test.ts,
 * 13.1). A shard's test files run side by side, so its real time is usually well under its sum.
 */
export const ROLLED_SHARD_MINUTES = 12;
/** how many parts a unit runs in: 1, or for a `parts` unit the fewest whose share of its minutes is ROLLED_SHARD_MINUTES or less */
export const unitParts = (u: RolledUnit): number => (u.parts ? Math.max(1, Math.ceil(u.minutes / ROLLED_SHARD_MINUTES)) : 1);
/** the plan's lines, each with its minutes: `name`, or `name p/k` for each part of a unit planned in parts */
export function planLines(units: readonly RolledUnit[]): Array<{ line: string; minutes: number }> {
  return units.flatMap((u) => {
    const k = unitParts(u);
    return k === 1 ? [{ line: unitName(u), minutes: u.minutes }] : Array.from({ length: k }, (_, j) => ({ line: unitLine(unitName(u), { i: j + 1, k }), minutes: u.minutes / k }));
  });
}
/** every way the units file itself is wrong, by name: a unit with no name or two, a name twice, a name with a space, no minutes, `parts` on a command */
export function unitBreaches(units: readonly RolledUnit[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const u of units) {
    const name = unitName(u);
    if (!name || (u.test && (u.id || u.run)) || (!u.test && !(u.id && u.run))) { out.push(`${JSON.stringify(u)}: a unit is a test file ("test") or a command ("id" and "run")`); continue; }
    if (/\s/.test(name)) out.push(`"${name}": a unit's name has no spaces`);
    if (seen.has(name)) out.push(`"${name}" is a unit twice`);
    seen.add(name);
    if (!(u.minutes > 0)) out.push(`"${name}" has no measured minutes`);
    if (u.parts && !u.test) out.push(`"${name}": only a test file runs in parts`);
    if (u.test && !fs.existsSync(path.join(root, u.test))) out.push(`"${name}": no such test file`);
  }
  return out;
}
/**
 * The plan: each shard's lines. The lines, heaviest first, each onto the lightest shard so far (ties by name: the same plan everywhere),
 * over the fewest shards whose total fits ROLLED_SHARD_MINUTES each; then one more shard while a shard of several lines is over it.
 * A line alone may be over it (a test file that cannot run in parts): nothing can make that shard lighter.
 */
export function rolledPlan(units: readonly RolledUnit[]): string[][] {
  const lines = planLines(units).sort((a, b) => b.minutes - a.minutes || a.line.localeCompare(b.line));
  const of = new Map(lines.map((l) => [l.line, l.minutes]));
  const place = (n: number): string[][] => {
    const out: string[][] = Array.from({ length: n }, () => []);
    const load = new Array<number>(n).fill(0);
    for (const l of lines) { let best = 0; for (let i = 1; i < n; i++) if (load[i] < load[best]) best = i; out[best].push(l.line); load[best] += l.minutes; }
    return out.map((s) => s.sort());
  };
  const over = (plan: string[][]) => plan.some((s) => s.length > 1 && s.reduce((t, l) => t + (of.get(l) ?? 0), 0) > ROLLED_SHARD_MINUTES);
  let n = Math.max(1, Math.ceil(lines.reduce((t, l) => t + l.minutes, 0) / ROLLED_SHARD_MINUTES));
  let plan = place(n);
  while (over(plan) && n < lines.length) plan = place(++n);
  return plan;
}
/** a shard's measured minutes, as the plan weighs its lines */
export function rolledMinutes(shard: readonly string[], units: readonly RolledUnit[]): number {
  const of = new Map(planLines(units).map((l) => [l.line, l.minutes]));
  return shard.reduce((t, l) => t + (of.get(l) ?? 0), 0);
}
/** every way a plan fails to run each unit once, by name (listParts.ts planBreaches: a unit's k parts are its k "seeds", each run once) */
export const rolledBreaches = (plan: readonly string[][], units: readonly RolledUnit[]): string[] =>
  [...unitBreaches(units), ...planBreaches(plan.flat(), units.map((u) => ({ id: unitName(u), n: unitParts(u) }))), ...plan.flatMap((s, i) => (s.length ? [] : [`shard ${i + 1} is empty`]))];

/** what `--run` executes for a shard's lines, in order: the whole test files in ONE `tsx --test` (side by side, as the one job ran them),
 *  each part of a test file on its own with its TEST_PART, then each command */
export function shardCommands(shard: readonly string[], units: readonly RolledUnit[]): Array<{ name: string; cmd: string; env?: Record<string, string> }> {
  const by = new Map(units.map((u) => [unitName(u), u]));
  const us = shard.map((l) => ({ ...parseUnit(l)!, line: l })).map((x) => ({ ...x, unit: by.get(x.id)! }));
  const whole = us.filter((x) => x.unit.test && !x.part).map((x) => x.unit.test!);
  return [
    ...(whole.length ? [{ name: `${whole.length} test file(s)`, cmd: `npx tsx --test ${whole.join(' ')}` }] : []),
    ...us.filter((x) => x.unit.test && x.part).map((x) => ({ name: x.line, cmd: `npx tsx --test ${x.unit.test}`, env: { TEST_PART: `${x.part!.i}/${x.part!.k}` } })),
    ...us.filter((x) => x.unit.run).map((x) => ({ name: x.line, cmd: x.unit.run! })),
  ];
}

/** run a shard's commands in order, EVERY one even after a failure (as the one job's steps did: `if: !cancelled()`), each with its
 *  `== name` line before and its PASS / FAIL line and minutes after; returns the names that failed (`exec`: a command's exit status) */
export function runCommands(cmds: ReadonlyArray<{ name: string; cmd: string; env?: Record<string, string> }>, exec: (c: { name: string; cmd: string; env?: Record<string, string> }) => number | null, log: (line: string) => void = console.log): string[] {
  const failed: string[] = [];
  for (const c of cmds) {
    const t0 = Date.now();
    log(`== ${c.name}${c.env ? ` (${Object.entries(c.env).map(([k, v]) => `${k}=${v}`).join(' ')})` : ''}: ${c.cmd}`);
    const status = exec(c);
    log(`== ${c.name}: ${status === 0 ? 'PASS' : `FAIL (exit ${status})`}, ${((Date.now() - t0) / 60000).toFixed(1)} min`);
    if (status !== 0) failed.push(c.name);
  }
  return failed;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const argv = process.argv.slice(2);
  const units = readUnits();
  const plan = rolledPlan(units);
  const bad = rolledBreaches(plan, units);
  if (bad.length) { console.error(`rolledplan: the plan does not run every unit once\n  ${bad.join('\n  ')}`); process.exit(1); }
  if (argv.includes('--shards')) {
    console.log(JSON.stringify(plan.map((_, i) => i + 1)));
    if (argv.includes('--print')) plan.forEach((s, i) => console.error(`shard ${i + 1}/${plan.length}: ${s.join(', ')} (${rolledMinutes(s, units).toFixed(1)} min measured)`));
    process.exit(0);
  }
  const flag = argv.includes('--run') ? '--run' : argv.includes('--shard') ? '--shard' : '';
  if (!flag) { console.error('rolledplan: --shards [--print], --shard i/n or --run i/n'); process.exit(2); }
  const [i, n] = (argv[argv.indexOf(flag) + 1] ?? '').split('/').map(Number);
  if (n !== plan.length || !(i >= 1 && i <= n)) { console.error(`rolledplan ${flag} ${i}/${n}: today's units make ${plan.length} shards`); process.exit(1); }
  const mine = plan[i - 1];
  if (flag === '--shard') { for (const l of mine) console.log(l); process.exit(0); }
  const failed = runCommands(shardCommands(mine, units), (c) => spawnSync('bash', ['-c', c.cmd], { stdio: 'inherit', cwd: root, env: { ...process.env, ...c.env } }).status);
  console.log(failed.length ? `rolledplan shard ${i}/${n}: FAIL\n  ${failed.join('\n  ')}` : `rolledplan shard ${i}/${n}: PASS (${mine.length} lines: ${mine.join(', ')})`);
  process.exit(failed.length ? 1 : 0);
}
