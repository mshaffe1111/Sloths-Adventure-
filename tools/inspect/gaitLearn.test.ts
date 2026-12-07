/**
 * A NEW PLAYER ON THE WALKING GIANT'S LEVEL (ENG-33Q; the lead's bar for 3-3, 12-07: Matt, a new player, could not get past its
 * start). Played in the real engine by every tier bot (firsttimer.ts), with the game's own camera at phone size, upright and sideways:
 *   - THE NEW PLAYER (FirstTimer.gaitLearn): he knows nothing of the rule. He holds on until Dot's card with it has been on his screen,
 *     then stands and walks by THE SIGN NEAR HIM alone (gait.ts hushOf), never the giant's head or its phase. Over seeds 1-16, every
 *     tier, both views: he reaches the shrine on his own feet (no rescue, no harm, never stuck), and before he knew the rule he was put
 *     back 2 times at most.
 *   - THE SIGN REMOVED (noHush, the plant): told the rule and with nothing on his screen to keep it by, every tier is heard and put
 *     back (with the sign: none, in all 224 runs), and most need the harness's rescue to get on at all.
 *   - THE OLD HOLDER (noGaitWait: his thumb on the way on, whatever it does): Dot's card with the rule is on his screen at his 2nd
 *     put-back on a stretch and at every 3rd more (5, 8): the engine said it each time (gait.ts REMIND).
 * The stage is named here (a test of its own level's play); the engine reads none of it.
 */
import '../../src/game/headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { GaitPiece } from '../../src/game/pieces/gaitPiece.ts';
import type { RealPlay } from '../../src/game/realPlay.ts';
import { remindsOn } from '../../src/game/gait.ts';
import { LINES_33 } from '../../src/game/direct/level33.ts';
import { firstTimer, FT_ADULT, FT_CHILD, FT_CHILD_EASY, FT_EXPERT, FT_KID, FT_MIDDLE, FT_MIDDLE_EASY, type FirstTimer } from './firsttimer.ts';

const STAGE = '3-3';
const BOTS: FirstTimer[] = [FT_ADULT, FT_KID, FT_CHILD, FT_CHILD_EASY, FT_MIDDLE, FT_MIDDLE_EASY, FT_EXPERT];
const SEEDS = 16;
const RULE = LINES_33.rule;

function play(who: FirstTimer, portrait: boolean, seed: number) {
  let piece: GaitPiece | undefined;
  let knewAt = -1, before = -1, sim: RealPlay | undefined;
  /** each put-back: run time, the stretch (giant id) and its count on that stretch */
  const backs: Array<{ t: number; id: number; n: number }> = [];
  const r = firstTimer(STAGE, seed, who, { cap: 900, portrait, onFrame(s: RealPlay, bot: object) {
    sim = s;
    piece ??= (s.e.pieces as GaitPiece[]).find((q) => q.kind === 'gait');
    const b = bot as { t: number; gaitKnown?: boolean };
    while (backs.length < piece!.knocks.length) {
      const k = piece!.knocks[backs.length];
      backs.push({ t: b.t, id: k.id, n: backs.filter((q) => q.id === k.id).length + 1 });
    }
    if (knewAt < 0 && b.gaitKnown) { knewAt = b.t; before = backs.length; }
  } });
  const cards = r.dot.lines.filter((l) => l.text === RULE).map((l) => ({ t0: l.t, t1: l.dur === null ? Infinity : l.t + l.dur }));
  const said = sim!.said.filter((q) => q.text === RULE).length;
  return { r, piece: piece!, knewAt, before, backs, cards, said };
}

test(`THE NEW PLAYER on ${STAGE}: knows nothing until Dot's rule card has been on his screen, then reads only the sign over him; every tier, upright and sideways, seeds 1-${SEEDS}: the shrine on his own feet, put back 2 times at most before he knew the rule`, () => {
  const bad: string[] = [];
  let runs = 0, knocks = 0;
  for (const who of BOTS) for (const portrait of [true, false]) for (let seed = 1; seed <= SEEDS; seed++) {
    const { r, knewAt, before, piece } = play({ ...who, gaitLearn: true }, portrait, seed);
    runs++;
    knocks += piece.knocks.length;
    const name = `${who.name} ${who.setting} ${portrait ? 'upright' : 'sideways'} seed ${seed}`;
    if (r.end !== 'shrine' || r.rescues || r.harms.length || r.stuck.length || knewAt < 0 || before > 2) bad.push(`${name}: end ${r.end}, rescues ${r.rescues}, harms ${r.harms.length}, stuck ${r.stuck.length}, knew the rule at ${knewAt.toFixed(1)} s after ${before} put-backs, ${piece.knocks.length} put-backs in all`);
  }
  console.log(`new player: ${runs} runs, ${runs - bad.length} clean, ${knocks} put-backs in all`);
  assert.deepEqual(bad, [], `${bad.length} of ${runs} runs`);
});

test(`THE SIGN REMOVED (the plant) on ${STAGE}: told the rule, with nothing on his screen to keep it by, every tier is heard and put back (with the sign, none was), and most are rescued (upright and sideways)`, () => {
  const clean: string[] = [];
  let rescued = 0, runs = 0;
  for (const who of BOTS) for (const portrait of [true, false]) {
    const { r, piece } = play({ ...who, gaitLearn: true, noHush: true }, portrait, 1);
    const name = `${who.name} ${who.setting} ${portrait ? 'upright' : 'sideways'}`;
    console.log(`${name}: end ${r.end}, rescues ${r.rescues}, ${piece.knocks.length} put-backs`);
    runs++;
    if (r.rescues) rescued++;
    if (!piece.knocks.length) clean.push(name);
  }
  assert.deepEqual(clean, [], 'never put back without the sign');
  assert.ok(rescued * 2 > runs, `${rescued} of ${runs} runs needed the harness's rescue`);
});

test(`THE OLD HOLDER on ${STAGE} (his thumb on the way on, whatever the giant does): Dot's rule card is on his screen at his 2nd put-back on a stretch and every 3rd more; the engine said it each time (upright and sideways)`, () => {
  const bad: string[] = [];
  let dueAll = 0;
  for (const who of BOTS) for (const portrait of [true, false]) {
    const { backs, cards, said } = play({ ...who, noGaitWait: true }, portrait, 1);
    const name = `${who.name} ${who.setting} ${portrait ? 'upright' : 'sideways'}`;
    const due = backs.filter((b) => remindsOn(b.n));
    // (on his screen at the put-back, or up within a second of it: the card waits for its turn)
    const missed = due.filter((b) => !cards.some((c) => c.t0 <= b.t + 1 && c.t1 >= b.t));
    console.log(`${name}: ${backs.length} put-backs, ${due.length} due, rule said ${said} times (the ledge's and the reminders), cards at ${cards.map((c) => c.t0).join(' ')}`);
    dueAll += due.length;
    // (a holder who got past its head is out of its hearing: a run may be put back fewer than twice on any one stretch)
    if (missed.length || said < 1 + due.length) bad.push(`${name}: put-backs due ${due.map((b) => b.t.toFixed(1)).join(' ')}, missed ${missed.map((b) => b.t.toFixed(1)).join(' ')}, said ${said}`);
  }
  assert.deepEqual(bad, []);
  assert.ok(dueAll >= 2 * BOTS.length, `${dueAll} put-backs the rule was due on, over ${2 * BOTS.length} runs`);
});
