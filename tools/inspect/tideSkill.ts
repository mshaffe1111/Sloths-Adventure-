/**
 * THE BOTS AND WATER THAT MOVES (ENG-W6TIDE; tide.ts, wheels.ts): what a player does who has understood it, with the thumb alone. TIDE_SKILL.on off is the
 * control: he goes by the way as it stood when the level began, and pushes nothing.
 *   a wheel      he walks up to it and holds his thumb toward it until it turns
 *   in the water he swims along his way (tideWay.ts), down under a wall, up again and out: thumb the way on, a slide down to dive, let go to rise
 *   it moves     lifted by it he goes on as he likes; on his feet at a pit that fills or empties he waits until it rests
 * Hooks: firsttimer.ts (the way, pad(), the eye's floor).
 */
import { DRY } from '../../src/game/tide.ts';
import { SWIM } from '../../src/game/swim.ts';
import { WHEEL } from '../../src/game/wheels.ts';
import type { GeneratedStage } from '../../src/game/stageGenerator.ts';
import type { Pad } from '../../src/game/realPlay.ts';
import type { Platform, PlayerState } from '../../src/game/types.ts';
import type { TidePiece } from '../../src/game/pieces/tidePiece.ts';
import type { TankPiece } from '../../src/game/pieces/tankPiece.ts';
import type { TurnPiece } from '../../src/game/pieces/turnPiece.ts';
import { tideStops, type TidePt, type TideStop } from './tideWay.ts';
import { MUD_SKILL } from './mudSkill.ts';

export const TIDE_SKILL = { on: true, /** the wheels in another order than the level's (6-7's six): the way is laid by it */ order: undefined as readonly string[] | undefined };

interface Bot {
  e: { pieces: Array<{ kind: string }>; standingOnId: number; moments: string[] };
  sim: { p: PlayerState; platforms: Platform[]; stage: unknown };
  t: number;
  seed: number;
  prog: { cur: number; pts: TidePt[]; pins: number[]; target(p: PlayerState, ahead: number): TidePt | null };
}
const on = (d: number): Pad => (d > 0 ? { right: true } : { left: true });

/** what there is to do on this stage, worked out once; nothing: its way is the bots' own, and they go it by themselves */
const STOPS = new WeakMap<object, TideStop[]>();
const stopsOf = (st: GeneratedStage): TideStop[] => STOPS.get(st) ?? STOPS.set(st, tideStops(st, TIDE_SKILL.order)).get(st)!;
/** in a tide's water: his thumb along the way; null where it is none of its business */
function swimPad(b: Bot): Pad | null {
  const p = b.sim.p, st = b.sim.stage as GeneratedStage;
  if (!p.swim?.open || !st.tides!.some((t) => p.x >= t.x0 && p.x < t.x1) && !b.prog.pts.slice(Math.max(0, b.prog.cur - 4), b.prog.cur + 12).some((q) => q.swim)) return null; // (DIRECT-56: nor only in a tide's: a channel in the air his way swims, too)
  const P = b.prog.pts;
  // (DIRECT-56: he fell in, off a way that goes on high over him: his place is where that way comes by next, near him. Left up there, he floated under it for good)
  const lost = P[b.prog.cur], g = b.prog as unknown as { ahead(k: number): boolean };
  // (not in a gray tide's water: there his next rest lies over him, and the jump on took him past it. 6-8, 9 of 96 never came home by it. ENG-BOTS2)
  if (lost && !st.tides!.some((t) => t.gray && p.x >= t.x0 && p.x < t.x1) && Math.hypot(lost.x - p.x, lost.y - p.y) > 420) {
    let near = -1, far = 1000;
    for (let i = b.prog.cur + 1; i < Math.min(P.length, b.prog.cur + 120); i++) { const d = Math.hypot(P[i].x - p.x, P[i].y - p.y); if (d < far) { far = d; near = i; } }
    if (near > 0) g.ahead(near);
  }
  // (where he heads: the furthest point of the swim ahead he could go straight to, by his eye: a few strokes on)
  let k = b.prog.cur, bd = Infinity;
  for (let i = Math.max(0, b.prog.cur - 4); i < Math.min(P.length, b.prog.cur + 60); i++) if (P[i].swim) { const d = Math.hypot(P[i].x - p.x, P[i].y - p.y); if (d < bd) { bd = d; k = i; } }
  const top = p.swim.surfaceY + SWIM.float;
  let to = P[Math.min(P.length - 1, k + 4)];
  // (wood right over him in the water, and his way goes on over it: the water rose with him under it. He sees its ends and swims out by the one his way climbs out by, or, of a short
  //  piece, the nearer. Held along the way over it he lay under it till he was lifted: 6-8's last branches and its ruins, ENG-BOTS2)
  const lid = b.sim.platforms.find((q) => !q.broken && q.type === 'solid' && !q.bed && q.x < p.x + SWIM.half && q.x + q.width > p.x - SWIM.half && q.y < p.y - 20 && q.y + q.height > p.y - 96), c = b.prog.cur;
  if (lid && P[c].y <= lid.y + (P[c].swim ? -20 : 6)) {
    let out = c; while (out > 0 && !P[out].swim && c - out < 40) out--;
    // (by the place he climbs out at, he is on his way: the thumb below knows it. This is for one who is well past it, or under wood that has gone under altogether)
    if (!P[out].swim || Math.abs(P[out].x - p.x) > 125 || lid.y > p.swim.surfaceY + 60) {
      const by = P[out].swim && lid.width > 260 ? P[out].x : p.x, r = st.tides!.find((t) => p.x >= t.x0 && p.x < t.x1) ?? { x0: -Infinity, x1: Infinity };
      const end = [lid.x - SWIM.half - 8, lid.x + lid.width + SWIM.half + 8].filter((x) => x > r.x0 + 4 && x < r.x1 - 4 && !b.sim.platforms.some((q) => q !== lid && q.type === 'solid' && !q.bed && q.x < x && q.x + q.width > x && q.y < p.y && q.y + q.height > p.y - 60)).sort((q, w) => Math.abs(q - by) - Math.abs(w - by))[0];
      if (end !== undefined) return on(end - p.x);
    }
  }
  const dx = to.x - p.x, dy = Math.max(top, to.y) - p.y, dir = Math.abs(dx) > 10 ? Math.sign(dx) : 0, under = p.y - top > 30;
  // (wood in his way, a hand's breadth on: the way goes under it or over it, so he lets go of the side first. Held toward it he is taken up it)
  const wood = dir !== 0 && b.sim.platforms.some((q) => !q.broken && q.type === 'solid' && (dir > 0 ? q.x < p.x + 120 && q.x > p.x : q.x + q.width > p.x - 120 && q.x + q.width < p.x) && q.y < p.y - 8 && q.y + q.height > p.y - 50);
  if (dy > 22) return wood || Math.abs(dx) < 34 ? { down: true } : { ...on(dir || 1), down: true };
  if (dy < -30 && under) return wood || Math.abs(dx) < 30 ? {} : on(dir);
  // (out here: on against the side he climbs out on, whichever way his way turns once he stands on it)
  const dry = P[k].swim ? P.slice(k + 1, k + 6).find((q) => !q.swim) : undefined;
  if (dry && Math.abs(dry.x - p.x) < 90) {
    // (come up under it: out from under it first, on the side his way comes out by)
    const roof = b.sim.platforms.find((q) => !q.broken && q.type === 'solid' && q.x < p.x + 12 && q.x + q.width > p.x - 12 && q.y < p.y - 20 && q.y + q.height > top - 90), at = P.slice(0, P.indexOf(dry)).reverse().find((q) => q.swim);
    return on(roof && at ? (Math.abs(at.x - p.x) < 8 ? dry.x : at.x) - p.x : dry.x - p.x);
  }
  if (!to.swim && Math.abs(dx) < 30) return on(Math.sign((P[Math.min(P.length - 1, k + 9)].x - p.x) || dx || 1));
  return dir ? on(dir) : {};
}
/** on his feet in a tide's own ground (its bed as it comes in, a float, a root), his way going on in the water: he lets it lift him, or gets in */
function wadePad(b: Bot, tide: TidePiece | undefined): Pad | null {
  const p = b.sim.p, P = b.prog.pts, q = tide?.tides.find((t) => p.x >= t.row.x0 - 140 && p.x <= t.row.x1 + 140);
  if (!q || q.gray || q.y >= DRY) return null;
  let k = -1, bd = Infinity;
  for (let i = Math.max(0, b.prog.cur - 2); i < Math.min(P.length, b.prog.cur + 40); i++) { const d = Math.hypot(P[i].x - p.x, P[i].y - p.y); if (d < bd) { bd = d; k = i; } }
  if (k < 0) return null;
  const on2 = P.slice(k, k + 6).find((w) => w.swim);
  if (!on2) return null;
  if (q.move && p.y > q.y - 4) return {};
  const to = P[Math.min(P.length - 1, k + 8)], d = Math.sign(to.x - p.x) || 1;
  return on(d);
}

/** where his way hops (tideWalk.ts): to the place, a hop toward where he comes down, the second jump near the top of the first if it takes one. He holds on till he is down */
interface Hop { x: number; y: number; two?: true; off?: true; at: number; y0: number; way?: number; second?: true }
const HOPS = new WeakMap<object, Hop>();
function hopPad(b: Bot): Pad | null {
  const p = b.sim.p, P = b.prog.pts, was = HOPS.get(b);
  if (was && !p.grounded) {
    if (b.t - was.at > 1.8 || (p.y > was.y0 + 90 && !was.off)) { HOPS.delete(b); return null; }
    // (his thumb off the side as he will coast to the place; and over it he lets go of the jump, or the leaf holds him up and he drifts off its far end: 6-8's door)
    const dx = was.x - p.x, coast = dx - p.vx * 0.1, side: Pad = Math.abs(dx) > 14 && coast * dx > 0 ? on(dx) : {};
    // (down off an end: clear of it and of what sticks out under it, never drifting back in)
    if (was.off) { const out = -dx * was.way!; return out < -2 ? on(was.way!) : out > 60 ? on(-was.way!) : {}; }
    if (was.two && !was.second && p.vy > -90) { was.second = true; return { ...side, press: true, jump: true }; }
    return { ...side, ...(p.vy < 0 || Math.abs(dx) > 40 ? { jump: true } : {}) };
  }
  if (was && b.t - was.at > 0.12) HOPS.delete(b);
  if (!p.grounded) return null;
  let at: TidePt | null = null, bd = 90;
  // (never one from before the last thing he did: that way is behind him)
  // (nor one past the next: that is the way back from it)
  const g = b.prog as unknown as { pin: number; pinFloor?: number }, from = Math.max(0, b.prog.cur - 4, g.pinFloor ?? 0), to = Math.min(P.length, b.prog.cur + 6, (b.prog.pins[g.pin] ?? P.length) + 1);
  for (let i = from; i < to; i++) { const q = P[i]; if (q.swim) continue; const d = Math.abs(q.x - p.x); if (q.hop && Math.abs(q.y - p.y) < 8 && d < bd) { bd = d; at = q; } }
  if (!at) {
    // (come down short, on something between: his way goes on lower, just past its end: off it)
    const here = b.sim.platforms.find((q) => q.id === b.e.standingOnId), low = here && P.slice(Math.max(from, b.prog.cur - 1), to).find((q) => !q.swim && !q.ride && q.y > p.y + 30 && Math.abs(q.x - p.x) < 90);
    if (!low || (low.x >= here!.x && low.x <= here!.x + here!.width)) return null;
    // (not where that lower point lies BEHIND him: his way comes up from it onto the very floor he stands on. 6-8's top step: he came down on it, went back off its end, and hopped up again,
    //  over and over. ENG-BOTS2)
    if (P.slice(P.indexOf(low) + 1, to + 4).some((q) => !q.swim && Math.abs(q.y - here!.y) < 6 && q.x >= here!.x && q.x <= here!.x + here!.width)) return null;
    // (and on down clear of that end, or he steers back onto it in the air, over and over)
    const way = low.x < here!.x ? -1 : 1;
    HOPS.set(b, { x: way < 0 ? here!.x - 28 : here!.x + here!.width + 28, y: low.y, off: true, at: b.t, y0: p.y, way });
    return on(way);
  }
  const h = at.hop!, way = Math.sign(h.x - at.x), off = at.x - p.x;
  if (h.off) { HOPS.set(b, { ...h, at: b.t, y0: p.y, way }); return on(h.x - p.x); }
  // (straight up through a thin one from under it; else he may be a little past the place, never short of it by more than a foot)
  if (way ? off * way < 16 && off * way > -40 : Math.abs(off) < 14) { HOPS.set(b, { ...h, at: b.t, y0: p.y }); return { ...(way ? on(way) : {}), press: true, jump: true }; }
  return on(off);
}
/** up in a bucket that runs, where his way goes by it */
function ridePad(b: Bot, turn: TurnPiece | undefined): Pad | null {
  const p = b.sim.p, P = b.prog.pts;
  const seat = turn?.chains.find((c) => c.row.ids.includes(b.e.standingOnId));
  let k = -1, bd = Infinity;
  for (let i = Math.max(0, b.prog.cur - 14); i < Math.min(P.length, b.prog.cur + 60); i++) if (P[i].ride) { const d = Math.hypot(P[i].x - p.x, P[i].y - p.y); if (d < bd) { bd = d; k = i; } }
  if (k < 0 || (!seat && bd > 150)) return null;
  const c = seat ?? turn?.chains.find((q) => q.row.id === P[k].ride);
  if (!c) return null;
  let end = k, from = k;
  while (end + 1 < P.length && P[end].ride) end++;
  while (from > 0 && P[from].ride) from--;
  if (seat) {
    // (off: the ledge is at his feet or a little under them. Never past it: over the top is a drop)
    const d = Math.sign(P[end].x - c.row.x) || 1, mid = c.row.x - p.x;
    return p.y <= P[end].y + 2 ? on(d) : Math.abs(mid) > 16 ? on(mid) : {};
  }
  if (Math.abs(P[from].y - p.y) > 8 || k > end - 3) return null;
  const d = Math.sign(c.row.x - p.x) || 1, w = c.plats[0].width / 2, off = Math.abs(c.row.x - p.x) - w;
  const comes = c.plats.some((s) => s.y > p.y - 4 && s.y < p.y + 46);
  return comes && off < 60 ? on(d) : off > 34 ? on(d) : off < 14 ? on(-d) : {};
}

/** the raft in a tank: on to its middle, still while it lifts him, off at the rim; while it is up, or on its way down, he waits by the gate */
function tankPad(b: Bot, tank: TankPiece | undefined): Pad | null {
  const p = b.sim.p, P = b.prog.pts;
  for (const t of tank?.tanks ?? []) {
    const mid = (t.row.x0 + t.row.x1) / 2, on_ = b.e.standingOnId === t.raft.id;
    let k = -1;
    for (let i = Math.max(0, b.prog.cur - 14); i < Math.min(P.length, b.prog.cur + 60); i++) if (P[i].ride === t.row.id) k = i;
    if (k < 0 || Math.abs(p.x - mid) > 260) continue;
    const out = P[Math.min(P.length - 1, k + 6)];
    if (on_) return t.raft.y <= t.row.high + 1 ? on(out.x - p.x) : Math.abs(mid - p.x) > 16 ? on(mid - p.x) : {};
    if (Math.abs(p.y - t.row.low) > 6 || (p.x - mid) * t.row.door < 0) continue;
    if (t.raft.y >= t.row.low - 1) return on(mid - p.x);
    const off = Math.abs(p.x - mid) - (t.row.x1 - t.row.x0) / 2;
    return off > 90 ? on(mid - p.x) : off < 50 ? on(p.x - mid) : {};
  }
  return null;
}

export function tideBotStep(bot: unknown): { pad: Pad; wait?: true } | null {
  const b = bot as Bot, st = b.sim.stage as GeneratedStage;
  if (!TIDE_SKILL.on || !stopsOf(st).length) return null;
  // (a stretch their own route-finder laid: theirs, but for the water he is in)
  if (b.prog.pts[b.prog.cur]?.own && !b.sim.p.swim) return null;
  const p = b.sim.p, turn = b.e.pieces.find((q) => q.kind === 'turn') as unknown as TurnPiece | undefined, tide = b.e.pieces.find((q) => q.kind === 'tide') as unknown as TidePiece | undefined;
  // (a wheel that is turned is behind him, wherever he stood to turn it: the way on past it counts from now)
  const g = b.prog as unknown as { pin: number; pinFloor: number }, did = stopsOf(st).filter((s) => s.wheel || s.dig || s.stand), turned = did.filter((s) => b.e.moments.includes(s.name)).length;
  if (g.pin < turned && b.prog.pins.length >= turned) { g.pin = turned; b.prog.cur = g.pinFloor = b.prog.pins[turned - 1]; }
  // (and one he has only come near is not: he stood by it a moment and went back the way the water would have taken him)
  if (g.pin > turned && turned < b.prog.pins.length) { g.pin = turned; b.prog.cur = Math.min(b.prog.cur, b.prog.pins[turned]); g.pinFloor = turned ? b.prog.pins[turned - 1] : 0; }
  const swim = st.tides?.length ? swimPad(b) : null;
  if (swim) return { pad: swim };
  const lift = p.swim ? null : tankPad(b, b.e.pieces.find((q) => q.kind === 'tank') as unknown as TankPiece | undefined);
  if (p.grounded && lift) return { pad: lift, wait: Object.keys(lift).length ? undefined : true };
  // (DIRECT-56: stepped off a raft's end to get in, he lets himself fall; without it the bots' own jump took him back up on it, for good.
  //  Only with the water at his feet: 6-8's gray lay 700 under him, just begun to rise, and the rule took him off his ledge down into it. ENG-BOTS2)
  if (!p.grounded) { const air = p.swim ? null : hopPad(b) ?? (tide?.tides.some((t) => p.x >= t.row.x0 - 140 && p.x <= t.row.x1 + 140 && t.y > p.y - 60 && t.y < p.y + 140) ? wadePad(b, tide) : null); return air ? { pad: air } : null; }
  // (out of the water, on what he climbed onto: the swim is behind him, and his way goes on from here)
  // (or he came out onto its floor further along than his way does: on that floor, all of the swim before it is done)
  const c = b.prog.cur, P = b.prog.pts, here = b.sim.platforms.find((q) => q.id === b.e.standingOnId), last = b.prog.pins[g.pin] ?? P.length;
  const out = P[c]?.swim ? P.findIndex((q, i) => i > c && i <= last && !q.swim && Math.abs(q.y - p.y) < 6 && ((i < c + 8 && Math.abs(q.x - p.x) < 60) || (i < c + 40 && !!here && q.x >= here.x && q.x <= here.x + here.width))) : -1;
  if (out > 0) b.prog.cur = out;
  // (a bucket: on as one comes level, still while it takes him up, off beside the ledge)
  const ride = ridePad(b, turn);
  if (ride) return { pad: ride, wait: Object.keys(ride).length ? undefined : true };
  // (a wheel he has come to and that is not turned: up to it, and on against it)
  const next = b.prog.target(p, 40);
  for (const w of turn?.wheels ?? []) {
    if (w.done || Math.abs(p.y - w.row.floor) > 6) continue;
    const d = w.row.x - p.x;
    if (Math.abs(d) > WHEEL.w / 2 + 130 || !next || Math.abs(next.x - w.row.x) > 60) continue;
    return { pad: on(d) };
  }
  // (and the mud that lets a water in or out, come to and still shut: on against it)
  if (MUD_SKILL.on) for (const s of did) if (s.dig && !b.e.moments.includes(s.name) && Math.abs(p.y - s.y) < 6 && next && Math.abs(next.x - s.x) < 60 && Math.abs(s.dig.x - p.x) < 200) return { pad: on(s.dig.x - p.x) };
  // (DIRECT-56: a turned wheel's post stands between him and where he goes next: over it, as anybody would)
  const far = b.prog.target(p, 90);
  if (far) for (const w of turn?.wheels ?? []) {
    const d = Math.sign(far.x - p.x), gap = (w.row.x - p.x) * d;
    if (w.done && Math.abs(p.y - w.row.floor) < 6 && gap > 0 && gap < WHEEL.w / 2 + 60 && (far.x - w.row.x) * d > 0) {
      if (gap >= WHEEL.w / 2 + 34) return { pad: on(d) };
      // (held till he is over it, like any hop of his way)
      HOPS.set(b, { x: w.row.x + d * (WHEEL.w / 2 + 44), y: w.row.floor, at: b.t, y0: p.y });
      return { pad: { ...on(d), jump: true, press: true } };
    }
  }
  const hop = hopPad(b);
  if (hop) return { pad: hop };
  const wade = wadePad(b, tide);
  if (wade) return { pad: wade, wait: Object.keys(wade).length ? undefined : true };
  // (a pit by his feet that is filling or emptying: he looks on till it rests)
  for (const q of tide?.tides ?? []) if (q.move && q.y < DRY && p.y <= q.y + 40) {
    const dir = next ? Math.sign(next.x - p.x) : 0, lip = b.sim.platforms.find((s) => s.id === b.e.standingOnId);
    if (dir && lip && lip.x + lip.width >= q.row.x0 - 4 && lip.x <= q.row.x1 + 4 && (dir > 0 ? lip.x + lip.width - p.x : p.x - lip.x) < 90 && !q.row.follows) return { pad: {}, wait: true };
  }
  return null;
}
