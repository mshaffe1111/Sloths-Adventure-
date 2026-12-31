/**
 * CI'S TEST PARTS, DEALT BY MEASURED TIME (REL-52, 12-30; the lead's yes). deploy.yml and candidate.yml run the game's test files in twelve parts side by side. Node's own `--test-shard` deals them like cards, by name: 13 new
 * files on 12-30 moved every file behind them to another part, and part 7 got the two heaviest at once: 104 minutes of work where part 3 had 25, and the whole run waited for it (run 52848805617: 8 to 43 minutes a part).
 * Here the heaviest file goes to the lightest part, then the next. The same files and the same times give the same parts on every machine.
 *   npx tsx tools/engine/testshards.ts --run i/n <files>     runs part i, the heaviest first: a line a file with its seconds; a red one whole; exit 1 on a red one, or on one that ran no test
 *   npx tsx tools/engine/testshards.ts --list i/n <files>    names part i, a file a line
 *   npx tsx tools/engine/testshards.ts --plan n <files>      what each part weighs
 * The files are what the shell makes of the workflow's globs. EVERY FILE RUNS IN EXACTLY ONE PART: that hangs on the names alone, never on the times (test.seconds.json). A file with no time there weighs
 * UNTIMED and goes to a part like any other; a time that is wrong, or names a file that is gone, makes a part longer, and nothing else. New times: the `seconds` lines of a run's log.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parsePart } from './listParts.ts';

const HERE = path.dirname(fileURLToPath(import.meta.url));
/** measured seconds of the files that take 15 or more */
export const TIMES_FILE = path.join(HERE, 'test.seconds.json');
export const readTimes = (): Record<string, number> => (JSON.parse(fs.readFileSync(TIMES_FILE, 'utf8')) as { seconds: Record<string, number> }).seconds;
/** what a file without a time weighs (s): the middle of those under 15 is about 5 */
export const UNTIMED = 6;

const weight = (f: string, times: Readonly<Record<string, number>>): number => (times[f] > 0 ? times[f] : UNTIMED);
const heaviestFirst = (files: readonly string[], times: Readonly<Record<string, number>>): string[] => [...files].sort((a, b) => weight(b, times) - weight(a, times) || (a < b ? -1 : a > b ? 1 : 0));
/** the parts: the heaviest file first, each to the part that is lightest so far (of equals the first); in a part the heaviest first, as they are run */
export function deal(files: readonly string[], n: number, times: Readonly<Record<string, number>> = readTimes()): string[][] {
  const parts: string[][] = Array.from({ length: n }, () => []), load = new Array<number>(n).fill(0);
  for (const f of heaviestFirst([...new Set(files)], times)) { let k = 0; for (let i = 1; i < n; i++) if (load[i] < load[k]) k = i; parts[k].push(f); load[k] += weight(f, times); }
  return parts;
}
export const partSeconds = (part: readonly string[], times: Readonly<Record<string, number>> = readTimes()): number => part.reduce((t, f) => t + weight(f, times), 0);

/** every way parts do not run each file once, by name */
export function dealBreaches(parts: ReadonlyArray<readonly string[]>, files: readonly string[]): string[] {
  const in_ = new Map<string, number>(), asked = new Set(files);
  for (const p of parts) for (const f of p) in_.set(f, (in_.get(f) ?? 0) + 1);
  return [...[...asked].filter((f) => !in_.has(f)).map((f) => `${f}: in no part`), ...[...in_].flatMap(([f, k]) => [...(k > 1 ? [`${f}: in ${k} parts`] : []), ...(asked.has(f) ? [] : [`${f}: nobody asked for it`])]), ...parts.flatMap((p, i) => (p.length ? [] : [`part ${i + 1} is empty`]))];
}

export interface Ran { file: string; ok: boolean; why: string; seconds: number; out: string }
/** one file, as `npx tsx --test <file>` runs it. Red too when it ran no test: a file that says nothing guards nothing */
export function runFile(file: string, cwd = process.cwd()): Promise<Ran> {
  const t0 = Date.now(), cli = createRequire(import.meta.url).resolve('tsx/cli');
  return new Promise((done) => {
    let out = ''; const p = spawn(process.execPath, [cli, '--test', file], { cwd, stdio: ['ignore', 'pipe', 'pipe'] });
    p.stdout.on('data', (d) => (out += d)); p.stderr.on('data', (d) => (out += d));
    p.on('error', (e) => done({ file, ok: false, why: String(e), seconds: 0, out }));
    p.on('close', (code, sig) => { const n = Number(/^(?:# |ℹ )tests (\d+)/m.exec(out)?.[1] ?? 0); done({ file, ok: code === 0 && n > 0, why: code !== 0 ? `exit ${code ?? sig}` : n > 0 ? `${n} tests` : 'it ran no test', seconds: Math.round((Date.now() - t0) / 1000), out }); });
  });
}
/** a part, `at` files side by side, the heaviest first, EVERY one even after a red one; what ran, in the order it ended */
export async function runPart(part: readonly string[], at: number, run: (f: string) => Promise<Ran> = runFile, log: (line: string) => void = console.log): Promise<Ran[]> {
  const left = [...part], all: Ran[] = [];
  const hand = async () => { for (let f = left.shift(); f !== undefined; f = left.shift()) { const r = await run(f); all.push(r); log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.seconds} seconds  ${f}  ${r.why}`); if (!r.ok) log(`== ${f}\n${r.out.trimEnd()}\n== end of ${f}`); } };
  await Promise.all(Array.from({ length: Math.max(1, at) }, hand)); return all;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === fs.realpathSync(process.argv[1])) {
  const [how, which, ...files] = process.argv.slice(2), stop = (m: string): never => { console.error(`testshards: ${m}`); process.exit(2); };
  if (!['--run', '--list', '--plan'].includes(how ?? '')) stop('--run i/n, --list i/n or --plan n, and then the test files');
  // (a glob that finds nothing comes as it is written: refused, never passed over)
  const gone = files.filter((f) => !fs.existsSync(f)); if (!files.length || gone.length) stop(files.length ? `no such file: ${gone.join(', ')}` : 'no test files');
  const part = how === '--plan' ? { i: 1, k: Number(which) } : parsePart(which); if (!part || !(part.k >= 1)) stop(`"${which}" is no part`);
  const parts = deal(files, part!.k), bad = dealBreaches(parts, files); if (bad.length) stop(`the parts do not run every file once\n  ${bad.join('\n  ')}`);
  const mine = parts[part!.i - 1], min = (p: readonly string[]) => (partSeconds(p) / 60).toFixed(0);
  if (how === '--plan') { parts.forEach((p, i) => console.log(`part ${i + 1}/${parts.length}: ${p.length} files, ${min(p)} minutes of work, the longest ${(weight(p[0], readTimes()) / 60).toFixed(0)}: ${p[0]}`)); process.exit(0); }
  if (how === '--list') { for (const f of mine) console.log(f); process.exit(0); }
  // (as many side by side as `node --test` takes by itself: one core is left for the rest)
  const at = Math.max(1, os.availableParallelism() - 1); console.log(`testshards ${which}: ${mine.length} of ${files.length} files, ${min(mine)} minutes of work by their measured times, ${at} side by side`);
  const all = await runPart(mine, at), red = all.filter((r) => !r.ok), miss = mine.filter((f) => !all.some((r) => r.file === f)), t = (w: string) => all.reduce((n, r) => n + Number(new RegExp(`^(?:# |ℹ )${w} (\\d+)`, 'm').exec(r.out)?.[1] ?? 0), 0);
  console.log(`testshards ${which}: ${red.length || miss.length ? 'FAIL' : 'PASS'}: ${all.length} of ${mine.length} files ran, ${t('tests')} tests, ${t('fail')} failed, ${t('skipped')} skipped${red.length ? `; red: ${red.map((r) => `${r.file} (${r.why})`).join(', ')}` : ''}${miss.length ? `; NOT RUN: ${miss.join(', ')}` : ''}`);
  process.exit(red.length || miss.length ? 1 : 0);
}
