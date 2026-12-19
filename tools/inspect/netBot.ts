/**
 * THE BOTS' NET SKILLS (ENG-45A piece 7; 4-5 "Together"): what a bot does on a stage with climbable nets (net.ts) and Dot's net pieces
 * (w4Kit.ts knots, w4Net.ts slits): the first-timer (firsttimer.ts) asks here first each frame (one hook line in its pad()), and takes
 * this pad when one comes back; null hands the frame back to it.
 *   - CLIMB A NET: on the ground under a net that leads on (its far side toward the exit, or the exit above him) he takes it (up); on a net
 *     he climbs to the corner toward the exit (across and up, or down when the exit is below), across onto a net beside it, and onto the
 *     ledge there (the engine's vault).
 *   - STAND STILL UNDER A KNOT: a knot that still ties a net up (or snags her) and lies on his way: he goes to its spot (walking, or on
 *     the net) and keeps still until she has it (a timed trip turned back by a gust or a rock: he keeps still, she goes again).
 *   - HOLD A SLIT: a slit whose far knot is still tied: he climbs to its place and keeps still until she is through and has the knot.
 *   - GO TO A CAUGHT DOT AND WAIT: he climbs to beside her and keeps still until she is out.
 *   Dot's work is his task only where he can REACH it from where he is (job 5, DIRECT-45's 4-5: every tier walked for the nearest tied knot
 *   however far, into the wall under the first net, 0/40): a place on the floor he stands on, or on the nets he holds or can take from it
 *   (and the nets hung beside them), or at their foot. Anything else waits: he climbs on toward the exit, and meets it when it is in reach.
 * The same for every tier: a tier's thumb (its rhythm, its slips) is not modelled on a net (named in ENG-45A's report). Holes in a net
 * are not routed round (no toy has one on his way). No stage is named here.
 */
import type { RealPlay, Pad } from '../../src/game/realPlay.ts';
import { NET, holdable, netGrab, type Net } from '../../src/game/net.ts';
import { caughtAt, knotSpotX, type DotKnot, type KnotState } from '../../src/game/w4Kit.ts';
import type { Slit, SlitState } from '../../src/game/w4Net.ts';

export interface NetBotHost { sim: RealPlay }
/** a pad, and whether he is keeping still on purpose (Dot's work: the first-timer counts it as waiting at a piece, not as a stall) */
export interface NetBotPad { pad: Pad; wait: boolean }

const NEAR = { x: 6, y: 4 } as const;
/** after he leaves a net in the air (the vault onto a ledge, a leap), he keeps steering toward the exit until he lands (s) */
const OFF_AIR = 1.2;
const leftNet = new WeakMap<RealPlay, { t: number; dir: -1 | 1 }>();
/** (ENG-BOTLEAF2) `climbFirst`: at a net's top with less climb behind him than the engine's vault asks (engine.ts: netTravel over 4 px,
 *  so a grab at the top from the ledge beside it never bounces him straight back), he climbs down a step first, then up and over. With
 *  it off he presses on at the top and hangs there */
export const NET_SKILL = { climbFirst: true };
/** the climb the engine's vault off a net's top asks for (px, engine.ts netTravel) */
const VAULT_TRAVEL = 4;

export function netBotStep(ft: NetBotHost): NetBotPad | null {
  const sim = ft.sim;
  const e = sim.e as unknown as { nets?: Net[]; w4?: { knots: KnotState[]; slits: SlitState[] } | null; proto?: { w4?: { knots?: DotKnot[]; slits?: Slit[] } } };
  const nets = e.nets ?? [];
  if (!nets.length) return null;
  const p = sim.p;
  const st = sim.stage as unknown as { exitTotemX: number; exitTotemY: number };
  const exit = { x: st.exitTotemX, y: st.exitTotemY };
  const defs = e.proto?.w4?.knots ?? [];
  const ks = e.w4?.knots ?? [];
  const sdefs = e.proto?.w4?.slits ?? [];
  const ss = e.w4?.slits ?? [];
  const onNet = p.netId !== undefined && p.climbing;
  const dir: -1 | 1 = exit.x >= p.x ? 1 : -1;
  if (onNet) leftNet.set(sim, { t: sim.t, dir });
  if (!onNet && !p.grounded) {
    // (just off a net in the air: the vault's flight onto the ledge, steered on, never back over the drop)
    const off = leftNet.get(sim);
    if (off && sim.t - off.t < OFF_AIR) return { pad: off.dir > 0 ? { right: true } : { left: true }, wait: false };
    return null;
  }
  const ahead = (x: number) => (dir > 0 ? x > p.x - 400 && x < exit.x + 100 : x < p.x + 400 && x > exit.x - 100);

  // 1. Dot's work on his way and in his reach, nearest first: a caught Dot, a slit to hold, a knot to wait under
  const floor = p.grounded ? sim.platforms.find((q) => !q.broken && Math.abs(q.y - p.y) < 3 && p.x >= q.x - 4 && p.x <= q.x + q.width + 4) : undefined;
  const reach = inReach(nets, onNet ? p.netId : undefined, floor, p.y);
  const tasks: Array<{ x: number; feet: number; mesh: boolean }> = [];
  defs.forEach((k, i) => {
    const s = ks[i];
    if (!s) return;
    if (s.phase === 'caught') {
      // (beside her on his side of her, not over her: she stays in sight)
      const d = caughtAt(k);
      tasks.push({ x: d.x + (knotSpotX(k) < d.x ? -40 : 40), feet: d.y + 45, mesh: true });
      return;
    }
    if (s.phase === 'free' || k.from || !ahead(knotSpotX(k)) || !reach(knotSpotX(k), k.ground, !!k.mesh)) return;
    tasks.push({ x: knotSpotX(k), feet: k.ground, mesh: !!k.mesh });
  });
  sdefs.forEach((s, i) => {
    const far = ks[s.knot];
    if (!ss[i] || !far || far.phase === 'free' || !ahead(s.x) || !reach((s.x0 + s.x1) / 2, s.feet, true)) return;
    tasks.push({ x: (s.x0 + s.x1) / 2, feet: s.feet, mesh: true });
  });
  tasks.sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x));
  const task = tasks[0];
  if (task) return goTo(sim, nets, task);

  // 2. no work: climb on toward the exit
  if (onNet) {
    const n = nets.find((q) => q.id === p.netId)!;
    const up = exit.y < p.y - 2 || exit.y <= n.top + NET.hands + 100;
    // (grabbed at its very top (walked onto it off the ledge beside it), the vault waits for a climb: down a step first. Pressing on at
    //  the top he hung there to a rescue, 4-5 child Normal 28 and middle Normal 30 at the top corner, x 16788, 'on a trunk')
    if (NET_SKILL.climbFirst && up && p.y <= n.top + NET.hands + 0.5 && (p.netTravel ?? 0) <= VAULT_TRAVEL) return { pad: { down: true }, wait: false };
    const pad: Pad = { up: up && p.y > n.top + NET.hands + 0.5, down: !up && p.y < n.bottom - 0.5, ...(dir > 0 ? { right: true } : { left: true }) };
    // (at the top corner pressing toward the exit: the engine vaults him onto the ledge there; up held too keeps the vault's own rule)
    if (!pad.up && !pad.down) pad.up = up;
    return { pad, wait: false };
  }
  // (under a net: he walks on under it while his floor and a net go on toward the exit, as a player does, and takes it where they stop)
  const under = sim.platforms.find((q) => !q.broken && Math.abs(q.y - p.y) < 3 && p.x >= q.x - 4 && p.x <= q.x + q.width + 4);
  const g = netGrab(nets, p.x, p.y);
  const step = p.x + dir * 30;
  const goesOn = !!under && step >= under.x && step <= under.x + under.width && !!netGrab(nets, step, p.y);
  // (only a net that leads on: the exit above him, or the net going on toward it. Stood on the ledge he has just vaulted onto, beside the
  //  net's top corner, the net he left is not taken again: 4-52's far ledge, every bot, ENG-45A)
  if (g && !goesOn && (exit.y < p.y - 60 || (dir > 0 ? g.net.x1 > p.x + 40 : g.net.x0 < p.x - 40))) return { pad: { up: true }, wait: false };
  if (g && goesOn) return { pad: dir > 0 ? { right: true } : { left: true }, wait: false };
  // (a net ahead, its near side over the floor he stands on: walk on to it)
  const next = under && nets.find((n) => !n.off && (dir > 0 ? n.x0 > p.x && n.x0 - NET.grabSide < under.x + under.width : n.x1 < p.x && n.x1 + NET.grabSide > under.x) && p.y - NET.hands >= n.top && p.y <= n.bottom + 2);
  if (next) return { pad: dir > 0 ? { right: true } : { left: true }, wait: false };
  return null;
}

/**
 * can he reach a place (his middle x, his feet y; on a net's mesh or on the ground) from where he is, without going on past other work? On
 * the floor he stands on; on a net of the group he holds (`netId`) or can take from that floor (untied, his hands inside it), with the nets
 * hung beside them (their sides meeting, as net.ts netJoins groups them); or on the ground at that group's foot
 */
function inReach(nets: readonly Net[], netId: number | undefined, floor: { x: number; y: number; width: number } | undefined, feet: number): (x: number, y: number, mesh: boolean) => boolean {
  const seeds = nets.filter((n) => !n.off && (n.id === netId || (!!floor && n.x0 - NET.grabSide < floor.x + floor.width && n.x1 + NET.grabSide > floor.x && feet - NET.hands >= n.top && feet <= n.bottom + 2)));
  const group = new Set(seeds);
  for (let grew = true; grew; ) {
    grew = false;
    for (const b of nets) {
      if (b.off || group.has(b)) continue;
      const meets = [...group].some((a) => (Math.abs(a.x1 - b.x0) <= 4 || Math.abs(b.x1 - a.x0) <= 4 || (a.x0 < b.x1 && b.x0 < a.x1)) && a.top < b.bottom - NET.hands && b.top < a.bottom - NET.hands);
      if (meets) { group.add(b); grew = true; }
    }
  }
  return (x, y, mesh) => {
    if (!mesh && floor && x >= floor.x - 4 && x <= floor.x + floor.width + 4 && Math.abs(y - floor.y) < 30) return true;
    for (const n of group) {
      if (x < n.x0 - 2 || x > n.x1 + 2) continue;
      if (mesh && y >= n.top + NET.hands - 2 && y <= n.bottom + 2) return true;
      if (!mesh && Math.abs(y - n.bottom) <= 12) return true;
    }
    return false;
  };
}

/**
 * to a place (his middle x, his feet y): on the net, or walking and then onto the net, or walking to a ground spot; still once there.
 * Exported for w4Runtime.test.ts's walker, which rides a net to a knot on it as a player does (ENG-45B)
 */
export function goTo(sim: RealPlay, nets: readonly Net[], to: { x: number; feet: number; mesh: boolean }): NetBotPad | null {
  const p = sim.p;
  const dx = to.x - p.x;
  const dy = to.feet - p.y;
  if (p.netId !== undefined && p.climbing) {
    if (Math.abs(dx) <= NEAR.x && Math.abs(dy) <= NEAR.y) return { pad: {}, wait: true };
    const pad: Pad = {};
    if (Math.abs(dx) > NEAR.x) Object.assign(pad, dx > 0 ? { right: true } : { left: true });
    if (Math.abs(dy) > NEAR.y) Object.assign(pad, dy > 0 ? { down: true } : { up: true });
    // (a place on the ground: down to its foot, and off)
    if (!to.mesh && Math.abs(dx) <= NEAR.x) pad.down = true;
    // (a place on a ledge off the net's side, level with its top: the vault, toward it with up held, as the engine takes it; pressing
    //  only toward it he hangs at the corner for good: toy 4-55, job 5)
    const n = nets.find((q) => q.id === p.netId);
    if (!to.mesh && n && (to.x > n.x1 || to.x < n.x0) && to.feet <= n.top + NET.hands + 12) { pad.up = true; delete pad.down; }
    return { pad, wait: false };
  }
  if (!to.mesh) {
    if (Math.abs(dx) <= NEAR.x && Math.abs(dy) < 30) return { pad: {}, wait: true };
    return { pad: dx > 0 ? { right: true } : { left: true }, wait: false };
  }
  // on the ground, the place on a net: to the net under it, and up onto it
  const n = nets.find((q) => !q.off && to.x >= q.x0 - 2 && to.x <= q.x1 + 2 && holdable(q, Math.max(q.x0, Math.min(q.x1, to.x)), Math.max(q.top + NET.hands, Math.min(q.bottom, to.feet))));
  if (!n) return null;
  const g = netGrab([n], p.x, p.y);
  if (g) return { pad: { up: true }, wait: false };
  const gx = Math.max(n.x0 + 10, Math.min(n.x1 - 10, to.x));
  return { pad: gx > p.x ? { right: true } : { left: true }, wait: false };
}
