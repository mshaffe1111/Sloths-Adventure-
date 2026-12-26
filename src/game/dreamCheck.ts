/**
 * THE LEVEL CHECK ON A LEVEL WITH TWO WORLDS ON ONE TREE (dream.ts, 8-2; levelCheck.ts validateStage hands it over; as waysCheck.ts for 7-8's tower). What he stands on asleep is not there awake, so
 * the level is never walked with everything out at once: each world is walked as the engine lets it stand, and a flower is the only way from one to the other.
 *
 *   awake       the boughs of that world, and the tapir's back where it lies down who has just woken there (dream.ts bedAt): under that flower, by a fruit he led it to, or where it slept at first
 *   asleep      the other boughs, and no tapir under his feet
 *   the hill    the beetle's dream: from its flower on to himself, and out only by his own eyelid, up which he is awake for good, and then the door is there
 *
 *   a flower    he takes from a floor he can hop up from (or off) into its reach, and comes out under it in the other world
 *   the door    from the start there is a way to it; and FROM EVERY FLOOR he can come to, in every one of those, there is a way on to it. One where there is none, and the level is red, by name
 *   her rounds  a level of several woods (8-10, monarch.ts): nobody walks from one to the next; she carries him, from any floor he can be beside her from, to where the next begins; in the last wood that is the end
 *   the rest    a petal, a flag or the bell is right when a walk of its own world comes to it; anything else wrong in any walk is wrong
 *
 * What it does NOT judge: time (how long it lies still under him), and that it turns over: those are dream.test.ts's, by hands that play it.
 */
import { besideHer } from './monarch.ts'; // (ENG-W6MUD)
import { fallFault, roundFalls } from './roundFalls.ts';
import { bedAt, DREAM, TAPIR, type DreamLaid, type World } from './dream.ts';
import type { CheckGraph, CheckOptions, CheckResult, WalkUnderSlot } from './levelCheck.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import type { Platform } from './types.ts';

/** what one walk may miss, if another of its world comes to it (as waysCheck.ts) */
const MISSED = /( is out of reach| is not on a reachable platform| never comes onto|^exit platform \S+ is not reachable|^no platform under the exit totem)$/, EXIT = /^exit platform |^no platform under the exit totem/;
/** the walks a level may take. Past it nobody has proven the level */
export const DREAM_WALKS = 400;
/** how low his feet may be as a flower still takes him: a little less than the game allows (px under the place he hangs at), and as wide as half its reach */
const LOW = DREAM.below - 10, HALF = DREAM.near - 15;

/** one way the level stands: which world, where the tapir lies in it, and whether he is awake for good */
interface View { world: World; bed: readonly [number, number] | null; woke: boolean }
type Jump = (a: Platform, b: Platform) => boolean;

export function dreamCheck(stage: GeneratedStage, opts: CheckOptions, check: (st: GeneratedStage, opts: CheckOptions) => CheckResult, jump: Jump, slotsOf: (st: GeneratedStage) => WalkUnderSlot[]): CheckResult {
  const row = stage.dream as DreamLaid, solid = [...row.awake, ...row.both], T = row.tapir, bad: string[] = [];
  const nameOf = (v: View) => `${v.world}${v.bed ? ` ${Math.round(v.bed[0])},${Math.round(v.bed[1])}` : ''}${v.woke ? ' for good' : ''}`, said = (v: View) => (v.world === 'awake' ? `awake${v.woke ? ' for good' : ''}${v.bed ? `, the tapir at ${Math.round(v.bed[0])}` : ''}` : v.world === 'dream' ? 'asleep' : 'on the hill');
  const inWorld = new Map((row.petals ?? []).map(([x, , w]) => [Math.round(x), w]));
  /** the stage as it is in this world: what is not there is not there */
  const stands = (v: View): GeneratedStage => {
    const as = new Map<number, Partial<Platform>>();
    for (const w of ['awake', 'dream', 'hill'] as const) for (const id of row.ids[w]) as.set(id, { broken: w !== v.world });
    if (row.lidId !== null) as.set(row.lidId, { broken: v.world !== 'hill' });
    if (row.tapirId !== null) as.set(row.tapirId, v.bed ? { broken: false, x: v.bed[0] - TAPIR.w / 2, y: v.bed[1] - TAPIR.h } : { broken: true });
    return { ...stage, dream: undefined, platforms: stage.platforms.map((p) => (as.has(p.id) ? { ...p, ...as.get(p.id) } : p)), checkpoints: v.world === 'awake' ? stage.checkpoints : [],
      collectibles: stage.collectibles.filter((c) => (c.type === 'exit_totem' ? true : c.type === 'flower' ? (inWorld.get(Math.round(c.x)) ?? 'awake') === v.world : v.world === 'awake')) } as GeneratedStage;
  };
  /** a flower as a place his feet come to: he takes hold there, and goes nowhere from it but through */
  const pads = row.blooms.map((q, k) => ({ id: -1 - k, type: 'solid', x: q.x - HALF, y: q.y + DREAM.arm + LOW, width: 2 * HALF, height: DREAM.bough }) as unknown as Platform);
  /** where he comes down who comes out of this flower: the floor right under it, or, with none there, any he can steer to as he falls */
  const lands = (k: number, g: CheckGraph): Platform[] => {
    const q = row.blooms[k], feet = q.y + DREAM.arm, on = g.plats.filter((p) => !p.broken && p.type === 'solid'), below = on.filter((p) => q.x >= p.x - 4 && q.x <= p.x + p.width + 4 && p.y >= feet - TAPIR.h - 6).sort((a, b) => a.y - b.y)[0];
    return below ? [below] : on.filter((p) => p.y > feet && p.y - feet < (row.deep ?? 640) && jump({ ...pads[k], y: feet } as Platform, p));
  };
  /** where it may lie as he wakes at this flower */
  const beds = (k: number, asleep: CheckGraph): Array<readonly [number, number]> => {
    if (!T) return [];
    const q = row.blooms[k], out: Array<readonly [number, number]> = [], put = (b: readonly [number, number]) => { if (!out.some((o) => Math.hypot(o[0] - b[0], o[1] - b[1]) < 6)) out.push(b); };
    put(bedAt(solid, q.x, q.y + 60, q.y, -1));
    // (he has led it to a fruit, and it is there yet)
    for (const f of row.fruits ?? []) if (Math.hypot(f.x - q.x, f.y - q.y) < TAPIR.led && asleep.plats.some((p) => asleep.seen.has(asleep.key(p)) && Math.hypot(Math.max(p.x - f.x, 0, f.x - p.x - p.width), p.y - f.y) < (f.shown ?? TAPIR.led))) put(bedAt(solid, f.x, f.y + 24, f.y + 84, -1));
    // (he has not met it yet: it sleeps where it slept)
    if (q.x < T.x + 330) put([T.x, T.floor]);
    return out;
  };

  /** can he be beside her from this floor: standing or with a hop, or (round two) from a flower she hangs by */
  const herFrom = (p: Platform, only?: NonNullable<GeneratedStage['monarch']>[number]): boolean => (only ? [only] : stage.monarch ?? []).some((R) => p.x < R.x1 && p.x + p.width > R.x0 && (R.flowers ? pads.some((q, k) => row.blooms[k].x > R.x0 && row.blooms[k].x < R.x1 && jump(p, q)) : R.perches.some((q) => besideHer(p, q))));

  const walks: Array<{ v: View; res: CheckResult; g: CheckGraph }> = [], graphs = new Map<string, { v: View; g: CheckGraph; on: Set<string> }>(), todo: Array<{ v: View; at: { x: number; y: number }; by: string; from: string[] }> = [];
  /** from a floor to the floors he comes to through a flower: node to nodes (a node: the way it stands, and the floor's key) */
  const links = new Map<string, Set<string>>(), link = (a: string, b: string) => (links.get(a) ?? links.set(a, new Set()).get(a)!).add(b), node = (v: View, key: string) => `${nameOf(v)}|${key}`;
  const walk = (v: View, at: { x: number; y: number } | null): CheckGraph | null => {
    let g: CheckGraph | null = null;
    const res = check(stands(v), { ...opts, ...(at ? { from: at } : {}), slots: false, inspect: (x) => { g = x; } }), G = g as CheckGraph | null;
    if (!G) return null;
    walks.push({ v, res, g: G });
    const n = nameOf(v), was = graphs.get(n) ?? graphs.set(n, { v, g: G, on: new Set() }).get(n)!;
    for (const k of G.seen) { was.on.add(k); for (const b of G.adj.get(k) ?? []) link(node(v, k), node(v, b)); }
    return G;
  };
  /** he comes out in this world, at that flower: the floors under it, walked from if nobody has been there */
  const into = (v: View, k: number, from: string[], by: string): void => {
    const known = graphs.get(nameOf(v)), g = known?.g ?? probe(v), down = lands(k, g);
    if (!down.length) { bad.push(`${said(v)} at flower ${k} (x ${Math.round(row.blooms[k].x)}) there is nothing under him to come down on`); return; }
    for (const p of down) {
      // (the floors' own names are known once that world has been walked)
      if (known?.on.has(g.key(p))) for (const a of from) link(a, node(v, g.key(p)));
      else todo.push({ v, at: { x: Math.max(p.x + 8, Math.min(p.x + p.width - 8, row.blooms[k].x)), y: p.y }, by, from });
    }
  };
  /** the floors of a world nobody has walked yet */
  const probed = new Map<string, CheckGraph>();
  const probe = (v: View): CheckGraph => { const n = nameOf(v), was = probed.get(n); if (was) return was; const P = stands(v).platforms.filter((p) => !p.broken), g = { plats: P, adj: new Map(), key: (p: Platform) => `p${p.id}`, seen: new Set() } as unknown as CheckGraph; probed.set(n, g); return g; };

  const first: View = { world: 'awake', bed: T ? [T.x, T.floor] : null, woke: false };
  todo.push({ v: first, at: opts.from ?? { x: stage.spawnX, y: stage.spawnY }, by: 'he starts', from: [] });
  let start: string | null = null; const ends = new Set<string>();
  for (let i = 0; i < todo.length; i++) {
    if (walks.length >= DREAM_WALKS) { bad.push(`over ${DREAM_WALKS} ways the two worlds can stand: nobody has proven them all`); break; }
    const { v, at, by, from: came } = todo[i], spot = (g: CheckGraph) => g.plats.find((p) => at.x >= p.x - 4 && at.x <= p.x + p.width + 4 && Math.abs(p.y - at.y) < 6), was = graphs.get(nameOf(v)), here = was && spot(was.g);
    if (here && was.on.has(was.g.key(here))) { for (const a of came) link(a, node(v, was.g.key(here))); continue; }
    const g = walk(v, at); if (!g) { bad.push(`${said(v)}, as ${by}, there is no floor under him at x ${Math.round(at.x)}, y ${Math.round(at.y)}`); continue; }
    start ??= node(v, g.key(spot(g)!)); for (const a of came) link(a, node(v, g.key(spot(g)!)));
    const on = g.plats.filter((p) => g.seen.has(g.key(p)));
    if (v.world === 'hill') {
      const L = row.hill!.lid, lid = on.find((p) => p.id === row.lidId); if (!lid) continue;
      const w: View = { world: 'awake', bed: row.doze ? [row.doze.to, row.doze.y] : null, woke: true }, [x, y] = row.hill!.wakes, floor = probe(w).plats.find((p) => x >= p.x && x <= p.x + p.width && Math.abs(p.y - y) < 6);
      if (!floor) { bad.push(`he wakes for good at x ${Math.round(x)} with no floor under him (from his eyelid at ${L[0]})`); continue; }
      todo.push({ v: w, at: { x, y }, by: 'he wakes for good', from: [node(v, g.key(lid))] }); continue;
    }
    if (v.woke || !row.hill) for (const p of on) if (stage.exitTotemX >= p.x - 4 && stage.exitTotemX <= p.x + p.width + 4 && Math.abs(p.y - stage.exitTotemY) < 6) ends.add(node(v, g.key(p)));
    // (her page read, she takes him up and on to the next wood, monarchNights.ts; in the last one the level ends: from the floors he can be beside her from, or come to a flower she hangs by)
    if (v.world === 'awake') (stage.monarch ?? []).forEach((R, i, all) => {
      const from = on.filter((p) => herFrom(p, R)).map((p) => node(v, g.key(p))); if (!from.length) return;
      if (i === all.length - 1) { for (const n of from) ends.add(n); return; }
      todo.push({ v, at: { x: all[i + 1].start, y: all[i + 1].floor }, by: `she brings him to round ${i + 2}`, from });
    });
    row.blooms.forEach((q, k) => {
      if (q.beetle && (v.woke || v.world === 'dream')) return;
      const from = on.filter((p) => jump(p, pads[k]) && (!q.low || p.y > q.y + DREAM.arm - 30)).map((p) => node(v, g.key(p))); if (!from.length) return;
      if (v.world === 'dream') { for (const b of T ? beds(k, g) : [null]) into({ world: 'awake', bed: b, woke: v.woke }, k, from, `he wakes at flower ${k}`); return; }
      const to: View = q.beetle ? { world: 'hill', bed: null, woke: false } : { world: 'dream', bed: null, woke: v.woke }; into(to, k, from, `he falls asleep at flower ${k}`);
    });
  }

  // (from every floor there is a way on to the door)
  const back = new Map<string, string[]>(); for (const [a, to] of links) for (const b of to) (back.get(b) ?? back.set(b, []).get(b)!).push(a);
  const good = new Set(ends); for (const k of good) for (const a of back.get(k) ?? []) good.add(a);
  const met = new Set(start ? [start] : []); for (const k of met) for (const b of links.get(k) ?? []) met.add(b);
  if (!start || !good.has(start)) { const far = Math.max(...walks.flatMap((w) => w.g.plats.filter((p) => w.g.seen.has(w.g.key(p))).map((p) => p.x + p.width))); bad.push(`exit platform ${stage.platforms.find((p) => stage.exitTotemX >= p.x && stage.exitTotemX <= p.x + p.width && Math.abs(p.y - stage.exitTotemY) < 6)?.id ?? '?'} is not reachable: through every flower he comes no further than x ${Math.round(far)}`); }
  else for (const { v, g } of graphs.values()) for (const p of g.plats) { const n = node(v, g.key(p)); if (met.has(n) && !good.has(n)) bad.push(`${said(v)} there is no way on from floor ${p.id} (x ${Math.round(p.x)}-${Math.round(p.x + p.width)}, y ${Math.round(p.y)})`); }

  const errors = [...new Set(bad)], ids = new Set(walks.flatMap((w) => w.res.reachableIds));
  // (in a level of rounds a fall is asked what it costs, at every floor's end, in place of the slots of a road: roundFalls.ts. ENG-W6MUD, the lead 12-26)
  if (stage.monarch) { if (!opts.walls && opts.slots !== false) for (const { v, on, g } of graphs.values()) for (const f of roundFalls({ ...g, seen: on }, new Set(g.plats.filter((p) => herFrom(p)).map(g.key)), row.mist)) { const e = fallFault(f, said(v)); if (e) errors.push(e); } }
  else if (!opts.walls && opts.slots !== false) for (const { v, on, g } of graphs.values()) for (const q of slotsOf(stands(v))) if (g.plats.some((p) => p.id === q.floor && on.has(g.key(p))) && !errors.includes(q.text)) errors.push(q.text);
  for (const w of walks) for (const e of w.res.errors) {
    if (EXIT.test(e) || errors.includes(e)) continue;
    if (!MISSED.test(e) || walks.every((o) => o.v.world !== w.v.world || o.res.errors.includes(e))) errors.push(e);
  }
  const one = walks[0]; if (!one) return { ok: false, errors: errors.length ? errors : ['no platform under the spawn point'], reachableIds: [], stats: { platforms: stage.platforms.length, reachablePlatforms: 0, vines: 0, maxGapUsed: 0, swingEdges: 0, climbEdges: 0 } };
  const adj = new Map<string, Set<string>>(), seen = new Set<string>(); for (const { g } of walks) { for (const k of g.seen) seen.add(k); for (const [a, to] of g.adj) for (const b of to) (adj.get(a) ?? adj.set(a, new Set()).get(a)!).add(b); }
  opts.inspect?.({ ...one.g, plats: stage.platforms, adj, seen });
  return { ...one.res, ok: !errors.length, errors, reachableIds: [...ids], stats: { ...one.res.stats, reachablePlatforms: ids.size, maxGapUsed: Math.max(...walks.map((w) => w.res.stats.maxGapUsed)) } };
}
