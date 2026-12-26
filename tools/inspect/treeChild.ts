/**
 * 8-8 WITH A CHILD'S HANDS (ENG-W6LIGHTS, 12-26): READ-1's list of what children's hands do and our test hands don't (reference/qa-reports/READ-1/childrens-hands.md), its four "build first", laid over the
 * level's own hand (treeHand.ts), in the bare engine:
 *   double  a second flick 0.3 to 0.7 s after the first (Easy: to 1.25 s), after 3 in 10 of them
 *   lying   something happens, and the thumbs stay as they are for 2 to 5 s
 *   lift    something happens, and both hands come off to look, 1 to 2 s
 *   again   after a flick, the same flick three times more, before he has landed
 *   all     all four of them, each a little rarer
 * Red: he does not get to his last bed in seven minutes; or a fright he cannot come back from. Printed: the middle time, the longest, and how often he woke somebody by the doors
 *   npx tsx tools/inspect/treeChild.ts [starts 24]
 */
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { level88Layout } from '../../src/game/direct/level88.ts';
import { NIGHT_TREE_TOY } from '../../src/game/direct/nightTreeHarness.ts';
import type { NightTreePiece } from '../../src/game/pieces/nightTreePiece.ts';
import { HANDS88 } from '../difficulty/nightTreeHand.ts';
import { TreeHand, type Pad } from './treeHand.ts';

const N = Number(process.argv[2] ?? 24), HABITS = ['none', 'double', 'lying', 'lift', 'again', 'all'] as const, S = (s: number) => Math.round(s * 30);
/** what is new to him, and makes him look (or forget his thumb) */
const NEW = new Set(['over', 'tucked', 'copies', 'asks', 'climbs', 'bounce', 'has', 'eye', 'up', 'gift', 'home', 'pat', 'taken', 'peeps']);
function rng(seed: number) { let s = seed * 2654435761 >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 2 ** 32; }; }

let red = 0;
for (const set of ['normal', 'easy'] as const) for (const habit of HABITS) {
  const times: number[] = [], stuck: string[] = [], habitual: number[] = []; let woke = 0, gifts = 0, carried = 0, third = 0;
  for (let seed = 1; seed <= N; seed++) {
    const H = HANDS88.typical, r = chairToy(NIGHT_TREE_TOY, level88Layout, set), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'nightTree') as unknown as NightTreePiece, end = () => (r.e as unknown as { exitTotemReached: boolean }).exitTotemReached;
    const h = new TreeHand(P, H.react, false, seed * 7 + 3, H.reads), due: Pad[] = [], u = rng(seed), rare = habit === 'all' ? 0.5 : 1, has = (k: string) => habit === k || habit === 'all'; h.lag = 3; h.thumb = H.thumb; h.sloppy = { x: 25, vy: 180 };
    // (the doors tell nobody what happens at them: listened to at their step)
    const tip: string[] = []; let heard: object | null = null; const hear = () => { const run = P.doors?.run; if (!run || run === heard) return; heard = run; const was = run.step.bind(run); run.step = (dt, him) => { const o = was(dt, him); tip.push(...o.out.map((e) => e.what)); return o; }; };
    let tips = 0, f = 0, seen = 0, stays = 0, off = 0, last: Pad = {}, did = 0; const presses: number[] = [];
    for (; f < S(420) && !end(); f++) {
      hear(); let pad: Pad = P.ends() ? {} : h.pad(r.p);
      const fresh = P.log.slice(seen).some((e) => NEW.has(e.what)) || tip.slice(tips).some((e) => NEW.has(e)); seen = P.log.length; tips = tip.length;
      if (fresh && !stays && !off) { if (has('lying') && u() < 0.35 * rare) { stays = S(2 + 3 * u()); did++; } else if (has('lift') && u() < 0.5 * rare) { off = S(1 + u()); did++; } }
      // (a flick of his own; and then the ones he did not mean)
      if (pad.press && !stays && !off) {
        if (has('double') && u() < 0.3 * rare) { presses.push(f + S(0.3 + (set === 'easy' ? 0.95 : 0.4) * u())); did++; }
        if (has('again') && u() < 0.4 * rare) { for (const k of [1, 2, 3]) presses.push(f + S(0.28 * k)); did++; }
      }
      if (stays) { stays--; pad = { left: last.left, right: last.right }; } else if (off) { off--; pad = {}; }
      if (presses.some((q) => q <= f && q > f - 3)) pad = { ...pad, jump: true, press: pad.press || presses.includes(f) };
      last = pad; due.push(pad); r.frame(due.length > 3 ? due.shift()! : {});
    }
    times.push(f / 30); habitual.push(did); woke += tip.filter((e) => e === 'pat').length; gifts += tip.filter((e) => e === 'gift').length; carried += tip.includes('home') ? 1 : 0; if (P.star) third++;
    if (!end()) { red++; stuck.push(`start ${seed}: ${P.doors ? 'the doors' : `a tree of ${P.tree.beasts.length}`} ${P.tree.beasts.map((b) => b.mode).join(',')}`); }
  }
  times.sort((a, b) => a - b);
  console.log(`${stuck.length ? 'RED' : 'ok '} ${set.padEnd(6)} ${habit.padEnd(6)} home ${N - stuck.length} of ${N}, middle ${times[N >> 1].toFixed(0)} s, longest ${times[N - 1].toFixed(0)} s; over 210/180 s: ${times.filter((t) => t > (set === 'easy' ? 180 : 210)).length}; the habit ${(habitual.reduce((a, b) => a + b, 0) / N).toFixed(0)} times a play; woken by the doors ${(woke / N).toFixed(1)} a play, gifts ${(gifts / N).toFixed(1)}, the little one home ${carried}; the third star ${third}${stuck.length ? `\n     ${stuck.slice(0, 5).join('\n     ')}` : ''}`);
}
process.exitCode = red ? 1 : 0;
