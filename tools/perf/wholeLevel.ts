/**
 * WHAT A LEVEL ASKS FOR FURTHER ALONG (ENG-STEPFOOT, 12-30; the lead: "no hand-kept list decides"). recordfiles.mjs records what the running game fetches till 2.5 s after he stands; a bat halfway, a post at the end or the evening light
 * behind the third hall is asked for only as it is first drawn, and came in before his eyes. Here every level is walked whole, floor by floor and played (tools/inspect/waitedFor.ts, no browser), and what it asked for after its title card
 * and its list has not got goes into the list's LAST group, `later`: the level opens no slower for it, and the file is fetched in his first seconds there (nextFiles.ts fetchWhilePlaying). recordfiles.mjs calls it as its last step.
 * And what a level's files are worth is no matter of their names alone (the lead, 12-30, 7-8's guard a gray box for 25 s on a poor line: "what the first view and the pieces he works with need comes first on the wire"): the walk says what
 * reaches the screen while he only stands there, and how far along everything else first does. Two more groups on the level's list, `first` and `met` (nearest first): nextFiles.ts inOrder goes by them.
 *   npx tsx tools/perf/wholeLevel.ts [3-9,7-8] [--write] [--jobs 4]     every level by default (a rolled one in five layouts), about ten minutes on four processors; exit 1 if a list lacks something and it was not told to write
 */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { every, readLists, rolled, worldOf, type Lists } from './anyLayout.ts';
import { rankOf } from '../../src/game/fileRank.ts';
import { inOrder } from '../../src/game/nextFiles.ts';

const TOOL = fileURLToPath(new URL('../inspect/waitedFor.ts', import.meta.url)), ROOT = fileURLToPath(new URL('../../', import.meta.url)), LIST = new URL('../../src/game/stageFiles.json', import.meta.url);
/** a smaller picture is written into the code by the build (vite's assetsInlineLimit): it is no file, and on no list */
const INLINED = 4096;
export interface Walked { id: string; setting: string; waited: number; open: string[]; late: Array<{ file: string; at: string }>; /** what reached the screen, and how far along (px; 0: the first view) */ seen: Array<[string, number]>; drawn: number; places: number; away: number; /** where a guardian stands: whether the hand that fights him got to the end of it, and where it stood */ fight: { won: boolean; at: string } | null; /** what comes straight after it (afterLevel.ts), and how many pictures of each there are, all asked for */ scenes: Array<[string, number]>; frames: number; bad: number; threw: string }
/**
 * The walker, put into a few plain files once for all the levels of a run: each level is a process of its own, and each read some 700 source files anew, 2.2 of its 5 processor seconds (the lead, 12-31: GitHub's times count). Every module
 * keeps its own address (what it looks for on the disk it finds where it was), and is run when it was run before: 412 answers held side by side: 405 the same to the letter, seven apart only where two runs from the source are apart too (a petal in the wind, which far strip is drawn first)
 */
let built: Promise<string> | null = null;
export function walker(): Promise<string> {
  return (built ??= (async () => {
    const { build } = await import('esbuild'), dir = mkdtempSync(join(tmpdir(), 'walk-')); process.on('exit', () => rmSync(dir, { recursive: true, force: true }));
    await build({ entryPoints: { walk: TOOL }, outdir: dir, outExtension: { '.js': '.mjs' }, bundle: true, splitting: true, format: 'esm', platform: 'node', target: 'node22', logLevel: 'error',
      plugins: [{ name: 'its own address', setup: (b) => { b.onLoad({ filter: /\.tsx?$/ }, (a) => (a.path.includes('node_modules') ? undefined : { loader: a.path.endsWith('x') ? 'tsx' : 'ts', contents: readFileSync(a.path, 'utf8').replaceAll('import.meta.glob(', 'globalThis.__glob(import.meta.url, ').replaceAll('import.meta.url', JSON.stringify(pathToFileURL(a.path).href)) })); } }] });
    return join(dir, 'walk.mjs');
  })());
}
/** one level, one setting, in a process of its own: a sheet another level had asked for would hide a miss */
export async function walkLevel(id: string, setting: string, layout = 1, env: Record<string, string> = {}): Promise<Walked> {
  const tool = await walker();
  return new Promise((ok, no) => {
    const p = spawn(process.execPath, [tool, id, setting, String(layout)], { cwd: ROOT, env: { ...process.env, ...env } }); let out = '', err = '';
    p.stdout.on('data', (q) => { out += q; }); p.stderr.on('data', (q) => { err += q; });
    p.on('close', (c) => { const last = out.trim().split('\n').at(-1) ?? ''; if (c === 0 && last.startsWith('{')) ok(JSON.parse(last) as Walked); else no(new Error(`${id} (${setting}) did not answer: ${err.slice(-600)}`)); });
  });
}
/** what the first view draws when nothing has come but what is fetched first, and `also` */
export function onlyFirst(id: string, setting: string, also: readonly string[] = [], env: Record<string, string> = {}): Promise<{ first: string[]; never: string[] }> { return walkLevel(id, setting, 1, { ONLY: ['1', ...also].join(','), ...env }) as unknown as Promise<{ first: string[]; never: string[] }>; }
/** what of `full`, the whole first view, is not there then (his clips stand in for one another, and a petal in the air is where the dice put it) */
const lacking = (full: readonly string[], got: readonly string[]) => full.filter((f) => !got.includes(f) && !/^(hero\/clips|flora)\//.test(f));
/** a search that goes on longer than this has met something that comes and goes by itself */
const LOOKS = 150;
/** what waits for more files than these waits for none of them: it is drawn once nothing at all is on its way (6-7, 6-9: World 6's kit), and nothing fetched sooner would help it */
const QUIET = 14;
/** the fewest files besides the `first` with which the first view is whole: found by halves, whatever the reason is */
export async function needs(id: string, setting: string, /** all it draws; without it a second look says so */ all?: readonly string[]): Promise<string[]> {
  const a = await onlyFirst(id, setting), full = all ?? (await onlyFirst(id, setting, a.never)).first; if (!lacking(full, a.first).length) return [];
  let looks = 0, found = 0; const whole = async (also: readonly string[]) => { if (++looks > LOOKS) throw new Error('lost'); return !lacking(full, (await onlyFirst(id, setting, also)).first).length; };
  if (!(await whole(a.never))) return []; // (one that comes and goes: the dice, not a file)
  const find = async (base: string[], known: boolean, from: string[]): Promise<string[]> => {
    if (known && (await whole(base))) return []; if (from.length === 1) { if (++found > QUIET) throw new Error('lost'); return from; }
    const h = from.length >> 1, one = from.slice(0, h), two = from.slice(h), b = await find([...base, ...one], true, two); return [...(await find([...base, ...b], b.length > 0, one)), ...b];
  };
  try { return await find([], false, a.never); } catch (e) { if (String(e).includes('lost')) { console.log(`${id} (${setting}): ${lacking(full, a.first).join(', ')} is not in its first view with what is fetched first alone, and that is no matter of single files (${looks} looks): not on the list, look at it`); return []; } throw e; }
}
/** THE TEST'S QUESTION, two looks at the most: what is in the first view when all has come, and is not when only what is fetched first has. Which file it waits for is the cure's question (needs), not the test's */
export async function wants(id: string, setting: string, full: readonly string[], a?: { first: string[]; never: string[] }): Promise<string[]> {
  const q = a ?? (await onlyFirst(id, setting)), l = lacking(full, q.first);
  return !l.length || lacking(full, (await onlyFirst(id, setting, q.never)).first).some((f) => l.includes(f)) ? [] /* (one that comes and goes: the dice, not a file) */ : l;
}
/** so many at a time */
export async function walkAll(todo: ReadonlyArray<readonly [string, string, number]>, jobs: number, each: (q: Walked) => void): Promise<void> {
  const rest = [...todo]; await Promise.all(Array.from({ length: jobs }, async () => { while (rest.length) { const [id, s, n] = rest.shift()!; each(await walkLevel(id, s, n)); } }));
}
/** the first view: what is asked for while he only stands there is no matter of the list, the card has to wait for it */
export const FIRST = 'standing';
/** what the walk met that the level's list has not got, on this setting's part of it or the last */
export function unlisted(L: Lists, q: Pick<Walked, 'id' | 'setting' | 'late'>): string[] {
  const g = L.levels[q.id] ?? [], have = new Set([...(g[q.setting === 'easy' ? 1 : 0] ?? []), ...(g[2] ?? [])].map((i) => L.files[i])), spare = new Set((g[5] ?? []).map((i) => L.files[i]));
  return q.late.filter((l) => !have.has(l.file) && !(l.at === SPARE && spare.has(l.file))).map((l) => l.file).filter((f) => statSync(new URL(`../../src/assets/${f}`, import.meta.url)).size >= INLINED);
}
/** one figure's sheets: sentry-anim-0 and -1, queen-anim and queen-atlas. The story's own pages are each by themselves */
const figure = (f: string) => (rankOf(f) >= 6 ? f : f.replace(/\.webp$/, '').replace(/(-(anim|atlas))?(-\d+)?$/, ''));
/** a figure is drawn once ALL its sheets are in (7-8's guard stood as a gray box with the first of two): they go together, where the soonest is wanted */
export function together(L: Lists, id: string, [first, met]: [number[], number[]]): [number[], number[]] {
  const on = [...new Set((L.levels[id] ?? []).slice(0, 3).flat())], done = new Set<number>(), kin = (q: readonly number[]) => q.flatMap((i) => { const f = figure(L.files[i]); return [i, ...on.filter((k) => k !== i && figure(L.files[k]) === f)].filter((k) => !done.has(k) && done.add(k)); });
  return [kin(first), kin(met)];
}
/** a level's `first` and `met` from its walks (both settings, some layouts): the least way to each; of what is on its list */
export function byWay(L: Lists, id: string, walks: ReadonlyArray<Pick<Walked, 'seen'>>): [number[], number[]] {
  const at = new Map<string, number>(), on = new Set((L.levels[id] ?? []).slice(0, 3).flat()), nr = new Map(L.files.map((f, i) => [f, i]));
  for (const q of walks) for (const [f, px] of q.seen) if (on.has(nr.get(f) ?? -1)) at.set(f, Math.min(px, at.get(f) ?? Infinity));
  const all = [...at].sort(([f, a], [g, b]) => a - b || (f < g ? -1 : 1)).map(([f, px]) => [nr.get(f)!, px] as const);
  return together(L, id, [all.filter(([, px]) => !px).map(([i]) => i), all.filter(([, px]) => px).map(([i]) => i)]);
}
/** what is in the first view belongs to what the level OPENS with on that setting: a recording made before the piece asked for it in time has it under `later`, and it came after all the rest (7-8's hall) */
export function opensWith(L: Lists, q: Pick<Walked, 'id' | 'setting' | 'seen'>): number[] {
  const g = L.levels[q.id] ?? [], open = new Set(g[q.setting === 'easy' ? 1 : 0] ?? []); return q.seen.filter(([, px]) => !px).map(([f]) => L.files.indexOf(f)).filter((i) => (g[2] ?? []).includes(i) && !open.has(i));
}
/** they go to the `first`, and to what it opens with */
export function firstToo(L: Lists, id: string, setting: string, files: readonly string[]): void {
  const g = L.levels[id], open = g[setting === 'easy' ? 1 : 0]; for (const i of files.map((f) => L.files.indexOf(f))) { if (!open.includes(i)) open.push(i); if (!g[3].includes(i)) g[3].push(i); const k = g[4].indexOf(i); if (k >= 0) g[4].splice(k, 1); }
}
/** a picture so big (bytes) that its place in the order is felt on a poor line, and that is no scenery (fileRank.ts) */
const FELT = 40 * 1024, scenery = (f: string) => rankOf(f) >= 3 && rankOf(f) < 6;
/** what of this walk's first view stands on the level's list, and not among what is fetched first */
export function behind(L: Lists, q: Pick<Walked, 'id' | 'setting' | 'seen'>): string[] {
  const g = L.levels[q.id] ?? [], first = new Set(g[3] ?? []), on = new Set(g.slice(0, 3).flat()), late = new Set(opensWith(L, q));
  return q.seen.filter(([, px]) => !px).map(([f]) => f).filter((f) => { const i = L.files.indexOf(f); return on.has(i) && (!first.has(i) || late.has(i)) && !scenery(f) && statSync(new URL(`../../src/assets/${f}`, import.meta.url)).size >= FELT; });
}
/** what only the scene after the level asks for is no matter of the level's (the lead, 1-1: it may cost the level nothing): none of the story's own pages (fileRank.ts, 6 and more) among what it opens with, unless the level itself was seen to draw it (the town crier by 2-6's road), and nothing of the level's own behind a file that
 *  stands on the list for the scene alone. (A picture may be both's: 1-1 opens with the sign post its scene shows too.) What stands wrong */
export function sceneLast(L: Lists, q: Pick<Walked, 'id' | 'setting' | 'late' | 'seen'>): string[] {
  const his = new Set(q.seen.map(([f]) => f)), g = inOrder({ ...L, rank: L.files.map(rankOf) }, q.id, q.setting as 'normal' | 'easy'), open = new Set((L.levels[q.id] ?? []).slice(0, 2).flat().map((i) => L.files[i])), scene = new Set(q.late.filter((l) => l.at === AFTER && !open.has(l.file)).map((l) => l.file)), rest = g.slice(1).flat(), from = rest.findIndex((f) => scene.has(f));
  return [...g[0].filter((f) => rankOf(f) >= 6 && !his.has(f)), ...(from < 0 ? [] : rest.slice(from).filter((f) => !scene.has(f) && rankOf(f) < 6))];
}
/** the sixth group: what is asked for only for the stories to come goes there, out of what the level shows later; none where there is none */
function spares(L: Lists, id: string, walks: readonly Walked[]): void {
  const g = L.levels[id], needed = new Set(walks.flatMap((q) => q.late.filter((l) => l.at !== SPARE).map((l) => l.file))), only = [...new Set(walks.flatMap((q) => q.late.filter((l) => l.at === SPARE).map((l) => l.file)))].filter((f) => !needed.has(f)).map((f) => L.files.indexOf(f)).filter((i) => i >= 0 && !g[0].includes(i) && !g[1].includes(i));
  g[2] = g[2].filter((i) => !only.includes(i)); g.length = Math.min(g.length, 5); if (only.length) g.push(only);
}
/** where the walk says it stands while it asks for the scene after the level (waitedFor.ts) */
export const AFTER = 'the scene after', /** ... and for whoever is in the stories after that one */ SPARE = 'the stories to come';
/** a guardian who was not fought to his end: what his last round shows was not seen, and nothing can be said of it */
export const unbeaten = (q: Pick<Walked, 'fight' | 'scenes'>): string => (!q.fight ? '' : !q.fight.won ? q.fight.at || 'nowhere' : q.scenes.some(([k, n]) => k === 'talk' && n) ? '' : 'won, and the talk after it was not asked');
/** the tests of one world's levels (src/game/waitedForW<n>.test.ts), two at a time */
export async function askWorld(world: number): Promise<void> {
  const { test } = await import('node:test'), { scenesAfter } = await import('../../src/game/afterLevel.ts'), { levelConfig } = await import('../../src/game/realPlay.ts'), { THORNBARK_LEVEL } = await import('../../src/game/secret.ts'), ids = every().filter((id) => worldOf(id) === world), L = readLists();
  for (const id of ids) test(`${id}: what it opens with is in when the title card goes, and what it asks for further along is on its list; both settings`, { timeout: 600_000 }, async () => {
    for (const [q, a] of await Promise.all((['normal', 'easy'] as const).map((s) => Promise.all([walkLevel(id, s), onlyFirst(id, s)])))) {
      assert.deepEqual([q.bad, q.threw], [0, ''], `${id} (${q.setting}): a frame could not be drawn, so nothing was asked of it`);
      assert.equal(unbeaten(q), '', `${id} (${q.setting}): a guardian stands here, and the hand did not get to his end, so the pictures of his last round were asked of nobody (tools/inspect/waitedFor.ts, his hand)`);
      assert.deepEqual(q.scenes.map(([k]) => k), scenesAfter(id === THORNBARK_LEVEL.id ? THORNBARK_LEVEL : levelConfig(id), '').map((z) => z.kind), `${id} (${q.setting}): what comes straight after the level (afterLevel.ts) was not asked what it needs`); assert.ok(q.scenes.every(([, n]) => n > 0), `${id}: ${JSON.stringify(q.scenes)}`);
      assert.deepEqual(q.open, [], `${id} (${q.setting}): asked for under the title card, and not waited for`);
      assert.deepEqual(q.late.filter((l) => l.at === FIRST).map((l) => l.file), [], `${id} (${q.setting}): in his first view, and first asked for after the title card had gone`);
      assert.deepEqual(unlisted(L, q), [], `${id} (${q.setting}): asked for further along, and on no list. npx tsx tools/perf/wholeLevel.ts ${id} --write`);
      assert.deepEqual(sceneLast(L, q), [], `${id} (${q.setting}): the scene after the level (or a file of the level's own that waits behind it) stands in the wrong place on its list`);
      assert.deepEqual(behind(L, q), [], `${id} (${q.setting}): in his first view, and not among what is fetched first. npx tsx tools/perf/wholeLevel.ts ${id} --write`);
      assert.deepEqual(await wants(id, q.setting, q.seen.filter(([, px]) => !px).map(([f]) => f), a), [], `${id} (${q.setting}): these are in its first view, and not there yet when only what is fetched first has come. npx tsx tools/perf/wholeLevel.ts ${id} --write`);
      // (Dot's flight has no floor to be set down on: there the minute that is flown has to do, 600 pictures)
      assert.ok(q.drawn >= 15 && (q.places ? q.places >= 5 && q.frames > 300 : q.frames >= 600), `${id} (${q.setting}): too little drawn to say so: ${JSON.stringify(q)}`); assert.ok(q.away <= q.places * 0.1, `${id} (${q.setting}): in ${q.away} looks at ${q.places} places he was not in the picture: the view did not go with him`);
    }
  });
}
if (process.argv[1]?.endsWith('wholeLevel.ts')) {
  const A = process.argv.slice(2), write = A.includes('--write'), j = A.indexOf('--jobs'), jobs = j >= 0 ? +A.splice(j, 2)[1] : 4, asked = A.find((a) => !a.startsWith('--'))?.split(','), all = every(), walks = new Map<string, Walked[]>(), ids = asked ? asked.filter((q) => all.includes(q)) : all, L = readLists(), t = Date.now(); let n = 0, first = 0;
  // (a rolled level is laid anew each time: a lily, a lift or a bird of another layout is met in one of these)
  const R = new Set(rolled()), LAYOUTS = 5;
  await walkAll([...ids.flatMap((id) => [[id, 'normal', 1], [id, 'easy', 1]] as const), ...ids.filter((id) => R.has(id)).flatMap((id) => Array.from({ length: LAYOUTS - 1 }, (_, k) => [id, k % 2 ? 'easy' : 'normal', k + 2] as const))], jobs, (q) => {
    const now = q.late.filter((l) => l.at === FIRST).map((l) => l.file); if (now.length) { first++; console.log(`${q.id} (${q.setting}): in its first view, and the card did not wait for it: ${now.join(', ')}`); }
    walks.set(q.id, [...(walks.get(q.id) ?? []), q]);
    const back = write ? [] : behind(L, q); if (back.length) { n++; console.log(`${q.id} (${q.setting}): in its first view, and not fetched first: ${back.join(', ')}`); }
    const miss = unlisted(L, q); if (!miss.length) return;
    n++; console.log(`${q.id} (${q.setting}): further along it asks for ${miss.join(', ')}${write ? ': on its list now' : ', and its list has not got it'}`);
    if (write) for (const f of miss) { let i = L.files.indexOf(f); if (i < 0) i = L.files.push(f) - 1; if (!L.levels[q.id][2].includes(i)) L.levels[q.id][2].push(i); }
  });
  if (write) for (const [id, w] of walks) { for (const q of w) L.levels[id][q.setting === 'easy' ? 1 : 0].push(...opensWith(L, q)); L.levels[id].splice(3, 2, ...byWay(L, id, w)); spares(L, id, w); }
  const save = () => writeFileSync(LIST, `{"files":[\n${L.files.map((f) => JSON.stringify(f)).join(',\n')}\n],"levels":{\n${Object.entries(L.levels).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n')}\n}}\n`);
  // (then, with those lists in the file: is the first view whole when nothing else has come? What else it takes goes first too)
  if (write) { save(); const todo = ids.flatMap((id) => (['normal', 'easy'] as const).map((s) => [id, s] as const)), more: Array<[string, string, string[]]> = []; await Promise.all(Array.from({ length: jobs }, async () => { while (todo.length) { const [id, s] = todo.shift()!, f = await needs(id, s); if (f.length) { more.push([id, s, f]); console.log(`${id} (${s}): its first view waits for ${f.join(', ')}: fetched first too`); } } })); for (const q of more) firstToo(L, ...q); save(); }
  console.log(`${ids.length} levels walked whole in ${((Date.now() - t) / 1000).toFixed(0)} s: ${n ? `${n} asked for what their list had not got` : 'the lists hold all they ask for'}${first ? `; ${first} had something in the first view the card did not wait for` : ''}`);
  process.exit(first || (n && !write) ? 1 : 0);
}
