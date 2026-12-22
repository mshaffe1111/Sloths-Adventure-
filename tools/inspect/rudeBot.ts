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
 *   ways    THE TREE WITH THREE WAYS UP: the exit is over him, and the deck he must reach has a net, a vine and boughs up to it: he takes the
 *           one his seed says (a different one on the next storey), so all three are climbed. By the stage's own nets, vines and floors
 */
import type { Platform } from '../../src/game/types.ts';
import { TROLLEY, type Trolley, type TrolleyState } from '../../src/game/w5Kit.ts';
import type { Pad } from '../../src/game/realPlay.ts';
import type { RudePlay } from '../../src/game/w5RudePlay.ts';
import type { Net } from '../../src/game/net.ts';
import { bloomUp, CLOTH, CUP, drawerSpan, HALF, inSpan, POUR, THIRST, tugOut } from '../../src/game/w5Rude.ts';

export const RUDE_SKILL = { creep: true, pour: true, cup: true, tug: true, flower: true, ways: true, ride: true };

interface Vined { x: number; topY: number; bottomY: number; vineType?: string }
interface Bot {
  e: { w5?: unknown; nets?: Net[] };
  sim: { p: { x: number; y: number; vx: number; vy: number; grounded: boolean; climbing: boolean; hanging?: boolean; isVineSwinging?: boolean }; platforms: Platform[]; vines?: Vined[]; stage: unknown };
  seed: number;
}
/** thrown by a flower: the ledge he steers for, till he is down */
const thrown = new WeakMap<object, { x: number; y: number; second: boolean }>();
/** a hop under way to a floor he chose: his thumb steers for its near part, holds the jump, and jumps again at the top if he needs it */
interface Hop { x0: number; x1: number; y: number; second: boolean; air: boolean; n: number }
const hops = new WeakMap<object, Hop>();
/** the way up he has chosen on this storey (its foot's y), and its kind */
const chosen = new WeakMap<object, { y: number; way: 0 | 1 | 2 }>();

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
  if (p.grounded && h.air) { hops.delete(b); return null; }
  if (!p.grounded) h.air = true;
  // (the press did not take on his landing frame: again, standing, never walked off the edge without it)
  if (!h.air) return ++h.n % 4 === 0 ? { jump: true, press: true } : { jump: true };
  const tx = Math.max(h.x0, Math.min(h.x1, p.x));
  // (short of its height at the top of the first jump: the second)
  const press = !h.second && h.air && p.vy > -90 && p.y > h.y - 24;
  if (press) h.second = true;
  // (over it, still flying on: his thumb the other way to come down on it, or on where he will be past it)
  const ahead = p.x + p.vx * 0.18, turn: Pad | null = ahead > h.x1 && p.vx > 60 ? { left: true } : ahead < h.x0 && p.vx < -60 ? { right: true } : null;
  return { ...(turn ?? (tx > p.x + 6 ? { right: true } : tx < p.x - 6 ? { left: true } : {})), ...(p.vy < 0 || press ? { jump: true } : {}), ...(press ? { press: true } : {}) };
}

/** the steps of thin floors from his to the deck, lowest first (each a hop from the last), or null */
function boughsUp(plats: readonly Platform[], from: Platform, deck: Platform): Platform[] | null {
  const steps = plats.filter((q) => q.type === 'solid' && !q.broken && q.height < 60 && q.y < from.y - 20 && q.y >= deck.y);
  const near = (a: Platform, c: Platform) => a.y - c.y > 20 && a.y - c.y <= 140 && Math.max(c.x - (a.x + a.width), a.x - (c.x + c.width)) <= 130;
  const queue: Platform[][] = steps.filter((q) => q !== deck && near(from, q)).map((q) => [q]);
  while (queue.length) {
    const path = queue.shift()!, last = path[path.length - 1];
    if (near(last, deck)) return [...path, deck];
    for (const q of steps) if (q !== deck && !path.includes(q) && near(last, q)) queue.push([...path, q]);
  }
  return null;
}

/** the tree: up to the next deck by the way his seed says */
function waysUp(b: Bot): Pad | null {
  const p = b.sim.p, st = b.sim.stage as { exitTotemX?: number; exitTotemY?: number; config?: { travel?: string } }, plats = b.sim.platforms;
  if (st.config?.travel !== 'up' || st.exitTotemY === undefined || p.y - st.exitTotemY < (chosen.has(b) ? 20 : 150)) return null;
  const under = (q: Platform) => q.type === 'solid' && !q.broken && Math.abs(q.y - p.y) < 4 && p.x >= q.x - 12 && p.x <= q.x + q.width + 12;
  const here = plats.find(under);
  if (!here) return null;
  // (the next deck over him: a floor a storey up that a vine, a net and boughs all end on)
  const nets = b.e.nets ?? [], vines = (b.sim.vines ?? []).filter((v) => v.vineType === 'tree_climb');
  const foot = (y: number) => Math.abs(y - p.y) < 40;
  const c = chosen.get(b);
  let base = c && plats.find((q) => Math.abs(q.y - c.y) < 1) && p.y < c.y - 4 && p.y > c.y - 330 && here.height < 60 && here.width < 150 ? c : null;
  // (on a bough he did not mean to be on, fallen to it from the storey over: up again by the boughs, from the wide floor under it)
  if (!base && here.width < 150 && here.height < 60) {
    const under = plats.filter((q) => q.type === 'solid' && !q.broken && q.width > 180 && q.y > p.y + 10).sort((a, d) => a.y - d.y)[0];
    if (under) chosen.set(b, (base = { y: under.y, way: 2 }));
  }
  const from = base ? plats.filter((q) => Math.abs(q.y - base.y) < 1).sort((a, d) => d.width - a.width)[0] : here;
  for (const deck of plats.filter((q) => q.type === 'solid' && !q.broken && from.y - q.y > 200 && from.y - q.y < 520 && q.width > 180).sort((a, d) => d.y - a.y)) {
    const net = nets.find((n) => !n.off && (base || foot(n.bottom)) && n.top <= deck.y && (Math.abs(n.x1 - deck.x) < 30 || Math.abs(n.x0 - deck.x - deck.width) < 30));
    const vine = vines.find((v) => (base || foot(v.bottomY)) && v.topY <= deck.y && v.x > deck.x && v.x < deck.x + deck.width);
    const steps = boughsUp(plats, from, deck);
    if (!net || !vine || !steps) continue;
    if (!base) chosen.set(b, { y: from.y, way: ((b.seed + Math.round(from.y / 350)) % 3) as 0 | 1 | 2 });
    const way = chosen.get(b)!.way;
    const walk = (x: number, near: number): Pad | null => (x - p.x > near ? { right: true } : p.x - x > near ? { left: true } : null);
    if (way === 0 && !base) return walk((net.x0 + net.x1) / 2, 30) ?? { up: true };
    if (way === 1 && !base) return walk(vine.x, 8) ?? { up: true };
    // (the boughs: the first step he is not on or over yet)
    const next = steps.find((q) => q.y < p.y - 8);
    if (!next) return null;
    const edge = Math.max(next.x + 20, Math.min(next.x + next.width - 20, p.x));
    const gap = Math.abs(edge - p.x);
    // (from the wide floor he walks right up to it first: a hop's Up beside the trunk's vine would take the vine)
    if (gap > (here.width > 180 ? 45 : 95)) {
      const lim = edge > p.x ? here.x + here.width - 8 : here.x + 8;
      if (Math.abs(lim - p.x) > 10 && Math.sign(lim - p.x) === Math.sign(edge - p.x)) return edge > p.x ? { right: true } : { left: true };
    }
    return hopTo(b, next);
  }
  return null;
}
function ride(b: Bot): Pad | null {
  const p = b.sim.p, tv = (b.e.w5 as { trolleyView?: ReadonlyArray<{ tr: Trolley; st: TrolleyState }> } | null | undefined)?.trolleyView;
  if (!tv?.length || !p.grounded || p.climbing) return null;
  const way = Math.sign(((b.sim.stage as { exitTotemX?: number }).exitTotemX ?? p.x) - p.x) || 1;
  const go: Pad = way > 0 ? { right: true } : { left: true };
  for (const { tr, st } of tv) {
    if (!tr.rail) continue;
    const top = tr.y - TROLLEY.h;
    if (Math.abs(p.y - top) < 3 && p.x > st.x - 12 && p.x < st.x + TROLLEY.w + 12) {
      const there = way > 0 ? st.x > tr.rail.x1 - 6 : st.x + TROLLEY.w < tr.rail.x0 + 6;
      const mid = st.x + TROLLEY.w / 2;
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
export function rudeBotStep(bot: unknown): Pad | null {
  const b = bot as Bot;
  const r = (b.e.w5 as { rude?: RudePlay | null } | null | undefined)?.rude;
  const hop = hopping(b);
  if (hop) return hop;
  if (RUDE_SKILL.ways && b.sim.p.grounded && !b.sim.p.climbing && !b.sim.p.hanging) { const up = waysUp(b); if (up) return up; }
  if (RUDE_SKILL.ride) { const over = ride(b); if (over) return over; }
  if (!r) return null;
  const p = b.sim.p, v = r.view, w = v.w, plats = b.sim.platforms;
  const way = (Math.sign(((b.sim.stage as { exitTotemX?: number }).exitTotemX ?? p.x) - p.x) || 1) as -1 | 1;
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
  if (r.dozing) return go(way);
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
    const stand = way > 0 ? d.x0 - HALF - 34 : d.x1 + HALF + 34;
    if (dist(stand) < -120 || dist(stand) > 260) continue;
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
    if (!on(q.y)) continue;
    const near = way > 0 ? q.x0 : q.x1, far = way > 0 ? q.x1 : q.x0;
    const d = dist(near) - POUR.half - POUR.body - HALF;
    const s = v.pourers[i];
    if (d > 0 && d < 40 && !(s.phase === 'rest' && s.t < 0.5)) return {};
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
