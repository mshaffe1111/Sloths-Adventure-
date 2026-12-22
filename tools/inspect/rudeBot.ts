/**
 * The bots and World 5's rude pieces (ENG-W5G; w5Rude.ts, run by w5RudePlay.ts): what a player does at each, any stage's by its data. One hook in
 * firsttimer.ts pad(). Each skill is planted off in rudeRow.test.ts and goes RED.
 *   creep   a cloth ahead: ducked at its mouth he goes in under it and out at the far end. On an even seed at every cloth; on an odd seed only
 *           where something close over it makes under the only way (else he hops over, as every bot hops a block)
 *   pour    a butler pours ahead: he waits short of where the pour reaches till the rest begins, then goes, and does not stop in it
 *   cup     on an even seed, and for the last butler always: he stands still in front of the cup until it is put away
 *   tug     a ribbon ahead: he stands still by it (clear of its drawer) until Dot has pulled it
 *   flower  a wilted flower ahead: he stands by it until the butler tips over it, steps out of the pour, and again till it stands; then into it,
 *           and on for the ledge it throws him to
 *   ride    a trolley on a rail over a gap: he waits on the bark by its stretch till it has come in to him, hops on its tray, stands still on it to
 *           the far bank, and walks off
 *   low     a butler over the rail: he ducks on the tray before he comes under him, and stays low till he is past
 *   ways    THE TREE: he follows its plan (treePlan.ts), storey by storey, to the next ways up, wherever the shrine is; of a storey's net, vine
 *           and boughs he takes the one his seed says (a different one on the next storey), so all are climbed
 */
import type { Platform } from '../../src/game/types.ts';
import { TROLLEY, type Trolley, type TrolleyState } from '../../src/game/w5Kit.ts';
import type { Pad } from '../../src/game/realPlay.ts';
import type { RudePlay } from '../../src/game/w5RudePlay.ts';
import { NET, type Net } from '../../src/game/net.ts';
import { wayOn } from './wayOn.ts'; // ENG-BOTS2
import { floorAt, isBough, offNet, TREE, treePlan, type Leg, type PadsWay, type TreePlan } from './treePlan.ts';
import { eyeOf, type EyeHost } from './timingEye.ts'; // ENG-BOTS2
import { bloomUp, CLOTH, CUP, drawerSpan, HALF, inSpan, POUR, pourSecs, THIRST, tugOut, type PourerState } from '../../src/game/w5Rude.ts';

export const RUDE_SKILL = { creep: true, pour: true, cup: true, tug: true, flower: true, ways: true, ride: true, low: true };

interface Vined { x: number; topY: number; bottomY: number; vineType?: string }
interface Bot {
  e: { w5?: unknown; nets?: Net[] };
  sim: { t: number; e?: unknown; p: { x: number; y: number; vx: number; vy: number; grounded: boolean; climbing: boolean; hanging?: boolean; isVineSwinging?: boolean; netId?: number; netTravel?: number }; platforms: Platform[]; vines?: Vined[]; stage: unknown };
  seed: number;
}
/** thrown by a flower: the ledge he steers for, till he is down */
const thrown = new WeakMap<object, { x: number; y: number; second: boolean }>();
/** a hop under way to a floor he chose: his thumb steers for its near part, holds the jump, and jumps again at the top if he needs it */
interface Hop { x0: number; x1: number; y: number; second: boolean; air: boolean; n: number; /** a vine he leaps to (its x): Up held as he comes to it */ vine?: number; /** back onto an open flower: he has begun to come down on it (true), so the next way up is its throw */ toss?: boolean }
const hops = new WeakMap<object, Hop>();

/** start a hop from the ground to the floor q */
function hopTo(b: Bot, q: { x: number; y: number; width: number }): Pad {
  const p = b.sim.p;
  const m = Math.min(24, q.width / 3);
  hops.set(b, { x0: q.x + m, x1: q.x + q.width - m, y: q.y, second: false, air: false, n: 0 });
  const tx = Math.max(q.x + m, Math.min(q.x + q.width - m, p.x));
  return { ...(tx > p.x + 6 ? { right: true } : tx < p.x - 6 ? { left: true } : {}), jump: true, press: true };
}
function hopping(b: Bot): Pad | null {
  const h = hops.get(b), p = b.sim.p;
  if (!h) return null;
  if (p.climbing) { hops.delete(b); return null; }
  if (p.grounded && h.air) { hops.delete(b); return null; }
  if (!p.grounded) h.air = true;
  // (a leap to a vine: a run's hop out over the drop, his thumb up as he comes to it; the second jump if he is sinking short of it)
  if (h.vine !== undefined) {
    const go: Pad = h.vine > p.x + 4 ? { right: true } : h.vine < p.x - 4 ? { left: true } : {}, near = Math.abs(h.vine - p.x) < 50;
    if (!h.air) return ++h.n % 4 === 0 ? { ...go, jump: true, press: true } : { ...go, jump: true };
    const again = !h.second && !near && p.vy > -60;
    if (again) h.second = true;
    return { ...go, ...(near ? { up: true } : {}), ...(p.vy < 0 || again ? { jump: true } : {}), ...(again ? { press: true } : {}) };
  }
  // (the press did not take on his landing frame: again, standing, never walked off the edge without it)
  if (!h.air) return ++h.n % 4 === 0 ? { jump: true, press: true } : { jump: true };
  // (the flower has thrown him: the hop is over, on for the ledge)
  if (h.toss !== undefined) { if (p.vy > 0) h.toss = true; else if (h.toss && p.vy < -60) { hops.delete(b); return null; } }
  const tx = Math.max(h.x0, Math.min(h.x1, p.x));
  // (short of its height at the top of the first jump: the second)
  const press = !h.second && h.air && p.vy > -90 && p.y > h.y - 24;
  if (press) h.second = true;
  // (over it, still flying on: his thumb the other way to come down on it, or on where he will be past it)
  const ahead = p.x + p.vx * 0.18, turn: Pad | null = ahead > h.x1 && p.vx > 60 ? { left: true } : ahead < h.x0 && p.vx < -60 ? { right: true } : null;
  return { ...(turn ?? (tx > p.x + 6 ? { right: true } : tx < p.x - 6 ? { left: true } : {})), ...(p.vy < 0 || press ? { jump: true } : {}), ...(press ? { press: true } : {}) };
}

/** the tree's plan for this run (treePlan.ts), off the stage as it is laid; read again when a crumbling bough breaks or grows back: a broken one is no way
 *  on (it grows back only off his screen, regrow.ts), so he takes another, as a player does */
const plans = new WeakMap<object, { key: string; plan: TreePlan | null }>();
export function treeOf(bot: unknown): TreePlan | null {
  const b = bot as Bot;
  if (!RUDE_SKILL.ways || (b.sim.stage as { config?: { travel?: string } }).config?.travel !== 'up') return null;
  const gone = b.sim.platforms.filter((q) => q.type === 'fragile' && q.broken).map((q) => q.id), key = gone.join(' ');
  let c = plans.get(b.sim);
  if (!c || c.key !== key) plans.set(b.sim, (c = { key, plan: treePlan(b.sim.stage, b.seed, new Set(gone), (b.e.w5 as { web?: { groups?: readonly PadsWay[] } | null } | null | undefined)?.web?.groups ?? []) }));
  return c.plan;
}
/** the steam he rides, and to where; when he saw it begin to lift */
const rides = new WeakMap<object, { x: number; b: Platform; lx: number; top: number; t0: number; off: boolean }>();
const lifted = new WeakMap<object, number>();
/** warm air lifts a leaf at (x, y) now: a fall's spray (w4Play.ts) or a teapot's steam (darePiece.ts), each read by its shape */
const lifts = (b: Bot, x: number, y: number): boolean => {
  const e = b.sim.e as { w4?: { inUpdraft?: (x: number, y: number) => boolean } | null; pieces?: ReadonlyArray<{ kind: string; lifts?: (x: number, y: number) => boolean }> };
  return !!e.w4?.inUpdraft?.(x, y) || !!e.pieces?.some((q) => q.kind === 'dare' && q.lifts?.(x, y));
};
/** on the steam: the leaf held, up its middle till he is over the floor he goes to, then out to it, held till he is down */
function riding(b: Bot): Pad | null {
  const r = rides.get(b), p = b.sim.p;
  if (!r) return null;
  if (p.climbing || (p.grounded && b.sim.t - r.t0 > 0.25)) { rides.delete(b); return null; }
  if (!r.off && (p.y < r.b.y - 30 || (p.y - 32 < r.top + 26))) r.off = true;
  const x = r.off ? r.lx : r.x;
  return { ...(x - p.x > (r.off ? 6 : 24) ? { right: true } : p.x - x > (r.off ? 6 : 24) ? { left: true } : {}), jump: true };
}
/** the net he took, by the plan */
const taking = new WeakMap<object, Leg>();
/** THE TREE: the way his seed says, from whatever floor he is on. The road along a storey is the first-timer's own (his route is this plan's);
 *  here: the net, the vine and the boughs, taken when he is by them */
function waysUp(b: Bot): Pad | null {
  const plan = treeOf(b), p = b.sim.p;
  if (!plan) return null;
  const to = (x: number, near: number): Pad | null => (x - p.x > near ? { right: true } : p.x - x > near ? { left: true } : null);
  if (p.climbing) {
    // (on a net: up it and across to the side its floor is on; at its top, up puts him on a floor within the engine's reach)
    const l = p.netId === undefined ? null : offNet(plan, p.netId, taking.get(b));
    if (!l) return null;
    const n = l.net!, top = n.top + NET.hands;
    const x = Math.max(n.x0 + 4, Math.min(n.x1 - 4, Math.max(l.b.x + 6, Math.min(l.b.x + l.b.width - 6, p.x))));
    const far = l.b.x > p.x ? l.b.x - p.x : p.x - l.b.x - l.b.width;
    hops.delete(b);
    if (l.b.y > n.bottom - 14 && l.b.y > top + 12) return { ...(to(x, 6) ?? {}), down: true };
    // (grabbed at its very top: a step down first, the engine's vault waits for a climb)
    if (p.y <= top + 0.5 && (p.netTravel ?? 0) <= 4) return { down: true };
    if (p.y > top + 0.5) return { ...(to(x, 6) ?? {}), up: true };
    if (far > 30) return to(x, 0) ?? { up: true };
    const m = Math.min(24, l.b.width / 3);
    hops.set(b, { x0: l.b.x + m, x1: l.b.x + l.b.width - m, y: l.b.y, second: true, air: true, n: 0 });
    return { up: true };
  }
  if (!p.grounded || p.hanging) return null;
  const here = floorAt(b.sim.platforms, p), l = here && plan.next.get(here.id);
  if (!here || !l) return null;
  // (leaf pads: to the lip on his own legs; the web skill has him from there)
  if (l.kind === 'pads') return null;
  if (l.kind === 'steam') {
    if (Math.abs(l.x - p.x) > 260) return null;
    const on = lifts(b, l.x, p.y - 40);
    if (!on) lifted.delete(b); else if (!lifted.has(b)) lifted.set(b, b.sim.t);
    const go = to(l.x, 40);
    if (go) return go;
    // (a pot that breathes: as its pour begins, never at its end; a steady one at once)
    if (!on || b.sim.t - lifted.get(b)! > 1.5 && b.sim.t - lifted.get(b)! < 6) return {};
    rides.set(b, { x: l.x, b: l.b, lx: l.lx, top: l.top!, t0: b.sim.t, off: false });
    return { jump: true, press: true };
  }
  if (l.kind !== 'hop') {
    if (Math.abs(l.x - p.x) > 260) return null;
    taking.set(b, l);
    if (l.leap !== undefined) {
      const go = to(l.x, 10);
      if (go) return go;
      hops.set(b, { x0: l.leap, x1: l.leap, y: l.b.y, second: false, air: false, n: 0, vine: l.leap });
      return { ...(l.leap > p.x ? { right: true } : { left: true }), jump: true, press: true };
    }
    return to(l.x, l.kind === 'net' ? 24 : 8) ?? { up: true };
  }
  // (from one of a storey's own floors to the next: his own legs, as on any road)
  if (l.a.y - l.b.y < 20 || (!isBough(here) && !isBough(l.b) && (l.a.y - l.b.y < 90 || Math.abs(l.x - p.x) > 200))) return null;
  const m = Math.min(24, l.b.width / 3), edge = Math.max(l.b.x + m, Math.min(l.b.x + l.b.width - m, p.x)), gap = Math.abs(edge - p.x);
  if (gap > 260) return null;
  // (from a wide floor he walks right up to it first: a hop's Up beside the trunk's vine would take the vine)
  if (gap > (here.width > TREE.wide ? 45 : 95)) {
    const lim = edge > p.x ? here.x + here.width - 8 : here.x + 8;
    if (Math.abs(lim - p.x) > 10 && Math.sign(lim - p.x) === Math.sign(edge - p.x)) return edge > p.x ? { right: true } : { left: true };
  }
  return hopTo(b, l.b);
}
/** the way on along the ground: the shrine's side, but on a tree the plan's next move (its road folds back: the shrine's side is the wrong one on every other storey). Kept
 *  while he stands on something the plan has no floor for (a pulled drawer, a tray) */
const lastWay = new WeakMap<object, -1 | 1>();
/** (off a tree: wayOn.ts, ENG-BOTS2's, a room's door out or the shrine's side) */
function wayHere(b: Bot): -1 | 1 {
  const p = b.sim.p, exit = wayOn(b.sim as never), plan = treeOf(b);
  if (!plan) return exit;
  const here = floorAt(b.sim.platforms, p), l = here && plan.next.get(here.id);
  if (l) { const d = Math.abs(l.x - p.x) > 12 ? l.x - p.x : l.lx - p.x; if (Math.abs(d) > 4) lastWay.set(b, d > 0 ? 1 : -1); }
  return lastWay.get(b) ?? exit;
}
function ride(b: Bot): Pad | null {
  const p = b.sim.p, tv = (b.e.w5 as { trolleyView?: ReadonlyArray<{ tr: Trolley; st: TrolleyState }> } | null | undefined)?.trolleyView;
  if (!tv?.length || !p.grounded || p.climbing) return null;
  const way = wayHere(b);
  const go: Pad = way > 0 ? { right: true } : { left: true };
  for (const { tr, st } of tv) {
    if (!tr.rail) continue;
    const top = tr.y - TROLLEY.h;
    if (Math.abs(p.y - top) < 3 && p.x > st.x - 12 && p.x < st.x + TROLLEY.w + 12) {
      const there = way > 0 ? st.x > tr.rail.x1 - 6 : st.x + TROLLEY.w < tr.rail.x0 + 6;
      const mid = st.x + TROLLEY.w / 2;
      const pours = (b.e.w5 as { rude?: RudePlay | null }).rude?.view.w.pourers ?? [];
      if (RUDE_SKILL.low && pours.some((q) => q.rail && Math.abs(q.y - tr.y) < 1 && (q.x0 - p.x) * way < 110 && (q.x0 - p.x) * way > -50)) return { down: true };
      return there ? go : Math.abs(mid - p.x) > 26 ? (mid > p.x ? { right: true } : { left: true }) : {};
    }
    if (Math.abs(p.y - tr.y) > 3) continue;
    const near = way > 0 ? tr.x0 : tr.x1, d = (near - p.x) * way;
    if (((way > 0 ? tr.rail.x0 : tr.rail.x1) - p.x) * way < 0 || d > 300) continue;
    // (it is in at his end: onto its tray)
    const side = way > 0 ? st.x - p.x : p.x - st.x - TROLLEY.w;
    if (st.phase !== 'home' && st.phase !== 'roll' && side > -30 && side < 120) return hopTo(b, { x: st.x, y: top, width: TROLLEY.w });
    const stand = near - way * 48;
    return Math.abs(stand - p.x) > 16 ? (stand > p.x ? { right: true } : { left: true }) : {};
  }
  return null;
}
/** s since his pour last ended (minus: till this one ends); far off in the rest of his count */
const sinceRest = (s: PourerState, easy: boolean): number => (s.phase === 'rest' ? s.t : s.phase === 'pour' ? s.t - pourSecs('pour', easy) : -99);
/** s till he pours next (0 while he pours), by a count `err` s off the true one: the whole round is off, so a clear moment never goes missing */
function tillPour(s: PourerState, easy: boolean, err: number): number {
  const K = ['rest', 'lift', 'tip', 'pour'] as const, len = K.map((k) => pourSecs(k, easy)), round = len.reduce((a, b) => a + b, 0), tip = round - len[3];
  const at = (((len.slice(0, K.indexOf(s.phase)).reduce((a, b) => a + b, 0) + s.t + err) % round) + round) % round;
  return Math.max(0, tip - at);
}
/** (ENG-BOTS2, for DIRECT-59's room 5) two of them turn about over one stretch: he goes when neither pours nor will for this long (s) */
const PAIR = { clear: 1.15 } as const;
export function rudeBotStep(bot: unknown): Pad | null {
  const b = bot as Bot;
  const r = (b.e.w5 as { rude?: RudePlay | null } | null | undefined)?.rude;
  const hop = hopping(b);
  if (hop) return hop;
  const air = riding(b);
  if (air) return air;
  const up = waysUp(b); if (up) return up;
  if (RUDE_SKILL.ride) { const over = ride(b); if (over) return over; }
  if (!r) return null;
  const p = b.sim.p, v = r.view, w = v.w, plats = b.sim.platforms;
  const way = wayHere(b);
  const go = (d: -1 | 1): Pad => (d > 0 ? { right: true } : { left: true });
  const to = (x: number, near = 8): Pad => (x - p.x > near ? { right: true } : p.x - x > near ? { left: true } : {});
  if (p.climbing || p.hanging || p.isVineSwinging) return null;
  // (thrown by the flower: on for the ledge, the second jump at the top of the throw, the leaf held as he comes down)
  const t = thrown.get(b);
  if (t) {
    if (p.grounded && p.vy >= 0) thrown.delete(b);
    else {
      // (at the top of the throw, short of the ledge: the second jump)
      const press = !t.second && !p.grounded && p.vy > -120 && (t.x - p.x) * way > -20;
      if (press) t.second = true;
      return { ...go(way), ...(press || t.second ? { jump: true } : {}), ...(press ? { press: true } : {}) };
    }
  }
  // (A HUMAN EYE, timingEye.ts, ENG-BOTS2: World 5's own levels)
  const eye = 'harms' in (bot as object) ? eyeOf(bot as EyeHost) : null;
  if (r.dozing) { eye?.miss(); return go(way); }
  if (!p.grounded) return null;
  // (up on a pulled drawer or a bare table: the ledge past it, a double jump)
  for (const [i, g] of (w.tugs ?? []).entries()) {
    const id = g.kind === 'drawer' ? g.step : w.cloths?.[g.cloth!].bare, q = plats.find((f) => f.id === id);
    if (!RUDE_SKILL.tug || !tugOut(v.tugs[i]) || !q || q.broken || Math.abs(p.y - q.y) > 3 || p.x < q.x - 12 || p.x > q.x + q.width + 12) continue;
    const led = plats.filter((f) => f.type === 'solid' && !f.broken && f.y < q.y - 20 && f.y > q.y - 175 && f.width > 200 && (way > 0 ? f.x - q.x - q.width : q.x - f.x - f.width) > -4 && (way > 0 ? f.x - q.x - q.width : q.x - f.x - f.width) < 200)[0];
    if (!led) continue;
    const lip = way > 0 ? q.x + q.width : q.x;
    return (lip - p.x) * way > 14 ? (way > 0 ? { right: true } : { left: true }) : hopTo(b, led);
  }
  const on = (y: number) => Math.abs(p.y - y) < 4;
  /** px ahead of him to x, the way he goes (negative: behind) */
  const dist = (x: number) => (x - p.x) * way;

  // a flower to water comes before the way on past it
  if (RUDE_SKILL.flower) for (const [i, f] of (w.thirsty ?? []).entries()) {
    const s = v.thirsty[i];
    if (!on(f.y) || v.under >= 0 || dist(f.x) < -THIRST.w * 2 || dist(f.x) > 330) continue;
    if (bloomUp(s)) {
      // (into it: it tosses him; the ledge is the wood past it, too high to jump)
      const led = plats.filter((q) => q.type === 'solid' && !q.broken && q.y < f.y - 150 && dist(way > 0 ? q.x : q.x + q.width) > 0).sort((a, c) => Math.abs(a.x - f.x) - Math.abs(c.x - f.x))[0];
      if (led) {
        if (Math.abs(p.x - f.x) < THIRST.w / 2 + 40) thrown.set(b, { x: led.x, y: led.y, second: false });
        // (already past it, in the pocket under the ledge, where walking on only leans on the wood: a hop back onto it. DIRECT-56's find, 5-6)
        const bloom = plats.find((q) => q.id === f.bloom);
        if (bloom && !bloom.broken && dist(f.x) < -THIRST.w / 2) { const pad = hopTo(b, bloom), h = hops.get(b)!; h.second = true; h.toss = false; return pad; }
        return go(way);
      }
      continue;
    }
    const k = (w.pourers ?? []).findIndex((q) => Math.abs(q.y - f.y) < 1 && f.x >= q.x0 && f.x <= q.x1);
    if (k < 0) continue;
    const ps = v.pourers[k];
    const locked = (ps.phase === 'tip' || ps.phase === 'pour') && Math.abs(ps.x - f.x) <= THIRST.reach;
    // (he tips over the flower: one step back out of the pour; else by the flower, so that is where the late pour goes)
    if (locked) return to(f.x - way * (POUR.half + POUR.body + 40), 10);
    return ps.phase === 'pour' ? to(f.x - way * 80, 14) : to(f.x, 8);
  }

  // under a cloth: on, out at the far end
  if (v.under >= 0) return { ...go(way), down: true };

  if (RUDE_SKILL.tug) for (const [i, g] of (w.tugs ?? []).entries()) {
    const s = v.tugs[i];
    if (g.kind === 'drawer' && tugOut(s) && on(g.y)) {
      // (it is out: from the floor onto it, one hop, if the way on is wood he cannot jump to from here)
      const q = plats.find((f) => f.id === g.step), wall = plats.find((f) => f.type === 'solid' && !f.broken && f.height > 60 && f.y < g.y - 150 && dist(way > 0 ? f.x : f.x + f.width) > -10 && dist(way > 0 ? f.x : f.x + f.width) < 460);
      if (q && !q.broken && wall && Math.abs(q.x + q.width / 2 - p.x) < 300) return Math.abs(q.x + q.width / 2 - p.x) > 70 ? to(q.x + q.width / 2, 60) : hopTo(b, q);
    }
    if (g.refuse || tugOut(s) || !on(g.y)) continue;
    const d = g.kind === 'drawer' ? drawerSpan(g) : { x0: g.x, x1: g.x };
    // (a drawer comes out toward the way on: on a tree its own side is his, whatever his road does next. DIRECT-57)
    const on1 = g.kind === 'drawer' && treeOf(b) ? (g.side ?? -1) : way;
    const stand = on1 > 0 ? d.x0 - HALF - 34 : d.x1 + HALF + 34, off = (stand - p.x) * on1;
    if (off < -120 || off > 260) continue;
    return to(stand, 14);
  }
  if (RUDE_SKILL.cup) for (const [i, c] of (w.cuppers ?? []).entries()) {
    const s = v.cuppers[i];
    if ((b.seed % 2 !== 0 && !c.bow) || !on(c.y) || s.phase === 'done' || c.dir !== -way) continue;
    const d = dist(c.x);
    if (d > 0 && d < CUP.out + CUP.touch + 60) return {};
  }
  // a pour ahead: short of its reach until he rests; in it, never still
  if (RUDE_SKILL.pour) for (const [i, q] of (w.pourers ?? []).entries()) {
    if (!on(q.y) || q.rail) continue;
    const near = way > 0 ? q.x0 : q.x1, far = way > 0 ? q.x1 : q.x0;
    const d = dist(near) - POUR.half - POUR.body - HALF;
    const s = v.pourers[i];
    if (eye) {
      // (he has watched the count round; then he goes as the pour ends on his own count of it)
      const spout = `pour ${q.x0}`, easy = !!(b.e as { easy?: boolean }).easy, round = (['rest', 'lift', 'tip', 'pour'] as const).reduce((n, k) => n + pourSecs(k, easy), 0);
      if (d > 0 && d < 40 && !eye.going(spout, 1)) {
        const pair = (w.pourers ?? []).map((o, k) => ({ o, s: v.pourers[k] })).filter(({ o }) => o.x0 === q.x0 && o.x1 === q.x1 && on(o.y));
        const ended = sinceRest(s, easy) + eye.err(spout);
        const now = pair.length > 1 ? pair.every((o) => tillPour(o.s, easy, eye.err(spout)) >= PAIR.clear) : ended >= 0 && ended < 0.5;
        // (by a pair he waits right at the end of their reach: every step of the clear time counts)
        if (pair.length > 1 && d > 10) return go(way);
        if (!eye.watched('pour', spout, round) || !now) return {};
        eye.went(spout);
      }
      // (past a pair he has no time to stop at the table and look: up onto it out of his run)
      const c = (w.cloths ?? []).findIndex((o) => on(o.y) && dist(way > 0 ? o.x0 : o.x1) - HALF >= -2 && dist(way > 0 ? o.x0 : o.x1) - HALF < 60);
      if (d > -80 && c >= 0 && !v.cloths[c].off && eye.going(spout, 1) && (w.pourers ?? []).filter((o) => o.x0 === q.x0 && o.x1 === q.x1 && on(o.y)).length > 1) {
        const o = w.cloths![c], edge = dist(way > 0 ? o.x0 : o.x1) - HALF;
        return edge > 45 ? go(way) : hopTo(b, { x: o.x0, y: o.y - CLOTH.up, width: o.x1 - o.x0 });
      }
    } else if (d > 0 && d < 40 && !(s.phase === 'rest' && s.t < 0.5)) return {};
    if (d <= 0 && dist(far) > 0) {
      const inIt = (w.cloths ?? []).some((c) => on(c.y) && dist(way > 0 ? c.x0 : c.x1) > -CLOTH.bark && inSpan(c, p.x + way * CLOTH.bark));
      if (!inIt) return go(way);
    }
  }
  if (RUDE_SKILL.creep) for (const [i, c] of (w.cloths ?? []).entries()) {
    if (!on(c.y)) continue;
    const d = dist(way > 0 ? c.x0 : c.x1) - HALF;
    if (d < -4 || d > CLOTH.mouth - 24) continue;
    const top = c.y - CLOTH.up;
    const lid = plats.some((q) => q.type === 'solid' && !q.broken && q.x < c.x1 && q.x + q.width > c.x0 && q.y < top - 1 && q.y + q.height > top - 90);
    if (lid || (b.seed % 2 === 0 && !v.cloths[i].off)) return { ...go(way), down: true };
  }
  return null;
}
