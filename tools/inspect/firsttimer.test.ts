// npx tsx --test tools/inspect/firsttimer.test.ts
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  dotReport, edgesOf, firstHarms, firstTimer, flagsFor, flickHold, FirstTimerRun, FT_ADULT, FT_CHILD, FT_CHILD_EASY, FT_KID, FT_MIDDLE, FT_MIDDLE_EASY, gauss, LEVEL_REACH, peakStress, Progress, rng, SKILLS, SpotMemory, teaches,
  type Harm, type Shown, type Try,
} from './firsttimer.ts';
import type { Platform } from '../../src/game/types.ts';
import { PHYS } from '../../src/game/physics.ts';

const shown = (t0: number, t1: number | null, text: string, o: Partial<Shown> = {}): Shown => ({ key: `k:${text}`, text, kind: 'teach', source: 'engine', t0, t1, far: 0, near: 0, ...o });
const tryAt = (x: number, t0: number, ok: boolean, o: Partial<Try> = {}): Try => ({ x, y: 580, dir: 1, t0, t1: t0 + 0.6, kind: 'single', ok, hurt: !ok, running: true, hold: 0.15, ...o });

test('spot memory: a single jump that fails at a spot is followed by a double there; two falls back are a loop', () => {
  const m = new SpotMemory();
  assert.equal(m.plan(500, 580), 'single');
  m.result(500, 580, 'single', false);
  assert.equal(m.plan(530, 580), 'double', 'the same spot (within 60 px)');
  assert.equal(m.plan(700, 580), 'single', 'another spot');
  assert.equal(m.loops().length, 0);
  m.result(510, 580, 'double', false);
  assert.deepEqual(m.loops().map((l) => [l.n, l.doubles]), [[2, 1]]);
  // three deaths at one spot count too
  m.died(1500, 580);
  m.died(1520, 580);
  assert.ok(m.loops().some((l) => l.deaths === 2));
});

test('progress follows him along the route, never jumps to a far part of it, and finds him again after a respawn', () => {
  const pts = Array.from({ length: 101 }, (_, i) => ({ x: i * 24, y: 580 }));
  const pr = new Progress(pts);
  pr.relocate({ x: 0, y: 580 });
  assert.equal(pr.step({ x: 240, y: 580 }), true);
  assert.equal(pr.cur, 10);
  assert.equal(pr.step({ x: 240, y: 580 }), false, 'no further: no progress');
  pr.step({ x: 2400, y: 580 });
  assert.ok(pr.cur < 60, 'a point far ahead is not taken in one step');
  pr.relocate({ x: 48, y: 580 });
  assert.equal(pr.cur, 2);
  assert.ok(pr.best >= 10, 'the best so far is kept');
  assert.deepEqual(pr.target({ x: 48, y: 580 }), pts[6], 'heads for the first point over 90 px on');
});

test('after a fall, the way back up is found near him: a level point is taken only within LEVEL_REACH, else the plain nearest (ENG-285; 1-6 kid Normal layout 13 picked one 35,000 px on, BUILD-24b)', () => {
  // the route runs along a bank at y 580 over a pit floor at y 900 (no route point on it), and 35,000 px on drops to a low valley at y 900
  const pts = [...Array.from({ length: 101 }, (_, i) => ({ x: i * 24, y: 580 })), ...Array.from({ length: 20 }, (_, i) => ({ x: 37000 + i * 24, y: 900 }))];
  const pr = new Progress(pts);
  pr.relocate({ x: 1200, y: 900 }, true);
  assert.ok(Math.abs(pts[pr.cur].x - 1200) <= LEVEL_REACH, `fallen into the pit at x 1200: put at the route point x ${pts[pr.cur].x}, never the valley 35,000 px on`);
  assert.equal(pr.cur, 50, 'no level point near him: the plain nearest (the bank over him)');
  // a level point near him is still the one taken
  const near = [...pts, { x: 1500, y: 900 }];
  const pr2 = new Progress(near);
  pr2.relocate({ x: 1200, y: 900 }, true);
  assert.equal(near[pr2.cur].x, 1500, 'a point at his height 300 px on is taken');
});

test("the thumb: reaction and hold noise as the Gemini research's Stage B, never a flick under 2 frames", () => {
  const r = rng(7);
  const lag = Array.from({ length: 4000 }, () => gauss(r, FT_KID.thumb));
  const mean = lag.reduce((a, b) => a + b, 0) / lag.length;
  const sd = Math.sqrt(lag.reduce((a, b) => a + (b - mean) ** 2, 0) / lag.length);
  assert.ok(Math.abs(mean - 0.09) < 0.006 && Math.abs(sd - 0.065) < 0.006, `kid N(+90 ms, 65 ms): ${mean.toFixed(3)}, ${sd.toFixed(3)}`);
  const holds = Array.from({ length: 4000 }, () => flickHold(r, FT_KID));
  assert.ok(Math.min(...holds) >= 2 / 30 - 1e-9);
  const taps = holds.filter((h) => Math.abs(h - 2 / 30) < 1e-9).length / holds.length;
  assert.ok(taps > 0.06 && taps < 0.2, `about 8% cut to a tap (plus the low tail): ${taps.toFixed(3)}`);
  assert.ok(FT_ADULT.thumb[0] < FT_KID.thumb[0] && FT_ADULT.hold[1] < FT_KID.hold[1]);
});

test("Dot: repeats, lines too close (a warning may come at once), lines up 20 s+ with their thing out of reach, re-teaching, wordy lines", () => {
  const d = dotReport([
    shown(1, 5, 'Flick up to jump.'),
    shown(6, 10, 'Watch out!', { kind: 'danger' }),
    shown(8, 34, 'Flick up into the vine to grab it.', { far: 700, near: 80 }),
    shown(40, 44, 'Flick up to jump.', { doneBefore: true }),
    shown(60, 64, 'This is a very long line that has far more than ten words in it.', { kind: 'info' }),
  ], 100);
  assert.deepEqual(d.repeats.map((r) => [r.text, r.n]), [['Flick up to jump.', 2]]);
  assert.deepEqual(d.quick.map((q) => q.text), ['Flick up into the vine to grab it.'], 'the danger line 5 s after is allowed');
  assert.deepEqual(d.long.map((l) => [l.dur, l.outOfReach]), [[26, true]]);
  assert.deepEqual(d.reteach.map((l) => l.t), [40]);
  assert.equal(d.wordy.length, 1);
});

test('the first harm of each kind against the first tip that teaches it (on screen a reaction before it)', () => {
  const harms: Harm[] = [
    { kind: 'life', t: 1.3, x: 504, y: 640, cause: 'water', onScreen: null },
    { kind: 'hit', t: 30, x: 4000, y: 580, cause: 'foe:snake', onScreen: true },
    { kind: 'life', t: 40, x: 5000, y: 640, cause: 'water', onScreen: null },
  ];
  const lines = [shown(0.2, 3, "Gather flowers for the river king's crown!", { kind: 'goal' }), shown(20, 24, 'Tap to punch it before it gets close.', { topic: 'foe' }), shown(26, 30, 'Hop the lily pads.')];
  assert.equal(teaches('water', lines[0]), false, 'the goal line is not teaching');
  const f = firstHarms(harms, lines, 1);
  assert.deepEqual(f.map((h) => [h.cause, h.ok, h.tip?.t ?? null]), [['water', false, 26], ['foe:snake', true, 20]]);
});

test('the gates: survival per edge over the tries, and peak stress per burst before a rest', () => {
  const tries = [tryAt(500, 1, true), tryAt(510, 9, false), tryAt(520, 12, true), tryAt(900, 2, true), tryAt(905, 10, true), tryAt(910, 13, true)];
  const e = edgesOf(tries);
  assert.deepEqual(e.map((x) => [x.x, x.tries, x.sr]), [[500, 3, 0.67], [900, 3, 1]]);
  // the two edges 0.4 s apart are one burst on Normal (rest 1 s), two on Easy's 2 s? no: 1.6 - 0.4 < 2 too; both one burst
  const p = peakStress(e, 1);
  assert.equal(p.bursts, 1);
  assert.equal(p.peak, 0.33);
  assert.equal(peakStress(e, 0.2).bursts, 2);
});

test('in the real engine: a waist-high step is got over with a plain flick; a tall wall stops him and is reported with its height', () => {
  const ground = (x: number, w: number, y = 580): Platform => ({ id: 1, x, y, width: w, height: 90, type: 'solid' }) as Platform;
  const line = Array.from({ length: 160 }, (_, i) => ({ x: 100 + i * 24, y: 580 }));
  const play = (block: Platform) => {
    const run = new FirstTimerRun('1-1', 1, FT_ADULT, { route: line, cap: 16, rescueAfter: 1000 });
    run.sim.bare([ground(0, 4000), block]);
    run.sim.stand(100, 580);
    run.prog.relocate(run.sim.p);
    return run.play();
  };
  const step = play({ id: 2, x: 700, y: 520, width: 300, height: 60, type: 'solid' } as Platform);
  assert.ok(step.sim.p.x > 1000, `over the 60 px step (x ${Math.round(step.sim.p.x)})`);
  assert.ok(step.tries.length >= 1 && step.stuck.length === 0);
  const wall = play({ id: 2, x: 700, y: 250, width: 120, height: 330, type: 'solid' } as Platform);
  assert.ok(wall.stuck.length >= 1 && wall.stuck[0].x < 700, 'the 330 px wall stops him (and he is then put past it)');
  assert.ok(wall.stuck[0].step !== null && Math.abs(wall.stuck[0].step - 330) < 4, JSON.stringify(wall.stuck[0]));
  assert.ok(wall.loopsReport().some((l) => l.n >= 2 && l.doubles >= 1), 'he falls back, and tries a double after the first failure');
});

test("in the real engine: after a put-back the game's steer hold is not a wall; the adult runs up to the lip for his next jump (POLISH-9)", () => {
  // (a 255 px gap, 1-1's double test: a level put-back sets him 150 px back from the lip and the engine ignores his still-held thumb
  // for 0.35 s (engine.ts inputGrace). ADULT's stopReact 0.3 read that hold as a wall and jumped where he was set down, standing, until
  // rescued: 6 of 10 1-1 Normal layouts. Plant: drop `!graceHeld &&` from firsttimer.ts's blockedT and every seed below goes red)
  const ground = (id: number, x: number, w: number): Platform => ({ id, x, y: 580, width: w, height: 90, type: 'solid' }) as Platform;
  const line = Array.from({ length: 160 }, (_, i) => ({ x: 100 + i * 24, y: 580 }));
  for (const seed of [1, 2, 3, 4, 5]) {
    const run = new FirstTimerRun('1-1', seed, FT_ADULT, { route: line, cap: 30, rescueAfter: 1000 });
    run.sim.bare([ground(1, 0, 1000), ground(2, 1255, 3000)]);
    // (a fall out of the toy is a level put-back: 1-1 has them on both settings, gen2 softFalls)
    (run.sim as unknown as { e: { currentStage: { config: { levelHeight: number } } } }).e.currentStage.config.levelHeight = 700;
    run.sim.stand(700, 580);
    run.prog.relocate(run.sim.p);
    const r = run.play();
    const tries = r.tries.map((t) => `${t.kind}@${Math.round(t.x)}${t.running ? 'r' : 's'}${t.ok ? '+' : '-'}`).join(' ');
    assert.ok(r.softFalls.length >= 1, `seed ${seed}: he was put back at least once (${tries})`);
    assert.equal(r.rescues, 0, `seed ${seed}: never rescued (${tries})`);
    assert.ok(r.sim.p.x > 1300, `seed ${seed}: over the gap (x ${Math.round(r.sim.p.x)})`);
    for (const t of r.tries) assert.ok(t.x >= 1000 - FT_ADULT.edgeAim - 60 && t.running, `seed ${seed}: every jump from a run-up near the lip, never where he was set down (${tries})`);
  }
});

test('in the real engine: a log drifting his way across the lip is the floor his boarding hop is for: a single where a single comes down on it, never a double read past it to the next log (SKILLS.boardHop; RED with it off)', () => {
  // (SKILLS.boardLog has him wait at a bank's lip while a log his way is still mostly under it, then hop on. jumpFor skipped that log
  // (a piece starting behind the edge) and read the gap to the NEXT log: 2-2 child Normal seed 36 stood at the lip with log 79 under it,
  // took the 214 px to log 80 for a double, flew over 79 and came down in the water between them (x 20212; trace-27h.txt 9, ENG-27h).
  // Planted at the read itself: the toy is 2-2's lip, the bank's top at 600, the river's logs 28 px under it (river.ts LOG_DROP), each log
  // on its river's clock (driftX) where the platform stands at the bot's time 0)
  const bank = { id: 1, x: 0, y: 600, width: 1000, height: 90, type: 'solid' } as Platform;
  const log = (id: number, x: number, dir: 1 | -1 = 1) => ({
    id, x, y: 628, width: 200, height: 24, type: 'drift',
    drift: { x0: 1000, x1: 3000, dir, speed: 60, width: 200, baseY: 628, offset: (dir === 1 ? x - 800 : 3000 - x) / 60 },
  }) as unknown as Platform;
  const read = (under: Platform | null, on: boolean) => {
    const line = Array.from({ length: 160 }, (_, i) => ({ x: 100 + i * 24, y: 600 }));
    const run = new FirstTimerRun('1-1', 1, FT_CHILD, { route: line, cap: 1, rescueAfter: 1000 });
    run.sim.bare([bank, ...(under ? [under] : []), log(3, 1214)]);
    const was = SKILLS.boardHop;
    SKILLS.boardHop = on;
    try {
      return (run as unknown as { jumpFor(p: { x: number; y: number }, dir: 1, here: Platform): 'single' | 'double' }).jumpFor({ x: 970, y: 600 }, 1, bank);
    } finally {
      SKILLS.boardHop = was;
    }
  };
  // (a log 160 px past the lip, his single from a stand 30 px back comes down on it)
  assert.equal(read(log(2, 960), true), 'single', 'a log his way across the lip, a single comes down on it: a single');
  assert.equal(read(log(2, 960), false), 'double', 'RED: with SKILLS.boardHop off the gap to the next log (214 px) is read, a double');
  // (and nothing else moves. A log only 40 px past the lip: a single comes down past its front, in the water, so the gap read stands (2-2
  //  middle Normal seed 17 with log 79 75 px out: the double reached log 80). No log across the lip (none, one still all under the bank, one
  //  running back at him): the next log's gap, as before)
  for (const [under, why] of [[log(2, 840), 'a log only 40 px out'], [null, 'no log at the lip'], [log(2, 700), 'a log still all under the bank'], [log(2, 960, -1), 'a log running back at him']] as const) {
    assert.equal(read(under, true), 'double', `${why}: the 214 px to the next log is a double, with the skill on as off`);
    assert.equal(read(under, false), 'double', `${why}: (skill off)`);
  }
});

// (RETIRED 11-25, R-165.432 (the lead's ruling: a plant with no live case anywhere is retired with the search as evidence; the skill's code
//  stays; re-plant when a stage needs it; R-165.424 reviews whether it is still needed): the on-the-runs plant of SKILLS.boardHop (2-2
//  child Normal seed 36: no life lost within 3 s of a stand at a lip with a log his way across it, a life lost there with it off; the
//  middle Normal seed 17 check) has no live case. Searched on 36e8efe6f, every cast bot, both settings, boardHop on and off, this test's
//  own meet(): 2-2, 2-1, 2-4, 2-5 and 2-9 seeds 1-40 and 2-8's 8 river rolls (seeds 9, 14, 16, 18, 19, 22, 24, 26): 1872 rows, 858 with a
//  stand at such a lip, 0 where the skill holds; the lives lost after a stand are the same on and off on every row that ran off (2-7's
//  rivers all run back at him; 2-3 and 2-6 lay none). Search: reference/qa-reports/ENG-PLANT/data/t/board22.txt and data/u/board-*.txt. The
//  laid test above (the read itself, the toy lip) stays: it is the skill's plant)

test('in the real engine: a jump from a STAND over a laid pond reads the gap from where he stands, so a single that cannot carry his own ground to the lip and the pond is a double (SKILLS.fromTakeoff; RED with it off)', () => {
  // (re-planted by ENG-27j on its cause laid EXPLICITLY, the lead's ruling 11-21: the race plants it was first planted on (2-7's toy,
  //  post Normal seeds 4 and 5, ENG-27f) won without it once the merged ground took away the descent pools they stood on. The two
  //  misses, each laid here: (a) post Normal seed 5's middle stood 165 px before a 133 px safe pond and took a single, splashed back eight
  //  times (x 6591); (b) seed 4's stood 107 px back on a log with the bank 72 px past its front and took a single, came down on the log's
  //  end and walked off it into the water (x 2749). The bank's top at 600, a log 28 px under it (river.ts LOG_DROP), the water a river zone)
  const solid = (id: number, x: number, w: number, y = 600) => ({ id, x, y, width: w, height: 90, type: 'solid' }) as Platform;
  const log = (id: number, x: number) => ({
    id, x, y: 628, width: 240, height: 24, type: 'drift',
    drift: { x0: 0, x1: 6000, dir: 1, speed: 0.001, width: 240, baseY: 628, offset: (x + 240) / 0.001 },
  }) as unknown as Platform;
  const read = (pieces: Platform[], water: Array<[number, number]>, at: number, here: Platform, on: boolean, vx = 0) => {
    const line = Array.from({ length: 160 }, (_, i) => ({ x: 100 + i * 24, y: 600 }));
    const run = new FirstTimerRun('1-1', 1, FT_MIDDLE, { route: line, cap: 1, rescueAfter: 1000 });
    run.sim.bare(pieces);
    (run.sim.stage as unknown as { rivers: Array<{ x0: number; x1: number }> }).rivers = water.map(([x0, x1]) => ({ x0, x1 }));
    run.sim.stand(at, here.y);
    run.sim.p.vx = vx;
    const was = SKILLS.fromTakeoff;
    SKILLS.fromTakeoff = on;
    try {
      return (run as unknown as { jumpFor(p: { x: number; y: number }, dir: 1, here: Platform): 'single' | 'double' }).jumpFor({ x: at, y: here.y }, 1, here);
    } finally {
      SKILLS.fromTakeoff = was;
    }
  };
  // (a) the pond: the near bank ends at 1000, 133 px of safe water, the far bank at 1133; he stands 165 px before the lip
  const near = solid(1, 0, 1000), far = solid(2, 1133, 3000);
  assert.equal(read([near, far], [[1000, 1133]], 835, near, true), 'double', '(a) 165 px of his own ground and a 133 px pond from a stand: a double');
  assert.equal(read([near, far], [[1000, 1133]], 835, near, false), 'single', 'RED (a): with SKILLS.fromTakeoff off the 133 px gap alone is read, a single');
  // (b) the log: he stands on a log 107 px back from its front (x 1240), the bank 72 px past it (x 1312), water from the near bank on
  const lg = log(3, 1000), bank = solid(4, 1312, 3000);
  assert.equal(read([solid(1, 0, 900), lg, bank], [[900, 1312]], 1133, lg, true), 'double', '(b) 107 px of log and a 72 px gap to the bank from a stand: a double');
  assert.equal(read([solid(1, 0, 900), lg, bank], [[900, 1312]], 1133, lg, false), 'single', 'RED (b): with it off the 72 px gap alone is read, a single');
  // (and nothing else moves, the narrowing rule 28 found (ENG-27g): a RUNNING single (his own run carries it), a DRY pit the same width,
  //  and a run-up longer than a single carries (2-3: a stand 330 px before a 60 px pond) read the gap alone, a single, on as off)
  for (const on of [true, false]) {
    assert.equal(read([near, far], [[1000, 1133]], 835, near, on, 300), 'single', `running at the pond: a single (skill ${on ? 'on' : 'off'})`);
    assert.equal(read([near, far], [], 835, near, on), 'single', `a dry pit the same width: a single (skill ${on ? 'on' : 'off'})`);
    const far60 = solid(2, 1060, 3000);
    assert.equal(read([near, far60], [[1000, 1060]], 670, near, on), 'single', `a stand 330 px before a 60 px pond: a single (skill ${on ? 'on' : 'off'})`);
  }
});

test('the findings name the rule each breaks', () => {
  const base = { who: 'KID', setting: 'easy', seed: 1, end: 'shrine', time: 120, x: 9000, progress: 1, goal: null, opening: [], harms: [], perMin: { hits: 0, lives: 0 }, gameOvers: 0, firstHarm: [], stuck: [], loops: [], stops: { n: 0, firstJumpFailed: 0, heights: [] }, puzzles: [], rescues: 0, dot: dotReport([], 120), flags: [], tries: [], turns: { n: 0, lag: 0 }, backtrack: { route: 1, bot: 1 }, noRoute: false, frames: 0, ms: 0 } as const;
  const f = flagsFor({ ...base, holdOn: { hit: null, life: { kind: 'life', t: 1.3, x: 504, y: 640, cause: 'water', onScreen: null } }, stuck: [{ x: 600, y: 580, t: 10, dur: 9, what: 'a 60 px waist-high step ahead', step: 60, dip: null, puzzle: false, rescued: false }] } as never);
  assert.equal(f[0].rule, 'opening');
  assert.ok(f.some((x) => x.rule === 'plainWalk' && x.kind === 'stuck'));
});

test('set down at the same place three times, never getting further (a splash-back costs no life), is a loop: he is put past it', () => {
  // (ENG-CAGE: 2-3's sinking-pad pond set the kid Normal down at its near bank every 20 s to the 1200 s cap; each relocate wound his
  //  progress back, so the walk on to the pond counted as progress and no rescue came. Planted: before the rule this run reaches the cap
  //  at the pond's lip, set down every few seconds)
  const ground: Platform = { id: 1, x: 0, y: 580, width: 4000, height: 90, type: 'solid' } as Platform;
  const line = Array.from({ length: 160 }, (_, i) => ({ x: 100 + i * 24, y: 580 }));
  let downs = 0;
  const run = new FirstTimerRun('1-1', 1, FT_ADULT, {
    route: line, cap: 60, onFrame: (sim) => {
      // (the game's splash-back: reaching x 1500 he is set back down at x 1000, as a pond's near bank does)
      // (only as he walks in over the lip: the rescue puts him on at about x 1590, past it)
      if (sim.p.x > 1500 && sim.p.x < 1540 && downs < 12) {
        downs++;
        sim.stand(1000, 580);
      }
    },
  });
  run.sim.bare([ground]);
  run.sim.stand(100, 580);
  run.prog.relocate(run.sim.p);
  run.play();
  const loop = run.stuck.find((s) => /set down here \d+ times/.test(s.what));
  assert.ok(loop, `no set-down loop noted (set down ${downs} times): ${JSON.stringify(run.stuck)}`);
  assert.ok(run.rescues >= 1 && run.sim.p.x > 1700, `put past it: rescues ${run.rescues}, x ${Math.round(run.sim.p.x)}, set down ${downs} times`);
  assert.ok(downs <= 4, `set down ${downs} times before he was put past (three are a loop)`);
});

test('floorAt: a branch far under a high river is floor; a top in its water is not (R-165.390, the engine reads water by x AND y, river.ts riverAt)', () => {
  // (a climb stage: one river high up the stage (surface y 1239) and another at its foot (6348), their windows over the same x; the
  //  climb's branches between them stand in neither. Read by x alone, every branch under the high river's window was 'under the water':
  //  no floor under him or ahead, so he jumped 166 px short of a lip and ran off the next lip in the landing's beat, 2-6 kid N 32 and 34)
  const branch = (id: number, x: number, y: number, width: number) => ({ id, x, y, width, height: 24, type: 'solid' }) as unknown as Platform;
  const fake = {
    sim: { stage: { rivers: [{ x0: 681, x1: 1521, surfaceY: 1239 }, { x0: 766, x1: 1526, surfaceY: 6348 }] },
      platforms: [branch(1, 1333, 3738, 240), branch(2, 900, 1249, 200), branch(3, 900, 6000, 200)] },
    solid: () => true,
  };
  const floorAt = (x: number, y: number, down = 40) => (FirstTimerRun.prototype.floorAt as (this: unknown, x: number, y: number, down?: number) => Platform | null).call(fake, x, y, down);
  assert.equal(floorAt(1445, 3738)?.id, 1, 'a branch 2,500 px under the high river, over no water of its own, is floor');
  assert.equal(floorAt(1000, 1249), null, 'a top 10 px under the high river\'s surface is in its water: no floor');
  assert.equal(floorAt(1000, 6000)?.id, 3, 'a top over the low river\'s surface is floor');
});

test('on the run it was found on, 2-4 kid Easy seed 35: no jump off a drifting log comes down in the water (set down by the game before he stands again); the run-up judge counts the thumb travel still to run (c25; RED on c24: a run / pull-back / run flicker left his steer dropped, the judge pressed "held from now" and he flew on the carry alone)', () => {
  // (the real stage and bot, as castBots rolls them; read by what he meets, never where: every jump off a drifting log (on it, grounded,
  //  one frame; the next up at a jump's launch speed, PHYS.jumpV), and every set-down by the game (a step of 100 px or more in one frame,
  //  as FirstTimerRun reads one) before he stands on a floor again. RED on c24 2a2c44786 (ENG-PLANT REPORT, session 11): the run-up's
  //  jump off log #48; a walk-off after a landing is R-165.413's, not this)
  let flying = false, offs = 0, downs = 0, last: { x: number; y: number; on: boolean } | null = null;
  firstTimer('2-4', 35, { ...FT_KID, setting: 'easy' }, { cap: 180, dotSetting: true, onFrame: (sim) => {
    const e = (sim as unknown as { e: { player: { x: number; y: number; vy: number; grounded: boolean }; platforms: Platform[]; standingOnId: number | null } }).e;
    const p = e.player, here = e.platforms.find((q) => q.id === e.standingOnId);
    if (last && Math.hypot(p.x - last.x, p.y - last.y) >= 100 && flying) downs++;
    if (last?.on && !p.grounded && p.vy < -0.8 * PHYS.jumpV) { flying = true; offs++; } else if (p.grounded) flying = false;
    last = { x: p.x, y: p.y, on: p.grounded && !!here && here.type === 'drift' };
  } });
  assert.ok(offs >= 1, `he jumped off a drifting log (${offs})`);
  assert.equal(downs, 0, `no jump off a log came down in the water (${downs} of ${offs})`);
});

test('on the run it was found on, 2-1 child Easy seed 2: landing on a small log running his way (under 220 px), his middle on it, even inside his run-out of its front, he takes the pad pause and is never pulled back; his middle already past its front, no pause is started there (the pull-back, C11); the row ends at the shrine with no rescue (c23; RED on c22 52bcce623: the pull-back turned him on landing on a 200 px log 75 px from its front, his run-out 91, the pause and its draw skipped, and he was rescued at the back river)', () => {
  // (the real stage and bot, as castBots rolls them; read by what he meets, never where: a landing (the run's lastLand inside 0.1 s)
  //  grounded on a drifting log narrower than 220 px whose drift runs the way he landed moving; the pause is the run's padPause on that
  //  log. The proof of the RED half on c22 is in reference/qa-reports/ENG-PLANT/REPORT.md, ENG-PLANT-s)
  // (ONE rule with C11's kept pull-back (R-165.465, the lead's order), set by his middle: on the log, the pause (c23's #43, 75 px short
  //  of its front); past its front, no floor under his middle, the pull-back and no pause (a pause there is dropped by its own block the
  //  next frame, and the stand ran him off: 2-1 child Normal 20 on C10, hopJudged.test.ts 'a pull-back due ... is kept'). On C11 this
  //  run landed on #111 at 213.47 17 px past its front (pulled back, slid off, splashed back, shrine); C12 moves the run before it)
  const P = FirstTimerRun.prototype as unknown as { play: (this: unknown) => unknown };
  const play = P.play;
  let run: { t: number; lastLand: number; padPause: { id: number } | null; runOut: () => number } | null = null;
  P.play = function (this: unknown) { run = this as typeof run; return play.call(this); };
  const lands = new Map<number, { inside: boolean; past: boolean; pause: boolean }>();
  // (a landing is judged once, on its first grounded frame: 'the way he landed moving' is his speed THERE. ENG-PLANT-CI session 12: on
  //  CI-1 .. CI-15 he lands at 169.900 moving right (172 px/s) on #87, a log running LEFT at 70 px/s (against him); the next frame the
  //  log's carry put his speed at -75 and the read took it for a landing on a log running his way, 9 px 'past its front', no pause)
  const judged = new Set<number>();
  let r: ReturnType<typeof firstTimer>;
  try {
    r = firstTimer('2-1', 2, FT_CHILD_EASY, { cap: 1200, dotSetting: true, onFrame: (sim) => {
      const e = (sim as unknown as { e: { player: { x: number; vx: number; grounded: boolean }; platforms: Platform[]; standingOnId: number | null } }).e;
      const p = e.player, q = e.platforms.find((k) => k.id === e.standingOnId) as (Platform & { drift?: { dir: number } }) | undefined;
      if (!run || !p.grounded || !q || q.type !== 'drift' || !q.drift || q.width >= 220 || run.t - run.lastLand >= 0.1) return;
      const key = Math.round(run.lastLand * 30);
      let row = lands.get(key);
      if (!row) {
        if (judged.has(key)) return;
        judged.add(key);
        if (Math.sign(p.vx) !== q.drift.dir) return;
        const front = q.drift.dir > 0 ? q.x + q.width : q.x;
        row = { inside: q.drift.dir * (front - p.x) < run.runOut(), past: q.drift.dir * (p.x - front) > 0, pause: false };
        lands.set(key, row);
      }
      if (run.padPause?.id === q.id) row.pause = true;
    } });
  } finally {
    P.play = play;
  }
  const all = [...lands.values()];
  assert.ok(all.some((l) => l.inside && !l.past), `he landed on a small log running his way inside his run-out of its front, his middle on it (${JSON.stringify(all)})`);
  assert.deepEqual(all.filter((l) => !l.past && !l.pause), [], `every such landing with his middle on the log takes the pause (${all.length} landings)`);
  assert.deepEqual(all.filter((l) => l.past && l.pause), [], `no landing with his middle past the front starts a pause (${all.length} landings)`);
  assert.equal(r.end, 'shrine', `he reaches the shrine (${r.end})`);
  assert.equal(r.rescues, 0, `no rescue (${r.rescues})`);
});

test('on 2-4 child Normal, the first listed row with a run-up (found by the property, D151; first found on seed 8 before the ENG-QUIET rebuild): the run-up\'s jump (SKILLS.runUp: runPress passed at every lag, then the judged press) is held at least as long as runPress judged it; the row ends at the shrine with no rescue (c24; RED on c23 ccca3d305: flown at flickHold\'s draw, 0.065 / 0.093 / 0.114 s against the 0.16 judged, he peaked under the liana\'s foot and fell in, rescued)', () => {
  // (the real stage and bot, as castBots rolls them; read by what he does, never where: a run-up press is decide's judged single press
  //  in the frame whose last runPress was the direct one (from where he stands, s0 0) and passed; the next startJump inside 0.5 s is its
  //  jump, and this.jump.hold is what he flies. The proof of the RED half on c23 is in reference/qa-reports/ENG-PLANT/REPORT.md, ENG-PLANT-s)
  type Run = { t: number; pressJudged: boolean; sim: { p: { x: number } }; jump: { hold: number } | null };
  const P = FirstTimerRun.prototype as unknown as Record<'runPress' | 'decide' | 'startJump', (this: Run, ...a: unknown[]) => unknown>;
  const { runPress, decide, startJump } = P;
  let last: { t: number; direct: boolean; ok: boolean; hold: number } | null = null, judged: { t: number; hold: number } | null = null;
  const jumps: Array<{ t: number; judged: number; flown: number }> = [];
  P.runPress = function (...a) { const ok = runPress.apply(this, a) as boolean; last = { t: this.t, direct: a[2] === 0 && a[0] === (a[4] as { x: number }).x, ok, hold: a[9] as number }; return ok; };
  P.decide = function (...a) { if (this.pressJudged && a[1] === 'single' && a[2] === true && last && last.t === this.t && last.direct && last.ok) judged = { t: this.t, hold: last.hold }; return decide.apply(this, a); };
  P.startJump = function (...a) {
    const out = startJump.apply(this, a);
    if (judged && this.t - judged.t < 0.5 && this.jump) jumps.push({ t: +judged.t.toFixed(2), judged: judged.hold, flown: this.jump.hold });
    judged = null;
    return out;
  };
  // (the row is found by what he does, never pinned to a roll (D151): the first of 2-4's listed rows, in order, where he makes a run-up
  //  jump; a list rebuild that drops one row's run-up moves the test to the next row that has one, with the same assertions)
  let r: ReturnType<typeof firstTimer> | null = null, seed = 0;
  try {
    for (seed = 1; seed <= 20 && !jumps.length; seed++) {
      last = null;
      judged = null;
      r = firstTimer('2-4', seed, FT_CHILD, { cap: 1200, dotSetting: true });
    }
  } finally {
    Object.assign(P, { runPress, decide, startJump });
  }
  assert.ok(jumps.length >= 1 && r, 'he made a run-up jump on one of 2-4\'s first 20 listed rows');
  assert.deepEqual(jumps.filter((j) => j.flown < j.judged - 1e-9), [], `every run-up jump held at least as judged (seed ${seed - 1}: ${JSON.stringify(jumps)})`);
  assert.equal(r.end, 'shrine', `he reaches the shrine (seed ${seed - 1}: ${r.end})`);
  assert.equal(r.rescues, 0, `no rescue (seed ${seed - 1}: ${r.rescues})`);
});

test('in the real engine, laid: a log drifting his way still mostly under the bank\'s lip when he comes at it at full run is boarded by a hop, not run onto: no life lost before he has stood 3 s on a log (SKILLS.boardLog; RED with it off: he runs off the lip onto it and off its front into the water; pacerLay\'s home Easy seed 1 plant laid explicitly)', () => {
  // (pacerLay.test.ts's boardLog race (home Easy seed 1, the careful middle player) lost its RED half when the merged ground moved its
  //  lips; its cause is laid here, as fromTakeoff's was (af127d21e). The bank's top at 600 to the lip at x 1000, a river 1000-2400 (a full
  //  RiverZone on the stage: surfaceY, dir, speed; the ride wait's floatAt reads it, the bare {x0, x1} first toy fell on and off alike,
  //  af127d21e), its 240 px logs 28 px under the lip (river.ts LOG_DROP) on its clock, 420 px apart, the far bank past it. He runs from
  //  x 100. A log's front at x f0 at time 0: at 725 and 750 the log is 0-120 px past the lip as he comes to it (checked below), the
  //  plant's shape (64 px out of 240); from 800 to 950 it is past the lip or clear of it, the read is the same on as off)
  const bank = { id: 1, x: 0, y: 600, width: 1000, height: 90, type: 'solid' } as Platform;
  const far = { id: 9, x: 2400, y: 600, width: 3000, height: 90, type: 'solid' } as Platform;
  const log = (id: number, front: number) => ({ id, x: front - 240, y: 628, width: 240, height: 24, type: 'drift',
    drift: { x0: 1000, x1: 2400, dir: 1, speed: 60, width: 240, baseY: 628, offset: (front - 1000) / 60 } }) as unknown as Platform;
  const go = (on: boolean, f0: number) => {
    const line = Array.from({ length: 200 }, (_, i) => ({ x: 100 + i * 24, y: 600 }));
    let lives0: number | null = null, lost = 0, onLog: number | null = null, past: number | null = null;
    const run = new FirstTimerRun('1-1', 1, FT_MIDDLE_EASY, { route: line, cap: 20, rescueAfter: 1000, onFrame: (sim) => {
      const e = (sim as unknown as { e: { player: { x: number; grounded: boolean }; lives: number; platforms: Platform[]; standingOnId: number | null } }).e;
      const p = e.player, q = e.platforms.find((k) => k.id === e.standingOnId);
      if (past === null && p.x >= 940) { const under = e.platforms.filter((k) => k.type === 'drift' && k.x < 1000).map((k) => k.x + k.width - 1000); past = under.length ? Math.max(...under) : -1; }
      lives0 ??= e.lives;
      if (onLog !== null && run.t - onLog >= 3) return;
      if (e.lives < lives0) { lost += lives0 - e.lives; lives0 = e.lives; }
      if (onLog === null && p.grounded && q?.type === 'drift') onLog = run.t;
    } });
    run.sim.bare([bank, log(2, f0), log(3, f0 - 420), log(4, f0 - 840), far]);
    const st = (run.sim as unknown as { e: { currentStage: { config: { levelHeight: number }; rivers: unknown[] } } }).e.currentStage;
    st.config.levelHeight = 760;
    st.rivers = [{ x0: 1000, x1: 2400, surfaceY: 640, dir: 1, speed: 60 }];
    run.sim.stand(100, 600);
    run.prog.relocate(run.sim.p);
    const was = SKILLS.boardLog;
    SKILLS.boardLog = on;
    try {
      run.play();
    } finally {
      SKILLS.boardLog = was;
    }
    return { lost, boarded: onLog !== null, past };
  };
  for (const f0 of [725, 750]) {
    const a = go(true, f0), b = go(false, f0);
    assert.ok(a.past !== null && a.past > 0 && a.past < 120 && b.past === a.past, `front ${f0}: a log 0-120 px past the lip (of 240) as he comes to it (${a.past}, ${b.past})`);
    assert.ok(a.boarded && a.lost === 0, `front ${f0}: boarded with no life lost (${JSON.stringify(a)})`);
    assert.ok(b.lost >= 1, `RED: front ${f0}, with SKILLS.boardLog off he runs onto it and into the water (${JSON.stringify(b)})`);
  }
  for (let f0 = 800; f0 <= 950; f0 += 50) {
    const a = go(true, f0), b = go(false, f0);
    assert.ok(a.boarded && a.lost === 0 && b.boarded && b.lost === 0, `front ${f0}: no log under the lip, boarded with no life lost on as off (${JSON.stringify([a, b])})`);
  }
});

// THE SAVE HE BRINGS (ENG-46A fault job, 12-17: castBots 4-6 0/360, every bot stuck in a basin with the way on 100 px up): the leaf is
// taught on 4-2 (its own line); 4-6 never says "leaf", and a bot that only learns from a line on its screen never held it there, so it
// never rode a wake or held a lift. A player plays a world in order: a move an earlier stage of his world taught is his from the start
test('a move an earlier stage of his world taught is his from the start; the stage that teaches it learns it from its own line', () => {
  for (const who of [FT_ADULT, FT_CHILD_EASY]) {
    assert.ok(new FirstTimerRun('4-6', 1, who).knows('glide'), `${who.name}/${who.setting}: on 4-6 he holds the leaf 4-2 taught from the start`);
    assert.ok(new FirstTimerRun('4-3', 1, who).knows('glide'), `${who.name}/${who.setting}: and on 4-3, the stage after the one that taught it`);
    assert.ok(!new FirstTimerRun('4-2', 1, who).knows('glide'), `${who.name}/${who.setting}: on 4-2 nothing before it taught the leaf: its own line does`);
    assert.ok(!new FirstTimerRun('1-1', 1, who).knows('glide'), `${who.name}/${who.setting}: a world's first stage brings nothing`);
    assert.ok(!new FirstTimerRun('4-6', 1, who, { knows: [] }).knows('glide'), `${who.name}/${who.setting}: a run told what he knows knows exactly that`);
  }
});

// RIDE HIS OWN WAKE (ENG-46A fault job, 12-17: 4-6's wall rides, every bot carried up the first basin's wake and steered out of it, back
// down into the basin): with two wakes blowing at once, a far one listed first, he keeps over the middle of the one that holds him
test('riding a wake while another blows far off, he keeps over the middle of his own', () => {
  const run = new FirstTimerRun('4-6', 1, FT_ADULT) as unknown as { sim: { p: Record<string, unknown> }; diveSight: () => unknown; wakeSteer: (o: Record<string, boolean>) => void };
  const row = (x0: number) => ({ from: { x: x0 + 100, y: 3000 }, to: { x: x0 + 100, y: 3960 }, width: 110, period: 9, offset: 0, tell: 1.6, dive: 1, wake: { x0, x1: x0 + 200, top: 3500, bottom: 4000, time: 3.8 } });
  const rows = [row(1000), row(5000)];
  const inCol = (k: number, x: number, y: number) => y >= rows[k].wake.top && y <= rows[k].wake.bottom && x >= rows[k].wake.x0 && x <= rows[k].wake.x1;
  run.diveSight = () => ({
    rows, phase: () => ({ phase: 'wake', u: 0.3, since: 1 }),
    lifts: (x: number, y: number) => inCol(0, x, y) || inCol(1, x, y),
    wakeMiddle: (k: number) => (rows[k].wake.x0 + rows[k].wake.x1) / 2,
  });
  for (const [x, dir] of [[5030, 'right'], [5170, 'left']] as const) {
    Object.assign(run.sim.p, { x, y: 3800, vx: 0, vy: -240, grounded: false, climbing: false });
    const out: Record<string, boolean> = {};
    run.wakeSteer(out);
    assert.ok(out[dir] && !out[dir === 'right' ? 'left' : 'right'], `at x ${x} in the wake at 5000-5200 he steers ${dir}, to its middle (not to the far wake's): ${JSON.stringify(out)}`);
  }
});

// WAITING FOR HER IS NO STALL (ENG-46A fault job D, the lead 12-17: 6 of 360 tier-bot runs on 4-6 were put forward at a ride's lip,
// 'nothing in the way the bot can see', while they waited on purpose for her next blow): standing at a ride for her next blow holds the
// stuck clock, for one of her cycles from when he began; a ride no blow lets him take in that long is a stall again
test('waiting at a ride for her next blow holds the stuck clock, for one of her cycles', () => {
  const run = new FirstTimerRun('4-6', 1, FT_CHILD) as unknown as {
    sim: { p: Record<string, unknown>; t: number }; e: Record<string, unknown>; diveWaiting?: boolean;
    diveSight: () => unknown; diveStep: (p: unknown) => unknown;
  };
  const row = { from: { x: 9000, y: 3000 }, to: { x: 9000, y: 3960 }, width: 110, period: 9, offset: 0, tell: 1.6, dive: 1, wake: { x0: 5000, x1: 5200, top: 3400, bottom: 4000, time: 3.8 } };
  run.diveSight = () => ({ rows: [row], phase: () => ({ phase: 'quiet', u: 0, since: 0 }), lifts: () => false, wakeMiddle: () => 5100 });
  Object.assign(run.sim.p, { x: 5100, y: 4000, vx: 0, vy: 0, grounded: true, climbing: false });
  run.e.standingOnId = -1;
  const at = (t: number) => { Object.defineProperty(run.sim, 't', { value: t, configurable: true, writable: true }); (run as { diveWaiting: boolean }).diveWaiting = false; assert.ok(run.diveStep(run.sim.p), `${t} s: he waits at its foot`); return run.diveWaiting; };
  assert.equal(at(100), true, 'he has just begun to wait: a wait');
  assert.equal(at(100 + 9 + 1.6 + 1 - 0.1), true, 'within one of her cycles: still a wait');
  assert.equal(at(100 + 9 + 1.6 + 1 + 0.5), false, 'past one cycle with no blow he can take: a stall');
});

// RIDE HER WAKE FROM FLAT GROUND (ENG-46B, 12-17: 4-6's second crosswind, kid and adult 0/40 on both settings, every run to the cap):
// his ground runs on to the basin as two floors end to end (a shelf, then the ground), and the check links the first floor to her wake.
// The way rose from that floor's end in a straight line 420 px short of the lip, and diveStep read his way from a point of it in the air:
// over him, then behind him once he walked on under it, so he walked back from the lip each time her wake began.
// The toy: 4-93's crosswind with its low path laid as two floors at one height (`split`); 4-6 itself, kid Normal seed 1
const FLAT_SPLIT = 1080;
test('a ride from flat ground laid as two floors: the way goes in from the lip, and kid and adult ride her wake on both settings', async () => {
  await import('../../src/game/headlessDom.ts');
  const { withFixtureConfig, RealPlay } = await import('../../src/game/realPlay.ts');
  const { DIRECT_LEVELS } = await import('../../src/game/direct/registry.ts');
  const { threadFixtureLevel } = await import('../../src/game/threadFixtureStage.ts');
  const { crossToyLayout, DIVE_CROSS_TOY, CROSS_ROW } = await import('../../src/game/direct/diveHarness.ts');
  const { findRoute } = await import('./route.ts');
  const { castRun } = await import('./castBots.ts');
  const id = DIVE_CROSS_TOY;
  const flat = (s: 'normal' | 'easy') => {
    const L = crossToyLayout(s), a = L.beats[0], f0 = a.floors![0];
    a.floors = [{ ...f0, x1: FLAT_SPLIT }, { ...f0, x0: FLAT_SPLIT }, ...a.floors!.slice(1)];
    return L;
  };
  const was = DIRECT_LEVELS[id];
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: flat('normal'), easy: flat('easy') }] };
  try {
    withFixtureConfig(threadFixtureLevel(id), () => {
      const st = new RealPlay(id, 1).stage;
      assert.equal(st.platforms.filter((q) => q.y === CROSS_ROW.low && q.type === 'solid').length, 2, 'the toy: the low path is two floors at one height');
      const ride = findRoute(st).segs.find((g) => g.kind === 'draft');
      assert.ok(ride, 'the route rides the wake');
      assert.equal(Math.round(ride!.x0), CROSS_ROW.basin0, `the ride goes in from the lip (x ${CROSS_ROW.basin0}), not from the first floor's end (${FLAT_SPLIT}): ${JSON.stringify(ride)}`);
      for (const bot of ['kid', 'adult']) for (const setting of ['normal', 'easy'] as const) {
        const r = castRun(bot, setting, id, 1);
        assert.ok(r.pass, `${bot} ${setting}: to the shrine with no rescue: end ${r.end}, ${r.time.toFixed(1)} s, rescues ${r.rescues}, stuck ${JSON.stringify(r.stuck)}`);
      }
    });
  } finally {
    if (was) DIRECT_LEVELS[id] = was; else delete DIRECT_LEVELS[id];
  }
});

test('4-6 in the real engine: the kid on Normal, seed 1, rides the second crosswind from its ground, and the twist from its lip, to the shrine', async () => {
  await import('../../src/game/headlessDom.ts');
  // (4-6's second crosswind as level46.ts lays it: the ground on to the lip, her wake in the basin past it, the far shelf from SHELF.x0:
  //  he stands on it with no rescue and no life lost. Then the twist: let go, down its basin, back up its vine, and in again from its lip
  //  (ENG-46B (2)): to the shrine with no rescue, the cast's own pass)
  const SHELF = { x0: 13580, x1: 14380, y: 3240 }, WAKE = { x0: 13320, x1: 13480 };
  let at: { t: number; rescues: number; lives: number } | null = null, lives0 = -1;
  const r = firstTimer('4-6', 1, { ...FT_KID, setting: 'normal' }, { cap: 400, dotSetting: true, onFrame: (sim, bot) => {
    const b = bot as unknown as { t: number; rescues: number; diveSight: () => { rows: Array<{ wake: { x0: number; x1: number } }> } }, e = sim.e as unknown as { lives: number };
    if (lives0 < 0) {
      lives0 = e.lives;
      assert.ok(sim.platforms.some((q) => q.x === SHELF.x0 && q.x + q.width === SHELF.x1 && q.y === SHELF.y), "4-6's second crosswind's far shelf is where this test reads it");
      assert.ok(b.diveSight().rows.some((d) => d.wake.x0 === WAKE.x0 && d.wake.x1 === WAKE.x1), 'and her wake under it');
    }
    if (!at && sim.p.grounded && sim.p.y === SHELF.y && sim.p.x >= SHELF.x0 && sim.p.x <= SHELF.x1) at = { t: b.t, rescues: b.rescues, lives: lives0 - e.lives };
  } });
  assert.ok(at, `he stands on the far shelf (${SHELF.x0}-${SHELF.x1} at y ${SHELF.y}): end ${r.end} at ${r.time.toFixed(1)} s, stuck ${JSON.stringify(r.stuck)}`);
  assert.deepEqual({ rescues: at!.rescues, lives: at!.lives }, { rescues: 0, lives: 0 }, `there with no rescue and no life lost (at ${at!.t.toFixed(1)} s)`);
  assert.ok(r.end === 'shrine' && r.rescues === 0, `on to the shrine with no rescue: end ${r.end} at ${r.time.toFixed(1)} s, rescues ${r.rescues}, stuck ${JSON.stringify(r.stuck)}`);
});

// diveStep's way along the floor, the route's point in the air over him or just behind him: the way the route runs on from it (ENG-46B)
test('waiting on the flat for her wake, with the way on a line up in the air over and behind him, he goes on to the lip as it blows', () => {
  const run = new FirstTimerRun('4-6', 1, FT_KID) as unknown as {
    sim: { p: Record<string, unknown>; platforms: Platform[] }; e: Record<string, unknown>; prog: Progress;
    diveSight: () => unknown; diveStep: (p: unknown) => Record<string, boolean> | null;
  };
  // (the ground 4000-4420 at y 1000; the basin past it; the wake 4460-4620 from the basin floor 1100 to 500, blowing, just begun)
  const row = { from: { x: 4540, y: 0 }, to: { x: 4540, y: 1060 }, width: 110, period: 10, offset: 0, tell: 1.6, dive: 1, wake: { x0: 4460, x1: 4620, top: 500, bottom: 1100, time: 3.8 } };
  run.diveSight = () => ({ rows: [row], phase: () => ({ phase: 'wake', u: 0.02, since: 0 }), lifts: () => false, wakeMiddle: () => 4540 });
  const ground = { id: 9001, x: 4000, y: 1000, width: 420, height: 40, type: 'solid' } as unknown as Platform;
  run.sim.platforms.push(ground);
  run.e.standingOnId = ground.id;
  // (the way: along the ground to 4000, then a straight line up from there to the wake's top over the column, then on to the far shelf)
  const pts = [...Array.from({ length: 11 }, (_, i) => ({ x: 3760 + i * 24, y: 1000 })), ...Array.from({ length: 29 }, (_, i) => ({ x: 4000 + (i + 1) * 16, y: 1000 - (i + 1) * 16 })), { x: 4560, y: 520 }, { x: 4700, y: 600 }];
  (run as unknown as { prog: Progress }).prog = new Progress(pts);
  for (const x of [4170, 4240, 4300]) {
    Object.assign(run.sim.p, { x, y: 1000, vx: 0, vy: 0, grounded: true, climbing: false });
    run.prog.step(run.sim.p as never);
    const tgt = run.prog.target(run.sim.p as never)!;
    const out = run.diveStep(run.sim.p);
    assert.ok(out && out.right && !out.left, `at x ${x} (the point he heads for ${Math.round(tgt.x)},${Math.round(tgt.y)}, over or behind him) her wake blows: he goes right, to the lip: ${JSON.stringify(out)}`);
  }
});

// JUMPED IN FROM STANDING AT THE LIP (ENG-46B (2), the lead 12-17: 4-6's twist, after a let-go and the climb back up its basin's vine, kid
// Normal seeds 1, 14, 19, 39 rescued): his route rises straight over the lip, so in the air his steer stood and he came down on the lip,
// short of her column, every blow. Jumped in for a blowing wake, he steers for its column until it holds him
test('jumping into her blowing wake from standing at its lip, in the air he steers for its column, not straight up', () => {
  const run = new FirstTimerRun('4-6', 1, FT_KID) as unknown as {
    sim: { p: Record<string, unknown>; platforms: Platform[] }; e: Record<string, unknown>; prog: Progress;
    diveSight: () => unknown; diveStep: (p: unknown) => Record<string, boolean> | null; wakeSteer: (o: Record<string, boolean>) => void;
  };
  // (the lip: a ledge 4000-4400 at y 1000; her wake 4440-4620 from the basin floor 1100 up to 300, blowing, just begun)
  const row = { from: { x: 4530, y: 0 }, to: { x: 4530, y: 1060 }, width: 110, period: 13, offset: 0, tell: 1.6, dive: 1, wake: { x0: 4440, x1: 4620, top: 300, bottom: 1100, time: 5.4 } };
  const inCol = (x: number, y: number) => x >= 4440 && x <= 4620 && y >= 300 && y <= 1100;
  run.diveSight = () => ({ rows: [row], phase: () => ({ phase: 'wake', u: 0.02, since: 0 }), lifts: inCol, wakeMiddle: () => 4530 });
  const lip = { id: 9002, x: 4000, y: 1000, width: 400, height: 40, type: 'solid' } as unknown as Platform;
  run.sim.platforms.push(lip);
  run.e.standingOnId = lip.id;
  // (the way: along the ledge to the lip, straight up over it to the wake's top, then on)
  (run as unknown as { prog: Progress }).prog = new Progress([...Array.from({ length: 9 }, (_, i) => ({ x: 4200 + i * 25, y: 1000 })), ...Array.from({ length: 28 }, (_, i) => ({ x: 4400 + i, y: 1000 - (i + 1) * 25 })), { x: 4530, y: 336 }, { x: 4700, y: 400 }]);
  Object.assign(run.sim.p, { x: 4385, y: 1000, vx: 0, vy: 0, grounded: true, climbing: false });
  run.prog.step(run.sim.p as never);
  const jump = run.diveStep(run.sim.p);
  assert.ok(jump?.jump && jump.press, `standing at the lip as her wake blows, he jumps in: ${JSON.stringify(jump)}`);
  // (in the air a moment later, over the lip, short of her column, the leaf not open: whatever his route said, he steers for the column)
  Object.assign(run.sim.p, { x: 4400, y: 900, vx: 0, vy: -300, grounded: false });
  for (const was of [{}, { left: true }]) {
    const out: Record<string, boolean> = { ...was };
    run.wakeSteer(out);
    assert.ok(out.right && !out.left, `in the air at x 4400 (her column 4440-4620) he steers right, for it: ${JSON.stringify(out)}`);
  }
});

// A KNOWN LEAF OVER A PLAIN STEP DOWN (ENG-BOTLEAF, REL-45 12-19: on 4-5, once taughtBefore gave the bots 4-2's leaf and the grab, every
// tier but the kid was rescued at both its walk-off steps, 380 and 400 px down, castBots adult Normal seeds 1-4 0/4). overDeep's hold fired
// the frame he left the lip; the leaf's press came inside the engine's coyote time, a full jump UP; he glided out past the route's line
// down the wall, steered back for it and grabbed the ledge he had left, again and again. Walked off onto a floor that carries his way on,
// he falls onto it as a player does; a gap whose floor is a pit's (not on his route) keeps the leaf. The toy is those two steps' shape (a
// 300 px floor between them), no stage's layout. Plant: SKILLS.leafStepOff off, he stands on the ledge, "the way on is 143 px down"
test('in the real engine: told of the leaf and the grab, he walks off two steps (380, 400 px) onto the floors his way goes on along, never jumps back up to the ledge (SKILLS.leafStepOff; RED with it off)', () => {
  const floor = (id: number, x: number, w: number, y: number): Platform => ({ id, x, y, width: w, height: 2000, type: 'solid' }) as Platform;
  const down = (x: number, y0: number, y1: number) => Array.from({ length: 16 }, (_, i) => ({ x, y: y0 + ((i + 1) * (y1 - y0)) / 16 }));
  const along = (x0: number, x1: number, y: number) => {
    const n = Math.round((x1 - x0) / 24);
    return Array.from({ length: n }, (_, i) => ({ x: x0 + ((i + 1) * (x1 - x0)) / n, y }));
  };
  // (the ledge 0-1000 at y 600; a floor 1000-1300 380 px under it; the floor on from 1300, 400 px under that; the way: along, straight
  //  down each wall, along)
  const line = [{ x: 100, y: 600 }, ...along(100, 1000, 600), ...down(1000, 600, 980), ...along(1000, 1300, 980), ...down(1300, 980, 1380), ...along(1300, 3000, 1380)];
  const play = (on: boolean, who: typeof FT_ADULT) => {
    const was = SKILLS.leafStepOff;
    SKILLS.leafStepOff = on;
    try {
      const run = new FirstTimerRun('4-5', 1, who, { route: line, cap: 20, rescueAfter: 1000, knows: ['glide', 'grab'] });
      assert.ok(run.knows('glide'), 'told of the leaf');
      run.sim.bare([floor(1, 0, 1000, 600), floor(2, 1000, 300, 980), floor(3, 1300, 2700, 1380)]);
      run.sim.stand(300, 600);
      run.prog.relocate(run.sim.p);
      const r = run.play();
      return { r, x: Math.round(r.sim.p.x), y: Math.round(r.sim.p.y), lip: r.stuck.filter((s) => s.x < 1400) };
    } finally {
      SKILLS.leafStepOff = was;
    }
  };
  for (const who of [FT_ADULT, FT_MIDDLE, FT_CHILD_EASY]) {
    const a = play(true, who);
    // (well past the second step by the cap; the route ends at x 3000)
    assert.ok(a.y === 1380 && a.x > 1800, `${who.name}/${who.setting}: down both steps and on along the floor (at ${a.x},${a.y}, stuck ${JSON.stringify(a.r.stuck)})`);
    assert.deepEqual(a.lip, [], `${who.name}/${who.setting}: never stuck at a lip`);
  }
  const b = play(false, FT_ADULT);
  assert.ok(b.y === 600 && b.lip.length > 0, `RED: with SKILLS.leafStepOff off the leaf's press at the lip jumps him back up to it (at ${b.x},${b.y}, stuck ${JSON.stringify(b.r.stuck)})`);
});

// A STAND NO BLOW CAN CARRY HIM FROM (ENG-BOTLEAF, 4-6 middle Normal seed 3 once the leaf rule moved its timing: he stopped 256 px from
// his floor's end (DIVE_SKILL.stop 260) for a wake whose 970 px rise, with the walk to the lip's cost, needs 5.37 s of a 5.4 s blow, first
// seen at 5.367 s left; he stood to the rescue). From such a stand he walks on toward the lip; from one a whole blow carries him he waits.
// Plant: SKILLS.diveStand off, he stands still
test('waiting for her wake where not even a whole blow would carry him up, he walks on toward the lip (SKILLS.diveStand; RED with it off)', () => {
  const run = new FirstTimerRun('4-6', 1, FT_MIDDLE) as unknown as {
    sim: { p: Record<string, unknown>; platforms: Platform[] }; e: Record<string, unknown>; prog: Progress;
    diveSight: () => unknown; diveStep: (p: unknown) => Record<string, boolean> | null;
  };
  // (his floor 4000-4600 at y 1000; her wake's column 4640-4820 from the floor past it (1100) up to 30, blowing 5.4 s, quiet now; her line
  //  far off his way)
  const row = { from: { x: 4730, y: -2000 }, to: { x: 4730, y: -1500 }, width: 110, period: 13, offset: 0, tell: 1.6, dive: 1, wake: { x0: 4640, x1: 4820, top: 30, bottom: 1100, time: 5.4 } };
  run.diveSight = () => ({ rows: [row], phase: () => ({ phase: 'quiet', u: 0, since: 1 }), lifts: () => false, wakeMiddle: () => 4730 });
  const ground = { id: 9003, x: 4000, y: 1000, width: 600, height: 40, type: 'solid' } as unknown as Platform;
  run.sim.platforms.push(ground);
  run.e.standingOnId = ground.id;
  (run as unknown as { prog: Progress }).prog = new Progress([...Array.from({ length: 25 }, (_, i) => ({ x: 4000 + i * 25, y: 1000 })), { x: 4730, y: 60 }, { x: 4900, y: 60 }]);
  const at = (x: number, on: boolean) => {
    const was = SKILLS.diveStand;
    SKILLS.diveStand = on;
    try {
      Object.assign(run.sim.p, { x, y: 1000, vx: 0, vy: 0, grounded: true, climbing: false });
      run.prog.step(run.sim.p as never);
      return run.diveStep(run.sim.p);
    } finally {
      SKILLS.diveStand = was;
    }
  };
  // (970 px of rise: 970 / 240 + 0.5 = 4.54 s, plus (end - 90) / 200 to walk to the lip; at 256 px from the end, 5.37 s of a 5.4 s blow)
  const far = at(4344, true);
  assert.ok(far && far.right && !far.left, `256 px from his floor's end, where no whole blow is enough, he walks on to the lip: ${JSON.stringify(far)}`);
  const near = at(4500, true);
  assert.deepEqual(near, {}, `100 px from it, where a whole blow is enough, he waits for it: ${JSON.stringify(near)}`);
  const red = at(4344, false);
  assert.deepEqual(red, {}, `RED: with SKILLS.diveStand off he stands 256 px back for good: ${JSON.stringify(red)}`);
});
