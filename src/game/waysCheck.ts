/**
 * THE LEVEL CHECK ON A LEVEL WHERE A FRIEND GOES THE OTHER WAY (twoWays.ts, 7-8's tower; levelCheck.ts validateStage hands it over). His friend's stones carry him, and a stone is there
 * only for a while; so the level is WALKED as the engine lets it stand, once for each thing Pokey does there, never with everything out at once:
 *
 *   a stone     is out only while his friend stands at the stone's own place AND Pokey has come to its spot and knocked; the walk goes on from that spot. It is out for good once his
 *               friend has gone on from there (stepWays)
 *   his friend  goes on to his next place only as Pokey comes to the face that sends him (his floor goes up with him), or is through the window (they change sides, and it shuts behind them).
 *               His own low door at the foot is shut to Pokey from the start
 *   a flag      he is put back at has his friend and the stones as restWays lays them: that is walked too, from every flag he comes to
 *
 *   the door    from every one of those, and from every floor he can come to in it with the called stone gone in again, there is a way on: to a knock, a face, a window, and in the end to
 *               his friend's side and the door. One floor where there is none, and the level is red, by name
 *   the rest    a flag or a pickup is right when one of the walks comes to it; anything else wrong in any of them is wrong
 *
 * What it does NOT judge: time and wind. How long a stone stays out against how long the way to it takes, the tiles that crack, a face held against the wind: those are waysFaults' (rows) and
 * the played hands'.
 */
import { airFrom, airWorld } from './airPath.ts';
import { restWays, newWays, type StandRow, type WaysLaid, type WaysRun } from './twoWays.ts';
import type { CheckGraph, CheckOptions, CheckResult, CheckState, WalkUnderSlot } from './levelCheck.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import { WALL_H } from './physics.ts';
import type { Platform } from './types.ts';

/** what one walk may miss, if another comes to it (as tideCheck.ts) */
const MISSED = /( is out of reach| is not on a reachable platform| never comes onto|^exit platform \S+ is not reachable|^no platform under the exit totem)$/;
/** the walks a level may take. Past it nobody has proven the level */
export const WAYS_WALKS = 400;
const FEET = 6, /** his height */ BODY = 48;

/** one of the ways as it stands: where his friend is, the stones he has gone on from, the one Pokey has called, the windows shut behind them */
interface Now { at: string; good: readonly boolean[]; called: number; shut: readonly boolean[] }
interface Spot { x: number; y: number }
/** a thing he can do: on which floor, where he is then, how the ways stand after it */
interface Deed { on: (p: Platform) => boolean; at: (p: Platform) => Spot; name: string; then: Now[] }

const stand = (r: WaysLaid, id: string): StandRow => r.stands.find((q) => q.id === id)!;
const rank = (r: WaysLaid, id: string): number => r.stands.findIndex((q) => q.id === id);
const over = (x: number, floor: number) => (p: Platform): boolean => x >= p.x - 4 && x <= p.x + p.width + 4 && Math.abs(p.y - floor) < FEET;

/** as the engine's own run lays it (a new one, or the one he comes back to at a flag) */
const nowOf = (r: WaysLaid, s: WaysRun): Now => {
  const n: Now = { at: s.at, good: s.stones.map((q) => q.good), called: -1, shut: r.changes.map((c, i) => !!c.foot || s.shut[i] > 0) };
  return s.doing === 'rides' ? gone(r, n, up(r, s.at)) : n;
};
/** the next place his floor takes him up to from here */
const up = (r: WaysLaid, id: string): string => { const l = r.lifts.find((q) => q.through.includes(id) && q.through.at(-1) !== id)?.through; return l ? l[l.indexOf(id) + 1] : id; };
/** his friend has gone on to there: what he pushed out below it stays out */
const gone = (r: WaysLaid, n: Now, to: string): Now => ({ ...n, at: to, called: -1, good: r.stones.map((q, i) => n.good[i] || rank(r, q.by) < rank(r, to)) });
const changed = (r: WaysLaid, n: Now, k: number): Now => {
  const c = r.changes[k], there = gone(r, { ...n, shut: n.shut.map((v, i) => v || (i === k && !!c.shut)) }, c.to);
  return c.foot === 'up' || c.up ? gone(r, there, up(r, c.to)) : there;
};

/** a floor nobody can stand on: rock on it from end to end, no room for him between (a wall's box under the next one) */
const buried = (p: Platform, all: readonly Platform[]): boolean => {
  const on = all.filter((q) => q !== p && !q.broken && q.type === 'solid' && q.y < p.y - 1 && q.y + q.height > p.y - BODY && q.x < p.x + p.width && q.x + q.width > p.x).sort((a, b) => a.x - b.x);
  let x = p.x;
  for (const q of on) if (q.x <= x + 1) x = Math.max(x, q.x + q.width);
  return x >= p.x + p.width - 1;
};

/** the floors he really comes to from `start`: the check's links, less a fall with no air for it. (With no wall near, the check asks no air of a fall at all and lets it go through every floor
 *  between: generous where the question is what he can reach, untrue where it is where he may be left.) */
function comes(g: CheckGraph, start: string, width: number): Set<string> {
  const at = new Map(g.plats.map((p) => [g.key(p), p])), solid = g.plats.filter((p) => p.type === 'solid' && !p.broken);
  // (a wall lets him by for the first 6 px under its top, airPath.ts: the floors beside it catch him there again, or he would come in under them)
  const world = airWorld({ walls: solid.filter((p) => p.height >= WALL_H), lids: [...solid, ...solid.map((p) => ({ ...p, y: p.y + 6.5 }))], half: 16, land: 22, height: BODY, lo: 0, hi: width }, g.plats);
  const met = new Set([start]), falls: Array<[string, Platform[]]> = [];
  /** all he climbs, hops and steps to from here; the falls wait: most of what lies under him he has come up by */
  const from = (k: string) => {
    if (met.has(k) && k !== start) return;
    met.add(k);
    for (const todo = [k]; todo.length;) {
      const m = todo.pop()!, a = at.get(m), under: Platform[] = [];
      for (const n of g.adj.get(m) ?? []) { const b = at.get(n); if (!b || met.has(n)) continue; if (a && b.y > a.y + BODY) under.push(b); else { met.add(n); todo.push(n); } }
      if (under.length) falls.push([m, under]);
    }
  };
  from(start);
  for (let next = falls.shift(); next; next = falls.shift()) {
    const a = at.get(next[0])!, left = next[1].filter((b) => !met.has(g.key(b)));
    if (!left.length) continue;
    const lands = airFrom({ x0: a.x, x1: a.x + a.width, y0: a.y, y1: a.y }, world, 200, () => width, Math.max(...left.map((b) => b.y)) + 1, g.plats);
    for (const b of left) if (lands(b)) from(g.key(b));
  }
  return met;
}

/** the stage with its ways standing like this: what is not there is not there */
function stands(stage: GeneratedStage, rows: readonly WaysLaid[], now: readonly Now[]): GeneratedStage {
  const as = new Map<number, Partial<Platform>>();
  rows.forEach((r, k) => {
    const n = now[k], here = rank(r, n.at);
    r.stoneIds.forEach((id, i) => as.set(id, { broken: !(n.good[i] || n.called === i), ...(n.called === i && !n.good[i] ? { leaves: true as const } : {}) }));
    r.shutIds.forEach((id, i) => {
      if (id < 0) return;
      // (shut, it is one wall with the rock over it: its own top is no floor)
      const c = r.changes[i].shut!, rock = n.shut[i] ? stage.platforms.find((p) => p.type === 'solid' && !p.broken && p.x === c.x0 && p.x + p.width === c.x1 && Math.abs(p.y + p.height - c.y) < 1) : undefined;
      as.set(id, { broken: !n.shut[i] || !!rock });
      if (rock) as.set(rock.id, { height: r.changes[i].floor - rock.y });
    });
    r.lifts.forEach((l, i) => as.set(r.liftIds[i], { y: stand(r, l.through.includes(n.at) ? n.at : rank(r, l.through[0]) < here ? l.through.at(-1)! : l.through[0]).floor }));
  });
  return { ...stage, ways: undefined, platforms: stage.platforms.map((p) => (as.has(p.id) ? { ...p, ...as.get(p.id) } : p)) };
}

/** what Pokey can do with the ways standing like this */
function deeds(rows: readonly WaysLaid[], now: readonly Now[]): Deed[] {
  const out: Deed[] = [];
  rows.forEach((r, k) => {
    const n = now[k], then = (m: Now) => now.map((q, i) => (i === k ? m : q)), put = (name: string, x: number, floor: number, m: Now) => out.push({ name, on: over(x, floor), at: () => ({ x, y: floor }), then: then(m) });
    r.stones.forEach((q, i) => { if (q.by === n.at && !n.good[i] && n.called !== i) put(`stone '${q.id}' is called`, q.spot.x, q.spot.floor, { ...n, called: i }); });
    for (const q of r.treads) if (q.by === n.at) put(`face '${q.id}' is trodden on`, (q.x0 + q.x1) / 2, q.floor, gone(r, n, up(r, n.at)));
    r.changes.forEach((c, i) => {
      if (c.from !== n.at) return;
      // (at the foot he goes in by himself, once Pokey has come up to him)
      if (c.foot) { const him = stand(r, c.from); put(`he has gone in by '${c.from}'`, him.x, him.floor, changed(r, n, i)); return; }
      // (clear of the window, or it does not shut)
      const x = c.shut ? (c.side > 0 ? Math.max(c.past, c.shut.x1 + 31) : Math.min(c.past, c.shut.x0 - 31)) : c.past + c.side;
      out.push({ name: `they have changed sides to '${c.to}'`, on: (p) => Math.abs(p.y - c.floor) < FEET && (c.side > 0 ? p.x + p.width > x : p.x < x), at: (p) => ({ x: Math.min(Math.max(x, p.x), p.x + p.width), y: p.y }), then: then(changed(r, n, i)) });
    });
  });
  return out;
}

export function waysCheck(stage: GeneratedStage, opts: CheckOptions, check: (st: GeneratedStage, opts: CheckOptions) => CheckResult, slotsOf: (st: GeneratedStage) => WalkUnderSlot[]): CheckResult {
  const rows = stage.ways!, walks: Array<{ res: CheckResult; g: CheckGraph | null }> = [], bad: string[] = [];
  const plats: Platform[] = [], keyOf = new Map<Platform, string>(), adj = new Map<string, Set<string>>(), seen = new Set<string>(), ids = new Set<number>(), states: CheckState[] = [];
  const nameOf = (now: readonly Now[]) => now.map((n) => `${n.at}/${n.called}/${n.good.map(Number).join('')}/${n.shut.map(Number).join('')}`).join('+');
  /** each way it stands, and the floors he comes to in it */ const met = new Map<string, { now: readonly Now[]; on: Set<number> }>(), did = new Map<string, number>(), todo: Array<{ now: Now[]; at: Spot | null; by: string }> = [];
  /** into the list, once; its number */
  const next = (now: Now[], at: Spot | null, by: string): number => {
    const id = `${nameOf(now)}#${at ? `${Math.round(at.x)},${Math.round(at.y)}` : 'start'}`, was = did.get(id);
    if (was !== undefined) return was;
    did.set(id, todo.push({ now, at, by }) - 1);
    return todo.length - 1;
  };
  const walk = (now: readonly Now[], at: Spot | null): { res: CheckResult; g: CheckGraph | null } => {
    let g: CheckGraph | null = null;
    const res = check(stands(stage, rows, now), { ...opts, ...(at ? { from: at } : {}), slots: false, inspect: (x) => { g = x; } });
    return { res, g };
  };
  /** the last place and the door: his friend is there, and Pokey can stand beside him */
  const ended = (now: readonly Now[], g: CheckGraph, on: (p: Platform) => boolean): boolean => {
    if (!g.plats.some((p) => on(p) && over(stage.exitTotemX, stage.exitTotemY)(p))) return false;
    return rows.every((r, k) => { const e = stand(r, r.ends.stand); return now[k].at === e.id && g.plats.some((p) => on(p) && Math.abs(p.y - e.floor) < FEET && p.x < e.x + r.ends.near && p.x + p.width > e.x - r.ends.near); });
  };
  const how = (n: readonly Now[]) => n.map((q) => `his friend at '${q.at}'${q.called >= 0 ? ', a stone called' : ''}`).join(', '), lost = new Set<string>();

  next(rows.map((r) => nowOf(r, newWays(r))), opts.from ?? null, '');
  let done = false;
  const plain = new Map<string, CheckGraph>();
  for (let i = 0; i < todo.length; i++) {
    if (walks.length >= WAYS_WALKS) { bad.push(`over ${WAYS_WALKS} ways the friend's stones can stand: nobody has proven them all`); break; }
    const { now, at, by } = todo[i], w = walk(now, at), g = w.g as CheckGraph | null, mine: CheckState = { g, start: null, opens: [] };
    walks.push(w); states.push(mine);
    if (!g) { bad.push(at ? `once ${by} there is no floor under him at x ${Math.round(at.x)}, y ${Math.round(at.y)}` : 'no platform under the spawn point'); continue; }
    const from = at ?? { x: stage.spawnX, y: stage.spawnY }, on = (p: Platform) => g.seen.has(g.key(p)), s = g.plats.find((p) => on(p) && over(from.x, from.y)(p));
    mine.start = s ? g.key(s) : null;
    for (const p of g.plats) { plats.push(p); keyOf.set(p, g.key(p)); }
    for (const [a, to] of g.adj) for (const b of to) (adj.get(a) ?? adj.set(a, new Set()).get(a)!).add(b);
    for (const k of g.seen) seen.add(k);
    for (const id of w.res.reachableIds) ids.add(id);
    const all = deeds(rows, now);
    for (const d of all) for (const p of g.plats.filter((q) => on(q) && d.on(q))) { const spot = d.at(p); mine.opens.push({ key: g.key(p), at: spot, name: d.name, to: next(d.then, spot, d.name) }); }
    // (put back at a flag: it all stands as the engine lays it for that flag)
    for (const c of stage.checkpoints ?? []) if (g.plats.some((p) => on(p) && over(c.x, c.y)(p))) next(rows.map((r) => nowOf(r, restWays(r, c.y))), { x: c.x, y: c.y }, 'he is put back at his flag');
    done ||= ended(now, g, on);

    // (a way on from every floor he can come to, and with the stone he called gone in again: he has only what is there without it)
    const without = now.map((n) => ({ ...n, called: -1 })), called = now.some((n) => n.called >= 0), key = nameOf(without);
    if (!called) plain.set(key, g);
    const bare = called ? (plain.get(key) ?? walk(without, at).g ?? g) : g;
    plain.set(key, bare);
    const ways = called ? deeds(rows, without) : all, good = new Set(bare.plats.filter((p) => ways.some((d) => d.on(p)) || ended(without, bare, (q) => q === p || g.seen.has(g.key(q)))).map((p) => bare.key(p)));
    if (ended(without, bare, () => true)) for (const p of bare.plats) if (over(stage.exitTotemX, stage.exitTotemY)(p)) good.add(bare.key(p));
    const into = new Map<string, string[]>();
    for (const [a, to] of bare.adj) for (const b of to) (into.get(b) ?? into.set(b, []).get(b)!).push(a);
    for (const k of good) for (const a of into.get(k) ?? []) good.add(a);
    const stones = new Set(rows.flatMap((r) => r.stoneIds));
    const here = mine.start ? comes(g, mine.start, stage.config.levelWidth) : g.seen;
    for (const m of called ? [now, without] : [now]) { const q = met.get(nameOf(m)) ?? met.set(nameOf(m), { now: m, on: new Set() }).get(nameOf(m))!; for (const p of g.plats) if (here.has(g.key(p))) q.on.add(p.id); }
    for (const p of g.plats) {
      if (!here.has(g.key(p)) || buried(p, g.plats) || good.has(g.key(p)) || (stones.has(p.id) && [...(g.adj.get(g.key(p)) ?? [])].some((k) => good.has(k)))) continue;
      const said = `with ${how(now)} there is no way on from floor ${p.id} (x ${Math.round(p.x)}-${Math.round(p.x + p.width)}, y ${Math.round(p.y)})`;
      if (!lost.has(said)) { lost.add(said); bad.push(said); }
    }
  }
  if (!done) bad.push(`exit platform ${stage.platforms.find(over(stage.exitTotemX, stage.exitTotemY))?.id ?? '?'} is not reachable: ${far(rows, todo.map((q) => q.now))}`);

  const errors = [...bad];
  // (a walk-under slot is one while it stands so, on a floor he then comes to: a place where his friend's floor is not up yet, and Pokey neither, is none)
  if (!opts.walls && opts.slots !== false) for (const { now, on } of met.values()) for (const q of slotsOf(stands(stage, rows, now))) if (on.has(q.floor) && !errors.includes(q.text)) errors.push(q.text);
  for (const { res } of walks.filter((w) => w.g)) for (const e of res.errors) {
    if (/^exit platform |^no platform under the exit totem/.test(e) || errors.includes(e)) continue;
    if (!MISSED.test(e) || walks.every((w) => !w.g || w.res.errors.includes(e))) errors.push(e);
  }
  const first = walks[0].res, g0 = walks.find((w) => w.g)?.g;
  if (g0) opts.inspect?.({ ...g0, plats, adj, key: (p) => keyOf.get(p) ?? `p${p.id}`, seen, states });
  return { ...first, ok: !errors.length, errors, reachableIds: [...ids], stats: { ...first.stats, reachablePlatforms: ids.size, maxGapUsed: Math.max(...walks.map((w) => w.res.stats.maxGapUsed)) } };
}
/** how far the friend came, in words: the place he never leaves */
const far = (rows: readonly WaysLaid[], met: ReadonlyArray<readonly Now[]>): string => rows.map((r, k) => { const at = r.stands[Math.max(...met.map((n) => rank(r, n[k].at)))].id; return at === r.ends.stand ? 'his friend is up, and Pokey cannot come to him and the door' : `his friend never leaves '${at}'`; }).join(', ');
