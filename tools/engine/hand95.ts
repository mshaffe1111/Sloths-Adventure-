// A HAND THAT PLAYS 9-5 (ENG-W5H): on the roads it runs, and jumps at each plate's end; on the walls it is one of the hands of flipkids.ts. `sure`: thinks no further than one hop either, but looks, and does not
// dawdle. It reads the engine and says what it does; whole95.ts plays it with no screen, tools/testlink/w95whole.mjs by touches on the built page. It says nothing about fun.
import type { tower95 } from '../../src/game/direct/level95.ts';
import { FOOT, flipNext } from '../../src/game/flipStep.ts';
import type { FlipPiece } from '../../src/game/pieces/flipPiece.ts';
/** what the hand does in one step: a flick on a wall; on a road what is held (`press`: the jump is pressed anew) */
export interface Move95 { flick?: [number, number]; pad?: { left?: boolean; right?: boolean; jump?: boolean; press?: boolean } }
/** the hand on an engine: asked once a step for its next move (`t`: the level's seconds); told when it has lost a heart. The headless play below and the page's own (tools/testlink/w95whole.mjs) are the same hand */
export function hand95(e: { player: { x: number; y: number; vx: number; vy: number; grounded: boolean } }, f: FlipPiece, T: Pick<ReturnType<typeof tower95>, 'paths'>, sure: boolean, rnd: () => number) {
  const H = sure ? { wait: [0.05, 0.2], looks: 1, jumps: 0.5, early: 4, stop: 0 } : { wait: [0.35, 0.9], looks: 0.75, jumps: 0.3, early: 16, stop: 0.35 };
  let act = 0, prev = -9, rest = 0, dbl = 0, aim = 1, up1 = false;
  return {
    get aim() { return aim; },
    lost(t: number) { act = t + 1.2; rest = 0.5; dbl = 0; },
    next(t: number): Move95 {
      if (f.on) {
        const w = f.wall, row = w.row;
        if (!w.still || t < act || w.whole || !Number.isNaN(f.over) || (f as unknown as { lift: unknown }).lift) return {};
        const me = w.place(w.at), its = [w.it, w.mate].filter((q) => q && ['sits', 'leap', 'cold'].includes(q.phase)) as NonNullable<typeof w.it>[], opts = flipNext(row, w.at).filter((i) => i !== FOOT && w.steps[i].there), lean = its.filter((q) => q.phase !== 'cold').map((q) => (q.phase === 'leap' ? q.to : w.aimOf(q)));
        const go = (x: number, y: number): Move95 => { act = t + 0.3 + H.wait[0] + rnd() * (H.wait[1] - H.wait[0]); return { flick: [x, y] }; };
        if (row.short !== undefined && w.onIt && w.at === row.short) return go(row.out!.x - me.x, row.out!.y - me.y + 46);
        const hit = its.find((q) => q.phase === 'sits' && opts.includes(q.at)); if (hit && rnd() < H.jumps) { const q = row.steps[hit.at]; prev = w.at; return go(q.x - me.x, q.y - me.y); }
        const safe = rnd() < H.looks ? opts.filter((i) => !lean.includes(i) && !its.some((q) => q.phase !== 'cold' && q.at === i)) : opts, red = safe.filter((i) => w.steps[i].red), rest2 = safe.filter((i) => i !== prev), from = red.length ? red : rest2.length ? rest2 : safe;
        if (!from.length || (!red.length && w.at >= 0 && !w.steps[w.at].red && !lean.includes(w.at) && rnd() < 0.5)) { act = t + 0.15; return {}; }
        const q = row.steps[from[Math.floor(rnd() * from.length)]]; prev = w.at; return go(q.x - me.x, Math.sign(q.y - me.y) * 72);
      }
      // a road: the stand he is on, and the next
      const k = f.walk ? f.k + 1 : f.k, path = T.paths[Math.ceil(k / 2)], p = e.player, road = f.roads[k]!;
      const g = p.grounded ? (e as unknown as { currentStage: { platforms: Array<{ id: number; x: number; y: number; width: number }> }; standingOnId: number }) : null, on = g?.currentStage.platforms.find((q) => q.id === g.standingOnId);
      // (off the way, on a plate beside it: from there to the next of it)
      const own = path.findLastIndex((q) => p.x > q.x0 - 22 && p.x < q.x1 + 22 && Math.abs(p.y - q.y) < 4), i = own >= 0 || !on ? own : path.reduce((b, q, a) => (Math.hypot((q.x0 + q.x1) / 2 - p.x, q.y - p.y) < Math.hypot((path[b].x0 + path[b].x1) / 2 - p.x, path[b].y - p.y) ? a : b), 0), here = own >= 0 || !on ? path[i] : { x0: on.x, x1: on.x + on.width, y: on.y }, next = path[i + 1], last = i === path.length - 1;
      let pad: NonNullable<Move95['pad']> = {};
      if (p.grounded && here) {
        const goal = last ? (f.walk ? road.row.lift!.x : f.wall.row.foot.x) : (next.x0 + next.x1) / 2, way = goal > p.x ? 1 : -1;
        const gap = last ? 0 : way > 0 ? next.x0 - here.x1 : here.x0 - next.x1, edge = way > 0 ? here.x1 - p.x : p.x - here.x0, up = last ? 0 : here.y - next.y;
        dbl = !last && (gap + up > 190 || up > 88 || (gap > 100 && Math.abs(p.vx) < 230)) ? 1 : 0;
        if (rest <= 0 && rnd() < H.stop / 40) rest = 0.3 + rnd() * 0.8;
        rest -= 1 / 30;
        const lizard = road.lizard && road.went <= i - 1 && i > 0 && i <= road.row.lizard!.takes.length;
        if (rest > 0 && !road.steps[road.on]?.red) pad = {};
        else if (lizard) pad = {};
        else if (road.it && !['away', 'cold'].includes(road.it.phase) && road.row.chase!.by.includes(road.on) && Math.abs(p.y - road.row.plates[road.on].y) < 4) {
          // (it comes: he stands on black till it leaps at him, goes up as it leaps, and comes down on its back; behind him it is no matter)
          const by = road.row.chase!.by, me = by.indexOf(road.on), its = by.indexOf(road.it.phase === 'leap' ? road.it.to : road.it.at), d = me - its, late = sure ? 0.06 : 0.02 + rnd() * 0.2;
          if (road.it.phase === 'leap' && road.it.to === road.on) pad = road.it.t > late ? { jump: true, press: true } : {};
          else if (d < 0 || d >= 3 || (d === 1 && road.it.phase === 'sits' && road.it.t < 0.1 && rnd() < 0.3)) pad = { [way > 0 ? 'right' : 'left']: true, ...(edge < 10 + rnd() * H.early ? { jump: true, press: true } : {}) };
          else if (road.steps[road.on].red) pad = { jump: true, press: true };
        }
        else { const jump = !last && (gap > 0 ? edge < 10 + rnd() * H.early : Math.abs(goal - p.x) < 70); pad = { [way > 0 ? 'right' : 'left']: true, ...(jump ? { jump: true, press: true } : {}) }; }
      } else if (!p.grounded) {
        const j = path.findIndex((q, a) => a > 0 && road && q === next), to = next ?? path[Math.min(path.length - 1, 1 + path.findLastIndex((q) => q.y >= p.y - 300 && Math.abs((q.x0 + q.x1) / 2 - p.x) < 260))]; void j;
        const tgt = path.find((q, a) => a === aim) ?? to, gx = (tgt.x0 + tgt.x1) / 2, way = gx > p.x ? 1 : -1;
        pad = { ...(!up1 && Math.abs(gx - p.x) > 12 ? { [way > 0 ? 'right' : 'left']: true } : {}), jump: p.vy < 0, ...(dbl && p.vy > -10 ? (dbl = 0, { jump: true, press: true }) : {}) };
      }
      if (p.grounded && here) aim = Math.min(i + 1, path.length - 1);
      if (road.thrown) { dbl = 1; const b = road.row.plates[road.it!.at]; aim = Math.min(path.length - 1, 1 + path.findIndex((q) => Math.abs((q.x0 + q.x1) / 2 - b.x) < 1 && q.y === b.y)); }
      up1 = p.grounded ? !(pad.left || pad.right) && !!pad.press : up1 && !road.thrown;
      return { pad };
    },
  };
}
