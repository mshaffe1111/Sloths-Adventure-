// The seed list's own rules, judged on a bot's route (tools/inspect), so never shipped in the game: the quiet line (seedList.ts QUIET_MAX:
// a listed seed's longest quiet stretch on Normal, the goal run-out excluded). ONE definition for the list builder, its --check and the
// yield probe; `quietJudge` hands it to the search as BuildRequest.also (R-165.120), so a roll is repaired for it, not thrown away.
import { withSetting } from '../../src/game/settingDials.ts';
import { withGoals } from '../../src/game/goals.ts';
import { buildPlayStage, QUIET_MAX, seedListBreaches } from '../../src/game/gen2/seedList.ts';
import { pickRoute } from '../inspect/eraRoll.ts';
import { deadTime, NORMAL_GAP } from '../inspect/analyze.ts';
import { buildGen2Stage, softFallStage } from '../../src/game/gen2/pipeline.ts';
import { UNMENDABLE } from '../../src/game/gen2/tower.ts';
import { roomBreaches } from '../../src/game/gen2/helpRoom.ts';
import { easyStage } from '../../src/game/easyMode.ts';
import type { BuildRequest, Gen2Stage, WorldKit } from '../../src/game/gen2/types.ts';
import { invDressBreaches, type InvDress } from '../../src/game/art/invDress.ts';
import type { Inventory } from '../../src/game/art/inventory.ts';
import { callFaults, lureFaults } from '../../src/game/gen2/lureLay.ts';
import type { LevelConfig } from '../../src/game/types.ts';

/** a roll's finish as Play gives it (listed.ts playFinish, by the stage's row), on a stage it may write onto */
export type RollFinish = (st: Gen2Stage, difficulty: 'normal' | 'easy') => Gen2Stage;

/**
 * the longest quiet stretch on Normal before the goal section's entry (the outro excluded), where its middle lies, and the outro's px.
 * Measured on the roll AS PLAYED when `finish` is given (the row's, listed.ts playFinish): a hazard its finish lays is a beat (ENG-CL (7))
 */
export function quietOf(cfg: LevelConfig, st: Gen2Stage, finish?: RollFinish): { quiet: number; outro: number; x: number } {
  const goal = st.gen2.sections.filter((q) => q.phase === 'goal').pop();
  // (on a copy: withGoals writes the goal numbers onto the stage it is given, and a stage the list's search measured then differed from
  // its own replay on a purge stage, easyGoal/normalGoal/easyToday: seedlist 1-3 --check, P13 11-12. A finish writes onto it too, so it
  // gets a deep copy and the search keeps its own build)
  const played = finish ? finish(structuredClone(st), 'normal') : st;
  const R = pickRoute(cfg.objectiveType, withGoals({ ...played } as never) as never);
  const dn = deadTime(R.used.br.beats, R.used.br.total, NORMAL_GAP, R.used.samples);
  const gx = goal ? goal.x0 : Infinity;
  let worst = 0, x = 0;
  for (const d of dn.list) {
    const lo = Math.min(d.x0, d.x1), hi = Math.max(d.x0, d.x1);
    if (lo >= gx) continue;
    const share = hi > gx ? (gx - lo) / Math.max(1, hi - lo) : 1;
    if (d.counted * share > worst) { worst = d.counted * share; x = (lo + Math.min(hi, gx)) / 2; }
  }
  return { quiet: Math.round(worst * 10) / 10, outro: goal ? Math.round(goal.x1 - goal.x0) : 0, x };
}

/**
 * the quiet line as a rule the search holds a roll to: on Normal, a stretch over `max` s refuses the roll and names the slot it lies in.
 * Judged on the roll as played: the caller passes its row's finish (listed.ts playFinish), so a chase's nuts and fruit a finish lays
 * count (ENG-CL (7), BUILD-18: 1-8's K3 read as 18.2 s of nothing on the bare roll)
 */
export function quietJudge(cfg: LevelConfig, finish?: RollFinish, max: number = QUIET_MAX): NonNullable<BuildRequest['also']> {
  return (st, difficulty) => (difficulty !== 'normal' ? [] : quietLine(st, quietOf(cfg, st, finish), max));
}

/** the quiet line's refusal for a roll measured at `q`, naming the slot (of the roll's own plan) its longest stretch lies in */
function quietLine(st: Gen2Stage, q: { quiet: number; x: number }, max: number): ReturnType<NonNullable<BuildRequest['also']>> {
  if (q.quiet <= max) return [];
  const slot = st.gen2.sections.findIndex((s) => q.x >= s.x0 && q.x <= s.x1);
  return [{ line: `the quiet line: ${q.quiet} s with nothing to do at x ${Math.round(q.x)}, over ${max} s (the goal run-out excluded)`, ...(slot >= 0 ? { slot } : {}) }];
}

/**
 * a roll's finish on one setting, on a copy (the finish writes onto the stage it is given): the line that refuses the roll when the
 * finish THROWS, else undefined. Play runs the row's finish (listed.ts playFinish) with no catch (stageGenerator.ts generateStage), so a
 * finish that throws is a stage that does not load on a phone. ENG-DR (1): the list ran World 1's finish only (w1Finish, a `squirrels`
 * row), so a seed whose own finish (1-4's finish14, 1-7's finish17, 1-8's finish18) throws on a setting could be listed.
 */
export function finishThrow(st: Gen2Stage, difficulty: 'normal' | 'easy', finish: RollFinish): string | undefined {
  try { finish(structuredClone(st), difficulty); return undefined; } catch (err) { return thrown(difficulty, err); }
}
/** the refusal's words for a finish that threw */
const thrown = (difficulty: 'normal' | 'easy', err: unknown) => `the finish throws (${difficulty}): ${(err as Error).message}`;

/**
 * the list's rules as ONE judge the search holds a roll to (BuildRequest.also; seedlist.ts and yield.ts --list): on each setting the
 * roll's finish must not throw (finishThrow: a line with no slot, so the search rolls the stage again, R-165.120), and on Normal the quiet
 * line (quietJudge), measured on the same finish. One finish per setting.
 */
export function listJudge(cfg: LevelConfig, finish: RollFinish, max: number = QUIET_MAX, kit?: () => WorldKit): NonNullable<BuildRequest['also']> {
  return (st, difficulty) => {
    let played: Gen2Stage;
    try { played = finish(structuredClone(st), difficulty); } catch (err) { return [{ line: thrown(difficulty, err) }]; }
    // (each lure post works on an animal that fears it, on each setting: a line with no slot, so the stage is rolled again; VAR-19d;
    // and, given the row's kit, each socket predator stands on its designed piece, R-165.327 seatBreaches)
    const lure = [...lureBreaches(played, difficulty, cfg.worldIndex), ...(kit ? seatBreaches(played, kit(), difficulty) : [])].map((line) => ({ line }));
    // (quietJudge's own rule, on the stage just finished: quietOf with no finish measures the stage it is handed)
    return difficulty !== 'normal' ? lure : [...lure, ...quietLine(st, quietOf(cfg, played), max)];
  };
}

/**
 * Each lure post as played works on an animal that fears it (src/game/gen2/lureLay.ts lureFaults, the engine's own rule, run on the stage
 * the row's finish lays: a post nothing there fears, a post no animal that fears it can be drawn to, an animal that starts inside a
 * post's reach, an animal whose first way is the lure with nothing to lure it to). level.md rule 19, VAR-19d (R-165.312): 1-9's roost
 * beat, a designed stay boa within its roost's reach (w1Arc19.test.ts), was refused by the test on a listed layout (seed 1: a rolled flag
 * on the roost's bough pushed the boa 592 px from the roost) while this judge listed it. `st` is already finished (the caller's copy).
 */
export function lureBreaches(st: Gen2Stage, difficulty: 'normal' | 'easy', world: number): string[] {
  const s = st as unknown as Parameters<typeof lureFaults>[0] & { proto?: { cast?: Parameters<typeof lureFaults>[0]['cast'] } };
  // (and THE CALL's verdict, callFaults: each spore patch has a stone ringing within the bell's reach and sits on a fearing animal's round)
  const st2 = { enemies: s.enemies, platforms: s.platforms, cast: s.proto?.cast as Parameters<typeof callFaults>[0]['cast'] };
  return [...lureFaults(st2, world), ...callFaults(st2, world)].map((l) => `a lure (${difficulty}): ${l}`);
}

/**
 * Each socket predator as played stands on its designed piece (R-165.327, level.md rule 19 generalized; the lead's ruling 11-19): an
 * animal in a section whose enemy sockets name its kind (a socket's `allow`: creature ids or tags, the creature's enemy type) stands on a
 * piece one of those sockets is `on` (the platform tagged `<section>:<piece>`, its middle over the piece's top; judged where the stage as
 * played still names those pieces). VAR-19d found 1-9's
 * read-bare boa (socket b1 on 'b') laid 380 px back on 's1' on a listed layout: a rolled flag on 'b' left its socket no patch, and the
 * node's asked boa was topped up on the section's widest piece instead (pipeline.ts topUp). The placer's own fix is R-165.312.
 */
export function seatBreaches(st: Gen2Stage, kit: WorldKit, difficulty: 'normal' | 'easy'): string[] {
  const M = kit.manifest;
  const out: string[] = [];
  const s = st as unknown as { enemies: Array<{ type: string; x: number; y: number; width: number; height: number }>; platforms: Array<{ x: number; y: number; width: number; tag?: string }> };
  for (const sec of st.gen2?.sections ?? []) {
    const t = M.sections.find((q) => q.id === sec.template);
    if (!t) continue;
    const socks = [...t.sockets, ...(t.subBlocks ?? []).flatMap((b) => b.versions.flatMap((v) => v.sockets ?? []))].filter((k) => k.role === 'enemy');
    if (!socks.length) continue;
    // (the enemy types a socket may hold: the creatures its allow names, by id or tag; none named, every creature of the world)
    const types = (k: (typeof socks)[number]) => new Set(M.creatures.filter((c) => !k.allow?.length || k.allow.includes(c.id) || c.tags?.some((g) => k.allow!.includes(g))).map((c) => c.enemy));
    for (const e of s.enemies) {
      const mid = e.x + e.width / 2;
      if (mid < sec.x0 || mid >= sec.x1) continue;
      const mine = socks.filter((k) => types(k).has(e.type as never));
      if (!mine.length) continue;
      const ons = [...new Set(mine.map((k) => k.on))];
      // (judged only where every piece its sockets name is still tagged on the stage as played: a finish that re-lays the ground (1-3's
      // and 1-5's logs) keeps no piece names, so there the rule cannot see a piece and says nothing, rather than guess)
      if (!ons.every((on) => s.platforms.some((p) => p.tag === `${sec.uid}:${on}`))) continue;
      // (standing on it: the piece's top inside the animal's height, a little either way: a creature's foot line is its own, footY)
      const stands = (p: { y: number }) => p.y >= e.y - 8 && p.y <= e.y + e.height + 8;
      const onIt = ons.some((on) => s.platforms.some((p) => p.tag === `${sec.uid}:${on}` && mid >= p.x && mid <= p.x + p.width && stands(p)));
      if (onIt) continue;
      const under = s.platforms.find((p) => p.tag?.startsWith(`${sec.uid}:`) && mid >= p.x && mid <= p.x + p.width && stands(p));
      out.push(`a predator off its piece (${difficulty}): the ${e.type} at ${Math.round(e.x)} in ${sec.template} stands on ${under ? `'${under.tag!.split(':')[1]}'` : 'no piece of its section'}, its socket${mine.length > 1 ? 's' : ''} ${mine.map((k) => `${k.id} on '${k.on}'`).join(', ')}`);
    }
  }
  return out;
}

/**
 * Room for help (R-165.62's ladder; src/game/gen2/helpRoom.ts, the relay test's (b) rule): on a no-lethal stage (softFallStage, the
 * stages the help ladder serves) every rise of the stage AS PLAYED (its world's finish, its goals, and Easy's own transform on Easy, as
 * the relay test lays it) leaves room for the ladder's stair, or a single jump or a mushroom gives it. A roll with such a rise is refused
 * by name. POLISH-9b (R-165.228, the lead's ruling 8:21 AM 11-14): POLISH-7's relist listed 4 Easy layouts the test refused (33825,
 * 55341, 61613, 28931) because this judge did not ask it. `finish` is the row's (the caller's: seedlist passes listed.ts playFinish).
 */
export function helpRoomBreaches(st: Gen2Stage, difficulty: 'normal' | 'easy', finish: RollFinish = (s) => s): string[] {
  if (!softFallStage(st)) return [];
  // (judged on this setting's dials, settingDials.ts: R-165.251, the list had judged Easy's room on Normal's swing)
  return withSetting(difficulty, () => {
    // (on a copy: the finish and the goals write onto the stage they are given, and the list keeps the search's own build. The finish is
    // the row's whole one on this setting (listed.ts playFinish): ENG-CL found it judged before 1-4's, 1-7's and 1-8's own, ENG-DR (1))
    let played = withGoals(finish(structuredClone(st), difficulty) as never) as unknown as Gen2Stage;
    if (difficulty === 'easy') played = easyStage(played as never) as unknown as Gen2Stage;
    return roomBreaches(played).map((l) => `room for help (${difficulty}): ${l}`);
  });
}

/**
 * Each listed seed AS PLAY BUILDS IT, on each setting (D19: the two calls stageGenerator.ts generateStage makes): its proven plan replayed
 * (seedList.ts buildPlayStage), then the row's whole finish (`finish`: listed.ts playFinish). A finish that throws (a squirrels row's too
 * few spots among them) is a stage that does not load on a phone, refused by name (ENG-DR (1)); on the rest, the quiet line on Normal
 * (at most `max` s, the outro excluded), room for help on each setting (helpRoomBreaches) and, given its world's inventory `inv`, each
 * dressing row the finish lays (art/invDress.ts invDressBreaches: an id the inventory lacks, a piece out of scale with Pokey). seedlist.ts
 * --check's own lines.
 */
export function asPlayedBreaches(cfg: LevelConfig, kit: () => WorldKit, seeds: readonly number[], finish: RollFinish, max: number = QUIET_MAX, inv?: Inventory): string[] {
  const out: string[] = [];
  for (const seed of seeds) for (const difficulty of ['normal', 'easy'] as const) {
    // (finished once, on a copy; every rule below judges that stage as it is, so none finishes it again)
    let played: Gen2Stage;
    try { played = finish(structuredClone(buildPlayStage(cfg, kit(), seed, difficulty)), difficulty); } catch (err) { out.push(`${cfg.id} seed ${seed}: ${thrown(difficulty, err)}`); continue; }
    if (inv) for (const l of invDressBreaches((played as { proto?: { invDress?: InvDress[] } }).proto?.invDress ?? [], inv, cfg.worldIndex)) out.push(`${cfg.id} seed ${seed} ${difficulty}: ${l}`);
    // (the quiet line BINDS, the lead 11-06: every listed seed's longest quiet stretch on Normal, the outro excluded)
    const q = difficulty === 'normal' ? quietOf(cfg, played).quiet : 0;
    if (q > max) out.push(`${cfg.id} seed ${seed}: ${q} s quiet, over the line ${max} s (the outro excluded)`);
    for (const l of helpRoomBreaches(played, difficulty)) out.push(`${cfg.id} seed ${seed}: ${l}`);
    for (const l of lureBreaches(played, difficulty, cfg.worldIndex)) out.push(`${cfg.id} seed ${seed}: ${l}`);
    for (const l of seatBreaches(played, kit(), difficulty)) out.push(`${cfg.id} seed ${seed}: ${l}`);
  }
  return out;
}

/** a listed roll whose build throws on a setting (R-165.690): its seed, the setting, the cause by kind (refusalCause) and the whole line */
export interface ListRefusal { seed: number; difficulty: 'normal' | 'easy'; cause: string; line: string }

/**
 * A refusal's cause by KIND (R-165.690): the words before its numbers. A tower refusal (tower.ts TowerRefusal, or a build's line that
 * carries one: "Normal's plan refused on Easy: tower: unmendable miss: ...") is named from its miss, after the last UNMENDABLE: its
 * segments up to the first that holds a number, or that segment's words before its first number when nothing but "tower" comes before
 * it. Any other throw is its class name and its words up to its first number.
 */
export function refusalCause(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  const at = msg.lastIndexOf(UNMENDABLE);
  const kept: string[] = [];
  for (const seg of (at >= 0 ? msg.slice(at + UNMENDABLE.length) : msg).split(': ')) {
    if (!/\d/.test(seg)) { kept.push(seg); continue; }
    const head = seg.slice(0, seg.search(/\d/)).replace(/\s+(at\s+)?([xy]\s*)?[@(]?\s*$/, '').trim();
    if (head && !kept.some((k) => k !== 'tower')) kept.push(head);
    break;
  }
  const named = err instanceof Error && at < 0 && err.name !== 'Error' ? `${err.name}: ` : '';
  return `${at >= 0 ? 'unmendable miss: ' : named}${kept.join(': ')}`;
}

/**
 * `seedlist --check`'s list pass (R-165.690): seedList.ts seedListBreaches over the listed seeds, as before, when no listed roll throws (the
 * same lines, the same builds). When one throws (a TowerRefusal stopped the whole check at the first, ENG-WALL31-e), every listed seed is
 * judged again one by one: a seed that builds gets its own lines (seedListBreaches on that seed and its plan); one that throws is REFUSED,
 * named on each setting it throws on, by cause, and is a breach line, so the check never passes on a refusal (law 22). The list's two
 * whole-list lines (seedList.ts seedListBreaches' first two) are judged here too on this path, in the same words.
 */
export function listedBreaches(cfg: LevelConfig, kit: () => WorldKit, seeds: readonly number[], min: number, plans: { dict: readonly string[]; plans: readonly string[] } | undefined, also?: BuildRequest['also']): { lines: string[]; refused: ListRefusal[] } {
  try { return { lines: seedListBreaches(cfg, kit, seeds, min, plans, also), refused: [] }; } catch { /* a listed roll threw: each named below */ }
  const lines: string[] = [];
  const refused: ListRefusal[] = [];
  if (seeds.length < min) lines.push(`${cfg.id}: ${seeds.length} proven seeds, under ${min}`);
  if (new Set(seeds).size !== seeds.length) lines.push(`${cfg.id}: a seed is listed twice`);
  seeds.forEach((seed, i) => {
    try { lines.push(...seedListBreaches(cfg, kit, [seed], 0, plans ? { dict: plans.dict, plans: [plans.plans[i]] } : undefined, also)); return; } catch { /* named on each setting below */ }
    const n = refused.length;
    for (const difficulty of ['normal', 'easy'] as const) {
      try { buildGen2Stage({ config: cfg, kit: kit(), seed, difficulty, ...(also ? { also } : {}) }); } catch (err) {
        const line = err instanceof Error ? err.message : String(err);
        refused.push({ seed, difficulty, cause: refusalCause(err), line });
        lines.push(`${cfg.id} seed ${seed} ${difficulty}: refused: ${line}`);
      }
    }
    // (a build that threw in the list's pass but on neither setting alone is still a breach, never a pass)
    if (refused.length === n) lines.push(`${cfg.id} seed ${seed}: its list pass threw, but neither setting's build alone did`);
  });
  return { lines, refused };
}

/** the count line of a list's refused rolls (R-165.690): `refused N of M listed: <cause> x k, ...`, N and k counted by seed; none when none */
export function refusedLine(refused: readonly ListRefusal[], listed: number): string | undefined {
  if (!refused.length) return undefined;
  const by = new Map<string, Set<number>>();
  for (const r of refused) by.set(r.cause, (by.get(r.cause) ?? new Set()).add(r.seed));
  const seeds = new Set(refused.map((r) => r.seed)).size;
  return `refused ${seeds} of ${listed} listed: ${[...by].sort((a, c) => c[1].size - a[1].size).map(([k, s]) => `${k} x ${s.size}`).join(', ')}`;
}
