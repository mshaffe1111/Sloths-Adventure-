// npx tsx --test src/game/hum.test.ts
/**
 * The HUM THREAD (3-4's piece, ENG-34B; thread.ts `note`, pieces/threadPiece.ts, threadArt.ts, direct/lay.ts) on its TOY ROW
 * (threadFixtureStage.ts humToyLayout: a stage with a tempo), the real engine, Normal and Easy:
 *   - CONTACT: touched (his body meets it), crept past (he goes by under its end) or grabbed (he takes it to climb): one note a pass,
 *     none for a thread hung too high, none for a sloth who was put there;
 *   - JUDGED against the stage's beat, to the part of a step: set off on ONE and a steady creep plays every thread TRUE, each note the
 *     same few ms off as his set-off was; set off half a beat out and every note is SOFT; the window's edges, both settings (Easy wider);
 *   - the knotted climb: a note at the grab and one at each knot, a knot a beat on both settings; a knot caught above is a SOFT skip;
 *   - the phrase: a clean try turns its threads gold for good, a soft one does not; a new try starts as he steps off its ledge;
 *   - the score: a sloth who stands still on a listening ledge is shown the phrase's threads in order, one a beat; armed again each visit;
 *   - the events (onHum) the note's voice, the exit's replay and the tally hang off;
 *   - the bots' KEEP THE BEAT (tools/inspect/firsttimer.ts HUM_SKILL): every bot, seeds 1-16, both settings, plays both phrases clean;
 *     with the skill off the creep is not clean, and rushing half a beat plays it SOFT (the plants).
 * (in src/game so the CI's test list runs it: ciTests.test.ts)
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout, type Setting } from './direct/lay.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { HANG_DROP, ROOT_SPEED, ropeYAt } from './rope.ts';
import { tempoBar } from './tempo.ts';
import {
  HUM, checkThreads, crossAt, humClimbSpeed, humWindow, judgeNote, noteBeats, noteDue, onHum, threadKnots, vineOfThread, type HumEvent, type HumGold, type HumNote, type HumPhraseEnd,
  type Thread,
} from './thread.ts';
import { ThreadPiece as ThreadPieceClass, type ThreadPiece } from './pieces/threadPiece.ts';
import { HUM_FIXTURE_ID, HUM_TEMPO, HUM_TOY, TOY_Y, humToyBeat, humToyLayout, humToyNotes, threadFixtureLevel, threadToyLayout } from './threadFixtureStage.ts';
import { STILLNESS } from './stillness.ts';
import { firstTimer, FT_ADULT, FT_CHILD, FT_EXPERT, FT_KID, FT_MIDDLE, HUM_SKILL, type FirstTimer } from '../../tools/inspect/firsttimer.ts';

const DT = 1 / 30;
const SETTINGS: Setting[] = ['normal', 'easy'];
const LOW = TOY_Y.low;

/** play a layout as the hum toy's stage on the real engine (the loader's own path: direct/registry.ts) */
function withToy<T>(fn: () => T, lay: (s: Setting) => DirectLayout = humToyLayout): T {
  DIRECT_LEVELS[HUM_FIXTURE_ID] = { id: HUM_FIXTURE_ID, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(HUM_FIXTURE_ID), fn);
  } finally {
    delete DIRECT_LEVELS[HUM_FIXTURE_ID];
    setDifficulty('normal');
  }
}
/** a run of the toy on a setting, with everything its hum tells */
function play(setting: Setting) {
  setDifficulty(setting);
  const sim = new RealPlay(HUM_FIXTURE_ID, 1);
  const heard: HumEvent[] = [];
  onHum(sim.stage, (e) => heard.push(e));
  const tp = (sim.e.pieces as Array<{ kind: string }>).find((p) => p.kind === 'thread') as unknown as ThreadPiece;
  const notes = () => heard.filter((e): e is HumNote => e.kind === 'note');
  const threadAt = (x: number) => sim.stage.threads!.find((t) => Math.abs(t.x - x) < 0.01)!;
  return { sim, tp, heard, notes, threadAt };
}
const ms = (s: number) => `${(s * 1000).toFixed(1)} ms`;

/** stand still until game time is on a ONE of the stage's bar, `shift` s after it (to within half a step); returns that ONE */
function waitForOne(sim: RealPlay, setting: Setting, shift = 0, frame: () => void = () => sim.frame()): number {
  const bar = tempoBar(HUM_TEMPO, setting === 'easy');
  for (let i = 0; i < 400; i++) {
    const one = Math.round((sim.t - shift) / bar) * bar;
    if (Math.abs(sim.t - shift - one) <= DT / 2 + 1e-9 && one > 0) return one;
    frame();
  }
  throw new Error('no ONE in 13 s');
}
/** hang him at the creep root's near end, still */
function hangAtRoot(sim: RealPlay) {
  const r = sim.ropes[0];
  sim.hang(r, r.x0, ropeYAt(r, r.x0) + HANG_DROP);
  sim.frame();
  assert.ok(sim.p.hanging && Math.abs(sim.p.x - r.x0) < 0.01, `he is not hanging at the root's end (x ${sim.p.x}, hanging ${sim.p.hanging})`);
  return r;
}
/** creep right along the root until he is past `x` */
function creepPast(sim: RealPlay, x: number) {
  for (let i = 0; i < 900 && sim.p.x < x; i++) sim.frame({ right: true });
}

// ───────────────────────────── the rules ─────────────────────────────

test("a note's beat: with a phrase's start it is that beat of that phrase; without, the nearest time the stage's BAR is on its beat; with no beat, any beat", () => {
  const B = 0.95, beats = 3;
  assert.equal(noteDue(123, 4, B, beats, 10), 10 + 4 * B);
  // (the stage's own beat: beat k at k x B, a ONE where k is a whole bar)
  assert.ok(Math.abs(noteDue(2.85 * 7 + 0.1, 0, B, beats) - 2.85 * 7) < 1e-9, 'a ONE note near a ONE is due on that ONE');
  assert.ok(Math.abs(noteDue(2.85 * 7 + 0.1, 3, B, beats) - 2.85 * 7) < 1e-9, 'beat 3 on a bar of three is the next ONE');
  assert.ok(Math.abs(noteDue(2.85 * 7 + 0.95 + 0.2, 1, B, beats) - (2.85 * 7 + 0.95)) < 1e-9);
  // a beat-1 note played on a ONE is a whole beat out (0.95 s): it is judged against ITS beat, not the nearest of any
  assert.ok(Math.abs(Math.abs(noteDue(2.85 * 7, 1, B, beats) - 2.85 * 7) - 0.95) < 1e-9);
  assert.ok(Math.abs(noteDue(2.85 * 7 + 0.95 + 0.2, undefined, B, beats) - (2.85 * 7 + 0.95)) < 1e-9, 'no beat: the nearest beat of any kind');
  // the window: Easy wider, both edges in, a hair past out
  assert.ok(HUM.window.easy > HUM.window.normal);
  for (const easy of [false, true]) {
    const w = humWindow(easy);
    assert.equal(judgeNote(10 + w, 10, easy).verdict, 'true');
    assert.equal(judgeNote(10 - w, 10, easy).verdict, 'true');
    assert.equal(judgeNote(10 + w + 0.002, 10, easy).verdict, 'soft');
    assert.equal(judgeNote(10 - w - 0.002, 10, easy).verdict, 'soft');
  }
  // the contact's time, to the part of a step
  assert.ok(Math.abs(crossAt(100, 102.8333, 101.4167, 5, 5 + DT) - (5 + DT / 2)) < 1e-4);
});

test('a hum thread in words: its notes, its knots a set gap over his paws, the climb a knot a beat; the lay refuses one that could never work', () => {
  const th: Thread = { id: 1, x: 0, top: 480, bottom: 770, look: 'dark', knots: 3, knotGap: 62, climb: true, note: { phrase: 'p', beat: 0 } };
  assert.deepEqual(noteBeats(th), [0, 1, 2, 3], 'the grab, then a knot a beat');
  assert.deepEqual(noteBeats({ ...th, note: { phrase: 'p', beat: 2, knotBeats: [3, 5, 6] } }), [2, 3, 5, 6], 'a rest knot: its beats as written');
  assert.deepEqual(noteBeats({ look: 'dark', note: {} } as never), [undefined]);
  assert.deepEqual(noteBeats({ knots: 2 } as never), [], 'no note: it does not hum');
  assert.deepEqual(threadKnots(th), [770 - 62 - 186, 770 - 62 - 124, 770 - 62 - 62], 'the lowest knot one gap over his paws at a standing grab');
  assert.deepEqual(threadKnots({ top: 510, bottom: 770, knots: 3 }), [575, 640, 705], 'a thread with no gap: evenly, as before');
  assert.ok(Math.abs(humClimbSpeed(th, 0.95) * 0.95 - 62) < 1e-9);
  assert.equal(vineOfThread({ ...th, note: undefined, knotGap: undefined, climbSpeed: 90 }, 4).climbSpeed, 90, "a thread's own climb speed is its vine's");
  assert.equal(vineOfThread({ ...th, note: undefined, knotGap: undefined }, 4).climbSpeed, undefined);
  const ph = [{ id: 'p' }];
  const bad = (t: Partial<Thread>, o: Parameters<typeof checkThreads>[3] = { ledges: ph, tempo: true }) => checkThreads([{ ...th, ...t }], [], [], o).join(' | ');
  assert.equal(bad({}), '');
  assert.match(bad({}, { ledges: ph }), /no tempo to judge it by/);
  assert.match(bad({ note: { phrase: 'q' } }), /the listening ledge q, and the stage has no ledge of that name/);
  assert.match(bad({ note: { phrase: 'p', beat: -1 } }), /0 or more/);
  assert.match(bad({ note: { phrase: 'p', knotBeats: [1] } }), /one beat for each knot/);
  assert.match(bad({ knotGap: undefined }), /needs its knots' gap/);
  assert.match(bad({ knotGap: 80 }), /top knot hangs over its top/);
  assert.match(bad({ climbSpeed: 70 }), /set from the stage's beat/);
  assert.match(bad({ note: undefined }), /knotGap is for a knotted hum thread/);
  // the toy's own rows lay on both settings, and the thread toy (no hum, no tempo) lays as it did
  for (const s of SETTINGS) {
    const st = layDirect(threadFixtureLevel(HUM_FIXTURE_ID), humToyLayout(s), s);
    assert.equal(st.tempo, HUM_TEMPO);
    assert.deepEqual(st.ledges!.map((l) => [l.id, l.bars]), [['creep', HUM_TOY.bars], ['climb', HUM_TOY.climbBars]], 'its phrases are listening ledges (phrase.ts)');
    assert.equal(st.threads!.filter((t) => t.note).length, 3 + HUM_TOY.notes + 1);
    const old = layDirect(threadFixtureLevel(), threadToyLayout(s));
    assert.ok(old.tempo === undefined && old.ledges === undefined && old.threads!.every((t) => !t.note));
  }
});

// ───────────────────────────── contact ─────────────────────────────

test('CONTACT, one note a pass: touched on his body, crept past under its end, never one hung too high; again on the way back; none for a sloth put there', () => {
  withToy(() => {
    for (const s of SETTINGS) {
      const { sim, notes, threadAt } = play(s);
      const [touch, pass, high] = HUM_TOY.lone.map(threadAt);
      sim.useRealInput();
      sim.stand(HUM_TOY.lone[0] - 90, LOW);
      const cross: number[] = [];
      let last = sim.p.x;
      for (let i = 0; i < 400 && sim.p.x < HUM_TOY.lone[2] + 90; i++) {
        sim.frame({ right: true });
        for (const x of HUM_TOY.lone) if (last < x && sim.p.x >= x) cross.push(crossAt(last, sim.p.x, x, sim.t - DT, sim.t));
        last = sim.p.x;
      }
      sim.frame();
      const got = notes();
      console.log(`contact (${s}): ${got.map((n) => `thread ${n.thread} ${n.how} ${n.verdict} at ${n.t.toFixed(3)} s`).join('; ')}`);
      assert.deepEqual(got.map((n) => [n.thread, n.how]), [[touch.id, 'touch'], [pass.id, 'pass']], `${s}: one note each for the touched and the crept-past thread, none for the high one (${high.id})`);
      got.forEach((n, k) => assert.ok(Math.abs(n.t - cross[k]) < 1e-6, `${s}: thread ${n.thread}'s note is timed ${ms(n.t - cross[k])} from the moment his middle crossed it`));
      assert.ok(got.every((n) => n.phrase === undefined && n.beat === undefined), 'a lone thread is in no phrase');
      // back the other way: a new pass, a new note each
      for (let i = 0; i < 400 && sim.p.x > HUM_TOY.lone[0] - 90; i++) sim.frame({ left: true });
      sim.frame();
      assert.deepEqual(notes().slice(2).map((n) => [n.thread, n.how]), [[pass.id, 'pass'], [touch.id, 'touch']], `${s}: the way back plays them again, once each`);
      // dithering on its line is ONE pass: he must be HUM.rearm px clear before it can be played again
      const n0 = notes().length;
      sim.stand(HUM_TOY.lone[0] - 6, LOW);
      sim.frame();
      for (let k = 0; k < 8; k++) for (let i = 0; i < 5; i++) sim.frame(k % 2 ? { left: true } : { right: true });
      const dither = notes().length - n0;
      assert.ok(dither <= 1, `${s}: dithering on its line played it ${dither} times`);
      // put down on the far side of it (a respawn, a set-back): no pass, no note
      const n1 = notes().length;
      sim.stand(HUM_TOY.lone[0] - 200, LOW);
      sim.frame();
      sim.stand(HUM_TOY.lone[0] + 30, LOW);
      sim.frame();
      sim.frame();
      assert.equal(notes().length, n1, `${s}: a sloth put past it played it`);
    }
  });
});

// ───────────────────────────── the judge ─────────────────────────────

/** hang at the root's end, set off `shift` s after a ONE and creep the root; the notes of the creep's threads */
function creepRun(setting: Setting, shift: number) {
  const run = play(setting);
  const { sim } = run;
  const root = hangAtRoot(sim);
  const one = waitForOne(sim, setting, shift);
  const setOff = sim.t;
  creepPast(sim, root.x1 - 30);
  sim.frame();
  return { ...run, one, setOff, got: run.notes().filter((n) => n.phrase === 'creep') };
}

test('JUDGED on the beat: set off on ONE and a steady creep plays every thread TRUE, each note off by exactly his set-off (to the ms, not the step); half a beat out, every note SOFT', () => {
  withToy(() => {
    for (const s of SETTINGS) {
      const B = humToyBeat(s), w = humWindow(s === 'easy');
      const on = creepRun(s, 0);
      const err = on.setOff - on.one;
      console.log(`hum judge (${s}): beat ${B.toFixed(3)} s, threads ${(ROOT_SPEED * B).toFixed(2)} px apart, window +-${ms(w)}; set off ${ms(err)} from ONE -> ${on.got.map((n) => `${n.verdict} ${ms(n.off)}`).join(', ')}`);
      assert.equal(on.got.length, HUM_TOY.notes, `${s}: ${on.got.length} notes for ${HUM_TOY.notes} threads`);
      assert.ok(on.got.every((n) => n.how === 'touch'), 'hanging under the root his body meets each thread');
      on.got.forEach((n, i) => {
        const k = HUM_TOY.countIn + i;
        assert.equal(n.beat, k);
        assert.ok(Math.abs(n.due - (on.one + k * B)) < 1e-6, `${s}: note ${i + 1} is due on beat ${k} after his ONE (due ${n.due.toFixed(3)}, ONE ${on.one.toFixed(3)})`);
        assert.equal(n.verdict, 'true', `${s}: note ${i + 1} is ${n.verdict} (${ms(n.off)} off)`);
        // (the step is 33.3 ms: a note timed by the step alone would be up to a step out; this is his set-off's own error and no more)
        assert.ok(Math.abs(n.off - err) < 0.001, `${s}: note ${i + 1} is ${ms(n.off)} off, his set-off was ${ms(err)} off: the judge added ${ms(n.off - err)}`);
      });
      // rushing: he sets off half a beat after the ONE (no waiting for the count): every note is half a beat out, SOFT
      const rush = creepRun(s, B / 2);
      console.log(`hum judge (${s}), set off half a beat out: ${rush.got.map((n) => `${n.verdict} ${ms(n.off)}`).join(', ')}`);
      assert.equal(rush.got.length, HUM_TOY.notes);
      for (const n of rush.got) {
        assert.equal(n.verdict, 'soft', `${s}: a note ${ms(n.off)} off its beat was judged true`);
        assert.ok(Math.abs(Math.abs(n.off) - B / 2) < DT, `${s}: half a beat out reads ${ms(n.off)}`);
      }
    }
  });
});

test("the window's edges on the engine, both settings: a set-off just inside it plays TRUE, just outside SOFT, early and late; Easy's is the wider (and the PLANT)", () => {
  withToy(() => {
    for (const s of SETTINGS) {
      const w = humWindow(s === 'easy');
      for (const side of [1, -1]) {
        const inside = creepRun(s, side * (w - DT)), outside = creepRun(s, side * (w + DT));
        console.log(`hum window (${s}, ${side > 0 ? 'late' : 'early'}): set off ${ms(inside.setOff - inside.one)} -> ${inside.got.map((n) => n.verdict).join(' ')}; ${ms(outside.setOff - outside.one)} -> ${outside.got.map((n) => n.verdict).join(' ')}`);
        assert.ok(inside.got.length === HUM_TOY.notes && inside.got.every((n) => n.verdict === 'true'), `${s}: ${ms(side * (w - DT))} from ONE is inside the window`);
        assert.ok(outside.got.length === HUM_TOY.notes && outside.got.every((n) => n.verdict === 'soft'), `${s}: ${ms(side * (w + DT))} from ONE is outside the window`);
      }
    }
    // Normal's edge is SOFT on Normal and TRUE on Easy: Easy is the wider
    const at = HUM.window.normal + 2 * DT;
    assert.ok(creepRun('normal', at).got.every((n) => n.verdict === 'soft') && creepRun('easy', at).got.every((n) => n.verdict === 'true'), 'Easy forgives what Normal does not');
    // PLANT: with the window opened to a whole beat the rushed creep reads TRUE: the rush test above is what holds the window
    const keep = { ...HUM.window };
    (HUM.window as { normal: number }).normal = 1;
    try {
      const rush = creepRun('normal', humToyBeat('normal') / 2);
      console.log(`PLANT (window 1 s): the rushed creep reads ${rush.got.map((n) => n.verdict).join(' ')}`);
      assert.ok(rush.got.every((n) => n.verdict === 'true'), 'the plant: a window of a whole beat should call a rushed creep true');
    } finally {
      Object.assign(HUM.window, keep);
    }
  });
});

// ───────────────────────────── the climb ─────────────────────────────

test('the knotted hum climb: a note at the grab and one at each knot, a knot a BEAT on both settings (grabbed on ONE, a steady hold plays the scale TRUE)', () => {
  withToy(() => {
    for (const s of SETTINGS) {
      const { sim, notes, threadAt, tp } = play(s);
      const B = humToyBeat(s), th = threadAt(HUM_TOY.climb);
      const vine = sim.vines.find((v) => v.id === th.vineId)!;
      assert.ok(Math.abs(vine.climbSpeed! * B - HUM_TOY.knotGap) < 1e-9, `${s}: its climb is ${vine.climbSpeed} px/s, a knot (${HUM_TOY.knotGap} px) a beat (${B} s) is ${HUM_TOY.knotGap / B}`);
      sim.useRealInput();
      sim.stand(HUM_TOY.climb - 8, LOW);
      const one = waitForOne(sim, s);
      const high = LOW - 290;
      for (let i = 0; i < 400 && !(sim.p.grounded && Math.abs(sim.p.y - high) < 3); i++) sim.frame({ up: true });
      sim.frame();
      const got = notes().filter((n) => n.thread === th.id);
      console.log(`hum climb (${s}): ${vine.climbSpeed!.toFixed(1)} px/s; ${got.map((n) => `${n.how}${n.knot ?? ''} beat ${n.beat} ${n.verdict} ${ms(n.off)}`).join(', ')}`);
      assert.deepEqual(got.map((n) => [n.how, n.knot, n.beat]), [['grab', undefined, 0], ['knot', 1, 1], ['knot', 2, 2], ['knot', 3, 3]]);
      assert.ok(Math.abs(got[0].due - one) < 1e-6, 'the grab is due on his ONE');
      for (const n of got) {
        assert.equal(n.verdict, 'true', `${s}: ${n.how} ${n.knot ?? ''} is ${n.verdict} (${ms(n.off)})`);
        assert.ok(Math.abs(n.off - got[0].off) < 0.003, `${s}: knot ${n.knot} is ${ms(n.off - got[0].off)} off the grab's own timing: not a knot a beat`);
      }
      assert.ok(Math.abs(sim.p.y - high) < 3 && sim.p.grounded, `${s}: he did not reach the ledge at its top`);
      assert.ok(tp.humOf(th.id)!.gold, `${s}: the climb played clean is gold`);
    }
  });
});

// ───────────────────────────── the phrase ─────────────────────────────

test('the PHRASE: a clean try is told and turns its threads GOLD for good; a soft try is told and does not; a new try starts as he steps off its ledge (and at a respawn)', () => {
  withToy(() => {
    for (const s of SETTINGS) {
      const B = humToyBeat(s);
      // a soft try first
      const { sim, heard, tp, threadAt } = play(s);
      const ids = humToyNotes(s).map((x) => threadAt(x).id);
      const hums = () => ids.map((id) => tp.humOf(id)!);
      const phrases = () => heard.filter((e): e is HumPhraseEnd => e.kind === 'phrase' && e.phrase === 'creep');
      const golds = () => heard.filter((e): e is HumGold => e.kind === 'gold');
      let root = hangAtRoot(sim);
      waitForOne(sim, s, B / 2);
      creepPast(sim, root.x1 - 30);
      sim.frame();
      assert.deepEqual(phrases().map((e) => [e.true, e.total, e.clean]), [[0, HUM_TOY.notes, false]], `${s}: the soft try's tally`);
      assert.equal(golds().length, 0);
      assert.ok(hums().every((h) => !h.gold && !h.woke), `${s}: soft notes woke or gilded a thread`);
      // he comes back to the ledge and steps off it: a new try, and this one clean
      sim.stand(HUM_TOY.ledge[0] + 40, LOW);
      sim.frame();
      assert.ok(tp.phrases[0].on, 'he stands on the listening ledge');
      root = hangAtRoot(sim);
      assert.ok(!tp.phrases[0].on && tp.phrases[0].played === 0, 'stepping off the ledge starts the try again');
      const read = (sim.e.pieceHost as { bar: import('./phrase.ts').StageBar }).bar.phrase('creep');
      assert.ok(read.run >= 1 && tp.phrases[0].run === read.run && !read.listening, `${s}: the try is the phrase API's run (${tp.phrases[0].run} vs ${read.run})`);
      waitForOne(sim, s);
      creepPast(sim, humToyNotes(s)[2] + 20);
      assert.ok(hums().slice(0, 3).every((h) => h.woke && !h.gold) && hums().slice(3).every((h) => !h.woke), `${s}: a true note wakes its thread, and only its own`);
      creepPast(sim, root.x1 - 30);
      sim.frame();
      assert.deepEqual(phrases().slice(1).map((e) => [e.true, e.total, e.clean]), [[HUM_TOY.notes, HUM_TOY.notes, true]], `${s}: the clean try's tally`);
      assert.deepEqual(golds().map((e) => [e.phrase, e.threads]), [['creep', ids]]);
      assert.ok(hums().every((h) => h.gold), `${s}: the phrase played clean is gold`);
      assert.equal(tp.played.filter((n) => n.phrase === 'creep').length, 2 * HUM_TOY.notes, 'the played list keeps every note in order (the replay)');
      // gold is for good: a respawn keeps it, a later soft try keeps it, and it is not told gold twice
      (sim.e.pieces as Array<{ respawn?: (h: unknown) => void }>).forEach((p) => p.respawn?.(sim.e.pieceHost));
      assert.ok(hums().every((h) => h.gold) && tp.phrases[0].played === 0, `${s}: a respawn lost the gold, or kept the old tally`);
      root = hangAtRoot(sim);
      waitForOne(sim, s, B / 2);
      creepPast(sim, root.x1 - 30);
      sim.frame();
      assert.equal(phrases().length, 3);
      assert.equal(phrases()[2].clean, false);
      assert.ok(hums().every((h) => h.gold) && golds().length === 1, `${s}: a later soft try took the gold away`);
    }
  });
});

test('one soft note spoils a try: he stops for a moment mid-phrase, the notes after it are SOFT, the tally says so and nothing turns gold', () => {
  withToy(() => {
    const { sim, heard, tp } = play('normal');
    const root = hangAtRoot(sim);
    waitForOne(sim, 'normal');
    creepPast(sim, humToyNotes('normal')[2] + 10);
    sim.wait(0.4);
    creepPast(sim, root.x1 - 30);
    sim.frame();
    const end = heard.find((e): e is HumPhraseEnd => e.kind === 'phrase')!;
    assert.deepEqual([end.true, end.total, end.clean], [3, HUM_TOY.notes, false]);
    assert.ok(!heard.some((e) => e.kind === 'gold') && tp.phrases[0].gold === false);
  });
});

// ───────────────────────────── the score ─────────────────────────────

test('the SCORE: a sloth who stands still on a listening ledge is shown the phrase in order, one thread a beat from the next beat; a walker is not; armed again each visit', () => {
  withToy(() => {
    for (const s of SETTINGS) {
      const { sim, tp, threadAt } = play(s);
      const B = humToyBeat(s), calm = STILLNESS[s].calmIn;
      const hums = humToyNotes(s).map((x) => tp.humOf(threadAt(x).id)!);
      const awake = () => hums.filter((h) => h.woke).length;
      // walking across the ledge, never stopping: nothing wakes
      sim.stand(HUM_TOY.ledge[0] - 60, LOW);
      for (let i = 0; i < 60 && sim.p.x < HUM_TOY.ledge[1] - 10; i++) sim.frame({ right: true });
      assert.equal(awake(), 0, `${s}: the score played for a sloth who never stopped`);
      assert.ok(hums.every((h) => h.wakeAt === Infinity));
      // off the ledge and back, standing still: each thread wakes on its own beat, in order
      sim.stand(HUM_TOY.ledge[0] - 200, LOW);
      sim.frame();
      sim.stand(HUM_TOY.ledge[0] + 80, LOW);
      const t0 = sim.t;
      const wokeAt: number[] = hums.map(() => -1);
      for (let i = 0; i < 30 * 12 && wokeAt.some((t) => t < 0); i++) {
        sim.frame();
        hums.forEach((h, k) => { if (wokeAt[k] < 0 && h.woke) wokeAt[k] = sim.t; });
      }
      const first = Math.ceil((t0 + calm) / B - 1e-6) * B;
      console.log(`hum score (${s}): still from ${t0.toFixed(2)} s, calm ${calm} s, beat ${B.toFixed(3)} s; woke at ${wokeAt.map((t) => t.toFixed(2)).join(' / ')} (the beats from ${first.toFixed(2)})`);
      wokeAt.forEach((t, k) => {
        const due = first + k * B;
        assert.ok(t >= due - 1e-6 && t <= due + B + 2 * DT, `${s}: thread ${k + 1} woke at ${t.toFixed(3)} s, its beat of the score is ${due.toFixed(3)} s`);
        if (k) assert.ok(Math.abs(t - wokeAt[k - 1] - B) <= DT + 1e-6, `${s}: thread ${k + 1} woke ${ms(t - wokeAt[k - 1])} after the one before it (a beat is ${ms(B)})`);
      });
      // still standing there: it does not play again by itself; off the ledge and back, it does (asleep again, then in order)
      sim.wait(2 * B);
      assert.equal(awake(), HUM_TOY.notes);
      sim.stand(HUM_TOY.ledge[0] - 200, LOW);
      sim.frame();
      sim.stand(HUM_TOY.ledge[0] + 80, LOW);
      sim.wait(calm + 2 * DT);
      assert.equal(awake(), 0, `${s}: back on the ledge and still, the score starts again from asleep`);
      sim.wait(B * 2.5);
      assert.ok(awake() >= 2 && awake() <= 3, `${s}: ${awake()} awake 2.5 beats into the second showing`);
    }
  });
});

// ───────────────────────────── the bots: KEEP THE BEAT ─────────────────────────────

/** a bot's run of the toy and what its hum told: each phrase's tallies and the creep's notes */
function botRun(who: FirstTimer, setting: Setting, seed: number) {
  setDifficulty(setting);
  const heard: HumEvent[] = [];
  let hooked = false;
  const r = firstTimer(HUM_FIXTURE_ID, seed, { ...who, setting }, { cap: 120, onFrame: (sim) => { if (!hooked) { hooked = true; onHum(sim.stage, (e) => heard.push(e)); } } });
  const ends = heard.filter((e): e is HumPhraseEnd => e.kind === 'phrase');
  const creep = heard.filter((e): e is HumNote => e.kind === 'note' && e.phrase === 'creep');
  const clean = (ph: string) => ends.some((e) => e.phrase === ph && e.clean);
  return { r, ends, creep, clean };
}
const BOTS = [FT_ADULT, FT_KID, FT_CHILD, FT_MIDDLE, FT_EXPERT];

test('KEEP THE BEAT (firsttimer.ts HUM_SKILL): every bot, seeds 1-16, both settings, stops still on the root and sets off on its moment, and a steady creep plays the creep phrase CLEAN; the hum climb is taken on its beat and climbed clean; red with the skill off, SOFT when he rushes (the plants)', () => {
  withToy(() => {
    let runs = 0, both = 0, worst = 0, tries = 0;
    const bad: string[] = [];
    for (const who of BOTS) for (const s of SETTINGS) for (let seed = 1; seed <= 16; seed++) {
      const { r, creep, clean, ends } = botRun(who, s, seed);
      runs++;
      // (the notes of the clean try: the creep's last notes up to its clean tally; a missed catch before it is an earlier try)
      const end = ends.find((e) => e.phrase === 'creep' && e.clean);
      if (end) for (const n of creep.filter((n) => n.t <= end.t).slice(-HUM_TOY.notes)) worst = Math.max(worst, Math.abs(n.off));
      tries += ends.filter((e) => e.phrase === 'creep').length;
      if (r.end === 'shrine' && r.rescues === 0 && clean('creep') && clean('climb')) both++;
      else bad.push(`${who.name} ${s} ${seed}: ${r.end}, rescues ${r.rescues}, creep ${clean('creep')}, climb ${clean('climb')}`);
    }
    console.log(`KEEP THE BEAT: ${both}/${runs} runs reach the shrine unrescued with both phrases CLEAN (creep 6/6, climb 4/4); the clean tries' worst creep note ${ms(worst)} off its beat; ${tries} creep tries told in ${runs} runs (a missed catch is a try)${bad.length ? `; not: ${bad.join('; ')}` : ''}`);
    assert.equal(both, runs, bad.join('; '));
    // PLANT 1: the skill off, the same bots creep on as they caught the root, on no beat: the creep is never clean
    HUM_SKILL.keepBeat = false;
    try {
      let off = 0, offRuns = 0;
      for (const who of BOTS) for (const s of SETTINGS) for (let seed = 1; seed <= 4; seed++, offRuns++) if (botRun(who, s, seed).clean('creep')) off++;
      console.log(`PLANT (keepBeat off): ${off}/${offRuns} runs play the creep clean`);
      assert.ok(off <= offRuns / 4, `the plant: with the skill off ${off}/${offRuns} runs still play the creep clean`);
    } finally {
      HUM_SKILL.keepBeat = true;
    }
    // PLANT 2: he rushes, setting off half a beat after his moment: the same steady creep, every creep note SOFT (the judge bites)
    for (const s of SETTINGS) {
      HUM_SKILL.rush = humToyBeat(s) / 2;
      try {
        let soft = 0, notes = 0;
        for (const who of BOTS) for (let seed = 1; seed <= 4; seed++) {
          const { creep, clean } = botRun(who, s, seed);
          assert.ok(!clean('creep'), `${who.name} ${s} ${seed}: rushed, the creep played clean`);
          notes += creep.length;
          soft += creep.filter((n) => n.verdict === 'soft').length;
        }
        console.log(`PLANT (rush half a beat, ${s}): ${soft}/${notes} creep notes SOFT`);
        assert.equal(soft, notes, `${s}: a rushed creep note was judged TRUE`);
      } finally {
        HUM_SKILL.rush = 0;
      }
    }
  });
});

test('a SKIPPED knot (the lead\'s ruling): caught above the lowest knot, that knot is a SOFT note (how skip), the phrase is told and not clean, nothing gold; the PLANT: no skip and the tally is never told', () => {
  withToy(() => {
    /** catch the toy's climb in the air, his paws over its lowest knot and under the next; the climb's notes and its tallies */
    const caught = (s: Setting) => {
      const { sim, heard, tp, threadAt } = play(s);
      const th = threadAt(HUM_TOY.climb);
      const [k3, k2, k1] = threadKnots(th);
      sim.useRealInput();
      sim.stand(HUM_TOY.climb - 8, LOW);
      sim.frame();
      // (in the air at the thread, his paws half way between the lowest knot and the next, rising no more: up takes it there)
      const y = (k1 + k2) / 2 + HUM.paws;
      Object.assign(sim.p, { y, vy: 0, grounded: false });
      for (let i = 0; i < 3 && !sim.p.climbing; i++) sim.frame({ up: true });
      assert.ok(sim.p.climbing, `${s}: he did not take the climb in the air`);
      for (let i = 0; i < 400 && !(sim.p.grounded && sim.p.y < k3); i++) sim.frame({ up: true });
      sim.frame();
      const got = heard.filter((e): e is HumNote => e.kind === 'note' && e.thread === th.id);
      const ends = heard.filter((e): e is HumPhraseEnd => e.kind === 'phrase' && e.phrase === 'climb');
      return { got, ends, gold: tp.humOf(th.id)!.gold, golds: heard.filter((e) => e.kind === 'gold').length };
    };
    for (const s of SETTINGS) {
      const { got, ends, gold, golds } = caught(s);
      console.log(`hum skip (${s}): ${got.map((n) => `${n.how}${n.knot ?? ''} ${n.verdict}`).join(', ')}; told ${ends.map((e) => `${e.true}/${e.total}${e.clean ? ' clean' : ''}`).join(', ')}`);
      assert.deepEqual(got.map((n) => [n.how, n.knot]), [['grab', undefined], ['skip', 1], ['knot', 2], ['knot', 3]], `${s}: the grab, the lowest knot skipped, then the two above`);
      assert.equal(got[1].verdict, 'soft', `${s}: a skip is SOFT`);
      assert.equal(got.filter((n) => n.how === 'skip').length, 1);
      assert.ok(Math.abs(got[1].t - got[0].t) < 1e-9, `${s}: the skip is timed at the catch that left it behind`);
      assert.equal(ends.length, 1, `${s}: the phrase was told ${ends.length} times`);
      assert.ok(!ends[0].clean && ends[0].total === HUM_TOY.knots + 1 && ends[0].true <= HUM_TOY.knots, `${s}: the tally ${JSON.stringify(ends[0])}`);
      assert.ok(!gold && golds === 0, `${s}: a try with a skip turned gold`);
    }
    // PLANT: no skip (the skipped knot left unplayed, as before the ruling): the phrase never completes and is never told
    const proto = (ThreadPieceClass as unknown as { prototype: { play: (...a: unknown[]) => void } }).prototype;
    const real = proto.play;
    proto.play = function (this: unknown, ...a: unknown[]) { if (a[2] !== 'skip') real.apply(this, a); };
    try {
      const { got, ends } = caught('normal');
      console.log(`PLANT (no skip): ${got.map((n) => `${n.how}${n.knot ?? ''}`).join(', ')}; told ${ends.length}`);
      assert.equal(ends.length, 0, 'the plant: with no skip the tally should never be told');
    } finally {
      proto.play = real;
    }
  });
});
