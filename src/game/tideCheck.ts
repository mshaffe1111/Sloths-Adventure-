/**
 * THE LEVEL CHECK ON A LEVEL WITH A TIDE (ENG-W6MUD; levelCheck.ts validateStage hands it over). He meets such a level more than once: with the
 * water where it lies as he comes, and again after each thing he does that moves it. So it is WALKED once for each: from the start, the tide as it lies,
 * the plug that brings the sea still whole; then, from where he stands as it moves, and from the flag he goes back to, the tide where it then is; and so
 * on through every order he can do them in.
 *
 *   the door    after anything he can do, from where he did it and from his flag, he comes to the door, or to the next thing that opens the way.
 *               One place where he does not, and the level is red, whatever way there was before the water came
 *   the rest    a flag or a pickup is right when one of the walks comes to it; anything else wrong in any of them is wrong
 *
 * A chain of buckets a wheel has set going is a way up from then on, and never down.
 * A raft that rises in a tank (tank.ts) is walked the same way: it waits for a wheel, and is a lift from then on.
 * The two walks are as sharp as the check is (levelCheck.ts); what he meets in the water, its gray and its rooms are tideFaults' (tide.ts)
 */
import { neighbourView } from './neighbours.ts';
import { asIfThere } from './comesAndGoes.ts';
import { DECK, isDeck, swimView, type OpenWaterRow } from './openWater.ts';
import { heldFaults } from './wayBack.ts';
import { climbedName, isOpen, stageAt, swimRooms, wheelTurned, whenDone, type TideWhen } from './tide.ts';
import type { CheckGraph, CheckOptions, CheckResult, CheckState } from './levelCheck.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import { SWIM } from './swim.ts';
import type { Platform } from './types.ts';
import { BUCKET, type BucketLaid } from './wheels.ts';

type Spot = { x: number; y: number; /** what floor it is, where he stands on one that moves */ on?: number };
interface Walk { res: CheckResult; g: CheckGraph | null; key: (p: Platform) => string }
/** what one of the walks may miss, if another comes to it */
const MISSED = /( is out of reach| is not on a reachable platform| never comes onto|^exit platform \S+ is not reachable|^no platform under the exit totem)$/;
/** the same pickup in two walks: water moves where the check asks for it */
const plain = (e: string) => e.replace(/ at \(-?\d+, -?\d+\)/, '');
/** a floor this near a bucket is one he steps off onto (px; wheels.ts bucketFaults asks for one) */
const STEP_OFF = 90;
/** the walks a level may take: every order of what he does. Past it nobody has proven the level */
export const TIDE_WALKS = 64;
const FEET = 6, /** from a plug's face, his body before it and a little */ NEAR = 40;

const words = (name: string) => (name.startsWith('open:') ? `'${name.slice(5)}' is dug open` : name.startsWith('wheel:') ? `the wheel '${name.slice(6)}' is turned` : `he has climbed ('${name}')`);

export function tideCheck(stage: GeneratedStage, opts: CheckOptions, check: (st: GeneratedStage, opts: CheckOptions) => CheckResult): CheckResult {
  const tides = stage.tides ?? [], plugs = new Map((stage.softMud ?? []).map((d) => [d.id, d.plat])), waits = new Map<string, TideWhen>();
  const wheel = (id: string) => (stage.wheels ?? []).find((w) => w.id === id);
  for (const t of tides) t.moves.forEach((m, k) => {
    const w = m.when;
    for (const [name, one] of ('wheels' in w ? w.wheels.map((id) => [wheelTurned(id), { wheel: id }] as const) : [['open' in w ? isOpen(w.open) : 'wheel' in w ? wheelTurned(w.wheel) : climbedName(t.id, k), w] as const])) waits.set(name, one);
  });

  // (and so do the buckets it sets going, wheels.ts)
  for (const c of stage.buckets ?? []) waits.set(wheelTurned(c.wheel), { wheel: c.wheel });
  // (a raft in a tank that waits for a wheel, tank.ts: a way up from then on)
  for (const t of stage.tanks ?? []) if (t.wheel !== undefined) waits.set(wheelTurned(t.wheel), { wheel: t.wheel });

  /** the level as it stands when he has done these: a plug that brings water is rock until he digs it, all other mud is dug */
  const stands = (had: ReadonlySet<string>): GeneratedStage => {
    const whole = new Set([...waits.keys()].filter((n) => n.startsWith('open:') && !had.has(n)).map((n) => plugs.get(n.slice(5))));
    const st = stageAt(stage, (n) => had.has(n)), rafts = new Map((stage.tanks ?? []).filter((t) => t.wheel === undefined || had.has(wheelTurned(t.wheel))).map((t) => [t.raft, t]));
    // (a raft that rises is a lift: one floor at its foot and at its rim)
    const lift = (p: Platform): Platform => { const t = rafts.get(p.id); return t ? { ...p, lift: { top: t.high, bottom: t.low } as Platform['lift'] } : p; };
    const run = ridden(st, (stage.buckets ?? []).filter((c) => had.has(wheelTurned(c.wheel))));
    return { ...st, tides: undefined, tanks: undefined, softMud: undefined, ...run, platforms: run.platforms.flatMap((p) => (!p.mud ? [lift(p)] : whole.has(p.id) ? [{ ...p, mud: undefined }] : [])) };
  };
  /** the level with these bucket chains running (wheels.ts): a bucket has no place of its own any more. He steps in where they come out below, or off any floor beside them, and rides UP, never
   *  down, to every floor beside them he has the time to step off onto */
  const ridden = (st: GeneratedStage, run: readonly BucketLaid[]): Pick<GeneratedStage, 'platforms' | 'links' | 'buckets'> => {
    if (!run.length) return { platforms: st.platforms, links: st.links, buckets: st.buckets };
    const gone = new Set(run.flatMap((c) => c.ids)), platforms = st.platforms.filter((p) => !gone.has(p.id)), links = [...(st.links ?? [])], mine = new Map<string, number[]>();
    let id = Math.max(0, ...st.platforms.map((p) => p.id)) + 1;
    for (const c of run) {
      const w = c.w ?? BUCKET.w, x = c.x - w / 2, last = c.top + (c.speed ?? BUCKET.speed) * BUCKET.off, one = st.platforms.find((p) => p.id === c.ids[0])!;
      const beside = platforms.filter((p) => p.type === 'solid' && !p.broken && Math.max(p.x - x - w, x - p.x - p.width) > -1 && Math.max(p.x - x - w, x - p.x - p.width) <= STEP_OFF && p.y >= last && p.y <= c.bottom);
      const at = [...new Set([c.bottom, ...beside.map((p) => p.y)])].sort((a, b) => b - a).map((y) => ({ ...one, id: id++, x, width: w, y, lift: { top: y, bottom: y } as Platform['lift'] }));
      at.forEach((p, i) => { platforms.push(p); if (i) links.push({ from: at[i - 1].id, to: p.id }); });
      mine.set(c.id, at.map((p) => p.id));
    }
    return { platforms, links, buckets: st.buckets?.map((c) => (mine.has(c.id) ? { ...c, ids: mine.get(c.id)! } : c)) };
  };
  /** where he starts on the level as it now stands: on that floor; in clear water over it, at the tops of the water he can swim up to; null: nowhere */
  const startAt = (st: GeneratedStage, at: Spot): { x: number; y: number } | null => {
    const seen = swimView(neighbourView(asIfThere(st))), w = (st.openWater ?? []).find((r) => r.kind === 'clear' && at.x > r.x0 && at.x < r.x1 && at.y > r.y + DECK && at.y <= r.bed + FEET);
    const own = at.on === undefined ? undefined : seen.platforms.find((p) => p.id === at.on && !p.broken);
    // (in water too shallow to swim in he stands on its floor: a wheel's ledge a hand under a full cellar)
    const floor = own ?? (w && at.y - w.y >= SWIM.minDepth ? undefined : seen.platforms.find((p) => !p.broken && at.x >= p.x - 4 && at.x <= p.x + p.width + 4 && Math.abs(p.y - at.y) < FEET));
    if (floor) return { x: Math.min(Math.max(at.x, floor.x), floor.x + floor.width), y: floor.y };
    if (!w) return null;
    const tops = topsFrom(st, w, at), decks = seen.platforms.filter((p) => isDeck(p) && Math.abs(p.y - w.y - DECK) < 1).map((p) => ({ p, x: tops.filter((x) => x >= p.x && x <= p.x + p.width).sort((a, b) => Math.abs(a - at.x) - Math.abs(b - at.x))[0] })).filter((d) => d.x !== undefined);
    const d = decks.sort((a, b) => Math.abs(a.x - at.x) - Math.abs(b.x - at.x))[0];
    return d ? { x: d.x, y: d.p.y } : null;
  };
  /** from in this water at `at` (his feet), every x where he comes up */
  const topsFrom = (st: GeneratedStage, w: OpenWaterRow, at: Spot): number[] => {
    const r = swimRooms(w, w.y, w.bed, st.platforms), near = new Map<number, number>(), out: number[] = [];
    for (let c = 0; c < r.cols; c++) for (let k = 0; k < r.rows; k++) { const n = r.room[c * r.rows + k], [x, y] = r.at(c, k), d = Math.hypot(x - at.x, y - (at.y - 26)); if (n > 0 && d < 60) near.set(n, Math.min(near.get(n) ?? 99, d)); }
    const room = [...near].sort((a, b) => a[1] - b[1])[0]?.[0];
    if (room) for (let c = 0; c < r.cols; c++) if ([0, 1, 2].some((k) => k < r.rows && r.room[c * r.rows + k] === room)) out.push(r.at(c, 0)[0]);
    return out;
  };
  /** he swims under what parts the top of a clear water: its tops in one room are one floor */
  const swims = (st: GeneratedStage): Array<{ from: number; to: number }> => {
    const decks = swimView(neighbourView(asIfThere(st))).platforms.filter((p) => isDeck(p)), out: Array<{ from: number; to: number }> = [];
    for (const w of st.openWater ?? []) {
      if (w.kind !== 'clear') continue;
      const mine = decks.filter((p) => Math.abs(p.y - w.y - DECK) < 1 && p.x >= w.x0 && p.x + p.width <= w.x1);
      for (const [i, a] of mine.entries()) {
        const b = mine[i + 1];
        if (b && topsFrom(st, w, { x: a.x + a.width / 2, y: w.y + 60 }).some((x) => x >= b.x && x <= b.x + b.width)) out.push({ from: a.id, to: b.id }, { from: b.id, to: a.id });
      }
    }
    return out;
  };

  const walks: Walk[] = [], bad: string[] = [], plats: Platform[] = [], keyOf = new Map<Platform, string>(), adj = new Map<string, Set<string>>(), seen = new Set<string>(), ids = new Set<number>();
  let last: CheckGraph | null = null, full = false;
  const join = (a: string, b: string) => { (adj.get(a) ?? adj.set(a, new Set()).get(a)!).add(b); };
  /** the plugs still whole, as walls: they part the floor they stand on */
  const wholeNow = (had: ReadonlySet<string>) => (stage.softMud ?? []).filter((d) => waits.has(isOpen(d.id)) && !had.has(isOpen(d.id))).map((d) => ({ x: d.x0, width: d.x1 - d.x0, top: d.top, bottom: d.floor }));
  const walk = (had: ReadonlySet<string>, at: Spot | null): { w: Walk; start: string | null } => {
    const st = stands(had), from = at ? startAt(st, at) : { x: stage.spawnX, y: stage.spawnY }, n = walks.length;
    let g: CheckGraph | null = null;
    const res = check({ ...st, links: [...(st.links ?? []), ...swims(st)] } as GeneratedStage, { ...opts, from: from ?? { x: NaN, y: NaN }, whole: wholeNow(had), inspect: (x) => { g = x; } });
    // (the top of each water is a floor of its own in each walk)
    const far = (k: string) => k.replace(/^p9(\d{5})/, (_, d: string) => `p9${String(n + 1).padStart(2, '0')}${d}`), w: Walk = { res, g, key: (p) => far(g!.key(p)) };
    walks.push(w);
    let start: string | null = null;
    if (g) {
      const q = g as CheckGraph;
      last = q;
      for (const p of q.plats) { plats.push(p); keyOf.set(p, w.key(p)); }
      for (const [a, to] of q.adj) for (const b of to) join(far(a), far(b));
      for (const k of q.seen) seen.add(far(k));
      const s = q.plats.find((p) => from!.x >= p.x - 4 && from!.x <= p.x + p.width + 4 && Math.abs(p.y - from!.y) < FEET);
      start = s ? w.key(s) : null;
      for (const id of res.reachableIds) ids.add(id);
    }
    return { w, start };
  };
  /** he can do it in this walk: where, and the floor it is done from (its key) */
  const doneAt = (name: string, g: CheckGraph): { at: Spot; key: string } | null => {
    const w = waits.get(name)!, on = (x: number, y: number) => g.plats.find((p) => g.seen.has(g.key(p)) && x >= p.x - 4 && x <= p.x + p.width + 4 && Math.abs(p.y - y) < FEET);
    if ('above' in w) {
      const up = g.plats.filter((p) => g.seen.has(g.key(p)) && p.y <= w.above && p.x < w.x1 && p.x + p.width > w.x0).sort((a, b) => b.y - a.y)[0];
      return up ? { at: { x: (Math.max(up.x, w.x0) + Math.min(up.x + up.width, w.x1)) / 2, y: up.y, on: up.id }, key: g.key(up) } : null;
    }
    const spot = 'at' in w ? { x: w.at.x, y: w.at.floor } : 'wheel' in w && wheel(w.wheel) ? { x: wheel(w.wheel)!.x, y: wheel(w.wheel)!.floor } : null, p = spot && on(spot.x, spot.y);
    // (a plug he digs into: he stands where it was as it opens, and came to its foot)
    const foot = p ?? (spot && 'open' in w ? footOf(w.open, g) : undefined);
    return spot && foot ? { at: spot, key: g.key(foot) } : null;
  };
  const footOf = (id: string, g: CheckGraph): Platform | undefined => {
    const d = stage.softMud?.find((q) => q.id === id);
    return d && g.plats.find((p) => g.seen.has(g.key(p)) && Math.abs(p.y - d.floor) < FEET && p.x <= d.x1 + NEAR && p.x + p.width >= d.x0 - NEAR);
  };

  const held = new Set<string>(), known = new Map<string, boolean>(), states: CheckState[] = [], stateOf = new Map<string, number>();
  const named = (had: ReadonlySet<string>, at: Spot | null) => `${[...had].sort().join('|')}#${at ? `${Math.round(at.x)},${Math.round(at.y)}` : 'start'}`;
  /** from here, with these done, he comes to the door, or to something that opens a way to it */
  const through = (had: ReadonlySet<string>, at: Spot | null, flag: Spot | null, by: string, did: string): boolean => {
    const id = named(had, at), was = known.get(id);
    if (was !== undefined) return was;
    if (walks.length >= TIDE_WALKS) { full = true; return true; }
    known.set(id, true);
    const { w, start } = walk(had, at), g = w.g, mine: CheckState = { g, start: g && start ? g.key(g.plats.find((p) => w.key(p) === start)!) : null, opens: [] };
    stateOf.set(id, states.push(mine) - 1);
    if (!g) { bad.push(at ? `after ${did} there is no floor and no water under him at x ${Math.round(at.x)}, y ${Math.round(at.y)}` : 'no platform under the spawn point'); known.set(id, false); return false; }
    if (by && start) join(by, start);
    const doors = g.plats.filter((p) => g.seen.has(g.key(p)) && stage.exitTotemX >= p.x && stage.exitTotemX <= p.x + p.width && Math.abs(p.y - stage.exitTotemY) < FEET), door = doors.length > 0, leads = doors.map((p) => g.key(p));
    // the flag he holds as he does it: the last he came to and can still come from (one past a way he cannot take back is not behind him yet)
    const reach = (from: string) => { const met = new Set([from]); for (const k of met) for (const m of g.adj.get(k) ?? []) met.add(m); return met; };
    const flags = (stage.checkpoints ?? []).flatMap((c) => { const p = g.plats.find((q) => g.seen.has(g.key(q)) && c.x >= q.x && c.x <= q.x + q.width && Math.abs(q.y - c.y) < FEET); return p ? [{ x: c.x, y: c.y, met: reach(g.key(p)) }] : []; });
    const flagBefore = (key: string): Spot | null => { const f = flags.filter((q) => q.met.has(key)).pop(); return f ? { x: f.x, y: f.y } : flag; };
    let on = false;
    for (const name of waits.keys()) {
      if (had.has(name)) continue;
      const d = doneAt(name, g);
      if (!d) continue;
      leads.push(d.key);
      const next = new Set([...had, name]), moved = tides.flatMap((t) => t.moves.filter((m, k) => whenDone(t.id, k, m.when, (n) => next.has(n)) && !whenDone(t.id, k, m.when, (n) => had.has(n))));
      const back = moved.map((m) => m.back).filter((b) => !!b).pop(), said = words(name), home = back ? { x: back.x, y: back.floor } : flagBefore(d.key);
      const here = through(next, d.at, home, w.key(g.plats.find((p) => g.key(p) === d.key)!), said), again = !home || through(next, home, home, '', `${said} and he is put back at his flag`), to = stateOf.get(named(next, d.at));
      if (to !== undefined) mine.opens.push({ key: d.key, at: d.at, name, to });
      if (here && again) on = true;
    }
    const ok = door || on;
    // (and from every floor he falls to, a way to one of them: wayBack.ts, ENG-W6HERD)
    if (ok && opts.parts) for (const e of heldFaults(stage.config.id, g.noWayBack(leads))) held.add(e);
    if (!ok && at) bad.push(`after ${did} he cannot come to the door from x ${Math.round(at.x)}, y ${Math.round(at.y)}`);
    known.set(id, ok);
    return ok;
  };
  const ok = through(new Set(), null, null, '', '');
  if (full) bad.push(`over ${TIDE_WALKS} ways to do what moves the water: fewer things that move it, or in one order`);
  if (!ok && !bad.length) bad.push(`exit platform ${stage.platforms.find((p) => stage.exitTotemX >= p.x && stage.exitTotemX <= p.x + p.width && Math.abs(p.y - stage.exitTotemY) < FEET)?.id ?? '?'} is not reachable`);

  // one answer of the walks: what one of them misses another may find, anything else is wrong wherever it is
  const errors = [...bad, ...held];
  for (const { res } of walks.filter((w) => w.g)) for (const e of res.errors) {
    if (/^exit platform |^no platform under the exit totem/.test(e) || errors.some((q) => plain(q) === plain(e))) continue;
    if (!MISSED.test(e) || walks.every((w) => !w.g || w.res.errors.some((q) => plain(q) === plain(e)))) errors.push(e);
  }
  const first = walks[0].res;
  if (last && opts.inspect) { const q = last as CheckGraph; opts.inspect({ ...q, plats, adj, key: (p) => keyOf.get(p) ?? `p${p.id}`, seen, states }); }
  return { ...first, ok: !errors.length, errors, reachableIds: [...ids], stats: { ...first.stats, reachablePlatforms: [...seen].filter((k) => k.startsWith('p')).length, maxGapUsed: Math.max(...walks.map((w) => w.res.stats.maxGapUsed)) } };
}
