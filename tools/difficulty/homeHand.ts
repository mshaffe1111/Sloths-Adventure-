/**
 * 8-4 PLAYED WHOLE BY ITS BUILDER'S OWN HAND (DIRECT-68), in the bare engine: for whoever asks how long the level is (tools/inspect/wayHands.ts: handMadePace.test.ts, stageQuality.test.ts). No bot knows a
 * flower that throws him. He runs the short road and home, then the long one: takes every light he comes to, gives one to the cold flower, climbs the great tree, watches the lights go out, and rides
 * home: he flicks as he sits on a head, and sits with the cold one in the dark till it is warm. He looks at what stands before him and acts `late` s after
 */
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { HOME_TOY, homeFlowersToyLayout } from '../../src/game/direct/homeFlowersHarness.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import { dirOf } from '../../src/game/homeFlowers.ts';
import type { HomeFlowersPiece } from '../../src/game/pieces/homeFlowersPiece.ts';
import type { Pad } from '../../src/game/realPlay.ts';

/** `late`: he acts so long after he sees (s); `off`: how far off his mark he leaps (px); `beat`: how unsteady his flick on a head is (s) */
export interface HomeHand { late: number; off: number; beat: number }
/** he knows the way and is quick; and the ordinary one, as in every count of this level */
export const HANDS84 = { quick: { late: 0.15, off: 14, beat: 0.05 }, typical: { late: 0.3, off: 30, beat: 0.09 } } as const satisfies Record<string, HomeHand>;
const JUMP = 9;

export function playHome(s: Setting, who: keyof typeof HANDS84, seed = 1): { out: boolean; at: string } {
  const sim = chairToy(HOME_TOY, homeFlowersToyLayout, s), { p } = sim, e = sim.e as unknown as { exitTotemReached: boolean; pieces: Array<{ kind: string }>; platforms: Array<{ type: string; broken?: boolean; x: number; y: number; width: number }>; vines: Array<{ x: number; topY: number; bottomY: number; vineType?: string }> };
  const pc = e.pieces.find((q) => q.kind === 'homeFlowers') as unknown as Pick<HomeFlowersPiece, 'rows' | 'runs' | 'log'> & { at: number }, hand = HANDS84[who], solids = e.platforms.filter((q) => q.type === 'solid' && !q.broken), last = pc.runs[pc.runs.length - 1];
  let z = seed * 7919 + 13; const rnd = () => ((z = (z * 16807) % 2147483647) - 1) / 2147483646;
  let wait = hand.late, jump = 0, again = 0, aim = NaN, beat = NaN, stuck = 0, seen = 0;
  const go = (pad: Pad) => { if (jump > 0) { pad.jump = true; pad.press = jump === JUMP; jump--; } sim.frame(pad); };
  for (let n = 0; n < 420 * 30 && !e.exitTotemReached; n++) {
    const run = pc.runs[pc.at], row = pc.rows[pc.at], home = run.phase === 'home', dir = dirOf(row) * (home ? -1 : 1), pad: Pad = {}, to = (d: number) => { pad[d > 0 ? 'right' : 'left'] = true; };
    // (something new has come: he sees it, and then acts)
    for (; seen < pc.log.length; seen++) if (['shut', 'fell', 'empty', 'bed', 'turns'].includes(pc.log[seen].what)) { wait = hand.late + rnd() * 0.1; aim = NaN; }
    if (last.phase === 'done') { sim.frame(pad); continue; }
    if (run.lift >= 0) {
      // (on a head: the first one of a road he has to see; then he has the beat, a little early or late)
      if (run.sits && run.liftT < 0.04 && Number.isNaN(beat)) beat = Math.max(0, run.pad === 0 ? hand.late + (rnd() - 0.5) * hand.beat : 0.14 + (rnd() + rnd() + rnd() - 1.5) * 2 * hand.beat);
      if (!run.sits) beat = NaN; else if (!Number.isNaN(beat)) { if (beat <= 0) pad.jump = pad.press = true; beat -= 1 / 30; if (beat < -0.1) beat = NaN; }
      jump = 0; sim.frame(pad); continue;
    }
    if (wait > 0) { wait -= 1 / 30; stuck = 0; go(pad); continue; }
    if (run.phase === 'bed') { go(pad); continue; }
    // the great tree: up its three trunks, one after the other
    const vines = run.phase === 'out' && row.foot ? e.vines.filter((q) => q.vineType === 'tree_climb').sort((a, b) => b.topY - a.topY) : [], vine = vines.find((q) => p.y > q.topY + 4), high = vines.length > 0 && vine !== vines[0];
    if (vines.length && (high || Math.abs(p.x - vine!.x) < (p.y < vines[0].bottomY - 100 ? 200 : 26))) {
      if (!vine) { sim.frame(pad); continue; }
      const d = vine.x - p.x; stuck = 0;
      if (high && p.grounded && Math.abs(d) > 14) { to(d); row.flowers.forEach((f, i) => { if (f.kind === 'low' && !f.cold && !run.taken[i] && Math.abs(f.floor - p.y) < 30 && Math.abs(f.x - p.x) < 50 && jump <= 0) jump = JUMP; }); go(pad); } else { pad.up = p.climbing || Math.abs(d) < 22; sim.frame(pad); }
      continue;
    }
    // the cold one in the dark: he sits with it
    if (home && p.grounded && jump <= 0 && row.flowers.some((f, i) => f.sits && run.taken[i] && Math.abs(p.x - f.x) < 60)) { sim.frame(pad); continue; }
    to(dir);
    if (p.grounded) {
      const on = solids.find((q) => Math.abs(q.y - p.y) < 6 && p.x > q.x - 24 && p.x < q.x + q.width + 24), end = on ? (dir > 0 ? on.x + on.width : on.x) : p.x, left = (end - p.x) * dir;
      if (Number.isNaN(aim)) aim = 12 + rnd() * hand.off;
      if (Math.abs(p.vx) < 5 && jump <= 0 && ++stuck > JUMP) { jump = JUMP; stuck = 0; } // (a step's face)
      // the end of a bough: he leaps, and twice where the next is far or a high flower hangs over the gap
      if (left < aim && left > -30 && jump <= 0) {
        jump = JUMP; aim = NaN; const gap = Math.min(...solids.filter((q) => q !== on && Math.abs(q.y - p.y) < 130 && (dir > 0 ? q.x > end - 4 : q.x + q.width < end + 4)).map((q) => (dir > 0 ? q.x - end : end - q.x - q.width)));
        if ((gap > 150 && gap < Infinity) || (!home && row.flowers.some((f, i) => f.up && !run.taken[i] && (f.x - p.x) * dir > 0 && (f.x - p.x) * dir < 260))) again = JUMP + Math.round((rnd() * hand.off) / 9);
      }
      // a flower before him, on the way out: into it; the cold one gets a light
      if (!home) row.flowers.forEach((f, i) => {
        const d = (f.x - p.x) * dir, up = f.kind === 'high', cold = !!f.cold && run.taken[i] && !run.given.includes(i);
        if (jump > 0 || f.kind === 'old' || (!cold && (run.taken[i] || f.cold)) || d < (up ? 130 : 20) || d > (up ? 185 : 74) || Math.abs(f.floor - p.y) > 30) return;
        jump = JUMP; if (up) again = JUMP + Math.round((rnd() * hand.off) / 9);
      });
    }
    if (again > 0 && --again === 0 && !p.grounded) jump = JUMP;
    go(pad);
  }
  return { out: e.exitTotemReached, at: `road ${pc.at + 1}, ${pc.runs[pc.at].phase}, x ${Math.round(p.x)}, y ${Math.round(p.y)}, set back ${pc.runs.map((r) => r.lost.join('+')).join(', ')} times` };
}
