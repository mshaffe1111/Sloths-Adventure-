#!/usr/bin/env node
// The whole test suite in shares, and the shares added up again (tools/team/share.sh runs one; the lead, 12-23).
//   node tools/team/sharesplit.mjs split <times.tsv> <n> <out dir>     every test file of THIS tree, in n lists of about the same minutes, the longest first
//   node tools/team/sharesplit.mjs add <hash> <results.tsv> ...        the shares' results in one table: one hash, every file of this tree once, every red by name
// times.tsv: "<file>\t<minutes>" a line; a file with no time counts as UNTIMED minutes, and those are spread over the shares like any other.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const UNTIMED = 6;
/** the engine tools' own tests the suite runs too (CLAUDE.md "Checks"); tierBots is a gate of its own */
const TOOLS = ['library', 'seedlist', 'yield', 'paintFall'].map((t) => `tools/engine/${t}.test.ts`).concat('tools/inspect/travelBots.test.ts');
/** every file of the suite: the folders CLAUDE.md's check runs, read off git, so a file added since is in and none is typed by hand */
export function suite() {
  const all = execFileSync('git', ['ls-files', 'src', 'tools'], { encoding: 'utf8', maxBuffer: 1 << 28 }).split('\n').filter((f) => f.endsWith('.test.ts'));
  const inSrc = (f) => /^src\/(audio|game|game\/gen2|game\/gen2\/worlds|game\/art)\/[^/]+$/.test(f) || /^src\/components\//.test(f);
  return all.filter((f) => inSrc(f) || TOOLS.includes(f)).sort();
}
/** n lists: the longest file goes to the list with the least in it, over and over */
export function split(files, minutes, n) {
  const lists = Array.from({ length: n }, () => ({ files: [], min: 0 }));
  const min = (f) => minutes.get(f) ?? UNTIMED;
  for (const f of [...files].sort((a, b) => min(b) - min(a) || (a < b ? -1 : 1))) {
    const l = lists.reduce((a, b) => (b.min < a.min ? b : a));
    l.files.push(f); l.min += min(f);
  }
  return lists;
}
/** what is wrong with the shares taken together, and the rows */
export function add(hash, files, results) {
  const faults = [], rows = new Map();
  for (const { name, text } of results) {
    const lines = text.split('\n').filter(Boolean), head = /^# (\S+)\t/.exec(lines[0] ?? '')?.[1];
    if (head !== hash) faults.push(`${name} is for ${head ?? 'no hash'}, not ${hash}`);
    for (const l of lines.filter((q) => !q.startsWith('#'))) {
      const [f, result, pass, fail, min] = l.split('\t');
      if (rows.has(f)) faults.push(`${f} is in two shares`);
      rows.set(f, { result, pass: +pass, fail: +fail, min: +min, share: name });
    }
  }
  for (const f of files) if (!rows.has(f)) faults.push(`NOT RUN ${f}`);
  for (const f of rows.keys()) if (!files.includes(f)) faults.push(`${f} is no file of the suite here`);
  return { faults, rows };
}

const [cmd, ...a] = process.argv.slice(2);
if (process.argv[1]?.endsWith('sharesplit.mjs')) {
  if (cmd === 'split' && a.length === 3) {
    const minutes = new Map(readFileSync(a[0], 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => { const [f, m] = l.split('\t'); return [f, Number(m)]; }));
    const files = suite(), lists = split(files, minutes, Number(a[1]));
    mkdirSync(a[2], { recursive: true });
    lists.forEach((l, i) => { writeFileSync(join(a[2], `share-${i + 1}.txt`), l.files.join('\n') + '\n'); console.log(`share-${i + 1}: ${l.files.length} files, ${Math.round(l.min)} minutes, first ${l.files[0]}`); });
    const un = files.filter((f) => !minutes.has(f));
    console.log(`${files.length} files in all, ${un.length} untimed${un.length ? `: ${un.join(' ')}` : ''}`);
  } else if (cmd === 'add' && a.length >= 2) {
    const head = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    const files = suite(), { faults, rows } = add(a[0], files, a.slice(1).map((p) => ({ name: p, text: readFileSync(p, 'utf8') })));
    if (head !== a[0]) faults.unshift(`this tree stands at ${head}: check ${a[0]} out first, its own files are the count`);
    const bad = [...rows].filter(([, r]) => r.result !== 'PASS'), ran = files.filter((f) => rows.has(f)).length;
    console.log(`${ran} of ${files.length} files on ${a[0]}: ${ran - bad.length} passed, ${bad.length} not; ${[...rows.values()].reduce((n, r) => n + r.pass, 0)} cases passed; ${Math.round([...rows.values()].reduce((n, r) => n + r.min, 0))} minutes`);
    for (const [f, r] of bad) console.log(`${r.result} ${f} (${r.fail} of ${r.pass + r.fail} cases)`);
    for (const f of faults) console.log(`FAULT ${f}`);
    process.exit(bad.length || faults.length ? 1 : 0);
  } else { console.error('split <times.tsv> <n> <out dir>  |  add <hash> <results.tsv> ...'); process.exit(2); }
}
