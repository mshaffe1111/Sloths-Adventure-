// THE ONE CLOCK's bar and a phrase's start (ENG-34A; phrase.ts): pure. A phrase is a span of bars on the stage's tempo; it starts on
// the first ONE at or after he steps off its listening ledge; back on the ledge (walked back, or put back) it is not started and starts
// again on the next ONE after he steps off; every time is k x bar, by index.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BarRun, LEDGE, ledgeFaults, type ListeningLedge, type PhraseBody } from './phrase.ts';
import { tempoBar, tempoBeat, type TempoSpec } from './tempo.ts';
import type { Platform } from './types.ts';

const TEMPO: TempoSpec = { beats: 4, bar: 2.85, easyStretch: 3.3 / 2.85, lock: 0 };
const A: ListeningLedge = { id: 'a', x0: 400, x1: 700, floor: 800, bars: 4 };
const B: ListeningLedge = { id: 'b', x0: 2000, x1: 2300, floor: 600, bars: 2 };
const DT = 1 / 30;
const on = (l: ListeningLedge, x = (l.x0 + l.x1) / 2): PhraseBody => ({ x, y: l.floor, grounded: true, holding: false });

test('the bar: bar k starts at k x bar, its ONE; barOf and beatOf place any game time, on both settings', () => {
  for (const easy of [false, true]) {
    const b = new BarRun(TEMPO, easy);
    assert.equal(b.bar, tempoBar(TEMPO, easy));
    assert.equal(b.beat, tempoBeat(TEMPO, easy));
    assert.equal(b.beats, 4);
    for (const k of [0, 1, 7, 63]) {
      assert.equal(b.barOf(k * b.bar), k, `bar ${k} starts on its ONE`);
      assert.equal(b.beatOf(k * b.bar), 0, `the ONE of bar ${k} is beat 0`);
      assert.equal(b.barOf(k * b.bar - 0.01), k - 1);
      for (let n = 0; n < 4; n++) assert.equal(b.beatOf(k * b.bar + n * b.beat + 0.01), n);
      assert.equal(b.beatOf(k * b.bar - 0.01), 3, 'the last beat of the bar before');
      assert.equal(b.oneAfter(k * b.bar), k * b.bar, 'a ONE is its own first ONE');
      assert.equal(b.oneAfter(k * b.bar + 0.01), (k + 1) * b.bar);
    }
  }
});

test('a time summed from 5,400 fixed steps (3 minutes) still reads its own bar and beat: float dust is never a beat late', () => {
  const b = new BarRun(TEMPO, false);
  let t = 0;
  let wrong = 0;
  for (let i = 1; i <= 5400; i++) {
    t += DT;
    // (the bar the exact time i / 30 is in, worked in whole frames against whole bars: 2.85 s is 85.5 frames)
    if (b.barOf(t) !== Math.floor((i * 2) / 171 + 1e-9)) wrong++;
  }
  assert.equal(wrong, 0);
});

test('a phrase starts on the first ONE after he steps off its ledge, never before, and runs its bars', () => {
  const b = new BarRun(TEMPO, false, [A, B]);
  assert.equal(b.phraseStart('a'), null, 'never stood on: not started');
  assert.deepEqual(b.step({ x: 100, y: 800, grounded: true, holding: false }, 0), null);
  assert.equal(b.step(on(A), 1.0), A, 'the step he comes to stand on it names the ledge (his put-back place)');
  assert.equal(b.step(on(A), 1.0 + DT), null, 'only that step');
  assert.deepEqual(b.phrase('a'), { listening: true, start: null, end: null, run: 0, bars: 4 });
  // (a hop on the spot, a double jump's 185 px, is still listening)
  assert.equal(b.step({ x: 550, y: 800 - 185, grounded: false, holding: false }, 2.0), null);
  assert.equal(b.phraseStart('a'), null, 'a hop on the ledge starts nothing');
  // (he walks off its end at 3.0 s: bar 1 began at 2.85, so the first ONE after is bar 2's, 5.7 s)
  b.step({ x: 701, y: 800, grounded: true, holding: false }, 3.0);
  assert.equal(b.phraseStart('a'), 2 * 2.85);
  assert.deepEqual(b.phrase('a'), { listening: false, start: 5.7, end: 5.7 + 4 * 2.85, run: 1, bars: 4 });
  assert.equal(b.phraseStart('b'), null, 'the other ledge is its own phrase');
  assert.throws(() => b.phraseStart('nope'), /no listening ledge named nope/);
});

test('he steps off by taking hold of something over the ledge, by climbing past its height, or by dropping under it', () => {
  for (const [name, body] of [
    ['a hold', { x: 550, y: 760, grounded: false, holding: true }],
    ['above it', { x: 550, y: 800 - LEDGE.over - 1, grounded: false, holding: false }],
    ['under it', { x: 550, y: 800 + LEDGE.under + 1, grounded: false, holding: false }],
  ] as Array<[string, PhraseBody]>) {
    const b = new BarRun(TEMPO, false, [A]);
    b.step(on(A), 0.5);
    b.step(body, 1.0);
    assert.equal(b.phraseStart('a'), 2.85, name);
  }
});

test('a step off exactly on a ONE starts the phrase on that ONE; a step later, on the next', () => {
  const b = new BarRun(TEMPO, false, [A]);
  b.step(on(A), 0);
  b.step({ ...on(A), x: 800 }, 2 * 2.85);
  assert.equal(b.phraseStart('a'), 2 * 2.85);
  b.step(on(A), 6);
  b.step({ ...on(A), x: 800 }, 2 * 2.85 + 3 * 2.85 + DT);
  assert.equal(b.phraseStart('a'), 6 * 2.85);
});

test('back on the ledge the phrase is not started; it starts again on the next ONE after he steps off (a new run)', () => {
  const b = new BarRun(TEMPO, false, [A]);
  b.step(on(A), 0.1);
  b.step({ ...on(A), x: 800 }, 1.0);
  assert.equal(b.phrase('a').run, 1);
  assert.equal(b.step(on(A), 4.0), A, 'walked back onto it');
  assert.deepEqual(b.phrase('a'), { listening: true, start: null, end: null, run: 1, bars: 4 });
  b.step({ ...on(A), x: 800 }, 9.0);
  assert.deepEqual([b.phraseStart('a'), b.phrase('a').run], [4 * 2.85, 2]);
});

test('a put-back at the ledge while its phrase plays: not started, listening at once, and it starts again on the next ONE after he steps off', () => {
  const b = new BarRun(TEMPO, false, [A, B]);
  b.step(on(A), 0.1);
  b.step({ ...on(A), x: 800 }, 1.0);
  assert.equal(b.phraseStart('a'), 2.85);
  // (a life lost at 6 s, mid-phrase; he is set down at the ledge's middle, in the air for a step)
  b.putBack(550, 800, 6.0);
  assert.deepEqual(b.phrase('a'), { listening: true, start: null, end: null, run: 1, bars: 4 }, 'read through the dark of the put-back');
  assert.equal(b.step({ x: 550, y: 800, grounded: false, holding: false }, 6.0 + DT), null, 'no second arrival, no step-off as he settles');
  assert.equal(b.phraseStart('a'), null);
  b.step({ ...on(A), x: 800 }, 7.0);
  assert.deepEqual([b.phraseStart('a'), b.phrase('a').run], [3 * 2.85, 2], 'the next ONE after 7.0 s is bar 3, 8.55 s');
});

test('a put-back somewhere else ends a phrase that is counting in or playing, and leaves a finished one as it ended', () => {
  const b = new BarRun(TEMPO, false, [A, B]);
  b.step(on(A), 0.1);
  b.step({ ...on(A), x: 800 }, 1.0);
  // (A's phrase ended at 2.85 + 4 bars = 14.25 s; B's is stepped off at 15 s and starts at 17.1 s)
  b.step(on(B), 14.5);
  b.step({ ...on(B), x: 2400 }, 15.0);
  assert.equal(b.phraseStart('b'), 6 * 2.85);
  b.putBack(1500, 700, 16.0);
  assert.equal(b.phraseStart('b'), null, 'counting in: ended');
  assert.equal(b.phraseStart('a'), 2.85, 'finished: kept');
  assert.equal(b.phrase('b').listening, false);
});

test('over three minutes with a respawn every phrase, every start is a whole bar and the same moment of a liana on the bar (no drift)', () => {
  for (const easy of [false, true]) {
    const b = new BarRun(TEMPO, easy, [A]);
    const liana = (t: number) => Math.sin(2 * Math.PI * (t / b.bar + TEMPO.lock));
    let t = 0;
    let starts = 0;
    let offAt = 0.4;
    let worst = 0;
    while (t < 185) {
      t += DT;
      const off = t >= offAt;
      b.step(off ? { ...on(A), x: 800 } : on(A), t);
      const s = b.phraseStart('a');
      if (s !== null && t >= s + 1.0) {
        starts++;
        const k = s / b.bar;
        assert.ok(Math.abs(k - Math.round(k)) < 1e-9, `start ${s} is bar ${k}`);
        assert.ok(s >= offAt - DT - 1e-9 && s - offAt < b.bar + DT, `the first ONE after the step off (${offAt} -> ${s})`);
        worst = Math.max(worst, Math.abs(liana(s) - liana(0)));
        b.putBack(550, 800, t);
        // (he waits a different while each time: 0.37 s more than the last, so the step-off walks through the whole bar)
        offAt = t + 0.2 + ((starts * 0.37) % 2.4);
      }
    }
    assert.ok(starts >= 30, `${starts} phrases in three minutes`);
    assert.ok(worst < 1e-9, `the liana is at its lock on every phrase's ONE (worst ${worst})`);
  }
});

const floor = (x: number, w: number, y: number, more: Partial<Platform> = {}): Platform => ({ id: 1, x, y, width: w, height: 60, type: 'solid', ...more } as Platform);

test('ledgeFaults: a ledge needs the tempo, a name of its own, whole bars, room to stand and a floor that stays; each fault by name', () => {
  const ground = [floor(0, 3000, 800), floor(1900, 500, 600)];
  assert.deepEqual(ledgeFaults([A, B], ground, TEMPO), []);
  assert.match(ledgeFaults([A], ground, undefined).join('; '), /needs the stage's tempo/);
  assert.match(ledgeFaults([A, { ...B, id: 'a' }], ground, TEMPO).join('; '), /'a' at x 2000-2300: another ledge has its name/);
  assert.match(ledgeFaults([{ ...A, bars: 1.5 }], ground, TEMPO).join('; '), /runs 1.5 bars/);
  assert.match(ledgeFaults([{ ...A, bars: 0 }], ground, TEMPO).join('; '), /runs 0 bars/);
  assert.match(ledgeFaults([{ ...A, x1: A.x0 + 100 }], ground, TEMPO).join('; '), /100 px wide, under the 120 px/);
  assert.match(ledgeFaults([{ ...A, floor: 790 }], ground, TEMPO).join('; '), /no floor that stays lies under the whole of it at y 790/);
  assert.match(ledgeFaults([{ ...A, x1: 3100 }], ground, TEMPO).join('; '), /no floor that stays/, 'the floor ends under it');
  assert.match(ledgeFaults([A], [floor(0, 3000, 800, { pad: { by: 'beat', clock: 'c' } })], TEMPO).join('; '), /no floor that stays/, 'a pad is no ledge');
  assert.match(ledgeFaults([A], [floor(0, 3000, 800, { type: 'fragile' })], TEMPO).join('; '), /no floor that stays/, 'nor a crumbling plank');
  assert.match(ledgeFaults([A, { ...A, id: 'c', x0: 650, x1: 900 }], ground, TEMPO).join('; '), /'c' at x 650-900: it overlaps the ledge 'a'/);
});
