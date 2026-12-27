/**
 * THE CROSSING PLAYED BY A HUMAN HAND (ENG-W7DIG), SCOUT-W7's own (w7-carvings/cross_check.py) on the real cross.ts: it knows no timings. It looks at the
 * square in front, flicks if no foot and no shadow is on it, and needs `react` s after every landing before it can go again; `sloppy` of
 * its hops go without looking. It never means to sit in the eleventh chair. `order`: which chair next, nearest first or left to right.
 *   npx tsx tools/difficulty/crossHand.ts [--n 200]
 */
import { pathToFileURL } from 'node:url';
import { CROSS_FIRST, CROSS_WATER, CrossGame, easier, type CrossSpec } from '../../src/game/pictures/cross.ts';
import { dice, type Way } from '../../src/game/pictures/picture.ts';
import type { Who } from './hand.ts';

export const CROSS_HANDS: Record<Who, { react: number; sloppy: number }> = { sure: { react: 0.18, sloppy: 0 }, ordinary: { react: 0.3, sloppy: 0.03 }, child: { react: 0.45, sloppy: 0.06 } };
export const NEAREST = [4, 2, 6, 0, 8], ACROSS = [0, 2, 4, 6, 8];
export interface CrossPlay { done: boolean; seconds: number; chips: number; /** put out by a third chip */ outs: number; wet: number; polite: number; /** chips at each chair, first to last */ at: number[]; order: number[] }
const DT = 1 / 30;

/** a hand on this picture: asked once a step, the way he flicks now, or nothing */
export function crossHand(g: CrossGame, who: Who, seed: number, order: readonly number[] = NEAREST): (dt: number) => Way | null {
  const spec = g.spec, r = dice(seed + 500), H = CROSS_HANDS[who];
  let t = 0, ready = 0, blind = r() < H.sloppy;
  // (does it look good to be there: what is there now, and what a shadow or a ripple says is coming)
  const dark = (x: number, y: number) => {
    const l = g.lane(y);
    if (!l) return g.pool(x, y);
    if (!l.water) return g.foot(l, x) || g.shadow(l, x);
    return !g.holds(l, x) || (l.t >= g.beat(l) - spec.shadow && !g.foot(l, x, 1));
  };
  type Go = [Way, number, number];
  return (dt) => {
    if (g.done) return null;
    const h = g.him, chair = order[g.squares.length], l = g.lane(h.y);
    let say: Way | null = null;
    if (h.state === 'in' && h.hop >= 1 && t >= ready) {
      const to = (w: Way): Go => [w, h.x + (w === 'left' ? -1 : w === 'right' ? 1 : 0), h.y + (w === 'up' ? -1 : w === 'down' ? 1 : 0)], toward: Way = chair > h.x ? 'right' : 'left', away: Way = chair > h.x ? 'left' : 'right';
      const want: Go[] = [];
      // (come down in the eleventh chair by chance: nothing will move till he is out of it)
      if (g.still) want.push(to('right'));
      else if (l?.water && h.y === 1) {
        // (on the turtles: along the pair to the chair, else he rides; back when it is about to go down, or at the edge)
        if (h.x === chair) want.push(to('up'));
        else { want.push(to(toward)); if (g.stood > 0.9 || h.x < 1 || h.x > 7) want.push(to('down'), to(away)); }
      } else if (l?.water) {
        const against: Way = l.way > 0 ? 'left' : 'right', edge = h.x + l.way * 2 < 0 || h.x + l.way * 2 > 8;
        want.push(to('up'));
        if (edge || (h.x - chair) * l.way > 0) want.push(to(against));
        if (edge) want.push(to('down'));
      } else {
        // (up the column beside the eleventh chair, not into it)
        const aim = spec.eleventh?.x === chair ? chair + 1 : chair, over = g.lane(h.y - 1)?.water, bank = !l, side = h.x === aim ? null : to(aim > h.x ? 'right' : 'left');
        if (h.y - 1 > 0 || h.x === chair) want.push(to('up'));
        if (over) { if (Math.abs(chair - h.x) > 1) want.unshift(to(toward)); }
        else if (side) { if (h.y === 2) want.splice(0, 9, side); else if (bank && r() < 0.6 && !spec.banks) want.unshift(side); else want.push(side); }
        if (!bank && dark(h.x, h.y)) want.push(to('down'));
      }
      // (a landing in place of the last bank: he must read which way the rows carry him. DIRECT-61's hand for 7-3's second carving: row 3 carries left, row 2 right)
      const q = g.landings.find((z) => z.y === 4), lo = g.landings.find((z) => z.y === 6), land = q ? Array.from({ length: q.x1 - q.x0 + 1 }, (_, k) => q.x0 + k).filter((x) => x !== spec.eleventh?.x) : null;
      if (land && !g.still) {
        want.length = 0;
        const side: Way = chair > h.x ? 'right' : 'left', aim = Math.max(land[0], Math.min(land.at(-1)!, chair)), say2 = (...w: Way[]) => want.push(...w.map(to));
        if (h.y === 1) { if (h.x === chair) say2('up'); else { say2(side); if (g.stood > 0.9 || h.x < 1) say2('down'); } }
        else if (h.y === 2) { if (h.x >= chair) say2('up', 'left'); else { say2('right'); if (h.x >= 7) say2('up', 'left', 'down'); } }
        else if (h.y === 3) { say2(h.x > chair + 1 ? 'left' : 'up'); if (h.x <= 1) say2('up', 'right', 'down'); }
        else if (h.y === 4) { say2('up'); if (h.x !== chair) say2(side); }
        else if (lo && h.y > 4) {
          // (two landings: on to the lower one, along it to the end nearest the upper one, then beside the feet to that)
          const near = Math.max(lo.x0, Math.min(lo.x1, aim)), on = h.x >= lo.x0 && h.x <= lo.x1, dir = (x: number): Way => (x > h.x ? 'right' : 'left');
          if (h.y === 8 && !on) say2(dir(near));
          else if (h.y >= 7) { if (on) say2('up'); if (h.x !== near) say2(dir(near)); if (h.y === 7) say2('down', 'left', 'right'); }
          else if (h.y === 6) { if (h.x !== near) say2(dir(near)); say2('up'); }
          else { if (land.includes(h.x)) say2('up'); if (h.x !== aim) say2(dir(aim)); if (dark(h.x, h.y)) { if (on) say2('down'); say2('left', 'right'); } }
        }
        else { if (h.y === 6 && !land.includes(h.x)) say2(aim > h.x ? 'right' : 'left'); else say2('up'); if (h.x !== aim) say2(aim > h.x ? 'right' : 'left'); if (l && dark(h.x, h.y)) say2('down'); }
      }
      const go = want.find(([, x, y]) => (y === 0 || (x >= 0 && x <= 8)) && g.free(x, y) && !(spec.eleventh?.x === x && spec.eleventh.y === y) && (blind || !dark(x, y)));
      if (go) { say = go[0]; blind = r() < H.sloppy; ready = t + 0.15 + H.react * (0.6 + r() * 0.8); }
    }
    t += dt;
    return say;
  };
}

export function cross(spec: CrossSpec, who: Who, seed: number, order: readonly number[] = NEAREST, cap = 240): CrossPlay {
  const g = new CrossGame(spec, seed), hand = crossHand(g, who, seed, order), at = spec.chairs.map(() => 0);
  let t = 0, outs = 0, wet = 0, polite = 0;
  for (; t < cap && !g.done; t += DT) {
    for (const e of g.step(DT, hand(DT))) { if (e === 'chip') at[g.squares.length]++; if (e === 'put-out') outs++; if (e === 'splash') wet++; if (e === 'polite') polite++; }
  }
  return { done: g.done, seconds: t, chips: g.hurt, outs, wet, polite, at, order: g.squares.map((q) => q.x) };
}

function main() {
  const i = process.argv.indexOf('--n'), n = i > 0 ? Number(process.argv[i + 1]) : 200, mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
  for (const [name, spec, order] of [['Normal', CROSS_FIRST, NEAREST], ['Easy  ', easier(CROSS_FIRST), NEAREST], ['Normal, left to right', CROSS_FIRST, ACROSS], ['Water ', CROSS_WATER, NEAREST], ['Water, Easy', easier(CROSS_WATER), NEAREST]] as const) for (const who of ['sure', 'ordinary', 'child'] as const) {
    const q = Array.from({ length: n }, (_, k) => cross(spec, who, k + 1, order)), t = q.map((p) => p.seconds).sort((a, b) => a - b);
    console.log(`${name} ${who.padEnd(8)} done ${q.filter((p) => p.done).length} of ${n}, half under ${t[n >> 1].toFixed(0)} s (longest ${t[n - 1].toFixed(0)}); chips ${mean(q.map((p) => p.chips)).toFixed(1)} a play (at each chair ${q[0].at.map((_, c) => mean(q.map((p) => p.at[c])).toFixed(1)).join(', ')}), none ${q.filter((p) => !p.chips).length}; in the water ${mean(q.map((p) => p.wet)).toFixed(1)}; they stopped for him ${mean(q.map((p) => p.polite)).toFixed(1)}; put out ${mean(q.map((p) => p.outs)).toFixed(2)}`);
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
