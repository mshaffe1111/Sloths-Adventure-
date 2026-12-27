/**
 * A HAND THAT READS THE ROWS (DIRECT-61, for ENG-W7DIG's crossHand.ts): the second carving with a LANDING (the bank at y 4 only its left squares, open water after it), played by crossHand's three people.
 * The landing here is a stand-in, a slab row that never moves (`isle`), so a chip puts him back a bank too low; ENG-W7DIG's own `landing` replaces it.
 *   npx tsx reference/qa-reports/DIRECT-61/7-3/tools/landingHand.mts
 * What it knows, row by row: 1 (turtles) along to the chair, down again when they are about to go under; 2 (carries right) rides or walks right till he is under the chair, then up; 3 (carries left) up at once
 * unless he is well right of the chair; the landing: up; below it: under the landing first.
 */
import { CROSS_WATER, CrossGame, easier, type CrossSpec } from '../../../../../src/game/pictures/cross.ts';
import { dice, type Way } from '../../../../../src/game/pictures/picture.ts';
import { NEAREST, CROSS_HANDS } from '../../../../../tools/difficulty/crossHand.ts';
const isle = (ring: string, e: number, lanes = CROSS_WATER.lanes): CrossSpec => ({ ...CROSS_WATER, eleventh: { x: e, y: 4 }, lanes: [...lanes.slice(0, 3), { y: 4, ring, way: 1, beat: 1e9, who: 'slab' }, ...lanes.slice(3)] });
const D = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] } as const;
export function play(spec: CrossSpec, who: 'sure' | 'ordinary' | 'child', seed: number, order: readonly number[], cap = 400) {
  const g = new CrossGame(spec, seed), r = dice(seed + 500), H = CROSS_HANDS[who], L4 = g.lane(4); let t = 0, ready = 0, blind = r() < H.sloppy, outs = 0; const at = [0, 0, 0, 0, 0], secs = [0, 0, 0, 0, 0], DT = 1 / 30;
  const bank = (y: number) => !g.lane(y) || y === 4, land = L4 ? [...Array(9).keys()].filter((x) => g.foot(L4, x) && !(spec.eleventh?.x === x)) : null;
  const dark = (x: number, y: number) => { const l = g.lane(y); if (!l) return false; if (!l.water) return g.foot(l, x) || g.shadow(l, x); return !g.holds(l, x) || (y !== 4 && l.t >= g.beat(l) - spec.shadow && !g.foot(l, x, 1)); };
  for (; t < cap && !g.done; t += DT) {
    const h = g.him, chair = order[g.squares.length]; let say: Way | null = null;
    if (h.state === 'in' && h.hop >= 1 && t >= ready) {
      const l = g.lane(h.y), want: Way[] = [], side: Way = chair > h.x ? 'right' : 'left';
      if (g.still) want.push('right');
      else if (h.y === 1) { if (h.x === chair) want.push('up'); else { want.push(side); if (g.stood > 0.9 || h.x < 1) want.push('down'); } }
      else if (h.y === 2) { // carries him right: ride on till he is under it, or past it by the turtles' own way back
        if (h.x >= chair) want.push('up', 'left'); else { want.push('right'); if (h.x >= 7) want.push('up', 'left', 'down'); } }
      else if (h.y === 3) { // carries him left
        if (h.x > chair + 1) want.push('left'); else want.push('up'); if (h.x <= 1) want.push('up', 'right', 'down'); }
      else if (h.y === 4) { want.push('up'); if (h.x !== chair && land) want.push(side); else if (h.x !== chair) want.unshift(side); }
      else { const aim = land ? Math.max(land[0], Math.min(land[land.length - 1], chair)) : chair; if (bank(h.y) && h.y === 6 && h.x !== aim && (land ? !land.includes(h.x) : false)) want.push(aim > h.x ? 'right' : 'left'); else want.push('up'); if (h.x !== aim) want.push(aim > h.x ? 'right' : 'left'); if (l && dark(h.x, h.y)) want.push('down'); }
      const go = want.find((w) => { const x = h.x + D[w][0], y = h.y + D[w][1]; return x >= 0 && x <= 8 && g.free(x, y) && !(spec.eleventh?.x === x && spec.eleventh.y === y) && (blind || !dark(x, y)); });
      if (go) { say = go; blind = r() < H.sloppy; ready = t + 0.15 + H.react * (0.6 + r() * 0.8); }
    }
    const n = g.squares.length; secs[n] += DT;
    for (const e of g.step(DT, say)) { if (e === 'chip') at[n]++; if (e === 'put-out') outs++; }
  }
  return { done: g.done, seconds: t, chips: g.hurt, outs, at, secs };
}
const show = (n: string, a: CrossSpec, orders: [string, readonly number[]][] = [['near', NEAREST]]) => { for (const [on, o] of orders) for (const [m, spec] of [['normal', a], ['easy', easier(a)]] as const) for (const who of ['sure', 'ordinary', 'child'] as const) {
  const q = Array.from({ length: 60 }, (_, s) => play(spec, who, s + 1, o)), t = q.map((p) => p.seconds).sort((x, y) => x - y), av = (f: (p: (typeof q)[0]) => number) => q.reduce((z, p) => z + f(p), 0) / q.length;
  console.log(n.padEnd(12), on.padEnd(6), m.padEnd(6), who.padEnd(9), `s ${t[0].toFixed(0)} / ${t[6].toFixed(0)} / ${t[30].toFixed(0)} / ${t[59].toFixed(0)}`.padEnd(24), `chips ${av((p) => p.chips).toFixed(2)} [${[0, 1, 2, 3, 4].map((i) => av((p) => p.at[i]).toFixed(1)).join(' ')}] out ${av((p) => p.outs).toFixed(2)}  each ${[0, 1, 2, 3, 4].map((i) => av((p) => p.secs[i]).toFixed(0)).join(' ')}  undone ${q.filter((p) => !p.done).length}`);
} };
if (!process.env.LIB) { show('now', CROSS_WATER); show('landing 0-3', isle('ssss........', 0)); }
export { isle, show };
