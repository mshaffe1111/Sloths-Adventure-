// A HAND THAT PLAYS 9-5 (ENG-W5H): on the roads it runs, and jumps at each plate's end; on the walls it is one of the hands of flipkids.ts. `sure`: thinks no further than one hop either, but looks, and does not
// dawdle. It reads the engine and says what it does; whole95.ts plays it with no screen, tools/testlink/w95whole.mjs by touches on the built page. It says nothing about fun.
import type { tower95 } from '../../src/game/direct/level95.ts';
import { FOOT, flipNext } from '../../src/game/flipStep.ts';
import type { FlipPiece } from '../../src/game/pieces/flipPiece.ts';
/** what the hand does in one step: a flick on a wall; on a road what is held (`press`: the jump is pressed anew) */
export interface Move95 { flick?: [number, number]; pad?: { left?: boolean; right?: boolean; jump?: boolean; press?: boolean } }
/** the hands (the lead's page of 12-29): how long they wait between two moves (s), how often they look before they hop, how often they jump on it when it is beside them, how far before a plate's end they jump (px), how
 *  often they stand and dream; `see`: what they see is so old (s); `late`: their finger comes so many steps of 1/30 s after they meant it, and they know it of their own running, not of what comes at them */
export interface Hand95 { wait: readonly [number, number]; looks: number; jumps: number; early: number; stop: number; see?: number; late?: number }
export const HANDS95 = {
  sure: { wait: [0.05, 0.2], looks: 1, jumps: 0.5, early: 4, stop: 0 },
  child: { wait: [0.35, 0.9], looks: 0.75, jumps: 0.3, early: 16, stop: 0.35 },
  /** he sees it 0.45 s after it is so */
  late: { wait: [0.1, 0.35], looks: 1, jumps: 0.5, early: 10, stop: 0.1, see: 0.45 },
  /** an ordinary hand on an ordinary phone: 0.10 s; and a slow one, 0.17 s */
  finger: { wait: [0.15, 0.5], looks: 0.95, jumps: 0.5, early: 8, stop: 0.1, see: 0.2, late: 3 },
  finger17: { wait: [0.15, 0.5], looks: 0.95, jumps: 0.5, early: 8, stop: 0.1, see: 0.2, late: 5 },
  /** he acts again after a second of nothing, whatever stands there */
  impatient: { wait: [0.1, 0.4], looks: 0.6, jumps: 0.6, early: 14, stop: 0 },
  /** he lets go for some seconds, again and again */
  rests: { wait: [0.3, 3.5], looks: 0.9, jumps: 0.4, early: 12, stop: 1.6 },
} as const satisfies Record<string, Hand95>;
export type Who95 = keyof typeof HANDS95;
interface Seen { t: number; its: Array<{ phase: string; at: number; to: number; t: number; aim: number }>; red: boolean[]; there: boolean[]; went: number }
/** the hand on an engine: asked once a step for its next move (`t`: the level's seconds); told when it has lost a heart. The headless play (whole95.ts) and the page's own (tools/testlink/w95whole.mjs) are the same hand */
export function hand95(e: { player: { x: number; y: number; vx: number; vy: number; grounded: boolean } }, f: FlipPiece, T: Pick<ReturnType<typeof tower95>, 'paths'>, who: Who95, rnd: () => number) {
  const H: Hand95 = HANDS95[who], late = H.late ?? 0, sure = who === 'sure';
  let mute = -1, goes: boolean | null = null, act = 0, prev = -9, rest = 0, dbl = 0, aim = 1, up1 = false, last0 = 0; const old: Seen[] = [];
  /** what he sees now: the world as it was H.see ago */
  const look = (t: number): Seen => {
    const road = f.on ? null : f.roads[f.walk ? f.k + 1 : f.k], w = f.wall, key = f.on ? w : road, src = f.on ? [w.it, w.mate] : [road?.it], aimOf = f.on ? w : road!;
    old.push({ t, its: src.filter((q) => !!q).map((q) => ({ phase: q!.phase, at: q!.at, to: q!.to, t: q!.t, aim: q!.phase === 'sits' ? aimOf.aimOf(q!) : q!.to })), red: (f.on ? w : road!).steps.map((q) => q.red), there: (f.on ? w : road!).steps.map((q) => q.there), went: road?.went ?? 0 });
    if (key !== was) { was = key; old.splice(0, old.length - 1); }
    while (old.length > 1 && old[1].t <= t - (H.see ?? 0)) old.shift();
    return old[0];
  };
  let was: unknown = null;
  return {
    get aim() { return aim; },
    lost(t: number) { act = t + 1.2; rest = 0.5; dbl = 0; },
    next(t: number): Move95 {
      const S = look(t);
      if (f.on) {
        const w = f.wall, row = w.row;
        if (!w.still || t < act || w.whole || !Number.isNaN(f.over) || (f as unknown as { lift: unknown }).lift) return {};
        const me = w.place(w.at), its = S.its.filter((q) => ['sits', 'leap', 'cold'].includes(q.phase)), opts = flipNext(row, w.at).filter((i) => i !== FOOT && S.there[i]), lean = its.filter((q) => q.phase !== 'cold').map((q) => q.aim);
        const go = (x: number, y: number): Move95 => { act = t + 0.3 + late / 30 + H.wait[0] + rnd() * (H.wait[1] - H.wait[0]); last0 = t; return { flick: [x, y] }; };
        if (row.short !== undefined && w.onIt && w.at === row.short) return go(row.out!.x - me.x, row.out!.y - me.y + 46);
        const hit = its.find((q) => q.phase === 'sits' && opts.includes(q.at)); if (hit && rnd() < H.jumps) { const q = row.steps[hit.at]; prev = w.at; return go(q.x - me.x, q.y - me.y); }
        const safe = rnd() < H.looks ? opts.filter((i) => !lean.includes(i) && !its.some((q) => q.phase !== 'cold' && q.at === i)) : opts, red = safe.filter((i) => S.red[i]), rest2 = safe.filter((i) => i !== prev), from = red.length ? red : rest2.length ? rest2 : safe;
        // (nothing red beside him, black under him, and it does not look at him: he may as well wait)
        if (!from.length || (!red.length && w.at >= 0 && !w.steps[w.at].red && !lean.includes(w.at) && rnd() < 0.5 && !(who === 'impatient' && t - last0 > 1))) { act = t + 0.15; return {}; }
        const q = row.steps[from[Math.floor(rnd() * from.length)]]; prev = w.at; return go(q.x - me.x, Math.sign(q.y - me.y) * 72);
      }
      // a road: the stand he is on, and the next
      const k = f.walk ? f.k + 1 : f.k, path = T.paths[f.roads.slice(0, k).filter((q) => q).length], p = e.player, road = f.roads[k]!;
      const g = p.grounded ? (e as unknown as { currentStage: { platforms: Array<{ id: number; x: number; y: number; width: number }> }; standingOnId: number }) : null, on = g?.currentStage.platforms.find((q) => q.id === g.standingOnId);
      // (off the way, on a plate beside it: from there to the next of it)
      const own = path.findLastIndex((q) => p.x > q.x0 - 22 && p.x < q.x1 + 22 && Math.abs(p.y - q.y) < 4), /* (on a stone of the net: the plate it hangs before is the next) */ net = road.row.net?.plates.indexOf(road.on) ?? -1, i = own >= 0 || !on ? own : p.grounded && net >= 0 && on.id === road.row.ids![road.on] ? path.findIndex((q) => { const a = road.row.plates[road.row.net!.on[net + 1]]; return Math.abs((q.x0 + q.x1) / 2 - a.x) < 1 && q.y === a.y; }) - 1 : path.reduce((b, q, a) => (Math.hypot((q.x0 + q.x1) / 2 - p.x, q.y - p.y) < Math.hypot((path[b].x0 + path[b].x1) / 2 - p.x, path[b].y - p.y) ? a : b), 0), here = own >= 0 || !on ? path[i] : { x0: on.x, x1: on.x + on.width, y: on.y }, next = path[i + 1], last = i === path.length - 1;
      let pad: NonNullable<Move95['pad']> = {}; const it = S.its[0];
      if (p.grounded && here) {
        const goal = last ? (f.walk ? road.row.lift!.x : f.wall.row.foot.x) : (next.x0 + next.x1) / 2, way = goal > p.x ? 1 : -1;
        const gap = last ? 0 : way > 0 ? next.x0 - here.x1 : here.x0 - next.x1, edge = (way > 0 ? here.x1 - p.x : p.x - here.x0) - (Math.max(0, way * p.vx) * late) / 30, up = last ? 0 : here.y - next.y;
        dbl = !last && (gap + up > 190 || up > 88 || (gap > 100 && Math.abs(p.vx) < 230)) ? 1 : 0;
        if (rest <= 0 && rnd() < H.stop / 40) rest = 0.3 + rnd() * 0.8;
        rest -= 1 / 30;
        const lizard = road.lizard && S.went <= i - 1 && i > 0 && i <= road.row.lizard!.takes.length;
        if (rest > 0 && !S.red[road.on]) pad = {};
        else if (lizard) pad = {};
        else if (it && !['away', 'cold'].includes(it.phase) && road.row.chase!.by.includes(road.on) && Math.abs(p.y - road.row.plates[road.on].y) < 4) {
          // (it comes: he stands on black till it leaps at him, goes up as it leaps, and comes down on its back; behind him it is no matter)
          const by = road.row.chase!.by, me = by.indexOf(road.on), its = by.indexOf(it.phase === 'leap' ? it.to : it.at), d = me - its, slow = sure ? 0.06 : 0.02 + rnd() * 0.2;
          // (it sits on the next plate: he goes for its back, a choice, not a catch)
          if (d === 1 && it.phase === 'sits' && (goes ??= rnd() < 0.7)) pad = { [way > 0 ? 'right' : 'left']: true, ...(edge < 10 + rnd() * H.early ? { jump: true, press: true } : {}) };
          else if (it.phase === 'leap' && it.to === road.on) pad = it.t > slow ? { jump: true, press: true } : {};
          else if (d < 0 || d >= 3 || (d === 1 && it.phase === 'sits' && it.t < 0.1 && rnd() < 0.3)) pad = { [way > 0 ? 'right' : 'left']: true, ...(edge < 10 + rnd() * H.early ? { jump: true, press: true } : {}) };
          else if (S.red[road.on]) pad = { jump: true, press: true };
        }
        else { const jump = !last && (gap > 0 ? edge < 10 + rnd() * H.early : Math.abs(goal - p.x) < 70); pad = { [way > 0 ? 'right' : 'left']: true, ...(jump ? { jump: true, press: true } : {}) }; }
        if (!it || it.phase !== 'sits') goes = null;
      } else if (!p.grounded) {
        const j = path.findIndex((q, a) => a > 0 && road && q === next), to = next ?? path[Math.min(path.length - 1, 1 + path.findLastIndex((q) => q.y >= p.y - 300 && Math.abs((q.x0 + q.x1) / 2 - p.x) < 260))]; void j;
        const tgt = path.find((q, a) => a === aim) ?? to, gx = (tgt.x0 + tgt.x1) / 2, will = p.x + (p.vx * late) / 30, way = gx > will ? 1 : -1;
        pad = { ...(!up1 && Math.abs(gx - will) > 12 ? { [way > 0 ? 'right' : 'left']: true } : {}), jump: p.vy < 0, ...(dbl && p.vy > -10 ? (dbl = 0, { jump: true, press: true }) : {}) };
      }
      if (p.grounded && here) aim = Math.min(i + 1, path.length - 1);
      if (road.thrown) { dbl = 1; const b = road.row.plates[road.it!.at]; aim = Math.min(path.length - 1, 1 + path.findIndex((q) => Math.abs((q.x0 + q.x1) / 2 - b.x) < 1 && q.y === b.y)); }
      up1 = p.grounded ? !(pad.left || pad.right) && !!pad.press : up1 && !road.thrown;
      // (he has pressed, and his finger is still on its way: he does not press again)
      if (late && pad.press && t < mute) pad = { ...pad, press: false }; else if (pad.press) mute = t + late / 30 + 0.12;
      if (late && t < mute) pad.jump = true;
      return { pad };
    },
  };
}
