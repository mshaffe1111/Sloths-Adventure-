/**
 * 7-6 PLAYED FROM THE FIRST STEP TO THE DOOR (DIRECT-58; direct/level76.ts): the hand that plays the pictures and climbs the halls (pictureHand.ts), and between them one that runs right and
 * spends the last floor's tiles. For the level's own test and its clock: `s` is the level's time, `real` with the pictures' (the stage's clock stands while he is in one).
 *   npx tsx tools/difficulty/level76Hand.ts [normal|easy] [sure|ordinary|child] [seed]
 */
import '../../src/game/headlessDom.ts';
import { pathToFileURL } from 'node:url';
import type { Pad, RealPlay } from '../../src/game/realPlay.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { LEVEL_76, level76Layout, MARKS_76 } from '../../src/game/direct/level76.ts';
import { CEIL } from '../../src/game/ceilingStone.ts';
import { PALM } from '../../src/game/direct/palmHarness.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import type { CrackPiece } from '../../src/game/pieces/crackPiece.ts';
import { pictureHand } from './pictureHand.ts';
import type { FacePiece } from '../../src/game/pieces/facePiece.ts';
import type { PicturePiece } from '../../src/game/pieces/picturePiece.ts';
import { CRACK } from '../../src/game/crackTile.ts';
import { HABITS, HANDS, type Who } from './hand.ts';
import { PushAgain } from '../../src/game/pushAgain.ts';

export interface Whole76 { out: boolean; s: number; real: number; lost: number; beats: Array<{ name: string; s: number; real: number }>; at: string; petals: number; /** caught in a dig (rubbed out and drawn again at its edge, his tunnels kept, no heart), by dig; hearts lost (Easy: put back), by beat */ caught: number[]; tries: Record<number, number>; /** where he was, every fifth of a second (asked for by `from`) */ trace?: string[] }
/** what the hand needs of a run: the real engine without a screen (RealPlay), or the one on the built page (tools/testlink/level76play.mjs) */
export { level76Layout };
export type Seen76 = Pick<RealPlay, 'e' | 'p' | 't' | 'platforms'>;
export interface Ways76 { /** his leaf at the end or not */ leaf?: boolean; /** he runs straight on over the last floor the first time, not knowing */ first?: 'knows' | 'runs'; /** he goes for Dot's ribbon in the second dig */ seeks?: boolean }
/** the hand itself: `pad()` once a frame, just before it; `tries`: hearts lost (Easy: put back), by beat */
export function hand76(r: Seen76, set: Setting, who: Who, seed: number, { leaf = true, first = 'knows', seeks }: Ways76 = {}): { pad(): Pad; look(): void; tries: Record<number, number> } {
  const hand = pictureHand(r as RealPlay, who, seed, { through: true, seeks }), e = r.e as unknown as { pieces: Array<{ kind: string }>; standingOnId: number; statHeartsLost: number }, M = MARKS_76[set], d = PALM[set], P = M.palm;
  const tiles = (e.pieces.find((q) => q.kind === 'crack') as unknown as CrackPiece).rows.map((c) => c.tile);
  const O = M.once, L = M.rest, ceil = e.pieces.find((q) => q.kind === 'ceiling') as unknown as { rows: Array<{ stones: Array<{ phase: string }> }> }, solid = r.platforms.filter((q) => Math.abs(q.y - M.beats[3].y) < 1);
  /** floor right under him, or just before him as he comes down: no thumb jumps there */
  const over76 = (x: number) => solid.some((q) => !q.broken && x > q.x - 34 && x < q.x + q.width + 12);
  // (a foot still on it, his middle already past its end: he is at the very edge, not on ground without one)
  const edge = (x: number) => { const on = solid.find((q) => !q.broken && x >= q.x && x <= q.x + q.width) ?? solid.find((q) => !q.broken && r.p.grounded && x > q.x && x <= q.x + q.width + 19); return on ? Math.max(0, on.x + on.width - x) : 999; };
  const late = HANDS[who].late, face = e.pieces.find((q) => q.kind === 'face') as unknown as FacePiece, palm = r.platforms.find((q) => q.id === face.rows.at(-1)!.stone)!, tries: Record<number, number> = {};
  let rs = seed * 7919 + 13; const rnd = () => (rs = (Math.imul(rs, 1664525) + 1013904223) >>> 0) / 4294967296;
  let misses = 0, on76 = -1, go = 0, over = 0, jumps = 0, flick = 0, dare = 0, trod = NaN, lag = 0, wait = -1, second = true;
  let storey = 0, up = -99, hold = 0, since = 0, tile = -1, stuck = 0, lx = 0, f = -1, hp = NaN, x0 = 0;
  /** what came of the last frame: a heart gone, or put back */
  const look = () => { if (e.statHeartsLost > hp || (set === 'easy' && x0 > O.a - 60 && r.p.x < x0 - 40)) { const w = M.beats.findLastIndex((q) => x0 >= q.x0 - 95) + 1; tries[w] = (tries[w] ?? 0) + 1; if (x0 > P.a - 40) misses++; } hp = e.statHeartsLost; x0 = r.p.x; };
  return { tries, look, pad() {
    look();
    f++;
    const p = r.p;
    let pad: Pad | null = hand.pad();
    if (!pad) {
      const k = tiles.indexOf(e.standingOnId), n = k - (tiles.length - d.tiles);
      pad = { right: true };
      if (k >= 0 && k !== tile) { tile = k; since = r.t; }
      if (p.x > P.a - 40) {
        // THE LAST FLOOR, as palmHand.ts plays it (its `spend`, and with `leaf` its `both`): he leaves each tile as late as he dares, his thumb late by a random bit, stopping and going
        const last = n === d.tiles - 1, runs = first === 'runs' && misses === 0;
        if (n >= 0 && n !== on76) { on76 = n; go = CRACK.hold * 0.62 + rnd() * late; over = rnd() * late * 0.5 * 285; jumps = 0; flick = 0; dare = CRACK.hold - 0.3 + rnd() * late; }
        if (e.standingOnId === palm.id || p.x > P.end || p.y < P.F - 400) pad = { right: true };
        else if (p.x < P.a + 60 && n < 0) { pad = { right: p.x < P.a + 41 || (e.standingOnId === face.rows.at(-1)!.ask && r.t - trod > 0.1 + lag) }; if (e.standingOnId === face.rows.at(-1)!.ask) { if (Number.isNaN(trod)) { trod = r.t; lag = rnd() * late * 0.5; } } else { trod = NaN; on76 = -1; } }
        else if (n >= 0 || p.y < P.F + 200) pad = { right: runs ? p.x < P.end - 24 : (n >= 0 && r.t - since > go && !last) || p.x < Math.min(P.end - 24, P.b + (Math.max(0, on76) + 0.5) * d.tile + over - 14) };
        if (leaf && !runs && on76 === d.tiles - 1 && p.y > P.F - 230 && palm.y > P.F - 40) {
          flick += 1 / 30;
          if (jumps === 0 && r.t - since > dare) { pad.press = pad.jump = true; jumps = 1; flick = 0; } else if (jumps === 1 && flick > 0.3) { pad.press = pad.jump = true; jumps = 2; flick = 0; } else if (jumps) pad.jump = true;
        }
      }
      // (over the tiles: a hop at each edge, let go of early, for the roof is low; under the cracked stone: up at it, aside while it comes down, on to it and up through the hole)
      // (crackHand.ts Hand.hop: near the edge he hops, late by a random bit, and stops at the very lip till he does; the second as he sees he comes short: never with a tile right under him)
      if (!p.grounded || edge(p.x) > 60) wait = -1;
      if (p.x > O.a - 60 && p.x < O.c && p.grounded && edge(p.x) < HABITS.edge) {
        if (wait < 0) wait = rnd() * late * HABITS.flick;
        if ((wait -= 1 / 30) < 0) { hold = 9; pad.press = true; wait = -1; second = false; } else if (edge(p.x) < 14) pad.right = false;
      } else if (p.x > O.a && p.x < O.c + 30 && !p.grounded && !second && !over76(p.x) && p.y > M.beats[3].y - 8 && p.vy > -60) { second = true; pad.press = true; hold = 9; }
      else if ((p.x > O.k0 + 20 && p.x < O.k1 && p.y > M.beats[3].y - 250) || (p.x > L.k0 - 10 && p.x < L.k1 && p.y > M.beats[4].y - 100)) {
        // (which storey he is in, and its cracked stone)
        // (and beat 4's one roof, its middle stone)
        // (the storey he last stood in: in the air under the upper roof he is still on his way up to it, and forgot his second jump)
        if (p.grounded) storey = p.y < M.beats[3].y - 100 ? 1 : 0;
        const lit = p.x < L.k1, k = lit ? 0 : storey, c = lit ? L.k0 + 1.5 * CEIL.w : O.k0 + (k ? 2.5 : 0.5) * CEIL.w, st = lit ? ceil.rows[0].stones[1] : ceil.rows[2 + k].stones[k ? 2 : 0], away = k ? -1 : 1;
        if (st.phase === 'shut') pad = p.grounded && Math.abs(p.x - c) < 14 ? { press: true, jump: true } : p.grounded ? { right: p.x < c - 10, left: p.x > c + 10 } : { jump: true };
        else if (st.phase === 'breath') pad = Math.abs(p.x - c) < CEIL.w - 8 ? { right: away > 0, left: away < 0 } : {};
        else { pad = { right: p.x < c - 2, left: p.x > c + 2 }; if (p.grounded && Math.abs(p.x - c) < 24 && f - up > 40) up = f; if (f - up < 24) pad = { press: f === up || f === up + 11, jump: true, right: f - up > 12 }; }
      }
      stuck = Math.abs(p.x - lx) < 1 ? stuck + 1 : 0; lx = p.x;
      // (beat 4's last stone: he stands against the wall on it and rides it down)
      if (p.x > L.e - 2 * CEIL.w && p.x < L.e) stuck = 0;
      if (stuck > 6 && p.grounded && p.x < P.a - 900) { pad.press = true; hold = 9; stuck = 0; }
      if (hold-- > 0) pad.jump = true;
    }
    return pad;
  } };
}
export function play76(set: Setting, who: Who, seed: number, cap = 400, /** how he plays the last floor: his leaf at the end or not, and whether he runs straight on the first time, not knowing */ { leaf = true, first = 'knows' }: { leaf?: boolean; first?: 'knows' | 'runs' } = {}, /** begin at this beat (from 0) instead of the start */ from?: number, /** what he does comes this many frames late, as by a finger on the page (2 to 4 there: level76play.mjs `why`) */ late = 0): Whole76 {
  const r = chairToy(LEVEL_76, level76Layout, set), hand = hand76(r, set, who, seed, { leaf, first }), e = r.e as unknown as { pieces: Array<{ kind: string }>; exitOn: boolean; isGameOver: boolean; standingOnId: number; statHeartsLost: number }, M = MARKS_76[set], pics = e.pieces.find((q) => q.kind === 'picture') as unknown as PicturePiece;
  // (the engine's own losing of a life, which the headless play stands in for: without it his last heart falls on for ever)
  delete (r.e as unknown as { loseLife?: unknown }).loseLife;
  const beats: Whole76['beats'] = [], trace: string[] = [];
  if (from !== undefined) r.stand(M.beats[from].x0 + 60, M.beats[from].y);
  const queue: Pad[] = [];
  // (put back, a push he goes on holding is an old one and does nothing: he sees that he stands, lifts and pushes again)
  const again = new PushAgain(r.e, who === 'child' ? 0.4 : 0.3);
  let f = 0;
  for (; f < cap * 30 && !e.exitOn && !e.isGameOver; f++) {
    const p = r.p;
    queue.push(hand.pad());
    // (his pictures he plays without it: there the way held is all that counts)
    const pad = pics.run ? queue.splice(0).at(-1)! : queue.length > late ? queue.shift()! : {};
    r.frame(again.pad(pad));
    if (from !== undefined && f % 6 === 0) trace.push(`${(f / 30).toFixed(1)} x ${(p.x - M.beats[from].x0).toFixed(0)} up ${(M.beats[from].y - p.y).toFixed(0)} hp ${p.hp} on ${e.standingOnId} ${JSON.stringify(pad)}`);
    const at = M.beats.findLastIndex((q) => r.p.x >= q.x0 - 95);
    if (at >= beats.length) beats.push({ name: M.beats[at].name, s: r.t, real: f / 30 });
  }
  hand.look();
  const tries = hand.tries;
  return { out: e.exitOn, s: r.t, real: f / 30, lost: e.statHeartsLost, beats, at: `${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)}`, petals: (r.e as unknown as { currentStage: { collectibles: Array<{ type: string; collected: boolean }> } }).currentStage.collectibles.filter((q) => q.type === 'flower' && q.collected).length, caught: pics.walls.map((w) => (w.game as unknown as { game?: { rubs?: number } } | null)?.game?.rubs ?? 0), tries, ...(from === undefined ? {} : { trace }) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const q = play76((process.argv[2] ?? 'normal') as Setting, (process.argv[3] ?? 'ordinary') as Who, Number(process.argv[4] ?? 1));
  for (const b of q.beats) console.log(`  ${b.s.toFixed(0).padStart(4)} s  (${b.real.toFixed(0)} real)  ${b.name}`);
  console.log(`${process.argv.slice(2).join(' ')}: ${q.out ? 'out' : 'NOT OUT'} at ${q.at} after ${q.s.toFixed(0)} s, ${q.real.toFixed(0)} s real; hearts lost ${q.lost}, petals ${q.petals}`);
}
