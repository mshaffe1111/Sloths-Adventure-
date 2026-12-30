// A rolled stage's proven-seed list (gen2/seedList.ts; the lead, 11-06): build seeds 1, 2, 3, ... on both settings and keep each that lays
// cleanly on both (no gen2.errors), until --count are kept; write them to the stage's own list file, src/game/gen2/proven/seeds-<stage>.ts,
// and its line in src/game/gen2/provenIndex.ts (seedlistFile.ts; R-165.112: a list is its own lazy chunk, never in the main script). Each kept seed's quiet line is
// REPORTED (the lead, 10:35 AM: it binds once FR9's floor data is in, then the list is rebuilt under it): the longest quiet stretch on
// Normal (era route + deadTime), the goal run-out excluded by name ('goal run-out, outro': the supervisor's ruling), and the outro's
// length printed so a run-out that grows into a padded walk shows.
//   npx tsx tools/engine/seedlist.ts 1-1 [--count 300]     write the list
//   npx tsx tools/engine/seedlist.ts 1-1 --check            every listed seed still clean on both settings; at least SEED_LIST_MIN; exit 1 if not
//   npx tsx tools/engine/seedlist.ts 1-1 --check --part 2/3 the same check on part 2 of 3 of its seeds (listParts.ts: every 3rd seed, from the
//                                                           2nd); the whole-list checks run in part 1; with --dry, the part's seeds, unchecked
//   npx tsx tools/engine/seedlist.ts 1-1 --merge c.json --in-order --part p.json   (one of N in parallel: each seed of c laid and filtered)
//   npx tsx tools/engine/seedlist.ts 1-1 --combine p0.json,p1.json,order.json       the list from those parts, in order's order
//   npx tsx tools/engine/seedlist.ts 1-4 --fill 26,45 --with p.json,order.json        those layout variants filled IN PLACE from order's first seeds
import fs from 'node:fs';
import '../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import { buildGen2Stage } from '../../src/game/gen2/pipeline.ts';
import { listedStage, playFinish } from '../../src/game/gen2/listed.ts';
import { judgedOnArcs } from '../../src/game/gen2/reach.ts';
import { searchYield } from './yield.ts';
import { asPlayedBreaches, listJudge } from './listRules.ts';
import { hasSeedList, listVersion, loadSeedList, packPlan, provenList, provenPlan, seedListError, provenSeeds, QUIET_MAX, seedListBreaches, SEED_LIST_MIN, stageParts } from '../../src/game/gen2/seedList.ts';
import { PROVEN_INDEX } from '../../src/game/gen2/provenIndex.ts';
import { loadInventory } from '../../src/game/art/inventory.ts';
import { fillSlots, listFile, variantIndex, writeSeedList, type ProvenCandidate } from './seedlistFile.ts';
import { firstRunVerdicts } from '../../src/game/gen2/verdicts.ts';
import type { FirstRunLayout } from '../../src/game/gen2/verdicts.types.ts';
import { createHash } from 'node:crypto';
import { finishVerdict, probesFinish, type FinishVerdict } from './finishProbe.ts';
import { listKeep } from './listKeep.ts';
import { keptSeed, stampBreach } from './keptCheck.ts';
import { checksWhole, parsePart, partIndexes, wholeListLines } from './listParts.ts';

const id = process.argv[2];
const arg = (k: string, d: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
// (the stage's row in the ONE listed-stage table, packet E12 item 1: its kit, and what is its alone as fields; no stage id lives here)
const row = listedStage(id);
if (!row) { console.error(`seedlist: no listed stage "${id}" (src/game/gen2/listed.ts)`); process.exit(2); }
const kit = row.kit;
const cfg = generateAllLevels().find((l) => l.id === id)!;

// (the quiet line is the search's own rule here, R-165.120: a roll over it is repaired or rolled again, never only thrown away; the
// list's check asks the same search, so a seed's replay is still its search)
// (judged on the roll as Play finishes it, the row's own finish, listed.ts playFinish: a chase's hazards a finish lays are beats, ENG-CL (7))
// (and the ONE finish every rule here judges: the row's whole one, World 1's (its squirrels when the row says) then the kit's own. ENG-DR
// (1): the help-room rule and the squirrels ran World 1's alone, so a seed whose own finish (finish14, finish17, finish18) throws on a
// setting, a stage that does not load on a phone, could be listed. The search holds a roll to it on each setting: listRules.ts listJudge)
const played = (st: ReturnType<typeof buildGen2Stage>, d: 'normal' | 'easy') => playFinish(row, st, d);
const also = listJudge(cfg, played, QUIET_MAX, kit);
if (process.argv.includes('--check')) {
  // (--part i/k, ENG-SPLIT31: a slow list's check in k parts, one a CI job (registrycheck.ts planUnits). A part checks ITS seeds, `mine`,
  // by every per-seed rule below, unchanged; the whole-list checks, `whole`, run once, in part 1 (listParts.ts checksWhole). With no
  // --part, `mine` is every seed and `whole` is true: the one whole check. A --part that is not i/k is refused, never read as no part)
  const part = process.argv.includes('--part') ? parsePart(arg('--part', '')) : undefined;
  if (part === null) { console.error(`seedlist: --part wants i/k with 1 <= i <= k, got "${arg('--part', '')}"`); process.exit(2); }
  const tag = part ? ` part ${part.i}/${part.k}` : '';
  const whole = checksWhole(part);
  // (the list is its own file, loaded as the game loads it, seedList.ts loadSeedList: a file the index names that does not load, or is not
  // the one the index names, fails here by name, in every part: a part reads its seeds from it. A listed stage with no list yet, no line in
  // the index, goes on to the breaches below and fails there by name: 0 proven seeds. Writing a list, below, needs no old list)
  if (hasSeedList(id) && !(await loadSeedList(id))) { console.log(`seedlist ${id}${tag}: FAIL\n  the list did not load: ${seedListError(id)}`); process.exit(1); }
  const L = provenList(id);
  const all = provenSeeds(id);
  const at = partIndexes(all.length, part);
  const mine = at.map((j) => all[j]);
  // (a part that holds no seed checks nothing: the plan that asked for it is stale, k over the list's length. Never a pass)
  if (part && !mine.length) { console.log(`seedlist ${id}${tag}: FAIL\n  the part holds no seed (the list has ${all.length}): the plan is stale`); process.exit(1); }
  if (process.argv.includes('--dry')) { console.log(`seedlist ${id}${tag}: would check ${mine.length} of ${all.length} seeds (whole-list checks: ${whole ? 'yes' : 'no, in part 1'}): ${mine.join(' ')}`); process.exit(0); }
  // (ONCE per list: its length and a repeat, on ALL its seeds. Then each of `mine` on both settings, its replay against its search:
  // seedListBreaches with its own length rule off (min 0: the length is the whole list's, judged in the line above) and each seed's own
  // packed plan beside it (plans[i] is seeds[i]'s))
  const b = whole ? wholeListLines(id, all, SEED_LIST_MIN) : [];
  b.push(...seedListBreaches(cfg, kit, mine, 0, L ? { dict: L.dict, plans: at.map((j) => L.plans[j]) } : undefined, also));
  // (each listed seed AS PLAY BUILDS IT, on each setting (D19): a finish that throws refused by name, ENG-DR (1); the quiet line on
  // Normal, room for help on each setting and the dressing rows its finish lays (by inventory id, at scale) judged on the rest:
  // listRules.ts asPlayedBreaches)
  b.push(...asPlayedBreaches(cfg, kit, mine, played, QUIET_MAX, await loadInventory(cfg.worldIndex)));
  // (R-165.662, the finish probe: each listed seed AS PLAY BUILDS IT, on the real engine from the start, on each setting: a roll with no
  // way to the exit, even with the climb down, is refused by name; its closed floors left only by a climb down are a count line)
  if (probesFinish(cfg)) b.push(...finishLines([...mine], (seed) => provenPlan(id, seed), tag));
  // (ONCE per list, the rest of the whole-list checks: a plan for every seed; the index, all the main script holds of the list, names
  // this very list, its count and its version; the fixed first run against its lock, ADR-002)
  if (whole) {
    if (L && L.plans.length !== L.seeds.length) b.push(`${id}: ${L.seeds.length} seeds but ${L.plans.length} plans`);
    const ix = PROVEN_INDEX[id];
    if (L && (!ix || ix.n !== L.seeds.length || ix.version !== listVersion(L))) b.push(`${id}: provenIndex.ts says ${ix?.n} seeds, version ${ix?.version}; the list file holds ${L.seeds.length}, version ${listVersion(L)}: rebuild the list`);
  }
  // (R-165.61: how many listed seeds the verdicts refuse, by name, on either setting: a count line, of this part's seeds)
  if (judgedOnArcs(id)) {
    const by = new Map<string, number>();
    let refused = 0;
    for (const seed of mine) {
      const n = new Set<string>();
      for (const difficulty of ['normal', 'easy'] as const) { const v = buildGen2Stage({ config: cfg, kit: kit(), seed, difficulty, also }).gen2.verdicts?.[difficulty]; if (v && !v.accepted) for (const f of v.failed) n.add(f.name); }
      if (n.size) refused++;
      for (const x of n) by.set(x, (by.get(x) ?? 0) + 1);
    }
    console.log(`seedlist ${id}${tag}: the verdicts refuse ${refused} of ${mine.length} listed seeds${by.size ? `; seeds refused by each name: ${[...by].sort((a, c) => c[1] - a[1]).map(([k, c]) => `${k} ${c}`).join(', ')}` : ''}`);
  }
  // (the stamp and what the list keeps of its plans' check, kept.ts: the stamp once, then each of `mine`, the short way Play takes beside the
  // long way, alike in every part on both settings: keptCheck.ts)
  if (whole) { const stale = stampBreach(id); if (stale) b.push(stale); }
  at.forEach((j) => { const k = L?.kept?.[j]; if (k !== undefined) b.push(...keptSeed(id, all[j], k ?? undefined).bad); });
  if (whole && row.firstRun) b.push(...await firstRunBreaches());
  // (a line two rules give in the same words, a repeat inside a part and on the whole list, is said once)
  const lines = [...new Set(b)];
  const pass = part ? `${mine.length} of ${all.length} seeds, each clean on both settings; the whole-list checks ${whole ? 'ran here' : 'run in part 1'}` : `${all.length} seeds, each clean on both settings`;
  console.log(lines.length ? `seedlist ${id}${tag}: FAIL\n  ${lines.slice(0, 20).join('\n  ')}` : `seedlist ${id}${tag}: PASS (${pass})`);
  process.exit(lines.length ? 1 : 0);
}

/** a listed stage's fixed first run (its row says `firstRun`; today 1-1's: ADR-002; src/game/gen2/firstRun11.ts, C1's file): its layout built on both settings against its lock
 *  (seedList.ts stageParts, hashed), each drift by name (verdicts.ts firstRunVerdicts); none until the file exists */
async function firstRunBreaches(): Promise<string[]> {
  const file = new URL('../../src/game/gen2/firstRun11.ts', import.meta.url);
  if (!fs.existsSync(file)) { console.log(`seedlist ${id}: no first-run layout yet (src/game/gen2/firstRun11.ts, C1): first-run.drift not judged`); return []; }
  const mod = (await import(file.href)) as { FIRST_RUN_11?: FirstRunLayout };
  const L = mod.FIRST_RUN_11;
  if (!L) return [`${id}: firstRun11.ts exports no FIRST_RUN_11`];
  const built: Partial<Record<'normal' | 'easy', string>> = {};
  for (const difficulty of ['normal', 'easy'] as const) {
    const st = buildGen2Stage({ config: cfg, kit: kit(), seed: L.seed, difficulty, replay: { seed: L.seed, plan: L.plan, rerolls: L.rerolls, foes: L.foes } });
    built[difficulty] = createHash('sha256').update(JSON.stringify(stageParts(st))).digest('hex').slice(0, 16);
    const v = st.gen2.verdicts?.[difficulty];
    if (v && !v.accepted) return [`${id} first run (seed ${L.seed}) ${difficulty}: verdict ${v.failed[0].name}: ${v.failed[0].line}`];
  }
  return firstRunVerdicts(L, built).map((v) => `${id} ${v.name}: ${v.line}`);
}



// (--fill 26,45 --with a.json,...,ORDER.json: the stage's list with those layout VARIANTS filled IN PLACE, the lead's ruling 11-22 (FILL-14):
// a variant as Play and castBots name it (castBots' "seed N out" on a listed stage), resolved to the list index Play draws for it by the
// game's own build (seedlistFile.ts variantIndex: on 1-4, variant 26 is the 27th seed; on 1-1, variant 11 the 11th), takes ORDER's next seed (a JSON seed array: the
// candidates that passed, in order), each proven by a --merge part (the list's own filters, re-laid; no seed laid again here); every other
// index keeps its seed, plan, quiet and outro (seedlistFile.ts fillSlots). A seed of ORDER no part kept, or too few, is refused by name
// and nothing is written. Then --check and the bots on the new list, as for any list)
if (process.argv.includes('--fill')) {
  const variants = arg('--fill', '').split(',').map(Number);
  const files = arg('--with', '').split(',').filter(Boolean);
  if (files.length < 2) { console.error('seedlist: --fill needs --with part.json[,...],order.json'); process.exit(2); }
  const order = JSON.parse(fs.readFileSync(files.pop()!, 'utf8')) as number[];
  const got = new Map<number, ProvenCandidate>();
  for (const f of files) { const P = JSON.parse(fs.readFileSync(f, 'utf8')) as { seeds: number[]; quiet: number[]; outro: number[]; replays: Array<ProvenCandidate['replay']> }; P.seeds.forEach((sd, i) => got.set(sd, { seed: sd, quiet: P.quiet[i], outro: P.outro[i], replay: P.replays[i] })); }
  const use = order.slice(0, variants.length);
  const unproven = use.filter((sd) => !got.has(sd));
  if (unproven.length) { console.log(`seedlist ${id}: FAIL\n  --fill: no part proved seed(s) ${unproven.join(', ')} (lay them with --merge ... --in-order --part first): nothing written`); process.exit(1); }
  if (!(await loadSeedList(id))) { console.log(`seedlist ${id}: FAIL\n  --fill: the list did not load: ${seedListError(id)}`); process.exit(1); }
  const old = provenList(id)!;
  let L: ReturnType<typeof fillSlots>, at: number[];
  try { at = []; for (const v of variants) at.push(await variantIndex(id, v)); L = fillSlots(old, at, use.map((sd) => got.get(sd)!)); } catch (err) { console.log(`seedlist ${id}: FAIL\n  ${(err as Error).message}: nothing written`); process.exit(1); }
  const bytes = writeSeedList(id, L);
  console.log(`seedlist ${id}: filled ${variants.length} variant(s) in place (${bytes} bytes, ${L.seeds.length} seeds, version ${listVersion(L)}): ${variants.map((v, j) => `variant ${v} (index ${at[j]}) ${old.seeds[at[j]]} -> ${use[j]}`).join(', ')}`);
  process.exit(0);
}

/** the finish probe's lines for listed seeds (tools/engine/finishProbe.ts, R-165.662), both settings: each refusal by name, and the
 *  count lines (printed, with the part's `tag` when the check is one part of a list's): how many the probe refused, and how many have
 *  a closed floor whose only way down is a climb down */
function finishLines(seeds: number[], plan: (seed: number) => Parameters<typeof finishVerdict>[1] | undefined, tag = ''): string[] {
  const out: string[] = [];
  const down = { normal: 0, easy: 0 };
  let refused = 0;
  const t0 = Date.now();
  for (const seed of seeds) {
    const r = plan(seed);
    if (!r) { out.push(`${id} seed ${seed}: no proven plan for the finish probe`); continue; }
    let bad = false;
    for (const d of ['normal', 'easy'] as const) {
      const v: FinishVerdict = finishVerdict({ ...cfg, unlocked: true }, r, d);
      for (const l of v.refuse) { out.push(`${id} seed ${seed}: ${l}`); bad = true; }
      if (v.climbDown) down[d]++;
    }
    if (bad) refused++;
  }
  console.log(`seedlist ${id}${tag}: the finish probe (the real engine, from the start, the climb down allowed; R-165.662): ${refused} of ${seeds.length} listed seeds refused ('no way to the exit'), ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  console.log(`seedlist ${id}${tag}: REPORTED, 'a closed floor whose only way down is a climb down': ${down.normal} of ${seeds.length} (normal), ${down.easy} of ${seeds.length} (easy)`);
  return out;
}

// (--combine a.json,b.json,... ORDER.json: the list from --merge parts, in ORDER's order (a JSON seed array), no seed laid again: each part
// holds what its --merge proved per seed (the same filters as a write); a seed of ORDER no part kept is left out, by name)
if (process.argv.includes('--combine')) {
  const files = arg('--combine', '').split(',');
  const order = JSON.parse(fs.readFileSync(files.pop()!, 'utf8')) as number[];
  const got = new Map<number, { quiet: number; outro: number; replay: Parameters<typeof packPlan>[0] }>();
  for (const f of files) { const P = JSON.parse(fs.readFileSync(f, 'utf8')) as { seeds: number[]; quiet: number[]; outro: number[]; replays: Array<Parameters<typeof packPlan>[0]> }; P.seeds.forEach((sd, i) => got.set(sd, { quiet: P.quiet[i], outro: P.outro[i], replay: P.replays[i] })); }
  const L = { dict: [] as string[], seeds: [] as number[], plans: [] as string[], quiet: [] as number[], outro: [] as number[] };
  const left: number[] = [];
  for (const sd of order) { const g = got.get(sd); if (!g) { left.push(sd); continue; } L.seeds.push(sd); L.quiet.push(g.quiet); L.outro.push(g.outro); L.plans.push(packPlan(g.replay, L.dict)); }
  const bytes = writeSeedList(id, L);
  console.log(`seedlist ${id}: combined ${L.seeds.length} of ${order.length} ordered seeds (${bytes} bytes); left out (no part kept them): ${left.length}${left.length ? ` (${left.slice(0, 40).join(', ')}${left.length > 40 ? ', ...' : ''})` : ''}`);
  process.exit(0);
}
const want = Number(arg('--count', String(SEED_LIST_MIN)));
// (--quiet-max S: the quiet line BINDS, the lead 11-06: a seed is kept only when its longest quiet stretch, the outro excluded, is S s or
// less; the count of tries it took is printed)
const quietMax = Number(arg('--quiet-max', String(QUIET_MAX)));
let quietOut = 0;
// (the finish probe's counts, R-165.662: tried seeds it refused; kept seeds with a closed floor left only by a climb down, per setting)
let finishOut = 0;
const climbDowns = { normal: 0, easy: 0 };
const seeds: number[] = [], quiet: number[] = [], outro: number[] = [], plans: string[] = [], dict: string[] = [];
// (each kept seed's proven plan unpacked, for a --part file: --combine writes the list from the parts without laying a seed again)
const replays: unknown[] = [];
let tried = 0;
// (the yield is seen, the lead's ruling on audit B-02: each fresh seed's graph and the lines that refused it, counted by yield.ts)
const rolls: Array<{ graph: string; refused: string[] }> = [];
const refuse = (st: ReturnType<typeof buildGen2Stage>, lines: string[]) => { rolls.push({ graph: st.gen2.graph.id ?? 'spine', refused: lines }); };
// (a roll that THROWS, e.g. a listed stage whose world has no sections for it yet, is a refused seed by name, never the tool's crash)
const lay = (seed: number, difficulty: 'normal' | 'easy') => {
  try { return buildGen2Stage({ config: cfg, kit: kit(), seed, difficulty, also }); } catch (err) { rolls.push({ graph: '(none: the build threw)', refused: [`THREW: ${(err as Error).message}`] }); return null; }
};
const t0 = Date.now();
// (parallel builds, the lead 11-06: --worker i/n tries only seeds where seed % n === i, keeps --count / n of them and writes them to
// --part FILE (no list file), over --from..--to (default 1..count x 200); --merge a.json,b.json,... re-lays every seed of the union (the same filters) and writes the list from them,
// lowest seed first; with --in-order, in the files' own order (to add seeds to a list without moving its entries: a play's layout variant
// N is the list's N-th seed, so the first run, the QA rolls and the bots' calibration stay where they are))
const worker = arg('--worker', ''), part = arg('--part', ''), merge = arg('--merge', '');
const [wi, wn] = worker ? worker.split('/').map(Number) : [0, 1];
const keep = worker ? Math.ceil(want / wn) : want;
const given = merge ? merge.split(',').flatMap((f) => JSON.parse(fs.readFileSync(f, 'utf8')) as number[]) : null;
if (given && new Set(given).size !== given.length) { console.error('seedlist: --merge was given a seed twice'); process.exit(2); }
const only = given && (process.argv.includes('--in-order') ? given : given.sort((a, b) => a - b));
const tries = only ?? function* () { for (let seed = Number(arg('--from', '1')); seed < Number(arg('--to', String(want * 200))); seed++) if (seed % wn === wi) yield seed; }();
for (const seed of tries) { // (1-1's promises and the quiet line keep few rolls, the lead's 0.9.5 rulings)
  if (seeds.length >= keep) break;
  tried++;
  // (THE KEEP RULE is listKeep.ts's, the one libstage reads too: no errors on Normal then Easy, every verdict, room for help, the quiet
  //  line, the finish probe last; each refusal counted here by the name the yield prints)
  const k = listKeep(cfg, played, quietMax, (d) => lay(seed, d));
  if (k.by === 'threw') continue;
  const n = k.n!;
  if (!k.kept) {
    if (k.by === 'quiet line') quietOut++;
    if (k.by === 'finish probe') finishOut++;
    refuse(n, k.lines);
    continue;
  }
  for (const d of ['normal', 'easy'] as const) if (k.climbDown![d]) climbDowns[d]++;
  refuse(n, []);
  seeds.push(seed); quiet.push(k.quiet!.quiet); outro.push(k.quiet!.outro);
  const replay = k.replay!;
  plans.push(packPlan(replay, dict));
  replays.push(replay);
}
function finishCount() {
  return `  the finish probe (R-165.662): ${finishOut} tried seeds refused ('no way to the exit'); REPORTED, 'a closed floor whose only way down is a climb down' on ${climbDowns.normal} of ${seeds.length} kept (normal), ${climbDowns.easy} of ${seeds.length} (easy)`;
}
if (part) {
  // (with --merge, the part carries what each kept seed proved, for --combine; a sweep's part stays the seed list step 3 orders)
  fs.writeFileSync(part, JSON.stringify(only ? { seeds, quiet, outro, replays } : seeds));
  console.log(`seedlist ${id} worker ${worker}: ${seeds.length} kept of ${tried} tried, ${((Date.now() - t0) / 1000).toFixed(0)} s -> ${part}`);
  if (probesFinish(cfg)) console.log(finishCount());
  if (!only && rolls.length) console.log(searchYield(rolls).join('\n'));
  process.exit(0);
}
// (a search that kept nothing writes no list: the stage's world has no rolls that pass yet; the yield lines say which rules refused)
if (!seeds.length) { console.log(`seedlist ${id}: FAIL\n  ${id}: 0 kept of ${tried} tried: no list written\n${searchYield(rolls).join('\n')}`); process.exit(1); }
const bytes = writeSeedList(id, { dict, seeds, plans, quiet, outro });
console.log(`  the list file ${listFile(id)}: ${bytes} bytes, its own chunk (the main script holds only its line in provenIndex.ts)`);
const sorted = [...quiet].sort((a, b) => a - b), med = sorted[Math.floor(sorted.length / 2)] ?? 0;
console.log(`seedlist ${id}: ${seeds.length} proven of ${tried} tried (${((seeds.length / tried) * 100).toFixed(0)}%), ${((Date.now() - t0) / 1000).toFixed(0)} s${Number.isFinite(quietMax) ? `; the quiet line bound at ${quietMax} s: ${quietOut} clean seeds over it left out` : ""}`);
console.log(`  quiet line (REPORTED, outro excluded; binds at FR9): longest ${sorted[sorted.length - 1]} s, median ${med} s, under 4 s on ${quiet.filter((q) => q <= 4).length} of ${seeds.length}`);
console.log(`  outro (goal section): ${Math.min(...outro)}-${Math.max(...outro)} px`);
if (probesFinish(cfg)) console.log(finishCount());
if (!only && rolls.length) console.log(searchYield(rolls).join('\n'));
