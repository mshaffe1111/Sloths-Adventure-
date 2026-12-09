// 3-4's notes you hear and the band that builds (ENG-34C; the design's rows 4, 8, 13; the board's call on row 21: live notes on GAME time
// over a drumless bed). Pure, on game time, no audio context (drum.test.ts's style): the tune's pitches by note (humTune.ts), the voice of a
// note and the band's layers (humMusic.ts), and the cues put on the audio clock (audio/humVoice.ts CueClock).
import test from 'node:test';
import assert from 'node:assert/strict';
import { lullabyDegrees } from '../audio/motifs.ts';
import { CueClock, CUE_AHEAD } from '../audio/humVoice.ts';
import { TUNE_STEPS, humScore } from './humTune.ts';
import { BAND, HumMusic, type HumCue } from './humMusic.ts';
import { HUM_TEMPO, HUM_TOY, humToyLayout, humToyNotes } from './threadFixtureStage.ts';
import { tempoBar, tempoBeat } from './tempo.ts';
import type { HumNote, Thread } from './thread.ts';
import type { ListeningLedge } from './phrase.ts';

const FRAME = 1 / 30;

/** the toy's threads and ledges as the lay gives them (ids in order: the lone three, the creep's six, the climb) */
function toy(setting: 'normal' | 'easy') {
  const L = humToyLayout(setting);
  const threads: Thread[] = [];
  const ledges: ListeningLedge[] = [];
  for (const b of L.beats) {
    for (const t of b.threads ?? []) threads.push({ id: threads.length, ...t } as Thread);
    for (const l of b.ledges ?? []) ledges.push(l as ListeningLedge);
  }
  return { threads, ledges, beat: tempoBeat(HUM_TEMPO, setting === 'easy'), bar: tempoBar(HUM_TEMPO, setting === 'easy') };
}
const barOf = (s: ReturnType<typeof toy>) => ({ bar: s.bar, beat: s.beat, beats: HUM_TEMPO.beats });
const note = (thread: number, t: number, due: number, verdict: 'true' | 'soft', o: Partial<HumNote> = {}): HumNote =>
  ({ kind: 'note', thread, how: 'pass', t, due, off: t - due, verdict, ...o }) as HumNote;

test('THE TUNE: its steps are the lullaby\'s, played in order across the stage\'s phrases (creep then climb); a lone thread rings the home note; never named', () => {
  assert.deepEqual(TUNE_STEPS, lullabyDegrees().map((d) => d - 1));
  const s = toy('normal');
  const score = humScore(s.threads, s.ledges);
  const creep = score.phrase('creep'), climb = score.phrase('climb');
  assert.equal(creep.length, HUM_TOY.notes);
  assert.equal(climb.length, 1 + HUM_TOY.knots);
  assert.deepEqual(creep.map((x) => x.step), TUNE_STEPS.slice(0, 6));
  assert.deepEqual(climb.map((x) => x.step), TUNE_STEPS.slice(6, 10));
  // (a knot is its own slot)
  assert.equal(score.of(9, 2)!.step, TUNE_STEPS[8]);
  assert.equal(score.of(0)!.step, 0);
});

test('A NOTE YOU HEAR: a TRUE note rings clear, a SOFT one pale (the same pitch: never a wrong note), each voiced once at its game time', () => {
  const s = toy('normal');
  const m = new HumMusic(humScore(s.threads, s.ledges), barOf(s), false);
  const B = s.beat;
  m.step(10, null);
  m.hear(note(3, 10 + 4 * B - 0.02, 10 + 4 * B, 'true', { phrase: 'creep', beat: 4 }), 10 + 4 * B);
  m.hear(note(4, 10 + 5 * B + 0.3, 10 + 5 * B, 'soft', { phrase: 'creep', beat: 5 }), 10 + 5 * B + 0.31);
  const cues = [...m.step(10 + 5 * B + 0.31 + FRAME, null)].map((c) => ({ ...c }));
  const voices = cues.filter((c) => c.kind === 'true' || c.kind === 'soft');
  assert.deepEqual(voices.map((c) => c.kind), ['true', 'soft']);
  assert.equal(voices[0].step, TUNE_STEPS[0]);
  assert.equal(voices[1].step, TUNE_STEPS[1]);
  // TRUE played early rings ON its beat; SOFT at its contact
  assert.ok(Math.abs(voices[0].g - (10 + 4 * B)) < 1e-9, `true at ${voices[0].g}`);
  assert.ok(Math.abs(voices[1].g - (10 + 5 * B + 0.3)) < 1e-9, `soft at ${voices[1].g}`);
  // (once: the next step voices nothing more)
  assert.equal(m.step(10 + 5 * B + 0.31 + 2 * FRAME, null).filter((c) => c.kind === 'true' || c.kind === 'soft').length, 0);
});

test('ON THE AUDIO CLOCK: a cue at game time g sounds at g\'s audio moment to within one frame, ahead or (the piece\'s look-back) just behind; three minutes of notes drift by nothing', () => {
  // the audio clock runs a frame a step with jitter (a late frame caught up two steps in one audio moment), as the engine's loop does
  const clock = new CueClock();
  let worstAhead = 0, worstNow = 0, count = 0;
  let g = 0, lateSteps = 0;
  const offAt = 1000;
  for (let i = 0; g < 180; i++) {
    g = i * FRAME;
    // (every 97th step is caught up: its audio moment is a frame late, the next step's)
    const a = offAt + g + (i % 97 === 1 ? FRAME : 0);
    if (i % 97 === 1) lateSteps++;
    clock.step(g, a);
    // a note judged now, played up to two steps ago (threadPiece's look-back: t0..t1), and one due a frame ahead (a TRUE note on its beat)
    for (const cg of [g - 2 * FRAME + 0.004, g - FRAME, g + FRAME]) {
      if (cg < 0) continue;
      const at = clock.at(cg, a);
      const want = offAt + cg;
      // never early
      assert.ok(at >= want - 1e-9, `cue ${cg} early by ${want - at}`);
      // still ahead: exactly on its moment (even on a late frame's step: the anchor is the least distance); already past: at once
      if (want >= a) worstAhead = Math.max(worstAhead, Math.abs(at - want));
      else worstNow = Math.max(worstNow, Math.abs(at - a));
      count++;
    }
  }
  assert.ok(lateSteps > 50 && count > 16000);
  assert.ok(worstAhead < 1e-9, `a cue still ahead missed its moment by ${worstAhead}`);
  assert.ok(worstNow < 1e-9, `a cue already past waited ${worstNow}`);
  // drift: a cue three minutes in, scheduled from a step on time, is exactly on its moment
  assert.ok(Math.abs(clock.at(g + 0.5, offAt + g) - (offAt + g + 0.5)) < 1e-9);
  assert.equal(CUE_AHEAD, 3 / 30);
});

test('ON THE AUDIO CLOCK: game time standing (a lost life\'s down) cuts what has not sounded; going back cuts too', () => {
  const clock = new CueClock();
  clock.step(0, 100);
  clock.step(FRAME, 100 + FRAME);
  clock.put(FRAME + 0.05, 100 + FRAME);
  assert.equal(clock.hold(FRAME, 100 + FRAME), true);
  assert.equal(clock.hold(FRAME, 100 + FRAME), false);
  clock.put(FRAME + 0.05, 100 + FRAME);
  assert.equal(clock.step(FRAME, 100 + 2 * FRAME).cut, true);
});

/** run the music over a span of game time a step at a time, gathering every cue */
function run(m: HumMusic, g0: number, g1: number, starts: Record<string, number | null> = {}, at?: (g: number) => void): HumCue[] {
  const out: HumCue[] = [];
  const bar = { phraseStart: (id: string) => (id in starts ? starts[id] : null) };
  for (let g = g0; g < g1 - 1e-9; g += FRAME) {
    at?.(g);
    for (const c of m.step(g, bar)) out.push({ ...c });
  }
  return out;
}

test('THE BAND BUILDS: +1 layer on each clean phrase, entering on the next bar line (never mid-bar); back to the hum on a fall or a respawn; capped', () => {
  const s = toy('normal');
  const m = new HumMusic(humScore(s.threads, s.ledges), barOf(s), false);
  const bar = s.bar;
  assert.equal(m.layers, 0);
  // the hum alone: no band cue
  assert.equal(run(m, 0, 3 * bar).filter((c) => c.kind !== 'true' && c.kind !== 'soft').length, 0);
  // a clean phrase told mid-bar: one layer, from the next ONE
  const told = 3 * bar + 0.4;
  let band: HumCue[] = [];
  band = run(m, 3 * bar, 6 * bar, {}, (g) => {
    if (Math.abs(g - told) < FRAME / 2) m.hear({ kind: 'phrase', phrase: 'creep', t: g, true: 6, total: 6, clean: true }, g);
  }).filter((c) => c.kind !== 'true' && c.kind !== 'soft');
  assert.equal(m.layers, 1);
  assert.ok(band.length > 0);
  assert.ok(band.every((c) => c.g >= 4 * bar - 1e-9), `first band cue at ${band[0].g}, the bar line ${4 * bar}`);
  assert.ok(Math.abs(band[0].g - 4 * bar) < 1e-9);
  assert.ok(band.every((c) => BAND.layer[c.kind as keyof typeof BAND.layer] === 1), 'only layer one plays');
  // a soft phrase adds nothing
  m.hear({ kind: 'phrase', phrase: 'climb', t: 6 * bar, true: 2, total: 4, clean: false }, 6 * bar);
  run(m, 6 * bar, 8 * bar);
  assert.equal(m.layers, 1);
  // clean phrases up to the cap, and no further
  const later: HumCue[] = [];
  for (let k = 0; k < BAND.layers + 2; k++) {
    m.hear({ kind: 'phrase', phrase: 'creep', t: (8 + 2 * k) * bar + 0.1, true: 6, total: 6, clean: true }, (8 + 2 * k) * bar + 0.1);
    later.push(...run(m, (8 + 2 * k) * bar + 0.1, (10 + 2 * k) * bar));
  }
  assert.equal(m.layers, BAND.layers);
  // each layer's first cue is on a bar line (the figure plays every beat: entering mid-bar would show)
  for (const kind of ['bass', 'figure'] as const) {
    const first = later.find((c) => c.kind === kind)!;
    assert.ok(first && Math.abs(first.g / bar - Math.round(first.g / bar)) < 1e-9, `${kind} entered at ${first?.g}, off the bar line`);
  }
  const full = run(m, 30 * bar, 31 * bar);
  assert.deepEqual([...new Set(full.map((c) => BAND.layer[c.kind as keyof typeof BAND.layer]))].sort(), [1, 2, 3].slice(0, BAND.layers));
  // a fall: back to the hum at once, and the drop is told (what is on the audio clock is cut)
  m.drop(31 * bar + 0.2);
  assert.equal(m.layers, 0);
  assert.equal(m.cut, true);
  assert.equal(run(m, 31 * bar + 0.2, 33 * bar).length, 0);
  assert.equal(m.cut, false);
});

test('THE BAND IS DRUMLESS and in the tune\'s key: every band cue is a pad, a bass or a figure on a step of the scale', () => {
  const s = toy('normal');
  const m = new HumMusic(humScore(s.threads, s.ledges), barOf(s), false);
  for (let k = 0; k < BAND.layers; k++) m.hear({ kind: 'phrase', phrase: 'creep', t: k * s.bar, true: 6, total: 6, clean: true }, k * s.bar);
  const cues = run(m, 0, 8 * s.bar);
  assert.ok(cues.length > 0);
  for (const c of cues) {
    assert.ok(['pad', 'bass', 'figure'].includes(c.kind), c.kind);
    assert.ok(Number.isInteger(c.step), `step ${c.step}`);
    assert.ok(c.dur > 0);
  }
});

test('EASY: the band plays every other note for him (the weak beats only, from the phrase\'s ONE), so the tune still comes out whole; his own weak-beat notes are not voiced twice', () => {
  const s = toy('easy');
  const score = humScore(s.threads, s.ledges);
  const m = new HumMusic(score, barOf(s), true);
  const B = s.beat, start = 4 * s.bar;
  const cues = run(m, start - s.bar, start + 12 * B, { creep: start }, (g) => {
    // he plays the strong beats (4, 6, 8) TRUE as they come, and touches the weak ones too
    for (const x of score.phrase('creep')) {
      const due = start + x.beat! * B;
      if (Math.abs(g - due) < FRAME / 2) m.hear(note(x.thread, g, due, 'true', { phrase: 'creep', beat: x.beat }), g);
    }
  });
  const bandNotes = cues.filter((c) => c.kind === 'band');
  const his = cues.filter((c) => c.kind === 'true' || c.kind === 'soft');
  assert.deepEqual(bandNotes.map((c) => Math.round((c.g - start) / B)), [5, 7, 9], 'the band on the weak beats only');
  assert.deepEqual(his.map((c) => Math.round((c.g - start) / B)), [4, 6, 8], 'he is voiced on the strong beats');
  // the tune comes out whole, in order
  const all = [...bandNotes, ...his].sort((a, b) => a.g - b.g).map((c) => c.step);
  assert.deepEqual(all, TUNE_STEPS.slice(0, 6));
  // he sets off a bar LATE (the judge is bar-relative: still TRUE): the band follows him, the tune still in order and whole
  const late = new HumMusic(score, barOf(s), true);
  const lateCues = run(late, start - s.bar, start + 16 * B, { creep: start }, (g) => {
    for (const x of score.phrase('creep')) {
      const due = start + s.bar + x.beat! * B;
      if (Math.abs(g - due) < FRAME / 2) late.hear(note(x.thread, g, due, 'true', { phrase: 'creep', beat: x.beat }), g);
    }
  });
  const lateVoices = lateCues.filter((c) => c.kind === 'band' || c.kind === 'true').sort((a, b) => a.g - b.g);
  assert.deepEqual(lateVoices.map((c) => c.step), TUNE_STEPS.slice(0, 6), 'a bar late, the tune in order');
  assert.deepEqual(lateVoices.map((c) => Math.round((c.g - start - s.bar) / B)), [4, 5, 6, 7, 8, 9], 'each a beat after the last');
  // Normal: no band notes
  const n = new HumMusic(humScore(toy('normal').threads, toy('normal').ledges), barOf(toy('normal')), false);
  assert.equal(run(n, 0, 6 * s.bar, { creep: s.bar }).filter((c) => c.kind === 'band').length, 0);
});

test('a replayed note (34D hands it in HumNote form) rings like a live one at the game time it is given', () => {
  const s = toy('normal');
  const m = new HumMusic(humScore(s.threads, s.ledges), barOf(s), false);
  m.step(50, null);
  m.ring(note(9, 3, 3, 'true', { knot: 3, phrase: 'climb', beat: 3 }), 50.2);
  m.ring(note(5, 4, 4.2, 'soft', { phrase: 'creep', beat: 6 }), 50.4);
  const c = [...run(m, 50 + FRAME, 50.5)];
  assert.deepEqual(c.map((x) => [x.kind, x.step, Math.round(x.g * 100) / 100]), [['true', TUNE_STEPS[9], 50.2], ['soft', TUNE_STEPS[2], 50.4]]);
});

test('NO NEW ALLOCATION PER STEP: the cue list and its cues are reused (the note path makes nothing a frame)', () => {
  const s = toy('normal');
  const m = new HumMusic(humScore(s.threads, s.ledges), barOf(s), false);
  for (let k = 0; k < BAND.layers; k++) m.hear({ kind: 'phrase', phrase: 'creep', t: 0, true: 6, total: 6, clean: true }, 0);
  const a = m.step(1, null);
  const b = m.step(1 + FRAME, null);
  assert.equal(a, b, 'the same list each step');
  const seen = new Set<object>();
  for (let g = 2; g < 40; g += FRAME) for (const c of m.step(g, null)) seen.add(c);
  assert.ok(seen.size <= BAND.pool, `${seen.size} cue objects over 38 s`);
});

test('humToyNotes is the toy the tests read (sanity)', () => {
  assert.equal(humToyNotes('normal').length, HUM_TOY.notes);
});
