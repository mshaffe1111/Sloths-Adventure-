/**
 * 8-5's MOTHS PLAYED BY A HUMAN HAND (ENG-W5F), on the real engine, in the gray toy (direct/mothHarness.ts). `wait`: he kicks as a bud is under her and flies to where it throws her, his thumb `late` s behind
 * what he sees; and the ways that must not do: `off` (kicks when it suits him), `mash` (flicks as fast as he can), `mashleaf` (the same, the leaf held), `run` (thumb held right, the leaf held, a flick as
 * soon as he hangs). The page is harder than this: tools/testlink/mothplay.mjs is what counts.
 * After a flick the finger lifts (0.1 to 0.25 s); `stays`: it stays down, and the leaf opens (`--stays`).
 *   npx tsx tools/difficulty/mothHand.ts [--n 12] [--part last] [--easy] [--trace part way late seed]
 */
import '../../src/game/headlessDom.ts';
import { DT, type Pad } from '../../src/game/realPlay.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { MOTH_TOY, mothLayout, type MothPart } from '../../src/game/direct/mothHarness.ts';
import type { MothPiece } from '../../src/game/pieces/mothPiece.ts';

/** `new`: a newcomer: as `wait`, but one push in three comes at any moment. `back`: as `wait`, but while she drops his thumb leans back to stay over her; `stay`: it stays pushed on (W8-PITCH-1's two thumbs) */
export type Way = 'wait' | 'back' | 'stay' | 'off' | 'mash' | 'run' | 'mashleaf' | 'new';
export function playMoth(part: MothPart, way: Way, late: number, seed: number, cap = 120, trace = false, setting: 'normal' | 'easy' = 'normal', finger: 'lifts' | 'stays' = 'lifts') {
  const sim = chairToy(MOTH_TOY, (z) => mothLayout(part, z), setting), piece = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'moth') as unknown as MothPiece, p = sim.p, B = piece.moths;
  let r = seed * 7919 + 13; const rnd = () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296;
  const ends = sim.platforms.map((q) => q.x + q.width).sort((a, b) => a - b), lag = Math.max(1, Math.round(late / DT)), end = ends[ends.length - 1];
  sim.stand(ends[0] - 200, sim.platforms[0].y);
  interface Seen { x: number; y: number; mx: number; my: number; mvx: number; mode: string; on: boolean }
  // (an ordinary flick: the finger is off the glass 0.1 to 0.25 s later, and his leaf stays shut; DIRECT-64. Its own dice: the other choices of a seed stay as they were)
  let down = 0, r2 = seed * 104729 + 7; const rnd2 = () => (r2 = (Math.imul(r2, 1664525) + 1013904223) >>> 0) / 4294967296;
  let wrong = rnd2() < 1 / 3;
  const seen: Seen[] = [], misses = B.map(() => 0);
  let hung = 0, wish = 0.4 + rnd() * 0.5, hold = false, flick = 0, err = (rnd() - 0.5) * 40, at = 0, told = 0, stuck = 0, stood = 0;
  const done = (over: boolean) => ({ over, t: sim.t, misses, total: misses.reduce((a, b) => a + b, 0), log: piece.log });
  for (let k = 0; k < cap / DT; k++) {
    if (p.grounded) { p.hp = 5; at = B.findIndex((m) => p.x < m.row.x1 + 20); } // (his hearts are not what is asked here)
    for (; told < piece.log.length; told++) if (piece.log[told].what === 'miss') misses[Math.max(0, at)]++;
    const m = B[at] ?? B[B.length - 1];
    seen.push({ x: p.x, y: p.y, mx: m.x, my: m.y, mvx: m.vx, mode: m.mode, on: !!piece.on });
    const s = seen[Math.max(0, seen.length - 1 - lag)], pad: Pad = {};
    flick -= DT; down -= DT; if (finger === 'lifts' && down <= 0) hold = false;
    const flickNow = () => { pad.press = pad.jump = true; hold = true; down = 0.1 + rnd2() * 0.15; flick = 0.18 + rnd() * 0.05; };
    if (piece.moon ? piece.moon.t > 1 : p.grounded && at < 0) return done(true);
    if (p.grounded) {
      hold = false; hung = 0; wish = 0.35 + rnd() * 0.5; err = (rnd() - 0.5) * 40;
      const edge = at < 0 ? end : ends.find((q) => q > p.x)!, ready = at < 0 || s.mode === 'wait';
      if (ready || p.x < edge - 60) pad.right = true;
      if (ready && p.x > edge - 34 - rnd() * 14) flickNow();
    } else if (piece.stand) {
      // (she is shut in the bud under him: he looks, and pushes off it)
      stood += DT; hold = false;
      if (way === 'mash' || way === 'mashleaf' ? flick <= 0 : stood > late + 0.4 + wish * 0.5) flickNow();
    } else if (piece.on?.mode === 'lifts') {
      stood = 0; hold = false;
      const q = piece.on.row.lift!.petals.find((z) => z.y < s.y - 60);
      if (q) { if (q.x > s.mx) pad.right = true; else pad.left = true; }
    } else if (piece.on) {
      hung += DT;
      pad.right = true; hold = false;
      const far = m.row.x1 + 40;
      if (way === 'mash' || way === 'mashleaf') { if (flick <= 0) flickNow(); }
      else if ((way === 'wait' || way === 'back' || way === 'stay' || (way === 'new' && !wrong))) {
        // (the nearest open bud: he looks where she will be when his flick comes)
        const will = s.mx + s.mvx * late * 0.6, b = m.row.buds.some((q, i) => !m.spent[i] && Math.abs(will - q.x + err * 0.8) < 30 * (q.near ?? 42) / 42);
        // (she has had enough by now: he looks which way she flies before he does anything, once it has cost him a try)
        const looks = m.row.enough && m.kicks + 1 >= m.row.enough && misses[Math.max(0, at)] > 0 ? late + 0.15 : 0.12;
        if (hung > looks && s.on && (b || will > far - 110 || (!m.row.buds.some((q, i) => !m.spent[i] && q.x > s.mx - 10) && s.mx > far - 250 && hung > late))) { flickNow(); hung = 0; wrong = rnd2() < 1 / 3; }
      } else if (hung > (way === 'run' ? late : Math.max(late, wish))) { flickNow(); hung = 0; wrong = rnd2() < 1 / 3; }
    } else {
      hung = 0; wish = 0.35 + rnd() * 0.5;
      if (way === 'mash') { pad.right = true; if (flick <= 0) flickNow(); }
      else if (way === 'mashleaf') { pad.right = true; if (flick <= 0) flickNow(); else pad.jump = true; }
      else {
        pad.jump = hold;
        const b = m.row.buds[m.bud], left = b?.shuts || m.row.buds.some((q, i) => !m.spent[i] && q.x > s.x - 20);
        if (way === 'run' || at < 0 || (!left && s.x > m.row.x1 - 260) || (m.bud < 0 && m.mode === 'drop' && s.x > m.row.x1 - 430)) pad.right = true; // (she falls away under him, on no bud: to the ledge)
        else if (b?.shuts && (s.mode === 'drop' || s.mode === 'shut')) { const d = b.x + err * 0.6 - s.x - p.vx * 0.25; if (d > 14) pad.right = true; else if (d < -20) pad.left = true; }
        else if (way === 'stay' && (s.mode === 'drop' || s.mode === 'bud')) pad.right = true;
        else if (way === 'back' && !s.on) { const d = s.mx + err - s.x - p.vx * 0.12; if (d > 14) pad.right = true; else if (d < -14) pad.left = true; }
        else if (s.on) { /* (he has only just kicked: straight up) */ }
        else {
          const goes = b && (s.mode === 'drop' || s.mode === 'bud') ? b.on * 0.55 : s.mode === 'thrown' ? s.mvx * 0.25 : s.mvx * (late + 0.15), lead = (b && s.mode === 'drop' ? b.x : s.mx) + goes + err - s.x - p.vx * 0.12;
          if (lead > 14) pad.right = true; else if (lead < -34) pad.left = true;
        }
      }
    }
    // (put back, he stands while the old push lasts, freshThumb.ts: the hand sees it, `late`, lifts, and pushes again)
    stuck = piece.holdsHim() ? stuck + DT : 0;
    if (stuck > late) { pad.right = pad.left = pad.jump = pad.press = false; }
    sim.frame(pad);
    if (trace && k % 3 === 0) console.log(`${sim.t.toFixed(2)} he ${Math.round(p.x)},${Math.round(p.y)} v ${Math.round(p.vx)},${Math.round(p.vy)} ${piece.on ? 'ON' : p.grounded ? 'floor' : 'air'} she ${m.mode} ${Math.round(m.x)},${Math.round(m.y)} line ${Math.round(m.line)} bud ${m.bud} ${pad.right ? 'R' : pad.left ? 'L' : '.'}${pad.press ? '!' : pad.jump ? '^' : ''}`);
  }
  return done(false);
}
if (process.argv[1]?.endsWith('mothHand.ts')) {
  const i = process.argv.indexOf('--trace');
  if (i > 0) { const [part, way, late, seed] = process.argv.slice(i + 1), q = playMoth(part as MothPart, way as Way, Number(late), Number(seed), 40, true, process.argv.includes('--easy') ? 'easy' : 'normal'); console.log(q.over, q.log.map((l) => `${l.what} ${l.t.toFixed(1)} ${Math.round(l.x)},${Math.round(l.y)}`).join(' | ')); }
  else {
    const n = Number(process.argv[process.argv.indexOf('--n') + 1]) || 12, mid = (a: number[]) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)], only = process.argv.includes('--part') ? [process.argv[process.argv.indexOf('--part') + 1] as MothPart] : (['first', 'stairs', 'last'] as const);
    for (const part of only) for (const [way, late] of [['wait', 0.3], ['wait', 0.5], ['back', 0.3], ['back', 0.5], ['stay', 0.3], ['stay', 0.5], ['off', 0.3], ['mash', 0.3], ['mashleaf', 0.3], ['run', 0.3], ['new', 0.3], ['new', 0.5]] as const) {
      const q = Array.from({ length: n }, (_, k) => playMoth(part, way, late, k + 1, 120, false, process.argv.includes('--easy') ? 'easy' : 'normal', process.argv.includes('--stays') ? 'stays' : 'lifts'));
      console.log(`${part} ${way} ${late}: over ${q.filter((z) => z.over).length} of ${n}, first go ${q.filter((z) => z.over && !z.total).length}, misses middle ${mid(q.map((z) => z.total))} most ${Math.max(...q.map((z) => z.total))}, s middle ${mid(q.map((z) => z.t)).toFixed(1)}`);
    }
  }
}
