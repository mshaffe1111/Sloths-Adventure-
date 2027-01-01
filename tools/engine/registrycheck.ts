/**
 * The registry gate (ADD-LEVEL, R-165.187; ENGINE-NEEDS.md §3 item 3; D51: "a new stage joins every stage-walking gate the day it is
 * built"). A stage gen2 rolls from data is registered in several places by hand; nothing failed when one was skipped. This fails, by stage
 * and by name, for every row of the ONE stage table (gen2/worlds/stageTable.ts) that is missing any of:
 *   row        it has a row in the stage table (asked of one stage: `--stage`)
 *   kit        its row's kit is one listed.ts KITS holds (the game can build it)
 *   config     worldsData.ts has the stage (its number, name, objective)
 *   routed     the game builds it on gen2 (stageGenerator.ts builtOnGen2, the game's one definition: a listed row with no hand-built plan
 *              in protoStage.ts HAND_STAGES shadowing it, new replaces old)
 *   attempts   levelSeeds.ts LEVEL_ATTEMPTS has it
 *   sheets     every creature and the bush sheet its rolls draw, both settings, is in its preload list (stageSheets.ts): the first 3 seeds
 *              of its list (else the first 3 of seeds 1-24 that build), as the seed-list search builds them (libstage.ts buildStage),
 *              FINISHED as Play draws them (listed.ts playFinish, R-165.365)
 *   drawcheck  it is a scenario of tools/perf/limits.json (drawcheck plays it, PERFORMANCE-RULES §8; D51)
 *   seeds      a proven seed list (provenIndex.ts) or a stand-in seed (its row's `standIn`, seedList.ts standIn)
 *   flown      its row is judged on a Normal scope (reach.ts JUDGED) and that scope has a flown row for every move Easy's rows fly
 *              (flownArcs.ts); a stage with no judged scope lays to the unflown reach (`reach.unflown`) and is a miss until it is flown
 * and, once for the table: CI runs `seedlist.ts <id> --check` for EVERY proven list (.github/workflows/gates.yml), by name or through
 * this tool's `--lists` loop.
 * No known list: the misses it found when it was built (1-1 never a drawcheck scenario, 1-2 with no list, 1-3's list unchecked in CI)
 * were fixed in the same branch (the lead's ruling, 11-13: fix the root), so every miss fails (LAWS law 22: never list around a defect).
 *   npx tsx tools/engine/registrycheck.ts                 the gate (seconds; exit 1 on any miss)
 *   npx tsx tools/engine/registrycheck.ts --stage 1-4     one stage's misses (addlevel.ts prints these); exit 1 if any
 *   npx tsx tools/engine/registrycheck.ts --lists         the stages with a proven list, one a line (gates.yml loops seedlist over them)
 *   npx tsx tools/engine/registrycheck.ts --shards        CI's seed-list matrix, a JSON array [1..n] (R-165.278: n = lists / SHARD_LISTS,
 *                                                         rounded up, plus one shard for each list of LONE_LIST_MINUTES or more, R-165.352;
 *                                                         a list of over SHARD_MINUTES is planned as k PARTS, each a line of its own,
 *                                                         ENG-SPLIT31: shardPlan); with --print, each shard's lines and minutes on stderr
 *   npx tsx tools/engine/registrycheck.ts --lists --shard i/n   shard i's lines, one a line: `id` (the whole list) or `id p/k` (part p of
 *                                                         k of its seeds: `seedlist.ts id --check --part p/k`), gates.yml's seedlists
 *                                                         matrix job i; exit 1 if n is not today's shard count, the shard is empty, or the
 *                                                         plan does not check every seed of every list exactly once (listParts.ts
 *                                                         planBreaches), so a stale plan never checks nothing
 */
import '../../src/game/headlessDom.ts';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { STAGE_TABLE } from '../../src/game/gen2/worlds/stageTable.ts';
import { listedStage, playFinish } from '../../src/game/gen2/listed.ts';
import { FLOWN_ARCS, JUDGED } from '../../src/game/gen2/reach.ts';
import { PROVEN_INDEX } from '../../src/game/gen2/provenIndex.ts';
import { loadSeedList, provenSeeds } from '../../src/game/gen2/seedList.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import type { LevelConfig } from '../../src/game/types.ts';
import { LEVEL_ATTEMPTS } from '../../src/game/levelSeeds.ts';
import { builtOnGen2, generateStage } from '../../src/game/stageGenerator.ts';
import { stageSheets } from '../../src/game/stageSheets.ts';
import { drawsCapsSheet, stageDrawKeys } from '../../src/game/stageDrawKeys.ts';
import { DIRECT_LEVELS, SECRET_LEVELS } from '../../src/game/direct/registry.ts';
import { THORNBARK_LEVEL } from '../../src/game/secret.ts';
import { buildStage, SETTINGS } from './libstage.ts';
import { partIndexes, planBreaches, unitLine } from './listParts.ts';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const NEEDS = ['row', 'kit', 'config', 'routed', 'attempts', 'sheets', 'drawcheck', 'seeds', 'flown'] as const;
export type Need = (typeof NEEDS)[number];
export interface Miss { stage: string; need: Need | 'ci-seedlist'; line: string }

/** what the gate reads, all of it overridable so a test can plant a fault without touching a shipped file */
export interface RegistryInputs {
  stages: string[];
  row: (id: string) => { kit?: unknown; judged?: string; standIn?: unknown } | undefined;
  hasKit: (id: string) => boolean;
  config: (id: string) => LevelConfig | undefined;
  routed: (id: string) => boolean;
  attempts: Record<string, number>;
  scenarios: string[];
  lists: string[];
  judged: Record<string, string>;
  flown: ReadonlyArray<{ move: string; scope: string }>;
  /** the sheet keys a stage's rolls draw that its preload list lacks (the slow part: builds; a test stubs it) */
  sheetMisses: (id: string) => Promise<string[]>;
  gatesYml: string;
  /** the hand-made (direct) levels (src/game/direct/registry.ts): not rows of the stage table, so only their sheets are theirs to
   *  register; the check walks them too (ENG-36R: 3-6 had no preload row and the check never looked at it) */
  direct: string[];
}

const readJson = (rel: string) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
/** (the secret stages too: secret.ts, W8-PITCH-2) */
const levels = () => [...generateAllLevels(), THORNBARK_LEVEL], HAND_MADE = { ...DIRECT_LEVELS, ...SECRET_LEVELS };
const SHEETS_ON = { hand: true, paint: true, ctest: false } as const;

/** the sheet keys the stage's first three listed seeds (else seeds 1-3) draw on either setting that stageSheets does not preload */
/** a roll as Play draws it: the row's finish (listed.ts playFinish, the one listJudge uses, listRules.ts) on a copy of the built roll.
 * R-165.365: the check read the roll BEFORE its finish, so a follow stage (2-3: finish23 sets proto.follow) counted its herons as an eagle. */
export type SheetFinish = (id: string, st: ReturnType<typeof buildStage>, d: (typeof SETTINGS)[number]) => ReturnType<typeof buildStage>;
export const PLAY_FINISH: SheetFinish = (id, st, d) => { const row = listedStage(id); return row ? playFinish(row, structuredClone(st), d) : st; };

export async function realSheetMisses(id: string, preload: (cfg: Parameters<typeof stageSheets>[0]) => string[] = (cfg) => stageSheets(cfg, SHEETS_ON), finish: SheetFinish = PLAY_FINISH): Promise<string[]> {
  const cfg = levels().find((l) => l.id === id);
  if (!cfg) return [];
  if (PROVEN_INDEX[id]) await loadSeedList(id);
  const listed = provenSeeds(id);
  // (its first 3 listed seeds; with no list, the first 3 of seeds 1-24 that build on both settings: a roll that throws checks nothing)
  // (a hand-made level is the same stage on every build: built once a setting, as the game builds it, generateStage: direct/registry.ts)
  const direct = !!HAND_MADE[id];
  const tries = direct ? [1] : listed.length ? listed.slice(0, 3) : Array.from({ length: 24 }, (_, i) => i + 1);
  const want = new Set(preload(cfg));
  const out = new Set<string>();
  let checked = 0;
  for (const seed of tries) {
    if (checked >= 3) break;
    let both;
    try { both = SETTINGS.map((d) => [d, direct ? (generateStage({ ...cfg }, d) as ReturnType<typeof buildStage>) : finish(id, buildStage(id, seed, d), d)] as const); } catch (e) { if (listed.length || direct) out.add(`(${direct ? "the hand-made build" : "listed seed"} ${seed} threw: ${String((e as Error).message).slice(0, 80)})`); continue; }
    checked++;
    // (every key the built roll draws, read as stageSheets.test.ts reads it: src/game/stageDrawKeys.ts; ENG-36R: foe: and props2 alone let
    //  3-6's w3-caps through)
    for (const [d, st] of both) {
      const caps = cfg.worldIndex === 3 && !cfg.secret && drawsCapsSheet(st as never, cfg.travel) ? ['w3-caps'] : [];
      for (const k of [...stageDrawKeys(st as never), ...caps]) if (!want.has(k)) out.add(`${k} (seed ${seed} ${d})`);
    }
  }
  if (!checked) out.add(`(no seed of ${tries[0]}-${tries[tries.length - 1]} builds on both settings: its sheets are unchecked)`);
  return [...out];
}

/** the shipped inputs */
export function realInputs(): RegistryInputs {
  const lv = levels();
  return {
    stages: Object.keys(STAGE_TABLE),
    row: (id) => (Object.hasOwn(STAGE_TABLE, id) ? STAGE_TABLE[id] : undefined),
    hasKit: (id) => typeof listedStage(id)?.kit === 'function',
    config: (id) => lv.find((l) => l.id === id),
    routed: (id) => { const c = lv.find((l) => l.id === id); return !!c && builtOnGen2(c); },
    attempts: LEVEL_ATTEMPTS,
    scenarios: readJson('tools/perf/limits.json').scenarios,
    lists: Object.keys(PROVEN_INDEX),
    judged: JUDGED,
    flown: FLOWN_ARCS,
    sheetMisses: (id) => realSheetMisses(id),
    direct: Object.keys(HAND_MADE),
    gatesYml: fs.readFileSync(path.join(root, '.github/workflows/gates.yml'), 'utf8'),
  };
}

/** the loop gates.yml runs: seedlist --check over every stage this tool lists (`--lists`) */
export const CI_LOOP = 'tools/engine/registrycheck.ts --lists';
/** does CI check this stage's list: a `seedlist.ts <id> --check` line, or the loop over `--lists` that also runs `seedlist.ts ... --check` */
export function ciChecks(yml: string, id: string): boolean {
  const lines = yml.split('\n').filter((l) => /^\s*-?\s*run:/.test(l) && !/^\s*#/.test(l));
  return lines.some((l) => (l.includes(CI_LOOP) && /seedlist\.ts\s+\S+\s+--check/.test(l)) || new RegExp(`seedlist\\.ts\\s+${id.replace(/[-]/g, '\\-')}\\s+--check`).test(l));
}

/** at most this many proven lists in one CI seed-list job: a list's --check takes ~2 min (0.9.9: 10 lists ~21 min in one job), so a
 *  shard of 4 runs ~9-10 min with its install, inside the ~15 min a gate job may take (R-165.278) */
export const SHARD_LISTS = 4;
/**
 * Each list's `seedlist.ts <id> --check` time on a GitHub runner, in minutes: the shards are balanced by TIME, not by seed count (R-165.352;
 * REL-31, the lead's ruling 12-05). Measured from the '== <id>' and 'PASS' log lines of the seedlists jobs of candidate run 47558867538
 * (release-0.10.6, 12-05, shards 2-5); 1-1, 2-1 and 2-6, which that run did not reach, from main's deploy run 46190342997 (0.10.5).
 * 3-1: 73, measured on record run 47565268323 (12-05: its list check alone 72.1 min, the job 73.0); run 47558867538 had cut it at 35.3.
 * Checked in 4 parts on candidate run 47710567752 (ENG-SPLIT31, 12-06) they took 18.4 + 24.1 + 18.4 + 13.4 = 74.3 min: 73 stands.
 * 1-4: 3.0 and 2-4: 11.1, from that same run's shard 6 (they were 1.8 and 6.8): 1-1 and 1-9 beside them in that job ran at the minutes
 * here (4.0 and 3.2), so the runner was no slower; with the old two the shard held 21.3 min of lists against 15.5 planned.
 * ANEW 12-31 (REL-52), all of them: the green run 53002542903 (0.10.32) by the same log lines, where 3-1's four parts took 26.3, 27.2, 29.0
 * and 27.2 min (109.7, not 73) and 1-6 19.3; and on top of it what `--check` asks since 0.10.33, each seed's kept start beside its long one
 * (keptCheck.ts), timed on four seeds a list on REL-52's machine: 1-6 10.1 min, 2-1 8.9, 3-1 13.1, the others 0.5 to 3.4. In the old
 * plan 1-6's job would have had 41 min of its 50 on that run's machine, and none left on a slow one.
 * A list not here weighs DEFAULT_LIST_MINUTES; re-measure from a run's seedlists logs when a list is added or rebuilt.
 */
export const CI_LIST_MINUTES: Readonly<Record<string, number>> = {
  '1-1': 6.0, '1-2': 2.2, '1-3': 1.9, '1-4': 6.4, '1-5': 4.7, '1-6': 29.4, '1-7': 8.4, '1-8': 2.0, '1-9': 5.4,
  '2-1': 16.1, '2-2': 1.2, '2-3': 1.0, '2-4': 11.3, '2-5': 1.4, '2-6': 2.2, '2-7': 1.4, '2-9': 2.0,
  '3-1': 123,
};
/** a list with no measured time: the mean of a list's check measured 11-28 (methods/gates.md, gate 8) */
export const DEFAULT_LIST_MINUTES = 2.4;
/** a list, or a part of one, this slow (minutes) checks in a shard of its own, so no other list waits behind it (3-1, 12-05: 35+ min alone) */
export const LONE_LIST_MINUTES = 20;
/** a list's weight in the shard plan: its measured CI minutes */
export const listMinutes = (id: string): number => CI_LIST_MINUTES[id] ?? DEFAULT_LIST_MINUTES;
/** how many seed-list jobs CI runs for these lists: SHARD_LISTS a job, plus a job of its own for each list of LONE_LIST_MINUTES or more.
 *  Given only a count, the plain SHARD_LISTS rule (no list is known to be slow) */
export function shardCount(lists: number | ReadonlyArray<{ id: string }>, minutes: (id: string) => number = listMinutes): number {
  if (typeof lists === 'number') return Math.max(1, Math.ceil(lists / SHARD_LISTS));
  const lone = lists.filter((l) => minutes(l.id) >= LONE_LIST_MINUTES).length;
  return Math.max(1, lone + Math.ceil((lists.length - lone) / SHARD_LISTS));
}
/** the lists split into `of` shards: every list in exactly one, at most SHARD_LISTS a shard (when of >= shardCount), balanced by CI minutes
 *  (the slowest list first onto the lightest shard with room; ties by seed count, then by id), so the result is the same everywhere.
 *  A list of LONE_LIST_MINUTES or more takes a shard ALONE whenever the other lists still fill the other shards (one each at least,
 *  SHARD_LISTS at most); else it is placed like any other */
export function shardLists(lists: Array<{ id: string; n: number }>, of: number, minutes: (id: string) => number = listMinutes): string[][] {
  const cap = Math.max(SHARD_LISTS, Math.ceil(lists.length / of));
  const out: string[][] = Array.from({ length: of }, () => []);
  const load = new Array(of).fill(0);
  const sorted = [...lists].sort((a, b) => minutes(b.id) - minutes(a.id) || b.n - a.n || a.id.localeCompare(b.id));
  const heavy = sorted.filter((l) => minutes(l.id) >= LONE_LIST_MINUTES);
  const rest = lists.length - heavy.length;
  const alone = heavy.length > 0 && of - heavy.length >= 1 && rest >= of - heavy.length && rest <= (of - heavy.length) * cap ? heavy.length : 0;
  heavy.slice(0, alone).forEach((l, i) => { out[i].push(l.id); load[i] = Infinity; });
  for (const l of sorted.slice(alone)) {
    let best = -1;
    for (let i = alone; i < of; i++) if (out[i].length < cap && (best < 0 || load[i] < load[best])) best = i;
    out[best].push(l.id);
    load[best] += minutes(l.id);
  }
  return out.map((s) => s.sort());
}

/**
 * A seed-list job's measured minutes are at most this (ENG-SPLIT31, 12-06): a list whose check takes longer is checked in PARTS, and no
 * shard of several lines adds up to more. Why 20: the minutes here are a fast GitHub runner's, and the same code has run 38% slower
 * on another (3-1's list: 72.1 min on run 47565268323, 99.3 on run 47573671196), so 20 measured is 27.6 on a slow one, about 29 with the
 * job's install. That leaves room under the 40 min a seed-list job may take (the wait every release and every lane's candidate run
 * pays) for a part whose seeds happen to be the slow ones: a part's minutes are its share of the list's, not measured seed by seed.
 */
export const SHARD_MINUTES = 20;
/** how many parts a list's check runs in: the fewest whose share of its measured minutes is SHARD_MINUTES or less; never more than its seeds */
export const listPartCount = (id: string, n: number, minutes: (id: string) => number = listMinutes): number => Math.max(1, Math.min(n, Math.ceil(minutes(id) / SHARD_MINUTES)));
/** the plan's units: a line for each list (`id`), or for each part of a list planned in parts (`id p/k`: listParts.ts unitLine, the seeds
 *  partIndexes gives it), each with its seed count and its share of the list's measured minutes */
export function planUnits(lists: ReadonlyArray<{ id: string; n: number }>, minutes: (id: string) => number = listMinutes): Array<{ id: string; n: number; minutes: number }> {
  return lists.flatMap((l) => {
    const k = listPartCount(l.id, l.n, minutes);
    if (k === 1) return [{ id: l.id, n: l.n, minutes: minutes(l.id) }];
    return Array.from({ length: k }, (_, j) => ({ id: unitLine(l.id, { i: j + 1, k }), n: partIndexes(l.n, { i: j + 1, k }).length, minutes: minutes(l.id) / k }));
  });
}
/**
 * CI's seed-list plan: each shard's lines (`id`, or `id p/k` for a list checked in parts). The units (planUnits) are placed as lists
 * always were (shardCount, shardLists: SHARD_LISTS a shard, a unit of LONE_LIST_MINUTES or more alone, the rest balanced by minutes);
 * then, while a shard of several lines adds up to over SHARD_MINUTES, one more shard is planned. A unit alone is at most SHARD_MINUTES
 * by its split, so the plan always ends with no shard over the line. The same plan wherever it is asked: --shards counts its shards,
 * --lists --shard i/n prints its i-th.
 */
export function shardPlan(lists: ReadonlyArray<{ id: string; n: number }>, minutes: (id: string) => number = listMinutes): string[][] {
  const units = planUnits(lists, minutes);
  const of = new Map(units.map((u) => [u.id, u.minutes]));
  const m = (line: string): number => of.get(line) ?? DEFAULT_LIST_MINUTES;
  const over = (plan: string[][]) => plan.some((s) => s.length > 1 && s.reduce((t, u) => t + m(u), 0) > SHARD_MINUTES);
  let n = shardCount(units, m);
  let plan = shardLists(units, n, m);
  while (over(plan) && n < units.length) plan = shardLists(units, ++n, m);
  return plan;
}
/** a shard's measured minutes, as the plan weighs its lines */
export function shardMinutes(shard: readonly string[], lists: ReadonlyArray<{ id: string; n: number }>, minutes: (id: string) => number = listMinutes): number {
  const of = new Map(planUnits(lists, minutes).map((u) => [u.id, u.minutes]));
  return shard.reduce((t, u) => t + (of.get(u) ?? DEFAULT_LIST_MINUTES), 0);
}

/** every miss for one stage */
export async function stageMisses(id: string, I: RegistryInputs): Promise<Miss[]> {
  const out: Miss[] = [];
  const miss = (need: Need, line: string) => out.push({ stage: id, need, line });
  const row = I.row(id);
  if (!row) { miss('row', `${id} has no row in src/game/gen2/worlds/stageTable.ts`); return out; }
  if (!I.hasKit(id)) miss('kit', `its row's kit "${String(row.kit)}" is not one src/game/gen2/listed.ts KITS holds`);
  const cfg = I.config(id);
  if (!cfg) miss('config', `src/game/worldsData.ts has no "${id}"`);
  else if (!I.routed(id)) miss('routed', `the game does not build it on gen2 (stageGenerator.ts builtOnGen2): a hand-built plan (protoStage.ts HAND_STAGES) or a secret shadows its row`);
  if (!Object.hasOwn(I.attempts, id)) miss('attempts', `src/game/levelSeeds.ts LEVEL_ATTEMPTS has no "${id}"`);
  if (!I.scenarios.includes(id)) miss('drawcheck', `tools/perf/limits.json "scenarios" does not list "${id}" (drawcheck never plays it; D51)`);
  if (!I.lists.includes(id) && !row.standIn) miss('seeds', `no proven seed list (src/game/gen2/provenIndex.ts; write it: npx tsx tools/engine/seedlist.ts ${id}) and no standIn in its row`);
  const scope = I.judged[id];
  if (!scope) miss('flown', `its row is not judged (no \`judged\` scope): it lays to the unflown reach (reach.unflown). Fly it: FLIGHT_STAGE=${id} npx tsx reference/specs/sims/flight.ts normal all`);
  else {
    const easyMoves = new Set(I.flown.filter((r) => r.scope === 'easy-any').map((r) => r.move));
    const have = new Set(I.flown.filter((r) => r.scope === scope).map((r) => r.move));
    const lacking = [...easyMoves].filter((m) => !have.has(m));
    if (!have.size) miss('flown', `judged on "${scope}" but flownArcs.ts has no row of that scope`);
    else if (lacking.length) miss('flown', `"${scope}" has no flown row for ${lacking.join(', ')} (Easy's rows fly them; flownArcs.ts)`);
  }
  if (cfg) { const s = await I.sheetMisses(id); if (s.length) miss('sheets', `its rolls draw sheets its preload list (stageSheets.ts) lacks: ${s.slice(0, 6).join(', ')}`); }
  return out;
}

/** a hand-made (direct) level's misses: its rolls' sheets in its preload list (stageSheets.ts STAGE_DRAWS) */
export async function directMisses(id: string, I: RegistryInputs): Promise<Miss[]> {
  if (!I.config(id)) return [{ stage: id, need: 'config', line: `src/game/worldsData.ts has no "${id}"` }];
  const s = await I.sheetMisses(id);
  return s.length ? [{ stage: id, need: 'sheets', line: `its builds draw sheets its preload list (stageSheets.ts) lacks: ${s.slice(0, 6).join(', ')}` }] : [];
}

/** every miss in the table, and CI's seed-list check for every list */
export async function allMisses(I: RegistryInputs): Promise<Miss[]> {
  const out: Miss[] = [];
  for (const id of I.stages) out.push(...(await stageMisses(id, I)));
  for (const id of I.direct) if (!I.stages.includes(id)) out.push(...(await directMisses(id, I)));
  for (const id of I.lists) if (!ciChecks(I.gatesYml, id)) out.push({ stage: id, need: 'ci-seedlist', line: `.github/workflows/gates.yml does not run \`seedlist.ts ${id} --check\` (nor the loop over \`${CI_LOOP}\`)` });
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const argv = process.argv.slice(2);
  const lists = Object.entries(PROVEN_INDEX).map(([id, v]) => ({ id, n: v.n }));
  // (the seed-list plan, asked two ways below. A plan that does not check every seed of every list exactly once, or runs a list's
  // whole-list checks in no line or in two, is refused here by name: a job never starts on it)
  const planned = (): string[][] => {
    const plan = shardPlan(lists);
    const bad = planBreaches(plan.flat(), lists);
    if (bad.length) { console.error(`registrycheck: the seed-list plan does not check every seed once\n  ${bad.join('\n  ')}`); process.exit(1); }
    return plan;
  };
  if (argv.includes('--shards')) {
    const plan = planned();
    console.log(JSON.stringify(plan.map((_, i) => i + 1)));
    if (argv.includes('--print')) plan.forEach((s, i) => console.error(`shard ${i + 1}/${plan.length}: ${s.join(', ')} (${shardMinutes(s, lists).toFixed(1)} min measured)`));
    process.exit(0);
  }
  if (argv.includes('--lists') && argv.includes('--shard')) {
    const [i, n] = (argv[argv.indexOf('--shard') + 1] ?? '').split('/').map(Number);
    const plan = planned();
    if (n !== plan.length || !(i >= 1 && i <= n)) { console.error(`registrycheck --shard ${i}/${n}: today's lists make ${plan.length} shards`); process.exit(1); }
    const mine = plan[i - 1];
    if (!mine.length) { console.error(`registrycheck --shard ${i}/${n}: empty`); process.exit(1); }
    for (const line of mine) console.log(line);
    process.exit(0);
  }
  if (argv.includes('--lists')) { for (const id of Object.keys(PROVEN_INDEX)) console.log(id); process.exit(0); }
  const I = realInputs();
  const one = argv.includes('--stage') ? argv[argv.indexOf('--stage') + 1] : undefined;
  if (one) {
    const ms = I.direct.includes(one) && !I.stages.includes(one) ? await directMisses(one, I) : await stageMisses(one, I);
    if (I.lists.includes(one) && !ciChecks(I.gatesYml, one)) ms.push({ stage: one, need: 'ci-seedlist', line: `gates.yml does not check its list` });
    console.log(ms.length ? `registrycheck ${one}: ${ms.length} missing\n${ms.map((x) => `  ${x.need.padEnd(11)} ${x.line}`).join('\n')}` : I.direct.includes(one) && !I.stages.includes(one) ? `registrycheck ${one}: a hand-made level, its sheets registered (its preload row covers both settings' builds)` : `registrycheck ${one}: registered everywhere (${NEEDS.join(', ')})`);
    process.exit(ms.length ? 1 : 0);
  }
  const t0 = Date.now();
  const fail = (await allMisses(I)).map((x) => `${x.stage} ${x.need}: ${x.line}`);
  console.log(fail.length ? `registrycheck: FAIL\n  ${fail.join('\n  ')}` : `registrycheck: PASS (${I.stages.length} stages: ${I.stages.join(', ')}, each registered everywhere; ${I.direct.length} hand-made levels' sheets: ${I.direct.join(', ')}; ${I.lists.length} lists checked in CI; ${Math.round((Date.now() - t0) / 1000)} s)`);
  process.exit(fail.length ? 1 : 0);
}
