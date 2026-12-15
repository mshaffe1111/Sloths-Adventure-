// npx tsx --test src/game/thread.test.ts
/**
 * The GLOWWORM THREAD (W3-KIT K3; thread.ts, footBeat.ts, pieces/threadPiece.ts, direct/lay.ts) on its TOY ROW (threadFixtureStage.ts),
 * the real engine, Normal and Easy:
 *   - the swing: on a handed beat (a stage clock, a creature's footfalls) it rocks while the beat walks and is DEAD STILL in the stop,
 *     counted frame by frame; a rumble flashes it; a writer's reset is no swing;
 *   - the climb: a thread laid `climb` is a climbing vine, taken and climbed through the game's own InputEngine, both settings;
 *   - the fuse: the front runs out at its set speed, each thread lit in turn, a `needsLight` thread not takeable until all of it is lit,
 *     Easy never later; what he woke stays awake over a respawn; a lit thread opens its own light in the dark;
 *   - the bots: they climb the lit thread as a vine and WAIT (standing) behind a fuse front that has not reached the dark one.
 * (in src/game so the CI's test list runs it: ciTests.test.ts)
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout, type Setting } from './direct/lay.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { BeatReader, footBeat, resetFootBeat } from './footBeat.ts';
import {
  THREAD, THREAD_SWING, checkThreads, fuseReach, fuseSpeed, lightFuse, newSway, swayKick, swayStep, threadDx, threadHang, threadKnots, threadLitAfter, threadSpan,
  threadWorms, vineOfThread, type Fuse, type Thread,
} from './thread.ts';
import type { ThreadPiece } from './pieces/threadPiece.ts';
import { PIECE_KINDS } from './pieces/index.ts';
import { THREAD_FIXTURE_ID, TOY_FUSE, TOY_STEPS, TOY_X, TOY_Y, threadFixtureConfig, threadFixtureFor, threadFixtureLevel, threadToyLayout } from './threadFixtureStage.ts';
import { generateStage } from './stageGenerator.ts';
import { validateStage } from './levelCheck.ts';
import { generateAllLevels } from './worldsData.ts';
import { firstTimer, FT_ADULT, FT_KID, THREAD_SKILL } from '../../tools/inspect/firsttimer.ts';

const DT = 1 / 30;
const SETTINGS: Setting[] = ['normal', 'easy'];

/** play a layout as the toy's stage on the real engine (the loader's own path: direct/registry.ts), on a setting */
function withToy<T>(lay: (s: Setting) => DirectLayout, fn: () => T): T {
  DIRECT_LEVELS[THREAD_FIXTURE_ID] = { id: THREAD_FIXTURE_ID, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(), fn);
  } finally {
    delete DIRECT_LEVELS[THREAD_FIXTURE_ID];
    setDifficulty('normal');
  }
}
const play = (setting: Setting): RealPlay => {
  setDifficulty(setting);
  return new RealPlay(THREAD_FIXTURE_ID, 1);
};
const pieceOf = (sim: RealPlay): ThreadPiece => (sim.e.pieces as Array<{ kind: string }>).find((p) => p.kind === 'thread') as unknown as ThreadPiece;
const runAt = (tp: ThreadPiece, x: number) => tp.runs.find((r) => r.th.x === x)!;

// ───────────────────────────── the model ─────────────────────────────

test('the swing: one kick rocks it over and back and it is at EXACTLY 0 within its settle time; it never swings past its cap', () => {
  const s = newSway();
  swayKick(s);
  let peak = 0, rest = -1, crossings = 0, last = 0;
  for (let i = 1; i <= 90; i++) {
    swayStep(s, DT);
    peak = Math.max(peak, Math.abs(s.a));
    if (last !== 0 && s.a !== 0 && Math.sign(s.a) !== Math.sign(last)) crossings++;
    if (s.a !== 0) last = s.a;
    if (rest < 0 && s.a === 0 && s.v === 0) rest = i * DT;
  }
  assert.ok(peak >= 0.05 && peak <= THREAD_SWING.max, `one step swings it ${peak.toFixed(3)} rad: seen (0.05+, 15 px at the tail of a 300 px thread) and under its cap`);
  assert.ok(crossings >= 1, 'it swings over AND back (a rock, not a lean)');
  assert.ok(rest > 0 && rest <= THREAD_SWING.settle, `dead still ${rest.toFixed(2)} s after the step (THREAD_SWING.settle ${THREAD_SWING.settle})`);
  // a walk of any pace (a step every 0.3 to 1.2 s, 12 steps): never past the cap, and still within the settle time of the last step
  for (const gap of [0.3, 0.45, 0.6, 0.8, 1.0, 1.2]) {
    const w = newSway();
    let top = 0;
    for (let k = 0; k < 12; k++) {
      swayKick(w);
      for (let i = 0; i < Math.round(gap / DT); i++) { swayStep(w, DT); top = Math.max(top, Math.abs(w.a)); }
    }
    let n = 0;
    while (!(w.a === 0 && w.v === 0) && n < 300) { swayStep(w, DT); n++; }
    // (the last step's own gap already ran: the rest counts from that step)
    const after = gap + n * DT;
    assert.ok(top <= THREAD_SWING.max, `a step every ${gap} s swings it ${top.toFixed(3)} rad at most`);
    assert.ok(after <= THREAD_SWING.settle + gap, `a step every ${gap} s: still ${after.toFixed(2)} s after the last step`);
    assert.ok(n * DT <= THREAD_SWING.settle, `a step every ${gap} s: ${(n * DT).toFixed(2)} s more to rest after its last gap`);
  }
});

test("the beat's weight and its stop: a stamp swings it harder than a step and a half-step less (capped); a walker that says it stopped stills it sooner", () => {
  const peak = (weight?: number) => {
    const s = newSway();
    swayKick(s, weight);
    let top = 0;
    for (let i = 0; i < 60; i++) { swayStep(s, DT); top = Math.max(top, Math.abs(s.a)); }
    return top;
  };
  const step = peak(1), half = peak(0.5), stamp = peak(2);
  assert.equal(peak(), step);
  assert.equal(peak(0), step, 'a beat that gives no weight (0) is a step');
  assert.ok(half < step * 0.6 && half > step * 0.4, `a half-step ${half.toFixed(3)} rad, a step ${step.toFixed(3)}`);
  assert.ok(stamp > step * 1.7 && stamp <= THREAD_SWING.max, `a stamp ${stamp.toFixed(3)} rad, a step ${step.toFixed(3)}, the cap ${THREAD_SWING.max}`);
  assert.equal(peak(50), stamp, 'no weight swings it harder than a stamp');
  // the stop: from the widest of a stamp's swing, the frames to dead still, free and told the walker has stopped
  const rest = (stopped: boolean, weight: number) => {
    const s = newSway();
    swayKick(s, weight);
    let n = 0;
    while (!(s.a === 0 && s.v === 0) && n < 300) { swayStep(s, DT, stopped); n++; }
    return n * DT;
  };
  for (const w of [0.5, 1, 2]) {
    const free = rest(false, w), told = rest(true, w);
    assert.ok(free <= THREAD_SWING.settle, `weight ${w}: free, still in ${free.toFixed(2)} s (settle ${THREAD_SWING.settle})`);
    assert.ok(told <= THREAD_SWING.stopSettle && told < free, `weight ${w}: told it stopped, still in ${told.toFixed(2)} s (stopSettle ${THREAD_SWING.stopSettle}; free ${free.toFixed(2)})`);
  }
  console.log(`thread swing by weight: half-step ${half.toFixed(3)} / step ${step.toFixed(3)} / stamp ${stamp.toFixed(3)} rad; dead still after a stamp in ${rest(false, 2).toFixed(2)} s free, ${rest(true, 2).toFixed(2)} s once the walker says it stopped`);
});

test('a held thread hangs straight from the roof to his hands and only its tail swings; a free one bends more toward its tail', () => {
  const th = { top: 500, bottom: 760, hang: 70 };
  assert.equal(threadDx(th, 430, 0.1), 0, 'tied at the roof');
  assert.ok(threadDx(th, 760, 0.1) > threadDx(th, 600, 0.1) && threadDx(th, 600, 0.1) > 0);
  assert.ok(Math.abs(threadDx(th, 760, 0.1)) <= Math.sin(0.1) * (760 - 430) + 1e-9);
  for (const y of [430, 500, 560, 620]) assert.equal(threadDx(th, y, 0.1, 620), 0, `straight at ${y} over his hands at 620`);
  assert.ok(threadDx(th, 760, 0.1, 620) > 0 && threadDx(th, 760, 0.1, 620) < threadDx(th, 760, 0.1), 'the tail under his hands still swings, less');
  assert.equal(threadDx(th, 760, 0), 0);
});

test('its glowworms and knots: the same list every time, from under the tie to the tail, a glowworm every 17 px or so', () => {
  const th = { top: 500, bottom: 760, hang: 70, knots: 3 };
  const w = threadWorms(th);
  assert.deepEqual(w, threadWorms(th));
  assert.ok(w[0] > 430 && w[w.length - 1] < 760 && w[w.length - 1] > 740);
  for (let i = 1; i < w.length; i++) assert.ok(w[i] - w[i - 1] > 12 && w[i] - w[i - 1] < 24, `glowworms ${(w[i] - w[i - 1]).toFixed(1)} px apart`);
  assert.deepEqual(threadKnots(th), [565, 630, 695]);
  assert.deepEqual(threadKnots({ top: 500, bottom: 760 }), []);
});

test('the handed beat: writer and readers share one live beat by its name; a reader acts once on each new step and never on a reset', () => {
  const stage = {}, other = {};
  const b = footBeat(stage, 'giant');
  assert.equal(footBeat(stage, 'giant'), b, 'one beat a stage and name');
  assert.notEqual(footBeat(other, 'giant'), b, "another stage's beat is its own");
  assert.notEqual(footBeat(stage, 'frog'), b);
  const FRESH = { steps: 0, at: -Infinity, x: 0, weight: 0, walking: false, next: Infinity, every: 0, flashes: 0 };
  assert.deepEqual(b, FRESH, 'a beat nothing has written: no footfall, not walking, no next landing');
  const r = new BeatReader(b);
  assert.equal(r.takeSteps(), 0);
  b.steps++; b.at = 1.5;
  assert.equal(r.takeSteps(), 1);
  assert.equal(r.takeSteps(), 0, 'a step is acted on once');
  b.steps += 2; b.flashes++;
  assert.equal(r.takeSteps(), 2);
  assert.equal(r.takeFlashes(), 1);
  Object.assign(b, { at: 4.2, x: 1830, weight: 2, walking: true, next: 0.35, every: 0.8 });
  resetFootBeat(b);
  assert.deepEqual(b, FRESH, 'the reset puts all eight fields back');
  assert.equal(footBeat(stage, 'giant'), b, 'and it is still the one live beat (a reader keeps its hold on it)');
  assert.equal(r.takeSteps(), 0, "the writer's reset (a respawn) is no step");
  assert.equal(r.takeFlashes(), 0);
  b.steps++;
  assert.equal(r.takeSteps(), 1, 'and the next step after it is one step');
  // a reader made late starts from the beat as it stands
  assert.equal(new BeatReader(b).takeSteps(), 0);
});

test('the fuse: the front runs at its speed (Easy never slower), touches a thread at its nearest point and has lit it at its farthest', () => {
  const f: Fuse = { id: 'f', x: 1000, y: 400, speed: 150, easy: 1.25, on: 'start' };
  assert.equal(fuseSpeed(f, false), 150);
  assert.equal(fuseSpeed(f, true), 187.5);
  assert.equal(fuseSpeed({ speed: 150, easy: 0.5 }, true), 150, "an 'easy' under 1 never slows Easy");
  assert.equal(fuseReach(f, 2, false), 300);
  assert.equal(fuseReach(f, -1, false), 0);
  const th: Thread = { id: 1, x: 1300, top: 300, bottom: 560, look: 'dark', fuse: 'f' };
  const s = threadSpan(f, th);
  assert.equal(s.near, 300, 'nearest: straight across at the fuse\'s height');
  assert.equal(Math.round(s.far), Math.round(Math.hypot(300, 400 - (300 - threadHang(th)))), 'farthest: its tie at the roof');
  assert.ok(threadLitAfter(f, th, true) < threadLitAfter(f, th, false));
  assert.equal(threadLitAfter(f, th, false), s.far / 150);
});

test('the lay refuses a thread or a fuse that could never work, in words', () => {
  const f: Fuse = { id: 'f', x: 0, y: 0, speed: 100, on: 'start' };
  const t = (o: Partial<Thread>): Thread => ({ id: 1, x: 100, top: 300, bottom: 560, look: 'dark', ...o });
  assert.deepEqual(checkThreads([t({ fuse: 'f', needsLight: true, climb: true })], [f]), []);
  assert.match(checkThreads([t({ fuse: 'g' })], [f])[0], /no fuse named g/);
  assert.match(checkThreads([t({ needsLight: true, climb: true })], [f])[0], /needsLight is for a dark thread on a fuse/);
  assert.match(checkThreads([t({ look: 'lit', fuse: 'f', needsLight: true, climb: true })], [f])[0], /needsLight is for a dark thread on a fuse/);
  assert.match(checkThreads([t({ fuse: 'f', needsLight: true })], [f])[0], /a thread he climbs/);
  assert.match(checkThreads([t({ bottom: 320 })], [f])[0], /40 px or more/);
  assert.match(checkThreads([], [{ ...f, speed: 0 }])[0], /speed must be above 0/);
  assert.match(checkThreads([t({ beat: { clock: 'steps' } })], [f])[0], /no clock of that name/);
  assert.deepEqual(checkThreads([t({ beat: { clock: 'steps' } }), t({ beat: { foot: 'giant' } })], [f], ['steps']), []);
  assert.match(checkThreads([], [{ ...f, easy: 0.8 }])[0], /Easy never lights the way later/);
  assert.throws(() => layDirect(threadFixtureLevel(), { ...threadToyLayout('normal'), beats: [{ name: 'x', x0: 0, x1: 100, threads: [{ x: 50, top: 300, bottom: 560, look: 'dark', fuse: 'nope' }] }] }), /no fuse named nope/);
});

// ───────────────────────────── the lay and the piece ─────────────────────────────

test('laid: a `climb` thread IS a plain climbing vine with the thread as its look; a dark `needsLight` one is not there yet; the toy is the same stage on every build', () => {
  const th: Thread = { id: 3, x: 200, top: 510, bottom: 770, look: 'lit', climb: true };
  assert.deepEqual(vineOfThread(th, 7), { id: 7, x: 200, topY: 510, bottomY: 770, swaySpeed: 0, swayPhase: 0, vineType: 'tree_climb', rope: true });
  const darkVine = vineOfThread({ ...th, look: 'dark', fuse: 'f', needsLight: true }, 7);
  assert.ok(darkVine.off === true && darkVine.wakes === true);
  for (const s of SETTINGS) {
    const st = layDirect(threadFixtureLevel(), threadToyLayout(s));
    assert.equal(JSON.stringify(st), JSON.stringify(layDirect(threadFixtureLevel(), threadToyLayout(s))), `${s}: two builds differ`);
    assert.equal(st.threads!.length, 7);
    const climbs = st.threads!.filter((t) => t.climb);
    assert.deepEqual(climbs.map((t) => t.x), [TOY_X.climb, TOY_X.fused]);
    for (const t of climbs) {
      const v = st.vines.find((q) => q.id === t.vineId)!;
      assert.ok(v && v.vineType === 'tree_climb' && v.rope && v.x === t.x && v.topY === t.top && v.bottomY === t.bottom, `${s}: thread ${t.id}'s vine`);
      assert.equal(!!v.off, !!t.needsLight);
    }
    assert.equal(st.vines.length, climbs.length, `${s}: a thread that only hangs is no vine`);
    assert.deepEqual(st.clocks, [TOY_STEPS]);
  }
});

test('the toy is a DEV fixture only: outside a dev build its id is no stage, and no stage of the game lays a thread, a fuse or an eye pair', () => {
  assert.equal(threadFixtureFor(THREAD_FIXTURE_ID), null);
  assert.equal(threadFixtureConfig('thread'), null);
  assert.ok(!generateAllLevels().some((l) => l.id === THREAD_FIXTURE_ID));
  assert.ok(PIECE_KINDS.some((k) => k.id === 'thread'));
  // (ONE map of what each direct level lays by its own data (ENG-TESTS, the lead 12-11), held EXACTLY, both settings: 3-3, the giant's level
  //  (direct/level33.ts, DIRECT-33G), threads, a fuse and an eye pair; 3-4, the hum level (direct/level34.ts, DIRECT-34), its hum threads,
  //  NO fuse and NO eye pair (REL-0109). A direct level not in the map, and a sample of the rest, lays none and gets no piece. A direct
  //  level that lays them adds its own line here when it merges)
  const LAYS: Record<string, { threads: boolean; fuses: boolean; eyes: boolean }> = {
    '3-3': { threads: true, fuses: true, eyes: true },
    '3-4': { threads: true, fuses: false, eyes: false },
    // (3-7, the hidden door (direct/level37.ts, DIRECT-37): its dark threads (the stair, the chasm, the climb down), NO fuse, NO eye pair)
    '3-7': { threads: true, fuses: false, eyes: false },
    // (3-8, direct/level38.ts: its eye pairs (one far back, three that leave in the bead's light); no thread, no fuse)
    '3-8': { threads: false, fuses: false, eyes: true },
    // (3-9, direct/level39.ts: the hall mouth's eye pair; no thread, no fuse)
    '3-9': { threads: false, fuses: false, eyes: true },
  };
  const none = { threads: false, fuses: false, eyes: false };
  for (const id of [...new Set([...Object.keys(LAYS), ...Object.keys(DIRECT_LEVELS), '1-1', '3-1', '6-3'])]) {
    for (const setting of ['normal', 'easy'] as const) {
      const st = generateStage({ ...generateAllLevels().find((l) => l.id === id)!, unlocked: true }, setting);
      const got = { threads: !!st.threads?.length, fuses: !!st.fuses?.length, eyes: !!st.eyes?.length };
      assert.deepEqual(got, LAYS[id] ?? none, `${id} ${setting}: what it lays`);
      if (!LAYS[id]) assert.equal(PIECE_KINDS.find((k) => k.id === 'thread')!.start(st, {} as never), null, `${id} ${setting}: no thread piece`);
    }
  }
});

test('on a stage CLOCK the threads swing as each step lands and are dead still in the stop, counted frame by frame, both settings', () => {
  withToy(threadToyLayout, () => {
    for (const s of SETTINGS) {
      const sim = play(s), tp = pieceOf(sim);
      const hangs = TOY_X.hang.map((x) => runAt(tp, x));
      // the toy's clock: 4 steps 0.8 s apart from 0.1 s, the last at 2.5 s, then nothing until 5.7 s (the next cycle's first)
      const period = TOY_STEPS.phases.reduce((a, p) => a + p.seconds, 0);
      const steps = [0.1, 0.9, 1.7, 2.5];
      let walkMoving = 0, walkFrames = 0, stopStill = 0, stopFrames = 0, peak = 0;
      const kicks: number[] = [];
      let was = hangs[0].sway.way;
      for (let i = 0; i < Math.round((period * 3) / DT); i++) {
        sim.frame();
        const c = ((sim.t % period) + period) % period;
        if (hangs[0].sway.way !== was) { kicks.push(+c.toFixed(2)); was = hangs[0].sway.way; }
        const moving = hangs.every((r) => r.sway.a !== 0);
        const still = hangs.every((r) => r.sway.a === 0 && r.sway.v === 0);
        peak = Math.max(peak, ...hangs.map((r) => Math.abs(r.sway.a)));
        // (the walk: from each step for 0.5 s; the stop: from the settle time after the last step to the next cycle)
        if (steps.some((t0) => c > t0 + 2 * DT && c < t0 + 0.5)) { walkFrames++; if (moving) walkMoving++; }
        if (c > steps[3] + THREAD_SWING.settle && c < period - DT) { stopFrames++; if (still) stopStill++; }
      }
      console.log(`thread swing on a clock (${s}): walk frames moving ${walkMoving}/${walkFrames}, stop frames dead still ${stopStill}/${stopFrames}, peak ${peak.toFixed(3)} rad, kicks at ${[...new Set(kicks)].join(' ')} s of the ${period} s cycle`);
      assert.equal(kicks.length, 12, `${s}: one kick a step, 4 a cycle (${kicks.length} in 3 cycles)`);
      assert.ok(walkFrames > 100 && walkMoving === walkFrames, `${s}: swinging on every frame of the walk (${walkMoving}/${walkFrames})`);
      assert.ok(stopFrames > 150 && stopStill === stopFrames, `${s}: dead still on every frame of the stop (${stopStill}/${stopFrames})`);
      assert.ok(peak >= 0.05, `${s}: the swing is seen (${peak.toFixed(3)} rad)`);
      // (the threads beside each other do not swing as one stiff curtain: a neighbour starts the other way)
      assert.notEqual(hangs[0].sway.way, hangs[1].sway.way);
    }
  });
});

/** the toy with every beat a creature's footfalls (no clock): the test is the walker */
const footToy = (s: Setting): DirectLayout => {
  const L = threadToyLayout(s);
  for (const b of L.beats) for (const t of b.threads ?? []) if (t.beat) t.beat = { foot: 'walker' };
  return L;
};

test("on a creature's FOOTFALLS: a swing a step, dead still in stops of any length, a flash on its rumble, no swing on its reset", () => {
  withToy(footToy, () => {
    for (const s of SETTINGS) {
      const sim = play(s), tp = pieceOf(sim);
      const beat = footBeat(sim.stage, 'walker');
      const runs = tp.runs.filter((r) => r.th.beat);
      assert.equal(runs.length, 4);
      const still = () => runs.every((r) => r.sway.a === 0 && r.sway.v === 0);
      // a gait with stops of different lengths (3-3: "a short sniff, a long listen"): steps 0.7 s apart, stops 1.4, 3.0 and 2.0 s
      const gait = [{ steps: 3, stop: 1.4 }, { steps: 5, stop: 3.0 }, { steps: 2, stop: 2.0 }];
      let stopStill = 0, stopFrames = 0, walkMoving = 0, walkFrames = 0;
      assert.ok(still(), `${s}: at rest before the first step`);
      for (const g of gait) {
        for (let k = 0; k < g.steps; k++) {
          beat.steps++; beat.at = sim.t;
          for (let i = 0; i < Math.round(0.7 / DT); i++) {
            sim.frame();
            if (i >= 2 && i < 14) { walkFrames++; if (runs.every((r) => r.sway.a !== 0)) walkMoving++; }
          }
        }
        // (the stop: the last step's own 0.7 s has run; from the settle time on, every frame is counted)
        for (let i = 0; i < Math.round(g.stop / DT); i++) {
          sim.frame();
          if (0.7 + (i + 1) * DT > THREAD_SWING.settle) { stopFrames++; if (still()) stopStill++; }
        }
      }
      console.log(`thread swing on footfalls (${s}): walk frames moving ${walkMoving}/${walkFrames}, stop frames dead still ${stopStill}/${stopFrames}`);
      assert.ok(walkFrames === 120 && walkMoving === walkFrames, `${s}: swinging on every counted frame of the walk (${walkMoving}/${walkFrames})`);
      assert.ok(stopFrames > 150 && stopStill === stopFrames, `${s}: dead still on every frame of every stop (${stopStill}/${stopFrames})`);
      // a walker that writes all its fields: a STAMP (weight 2) swings harder than its steps did, and once it says it has stopped
      // (`walking` false, `every` set) the threads are dead still inside THREAD_SWING.stopSettle
      const top = () => Math.max(...runs.map((r) => Math.abs(r.sway.a)));
      let stepTop = 0, stampTop = 0;
      Object.assign(beat, { walking: true, every: 0.7, next: 0.7, weight: 1, x: 900 });
      beat.steps++; beat.at = sim.t;
      for (let i = 0; i < 30; i++) { sim.frame(); stepTop = Math.max(stepTop, top()); }
      beat.weight = 2;
      beat.steps++; beat.at = sim.t;
      for (let i = 0; i < 6; i++) { sim.frame(); stampTop = Math.max(stampTop, top()); }
      Object.assign(beat, { walking: false, next: Infinity });
      let toRest = -1;
      for (let i = 1; i <= 60; i++) { sim.frame(); stampTop = Math.max(stampTop, top()); if (toRest < 0 && still()) toRest = i * DT; }
      console.log(`thread on a full beat (${s}): step ${stepTop.toFixed(3)} rad, stamp ${stampTop.toFixed(3)} rad; dead still ${toRest.toFixed(2)} s after the walker said it stopped`);
      assert.ok(stampTop > stepTop * 1.5, `${s}: a stamp (${stampTop.toFixed(3)}) swings harder than a step (${stepTop.toFixed(3)})`);
      assert.ok(toRest > 0 && toRest <= THREAD_SWING.stopSettle, `${s}: still ${toRest.toFixed(2)} s after the stop (stopSettle ${THREAD_SWING.stopSettle})`);
      Object.assign(beat, { walking: false, every: 0, weight: 0 });
      // a rumble: every thread on the beat flashes for THREAD.flash, and does not swing for it
      beat.flashes++;
      sim.frame();
      assert.ok(runs.every((r) => r.flash > 0) && still(), `${s}: a rumble flashes, it does not swing`);
      for (let i = 0; i < Math.ceil(THREAD.flash / DT) + 1; i++) sim.frame();
      assert.ok(runs.every((r) => r.flash === 0), `${s}: the flash is over in ${THREAD.flash} s`);
      // the writer's reset (its respawn): no swing; the next real step swings again
      beat.steps += 3;
      resetFootBeat(beat);
      sim.frame();
      assert.ok(still(), `${s}: a reset swung the threads`);
      beat.steps++;
      sim.frame();
      assert.ok(!still(), `${s}: the first step after a reset is a step`);
    }
  });
});

test('the level check counts a dark fused climb as the way on it will be (the plant: the same climb, not marked, is no way on)', () => {
  for (const s of SETTINGS) {
    const st = layDirect(threadFixtureLevel(), threadToyLayout(s));
    const r = validateStage(st, { rooms: false });
    assert.deepEqual(r.errors, [], `${s}: the level check on the toy`);
    assert.equal(r.stats.reachablePlatforms, r.stats.platforms, `${s}: every floor of the toy is reached`);
    // PLANT: the fused climb as a plain `off` vine (no `wakes`): the top is not reachable, and the check says so
    const planted = layDirect(threadFixtureLevel(), threadToyLayout(s));
    for (const v of planted.vines) delete v.wakes;
    assert.match(validateStage(planted, { rooms: false }).errors.join(' / '), /not reachable/, `${s}: the plant`);
  }
});

// ───────────────────────────── the climb, flown through the game's own input ─────────────────────────────

/** stand him at a thread's foot and hold up through the InputEngine until he stands on the ledge at its top (or `cap` s) */
function climbUp(sim: RealPlay, x: number, foot: number, top: number, cap = 6): { took: number; onTop: boolean; climbed: boolean } {
  sim.useRealInput();
  sim.stand(x - 8, foot);
  let climbed = false, took = 0;
  for (; took < cap; took += DT) {
    sim.frame({ up: true });
    if (sim.p.climbing) climbed = true;
    if (climbed && sim.p.grounded && Math.abs(sim.p.y - top) < 3) return { took: +took.toFixed(2), onTop: true, climbed };
  }
  return { took: +took.toFixed(2), onTop: false, climbed };
}

test('he climbs the lit thread as a vine, through the InputEngine, Easy and Normal: from its foot to standing on the ledge at its top', () => {
  withToy(threadToyLayout, () => {
    for (const s of SETTINGS) {
      const sim = play(s), tp = pieceOf(sim);
      const run = runAt(tp, TOY_X.climb);
      const r = climbUp(sim, TOY_X.climb, TOY_Y.low, TOY_Y.high);
      console.log(`thread climb (${s}, InputEngine): 260 px in ${r.took} s, on the ledge ${r.onTop}`);
      assert.ok(r.climbed, `${s}: he never took the thread`);
      assert.ok(r.onTop, `${s}: not on the ledge after ${r.took} s (x ${Math.round(sim.p.x)}, y ${Math.round(sim.p.y)})`);
      assert.ok(r.took < 3, `${s}: 260 px took ${r.took} s (a vine's climb is 220 px/s)`);
      assert.equal(run.vine!.off, undefined);
    }
  });
});

test('the fuse on the engine: set off as he passes, each thread lit in turn at dist / speed; the dark climb is NOT takeable until it is lit whole; Easy sooner', () => {
  withToy(threadToyLayout, () => {
    const whole: Record<string, number> = {};
    for (const s of SETTINGS) {
      const sim = play(s), tp = pieceOf(sim);
      const fuse = sim.stage.fuses![0];
      const order = [TOY_X.burn[0], TOY_X.burn[1], TOY_X.fused].map((x) => runAt(tp, x));
      const fused = order[2];
      assert.equal(fused.vine!.off, true, `${s}: the dark climb is there before its light`);
      // before the fuse: he stands at the dark thread's foot holding up, and does not climb
      sim.useRealInput();
      sim.stand(TOY_X.fused - 8, TOY_Y.high);
      for (let i = 0; i < 45; i++) sim.frame({ up: true });
      assert.ok(!sim.p.climbing && Math.abs(sim.p.y - TOY_Y.high) < 3, `${s}: he took a thread he cannot see`);
      assert.equal(tp.litAt.size, 0, `${s}: the fuse burns before he reached its point`);
      // he passes the fuse's point: it is set off that step
      sim.stand(TOY_X.fuse, TOY_Y.high);
      sim.frame();
      const t0 = tp.litAt.get(fuse.id)!;
      assert.ok(t0 !== undefined && Math.abs(t0 - sim.t) <= DT + 1e-9, `${s}: the fuse was not set off as he stood on its point`);
      // back at the dark thread's foot, holding up the whole time: the frame each thread is lit whole, and the frame he takes the climb
      sim.stand(TOY_X.fused - 8, TOY_Y.high);
      const litAt: number[] = [-1, -1, -1];
      let tookAt = -1, offAt = -1;
      for (let i = 0; i < 30 * 8 && tookAt < 0; i++) {
        sim.frame({ up: true });
        order.forEach((r, k) => { if (litAt[k] < 0 && r.whole) litAt[k] = sim.t - t0; });
        if (offAt < 0 && !fused.vine!.off) offAt = sim.t - t0;
        if (sim.p.climbing) tookAt = sim.t - t0;
      }
      const want = order.map((r) => threadLitAfter(fuse, r.th, s === 'easy'));
      console.log(`fuse (${s}): ${fuseSpeed(fuse, s === 'easy')} px/s; lit whole at ${litAt.map((t) => t.toFixed(2)).join(' / ')} s (dist/speed ${want.map((t) => t.toFixed(2)).join(' / ')}); the climb takeable at ${offAt.toFixed(2)} s, taken at ${tookAt.toFixed(2)} s`);
      order.forEach((r, k) => assert.ok(litAt[k] >= want[k] - 1e-6 && litAt[k] <= want[k] + 2 * DT, `${s}: thread at ${r.th.x} lit at ${litAt[k].toFixed(3)} s, its far end is ${want[k].toFixed(3)} s from the fuse at its speed`));
      assert.ok(litAt[0] < litAt[1] && litAt[1] < litAt[2], `${s}: the threads wake one by one, outward`);
      assert.ok(Math.abs(offAt - litAt[2]) < 1e-9, `${s}: takeable the step it is lit whole, not before`);
      assert.ok(tookAt >= offAt && tookAt <= offAt + 3 * DT, `${s}: he took it at ${tookAt.toFixed(2)} s, lit at ${offAt.toFixed(2)} s`);
      whole[s] = litAt[2];
      // what he woke stays awake: a respawn keeps every light, and the climb stays takeable
      (sim.e.pieces as Array<{ respawn?: (h: unknown) => void }>).forEach((p) => p.respawn?.(sim.e.pieceHost));
      assert.ok(order.every((r) => r.whole) && !fused.vine!.off, `${s}: a respawn put the light out`);
    }
    assert.ok(whole.easy < whole.normal, `Easy lights the way sooner (${whole.easy.toFixed(2)} s, Normal ${whole.normal.toFixed(2)} s)`);
    assert.ok(Math.abs(whole.normal / whole.easy - TOY_FUSE.easy) < 0.05);
  });
});

test("a fuse's other starts: from the stage's start; for a sloth who STOPS near it (not one who walks by); on another piece's cue", () => {
  const withFuse = (on: Fuse['on']) => (s: Setting): DirectLayout => {
    const L = threadToyLayout(s);
    for (const b of L.beats) for (const f of b.fuses ?? []) f.on = on;
    return L;
  };
  withToy(withFuse('start'), () => {
    const sim = play('normal'), tp = pieceOf(sim);
    assert.equal(tp.litAt.get('toy'), 0);
  });
  withToy(withFuse({ near: 200, still: 1.5 }), () => {
    const sim = play('normal'), tp = pieceOf(sim);
    // walking through its ring, never stopping: not lit
    sim.stand(TOY_X.fuse - 180, TOY_Y.high);
    for (let i = 0; i < 40; i++) sim.frame({ right: true });
    assert.ok(sim.p.x > TOY_X.fuse + 100 && !tp.litAt.has('toy'), `walked by (x ${Math.round(sim.p.x)}): the fuse lit for a sloth who never stopped`);
    // standing still in it: lit after 1.5 s, not before
    sim.stand(TOY_X.fuse + 40, TOY_Y.high);
    let lit = -1;
    for (let i = 1; i <= 90 && lit < 0; i++) { sim.frame(); if (tp.litAt.has('toy')) lit = i * DT; }
    assert.ok(lit >= 1.5 - DT && lit <= 1.5 + 3 * DT, `lit ${lit.toFixed(2)} s into the stop (1.5 asked)`);
  });
  withToy(withFuse('cue'), () => {
    const sim = play('normal'), tp = pieceOf(sim);
    sim.stand(TOY_X.fuse, TOY_Y.high);
    sim.wait(1);
    assert.ok(!tp.litAt.has('toy'), 'a cue fuse lit by itself');
    lightFuse(sim.stage, 'toy');
    sim.frame();
    assert.ok(tp.litAt.has('toy'), 'the cue did not light it');
  });
});

test('in the dark a lit thread opens its own light, a fused one as the front passes, and a stage started twice has each light once', () => {
  withToy(threadToyLayout, () => {
    const sim = play('normal'), tp = pieceOf(sim);
    const zones = (sim.stage.zones ?? []).filter((z) => z.kind === 'dark');
    const lit = runAt(tp, TOY_X.hang[1]), dark = runAt(tp, TOY_X.hang[0]), burn = runAt(tp, TOY_X.burn[0]);
    assert.ok(lit.lights.length >= 1 && lit.lights.every((g) => g.l.r === THREAD.glow), 'a lit thread lights the dark from the start');
    assert.equal(dark.lights.length, 0, 'a dark thread on no fuse gives no light');
    assert.ok(burn.lights.length >= 1 && burn.lights.every((g) => g.l.r === 0), 'a fused thread is dark until its front');
    for (const r of [lit, burn]) for (const g of r.lights) assert.ok(zones.some((z) => z.lights!.includes(g.l)), "the light is in its dark zone's own list (the engine's dark reads it live)");
    sim.stand(TOY_X.fuse, TOY_Y.high);
    sim.wait(3);
    assert.ok(burn.lights.every((g) => g.l.r === THREAD.glow), `lit by the fuse: its light is open (${burn.lights.map((g) => g.l.r)})`);
    const count = () => zones.reduce((n, z) => n + z.lights!.length, 0);
    const n = count();
    sim.e.startPieces();
    assert.equal(count(), n, 'a second start added the lights again');
  });
});

// ───────────────────────────── the bots ─────────────────────────────

test('the bots finish the toy on both settings: the lit thread climbed as a vine, the dark one taken once its fuse has lit it; no rescue', () => {
  withToy(threadToyLayout, () => {
    for (const who of [FT_KID, FT_ADULT]) for (const setting of SETTINGS) {
      let onLit = false, onFused = false;
      const r = firstTimer(THREAD_FIXTURE_ID, 1, { ...who, setting }, {
        cap: 120,
        onFrame: (sim) => {
          if (sim.p.climbing && Math.abs(sim.p.x - TOY_X.climb) < 2) onLit = true;
          if (sim.p.climbing && Math.abs(sim.p.x - TOY_X.fused) < 2) onFused = true;
        },
      });
      console.log(`thread toy bot ${who.name} ${setting}: ${r.end} in ${r.time} s, rescues ${r.rescues}, stuck ${r.stuck.length}`);
      assert.equal(r.end, 'shrine', `${who.name} ${setting}: ${r.end}`);
      assert.equal(r.rescues, 0, `${who.name} ${setting}: rescued (${JSON.stringify(r.stuck)})`);
      assert.ok(onLit && onFused, `${who.name} ${setting}: climbed the lit thread ${onLit}, the fused thread ${onFused}`);
    }
  });
});

/** the toy with a SLOW fuse: he reaches the dark climb about 11 s before its light */
const slowToy = (s: Setting): DirectLayout => {
  const L = threadToyLayout(s);
  for (const b of L.beats) for (const f of b.fuses ?? []) f.speed = 40;
  return L;
};
/** a bot's wait at the dark climb: the frames from his arrival to its light, how many of them he was in the air, and how the run ended */
function waitRun(who: typeof FT_ADULT, setting: Setting) {
  let frames = 0, air = 0, arrived = false;
  const r = firstTimer(THREAD_FIXTURE_ID, 1, { ...who, setting }, {
    cap: 120,
    onFrame: (sim) => {
      const v = (sim.vines as Array<{ x: number; off?: boolean }>).find((q) => q.x === TOY_X.fused)!;
      if (sim.p.x > TOY_X.fused - 60) arrived = true;
      if (arrived && v.off) { frames++; if (!sim.p.grounded) air++; }
    },
  });
  return { r, frames, air };
}

test('the bots WAIT behind a fuse front that has not reached them: standing, no jumping at the wall, no rescue, no stuck spot (and the plant)', () => {
  withToy(slowToy, () => {
    for (const who of [FT_KID, FT_ADULT]) for (const setting of SETTINGS) {
      const { r, frames, air } = waitRun(who, setting);
      console.log(`thread toy bot ${who.name} ${setting}, slow fuse: waited ${(frames * DT).toFixed(1)} s (${frames} frames, ${air} in the air), ${r.end}, rescues ${r.rescues}, stuck ${r.stuck.length}`);
      assert.ok(frames * DT > 6, `${who.name} ${setting}: the wait was only ${(frames * DT).toFixed(1)} s (the slow fuse is no test)`);
      assert.equal(air, 0, `${who.name} ${setting}: ${air} frames in the air while he waited for the light`);
      assert.equal(r.end, 'shrine', `${who.name} ${setting}: ${r.end}`);
      assert.equal(r.rescues, 0, `${who.name} ${setting}: rescued`);
      assert.equal(r.stuck.length, 0, `${who.name} ${setting}: a wait for the light read as stuck (${JSON.stringify(r.stuck)})`);
    }
    // PLANT: the skill off, he jumps at the wall for the whole wait (and the adult on Normal is rescued off it)
    THREAD_SKILL.fuseWait = false;
    try {
      const { r, air } = waitRun(FT_ADULT, 'normal');
      console.log(`PLANT (fuseWait off) adult normal: ${air} frames in the air while waiting, rescues ${r.rescues}, stuck ${r.stuck.length}`);
      assert.ok(air > 100, `the plant: with the skill off he should jump at the wall (${air} air frames)`);
      assert.ok(r.rescues + r.stuck.length > 0, 'the plant: with the skill off the wait reads as stuck');
    } finally {
      THREAD_SKILL.fuseWait = true;
    }
  });
});
