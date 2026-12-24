/**
 * 7-2's TWO WALLS CLIMBED BY THEIR STONES, MISSES COUNTED STOREY BY STOREY (DIRECT-52; the lead, 12-23: "the ordinary hand's misses per storey over 20 runs, first wall against second"), on the
 * real engine with its real camera, by the shared hands (hand.ts HANDS: how late, how often without looking).
 *   npx tsx tools/difficulty/climb72.ts [--n 20] [--easy] [--who ordinary] [--wide] [--think 3.5|2-5] [--cap 400]
 * `--think`: so many seconds more before EVERY hop, or anything between two, counted from when the next stone is there to hop to (ENG-BOTS2's slow one, 12-24).
 * What makes it miss is what makes a thumb miss: it looks and is late; it slides, and the flick comes a little after; it lets go when it thinks he will come down right, a little late too, and then
 * he glides on. It never steers back in the air. IT KNOWS WHICH STONE IS NEXT: it says nothing about looking for it, so of a storey that is hard by looking it sees only the hops.
 * AT A FORK it does not know: with `--wrong 0.5` it takes the cross stone that often (`--sly 1`: a sly one so often), until the right one has stirred for it (STONE.tries), and then climbs on from wherever that left it.
 */
import '../../src/game/headlessDom.ts';
import { DT, type Pad } from '../../src/game/realPlay.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { FIRST_WALL, layout72, places72, SECOND_WALL, WALL_TOY_72, type Storey, type WallAt } from '../../src/game/direct/level72.ts';
import { STONE } from '../../src/game/climbStones.ts';
import type { ClimbStonesPiece } from '../../src/game/pieces/climbStonesPiece.ts';
import { HABITS, HANDS, type Who } from './hand.ts';

type Setting = 'normal' | 'easy';
export interface Climb { done: boolean; seconds: number; /** by storey: hops tried, hops missed, stones that went from under him, hearts it cost (counted at the piece that takes them: on this stand nobody is hurt) */ hops: number[]; missed: number[]; dropped: number[]; hearts: number[]; /** the wrong stone taken */ lured: number[]; where: string[] }
/** one wall, from its floor to its top */
export function climb(setting: Setting, who: Who, seed: number, row: 0 | 1, wide = false, cap = 400, wrong = 0, think: number | readonly [number, number] = 0): Climb {
  const sim = chairToy(WALL_TOY_72, (s) => layout72(s), setting), e = sim.e as unknown as Record<string, unknown> & { pieces: Array<{ kind: string }> };
  delete e.updateCamera; e.viewCssW = wide ? 844 : 390; e.viewCssH = wide ? 390 : 844;
  const piece = e.pieces.find((q) => q.kind === 'climbStones') as unknown as ClimbStonesPiece, P = places72(setting), W: WallAt = row ? P.B : P.A, S: readonly Storey[] = row ? SECOND_WALL : FIRST_WALL, H = HANDS[who], p = sim.p, price = e.pieces.find((q) => q.kind === 'missFall') as unknown as { log: unknown[] };
  let r = seed * 7919 + 13;
  const rnd = () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296, zero = () => S.map(() => 0), o: Climb = { done: false, seconds: 0, hops: zero(), missed: zero(), dropped: zero(), hearts: zero(), lured: zero(), where: [] };
  p.x = W.x0 + 120; p.y = W.ys[0]; p.vx = p.vy = 0;
  for (let i = 0; i < 10; i++) sim.frame({});
  const t0 = sim.t, out = () => sim.t - t0 > cap, frame = (pad: Pad) => sim.frame(pad), wait = (s: number) => { for (let q = 0; q < s / DT && p.grounded; q++) frame({}); }, land = () => { while (!p.grounded && !out()) frame({}); };
  const every = piece.rows[row].stones.flatMap((s, i) => s.places.map((q, at) => ({ x: q.x, y: q.y, i, at, s }))), cross = every.filter((q) => q.s.home), tried = new Map<number, number>(), all = every.filter((q) => !q.s.home).sort((a, b) => b.y - a.y), top = W.ys[S.length];
  while (p.y > top + 3 && !out()) {
    land();
    if (p.y <= top + 3) break;
    const k = S.findIndex((_, i) => p.y > W.ys[i + 1] + 3), s = S[k], over = W.ys[k + 1], nose = s.nose && { x: W.x0 + s.nose.x, y: W.ys[k] - s.nose.over }, onNose = nose && Math.abs(p.y - nose.y) < 4 && Math.abs(p.x - nose.x) < 80, floor = Math.abs(p.y - W.ys[k]) < 4;
    const crossed = cross.find((q) => Math.abs(p.y - q.y) < 4 && Math.abs(p.x - q.x) < 60);
    // (on the cross one: he sees that nothing leads on, and steps off it towards the water, down to where he came from)
    if (crossed) { const hurt = price.log.length; wait(HABITS.see + rnd() * H.late); const d: Pad = crossed.x - W.x0 < 210 ? { right: true } : { left: true }; for (let q = 0; q < 90 && p.grounded && Math.abs(p.y - crossed.y) < 4; q++) frame(d); land(); if (price.log.length > hurt) o.hearts[k]++; continue; }
    let next = all.find((q) => q.y < p.y - 8 && q.y > over);
    const lure = next && cross.find((q) => q.s.rival!.stone === next!.i && q.s.rival!.place === next!.at);
    if (lure && p.y - lure.y <= 95 && (tried.get(lure.i) ?? 0) < STONE.tries[setting === 'easy' ? 0 : 1] && rnd() < (lure.s.sly && wrong ? Number(arg('sly', String(wrong))) : wrong)) { tried.set(lure.i, (tried.get(lure.i) ?? 0) + 1); o.lured[k]++; next = lure; }
    const stone = next && p.y - next.y <= 95 ? next : null, paid = price.log.length;
    if (onNose) {
      const caught = all.find((q) => q.y < nose.y - 200 && q.y > over), to = caught?.x ?? nose.x + (nose.x - W.x0 < 250 ? 110 : -110), y = caught?.y ?? over;
      // (the stone that has to catch him is not up there and not on its way: down again, and ask it. He has seen it lie where it lay)
      if (caught) { const run = piece.runs[row][caught.i]; if (run.at !== caught.at && run.to !== caught.at) { wait(HABITS.see + rnd() * H.late); for (let q = 0; q < 60 && p.grounded && Math.abs(p.y - nose.y) < 4; q++) frame({ left: true }); land(); continue; } }
      while (p.grounded && !out()) frame({});
      const late = rnd() * H.late, up = sim.t, d = to > p.x ? 1 : -1; let held = true;
      while (!p.grounded && !out()) { if ((to - p.x) * d < 8) held = false; frame(held && sim.t - up > late ? (d > 0 ? { right: true } : { left: true }) : {}); }
      o.hops[k]++; if (p.y > y + 4) { o.missed[k]++; o.where.push(`${k + 1}:sneeze`); }
      continue;
    }
    const x = stone ? stone.x : p.y - over <= 95 ? p.x : nose!.x, y = stone ? stone.y : p.y - over <= 95 ? over : nose!.y;
    // from a floor he goes to where the hop is easy, about 100 px to one side, not to the pixel
    if (floor && y !== over) { const sides = [x - 105, x + 105].filter((q) => q > W.x0 + 30 && q < W.x1 - 30).sort((a, b) => Math.abs(a - p.x) - Math.abs(b - p.x)), at = (sides[0] ?? x) + (rnd() - 0.5) * 40; for (let q = 0; q < 90 && Math.abs(p.x - at) > 9; q++) frame(p.x < at ? { right: true } : { left: true }); for (let q = 0; q < 6; q++) frame({}); }
    const blind = rnd() * H.early < 1, ready = () => { if (!stone) return true; const run = piece.runs[row][stone.i]; return run.phase === 'rest' && run.at === stone.at; };
    if (!blind) while (p.grounded && !ready() && !out()) frame({});
    wait((blind ? HABITS.stood : HABITS.see) + rnd() * H.late + (typeof think === 'number' ? think : think[0] + rnd() * (think[1] - think[0])));
    if (!p.grounded) { land(); o.dropped[k]++; o.where.push(`${k + 1}:dropped`); if (price.log.length > paid) o.hearts[k]++; continue; }
    // the slide, the flick a little after it, held till he thinks he will come down on it, and a little longer
    const d = Math.abs(x - p.x) > 14 ? Math.sign(x - p.x) : 0, side: Pad = d > 0 ? { right: true } : d < 0 ? { left: true } : {}, slide = d ? 0.03 + rnd() * HABITS.flick * H.late * 0.4 : 0, slow = rnd() * H.late * 0.3;
    for (let q = 0; q < slide / DT && p.grounded; q++) frame(side);
// (slid off its edge, the flick still counts for a moment: the engine's own mercy)
    frame({ ...side, press: true, jump: true });
    let off = -1; const j0 = sim.t;
    while (!p.grounded && !out()) { if (off < 0 && (!d || (x - p.x - p.vx * 0.06) * d < 6)) off = sim.t + slow; frame({ ...(off < 0 || sim.t < off ? side : {}), jump: sim.t - j0 < HABITS.hold }); }
    o.hops[k]++;
    if (p.y > y + 4) { o.missed[k]++; o.where.push(`${k + 1}:${stone ? `${Math.round(W.ys[k] - stone.y)}` : p.y - over <= 95 ? 'floor' : 'nose'}`); }
    if (price.log.length > paid) o.hearts[k]++;
  }
  o.done = p.y <= top + 3; o.seconds = sim.t - t0;
  return o;
}

const thinks = (q: string): number | [number, number] => { const [a, b] = q.split('-').map(Number); return b === undefined ? a : [a, b]; };
const argv = process.argv.slice(2), arg = (k: string, d: string) => (argv.includes(`--${k}`) ? argv[argv.indexOf(`--${k}`) + 1] : d);
if (process.argv[1]?.endsWith('climb72.ts')) {
  const n = Number(arg('n', '20')), set: Setting = argv.includes('--easy') ? 'easy' : 'normal', whos = (argv.includes('--who') ? [arg('who', 'ordinary')] : ['sure', 'ordinary', 'child']) as Who[];
  for (const who of whos) for (const row of [0, 1] as const) {
    const all = Array.from({ length: n }, (_, i) => climb(set, who, i + 1, row, argv.includes('--wide'), Number(arg('cap', '400')), Number(arg('wrong', '0')), thinks(arg('think', '0')))), S = row ? SECOND_WALL : FIRST_WALL, mean = (f: (c: Climb) => number) => (all.reduce((a, c) => a + f(c), 0) / n), sum = (l: number[]) => l.reduce((a, b) => a + b, 0), each = (f: (c: Climb) => number[]) => S.map((_, k) => mean((c) => f(c)[k]).toFixed(1).padStart(4)).join(' ');
    console.log(`${who}, ${set}, ${row ? 'SECOND' : 'FIRST'} wall: up ${all.filter((c) => c.done).length}/${n}, ${mean((c) => c.seconds).toFixed(0)} s, missed ${mean((c) => sum(c.missed)).toFixed(1)}, dropped ${mean((c) => sum(c.dropped)).toFixed(1)}, hearts ${mean((c) => sum(c.hearts)).toFixed(1)}; of 100 hops ${(100 * mean((c) => sum(c.missed)) / mean((c) => sum(c.hops))).toFixed(1)} missed`);
    console.log(`   storey   ${S.map((_, k) => String(k + 1 + (row ? FIRST_WALL.length : 0)).padStart(4)).join(' ')}\n   missed   ${each((c) => c.missed)}\n   dropped  ${each((c) => c.dropped)}\n   hearts   ${each((c) => c.hearts)}\n   lured    ${each((c) => c.lured)}`);
    const w: Record<string, number> = {}; for (const c of all) for (const q of c.where) w[q] = (w[q] ?? 0) + 1;
    console.log(`   where    ${Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([q, m]) => `${q} ${m}`).join(', ')}`);
  }
}
