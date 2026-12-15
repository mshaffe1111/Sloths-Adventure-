/**
 * wants/check — THE BUILDER'S CHECK on a level's wants (ENG-39A P4): every want's calm test is one he can meet, where the level put it.
 * In lay.ts's style: what is wrong, in words (none = it may be laid). direct/lay.ts layDirect throws on any.
 *
 *   hangNear   its hook is laid, hung low enough that one jump catches it and high enough that he hangs clear of the floor, a floor
 *              under it to jump from, and clear of its own block (hanging there is never a bump)
 *   endured    its body is an animal of the stage's world, standing on a floor; its seat is a floor, within its sit's reach and OUT of its
 *              body's sight (sitting beside it is never dropped on), and a climb or a hop reaches it; its taught act lands on its fruit
 *              while he is out of reach
 *   delivered  a trader of its id stands in the stage (the kit's)
 *   ledHome    its follower is laid in the stage
 *   opens      its wall stands on a floor and is SHUT: under a roof that meets its top, flush with it on a side (never a roof to jump up
 *              into: the engine has no ceilings), or standing free with its top out of every jump from anything near (SHUT)
 */
import { HAND_REACH, HANG_DROP } from '../rope.ts';
import { DOUBLE_RISE, FORGIVE, JUMP_RISE } from '../physics.ts';
import { HERO_HALF_W } from '../predators/core.ts';
import { castRow } from '../predators/registry.ts';
import { WANT_KINDS } from './kinds.ts';
import type { WantRow } from './types.ts';
import type { Enemy, Platform, Rope, Vine } from '../types.ts';

/** what the check reads of the stage */
export interface WantWorld {
  platforms: readonly Platform[];
  ropes: readonly Rope[];
  vines: readonly Vine[];
  enemies: readonly Enemy[];
  width: number;
  /** the stage's world (its body's row: predators/registry.ts castRow); absent, the newest row */
  world?: number;
  /** the ids of the kit's traders in the stage ('delivered'), and of its followers ('ledHome') */
  traders?: readonly string[];
  followers?: readonly string[];
}

/** a rope is caught by his hands inside this band of its line (engine.ts grab: handY within -12..+30) */
const GRAB_UP = 12;
/** a hop from a lower floor reaches a seat up to this far over it (px; a double jump's rise, less a margin for his toes to land) */
const HOP_UP = DOUBLE_RISE - 25;
/** a free-standing wall is shut when nothing he stands or hangs on within `near` px of it (a double's carry off a ledge, and more) lies
 *  under `over` px below its top: his REAL reach, a double jump's rise and the lip's hoist onto a face whose top is that much over his feet
 *  (physics.ts FORGIVE.mantle: 26 px, both settings), and a 15 px margin (ENG-39C's finding 12-12, the lead's ruling: DOUBLE_RISE + 30
 *  left a wall shut by 4 px) */
export const SHUT_MARGIN = 15;
export const SHUT = { near: 450, over: DOUBLE_RISE + Math.max(FORGIVE.normal.mantle, FORGIVE.easy.mantle) + SHUT_MARGIN } as const;
/** a climb's top is at the seat when it is this close to the seat's floor (px), and stands this close to the seat's floor's ends */
const CLIMB_AT = { dy: 40, dx: 80 } as const;

const floorAt = (ps: readonly Platform[], x: number, y: number): Platform | undefined =>
  ps.find((p) => !p.broken && p.x <= x && p.x + p.width >= x && Math.abs(p.y - y) < 1);

export function wantFaults(rows: ReadonlyArray<WantRow & { wall?: number; beat?: string }>, w: WantWorld): string[] {
  const out: string[] = [];
  for (const row of rows) {
    const at = `want '${row.id}'${row.beat ? ` in beat '${row.beat}'` : ''}`;
    const say = (m: string) => out.push(`${at}: ${m}`);
    const def = WANT_KINDS[row.kind];
    if (!def) {
      say(`no want kind '${row.kind}'`);
      continue;
    }
    if (rows.filter((q) => q.id === row.id).length > 1) say('another want has its id');
    if (!(row.x >= 0 && row.x <= w.width)) say(`its post (x ${row.x}) is outside the world`);
    const t = def.test;
    if (t.kind === 'hangNear') {
      const k = row.hook;
      if (!k) say('a hang test needs its hook');
      else {
        const ropeY = row.floor - k.up;
        if (!w.ropes.some((r) => r.x0 === k.x0 && r.x1 === k.x1 && Math.abs(r.y - ropeY) < 1)) say('its hook is not laid as a rope');
        if (!(k.x1 > k.x0)) say('its hook has no length');
        // (one jump from the floor under it catches it: his hands at the top of a jump are JUMP_RISE + HAND_REACH over his feet)
        const reach = JUMP_RISE + HAND_REACH + GRAB_UP;
        const under = w.platforms.filter((p) => !p.broken && p.x < k.x1 && p.x + p.width > k.x0 && p.y > ropeY && p.y - ropeY <= reach);
        if (!under.length) say(`no floor under its hook within one jump's catch (${Math.round(reach)} px under the rope at y ${ropeY})`);
        if (!(k.up >= HANG_DROP + 10)) say(`its hook (${k.up} px up) hangs him with his feet on the floor: it must be ${HANG_DROP + 10} px up or more`);
        if (def.blocks) {
          const b0 = row.x - def.blocks.w / 2 - HERO_HALF_W, b1 = row.x + def.blocks.w / 2 + HERO_HALF_W;
          if (k.x0 < b1 && k.x1 > b0) say('its hook runs into its own block: hanging there would bump him');
        }
      }
    }
    if (t.kind === 'endured') {
      const body = def.body ? castRow(def.body, w.world ?? Infinity) : undefined;
      if (!body) say(`its body '${def.body}' is no animal of the stage's world`);
      if (!w.enemies.some((e) => e.kitWant === row.id)) say('its body is not laid');
      if (!floorAt(w.platforms, row.x, row.floor)) say(`no floor under its post (x ${row.x}, y ${row.floor})`);
      const s = row.seat;
      if (!s) say('an endure needs its seat beside it');
      else if (body) {
        const fl = floorAt(w.platforms, (s.x0 + s.x1) / 2, s.y);
        if (!fl || fl.x > s.x0 || fl.x + fl.width < s.x1) say(`its seat (x ${s.x0}..${s.x1}) is not on one floor at y ${s.y}`);
        const near = Math.min(Math.abs(s.x0 - row.x), Math.abs(s.x1 - row.x));
        const sight = Math.max(body.sight.ahead, body.sight.behind) + HERO_HALF_W;
        if (s.x0 <= row.x && s.x1 >= row.x) say('its seat is under its post');
        else if (!(near > sight)) say(`its seat comes ${near} px from its post, inside its sight (${sight} px): sitting beside it would be dropped on`);
        const far = Math.max(Math.abs(s.x0 - row.x), Math.abs(s.x1 - row.x));
        if (far > t.sit.r) say(`its seat reaches ${far} px from its post, past its sit (${t.sit.r} px)`);
        // (the way up: a climb whose top is at the seat, by the seat's floor; or a hop up from a floor near it)
        const climb = fl && w.vines.some((v) => !v.off && Math.abs(v.topY - s.y) <= CLIMB_AT.dy && v.x >= fl.x - CLIMB_AT.dx && v.x <= fl.x + fl.width + CLIMB_AT.dx);
        const hop = fl && w.platforms.some((p) => p !== fl && !p.broken && p.y > s.y && p.y - s.y <= HOP_UP && p.x < fl.x + fl.width + 120 && p.x + p.width > fl.x - 120);
        if (fl && !climb && !hop) say('no climb or hop reaches its seat');
      }
      if (row.teach && body) {
        if (Math.abs(row.teach.fruit - row.x) > body.act.reach / 2) say(`its fruit (x ${row.teach.fruit}) is not where its act lands (within ${body.act.reach / 2} px of x ${row.x})`);
        const clear = body.act.reach / 2 + HERO_HALF_W + Math.max(body.sight.ahead, body.sight.behind);
        if (!(Math.abs(row.teach.at - row.x) > clear)) say(`its taught act starts with him ${Math.abs(row.teach.at - row.x)} px off, in its reach (more than ${clear} px)`);
      }
    }
    if (t.kind === 'delivered' && !(w.traders ?? []).includes(row.id)) say(`no trader with its id '${row.id}' (the kit's) to deliver to`);
    if (t.kind === 'ledHome' && !(w.followers ?? []).includes(row.id)) say(`no follower with its id '${row.id}' is laid`);
    if (row.lane && !(row.lane.x0 <= row.x && row.lane.x1 >= row.x)) say(`its post (x ${row.x}) is off its lane (${row.lane.x0}..${row.lane.x1})`);
    if (row.opens) {
      if (!floorAt(w.platforms, row.opens.x, row.opens.floor)) say(`no floor under what it opens (x ${row.opens.x}, y ${row.opens.floor})`);
      const wall = row.wall !== undefined ? w.platforms.find((p) => p.id === row.wall) : undefined;
      if (!wall) say('what it opens is not laid');
      // (shut means shut, one of two ways. A ROOF meets the wall's top, FLUSH with it on a side (the side he comes from: the engine has no
      //  ceilings, so a roof that overhangs him before the wall is jumped up into from under it and walked through, over the wall). Or the
      //  wall STANDS FREE and its top is OUT OF REACH: nothing he stands or hangs on within SHUT.near px of it lies under SHUT.over px
      //  below its top, so no jump, nor a fall from above, lands him on it)
      else {
        const roofs = w.platforms.filter((p) => p !== wall && !p.broken && p.type === 'solid' && Math.abs(p.y + p.height - wall.y) <= 2 && p.x <= wall.x + 1 && p.x + p.width >= wall.x + wall.width - 1);
        const flush = roofs.some((p) => p.x >= wall.x - 1 || p.x + p.width <= wall.x + wall.width + 1);
        if (roofs.length && !flush) say(`the roof over what it opens (x ${Math.round(wall.x)}) overhangs it on both sides: he could jump up into the roof before the wall and walk through it`);
        if (!roofs.length) {
          const gap = (x0: number, x1: number) => Math.max(0, wall.x - x1, x0 - (wall.x + wall.width));
          const near = [
            ...w.platforms.filter((p) => p !== wall && !p.broken && gap(p.x, p.x + p.width) < SHUT.near).map((p) => ({ what: `the floor at x ${Math.round(p.x)}..${Math.round(p.x + p.width)}`, y: p.y })),
            ...w.ropes.filter((r) => gap(r.x0, r.x1) < SHUT.near).map((r) => ({ what: `the rope at x ${Math.round(r.x0)}..${Math.round(r.x1)} (his feet as he hangs)`, y: r.y + HANG_DROP })),
          ];
          const reach = near.find((q) => q.y - wall.y < SHUT.over);
          if (reach) say(`what it opens (x ${Math.round(wall.x)}, top y ${Math.round(wall.y)}) has no roof and ${reach.what} (y ${Math.round(reach.y)}) is within ${SHUT.near} px and under ${SHUT.over} px below its top: a jump could land him on it`);
        }
      }
    }
  }
  return out;
}
