// npx tsx --test src/game/frogLine.test.ts
/**
 * THE FROG LINE (W3-KIT K7; frogLine.ts, pieces/frogLinePiece.ts) and the WALKER WITH NO BODY that writes its toy's beat (beatScript.ts,
 * pieces/beatScriptPiece.ts), on the toy row 3-95 (threadFixtureStage.ts frogToyLayout), the real engine, Normal and Easy:
 *   - the walker's script keeps all eight fields of the beat true, frame by frame;
 *   - the frogs hop ONE print a footfall, each frog, the frame it lands; ZERO hops in a stop, where every frog sits frozen on its print;
 *   - THE FROGS LIVE IN THE PRINTS: a hop only when a NEW print is laid; a landing on a print already made is no hop (a beat by hand);
 *   - his respawn alone moves no frog; a beat that starts over re-forms the line at once;
 *   - a stamp bounces each up and back down on its own print; the line scatters to its pool on its cue, the frogs its row keeps staying;
 *   - no hit box: a bot's run with the line laid is the same run, frame for frame, as with none.
 * (in src/game so the CI's test list runs it: ciTests.test.ts)
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout, type Setting } from './direct/lay.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { beatWriterFaults, claimFootBeat, footBeat, resetFootBeat, type FootBeat } from './footBeat.ts';
import { beatEvery, beatStep, checkBeatScript, newBeatRun, type BeatScript } from './beatScript.ts';
import { FROG, checkFrogLine, frogAt, hopLift, newFrog, printAt, scatterFrogs, type FrogLine } from './frogLine.ts';
import { FROG_K } from './frogLineArt.ts';
import { FROG_FRAMES } from './frogAtlasData.ts';
import { FrogLinePiece } from './pieces/frogLinePiece.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import { PIECE_KINDS } from './pieces/index.ts';
import { FROG_FIXTURE_ID, FROG_TOY, frogToyLayout, threadFixtureConfig, threadFixtureFor, threadFixtureLevel } from './threadFixtureStage.ts';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { loadInventory } from './art/catalogFiles.ts';
import { firstTimer, FT_ADULT, FT_KID } from '../../tools/inspect/firsttimer.ts';

const DT = 1 / 30;
const SETTINGS: Setting[] = ['normal', 'easy'];

function withToy<T>(lay: (s: Setting) => DirectLayout, fn: () => T): T {
  DIRECT_LEVELS[FROG_FIXTURE_ID] = { id: FROG_FIXTURE_ID, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(FROG_FIXTURE_ID), fn);
  } finally {
    delete DIRECT_LEVELS[FROG_FIXTURE_ID];
    setDifficulty('normal');
  }
}
const play = (setting: Setting): RealPlay => {
  setDifficulty(setting);
  return new RealPlay(FROG_FIXTURE_ID, 1);
};
const pieceOf = (sim: RealPlay): FrogLinePiece => (sim.e.pieces as Array<{ kind: string }>).find((p) => p.kind === 'frog-line') as unknown as FrogLinePiece;
/** the toy with no scatter: the line keeps all its frogs the whole script */
const noScatter = (s: Setting): DirectLayout => {
  const L = frogToyLayout(s);
  for (const b of L.beats) for (const f of b.frogLines ?? []) delete f.scatter;
  return L;
};

// ───────────────────────────── the walker with no body ─────────────────────────────

test('the scripted walker keeps all eight fields of the beat true: a landing a footfall on its next print, `next` counting down to it, not walking in a stop, a stamp of weight 2', () => {
  for (const easy of [false, true]) {
    const s: BeatScript = { beat: 'w', prints: [100, 250, 400, 550, 700, 850], every: 0.8, easy: 1.25, moves: [{ stop: 1 }, { steps: 3 }, { stop: 2 }, { stamp: true }, { stop: 1 }, { half: true }, { rumble: true }, { steps: 2 }] };
    assert.deepEqual(checkBeatScript(s), []);
    const every = beatEvery(s, easy);
    assert.equal(every, easy ? 1 : 0.8);
    const b: FootBeat = footBeat({}, 'w'), r = newBeatRun(s);
    const lands: Array<{ t: number; x: number; w: number; nextBefore: number }> = [];
    let t = 0, last = 0, nextBefore = Infinity, stopWalking = 0, stopFrames = 0;
    for (let i = 0; i < Math.round(14 / DT); i++) {
      t += DT;
      beatStep(s, r, b, DT, t, easy);
      assert.equal(b.every, every);
      for (; last < b.steps; last++) lands.push({ t: +t.toFixed(3), x: b.x, w: b.weight, nextBefore });
      nextBefore = b.next;
      // (the first stop: the walker says it is not walking and no landing is due)
      if (t < 1 - DT) { stopFrames++; if (b.walking || b.next !== Infinity) stopWalking++; }
      if (b.walking) assert.ok(b.next <= every + 1e-6 || b.next === Infinity, `next ${b.next} is over one footfall`);
    }
    assert.equal(stopWalking, 0, `walking or a landing due on ${stopWalking} of ${stopFrames} frames of the first stop`);
    assert.deepEqual(lands.map((l) => l.w), [1, 1, 1, 2, 0.5, 1, 1], 'three steps, a stamp, a half-step, two steps');
    assert.deepEqual(lands.map((l) => l.x), [250, 400, 550, 550, 550, 700, 850], 'each step on its next print; a stamp and a half-step in place');
    // the steps land `every` s apart, and the frame before each `next` was under a frame
    for (const k of [1, 2]) assert.ok(Math.abs(lands[k].t - lands[k - 1].t - every) <= DT + 1e-6, `steps ${every} s apart (${lands[k - 1].t} to ${lands[k].t})`);
    for (const k of [0, 1, 2, 5, 6]) assert.ok(lands[k].nextBefore <= DT + 1e-6, `the frame before landing ${k}, next was ${lands[k].nextBefore}`);
    assert.equal(b.flashes, 1);
    assert.ok(r.ended && !b.walking && b.next === Infinity, 'its moves done, it stands');
    assert.equal(b.steps, 7);
  }
  // looped: the beat starts over (a lower count: a reader's re-sync) and it walks its prints again
  const loop: BeatScript = { beat: 'l', prints: [0, 100, 200], every: 0.5, moves: [{ steps: 2 }, { stop: 0.5 }], loop: true };
  const b = footBeat({}, 'l'), r = newBeatRun(loop);
  const counts: number[] = [];
  for (let i = 0, t = 0; i < Math.round(3.2 / DT); i++) { t += DT; beatStep(loop, r, b, DT, t, false); counts.push(b.steps); }
  assert.ok(counts.includes(2) && counts.lastIndexOf(0) > counts.indexOf(2), 'the count goes back to 0 as it starts round again');
  assert.equal(Math.max(...counts), 2);
  // refused, in words
  assert.match(checkBeatScript({ ...loop, every: 0 })[0], /every must be above 0/);
  assert.match(checkBeatScript({ ...loop, easy: 0.5 })[0], /Easy is never quicker/);
  assert.match(checkBeatScript({ ...loop, moves: [{ steps: 5 }] })[0], /walk 5 prints from print 0, and it has 3/);
  assert.match(checkBeatScript({ ...loop, moves: [] }).join(' '), /no moves/);
});

test('ONE writer a beat: the lay refuses two walkers on one beat name, and a second writer is refused at the start (the plant: two on one name)', () => {
  const walker = (beat: string): BeatScript => ({ beat, prints: [0, 100, 200], every: 0.5, moves: [{ steps: 2 }] });
  const lay = (walkers: BeatScript[]) => layDirect(threadFixtureLevel(FROG_FIXTURE_ID), { ...frogToyLayout('normal'), beats: [{ name: 'x', x0: 0, x1: 300, floors: [{ x0: 0, x1: 300, y: 770 }], walkers }] });
  // each on its own name: laid
  assert.equal(lay([walker('giant'), walker('far-off')]).walkers!.length, 2);
  assert.deepEqual(beatWriterFaults([{ beat: 'giant', by: 'gait 1' }, { beat: 'far-off', by: 'walker 1' }]), []);
  // PLANT: two on one name: refused, with both writers named
  assert.throws(() => lay([walker('giant'), walker('giant')]), /footfall beat "giant" has two writers: walker 1 and walker 2/);
  assert.match(beatWriterFaults([{ beat: 'giant', by: 'gait 1' }, { beat: 'giant', by: 'walker 1' }])[0], /two writers: gait 1 and walker 1/);
  // and at the start, whoever the writers are (a creature's gait and a script that no one lay knows both of): the second is refused
  const stage = {};
  const b = claimFootBeat(stage, 'giant', 'gait 1');
  assert.equal(b, footBeat(stage, 'giant'));
  assert.equal(claimFootBeat(stage, 'giant', 'gait 1'), b, 'the same writer again (the stage started again) is the same claim');
  assert.throws(() => claimFootBeat(stage, 'giant', 'beat-script 1'), /has two writers: gait 1 and beat-script 1/);
  assert.equal(claimFootBeat(stage, 'frogs', 'beat-script 1'), footBeat(stage, 'frogs'), 'another name is its own beat');
  assert.doesNotThrow(() => claimFootBeat({}, 'giant', 'beat-script 1'), "another stage's beat is its own");
});

// ───────────────────────────── the frog, pure ─────────────────────────────

test('a frog: its place is its slot behind the walker; a hop is higher the longer it is, within bounds; a line that cannot work is refused in words', () => {
  const prints = Array.from({ length: 8 }, (_, i) => ({ x: 100 + i * 150, y: 700 }));
  const line: FrogLine = { id: 1, beat: 'w', prints, slots: [1, 2, 4], from: 5 };
  assert.deepEqual(checkFrogLine(line), []);
  assert.deepEqual(line.slots.map((_, k) => newFrog(line, k).i), [4, 3, 1], 'slots 1, 2 and 4 behind print 5 (print 2 left empty: his place)');
  assert.equal(newFrog({ ...line, from: undefined }, 2).i, 0, 'with no `from` the walker starts on the largest slot: the last frog on the first print');
  assert.equal(printAt(prints, 560), 3);
  assert.ok(hopLift(150) > hopLift(60) && hopLift(20) === FROG.liftMin && hopLift(900) === FROG.liftMax);
  const at = { x: 0, y: 0, lift: 0 };
  const f = newFrog(line, 0);
  assert.deepEqual({ ...frogAt(line, f, at) }, { x: prints[4].x, y: 700, lift: 0 });
  assert.match(checkFrogLine({ ...line, slots: [0, 1] })[0], /1 or more \(never on its own print\)/);
  assert.match(checkFrogLine({ ...line, slots: [2, 2] })[0], /two frogs on one slot/);
  assert.match(checkFrogLine({ ...line, slots: [1, 7], from: 5 })[0], /has no print to sit on/);
  assert.match(checkFrogLine({ ...line, from: 9 })[0], /starts on print 9 of 8/);
  assert.match(checkFrogLine({ ...line, scatter: { on: 'cue', pool: { x: 0, y: 0 }, stay: 5 } })[0], /5 frogs cannot stay of 3/);
  assert.match(checkFrogLine({ ...line, prints: [prints[0]], slots: [1], from: 0 }).join(' '), /two prints or more/);
  assert.throws(() => layDirect(threadFixtureLevel(FROG_FIXTURE_ID), { ...frogToyLayout('normal'), beats: [{ name: 'x', x0: 0, x1: 100, frogLines: [{ beat: 'w', prints, slots: [2, 2] }] }] }), /two frogs on one slot/);
});

test("sized against Pokey from the catalog: the sitting frog (frog-atlas#idle) is drawn a quarter of his height", async () => {
  const inv = await loadInventory('cast');
  const row = inv.byId('B4:enemies/frog-atlas#idle');
  assert.ok(row, 'the catalog has no row for the sitting frog');
  assert.equal(row.h, FROG_FRAMES.idle.h, "the catalog's frame and the atlas's are one size");
  const tall = row.h * FROG_K;
  console.log(`cave frog: ${(FROG_FRAMES.idle.w * FROG_K).toFixed(1)} x ${tall.toFixed(1)} px sitting = ${(tall / inv.pokeyUnits).toFixed(2)} of Pokey (${inv.pokeyUnits})`);
  assert.ok(Math.abs(tall / inv.pokeyUnits - FROG.tall) < 0.005);
  assert.ok(FROG.tall >= 0.2 && FROG.tall <= 0.3, 'small: a quarter of him, never a creature his size');
});

// ───────────────────────────── on the engine ─────────────────────────────

test('ONE hop a footfall, each frog, the frame it lands; ZERO hops in a stop, every frog frozen on its print: counted frame by frame, both settings', () => {
  withToy(noScatter, () => {
    for (const s of SETTINGS) {
      const sim = play(s), fp = pieceOf(sim), run = fp.runs[0];
      const beat = footBeat(sim.stage, FROG_TOY.beat);
      const frogs = run.frogs.length;
      const at = { x: 0, y: 0, lift: 0 };
      const where = () => run.frogs.map((f) => { const p = frogAt(run.line, f, at); return `${p.x.toFixed(2)},${p.y.toFixed(2)},${p.lift.toFixed(2)},${f.phase}`; }).join(' ');
      let steps = 0, stamps = 0, hopsOnFootfall = 0, hopsElsewhere = 0, stopFrames = 0, stopMoved = 0, stopHops = 0, lastLand = -Infinity, prevSteps = beat.steps, prevHops = run.hops, prevWhere = where();
      const perFootfall: number[] = [];
      // (one whole round of the toy's script, less its last frames: 10 steps, a stamp, four stops)
      const round = FROG_TOY.moves.reduce((a, m) => a + ('stop' in m ? m.stop : 'steps' in m ? m.steps * beatEvery(FROG_TOY, s === 'easy') : 0), 0);
      for (let i = 0; i < Math.round((round - 0.3) / DT); i++) {
        sim.frame();
        const landed = beat.steps - prevSteps, hops = run.hops - prevHops;
        if (landed > 0) {
          lastLand = sim.t;
          if (beat.weight >= FROG.stamp) stamps++; else { steps++; perFootfall.push(hops); hopsOnFootfall += hops; }
        } else hopsElsewhere += hops;
        // a stop: the walker says it is not walking; from a hop's length after the last landing every frame is counted
        const w = where();
        if (!beat.walking && landed === 0 && sim.t - lastLand > Math.max(FROG.air + FROG.land, FROG.bounceAir + FROG.land) + 2 * DT) {
          stopFrames++;
          stopHops += hops;
          if (w !== prevWhere || run.frogs.some((f) => f.phase !== 'sit')) stopMoved++;
        }
        prevSteps = beat.steps; prevHops = run.hops; prevWhere = w;
      }
      console.log(`frog line (${s}): ${steps} footfalls, hops on the footfall's own frame ${hopsOnFootfall} (${frogs} frogs: ${perFootfall.join(' ')}), hops on any other frame ${hopsElsewhere}; stop frames ${stopFrames}: hops ${stopHops}, frames a frog moved ${stopMoved}; stamps ${stamps}, bounces ${run.bounces}`);
      assert.equal(steps, 10, `${s}: the toy's round has 10 footfalls`);
      assert.deepEqual(perFootfall, Array(10).fill(frogs), `${s}: every frog hops once on every footfall, the frame it lands`);
      assert.equal(hopsElsewhere, 0, `${s}: a hop began on a frame no foot landed`);
      assert.equal(run.hops, steps * frogs);
      assert.equal(run.footfalls, 10);
      assert.ok(stopFrames > 120, `${s}: only ${stopFrames} stop frames counted`);
      assert.equal(stopHops, 0, `${s}: a hop in a stop`);
      assert.equal(stopMoved, 0, `${s}: a frog moved on ${stopMoved} of ${stopFrames} stop frames`);
      // each frog ends its slot behind the walker's print: the line kept its shape (and his empty place) the whole way
      const walker = printAt(run.line.prints, beat.x);
      assert.deepEqual(run.frogs.map((f) => walker - f.i), [...FROG_TOY.slots], `${s}: the line's places behind the walker`);
      assert.equal(stamps, 1);
    }
  });
});

test("a STAMP bounces every frog straight up and back down on its own print, unhurt; it is no hop; before a footfall each frog crouches", () => {
  withToy(noScatter, () => {
    for (const s of SETTINGS) {
      const sim = play(s), fp = pieceOf(sim), run = fp.runs[0];
      const beat = footBeat(sim.stage, FROG_TOY.beat);
      const at = { x: 0, y: 0, lift: 0 };
      let crouchedBefore = 0, footfalls = 0, prev = beat.steps, wasPrep = false;
      // to the stamp
      for (let i = 0; i < 3000 && !(beat.steps > prev && beat.weight >= FROG.stamp); i++) {
        prev = beat.steps;
        wasPrep = run.frogs.every((f) => f.phase === 'prep');
        sim.frame();
        if (beat.steps > prev && beat.weight < FROG.stamp) { footfalls++; if (wasPrep) crouchedBefore++; }
      }
      assert.ok(beat.weight >= FROG.stamp, `${s}: no stamp came`);
      assert.equal(crouchedBefore, footfalls, `${s}: the line crouched the frame before ${crouchedBefore} of ${footfalls} footfalls (it shows the move a moment ahead)`);
      const prints = run.frogs.map((f) => f.i), hops = run.hops;
      assert.ok(run.frogs.every((f) => f.phase === 'bounce'), `${s}: every frog is bounced`);
      let top = 0, xMoved = 0, frames = 0;
      for (; frames < 60 && run.frogs.some((f) => f.phase !== 'sit'); frames++) {
        sim.frame();
        run.frogs.forEach((f, k) => { const p = frogAt(run.line, f, at); top = Math.max(top, p.lift); if (p.x !== run.line.prints[prints[k]].x) xMoved++; });
      }
      console.log(`frog line stamp (${s}): ${run.bounces} frogs bounced ${top.toFixed(1)} px up, down and sitting in ${(frames * DT).toFixed(2)} s; frames off its own print ${xMoved}; hops counted ${run.hops - hops}`);
      assert.equal(run.bounces, run.frogs.length);
      assert.ok(top > FROG.bounceUp * 0.95 && top <= FROG.bounceUp, `${s}: bounced ${top.toFixed(1)} px`);
      assert.equal(xMoved, 0, `${s}: a bounced frog left its own print`);
      assert.deepEqual(run.frogs.map((f) => f.i), prints);
      assert.equal(run.hops, hops, `${s}: a stamp counted as a hop`);
      assert.ok(frames * DT <= FROG.bounceAir + FROG.land + 2 * DT);
    }
  });
});

test("the SCATTER: as the walker's landing reaches the line's mark the frogs go to the pool in turn and are gone; the ones its row keeps stay and hop on; a cue does the same", () => {
  withToy(frogToyLayout, () => {
    for (const s of SETTINGS) {
      const sim = play(s), fp = pieceOf(sim), run = fp.runs[0];
      const beat = footBeat(sim.stage, FROG_TOY.beat);
      const at = { x: 0, y: 0, lift: 0 };
      for (let i = 0; i < 3000 && !run.scattered; i++) sim.frame();
      assert.ok(run.scattered, `${s}: the line never scattered`);
      assert.equal(beat.x, FROG_TOY.prints[13], `${s}: it scatters as the walker lands on its mark`);
      const stayers = run.frogs.filter((f) => f.phase !== 'flee'), fled = run.frogs.filter((f) => f.phase === 'flee');
      assert.equal(stayers.length, FROG_TOY.stay);
      assert.equal(stayers[0].slot, Math.min(...FROG_TOY.slots), `${s}: the frog nearest the walker stays`);
      // the fleeing frogs set off in turn, never two the same frame, and each ends at the pool
      const leftAt: number[] = fled.map(() => -1), goneAt: number[] = fled.map(() => -1);
      const hops = run.hops, steps = beat.steps;
      let frames = 0;
      for (; frames < 120 && goneAt.some((g) => g < 0); frames++) {
        sim.frame();
        fled.forEach((f, k) => {
          if (leftAt[k] < 0 && f.phase === 'flee' && f.t >= 0) leftAt[k] = frames;
          if (goneAt[k] < 0 && f.phase === 'gone') goneAt[k] = frames;
        });
      }
      console.log(`frog line scatter (${s}): ${fled.length} frogs left at frames ${leftAt.join(' / ')}, gone at ${goneAt.join(' / ')} (${(Math.max(...goneAt) * DT).toFixed(2)} s); ${stayers.length} stayed`);
      assert.ok(goneAt.every((g) => g > 0), `${s}: a frog never reached the pool`);
      assert.equal(new Set(leftAt).size, fled.length, `${s}: they go in turn`);
      for (const f of fled) assert.deepEqual({ x: frogAt(run.line, f, at).x, y: frogAt(run.line, f, at).y }, { ...FROG_TOY.pool });
      // the stayer hops on with the walker's next two footfalls (the last of its round), and no fled frog hops again
      for (let i = 0; i < 200 && beat.steps < steps + 2; i++) sim.frame();
      assert.equal(beat.steps, steps + 2);
      assert.equal(run.hops - hops, 2 * stayers.length, `${s}: the stayer hops on (${run.hops - hops} hops in 2 footfalls)`);
      // his respawn alone moves no frog (the walker stayed where it was: its beat kept its count)...
      const was = run.frogs.map((f) => `${f.i} ${f.phase}`);
      fp.respawn();
      assert.deepEqual(run.frogs.map((f) => `${f.i} ${f.phase}`), was, `${s}: a respawn that left the walker in place moved a frog`);
      assert.ok(run.scattered);
      // ...and a walker that went back to its start (its beat starts over) has the whole line back with it, at once
      resetFootBeat(beat);
      fp.respawn();
      assert.ok(run.frogs.every((f) => f.phase === 'sit') && !run.scattered);
      assert.deepEqual(run.frogs.map((f) => f.i), FROG_TOY.slots.map((sl) => (run.line.from ?? Math.max(...FROG_TOY.slots)) - sl), `${s}: the line is back on its first prints`);
    }
  });
  // on a cue, from another piece
  withToy((s) => { const L = frogToyLayout(s); L.beats[0].frogLines![0].scatter = { on: 'cue', pool: { ...FROG_TOY.pool } }; return L; }, () => {
    const sim = play('normal'), run = pieceOf(sim).runs[0];
    sim.wait(8);
    assert.ok(!run.scattered, 'a cue line scattered by itself');
    scatterFrogs(sim.stage, run.line.id);
    sim.frame();
    assert.ok(run.scattered && run.frogs.every((f) => f.phase === 'flee'), 'the cue scatters every frog (none kept)');
  });
});

test("a beat that starts over re-forms the line at once, as the stage started (the scattered frogs too); at its next new print every frog is in its place behind the walker", () => {
  withToy(frogToyLayout, () => {
    const sim = play('normal'), run = pieceOf(sim).runs[0];
    const beat = footBeat(sim.stage, FROG_TOY.beat);
    let prev = beat.steps, wrapped = false, scattered = false;
    for (let i = 0; i < 4000 && !wrapped; i++) { scattered = run.scattered; sim.frame(); if (beat.steps < prev) wrapped = true; prev = beat.steps; }
    assert.ok(wrapped && scattered, 'the toy walked its round and its line scattered');
    // (the frame its count dropped: every frog sits on its first print again, none left in the pool)
    const from = run.line.from ?? Math.max(...FROG_TOY.slots);
    assert.ok(!run.scattered && run.frogs.every((f) => f.phase === 'sit'));
    assert.deepEqual(run.frogs.map((f) => f.i), FROG_TOY.slots.map((sl) => from - sl), 'the line is back on its first prints');
    for (let i = 0; i < 400 && beat.steps < 1; i++) sim.frame();
    // (the hop into its place: 0.42 s in the air and its landing, well inside the 0.8 s to the next footfall)
    for (let i = 0; i < 20; i++) sim.frame();
    const walker = printAt(run.line.prints, beat.x);
    assert.deepEqual(run.frogs.map((f) => walker - f.i), [...FROG_TOY.slots], 'every frog is in its place behind the walker again');
    assert.ok(!run.scattered);
  });
});

test("THE FROGS LIVE IN THE PRINTS: a frog hops only when a NEW print is laid; a landing on a print already made (a hind foot's, a half-step's, one marking time) is no hop, even for a frog short of its place; every frame a frog sits still it sits on a print", () => {
  // (a beat written by hand, as a four-footed walker writes it: a front foot on a new print, a hind foot on an old one, a half-step)
  const stage = {} as GeneratedStage, beat = footBeat(stage, 'by hand');
  const prints = Array.from({ length: 12 }, (_, i) => ({ x: 100 + i * 160, y: 500 }));
  const fp = new FrogLinePiece(stage, [{ id: 1, beat: 'by hand', prints, slots: [2, 3], from: 4 }]), run = fp.runs[0];
  const at = { x: 0, y: 0, lift: 0 };
  let sat = 0, onPrint = 0;
  const land = (i: number, weight = 1) => {
    beat.steps += 1; beat.x = prints[i].x; beat.weight = weight; beat.walking = true; beat.next = 0.8;
    for (let k = 0; k < 24; k++) {
      fp.step(DT);
      for (const f of run.frogs) if (f.phase !== 'air') { sat++; if (prints.some((q) => q.x === frogAt(run.line, f, at).x && q.y === at.y) && at.lift === 0) onPrint++; }
    }
  };
  const seats = () => run.frogs.map((f) => f.i);
  land(5);
  assert.deepEqual([run.hops, run.laid, seats()], [2, 1, [3, 2]], 'a new print: one hop each, into its place');
  land(2);
  assert.deepEqual([run.hops, run.laid, seats()], [2, 1, [3, 2]], "a hind foot on a print a front foot made: no hop");
  land(5, 0.5);
  assert.deepEqual([run.hops, run.laid, seats()], [2, 1, [3, 2]], 'a half-step, down on its own print: no hop');
  // (a frog short of its place, as after a bounce that cost it a hop: a landing that gains no ground still moves no frog)
  run.frogs[0].i -= 1;
  land(5);
  land(3);
  assert.deepEqual([run.hops, run.laid, seats()], [2, 1, [2, 2]], 'no ground gained: no hop, even for the frog a print short');
  run.frogs[0].i += 1;
  land(6);
  land(7);
  assert.deepEqual([run.hops, run.laid, run.footfalls, seats()], [6, 3, 7, [5, 4]], 'three new prints in seven footfalls: three hops a frog');
  console.log(`frogs in the prints (a beat by hand): ${run.footfalls} footfalls, ${run.laid} new prints, ${run.hops} hops of ${run.frogs.length} frogs; frames a frog was not in the air ${sat}, on a print ${onPrint}`);
  assert.ok(sat > 200 && onPrint === sat, `${sat - onPrint} of ${sat} frames a frog sat off a print`);
});

test('NO HIT BOX, measured: a bot\'s run over the toy with the line and its walker laid is the same run, frame for frame, as with neither', () => {
  const bare = (s: Setting): DirectLayout => {
    const L = frogToyLayout(s);
    for (const b of L.beats) { delete b.frogLines; delete b.walkers; }
    return L;
  };
  for (const who of [FT_KID, FT_ADULT]) for (const setting of SETTINGS) {
    const trace = (lay: (s: Setting) => DirectLayout) => withToy(lay, () => {
      const xs: number[] = [];
      const r = firstTimer(FROG_FIXTURE_ID, 1, { ...who, setting }, { cap: 120, onFrame: (sim) => { xs.push(Math.round(sim.p.x * 100), Math.round(sim.p.y * 100), sim.p.hp); } });
      return { xs, end: r.end, time: r.time, rescues: r.rescues };
    });
    const a = trace(frogToyLayout), b = trace(bare);
    console.log(`frog line, no hit box (${who.name} ${setting}): ${a.end} in ${a.time} s through the line, ${b.end} in ${b.time} s with none; ${a.xs.length / 3} frames compared`);
    assert.equal(a.end, 'shrine');
    assert.equal(a.rescues, 0);
    assert.deepEqual(a.xs, b.xs, `${who.name} ${setting}: the frog line changed his run`);
  }
});

test('the toy is a DEV fixture only, and no stage of the game lays a frog line or a walker', () => {
  assert.equal(threadFixtureFor(FROG_FIXTURE_ID), null);
  assert.equal(threadFixtureConfig('frogs'), null);
  assert.ok(!generateAllLevels().some((l) => l.id === FROG_FIXTURE_ID));
  const kinds = PIECE_KINDS.map((k) => k.id);
  assert.ok(kinds.indexOf('beat-script') >= 0 && kinds.indexOf('beat-script') < kinds.indexOf('thread') && kinds.indexOf('beat-script') < kinds.indexOf('frog-line'), 'the walker steps before its readers');
  // (3-3, the giant's level (direct/level33.ts, DIRECT-33G), lays a frog line and a walker by its own data: it is held to laying them;
  //  every other direct level and the sample lay none)
  const s33 = generateStage({ ...generateAllLevels().find((l) => l.id === '3-3')!, unlocked: true }, 'normal');
  assert.ok(s33.frogLines?.length && s33.walkers?.length, '3-3 lays its frog line and its walker');
  for (const id of [...Object.keys(DIRECT_LEVELS).filter((d) => d !== '3-3'), '1-1', '3-1', '6-3']) {
    const st = generateStage({ ...generateAllLevels().find((l) => l.id === id)!, unlocked: true }, 'normal');
    assert.ok(!st.frogLines && !st.walkers, `${id} lays one`);
    for (const k of ['frog-line', 'beat-script']) assert.equal(PIECE_KINDS.find((q) => q.id === k)!.start(st, {} as never), null);
  }
  const st = layDirect(threadFixtureLevel(FROG_FIXTURE_ID), frogToyLayout('normal'));
  assert.equal(JSON.stringify(st), JSON.stringify(layDirect(threadFixtureLevel(FROG_FIXTURE_ID), frogToyLayout('normal'))), 'two builds differ');
  assert.equal(st.frogLines!.length, 1);
  assert.equal(st.walkers!.length, 1);
});
