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
import { PALM } from '../../src/game/direct/palmHarness.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import type { CrackPiece } from '../../src/game/pieces/crackPiece.ts';
import { dugCols, leftOf } from '../../src/game/dugHall.ts';
import type { DugHallPiece } from '../../src/game/pieces/dugHallPiece.ts';
import { pictureHand } from './pictureHand.ts';
import type { Who } from './hand.ts';

export interface Whole76 { out: boolean; s: number; real: number; lost: number; beats: Array<{ name: string; s: number; real: number }>; at: string; petals: number }
export function play76(set: Setting, who: Who, seed: number, cap = 300): Whole76 {
  const r = chairToy(LEVEL_76, level76Layout, set), hand = pictureHand(r, who, seed, { through: true }), e = r.e as unknown as { pieces: Array<{ kind: string }>; exitOn: boolean; isGameOver: boolean; standingOnId: number; statHeartsLost: number }, M = MARKS_76[set], d = PALM[set], P = M.palm;
  const tiles = (e.pieces.find((q) => q.kind === 'crack') as unknown as CrackPiece).rows.map((c) => c.tile), third = (e.pieces.filter((q) => q.kind === 'dugHall') as unknown as DugHallPiece[])[2].hall, past = leftOf(third, dugCols(third)) + 210;
  const beats: Whole76['beats'] = [];
  let hold = 0, since = 0, tile = -1, stuck = 0, lx = 0, f = 0;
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
      stuck = Math.abs(p.x - lx) < 1 ? stuck + 1 : 0; lx = p.x;
      if (stuck > 6 && p.grounded && p.x < P.a - 900) { pad.press = true; hold = 9; stuck = 0; }
      if (hold-- > 0) pad.jump = true;
    }
    // (the hall's own hold goes on past its end, over nothing: ENG-W7DIG has it; till then he lets go)
    if ((p as unknown as { hanging: boolean }).hanging && p.x > past) pad = f % 12 < 6 ? {} : { down: true };
    r.frame(pad);
    const at = M.beats.findLastIndex((q) => r.p.x >= q.x0 - 95);
    if (at >= beats.length) beats.push({ name: M.beats[at].name, s: r.t, real: f / 30 });
  }
  return { out: e.exitOn, s: r.t, real: f / 30, lost: e.statHeartsLost, beats, at: `${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)}`, petals: (r.e as unknown as { currentStage: { collectibles: Array<{ type: string; collected: boolean }> } }).currentStage.collectibles.filter((q) => q.type === 'flower' && q.collected).length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const q = play76((process.argv[2] ?? 'normal') as Setting, (process.argv[3] ?? 'ordinary') as Who, Number(process.argv[4] ?? 1));
  for (const b of q.beats) console.log(`  ${b.s.toFixed(0).padStart(4)} s  (${b.real.toFixed(0)} real)  ${b.name}`);
  console.log(`${process.argv.slice(2).join(' ')}: ${q.out ? 'out' : 'NOT OUT'} at ${q.at} after ${q.s.toFixed(0)} s, ${q.real.toFixed(0)} s real; hearts lost ${q.lost}, petals ${q.petals}`);
}
