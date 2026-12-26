// 9-5 WHOLE, PLAYED ON THE REAL ENGINE WITH NO SCREEN (ENG-W5H): on the roads a hand that runs, and jumps at each plate's end; on the walls the hands of flipkids.ts. It says how long it takes, what is
// lost and where. `sure`: thinks no further than one hop either, but looks, and does not dawdle. It puts the parts in order; it says nothing about fun.
//   npx tsx tools/engine/play95.ts [plays] [sure|child] [easy] [--tell]
import '../../src/game/headlessDom.ts';
import { RealPlay, withFixtureConfig } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { LEVEL_95, level95Layout, tower95 } from '../../src/game/direct/level95.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { FOOT, flipNext } from '../../src/game/flipStep.ts';
import type { FlipPiece } from '../../src/game/pieces/flipPiece.ts';
const N = Number(process.argv[2] ?? 5), sure = process.argv.includes('sure'), easy = process.argv.includes('easy'), tell = process.argv.includes('--tell'), s = easy ? 'easy' : 'normal';
let aim = 1, up1 = false; let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const H = sure ? { wait: [0.05, 0.2], looks: 1, jumps: 0.5, early: 4, stop: 0 } : { wait: [0.35, 0.9], looks: 0.75, jumps: 0.3, early: 16, stop: 0.35 };
setDifficulty(s); DIRECT_LEVELS[LEVEL_95] = { id: LEVEL_95, layouts: [{ normal: level95Layout('normal'), easy: level95Layout('easy') }] };
const T = tower95(s), all: number[] = [], parts: number[][] = [], losts: number[] = []; let home = 0;
withFixtureConfig(threadFixtureLevel(LEVEL_95), () => {
  for (let n = 0; n < N; n++) {
    const r = new RealPlay(LEVEL_95, 1), f = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'flip') as unknown as FlipPiece;
    let t = 0, act = 0, prev = -9, part = 0, t0 = 0, lost = 0, stuck = 0, rest = 0, dbl = 0; const secs: number[] = [], where: string[] = [];
    const now = () => (f.on ? 2 * f.k + 1 : 2 * (f.walk ? f.k + 1 : f.k));
    for (; t < 900 && !f.ends(); t += 1 / 30) {
      if (now() !== part && !(f as unknown as { lift: unknown }).lift) { secs.push(t - t0); t0 = t; part = now(); stuck = 0; if (tell) console.log(t.toFixed(1), part % 2 ? `wall ${f.k + 1}` : `road to wall ${part / 2 + 1}`); }
      if (f.on) {
        const w = f.wall, row = w.row; r.frame({});
        for (const q of f.log.splice(0)) if (q.what === 'caught' || q.what === 'burn') { lost++; where.push(`w${f.k + 1}`); act = t + 1.2; }
        if (!w.still || t < act || w.whole || !Number.isNaN(f.over) || (f as unknown as { lift: unknown }).lift) continue;
        const me = w.place(w.at), its = [w.it, w.mate].filter((q) => q && ['sits', 'leap', 'cold'].includes(q.phase)) as NonNullable<typeof w.it>[], opts = flipNext(row, w.at).filter((i) => i !== FOOT && w.steps[i].there), lean = its.filter((q) => q.phase !== 'cold').map((q) => (q.phase === 'leap' ? q.to : w.aimOf(q)));
        const go = (x: number, y: number) => { w.flick(x, y); act = t + 0.3 + H.wait[0] + rnd() * (H.wait[1] - H.wait[0]); };
        if (row.short !== undefined && w.onIt && w.at === row.short) { go(row.out!.x - me.x, row.out!.y - me.y + 46); continue; }
        const hit = its.find((q) => q.phase === 'sits' && opts.includes(q.at)); if (hit && rnd() < H.jumps) { const q = row.steps[hit.at]; prev = w.at; go(q.x - me.x, q.y - me.y); continue; }
        const safe = rnd() < H.looks ? opts.filter((i) => !lean.includes(i) && !its.some((q) => q.phase !== 'cold' && q.at === i)) : opts, red = safe.filter((i) => w.steps[i].red), rest2 = safe.filter((i) => i !== prev), from = red.length ? red : rest2.length ? rest2 : safe;
        if (!from.length || (!red.length && w.at >= 0 && !w.steps[w.at].red && !lean.includes(w.at) && rnd() < 0.5)) { act = t + 0.15; continue; }
        const q = row.steps[from[Math.floor(rnd() * from.length)]]; prev = w.at; go(q.x - me.x, Math.sign(q.y - me.y) * 72); continue;
      }
      // a road: the stand he is on, and the next
      const k = f.walk ? f.k + 1 : f.k, path = T.paths[Math.ceil(k / 2)], p = r.p, road = f.roads[k]!; f.log.length = 0;
      const g = p.grounded ? (r.e as unknown as { currentStage: { platforms: Array<{ id: number; x: number; y: number; width: number }> }; standingOnId: number }) : null, on = g?.currentStage.platforms.find((q) => q.id === g.standingOnId);
      // (off the way, on a plate beside it: from there to the next of it)
      const own = path.findLastIndex((q) => p.x > q.x0 - 22 && p.x < q.x1 + 22 && Math.abs(p.y - q.y) < 4), i = own >= 0 || !on ? own : path.reduce((b, q, a) => (Math.hypot((q.x0 + q.x1) / 2 - p.x, q.y - p.y) < Math.hypot((path[b].x0 + path[b].x1) / 2 - p.x, path[b].y - p.y) ? a : b), 0), here = own >= 0 || !on ? path[i] : { x0: on.x, x1: on.x + on.width, y: on.y }, next = path[i + 1], last = i === path.length - 1;
      const fell = road.fell; let pad: Parameters<typeof r.frame>[0] = {};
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
      r.frame(pad);
      if (road.fell > fell) { lost++; rest = 0.5; dbl = 0; where.push(`r${Math.ceil(k / 2)}:${aim}${road.last && !('plate' in road.last) && road.row.chase && road.last === road.row.chase.home ? 'B' : ''}`); }
      if (++stuck > 30 * 120) { where.push(`STUCK at ${p.x.toFixed(0)},${p.y.toFixed(0)} stand ${i}`); break; }
    }
    secs.push(t - t0); if (f.ends()) home++;
    all.push(t); losts.push(lost); secs.forEach((q, i) => (parts[i] ??= []).push(q));
    if (n < 6 || !f.ends()) console.log(f.ends() ? 'HOME' : 'NOT HOME', t.toFixed(0), 's, lost', lost, where.join(' '), '| parts', secs.map((q) => q.toFixed(0)).join(' '), '| petals', (r.e as unknown as { currentStage: { collectibles: Array<{ type: string; collected: boolean }> } }).currentStage.collectibles.filter((c) => c.type === 'flower' && c.collected).length);
  }
});

const q = (a: number[], u: number) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * u))];
console.log(`${s}, ${sure ? 'sure' : 'child'}: home ${home} of ${N}; half in ${q(all, 0.5).toFixed(0)} s, 9 of 10 in ${q(all, 0.9).toFixed(0)}; lost half ${q(losts, 0.5)}, 9 of 10 ${q(losts, 0.9)}; parts (half) ${parts.map((a) => q(a, 0.5).toFixed(0)).join(' ')}`);
