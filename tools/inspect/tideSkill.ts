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
import type { TurnPiece } from '../../src/game/pieces/turnPiece.ts';
import { tideStops, type TidePt } from './tideWay.ts';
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

/** in a tide's water: his thumb along the way; null where it is none of its business */
function swimPad(b: Bot): Pad | null {
  const p = b.sim.p, st = b.sim.stage as GeneratedStage;
  if (!p.swim?.open || !st.tides!.some((t) => p.x >= t.x0 && p.x < t.x1)) return null;
  const P = b.prog.pts;
  // (where he heads: the furthest point of the swim ahead he could go straight to, by his eye: a few strokes on)
  let k = b.prog.cur, bd = Infinity;
  for (let i = Math.max(0, b.prog.cur - 4); i < Math.min(P.length, b.prog.cur + 60); i++) if (P[i].swim) { const d = Math.hypot(P[i].x - p.x, P[i].y - p.y); if (d < bd) { bd = d; k = i; } }
  const top = p.swim.surfaceY + SWIM.float;
  let to = P[Math.min(P.length - 1, k + 4)];
  if (!P[k].swim || bd > 420) to = b.prog.target(p, 120) ?? to;
  const dx = to.x - p.x, dy = Math.max(top, to.y) - p.y, dir = Math.abs(dx) > 10 ? Math.sign(dx) : 0, under = p.y - top > 30;
  // (wood in his way, a hand's breadth on: the way goes under it or over it, so he lets go of the side first. Held toward it he is taken up it)
  const wood = dir !== 0 && b.sim.platforms.some((q) => !q.broken && q.type === 'solid' && (dir > 0 ? q.x < p.x + 120 && q.x > p.x : q.x + q.width > p.x - 120 && q.x + q.width < p.x) && q.y < p.y - 8 && q.y + q.height > p.y - 50);
  if (dy > 22) return wood || Math.abs(dx) < 34 ? { down: true } : { ...on(dir || 1), down: true };
  if (dy < -30 && under) return wood || Math.abs(dx) < 30 ? {} : on(dir);
  if (!to.swim && Math.abs(dx) < 30) return on(Math.sign((P[Math.min(P.length - 1, k + 9)].x - p.x) || dx || 1));
  return dir ? on(dir) : {};
}
/** on his feet in a tide's own ground (its bed as it comes in, a float, a root), his way going on in the water: he lets it lift him, or gets in */
function wadePad(b: Bot, tide: TidePiece | undefined): Pad | null {
  const p = b.sim.p, P = b.prog.pts, q = tide?.tides.find((t) => p.x >= t.row.x0 - 30 && p.x <= t.row.x1 + 30);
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

/** his way goes down off the end he stands at: he walks off it, and on, never a hop over it */
function dropPad(b: Bot): Pad | null {
  const p = b.sim.p, P = b.prog.pts;
  // (hopped clean over the hole he was to go down: his way lies a storey under him now, so he looks back for where it went down)
  const over = (P[b.prog.cur]?.y ?? 0) > p.y + 100;
  let k = -1, bd = over ? 130 : 70;
  for (let i = Math.max(0, b.prog.cur - (over ? 24 : 6)); i < Math.min(P.length, b.prog.cur + 14); i++) { const d = Math.hypot(P[i].x - p.x, P[i].y - p.y); if (d < bd) { bd = d; k = i; } }
  if (k < 0) return null;
  const on2 = P.slice(k, k + 5), low = on2.find((q) => q.y > p.y + 30 && !q.ride && !q.swim);
  if (!low || Math.abs(low.x - p.x) > (over ? 140 : 60) || on2.some((q) => q.y < p.y - 6)) return null;
  const here = b.sim.platforms.find((q) => q.id === b.e.standingOnId);
  if (!here || (low.x > here.x - 4 && low.x < here.x + here.width + 4)) return null;
  return on(low.x < here.x ? -1 : 1);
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

export function tideBotStep(bot: unknown): { pad: Pad; wait?: true } | null {
  const b = bot as Bot, st = b.sim.stage as GeneratedStage;
  if (!TIDE_SKILL.on || !(st.tides?.length || st.wheels?.length)) return null;
  const p = b.sim.p, turn = b.e.pieces.find((q) => q.kind === 'turn') as unknown as TurnPiece | undefined, tide = b.e.pieces.find((q) => q.kind === 'tide') as unknown as TidePiece | undefined;
  // (a wheel that is turned is behind him, wherever he stood to turn it: the way on past it counts from now)
  const g = b.prog as unknown as { pin: number; pinFloor: number }, did = tideStops(st, TIDE_SKILL.order).filter((s) => s.wheel || s.dig), turned = did.filter((s) => b.e.moments.includes(s.name)).length;
  if (g.pin < turned && b.prog.pins.length >= turned) { g.pin = turned; b.prog.cur = g.pinFloor = b.prog.pins[turned - 1]; }
  // (and one he has only come near is not: he stood by it a moment and went back the way the water would have taken him)
  if (g.pin > turned && turned < b.prog.pins.length) { g.pin = turned; b.prog.cur = Math.min(b.prog.cur, b.prog.pins[turned]); g.pinFloor = turned ? b.prog.pins[turned - 1] : 0; }
  const swim = st.tides?.length ? swimPad(b) : null;
  if (swim) return { pad: swim };
  if (!p.grounded) return null;
  const drop = dropPad(b);
  if (drop) return { pad: drop };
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
  const wade = wadePad(b, tide);
  if (wade) return { pad: wade, wait: Object.keys(wade).length ? undefined : true };
  // (a pit by his feet that is filling or emptying: he looks on till it rests)
  for (const q of tide?.tides ?? []) if (q.move && q.y < DRY && p.y <= q.y + 40) {
    const dir = next ? Math.sign(next.x - p.x) : 0, lip = b.sim.platforms.find((s) => s.id === b.e.standingOnId);
    if (dir && lip && lip.x + lip.width >= q.row.x0 - 4 && lip.x <= q.row.x1 + 4 && (dir > 0 ? lip.x + lip.width - p.x : p.x - lip.x) < 90 && !q.row.follows) return { pad: {}, wait: true };
  }
  return null;
}
