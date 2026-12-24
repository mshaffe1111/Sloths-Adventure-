/**
 * THE DUG CARVING PLAYED BY A HUMAN HAND (ENG-W7DIG): the shared hand's lateness (hand.ts HANDS) on dig.ts. He wakes the
 * sleepers (one room at a time where they lie across the way on), goes up under the nearest stone, holds it till a beast is two squares off, and steps
 * aside; with no stone left he leads them off and goes round to the door.
 * Where a stone is the door's lock (DIG_DEEP) he has a kind of play: `short`, straight to the lock; `neat`, a stone on each sleeper first; `greedy`, every seed first.
 *   npx tsx tools/difficulty/digHand.ts [--n 60]
 * It says whether each ending can be done, how long it takes and how often he is rubbed out. It cannot say which is more fun.
 */
import { pathToFileURL } from 'node:url';
import { DIG_DEEP, DIG_FIRST, DIG_SECOND, DIG_SHORT, DigGame, type DigSpec } from '../../src/game/pictures/dig.ts';
import { DX, DY, WAYS, dice, type Way } from '../../src/game/pictures/picture.ts';
import { HANDS, type Who } from './hand.ts';

export type Kind = 'short' | 'neat' | 'greedy';
export interface DigPlay { done: boolean; seconds: number; rubs: number; sent: number; pairs: number; away: number; seeds: number; stuck: number }
const DT = 1 / 30;

/** the first step of the cheapest way to a place; earth costs a little more than a tunnel, a place near a beast a lot */
function toward(g: DigGame, goal: (x: number, y: number) => boolean, fear: number): Way | null {
  const n = g.cols * g.rows, cost = new Float64Array(n).fill(Infinity), first: Array<Way | null> = Array(n).fill(null), seen = new Uint8Array(n);
  const hx = Math.round(g.him.x), hy = Math.round(g.him.y);
  cost[g.at(hx, hy)] = 0;
  for (;;) {
    let best = -1;
    for (let i = 0; i < n; i++) if (!seen[i] && cost[i] < Infinity && (best < 0 || cost[i] < cost[best])) best = i;
    if (best < 0) return null;
    seen[best] = 1;
    const x = best % g.cols, y = Math.floor(best / g.cols);
    if (goal(x, y)) return first[best];
    for (const w of WAYS) {
      if (!g.free(x, y, w)) continue;
      const nx = x + DX[w], ny = y + DY[w];
      let c = cost[best] + (g.open(x, y, w) ? 1 : 1.3);
      for (const b of g.beasts) if (b.state !== 'gone' && b.under < 0) { const d = Math.hypot(b.x - nx, b.y - ny); if (d < 2.6) c += fear * (2.6 - d); }
      if (g.stones.some((s) => (s.state === 'wobble' || s.state === 'fall') && s.x === nx && ny > s.y)) c += fear * 4;
      if (c < cost[g.at(nx, ny)]) { cost[g.at(nx, ny)] = c; first[g.at(nx, ny)] = first[best] ?? w; }
    }
  }
}

/** a hand on this picture: asked once a step, what his thumb says now (its own lateness in it) */
export function digHand(g: DigGame, who: Who, seed: number, kind: Kind = 'short'): (dt: number) => Way | null {
  const spec = g.spec, r = dice(seed + 1000), H = HANDS[who];
  let said: Way | null = null, want: Way | null = null, due = 0, trap: { s: number; side: Way } | null = null, t = 0, since = 0;
  const locked = spec.end === 'face' && spec.rows.some((_, y) => spec.rows[y].includes('@') && g.door && g.stones.some((s) => Math.abs(s.x - g.door!.x) + Math.abs(s.y - g.door!.y) === 1));
  /** how far from the nearest beast this step takes him */
  const run = (w: Way) => Math.min(99, ...g.beasts.filter((b) => b.state === 'walk').map((b) => Math.hypot(b.x - Math.round(g.him.x) - DX[w], b.y - Math.round(g.him.y) - DY[w])));
  const think = (): Way | null => {
    const h = g.him;
    if (h.state !== 'in') return null;
    const hx = Math.round(h.x), hy = Math.round(h.y);
    // (the lock: the stone in the only way to the door. He has the picture before him: he knows it is one)
    const lock = spec.end === 'face' && g.door ? g.stones.findIndex((s) => s.state !== 'gone' && Math.abs(s.x - g.door!.x) + Math.abs(s.y - g.door!.y) === 1) : -1;
    if (locked && !trap) {
      const awake = g.beasts.some((b) => b.state === 'walk' && b.under < 0), close = awake && Math.min(...g.beasts.filter((b) => b.state === 'walk').map((b) => Math.hypot(b.x - h.x, b.y - h.y))) < 3;
      const to = (x0: number, y0: number, fear: number) => toward(g, (x, y) => x === x0 && y === y0, fear);
      if (lock < 0) return to(g.door!.x, g.door!.y, 8);
      if (kind === 'greedy' && !close) { const w = toward(g, (x, y) => g.seeds.some((q) => !q.got && q.x === x && q.y === y), 8); if (w) return w; }
      const L = g.stones[lock];
      // (the next stone with a sleeper by it: up beside its room, and under the stone; the ones past the lock's own way are the lock's)
      if (kind === 'neat' && !close) {
        const z = g.beasts.filter((b) => b.state === 'sleep' && b.x < L.x).sort((a, b) => Math.hypot(a.x - hx, a.y - hy) - Math.hypot(b.x - hx, b.y - hy))[0], up = g.beasts.some((b) => b.x < L.x && (b.state === 'yawn' || b.state === 'walk'));
        if (up || z) {
          const s = g.stones.map((q, i) => ({ q, i })).filter(({ q, i }) => i !== lock && q.state === 'still').sort((a, b) => Math.hypot(a.q.x - hx, a.q.y - hy) - Math.hypot(b.q.x - hx, b.q.y - hy))[0];
          if (!up && z && s) return toward(g, (x, y) => !g.hollow[g.at(x, y)] && WAYS.some((w) => { const nx = x + DX[w], ny = y + DY[w]; return g.inside(nx, ny) && ny === z.y && Math.abs(nx - z.x) < 2 && !!g.hollow[g.at(nx, ny)] && !g.given[g.at(nx, ny)]; }), 8);
          if (up && s) {
            if (hx !== s.q.x || hy !== s.q.y + 1) return to(s.q.x, s.q.y + 1, 6);
            const sides = (['right', 'left'] as const).filter((w) => g.free(hx, hy, w));
            trap = { s: s.i, side: sides.find((w) => !g.open(hx, hy, w)) ?? sides[0] ?? 'down' };
            return null;
          }
        }
      }
      if (hx !== L.x || hy !== L.y + 1) return to(L.x, L.y + 1, 5);
      trap = { s: lock, side: g.free(hx, hy, 'right') ? 'right' : 'left' };
      since = t;
      return null;
    }
    // (greedy: what lies in the earth first, while nobody is near him)
    if (kind === 'greedy' && !trap && !g.beasts.some((b) => b.state === 'walk' && Math.hypot(b.x - h.x, b.y - h.y) < 3)) { const w = toward(g, (x, y) => g.seeds.some((q) => !q.got && q.x === x && q.y === y), 8); if (w) return w; }
    // (sleepers: he goes and opens their rooms, all of them before he goes to a stone; one room at a time where the way on is behind them)
    const walls = spec.end === 'face', up = g.beasts.some((b) => b.state !== 'gone' && b.state !== 'sleep'), stone = g.stones.some((s) => s.state !== 'gone');
    const z = g.beasts.filter((b) => b.state === 'sleep').sort((a, b) => Math.hypot(a.x - hx, a.y - hy) - Math.hypot(b.x - hx, b.y - hy))[0];
    if (walls && g.door && !up && !z && !trap) return toward(g, (x, y) => x === g.door!.x && y === g.door!.y, 8);
    if (z && !(walls && up) && !trap) return toward(g, (x, y) => !g.hollow[g.at(x, y)] && WAYS.some((w) => { const nx = x + DX[w], ny = y + DY[w]; return g.inside(nx, ny) && ny === z.y && Math.abs(nx - z.x) < 2 && !!g.hollow[g.at(nx, ny)] && !g.given[g.at(nx, ny)]; }), 8);
    const near = Math.min(99, ...g.beasts.filter((b) => b.state === 'walk').map((b) => Math.hypot(b.x - h.x, b.y - h.y)));
    // (how far off it is down the tunnels: one just the other side of a wall is not close)
    const far = g.reach(), coming = Math.min(99, ...g.beasts.filter((b) => b.state === 'walk').map((b) => Math.max(far[g.at(Math.round(b.x), Math.round(b.y))] - 0.5, Math.hypot(b.x - h.x, b.y - h.y))));
    // (stepped aside: he stays there and watches it come down, and only runs if one is on him)
    if (trap) {
      const s = g.stones[trap.s];
      if (s.state === 'still' && hx === s.x && hy === s.y + 1) return coming < 2.2 || (locked && coming > 90 && t - since > 1) ? trap.side : null;
      if (s.state !== 'gone' && s.state !== 'lie' && near > 1.4) return hx === s.x ? trap.side : null;
      if (s.state === 'gone' || s.state === 'lie') trap = null;
      else return WAYS.filter((w) => g.free(hx, hy, w) && hx + DX[w] !== s.x).sort((a, b) => run(b) - run(a))[0] ?? null;
    }
    // (to the nearest stone, up under it, and he holds it till one is close; out on the side they do not come from)
    let k = -1;
    g.stones.forEach((s, i) => { if (s.state === 'still' && s.y + 1 < g.rows && !g.rock[g.at(s.x, s.y + 1)] && (k < 0 || Math.hypot(s.x - hx, s.y - hy) < Math.hypot(g.stones[k].x - hx, g.stones[k].y - hy))) k = i; });
    if (k < 0 && walls) return toward(g, (x, y) => x === g.door!.x && y === g.door!.y, 12);
    if (k < 0) return near < 4 ? WAYS.filter((w) => g.free(hx, hy, w)).sort((a, b) => run(b) - run(a))[0] ?? null : null;
    const s = g.stones[k];
    if (hx !== s.x || hy !== s.y + 1) return toward(g, (x, y) => x === s.x && y === s.y + 1, 6);
    const sides = (['right', 'left'] as const).filter((w) => g.free(hx, hy, w));
    trap = { s: k, side: sides.find((w) => !g.open(hx, hy, w)) ?? sides[0] ?? 'down' };
    return null;
  };
  return (dt) => {
    const w = think();
    if (w !== want) { want = w; due = t + r() * H.late * 0.6; }
    if (t >= due) said = want;
    t += dt;
    return said;
  };
}

export function play(spec: DigSpec, who: Who, seed: number, cap = 240, kind: Kind = 'short'): DigPlay {
  const g = new DigGame(spec, seed), hand = digHand(g, who, seed, kind);
  let t = 0, away = 0, stuck = 0;
  for (; t < cap && !g.done; t += DT) {
    const said = hand(DT), x = g.him.x, y = g.him.y;
    for (const e of g.step(DT, said)) if (e === 'away') away++;
    if (said && g.him.state === 'in' && g.him.x === x && g.him.y === y) stuck += DT;
  }
  return { done: g.done, seconds: t, rubs: g.rubs, sent: g.sent, pairs: g.pairs, away, seeds: g.seeds.filter((q) => q.got).length, stuck };
}

function main() {
  const i = process.argv.indexOf('--n'), n = i > 0 ? Number(process.argv[i + 1]) : 60;
  const mean = (v: number[]) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN);
  const mid = (v: number[]) => { const o = [...v].sort((a, b) => a - b); return `${o[o.length >> 2]?.toFixed(0)} to ${o[(o.length * 3) >> 2]?.toFixed(0)}`; };
  for (const [name, spec, kind] of [['dig 1', DIG_FIRST], ['dig 1, four rows', DIG_SHORT], ['dig 2', DIG_SECOND], ['dig 3 short ', DIG_DEEP, 'short'], ['dig 3 neat  ', DIG_DEEP, 'neat'], ['dig 3 greedy', DIG_DEEP, 'greedy']] as Array<[string, DigSpec, Kind?]>) for (const who of ['sure', 'ordinary', 'child'] as const) {
    const q = Array.from({ length: n }, (_, k) => play(spec, who, k + 1, 240, kind)), ok = q.filter((p) => p.done);
    console.log(`${name} ${who.padEnd(8)} done ${ok.length} of ${n}, ${mean(ok.map((p) => p.seconds)).toFixed(0)} s (middle half ${mid(ok.map((p) => p.seconds))}, longest ${Math.max(0, ...ok.map((p) => p.seconds)).toFixed(0)}); rubbed out ${mean(q.map((p) => p.rubs)).toFixed(1)} a play, never ${q.filter((p) => !p.rubs).length}; beasts sent off by a stone ${mean(q.map((p) => p.sent)).toFixed(1)}, two or more under a stone in ${q.filter((p) => p.sent >= 2).length}, at once in ${q.filter((p) => p.pairs).length}; seeds ${mean(q.map((p) => p.seeds)).toFixed(1)}; stayed away ${mean(q.map((p) => p.away)).toFixed(1)}; pushed at something shut ${mean(q.map((p) => p.stuck)).toFixed(1)} s`);
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
