/**
 * Two of gen2 1-1's player promises, judged on a built stage, so the proven list holds only rolls that keep them (the lead, 11-06, the
 * 0.9.5 release rulings: "any roll with an unmarked floorless gap is dropped from the proven list"; "no new todo: the double-teach promise
 * goes into the proven-list filter"). Used by tools/engine/seedlist.ts (the build and its --check) and the tests:
 *   - floorlessGaps: an unmarked floorless gap World 1 reads as water (w1Pits.ts findW1Pits), outside any soft heartFalls zone (a soft
 *     level gap puts him back on the take-off and draws a painted pit floor): a fall nothing warns about;
 *   - doubleAfterTeach: right after the double's teach node, a gap only the second jump crosses, with safe ground or a soft zone under it.
 * R-165.61 (ADR-001 decision 8): both are entries of ONE PromiseRegistry (PROMISES_11), read by the pipeline's verdicts (verdicts.ts
 * judgeRoll, which seedList.ts and the seed list tool read): its `settings` say where each is judged, never a substring of its line. "Only
 * the second jump crosses" is judged on the flown arcs (reach.ts): one jump at its best fails (any timing, hold), a double flick from 70 px
 * crosses.
 */
import { jumpOK } from '../levelCheck.ts';
import { findW1Pits } from '../w1Pits.ts';
import type { Platform } from '../types.ts';
import type { Difficulty } from '../difficulty.ts';
import { BODY_H, CHAIN_BANDS, bandHi, lesserArcs, linkArcs } from './reach.ts';
import { deadZones, purposelessBounces, type LandPickup } from './landings.ts';
import type { JudgedStage, PromiseDef, PromiseRegistry, Verdict } from './verdicts.types.ts';
import { routeAt, type Route } from './tower.ts';

type Zone = { x0: number; x1: number; soft?: boolean };
/** the stage `promiseBreaches11` reads as (this file's direct reader is 1-1's own, by name); the REGISTRY names no stage */
const ONE_ONE = '1-1';
interface Built { platforms: Platform[]; collectibles?: LandPickup[]; heartFalls?: Zone[]; waterY?: number; config: { levelHeight: number }; spawnX?: number; gen2?: { nodes?: Array<{ token: string; x0: number }>; brief?: { teaches?: string[] }; hurt?: { lesson: string; clearStart: number; shown?: number; show?: { x0: number; x1: number; y: number } }; tower?: { route: Route } } }

/** the narrowest slot he can fall into (the Critic, E0a attempt 2: seed 323 Normal's 23 px slot is no drop; his body is about 32 px) */
export const BODY_W = { px: 32, source: 'the Critic, E0a attempt 2 (seed 323 Normal x27200..27273)' } as const;

/**
 * World 1's floorless slots he can really fall into (w1Pits 'fall' gaps; the lead's ruling, 11-11, on the Critic's flight). A piece over
 * the slot closes the part it covers unless he can get under it: from EITHER lip, its underside at least his body's 48 px (reach.ts
 * BODY_H) over that lip's top, or from a floor inside the slot more than 10 px under it and under it in x (seed 172: catch bough 149, top 928, lies under the 838 deck;
 * a floor beside the piece is no way under it: POLISH-5, seed 323). A
 * piece at lip level (top within 10 px) or plugging it closes it. Then the widest part left open: under BODY_W, his body cannot drop
 * through, no fall (seed 323: branch 128 leaves 23 px); BODY_W or wider, a fall.
 */
export function realFalls(platforms: readonly Platform[]): ReturnType<typeof findW1Pits> {
  return findW1Pits(platforms).filter((q) => {
    if (q.kind !== 'fall') return false;
    const solid = platforms.filter((p) => p.type === 'solid' && !p.broken && p.x < q.x1 && p.x + p.width > q.x0);
    const edge = platforms.filter((p) => p.type === 'solid' && (Math.abs(p.x + p.width - q.x0) <= 2 || Math.abs(p.x - q.x1) <= 2)).map((p) => p.y);
    // (he passes under a piece from a lip whose top stands BODY_H.px or more below its underside; or from a floor inside the slot more
    // than 10 px under its top AND under it (their spans overlap): a floor BESIDE the piece is no way under it (POLISH-5, seed 323: log
    // 127 lies right of branch 128 across a 23 px slot, so it never opened 128). The Critic, fc1efb3b: from EITHER lip, never only the higher one)
    const lips = [q.top, ...edge];
    const under = (f: Platform, p: Platform) => f.x < p.x + p.width && f.x + f.width > p.x;
    const passUnder = (p: Platform) => lips.some((L) => p.y + p.height <= L - BODY_H.px) || solid.some((f) => f !== p && f.y > p.y + 10 && under(f, p));
    const cov = solid.filter((p) => !passUnder(p)).map((p) => [Math.max(q.x0, p.x), Math.min(q.x1, p.x + p.width)] as const).sort((a, b) => a[0] - b[0]);
    let at = q.x0, open = 0;
    for (const [a, b] of cov) { open = Math.max(open, a - at); at = Math.max(at, b); }
    open = Math.max(open, q.x1 - at);
    return open >= BODY_W.px;
  });
}

/** the unmarked floorless gaps outside a soft zone (x0..x1 each). Water is marked by its painted water (ENGINE-WORTHY 1, the lead's ruling
 *  11-14): a gap the stage laid AS water (a fall of kind 'water': a section's `water` gap, World 2's deep river, World 6's creek) or inside a
 *  river (RiverZone, a log river's water) is no unmarked gap. World 1's floorless gap the painter reads as water is still one */
export function floorlessGaps(st: Pick<Built, 'platforms' | 'heartFalls'>): Array<[number, number]> {
  const soft = (st.heartFalls ?? []).filter((z) => z.soft);
  const w = st as { rivers?: ReadonlyArray<{ x0: number; x1: number }>; gen2?: { falls?: ReadonlyArray<{ x0: number; x1: number; kind: string }> } };
  const wet = [...(w.rivers ?? []), ...(w.gen2?.falls ?? []).filter((f) => f.kind === 'water')];
  const inside = (q: { x0: number; x1: number }, z: { x0: number; x1: number }) => q.x0 >= z.x0 - 4 && q.x1 <= z.x1 + 4;
  return realFalls(st.platforms).filter((q) => !q.drop && !soft.some((z) => inside(q, z)) && !wet.some((z) => inside(q, z))).map((q) => [q.x0, q.x1]);
}

/** from `tip` on, the first gap within 1,500 px one jump at its best can't cross and a double flick can (reach.ts, flown, `setting`);
 *  safe: ground under it or a soft zone over it */
export function doubleGap(platforms: Platform[], tip: number, death: number, zones: readonly Zone[] = [], setting: Difficulty, stageId: string): { a: Platform; b: Platform; safe: boolean } | undefined {
  const lesser = lesserArcs(setting, stageId), taught = linkArcs(setting, stageId);
  const way: Platform[] = [];
  for (const p of platforms.filter((q) => q.type === 'solid' && q.x + q.width > tip).sort((a, b) => a.x - b.x)) {
    if (way.length && p.y > way[way.length - 1].y + 80) continue;
    way.push(p);
  }
  for (let i = 0; i + 1 < way.length; i++) {
    const [a, b] = [way[i], way[i + 1]];
    if (b.x - (a.x + a.width) < 40 || b.x > tip + 1500) continue;
    if (jumpOK(a, b, false, lesser).ok || !jumpOK(a, b, true, taught).ok) continue;
    const mid = (a.x + a.width + b.x) / 2;
    return { a, b, safe: zones.some((z) => z.soft && mid >= z.x0 && mid <= z.x1) || platforms.some((p) => p !== a && p !== b && p.x <= mid && p.x + p.width >= mid && p.y > Math.max(a.y, b.y) && p.y < death) };
  }
  return undefined;
}

/** the double-teach promise: its breach by name and line, or null when kept */
export function doubleAfterTeach(st: Built, setting: Difficulty, stageId: string): { id: 'teach.double-no-gap-after' | 'teach.double-gap-unsafe'; line: string; x0: number; x1: number } | null {
  const teach = (st.gen2?.nodes ?? []).find((n) => /^T\w*2/.test(n.token));
  if (!teach) return { id: 'teach.double-no-gap-after', line: 'no double teach node', x0: 0, x1: 0 };
  const g = doubleGap(st.platforms, teach.x0, st.waterY ?? st.config.levelHeight, st.heartFalls ?? [], setting, stageId);
  if (!g) return { id: 'teach.double-no-gap-after', line: `no gap only the second jump crosses within 1,500 px of the teach (x ${Math.round(teach.x0)})`, x0: Math.round(teach.x0), x1: Math.round(teach.x0 + 1500) };
  if (!g.safe) return { id: 'teach.double-gap-unsafe', line: `nothing under the double gap at ${Math.round(g.a.x + g.a.width)}`, x0: Math.round(g.a.x + g.a.width), x1: Math.round(g.b.x) };
  return null;
}

/** what a promise reads: the judged stage and the built stage it came from */
type WithBuilt = JudgedStage & { built?: Built };
const builtOf = (st: JudgedStage): Built => {
  const b = (st as WithBuilt).built;
  if (!b) throw new Error(`promises11: ${st.stageId} ${st.setting} was judged without its built stage`);
  return b;
};
// (packet E12 item 3: the double's promises run on a judged stage whose BRIEF teaches the double, GraphBrief.teaches; 1-1's does)
const teachPromise = (id: 'teach.double-no-gap-after' | 'teach.double-gap-unsafe'): PromiseDef => ({
  id, stages: 'all', settings: ['normal'],
  judge: (st) => { const d = builtOf(st).gen2?.brief?.teaches?.includes('double') ? doubleAfterTeach(builtOf(st), st.setting, st.stageId) : null; return d && d.id === id ? [{ name: id, setting: st.setting, at: { x0: d.x0, x1: d.x1 }, line: d.line }] : []; },
});

/** how far before a mount cap (its left edge) the ground he steps or hops onto it from may end (px): a run-up hop's reach, well inside a
 *  single flick's 128 px from 70 px back (reach.md §2) */
export const MOUNT_REACH = 120;
/** a cap whose centre is this near past another cap's is that cap's next in a chain, not a mount: chain.md §2, "S 240-270 lands on the
 *  next pillar; S 280 or more falls" (the widest flown cap to cap, past the bands' 225) */
const CHAIN_LINK = Math.max(270, ...CHAIN_BANDS.map((r) => r.s.hi));

/**
 * `chain.mount` (R-165.138, Matt 11-12: tall-stem mushrooms needing a jump to mount): a bounce cap with no cap before it within a chain
 * hop is a mount, stepped or hopped onto from the ground; its top may stand no more than the single-rise band's top (bands.md §2: what a
 * plain hop is asked to climb) over the best ground ending within MOUNT_REACH px before it or under it. No ground there: a pole out of a pit.
 */
export function mountVerdicts(platforms: readonly Platform[], setting: Difficulty): Verdict[] {
  const hop = bandHi('single-rise', setting)!;
  const caps = platforms.filter((q) => q.type === 'bouncy' && !q.broken).sort((a, b) => a.x - b.x);
  const ground = platforms.filter((q) => q.type !== 'bouncy' && !q.broken && !q.soil && q.width > 0);
  const out: Verdict[] = [];
  for (const c of caps) {
    const cx = c.x + c.width / 2;
    if (caps.some((p) => p !== c && p.x + p.width / 2 < cx && cx - (p.x + p.width / 2) <= CHAIN_LINK)) continue;
    const at = { x0: Math.round(c.x), x1: Math.round(c.x + c.width) };
    const from = ground.filter((q) => q.x < c.x + c.width && q.x + q.width >= c.x - MOUNT_REACH && q.y >= c.y - BODY_H.px * 4);
    if (!from.length) {
      out.push({ name: 'chain.mount', setting, at, line: `the bounce cap at x ${at.x0} has no ground within ${MOUNT_REACH} px to step or hop onto it from` });
      continue;
    }
    const best = from.reduce((a, b) => (b.y < a.y ? b : a));
    const rise = Math.round(best.y - c.y);
    if (rise > hop) out.push({ name: 'chain.mount', setting, at, line: `the bounce cap at x ${at.x0} stands ${rise} px over the ground he mounts it from (x ${Math.round(best.x)}..${Math.round(best.x + best.width)}), over a plain hop's ${hop} (single-rise band)` });
  }
  return out;
}

/** the judged stages' promises (1-1's first), ONE definition for the pipeline's verdicts, the seed list and the tests (ADR-001 decision
 *  8): Easy has no double gap (bands.md §2), so the double's promises are judged on Normal only, by `settings`. Every judged stage
 *  (reach.ts JUDGED: the pipeline judges no other) is held to `floor.unmarked` */
export const PROMISES_11: PromiseRegistry = [
  {
    id: 'floor.unmarked', stages: 'all', settings: ['normal', 'easy'],
    judge: (st) => floorlessGaps(builtOf(st)).map(([x0, x1]): Verdict => ({ name: 'floor.unmarked', setting: st.setting, at: { x0: Math.round(x0), x1: Math.round(x1) }, line: `an unmarked floorless gap at x ${Math.round(x0)}..${Math.round(x1)}` })),
  },
  // (R-165.138: a chain's first cap is stepped or hopped onto, never mounted with a jump or a double)
  { id: 'chain.mount', stages: 'all', settings: ['normal', 'easy'], judge: (st) => mountVerdicts(builtOf(st).platforms, st.setting) },
  teachPromise('teach.double-no-gap-after'),
  teachPromise('teach.double-gap-unsafe'),
  {
    // (packet E12 item 2: a hurt floor is shown before it is asked. On the route no hurt drop starts before the END of its lesson's showing
    // piece, and none within the row's clearStart of the spawn; the lesson's own first chain comes after `show` and passes)
    // (ENG-THORN 12-04: on a stage laid as a TOWER both are measured ALONG THE WAY (tower.ts routeAt, what its flags and clock read): x
    // runs both ways there, so by x every hurt drop of a way down narrower than clearStart read "near the spawn" however many storeys down,
    // and one a storey past the showing piece at a smaller x read "before it". A drop starts at its end nearer along the way; the showing
    // piece ends at its end further along. A run's measure is x, exactly as it was)
    id: 'hazard.untaught', stages: 'all', settings: ['normal', 'easy'],
    judge: (st) => {
      const b = builtOf(st), h = b.gen2?.hurt, spawn = b.spawnX ?? 0, out: Verdict[] = [];
      const route = b.gen2?.tower?.route, show = route ? h?.show : undefined;
      const shownAt = route && show ? Math.max(routeAt(route, show.x0, show.y), routeAt(route, show.x1, show.y)) : undefined;
      for (const d of st.drops as ReadonlyArray<{ x0: number; x1: number; lipY: number; ends: { kind: string } }>) {
        if (d.ends.kind !== 'heart') continue;
        const along = route ? Math.round(Math.min(routeAt(route, d.x0, d.lipY), routeAt(route, d.x1, d.lipY))) : undefined;
        const near = !!h && (along !== undefined ? along < h.clearStart : d.x0 < spawn + h.clearStart);
        const early = !h || h.shown === undefined || (along !== undefined ? shownAt === undefined || along < shownAt - 1 : d.x0 < h.shown);
        if (!near && !early) continue;
        const at = { x0: Math.round(d.x0), x1: Math.round(d.x1) };
        const where = along !== undefined
          ? near ? `within ${h!.clearStart} px of the spawn along the way (${along} px along)` : `before the '${h?.lesson}' lesson has shown it (${shownAt === undefined ? 'no showing piece is laid' : `${along} px along the way; its showing piece ends ${Math.round(shownAt)} px along`})`
          : near ? `within ${h!.clearStart} px of the spawn (x ${Math.round(spawn)})` : `before the '${h?.lesson}' lesson has shown it (${h?.shown === undefined ? 'no showing piece is laid' : `its showing piece ends at x ${h.shown}`})`;
        out.push({ name: 'hazard.untaught', setting: st.setting, at, line: `a hurt drop at x ${at.x0}..${at.x1} ${where}` });
      }
      return out;
    },
  },
  {
    // (R-165.124, Matt 11-06 and 11-11, STAGE-RULES §1 "No dead-zone landings": every piece a pickup sits on is reached by a plain
    // walk-off, a full jump or a bounce with margin, the arc uncut; landings.ts, on the engine's flown flights)
    id: 'landing.dead-zone', stages: 'all', settings: ['normal', 'easy'],
    judge: (st) => {
      const b = builtOf(st);
      return deadZones(b.platforms, b.collectibles ?? [], st.setting).map((p): Verdict => ({ name: 'landing.dead-zone', setting: st.setting, at: { x0: Math.round(p.x), x1: Math.round(p.x + p.width) }, line: `a dead-zone landing at x ${Math.round(p.x)}..${Math.round(p.x + p.width)} (top ${Math.round(p.y)}): no walk-off, full jump or bounce reaches it with margin and its arc uncut` }));
    },
  },
  {
    // (R-165.126's bounce part, Matt 11-11: a mushroom only where its bounce leads somewhere worth going; landings.ts)
    id: 'bounce.no-purpose', stages: 'all', settings: ['normal', 'easy'],
    judge: (st) => purposelessBounces(builtOf(st).platforms, builtOf(st).collectibles ?? [], st.setting).map((p): Verdict => ({ name: 'bounce.no-purpose', setting: st.setting, at: { x0: Math.round(p.x), x1: Math.round(p.x + p.width) }, line: `a mushroom at x ${Math.round(p.x)} whose bounce lands nowhere worth going (no higher road, no find, no mushroom that leads to one)` })),
  },
];

/** every promise a roll breaks on `setting`, by its line (empty: kept), from the registry: the ones not judged there are skipped */
export function promiseBreaches11(st: Built, setting: Difficulty = 'normal'): string[] {
  const js = { stageId: ONE_ONE, setting, policy: 'no-lethal', drops: [], asks: [], built: st } as unknown as JudgedStage;
  return PROMISES_11.filter((p) => p.settings.includes(setting)).flatMap((p) => p.judge(js).map((v) => v.line));
}
