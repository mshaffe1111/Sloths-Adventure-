/**
 * THE TIME MODEL KNOWS NETS AND DOT'S KNOTS (DIRECT-45's fault 2 on 0b5a3d8a2, the lead 12-17): stageTime.ts knew neither, so a level climbed
 * on nets read as a few hops (4-5 modelled typical 63 s, fast 51 s) and stageQuality's floors went red. Now a link only a net makes is
 * climbed at his speeds on one (net.ts NET: up 110, down 130, across 90 px/s, the longer of the two on a diagonal; netSeconds) and every knot
 * costs his wait for Dot (w4Kit.ts DOT_HELP: ask, fly, pick; a far knot the slit's hold and through, w4Net.ts SLIT; a snag her free time;
 * Easy's own, faster; knotSeconds), the pieces' own constants, read in one place. Proven on the net toy 4-51 (direct/netKnotHarness.ts).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { NET_KNOT_ROW as T, NET_KNOT_TOY, netKnotToyLayout } from './direct/netKnotHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { knotSeconds, MODEL_FAST, MODEL_TYPICAL, modelStage, netSeconds, playedRoute, TIME, walkSpeed } from './stageTime.ts';
import { NET } from './net.ts';
import { DOT_HELP, DOT_HELP_EASY, type DotKnot } from './w4Kit.ts';
import { SLIT, SLIT_EASY } from './w4Net.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import { isLaidClimb, modelPlayed, routeSeconds } from './climbTime.ts';

const near = (a: number, b: number, what: string) => assert.ok(Math.abs(a - b) < 1e-9, `${what}: ${a} vs ${b}`);
const ledge = (x: number, y: number, width: number) => ({ x, y, width });
const over = TIME.ascent.climbOverhead;

test('a net climb: up at 110, down at 130, across at 90 px/s, the longer of the two on a diagonal, plus the grab and vault and half the landing', () => {
  const v = walkSpeed(MODEL_TYPICAL);
  near(netSeconds(ledge(0, 700, 100), ledge(0, 260, 200), MODEL_TYPICAL), 440 / NET.up + over + 100 / v, 'straight up');
  near(netSeconds(ledge(0, 260, 100), ledge(0, 650, 200), MODEL_TYPICAL), 390 / NET.down + over + 100 / v, 'straight down');
  near(netSeconds(ledge(0, 400, 100), ledge(460, 400, 200), MODEL_TYPICAL), 360 / NET.side + over + 100 / v, 'across');
  // (up 110 px and across 360 px at once: the across is the longer)
  near(netSeconds(ledge(0, 400, 100), ledge(460, 290, 200), MODEL_TYPICAL), 360 / NET.side + over + 100 / v, 'diagonal: the longer');
  assert.ok(netSeconds(ledge(0, 700, 100), ledge(0, 260, 200), MODEL_FAST) < netSeconds(ledge(0, 700, 100), ledge(0, 260, 200), MODEL_TYPICAL), 'the quick player grabs and walks quicker');
});

test("Dot's knots: ask, fly and pick (2.6 s; Easy 1.7 s), a far knot the slit's hold and through instead of the ask, a snag her free time", () => {
  const k = { x: 0, y: 0, x0: 0, x1: 10, ground: 0, releases: { kind: 'net', id: 1 } } as DotKnot;
  near(knotSeconds([k]), DOT_HELP.ask + DOT_HELP.fly + DOT_HELP.pick, 'a knot');
  near(knotSeconds([k]), 2.6, 'a knot, Normal');
  near(knotSeconds([k], true), 1.7, 'a knot, Easy');
  near(knotSeconds([{ ...k, from: { x: 0, y: 0 } }]), SLIT.hold + SLIT.through + DOT_HELP.fly + DOT_HELP.pick, 'a far knot through a slit');
  near(knotSeconds([{ ...k, from: { x: 0, y: 0 } }], true), SLIT_EASY.hold + SLIT_EASY.through + DOT_HELP_EASY.fly + DOT_HELP_EASY.pick, 'a far knot, Easy');
  near(knotSeconds([{ ...k, snag: true }]), 2.6 + DOT_HELP.free, 'a snag');
  near(knotSeconds([k, k, k]), 3 * 2.6, 'each knot');
  near(knotSeconds([]), 0, 'none');
});

function toy(): GeneratedStage {
  DIRECT_LEVELS[NET_KNOT_TOY] = { id: NET_KNOT_TOY, layouts: [{ normal: netKnotToyLayout('normal'), easy: netKnotToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(NET_KNOT_TOY), () => new RealPlay(NET_KNOT_TOY, 1).stage);
  } finally {
    delete DIRECT_LEVELS[NET_KNOT_TOY];
  }
}

test('4-51: its route up is climbed on the nets at net speed (480 px up from the floor to the ledge), not hopped', () => {
  const st = toy();
  assert.ok((st.nets ?? []).length >= 2, 'the toy hangs its nets');
  const r = playedRoute(st, MODEL_TYPICAL);
  assert.ok(r, 'a route to the exit');
  const rise = T.floor - T.ledge.y;
  // (the least the climb can cost: the rise at net speed, the grab and vault, half the landing walked)
  const least = rise / NET.up + over + (0.5 * (T.ledge.x1 - T.ledge.x0)) / walkSpeed(MODEL_TYPICAL);
  assert.ok(r!.seconds >= least, `the route takes ${r!.seconds.toFixed(2)} s, under a net climb's ${least.toFixed(2)} s`);
});

test("4-51: its knot costs his wait for Dot in the stage's time, Normal and Easy", () => {
  const st = toy();
  const knots = (st as { proto?: { w4?: { knots?: DotKnot[] } } }).proto?.w4?.knots ?? [];
  assert.equal(knots.length, 1, 'one knot');
  const normal = modelStage(st, MODEL_TYPICAL), easy = modelStage(st, { ...MODEL_TYPICAL, easy: true });
  // (Dot's own times, not the function under test: Normal 0.6 + 0.9 + 1.1, Easy 0.4 + 0.6 + 0.7)
  const wait = DOT_HELP.ask + DOT_HELP.fly + DOT_HELP.pick, waitEasy = DOT_HELP_EASY.ask + DOT_HELP_EASY.fly + DOT_HELP_EASY.pick;
  assert.ok(normal.special >= wait - 1e-9, `special ${normal.special.toFixed(2)} s holds the knot's ${wait.toFixed(2)} s`);
  near(normal.total - easy.total, wait - waitEasy, "Easy is quicker by Dot's quicker pick, and only that");
});

test("4-51: its time as played (climbTime.ts modelPlayed) holds the same knot wait as the time model, Normal and Easy", () => {
  // (ENG-45B: modelPlayed was route + fights and held no knot, so DIRECT-45's 4-5 read 145.3 s in the time model and 121.3 s as played,
  //  its 24 s of knots; the stageQuality growth check reads modelPlayed. Both now take stageTime.ts playedKnotSeconds)
  const st = toy();
  assert.ok(isLaidClimb(st), '4-51 is a laid climb, timed as played along its route');
  assert.equal(((st as { proto?: { w4?: { knots?: DotKnot[] } } }).proto?.w4?.knots ?? []).length, 1, 'one knot');
  const fights = st.enemies.reduce((a, e) => a + (e.type === 'eagle' ? 0 : MODEL_TYPICAL.fightGround), 0);
  // (Dot's own times, not the function under test: Normal 0.6 + 0.9 + 1.1 = 2.6 s, Easy 0.4 + 0.6 + 0.7 = 1.7 s)
  const cases = [
    { P: MODEL_TYPICAL, wait: DOT_HELP.ask + DOT_HELP.fly + DOT_HELP.pick, what: 'Normal', is: 2.6 },
    { P: { ...MODEL_TYPICAL, easy: true }, wait: DOT_HELP_EASY.ask + DOT_HELP_EASY.fly + DOT_HELP_EASY.pick, what: 'Easy', is: 1.7 },
  ];
  for (const { P, wait, what, is } of cases) {
    near(wait, is, `${what}: Dot's wait`);
    near(modelPlayed(st, P) - routeSeconds(st, P) - fights, wait, `${what}: as played, less the route and the fights, is the knot's wait`);
    near(modelPlayed(st, P), modelStage(st, P).total, `${what}: as played and the time model agree`);
  }
});
