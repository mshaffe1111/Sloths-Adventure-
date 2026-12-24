/**
 * THE BOTS AND THE NEIGHBOURS (ENG-W6HERD; neighbours.ts, pieces/neighboursPiece.ts): what a player who has met each of them once does, on any
 * stage's rows by its data, with the game's own moves. One hook in firsttimer.ts pad(). The hops themselves are his own, with his own misses.
 * HERD_SKILL.on off is the control: he plays on as if their backs were stones.
 *   wait    for a back that is down or on its way over, for a yawn to be all the way open or a mouth shut for good; on the heron till its head is up;
 *           on the herd's last back till it has brought him there. Shivering under him, he goes while there is anything to go to
 *   arch    at the end of a line, up with both hands; he hangs till one waits under him, and lets go
 *   breath  he stands still while she breathes in; lifted, he holds his leaf open, and steers over the bank once he is above it
 */
import { breathAt, faceOf, HERD, leftOf, shiverOf, WHO, type Back } from '../../src/game/neighbours.ts';
import type { HerdRun, Neighbour, NeighboursPiece } from '../../src/game/pieces/neighboursPiece.ts';
import type { Pad } from '../../src/game/realPlay.ts';
import type { Platform, PlayerState } from '../../src/game/types.ts';

export const HERD_SKILL = { on: true };
/** the widest gap he sets off over without a second thought (px), how near a lip he waits (px: he hops from a stand there), how soon he sees a thing (s, at most) */
const FAR = 128, LIP = 24, SEES = 0.45;

interface Bot {
  e: { pieces?: ReadonlyArray<{ kind: string }>; standingOnId: number; easy: boolean };
  sim: { p: PlayerState; platforms: Platform[]; stage: unknown };
  who: { stopReact: number };
  way: number;
  prog: { target(p: PlayerState, ahead: number): { x: number; y: number } | null };
}
type Step = { pad: Pad; wait?: true } | null;
const on = (d: number): Pad => (d > 0 ? { right: true } : { left: true });
/** still, near the middle of what he stands on */
const still = (p: PlayerState, mid: number, room: number): Step => ({ pad: Math.abs(mid - p.x) > room ? on(mid - p.x) : {}, wait: true });
/** up near its lip, to wait there */
const atLip = (p: PlayerState, b: { x: number; w: number }, d: number): Step => { const left = (b.x + (d * b.w) / 2 - p.x) * d; return { pad: left > LIP + 10 ? on(d) : left < LIP - 16 ? on(-d) : {}, wait: true }; };

/** the great breath: still on her back, then up under his leaf, and over the bank */
function breathStep(p: PlayerState, b: Back, high: number, air: number, easy: boolean, platforms: readonly Platform[]): Step {
  // (she looks at the bank she lifts him to)
  const d = b.face;
  const a = breathAt(air, easy), over = Math.abs(p.x - b.x) < b.w / 2 + 190;
  if (Number.isNaN(air) || !over) return null;
  if (b.on) return still(p, b.x - d * 8, 26);
  if (p.grounded || p.swim) return null;
  const bank = platforms.filter((q) => q.type === 'solid' && !q.broken && q.art !== 'kit' && q.width > 60 && q.y < b.y - 60 && ((d > 0 ? q.x : q.x + q.width) - b.x) * d > 0).sort((q, r) => Math.abs(q.x - b.x) - Math.abs(r.x - b.x))[0];
  if (!bank) return null;
  const lip = d > 0 ? bank.x : bank.x + bank.width, in_ = (p.x - lip) * d;
  // (he holds the leaf open as long as he is on his way; over the bank, he lets go)
  if (in_ > 34) return { pad: {} };
  // (flick up, and keep holding: the second jump, and the leaf after it)
  const flick = p.vy > -260 && p.jumpsLeft > 0 && !p.isDoubleJumping && p.y > bank.y - 40;
  const up = p.y < bank.y - 26 || (a.phase !== 'out' && p.y < bank.y);
  return { pad: { jump: true, ...(flick ? { press: true } : {}), ...(up ? on(d) : (p.x - b.x) * d > b.w / 2 + 30 ? on(-d) : {}) } };
}

function herdStep(b: Bot, w: NeighboursPiece, h: HerdRun, d: number): Step {
  // (off the bank, at the first of them)
  const lip = h.h.row.x, one = h.lines[0].b[0];
  if (!h.started && !h.over && b.sim.p.grounded && d > 0 && b.sim.p.x < lip + 8 && b.sim.p.x > lip - 120 && one.phase === 'up') return hopTo(b, b.sim.p, lip, d, { x: one.x, near: 20 });
  const p = b.sim.p, plan = h.h.plan, l = h.lines[h.line].b, under = h.lines[h.line].plat.findIndex((q) => q.id === b.e.standingOnId), cur = p.grounded && under >= 0 ? under : h.cur, last = cur === l.length - 1;
  if (!h.started || h.over) return null;
  if (h.h.row.breath !== undefined && !Number.isNaN(h.air)) { const s = breathStep(p, h.breather, h.h.row.breath, h.air, b.e.easy, b.sim.platforms); if (s) return s; }
  if (p.hanging) {
    if (!h.passing) return { pad: {}, wait: true };
    const at = l[0];
    return at.phase === 'up' && Math.abs(at.x - p.x) < at.w / 2 - 24 && Math.abs(at.v) < 40 ? { pad: { down: true } } : { pad: {}, wait: true };
  }
  // (up for the arch: he holds the jump till his hands are on it)
  if (!p.grounded && !h.passing && cur >= 0 && last && plan.arches[h.line] && l[cur].off < 0.7 && p.x > plan.arches[h.line].x0 - 20) return { pad: p.vy < 60 ? { jump: true } : {} };
  if (!p.grounded || cur < 0 || h.passing) return null;
  const here = l[cur];
  if (!here.on && cur !== under) return null;
  const arch = plan.arches[h.line];
  if (last && arch) {
    // (under it, and it is close enough: straight up)
    const below = p.x > arch.x0 + 6 && p.x < arch.x1 - 6;
    if (below && here.off === 0 && (h.s > h.by - 40 || p.x > arch.x0 + 60)) return { pad: { jump: true, press: true } };
    return still(p, here.x, 24);
  }
  if (last) return h.h.row.breath !== undefined ? still(p, here.x, 24) : h.s < h.by - 24 ? atLip(p, here, d) : null;
  const next = l[cur + 1], after = l[cur + 2];
  // (a tired one ahead: over her, once there is not time enough left on her for him; else quickly on and off, as any small one)
  if (next === h.tiring && after?.phase === 'up' && leftOf(next) < 0.6 + 2 * Math.max(0.3, b.who.stopReact)) return hopTo(b, p, here.x + (d * here.w) / 2, d, { x: after.x - d * 30, near: 24, two: true });
  const s = nextStep(p, here, next, d, b);
  // (she is small, or the one past her is not up: he sees that, and hops at HER, no further; the route has a herd as one long floor. DIRECT-63's find)
  if (!s && next.phase === 'up' && (next.w < 120 || (after && after.phase !== 'up'))) return hopTo(b, p, here.x + (d * here.w) / 2, d, { x: next.x, near: 14 });
  return s;
}
interface Floor { x: number; w: number }
/** all of it that is a floor: a caiman that never yawns, its shut nose too */
const floorOf = (q: Neighbour): Floor => { const h = q.row.who === 'caiman' && !q.row.yawns ? WHO.caiman.head! : 0; return { x: q.b.x + (q.b.face * h) / 2, w: q.b.w + h }; };
/** on `here`, the next to hop to is `next`: is it there */
function nextStep(p: PlayerState, here: Back, next: Back, d: number, b: Bot, floors: { here: Floor; next: Floor } = { here, next }): Step {
  const gap = (floors.next.x - floors.here.x) * d - (floors.next.w + floors.here.w) / 2, there = next.phase === 'up' && gap < FAR + 30 && leftOf(next) > 1.2;
  // (at HER, by his own thumb: the route has a row of them as one long floor, and he sailed past her; DIRECT-63's find)
  if (there && p.grounded) return hopTo(b, p, floors.here.x + (d * floors.here.w) / 2, d, { x: floors.next.x, near: 20 });
  if (there || shiverOf(here, b.e.easy) > Math.min(0.5, b.who.stopReact)) return null;
  return atLip(p, floors.here, d);
}

/**
 * ON AND OFF THE HERON, his own hops: its head is no stone to the bots' eye (it is low, and then it is as high as the bank past it), so they leapt over it
 * at the bank. From the lip, one jump at the head, and he steers to come down on it; and from up there, over to the ledge
 */
const flying = new WeakMap<object, { x: number; near: number; t: number; from: number; two?: true }>();
function hopTo(bot: object, p: PlayerState, lip: number, d: number, to: { x: number; near: number; two?: true }): Step {
  if ((lip - p.x) * d > 20) return { pad: on(d) };
  flying.set(bot, { ...to, t: 0, from: (bot as Bot).e.standingOnId });
  return { pad: { ...on(d), press: true, jump: true } };
}
function flight(bot: object, p: PlayerState): Step {
  const f = flying.get(bot);
  if (!f) return null;
  // (his thumb's press is a few steps on its way to the glass: still on what he left)
  if ((p.grounded && (f.t > 14 || (bot as Bot).e.standingOnId !== f.from)) || p.swim || p.hanging || p.climbing || ++f.t > 150) { flying.delete(bot); return null; }
  // (right over a tired one: the second jump near the top of the first)
  const again = f.two && f.t > 6 && p.vy > -90 && p.jumpsLeft > 0 && !p.isDoubleJumping;
  return { pad: { ...(Math.abs(f.x - p.x) > f.near ? on(f.x - p.x) : {}), ...(p.vy < 0 || again ? { jump: true } : {}), ...(again ? { press: true } : {}) } };
}

/** the neighbour he would come to next, `d` of x */
function ahead(w: NeighboursPiece, x: number, d: number, but?: Neighbour): Neighbour | undefined {
  let best: Neighbour | undefined;
  for (const q of w.rows) if (q !== but && (q.b.x - x) * d > 0 && (!best || (best.b.x - q.b.x) * d > 0)) best = q;
  return best;
}
/** is there ground to stand on between two edges (px), about as high as he stands: then that is his next hop, not the back past it (DIRECT-63's find: he stood
 *  for good on a back, waiting for one that lay past a pillar of earth) */
const groundBetween = (platforms: readonly Platform[], from: number, to: number, y: number): boolean => {
  const a = Math.min(from, to) + 8, z = Math.max(from, to) - 8;
  return platforms.some((q) => q.type === 'solid' && !q.broken && !q.bed && q.art !== 'kit' && q.x < z && q.x + q.width > a && q.y > y - 130 && q.y < y + 110);
};
export function herdBotStep(bot: unknown): Step {
  const b = bot as Bot;
  if (!HERD_SKILL.on || !(b.sim.stage as { neighbours?: unknown }).neighbours) return null;
  const p = b.sim.p, w = b.e.pieces?.find((q) => q.kind === 'neighbours') as NeighboursPiece | undefined;
  if (!w || p.climbing) return null;
  const fly = flight(b, p); if (fly) return fly;
  if (p.swim) return null;
  const to = b.prog.target(p, 200), d = to && Math.abs(to.x - p.x) > 16 ? (to.x > p.x ? 1 : -1) : b.way < 0 ? -1 : 1;
  for (const h of w.herds) if (p.x > h.h.row.x - 40 && p.x < h.h.plan.x1 + 60) { const s = herdStep(b, w, h, d); if (s) return s; }
  for (const q of w.rows) if (q.row.breath !== undefined) { const s = breathStep(p, q.b, q.row.breath, q.air, b.e.easy, b.sim.platforms); if (s) return s; }
  if (!p.grounded) return null;
  // (what is under his feet, the very step he lands: the piece knows it a step later)
  const here = w.rows.find((q) => q.b.on || q.plat.id === b.e.standingOnId || q.head?.id === b.e.standingOnId), seen = Math.min(SEES, b.who.stopReact);
  if (here) {
    // up on the heron, till it can go no higher
    if (here.row.who === 'heron') {
      if (here.lift < 0.98) return still(p, here.b.x, 12);
      const top = b.sim.platforms.filter((q) => q.type === 'solid' && !q.broken && q.art !== 'kit' && q.width > 60 && Math.abs(q.y - p.y) < 70 && Math.min(Math.abs(q.x - p.x), Math.abs(q.x + q.width - p.x)) < 230).sort((q, z) => Math.abs(q.x + q.width / 2 - p.x) - Math.abs(z.x + z.width / 2 - p.x))[0];
      if (!top) return null;
      const s = top.x > p.x ? 1 : -1;
      return hopTo(b, p, here.b.x + (s * here.b.w) / 2, s, { x: s > 0 ? top.x + 50 : top.x + top.width - 50, near: 20 });
    }
    // carried: he stays till he is there
    if (here.row.ride && here.s < 0.985) return still(p, here.b.x, 30);
    // under him it is about to yawn, on the way he goes: he lets it
    if (here.row.yawns && faceOf(here.row) === d && here.gapeT > seen && here.gape < 0.97) return atLip(p, here.b, d);
    const next = ahead(w, p.x, d, here);
    const hf = floorOf(here), nf = next && floorOf(next), gap = nf ? (nf.x - hf.x) * d - (nf.w + hf.w) / 2 : Infinity;
    if (nf && gap > 16 && groundBetween(b.sim.platforms, hf.x + (d * hf.w) / 2, nf.x - (d * nf.w) / 2, p.y)) return null;
    if (next?.row.who === 'heron' && gap < 200) return next.lift > 0.15 || Math.abs(p.vx) > 330 ? atLip(p, here.b, d) : hopTo(b, p, here.b.x + (d * here.b.w) / 2, d, { x: next.b.x, near: 12 });
    if (next && gap < 330) return mouthStep(p, here.b, next, d, seen) ?? nextStep(p, here.b, next.b, d, b, { here: floorOf(here), next: floorOf(next) });
    return null;
  }
  // on a bank: who is next, and is it there
  const floor = b.sim.platforms.find((q) => q.id === b.e.standingOnId), next = ahead(w, p.x, d);
  if (!floor || !next) return null;
  const lip = d > 0 ? floor.x + floor.width : floor.x, nf = floorOf(next), gap = (nf.x - lip) * d - nf.w / 2, me = { x: lip - (d * Math.min(300, floor.width)) / 2, w: Math.min(300, floor.width) };
  // (a bank made of steps: the next step begins where this one ends, and that is no lip to wait at; DIRECT-63's find)
  if (b.sim.platforms.some((q) => q !== floor && q.type === 'solid' && !q.broken && !q.bed && q.art !== 'kit' && q.x < lip + d * 24 && q.x + q.width > lip + d * 24 && q.y < floor.y + 200)) return null;
  if (gap < 0 || gap > 300 || (lip - p.x) * d > 120) return null;
  // (a ride: at her where she lies now, never at a place she only swims to later, as the route's one long floor has it; DIRECT-63's find)
  if (next.b.phase === 'up' && (!next.row.ride || next.s < 0.02) && gap <= FAR + 30 && !next.row.yawns) return hopTo(b, p, lip, d, { x: next.b.x, near: 20 });
  return mouthStep(p, me, next, d, seen) ?? (next.b.phase !== 'up' || gap > FAR + 30 ? atLip(p, me, d) : null);
}
/** a mouth toward him that will open, or is opening: he waits till it is wide and it is plain where it ends */
function mouthStep(p: PlayerState, here: { x: number; w: number }, next: Neighbour, d: number, _seen: number): Step {
  if (!next.row.yawns || faceOf(next.row) === d || next.gape > 0.97) return null;
  const near = Math.abs(next.b.x - p.x) < WHO.caiman.w + 330;
  return near && next.row.yawns === 'near' ? atLip(p, here, d) : null;
}
/** (the herd's own hold, for a test's reading of how long a bot dawdles) */
export const HOLDS = HERD.hold;
