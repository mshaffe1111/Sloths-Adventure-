/**
 * WHAT ANY LAYOUT OF A LEVEL CAN ASK FOR (ENG-W6A 12-26; recordfiles.mjs calls it, src/game/anyLayout.test.ts holds it). A rolled level lays a mushroom in one layout and none in the next, and a list recorded from one roll names
 * only what that roll had: 10-9's mushroom (ENG-W6MUD 12-25). Here the layouts are BUILT, not played: every sheet a built stage asks for (stageManifest.ts builtStageKeys) on either setting, as the files the loader fetches for
 * it (stagePreload.ts start). What a list lacks goes to its LAST group, what is asked for later: a layout without it opens no slower.
 *   npx tsx tools/perf/anyLayout.ts [10-9,3-1] [--write]     every level by default, forty layouts of a rolled one; exit 1 if a list lacks something and it was not told to write
 */
import '../../src/game/headlessDom.ts';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { setBadWaterWorld } from '../../src/game/badWaterArt.ts';
import { DIRECT_LEVELS, SECRET_LEVELS } from '../../src/game/direct/registry.ts';
import { easyStage } from '../../src/game/easyMode.ts';
import { generateStage, setLayoutVariant } from '../../src/game/stageGenerator.ts';
import { builtStageKeys } from '../../src/game/stageManifest.ts';
import { plainUrls } from '../../src/game/plainSheets.ts';
import { start } from '../../src/game/stagePreload.ts';
import { stageSheets } from '../../src/game/stageSheets.ts';
import { THORNBARK_LEVEL } from '../../src/game/secret.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';

const LIST = new URL('../../src/game/stageFiles.json', import.meta.url), AT = '/src/assets/';
/** a smaller picture is written into the code by the build (vite's own assetsInlineLimit): it is no file, and on no list */
const INLINED = 4096;
export interface Lists { files: string[]; levels: Record<string, number[][]> }
export const readLists = (): Lists => JSON.parse(readFileSync(LIST, 'utf8')) as Lists;
/** every level of the game, the secret one with them: S-1 is in no world's list, and stood on none of these, so nothing of it was fetched ahead (ENG-STEPFOOT, 12-31) */
const levels = () => [...generateAllLevels(), THORNBARK_LEVEL];
export const every = (): string[] => levels().map((l) => l.id);
/** the levels that are rolled: a hand-made one is the same every time */
export const rolled = (): string[] => levels().map((l) => l.id).filter((id) => !DIRECT_LEVELS[id] && !SECRET_LEVELS[id]);
/** the world a level is played in (S-1: the seventh, whose gate leads there) */
export const worldOf = (id: string): number => levels().find((l) => l.id === id)?.worldIndex ?? 0;
/** the sheets a level asks for whatever its layout is (stageSheets.ts), and those that some of its first `most` layouts ask for besides */
export function sheetsOf(id: string, most: number): Set<string> {
  const l = levels().find((q) => q.id === id), out = new Set<string>(); if (!l) return out;
  for (const k of stageSheets(l, { hand: true, paint: true })) out.add(k);
  for (let v = 1; v <= most; v++) {
    setLayoutVariant(v);
    for (const s of ['normal', 'easy'] as const) { const st = generateStage({ ...l, unlocked: true }, s); for (const k of builtStageKeys((s === 'easy' ? easyStage(st) : st) as never)) out.add(k); }
  }
  setLayoutVariant(null); return out;
}
/** those sheets' pictures, by the names the lists use (one name is another picture in another world: the water's, set as stagePreload.ts does before it starts them) */
export function filesOf(id: string, names: Iterable<string>): string[] {
  const keys = [...names];
  const w = levels().find((q) => q.id === id)?.worldIndex ?? 1; if (w >= 6) setBadWaterWorld(w);
  // (every pickup there is comes with every level, plainSheets.ts: by a glob, which nobody has without a bundler; 8-6's little map stood on seven lists of 102, 12-26)
  const pickups = keys.includes('pickups') ? readdirSync(new URL('../../src/assets/pickups/', import.meta.url)).filter((f) => f.endsWith('.webp')).map((f) => `${AT}pickups/${f}`) : [];
  return [...new Set([...start(keys), ...plainUrls(keys), ...pickups].map((u) => decodeURIComponent(u)).filter((u) => u.includes(AT)).map((u) => u.slice(u.indexOf(AT) + AT.length)))]
    .filter((f) => statSync(new URL(`../../src/assets/${f}`, import.meta.url)).size >= INLINED);
}
/** what a level's list lacks of them */
export const lacks = (L: Lists, id: string, files: readonly string[]): string[] => { const have = new Set((L.levels[id] ?? []).flat().map((i) => L.files[i])); return files.filter((f) => !have.has(f)); };

if (process.argv[1]?.endsWith('anyLayout.ts')) {
  const A = process.argv.slice(2), write = A.includes('--write'), asked = A.find((a) => !a.startsWith('--'))?.split(','), all = every(), made = new Set(all.filter((q) => !rolled().includes(q))), L = readLists(); let n = 0;
  for (const id of asked ? asked.filter((q) => all.includes(q)) : all) {
    const t = Date.now(), miss = lacks(L, id, filesOf(id, sheetsOf(id, made.has(id) ? 1 : 40))); if (process.env.SAY) console.log(`${id} ${Date.now() - t} ms`);
    if (!miss.length) continue;
    n++; console.log(`${id}: some layout asks for ${miss.join(', ')}${write ? ': on its list now' : ', and its list has not got it'}`);
    if (write) for (const f of miss) { let i = L.files.indexOf(f); if (i < 0) i = L.files.push(f) - 1; L.levels[id][2].push(i); }
  }
  if (write && n) writeFileSync(LIST, `{"files":[\n${L.files.map((f) => JSON.stringify(f)).join(',\n')}\n],"levels":{\n${Object.entries(L.levels).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n')}\n}}\n`);
  if (!n) console.log('the lists hold what any layout asks for');
  process.exit(n && !write ? 1 : 0);
}
