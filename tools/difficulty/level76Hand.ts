/**
 * 7-6 PLAYED FROM THE FIRST STEP TO THE DOOR (DIRECT-58; direct/level76.ts): the hand that plays the pictures and climbs the halls (pictureHand.ts), and between them one that runs right and
 * spends the last floor's tiles. For the level's own test and its clock: `s` is the level's time, `real` with the pictures' (the stage's clock stands while he is in one).
 *   npx tsx tools/difficulty/level76Hand.ts [normal|easy] [sure|ordinary|child] [seed]
 */
import '../../src/game/headlessDom.ts';
import { pathToFileURL } from 'node:url';
import type { Pad } from '../../src/game/realPlay.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { LEVEL_76, level76Layout, MARKS_76 } from '../../src/game/direct/level76.ts';
import { CEIL } from '../../src/game/ceilingStone.ts';
import { PALM } from '../../src/game/direct/palmHarness.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import type { CrackPiece } from '../../src/game/pieces/crackPiece.ts';
import { pictureHand } from './pictureHand.ts';
import type { Who } from './hand.ts';

export interface Whole76 { out: boolean; s: number; real: number; lost: number; beats: Array<{ name: string; s: number; real: number }>; at: string; petals: number; /** where he was, every fifth of a second (asked for by `from`) */ trace?: string[] }
export function play76(set: Setting, who: Who, seed: number, cap = 300, /** begin at this beat (from 0) instead of the start */ from?: number): Whole76 {
  const r = chairToy(LEVEL_76, level76Layout, set), hand = pictureHand(r, who, seed, { through: true }), e = r.e as unknown as { pieces: Array<{ kind: string }>; exitOn: boolean; isGameOver: boolean; standingOnId: number; statHeartsLost: number }, M = MARKS_76[set], d = PALM[set], P = M.palm;
  const tiles = (e.pieces.find((q) => q.kind === 'crack') as unknown as CrackPiece).rows.map((c) => c.tile);
  // (the engine's own losing of a life, which the headless play stands in for: without it his last heart falls on for ever)
  delete (r.e as unknown as { loseLife?: unknown }).loseLife;
  const beats: Whole76['beats'] = [];
  const O = M.once, ceil = e.pieces.find((q) => q.kind === 'ceiling') as unknown as { rows: Array<{ stones: Array<{ phase: string }> }> }, solid = r.platforms.filter((q) => Math.abs(q.y - M.beats[3].y) < 1);
  const trace: string[] = [];
  if (from !== undefined) r.stand(M.beats[from].x0 + 60, M.beats[from].y);
  const edge = (x: number) => { const on = solid.find((q) => !q.broken && x >= q.x && x <= q.x + q.width); return on ? on.x + on.width - x : 999; };
  let floorIn = 0, up = -99, hold = 0, since = 0, tile = -1, stuck = 0, lx = 0, f = 0;
  for (; f < cap * 30 && !e.exitOn && !e.isGameOver; f++) {
    const p = r.p;
    let pad: Pad | null = hand.pad();
    if (!pad) {
      const k = tiles.indexOf(e.standingOnId), n = k - (tiles.length - d.tiles);
      pad = { right: true };
      if (k >= 0 && k !== tile) { tile = k; since = r.t; }
      if (p.x > P.a - 40) {
        const last = n === d.tiles - 1;
        if (n >= 0) pad = last && r.t - since > 0.9 ? { press: true, jump: true } : { right: (r.t - since > 0.85 && !last) || p.x < Math.min(P.b + (n + 0.5) * d.tile, P.end - 24) };
        else if (!p.grounded && p.x < P.a + 60 && p.y < P.F) pad = { right: p.x < P.a + 40 };
        else if (!p.grounded && p.x > P.b) pad = { jump: true, right: p.x < P.end - 24 };
      }
      // (over the tiles: a hop at each edge, let go of early, for the roof is low; under the cracked stone: up at it, aside while it comes down, on to it and up through the hole)
      if (p.x > O.a - 60 && p.x < O.c && p.grounded && edge(p.x) < 26) hold = 16, pad.press = true;
      else if (p.x > O.a && p.x < O.c && !p.grounded && hold === 8) pad.press = true;
      else if (p.x > O.k0 + 20 && p.x < O.k1 && p.y > M.beats[3].y - 250) {
        // (which storey he is in, and its cracked stone)
        const k = p.y > floorIn + 100 || p.y > M.beats[3].y - 100 ? 0 : 1, c = O.k0 + (k ? 2.5 : 0.5) * CEIL.w, st = ceil.rows[k].stones[k ? 2 : 0], away = k ? -1 : 1;
        if (st.phase === 'shut') pad = p.grounded && Math.abs(p.x - c) < 14 ? { press: true, jump: true } : p.grounded ? { right: p.x < c - 10, left: p.x > c + 10 } : { jump: true };
        else if (st.phase === 'breath') pad = Math.abs(p.x - c) < CEIL.w - 8 ? { right: away > 0, left: away < 0 } : {};
        else { pad = { right: p.x < c - 2, left: p.x > c + 2 }; if (p.grounded && Math.abs(p.x - c) < 24 && f - up > 40) up = f; if (f - up < 24) pad = { press: f === up || f === up + 11, jump: true, right: f - up > 12 }; }
        if (p.grounded) floorIn = M.beats[3].y - 135 * k;
      }
      stuck = Math.abs(p.x - lx) < 1 ? stuck + 1 : 0; lx = p.x;
      if (stuck > 6 && p.grounded && p.x < P.a - 900) { pad.press = true; hold = 9; stuck = 0; }
      if (hold-- > 0) pad.jump = true;
    }
    r.frame(pad);
    if (from !== undefined && f % 6 === 0) trace.push(`${(f / 30).toFixed(1)} x ${(p.x - M.beats[from].x0).toFixed(0)} up ${(M.beats[from].y - p.y).toFixed(0)} hp ${p.hp} on ${e.standingOnId} ${JSON.stringify(pad)}`);
    const at = M.beats.findLastIndex((q) => r.p.x >= q.x0 - 95);
    if (at >= beats.length) beats.push({ name: M.beats[at].name, s: r.t, real: f / 30 });
  }
  return { out: e.exitOn, s: r.t, real: f / 30, lost: e.statHeartsLost, beats, at: `${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)}`, petals: (r.e as unknown as { currentStage: { collectibles: Array<{ type: string; collected: boolean }> } }).currentStage.collectibles.filter((q) => q.type === 'flower' && q.collected).length, ...(from === undefined ? {} : { trace }) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const q = play76((process.argv[2] ?? 'normal') as Setting, (process.argv[3] ?? 'ordinary') as Who, Number(process.argv[4] ?? 1));
  for (const b of q.beats) console.log(`  ${b.s.toFixed(0).padStart(4)} s  (${b.real.toFixed(0)} real)  ${b.name}`);
  console.log(`${process.argv.slice(2).join(' ')}: ${q.out ? 'out' : 'NOT OUT'} at ${q.at} after ${q.s.toFixed(0)} s, ${q.real.toFixed(0)} s real; hearts lost ${q.lost}, petals ${q.petals}`);
}
