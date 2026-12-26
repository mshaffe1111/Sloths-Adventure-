/**
 * THE BOTS AND THE TOWER WITH TWO WAYS UP (ENG-BOTS2; twoWays.ts, pieces/waysPiece.ts): what a player who has heard its two sentences once does, on any tower, by its rows and the floors that stand
 * there, with the thumb alone. WAYS_SKILL.on off is the control: he knows neither, and pushes at a wall no stone comes out of.
 *   knock    for the lowest thing still to do that his friend waits by: to the worn spot, and against the wall till it has heard him
 *   climb    floor by floor to where the stone comes out, by the fewest hops; he waits for it on the last floor that holds, never on a cracked one, and stands on a cracked one no longer than it takes
 *   tread    onto the face; in the wind he leans back against it till his friend is off
 *   window   through it, once his friend is on his way to it
 *   the top  beside his friend, and when the door has gone in, in at it
 * One hook in firsttimer.ts pad().
 */
import { breathNow } from '../../src/game/faceStone.ts';
import { WAYS, windOn, type WaysLaid, type WaysRun } from '../../src/game/twoWays.ts';
import type { Pad } from '../../src/game/realPlay.ts';
import type { Platform, PlayerState } from '../../src/game/types.ts';

export const WAYS_SKILL = { on: true };
/** the hop he counts on: how high with one flick, and with two (px); how wide (px); how long the flick is held, and when the second comes, for height and for width (s) */
const HOP = { one: 86, two: 160, wide: 150, plain: 110, /** with two flicks: so much less far for every px higher */ less: 0.9, sum: 240, held: 0.28, beat: 0.3 } as const;
/** he leaves a cracked floor so long after he came down on it at the latest, and reckons with so long for one hop (s) */
const LEAVE = 0.72, FLIES = 0.6;
/** as near a place as he stops (px); out of the wind's way by so much he walks back (px) */
const NEAR = 9, LEANS = 9;

interface Bot { t: number; who?: { stopReact?: number }; e: { standingOnId: number; easy?: boolean; pieces: ReadonlyArray<{ kind: string }> }; sim: { p: PlayerState; platforms: Platform[]; stage: { ways?: WaysLaid[] } } }
interface Tower { rows: readonly WaysLaid[]; runs: WaysRun[] }
interface Leap { to: { x0: number; x1: number; y: number }; dir: 1 | -1; at: number; flew: boolean; second: boolean; high: boolean; gap: number }
interface Mind { leap?: Leap; on?: number; since: number; push?: number }
const MINDS = new WeakMap<object, Mind>();
type Job = { rank: number; y: number } & ({ stone: number } | { tread: number } | { window: number });

/** all there is to do, from the foot up */
function jobs(r: WaysLaid): Job[] {
  const rank = (id: string) => r.stands.findIndex((q) => q.id === id);
  return [...r.stones.map((q, stone) => ({ rank: rank(q.by), y: q.spot.floor, stone })), ...r.treads.map((q, tread) => ({ rank: rank(q.by), y: q.floor, tread })), ...r.changes.flatMap((q, window) => (q.foot ? [] : [{ rank: rank(q.from), y: q.floor, window }]))]
    .sort((a, b) => a.rank - b.rank || b.y - a.y);
}
/** from this floor to that one in one hop, or off its end: how far apart they are (px), or null. A wall between them, and it is none */
function hops(a: Platform, b: Platform, all: readonly Platform[]): number | null {
  const rise = a.y - b.y, gap = Math.max(0, b.x - a.x - a.width, a.x - b.x - b.width);
  if (rise > HOP.two || gap > (rise > HOP.one ? HOP.sum - HOP.less * rise : HOP.wide) || rise < -700) return null;
  if (Math.abs(rise) < 3 && gap < 1) return 0;
  const m0 = Math.min(a.x + a.width, b.x + b.width) - 1, m1 = Math.max(a.x, b.x) + 1, x0 = Math.min(m0, m1), x1 = Math.max(m0, m1), top = Math.min(a.y, b.y) - 60, foot = top + 40;
  return all.some((q) => q !== a && q !== b && !q.broken && q.height > 60 && q.x < x1 && q.x + q.width > x0 && q.y < foot && q.y + q.height > top) ? null : gap;
}
/** the floors from here to there, the fewest hops first and a cracked one only if it must be */
function way(from: Platform, to: Platform, all: readonly Platform[], cracked: (id: number) => boolean, skip: (q: Platform) => boolean): Platform[] | null {
  const cost = new Map<Platform, number>([[from, 0]]), by = new Map<Platform, Platform>(), open = [from], floors = all.filter((q) => q === to || (!q.broken && q.type === 'solid' && !skip(q)));
  while (open.length) {
    open.sort((a, b) => cost.get(a)! - cost.get(b)!);
    const a = open.shift()!;
    if (a === to) { const out = [to]; for (let q = by.get(to); q; q = by.get(q)) out.unshift(q); return out; }
    for (const b of floors) {
      if (b === a) continue; const gap = hops(a, b, all); if (gap === null) continue;
      const c = cost.get(a)! + 1 + gap / 400 + (cracked(b.id) ? 1.5 : 0) + (b.y > a.y + 30 ? 0.5 : 0);
      if (c < (cost.get(b) ?? Infinity) - 1e-9) { cost.set(b, c); by.set(b, a); if (!open.includes(b)) open.push(b); }
    }
  }
  return null;
}
const on = (d: number): Pad => (d > 0 ? { right: true } : { left: true });

export function waysBotStep(bot: unknown): { pad: Pad; wait?: true } | null {
  const b = bot as Bot, rows = b.sim.stage.ways;
  if (!WAYS_SKILL.on || !rows?.length) return null;
  const p = b.sim.p, tower = b.e.pieces.find((q) => q.kind === 'ways') as unknown as Tower | undefined, i = rows.findIndex((r) => p.x > r.x0 - 60 && p.x < r.x1 + 60);
  if (!tower || i < 0 || p.climbing) return null;
  const r = tower.rows[i], s = tower.runs[i], m = MINDS.get(b) ?? { since: b.t }, easy = !!b.e.easy, all = b.sim.platforms; MINDS.set(b, m);
  // in the air: his way to where he is going, the second flick on its beat, the leaf if he is long
  if (!p.grounded) {
    const L = m.leap; m.on = undefined;
    if (!L) return { pad: {} };
    L.flew = true;
    const age = b.t - L.at, wide = L.to.x1 - L.to.x0 > 110, aim = wide ? (L.dir > 0 ? L.to.x0 + 40 : L.to.x1 - 40) : (L.to.x0 + L.to.x1) / 2, left = (aim - p.x) * L.dir, pad: Pad = left > 8 ? on(L.dir) : left < -14 ? on(-L.dir) : {};
    if (!L.second && (L.high ? age >= HOP.beat : p.vy > 0 && (L.gap > HOP.plain || p.y > L.to.y - 4))) { L.second = true; return { pad: { ...pad, press: true, jump: true } }; }
    return { pad: { ...pad, ...(L.second || age < HOP.held ? { jump: true } : {}) } };
  }
  const here = all.find((q) => q.id === b.e.standingOnId);
  if (!here) return { pad: {} };
  if (m.on !== here.id) { m.on = here.id; m.since = b.t; }
  if (m.leap?.flew) m.leap = undefined;
  if (m.leap && b.t - m.leap.at < 0.2) return { pad: { ...on(m.leap.dir), jump: true } };
  m.leap = undefined;
  // (down on a new floor he sees where he is before he goes on: his own time for that, as everywhere; on one that cracks, half of it)
  if (b.t - m.since < (b.who?.stopReact ?? 0.2) * (r.crackIds.includes(here.id) ? 0.5 : 1) && Math.abs(windOn(r, p.x, p.y, true)) < 1) return { pad: {} };
  const crack = (id: number) => r.crackIds.indexOf(id), cracked = (id: number) => crack(id) >= 0, rank = (id: string) => r.stands.findIndex((q) => q.id === id), his = rank(s.at);
  const lifts = new Set(r.liftIds), skip = (q: Platform) => (lifts.has(q.id) && s.doing === 'rides') || (r.stoneIds.includes(q.id) && !s.stones[r.stoneIds.indexOf(q.id)].good && here !== q);
  /** the floor that lies at this place (one of his friend's own, at rest there, if there is no other) */
  const floorAt = (x: number, y: number) => all.filter((q) => !q.broken && q.type === 'solid' && Math.abs(q.y - y) < 6 && x > q.x - 4 && x < q.x + q.width + 4).sort((u, v) => Number(lifts.has(u.id)) - Number(lifts.has(v.id)))[0];
  const walk = (x: number): Pad => (Math.abs(x - p.x) <= NEAR ? {} : on(x - p.x));
  /** one hop on, or off this floor's end */
  const go = (to: Platform): Pad => {
    const rise = here.y - to.y, gap = Math.max(0, to.x - here.x - here.width, here.x - to.x - to.width), over = to.x < p.x + 20 && to.x + to.width > p.x - 20, dir: 1 | -1 = over ? ((to.x + to.width / 2 >= p.x) ? 1 : -1) : to.x > p.x ? 1 : -1;
    if (Math.abs(rise) < 3 && gap < 1) return on(dir);
    const near = dir > 0 ? to.x - p.x : p.x - to.x - to.width, edge = dir > 0 ? here.x + here.width - p.x : p.x - here.x;
    // (down: off the end over it)
    if (rise < -30) { const lies = (d: number) => { const x = d > 0 ? here.x + here.width + 24 : here.x - 24; return x > to.x && x < to.x + to.width; }, near = p.x - here.x < here.x + here.width - p.x ? -1 : 1, end = !over ? dir : lies(near) || !lies(-near) ? near : -near; m.leap = undefined; if (edgeOf(here, p.x, end) < 16) m.leap = { to: { x0: to.x, x1: to.x + to.width, y: to.y }, dir: end as 1 | -1, at: b.t, flew: false, second: true, high: false, gap: 0 }; return on(end); }
    // (from as near as the floor lets him, or as far off as a hop reaches; not under a floor that hangs over the way and would catch him)
    const under = all.some((q) => q !== here && q !== to && !q.broken && q.height < 60 && q.y < here.y - 20 && q.y > here.y - HOP.one - 14 && rise < 40 && (dir > 0 ? q.x + q.width > p.x + 30 && q.x < to.x + 10 : q.x < p.x - 30 && q.x + q.width > to.x + to.width - 10));
    if ((near > (gap > HOP.plain || under ? 0 : 120) && edge > 30)) return on(dir);
    m.leap = { to: { x0: to.x, x1: to.x + to.width, y: to.y }, dir, at: b.t, flew: false, second: false, high: rise > HOP.one, gap };
    return { ...on(dir), press: true, jump: true };
  };
  const to = (target: Platform | undefined): Pad | null => { if (!target) return null; if (target === here) return {}; const w = way(here, target, all, cracked, skip); return w && w.length > 1 ? go(w[1]) : null; };
  // the top: beside him, and in at the door
  if (his === rank(r.ends.stand)) { const top = r.stands[his]; if (Math.abs(p.y - top.floor) < 8) { if (s.ended && r.ends.door) return { pad: on(r.ends.door.x - p.x) }; const x = s.x - Math.sign(s.x - top.wall) * (r.ends.near - 24); return Math.abs(x - p.x) <= NEAR ? { pad: {}, wait: true } : { pad: walk(x) }; } }
  const done = (j: Job): boolean => {
    if ('stone' in j) return s.stones[j.stone].good || p.y <= r.stones[j.stone].y + 4;
    if ('tread' in j) return s.treads[j.tread].done || (!r.treads[j.tread].hold && s.treads[j.tread].heard >= 0);
    // (he changes sides as he sees Pokey through, on the window's own floor: up on the next ledge already, Pokey waited for him for ever)
    const c = r.changes[j.window]; return his >= rank(c.to) || (s.at === c.from && s.doing === 'changes');
  };
  const j = jobs(r).find((q) => !done(q));
  if (!j) { const top = r.stands[rank(r.ends.stand)], pad = to(floorAt(top.wall + Math.sign(top.x - top.wall) * 40, top.floor) ?? floorAt(top.wall - Math.sign(top.x - top.wall) * 40, top.floor)); return pad ? { pad } : null; }
  if ('window' in j) {
    const c = r.changes[j.window], beyond = (p.x - c.past) * c.side > 0, level = Math.abs(p.y - c.floor) < 8;
    /** the floor of the window, on that side of it: the piece next to it */
    const sill = (d: number) => all.filter((q) => !lifts.has(q.id) && !q.broken && q.type === 'solid' && Math.abs(q.y - c.floor) < 6 && (q.x + q.width / 2 - c.past) * d > 0).sort((u, v) => Math.abs(u.x + u.width / 2 - c.past) - Math.abs(v.x + v.width / 2 - c.past))[0];
    const far = sill(c.side), x = far ? Math.max(far.x + 14, Math.min(far.x + far.width - 14, c.past + c.side * 40)) : c.past + c.side * 40;
    // (come down beside it: up to it again)
    if (!level) { const pad = to(beyond ? far : sill(-c.side)); return pad ? { pad } : null; }
    if (beyond && Math.abs(p.x - x) <= NEAR + 6) return { pad: {}, wait: true };
    // (not before his friend is on his way up to it: he would leave him behind)
    return his < rank(c.from) - 1 ? { pad: {}, wait: true } : { pad: on(x - p.x) };
  }
  if ('tread' in j) {
    const q = r.treads[j.tread], mid = (q.x0 + q.x1) / 2, f = floorAt(mid, q.floor), wind = windOn(r, p.x, p.y, true);
    if (f !== here) { const pad = to(f); return pad ? { pad } : null; }
    const aim = mid - Math.sign(wind) * 10;
    if (Math.abs(p.x - aim) <= (s.treads[j.tread].heard >= 0 ? LEANS : NEAR)) return { pad: {}, wait: true };
    return { pad: on(aim - p.x) };
  }
  const q = r.stones[j.stone], st = s.stones[j.stone], plat = all.find((k) => k.id === r.stoneIds[j.stone])!, called = st.good || st.heard >= 0 || s.push === j.stone || st.pushed;
  if (!called) {
    const f = floorAt(q.spot.x, q.spot.floor);
    // (its floor is a cracked one, and gone: he waits for it where he is)
    if (!f) return { pad: {}, wait: true };
    if (f !== here) { const pad = to(f); return pad ? { pad } : null; }
    // (its worn spot is on a window's shutter, and that does not shut while he stands in its way)
    const shutter = r.changes.findIndex((c, n) => c.shut && !c.foot && s.shut[n] < 1 && Math.abs(c.floor - q.spot.floor) < 8 && Math.min(Math.abs(c.shut.x0 - q.spot.x), Math.abs(c.shut.x1 - q.spot.x)) < 60);
    if (shutter >= 0) { const x = q.spot.x - q.spot.looks * 34; return Math.abs(p.x - x) <= NEAR + 6 ? { pad: {}, wait: true } : { pad: on(x - p.x) }; }
    // (leant on it all through one coming and going he is not heard again: a few steps back first)
    if (!s.away[j.stone]) { const back = q.spot.x - q.spot.looks * (WAYS.spot + WAYS.away + 12); return { pad: on(back - p.x) }; }
    const off = q.spot.x - p.x;
    return { pad: Math.abs(off) > WAYS.spot - 10 && Math.sign(off) !== q.spot.looks ? on(off) : on(q.spot.looks) };
  }
  // called: up to it. How long it is yet (s)
  const breath = breathNow(easy), eta = st.out >= 0.5 ? 0 : st.pushed ? (0.5 - st.out) * WAYS.slide : Math.max(0, (st.kept ? 0.6 : breath - st.heard)) + 0.5 * WAYS.slide + 0.1;
  const w = way(here, plat, all, cracked, (k) => skip(k) && k !== plat);
  if (!w || w.length < 2) return { pad: {}, wait: true };
  const k = crack(here.id), old = k >= 0 && !Number.isNaN(s.cracks[k].t) ? s.cracks[k].t : 0, next = w[1];
  // (what lies cracked between the next floor that holds and the stone: he sets out over it so that the stone is there as he comes)
  let frail = 0; for (let n = 1; n < w.length - 1 && cracked(w[n].id); n++) frail++;
  const last = w.length === 2, allFrail = frail === w.length - 2, wait = last ? eta > 0.35 : allFrail && frail > 0 && eta > FLIES + (frail - 1) * (LEAVE + FLIES) + LEAVE;
  if (wait && (k < 0 || old < LEAVE)) return { pad: {}, wait: true };
  return { pad: go(next) };
}
const edgeOf = (q: Platform, x: number, d: number): number => (d > 0 ? q.x + q.width - x : x - q.x);
