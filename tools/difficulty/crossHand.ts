/**
 * THE CROSSING PLAYED BY A HUMAN HAND (ENG-W7DIG), SCOUT-W7's own (w7-carvings/cross_check.py) on the real cross.ts: it knows no timings. It looks at the
 * square in front, flicks if no foot and no shadow is on it, and needs `react` s after every landing before it can go again; `sloppy` of
 * its hops go without looking. `order`: which chair next, nearest first or left to right.
 *   npx tsx tools/difficulty/crossHand.ts [--n 200]
 */
import { pathToFileURL } from 'node:url';
import { CROSS_FIRST, CrossGame, easier, type CrossSpec } from '../../src/game/pictures/cross.ts';
import { dice, type Way } from '../../src/game/pictures/picture.ts';
import type { Who } from './hand.ts';

export const CROSS_HANDS: Record<Who, { react: number; sloppy: number }> = { sure: { react: 0.18, sloppy: 0 }, ordinary: { react: 0.3, sloppy: 0.03 }, child: { react: 0.45, sloppy: 0.06 } };
export const NEAREST = [4, 2, 6, 0, 8], ACROSS = [0, 2, 4, 6, 8];
export interface CrossPlay { done: boolean; seconds: number; chips: number; /** put out by a third chip */ outs: number; /** chips at each chair, first to last */ at: number[]; order: number[] }
const DT = 1 / 30;

export function cross(spec: CrossSpec, who: Who, seed: number, order: readonly number[] = NEAREST, cap = 240): CrossPlay {
  const g = new CrossGame(spec, seed), r = dice(seed + 500), H = CROSS_HANDS[who], at = spec.chairs.map(() => 0);
  let t = 0, outs = 0, ready = 0, blind = r() < H.sloppy;
  const dark = (x: number, y: number) => { const l = g.lane(y); return !!l && (g.foot(l, x) || g.shadow(l, x)); };
  for (; t < cap && !g.done; t += DT) {
    const h = g.him, chair = order[g.squares.length];
    let say: Way | null = null;
    if (h.state === 'in' && h.hop >= 1 && t >= ready) {
      const want: Array<[Way, number, number]> = [], up: [Way, number, number] = ['up', h.x, h.y - 1], bank = !g.lane(h.y);
      const side: [Way, number, number] | null = h.x === chair ? null : [chair > h.x ? 'right' : 'left', h.x + (chair > h.x ? 1 : -1), h.y];
      if (h.y - 1 > 0 || h.x === chair) want.push(up);
      if (side) { if (h.y === 2) want.splice(0, 9, side); else if (bank && r() < 0.6) want.unshift(side); else want.push(side); }
      if (!bank && dark(h.x, h.y)) want.push(['down', h.x, h.y + 1]);
      const go = want.find(([, x, y]) => g.free(x, y) && (blind || !dark(x, y)));
      if (go) { say = go[0]; blind = r() < H.sloppy; ready = t + 0.15 + H.react * (0.6 + r() * 0.8); }
    }
    for (const e of g.step(DT, say)) { if (e === 'chip') at[g.squares.length]++; if (e === 'put-out') outs++; }
  }
  return { done: g.done, seconds: t, chips: g.hurt, outs, at, order: g.squares.map((q) => q.x) };
}

function main() {
  const i = process.argv.indexOf('--n'), n = i > 0 ? Number(process.argv[i + 1]) : 200, mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
  for (const [name, spec, order] of [['Normal', CROSS_FIRST, NEAREST], ['Easy  ', easier(CROSS_FIRST), NEAREST], ['Normal, left to right', CROSS_FIRST, ACROSS]] as const) for (const who of ['sure', 'ordinary', 'child'] as const) {
    const q = Array.from({ length: n }, (_, k) => cross(spec, who, k + 1, order)), t = q.map((p) => p.seconds).sort((a, b) => a - b);
    console.log(`${name} ${who.padEnd(8)} done ${q.filter((p) => p.done).length} of ${n}, half under ${t[n >> 1].toFixed(0)} s (longest ${t[n - 1].toFixed(0)}); chips ${mean(q.map((p) => p.chips)).toFixed(1)} a play (at each chair ${q[0].at.map((_, c) => mean(q.map((p) => p.at[c])).toFixed(1)).join(', ')}), none ${q.filter((p) => !p.chips).length}; put out ${mean(q.map((p) => p.outs)).toFixed(2)}`);
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
