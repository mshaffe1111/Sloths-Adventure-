/**
 * WHAT A LEVEL ASKS FOR FURTHER ALONG (ENG-STEPFOOT, 12-30; the lead: "no hand-kept list decides"). recordfiles.mjs records what the running game fetches till 2.5 s after he stands; a bat halfway, a post at the end or the evening light
 * behind the third hall is asked for only as it is first drawn, and came in before his eyes. Here every level is walked whole, floor by floor and played (tools/inspect/waitedFor.ts, no browser), and what it asked for after its title card
 * and its list has not got goes into the list's LAST group, `later`: the level opens no slower for it, and the file is fetched in his first seconds there (nextFiles.ts fetchWhilePlaying). recordfiles.mjs calls it as its last step.
 *   npx tsx tools/perf/wholeLevel.ts [3-9,7-8] [--write] [--jobs 4]     every level by default (a rolled one in five layouts), about ten minutes on four processors; exit 1 if a list lacks something and it was not told to write
 */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { every, readLists, rolled, worldOf, type Lists } from './anyLayout.ts';

const TOOL = fileURLToPath(new URL('../inspect/waitedFor.ts', import.meta.url)), ROOT = fileURLToPath(new URL('../../', import.meta.url)), LIST = new URL('../../src/game/stageFiles.json', import.meta.url);
/** a smaller picture is written into the code by the build (vite's assetsInlineLimit): it is no file, and on no list */
const INLINED = 4096;
export interface Walked { id: string; setting: string; waited: number; open: string[]; late: Array<{ file: string; at: string }>; drawn: number; places: number; away: number; frames: number; bad: number; threw: string }
/** one level, one setting, in a process of its own: a sheet another level had asked for would hide a miss */
export function walkLevel(id: string, setting: string, layout = 1, env: Record<string, string> = {}): Promise<Walked> {
  return new Promise((ok, no) => {
    const p = spawn(process.execPath, ['--import', 'tsx', TOOL, id, setting, String(layout)], { cwd: ROOT, env: { ...process.env, ...env } }); let out = '', err = '';
    p.stdout.on('data', (q) => { out += q; }); p.stderr.on('data', (q) => { err += q; });
    p.on('close', (c) => { const last = out.trim().split('\n').at(-1) ?? ''; if (c === 0 && last.startsWith('{')) ok(JSON.parse(last) as Walked); else no(new Error(`${id} (${setting}) did not answer: ${err.slice(-600)}`)); });
  });
}
/** so many at a time */
export async function walkAll(todo: ReadonlyArray<readonly [string, string, number]>, jobs: number, each: (q: Walked) => void): Promise<void> {
  const rest = [...todo]; await Promise.all(Array.from({ length: jobs }, async () => { while (rest.length) { const [id, s, n] = rest.shift()!; each(await walkLevel(id, s, n)); } }));
}
/** the first view: what is asked for while he only stands there is no matter of the list, the card has to wait for it */
export const FIRST = 'standing';
/** what the walk met that the level's list has not got, on this setting's part of it or the last */
export function unlisted(L: Lists, q: Pick<Walked, 'id' | 'setting' | 'late'>): string[] {
  const g = L.levels[q.id] ?? [], have = new Set([...(g[q.setting === 'easy' ? 1 : 0] ?? []), ...(g[2] ?? [])].map((i) => L.files[i]));
  return q.late.map((l) => l.file).filter((f) => !have.has(f) && statSync(new URL(`../../src/assets/${f}`, import.meta.url)).size >= INLINED);
}
/** the tests of one world's levels (src/game/waitedForW<n>.test.ts), two at a time */
export async function askWorld(world: number): Promise<void> {
  const { test } = await import('node:test'), ids = every().filter((id) => worldOf(id) === world), L = readLists();
  for (const id of ids) test(`${id}: what it opens with is in when the title card goes, and what it asks for further along is on its list; both settings`, { timeout: 600_000 }, async () => {
    for (const q of await Promise.all((['normal', 'easy'] as const).map((s) => walkLevel(id, s)))) {
      assert.deepEqual([q.bad, q.threw], [0, ''], `${id} (${q.setting}): a frame could not be drawn, so nothing was asked of it`);
      assert.deepEqual(q.open, [], `${id} (${q.setting}): asked for under the title card, and not waited for`);
      assert.deepEqual(q.late.filter((l) => l.at === FIRST).map((l) => l.file), [], `${id} (${q.setting}): in his first view, and first asked for after the title card had gone`);
      assert.deepEqual(unlisted(L, q), [], `${id} (${q.setting}): asked for further along, and on no list. npx tsx tools/perf/wholeLevel.ts ${id} --write`);
      // (Dot's flight has no floor to be set down on: there the minute that is flown has to do, 600 pictures)
      assert.ok(q.drawn >= 15 && (q.places ? q.places >= 5 && q.frames > 300 : q.frames >= 600), `${id} (${q.setting}): too little drawn to say so: ${JSON.stringify(q)}`); assert.ok(q.away <= q.places * 0.1, `${id} (${q.setting}): in ${q.away} looks at ${q.places} places he was not in the picture: the view did not go with him`);
    }
  });
}
if (process.argv[1]?.endsWith('wholeLevel.ts')) {
  const A = process.argv.slice(2), write = A.includes('--write'), j = A.indexOf('--jobs'), jobs = j >= 0 ? +A.splice(j, 2)[1] : 4, asked = A.find((a) => !a.startsWith('--'))?.split(','), all = every(), ids = asked ? asked.filter((q) => all.includes(q)) : all, L = readLists(), t = Date.now(); let n = 0, first = 0;
  // (a rolled level is laid anew each time: a lily, a lift or a bird of another layout is met in one of these)
  const R = new Set(rolled()), LAYOUTS = 5;
  await walkAll([...ids.flatMap((id) => [[id, 'normal', 1], [id, 'easy', 1]] as const), ...ids.filter((id) => R.has(id)).flatMap((id) => Array.from({ length: LAYOUTS - 1 }, (_, k) => [id, k % 2 ? 'easy' : 'normal', k + 2] as const))], jobs, (q) => {
    const now = q.late.filter((l) => l.at === FIRST).map((l) => l.file); if (now.length) { first++; console.log(`${q.id} (${q.setting}): in its first view, and the card did not wait for it: ${now.join(', ')}`); }
    const miss = unlisted(L, q); if (!miss.length) return;
    n++; console.log(`${q.id} (${q.setting}): further along it asks for ${miss.join(', ')}${write ? ': on its list now' : ', and its list has not got it'}`);
    if (write) for (const f of miss) { let i = L.files.indexOf(f); if (i < 0) i = L.files.push(f) - 1; if (!L.levels[q.id][2].includes(i)) L.levels[q.id][2].push(i); }
  });
  if (write && n) writeFileSync(LIST, `{"files":[\n${L.files.map((f) => JSON.stringify(f)).join(',\n')}\n],"levels":{\n${Object.entries(L.levels).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n')}\n}}\n`);
  console.log(`${ids.length} levels walked whole in ${((Date.now() - t) / 1000).toFixed(0)} s: ${n ? `${n} asked for what their list had not got` : 'the lists hold all they ask for'}${first ? `; ${first} had something in the first view the card did not wait for` : ''}`);
  process.exit(first || (n && !write) ? 1 : 0);
}
