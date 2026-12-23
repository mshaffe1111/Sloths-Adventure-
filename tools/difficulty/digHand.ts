/**
 * THE DUG CARVING PLAYED BY A HUMAN HAND (ENG-W7DIG): the shared hand's lateness (hand.ts HANDS) on dig.ts, two ways of playing:
 *   seeds   he digs to the nearest seed, keeping off a beast near him
 *   stones  he wakes any sleepers, goes under a stone, waits for a beast to follow, climbs up to the stone and steps aside
 *   npx tsx tools/difficulty/digHand.ts [--n 60]
 * It says whether each ending can be done, how long it takes and how often he is rubbed out. It cannot say which is more fun.
 */
import { pathToFileURL } from 'node:url';
import { DIG_BIG, DIG_SMALL, DigGame, type DigSpec } from '../../src/game/pictures/dig.ts';
import { DX, DY, WAYS, dice, type Way } from '../../src/game/pictures/picture.ts';
import { HANDS, type Who } from './hand.ts';

export type Plan = 'seeds' | 'stones';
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

export function play(spec: DigSpec, plan: Plan, who: Who, seed: number, cap = 240): DigPlay {
  const g = new DigGame(spec, seed), r = dice(seed + 1000), H = HANDS[who];
  let said: Way | null = null, want: Way | null = null, due = 0, stuck = 0, trap: { s: number; go: boolean; side: Way } | null = null, away = 0;
  const think = (): Way | null => {
    const h = g.him;
    if (h.state !== 'in') return null;
    const hx = Math.round(h.x), hy = Math.round(h.y);
    if (plan === 'seeds') return toward(g, (x, y) => g.seeds.some((q) => !q.got && q.x === x && q.y === y), 8);
    // (sleepers: he goes and opens their rooms first, the left one first, and only then to the stone)
    const z = g.beasts.find((b) => b.state === 'sleep');
    if (z) return toward(g, (x, y) => x === z.x && y === z.y, 8);
    if (trap && (g.stones[trap.s].state !== 'still')) trap = null;
    if (!trap) {
      let k = -1;
      g.stones.forEach((s, i) => { if (s.state === 'still' && s.y + 3 < g.rows && (k < 0 || Math.hypot(s.x - hx, s.y - hy) < Math.hypot(g.stones[k].x - hx, g.stones[k].y - hy))) k = i; });
      if (k < 0) return toward(g, (x, y) => g.beasts.every((b) => b.state === 'gone' || Math.hypot(b.x - x, b.y - y) > 4), 8);
      const s = g.stones[k];
      trap = { s: k, go: false, side: g.free(s.x, s.y + 1, 'right') ? 'right' : 'left' };
    }
    const s = g.stones[trap.s], base = Math.min(s.y + 4, g.rows - 1);
    if (!trap.go) {
      if (hx === s.x && hy === base) {
        // (he waits at the foot of it for one to come near, and then up)
        if (g.beasts.some((b) => b.state === 'walk' && b.under < 0 && Math.hypot(b.x - h.x, b.y - h.y) < 3)) trap.go = true; else return null;
      } else return toward(g, (x, y) => x === s.x && y === base, 6);
    }
    if (hx === s.x && hy > s.y + 1) return 'up';
    if (hx === s.x) return trap.side;
    return g.free(hx, hy, trap.side) ? trap.side : WAYS.find((w) => (w === 'left' || w === 'right' ? w === trap!.side : true) && g.free(hx, hy, w)) ?? null;
  };
  let t = 0;
  for (; t < cap && !g.done; t += DT) {
    const w = think();
    if (w !== want) { want = w; due = t + r() * H.late * 0.6; }
    if (t >= due) said = want;
    const x = g.him.x, y = g.him.y;
    for (const e of g.step(DT, said)) if (e === 'away') away++;
    if (said && g.him.state === 'in' && g.him.x === x && g.him.y === y) stuck += DT;
  }
  return { done: g.done, seconds: t, rubs: g.rubs, sent: g.sent, pairs: g.pairs, away, seeds: g.seeds.filter((q) => q.got).length, stuck };
}

function main() {
  const i = process.argv.indexOf('--n'), n = i > 0 ? Number(process.argv[i + 1]) : 60;
  const mean = (v: number[]) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN);
  for (const [name, spec, plan] of [['small', DIG_SMALL, 'stones'], ['big, beasts', DIG_BIG, 'stones'], ['big, seeds ', { ...DIG_BIG, end: 'seeds' }, 'seeds']] as Array<[string, DigSpec, Plan]>) for (const who of ['sure', 'ordinary', 'child'] as const) {
    const q = Array.from({ length: n }, (_, k) => play(spec, plan, who, k + 1)), ok = q.filter((p) => p.done);
    console.log(`${name} ${who.padEnd(8)} done ${ok.length} of ${n}, ${mean(ok.map((p) => p.seconds)).toFixed(0)} s (longest ${Math.max(0, ...ok.map((p) => p.seconds)).toFixed(0)}); rubbed out ${mean(q.map((p) => p.rubs)).toFixed(1)} a play, never ${q.filter((p) => !p.rubs).length}; beasts sent off by a stone ${mean(q.map((p) => p.sent)).toFixed(1)}, two at once in ${q.filter((p) => p.pairs).length}; stayed away ${mean(q.map((p) => p.away)).toFixed(1)}; pushed at something shut ${mean(q.map((p) => p.stuck)).toFixed(1)} s`);
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
