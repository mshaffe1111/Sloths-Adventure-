/**
 * The walking giant's script, counted frame by frame at the game's 30 steps a second (gait.ts): its walk, stop, tell and stamp, the
 * fairness rules (the tell's floor, the grace, the carried jump, the window that shuts before a stop ends, a stamp never while it
 * walks), the spared miss, the half-step, marking time, the firm prints, the closing, and checkGait's refusals, each planted once.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  GAIT_REST, HOLD_U, TELL_MIN, along, checkGait, footOfStart, gaitX, gaitsFaults, lying, usedPrints, headUp, knockTo, listening, newGait, printsOf, respawnGait, setOf, stepGait, walking,
  type GaitDef, type GaitEvent, type GaitHero, type GaitLink, type GaitPhase, type GaitSet, type GaitState,
} from './gait.ts';

const DT = 1 / 30;
const frames = (s: number) => Math.round(s * 30);

const SET: GaitSet = { stepS: 0.8, announce: 0.5, grace: 0.5, tell: 0.5, shut: 0.2, shadow: 0.6, spare: 0, after: 1, beats: [{ steps: 3, stop: 2 }, { steps: 2, stop: 1.2, kind: 'sniff' }] };
const EASY: GaitSet = { ...SET, stepS: 0.9, announce: 0.8, grace: 1, tell: 0.8, shut: 0.3, shadow: 0.9, beats: [{ steps: 3, stop: 2.4 }, { steps: 2, stop: 1.6, kind: 'sniff' }] };
const DEF: GaitDef = { id: 1, beat: 'giant', x: 1000, y: 500, dir: 1, stride: 100, far: 1200, tall: 450, from: 400, to: 3000, normal: SET, easy: EASY };

interface Frame { f: number; phase: GaitPhase; ev: GaitEvent[]; x: number; listening: boolean }
type Thumb = (f: number, s: GaitState) => Partial<GaitHero>;
const STILL: GaitHero = { x: 600, y: 500, grounded: true, airborne: false, moving: false };

/** run a gait for `n` frames with what he does on each (default: standing still on its stretch) */
function run(def: GaitDef, easy: boolean, n: number, thumb: Thumb = () => ({}), s = newGait(def, easy)) {
  const set = setOf(def, easy), prints = printsOf(def), out: GaitEvent[] = [], log: Frame[] = [];
  for (let f = 0; f < n; f++) {
    stepGait(def, set, s, { ...STILL, ...thumb(f, s) }, DT, prints, out);
    log.push({ f, phase: s.phase, ev: out.slice(), x: gaitX(def, s), listening: listening(set, s) });
  }
  return { s, log, set, prints };
}
const at = (log: Frame[], kind: GaitEvent['kind']) => log.filter((fr) => fr.ev.some((e) => e.kind === kind)).map((fr) => fr.f);
const count = (log: Frame[], phase: GaitPhase) => log.filter((fr) => fr.phase === phase).length;

test('the walk and the stop, counted: 3 footfalls 24 frames apart, a 60-frame stop, 2 footfalls, a 36-frame stop, and round again', () => {
  const { log } = run(DEF, false, frames(3 * 0.8 + 2 + 2 * 0.8 + 1.2 + 3 * 0.8) + 1);
  const falls = at(log, 'footfall');
  // (frame f is the f+1'th step: the first foot, lifted on step 1, lands on step 24)
  assert.deepEqual(falls.slice(0, 5), [23, 47, 71, 155, 179], 'footfalls land every 24 frames of a walk, the second walk 60 frames after the first ends');
  assert.deepEqual(at(log, 'stop').slice(0, 2), [71, 179], 'a stop begins on the frame its walk\'s last foot lands');
  const firstStop = log.slice(71, 131);
  assert.equal(firstStop.filter((fr) => fr.phase === 'stop').length, 60, 'the 2 s stop is 60 frames');
  assert.equal(log[131].phase, 'walk', 'and the first foot lifts on the frame after');
  assert.equal(log.slice(179, 215).filter((fr) => fr.phase === 'stop').length, 36, 'the 1.2 s sniff is 36 frames');
  assert.equal(falls[5] - 215, 24, 'the list runs round: the first beat again, its first foot down 24 frames after the sniff');
  assert.equal(log[71].x, 1300, 'three strides on');
});

test('Easy is the same script slower: 27 frames a step, never fewer than Normal', () => {
  const { log } = run(DEF, true, 200);
  assert.deepEqual(at(log, 'footfall').slice(0, 3), [26, 53, 80]);
  assert.equal(log.slice(80, 80 + 72).filter((fr) => fr.phase === 'stop').length, 72, 'Easy\'s first stop is 2.4 s: 72 frames');
});

test('the listen window, counted: shut for the grace, open, and shut again before the stop ends', () => {
  const { log } = run(DEF, false, 140);
  const stop = log.slice(71, 131);
  assert.equal(stop.filter((fr) => !fr.listening).findIndex(() => true), 0);
  assert.equal(stop.findIndex((fr) => fr.listening), frames(0.5), 'it listens from 0.5 s into the stop');
  assert.equal(stop.filter((fr) => fr.listening).length, frames(2 - 0.5 - 0.2), 'for 1.3 s: 39 frames');
  assert.equal(stop.slice(-frames(0.2)).some((fr) => fr.listening), false, 'and not in the stop\'s last 0.2 s');
});

test('a miss: the head turns for 15 frames (0.5 s), then the stamp; the stop holds for both and is never ended by a walk first', () => {
  // (he starts to move 1 s into the first stop, inside the window, and keeps moving)
  const { log, s } = run(DEF, false, 260, (f) => ({ moving: f >= 71 + 30, x: 900 }));
  const tell = at(log, 'tell')[0], stamp = at(log, 'stamp')[0];
  assert.equal(tell, 71 + 30, 'heard on the frame he moves');
  assert.equal(stamp - tell, frames(TELL_MIN), 'the stamp lands 15 frames after the tell begins');
  assert.equal(count(log.slice(tell, stamp), 'tell'), 15);
  assert.ok(log.slice(tell, stamp + 1).every((fr) => fr.phase !== 'walk'), 'it never walks between the tell and the stamp');
  // (it stands `after` (1 s) after the stamp, then the stop goes on with the grace again: nothing is heard for 1.5 s after a stamp)
  const next = at(log, 'tell')[1];
  assert.equal(next - stamp, frames(1 + 0.5), 'the next tell is no sooner than after + grace');
  assert.equal(s.stamps >= 2, true);
});

test('a stop that held for a stamp always listens again: a thumb held down is stamped again and again, on both settings, and it never walks on', () => {
  for (const easy of [false, true]) {
    const { log, s } = run(DEF, easy, 30 * 30, () => ({ moving: true, x: 900 }));
    assert.ok(s.stamps >= 8, `${easy ? 'easy' : 'normal'}: ${s.stamps} stamps in 30 s`);
    const stop0 = log.findIndex((fr) => fr.phase === 'stop');
    assert.equal(log.slice(stop0).every((fr) => fr.phase !== 'walk'), true, 'the first stop never ends while he keeps moving');
  }
});

test('every tell is at least 0.5 s on both settings, whenever in the window the miss comes (swept over every frame of a stop)', () => {
  for (const easy of [false, true]) {
    const set = setOf(DEF, easy), stop0 = frames(3 * set.stepS) - 1, len = frames(set.beats[0].stop);
    let tells = 0;
    for (let k = 0; k < len; k++) {
      const { log } = run(DEF, easy, stop0 + len + frames(set.tell) + 40, (f) => ({ moving: f >= stop0 + k }));
      const tell = at(log, 'tell')[0], stamp = at(log, 'stamp')[0];
      if (tell === undefined) continue;
      tells++;
      assert.ok(stamp - tell >= frames(TELL_MIN), `${easy ? 'easy' : 'normal'} miss at frame ${k} of the stop: tell ${stamp - tell} frames`);
      assert.equal(stamp - tell, frames(set.tell));
      assert.ok(log.slice(tell, stamp + 1).every((fr) => fr.phase === 'tell' || fr.phase === 'stamp'), 'the stamp lands inside the stop');
    }
    assert.ok(tells > 20, `${tells} misses swept`);
  }
});

test('a move that began before the listen window opened is never punished: a walk that comes to rest inside the grace, on every frame of it', () => {
  for (const easy of [false, true]) {
    const set = setOf(DEF, easy), stop0 = frames(3 * set.stepS) - 1, grace = frames(set.grace);
    // (he walks with it and comes to rest k frames into the stop, for every k inside the grace)
    for (let k = 0; k < grace; k++) {
      const { s } = run(DEF, easy, stop0 + frames(set.beats[0].stop), (f) => ({ moving: f < stop0 + k }));
      assert.equal(s.misses, 0, `${easy ? 'easy' : 'normal'}: at rest ${k} frames into the stop`);
    }
    // (and the frame the window opens he is heard: the grace is exactly the grace)
    const late = run(DEF, easy, stop0 + frames(set.beats[0].stop), (f) => ({ moving: f <= stop0 + grace }));
    assert.equal(late.s.misses, 1);
  }
});

test('a jump or fall in the air when the window opens is forgiven until he lands, and then he has the grace again', () => {
  const stop0 = 71, open = stop0 + 15;
  // (he jumped before the stop and lands 20 frames after the window opened, sliding 10 frames more)
  const land = open + 20;
  const air: Thumb = (f) => (f >= stop0 - 5 && f < land ? { grounded: false, airborne: true, moving: true } : f < land + 10 && f >= land ? { moving: true } : {});
  const a = run(DEF, false, 135, air);
  assert.equal(a.s.misses, 0, 'the flight and the landing slide are not heard');
  // (but a second jump after that grace is a new move: heard)
  const again: Thumb = (f) => (f >= land + 16 && f < land + 26 ? { grounded: false, airborne: true, moving: true } : air(f, a.s));
  assert.equal(run(DEF, false, 135, again).s.misses, 1);
  // (and a jump that BEGINS inside the open window is heard at once)
  const fresh = run(DEF, false, 135, (f) => (f >= open + 5 ? { grounded: false, airborne: true, moving: true } : {}));
  assert.equal(at(fresh.log, 'tell')[0], open + 5);
});

test('a stop that is ending never punishes: a move in its last 0.2 s (0.3 s Easy), jumping the walk, is not heard', () => {
  for (const easy of [false, true]) {
    const set = setOf(DEF, easy), stop0 = frames(3 * set.stepS) - 1, len = frames(set.beats[0].stop), shut = frames(set.shut);
    for (let k = 1; k <= shut; k++) {
      const { s, log } = run(DEF, easy, stop0 + len + 30, (f) => ({ moving: f >= stop0 + len - k }));
      assert.equal(s.misses, 0, `${easy ? 'easy' : 'normal'}: moving ${k} frames before the walk`);
      assert.equal(log[stop0 + len].phase, 'walk', 'the walk begins on time');
    }
    const early = run(DEF, easy, stop0 + len + 30, (f) => ({ moving: f >= stop0 + len - shut - 1 }));
    assert.equal(early.s.misses, 1, 'one frame earlier it is inside the window');
  }
});

test('it is deaf while it walks, and to him off its stretch or out of its band', () => {
  assert.equal(run(DEF, false, 71, () => ({ moving: true })).s.misses, 0, 'a whole walk moving');
  const band: GaitDef = { ...DEF, band: [450, 550] };
  assert.equal(run(band, false, 131, () => ({ moving: true, y: 300 })).s.misses, 0, 'on a ledge over its band');
  assert.equal(run(band, false, 131, () => ({ moving: true, y: 500 })).s.misses, 1);
});

test('the first miss of a stretch is spared: no tell, no stamp, and he has the grace again before the next is heard', () => {
  const def: GaitDef = { ...DEF, normal: { ...SET, spare: 1 } };
  const { log, s } = run(def, false, 131, (f) => ({ moving: f >= 71 + 20 }));
  const spared = at(log, 'spared');
  assert.deepEqual(spared, [71 + 20]);
  assert.equal(at(log, 'tell')[0], 71 + 20 + frames(0.5), 'the next miss, a grace later, costs');
  assert.equal(s.sparedN, 1);
  // (a spared miss he answers by standing still costs nothing at all)
  const good = run(def, false, 400, (f) => ({ moving: f >= 91 && f < 100 }));
  assert.equal(good.s.stamps, 0);
  assert.equal(good.s.sparedN, 1);
});

test('the stamp knocks him back to the last firm print he passed while it walked; a print passed inside a stop is not won', () => {
  const def: GaitDef = { ...DEF, firmEvery: 1 };
  const prints = printsOf(def);
  // (its feet land on the odd strides' places, the whole stretch through: 500 is the first on his stretch, its lead at 1000)
  assert.deepEqual(prints.map((p) => p.x).slice(0, 8), [500, 700, 900, 1100, 1300, 1500, 1700, 1900], 'every print its feet land on, on his stretch');
  assert.deepEqual(printsOf(DEF).map((p) => p.x).slice(0, 4), [500, 900, 1300, 1700], 'by default every second of them is firm');
  // (he walks beside its lead foot through the first walk, then runs on through the stop)
  const { log, s } = run(def, false, 140, (f) => ({ x: f <= 71 ? 1000 + f * 3 : 1213 + (f - 71) * 9, moving: true }));
  const stamp = log.flatMap((fr) => fr.ev).find((e) => e.kind === 'stamp') as Extract<GaitEvent, { kind: 'stamp' }>;
  assert.deepEqual(stamp.to, { x: 1100, y: 500 }, 'back to the print he had when the stop began, though he ran past 1300 and 1500 inside it');
  assert.deepEqual(knockTo(def, s, prints), { x: 1100, y: 500 });
  // (before any print: back where he stood when the stretch began)
  const early = run(def, false, 140, (f) => ({ x: 450, moving: f > 90 }));
  assert.deepEqual((early.log.flatMap((fr) => fr.ev).find((e) => e.kind === 'stamp') as Extract<GaitEvent, { kind: 'stamp' }>).to, { x: 450, y: 500 });
});

test('the half-step breaks the rhythm: a foot lifts and comes back down on its own print, half as hard, no ground gained, and a stop where a walk was due; the same foot lifts again for the real step', () => {
  const def: GaitDef = { ...DEF, normal: { ...SET, beats: [{ steps: 2, stop: 1 }, { steps: 1, stop: 1.5, half: true }] } };
  const { log } = run(def, false, 200);
  const falls = log.flatMap((fr) => fr.ev.filter((e) => e.kind === 'footfall').map((e) => ({ f: fr.f, ...(e as Extract<GaitEvent, { kind: 'footfall' }>) })));
  assert.deepEqual(falls.slice(0, 3).map((e) => [e.f, e.x, e.weight]), [[23, 1100, 1], [47, 1200, 1], [47 + 30 + 24, 1200, 0.5]]);
  assert.equal(log[47 + 30 + 24].phase, 'stop', 'stopped again after the step that was not one');
  assert.equal(falls[3].x, 1300, 'the next real footfall is a whole stride on: its prints stay the one line');
});

test('past `far` it marks time: its feet still fall and it still listens, in place', () => {
  const def: GaitDef = { ...DEF, far: 300 };
  const { log, s } = run(def, false, 400);
  assert.equal(Math.max(...log.map((fr) => fr.x)), 1300);
  assert.ok(at(log, 'footfall').length >= 7, 'the rhythm goes on');
  assert.ok(log.slice(300).some((fr) => fr.listening));
  assert.equal(s.phase === 'walk' || s.phase === 'stop', true);
});

test('past its stretch the script is over: it rests and hears nothing', () => {
  const { log, s } = run(DEF, false, 200, (f) => ({ x: f < 100 ? 600 : 3100, moving: true, grounded: f < 71 }));
  assert.deepEqual(at(log, 'end'), [100]);
  assert.equal(s.phase, 'rest');
  assert.equal(s.stamps, 0);
});

test('the head lifts before a stop: 0 through the walk, rising over the announce, 1 as the last foot lands', () => {
  const set = SET, s = newGait(DEF, false), prints = printsOf(DEF), out: GaitEvent[] = [], ups: number[] = [];
  for (let f = 0; f < 72; f++) { stepGait(DEF, set, s, STILL, DT, prints, out); ups.push(headUp(set, s)); }
  assert.equal(ups[frames(3 * 0.8 - 0.5) - 3], 0);
  assert.ok(ups[70] > 0.9 && ups[70] < 1);
  assert.equal(ups[71], 1);
  assert.ok(ups.slice(56, 71).every((u, i, a) => i === 0 || u > a[i - 1]), 'rising every frame of the announce');
});

const CLOSING: GaitDef = {
  ...DEF, far: 200, normal: { ...SET, beats: [{ steps: 2, stop: 0 }], hold: 6 }, easy: { ...EASY, beats: [{ steps: 2, stop: 0 }], hold: 4 },
  closing: { sniff: 1.5, steps: 3, wall: 77, out: 2 },
};

test('the closing, counted: it walks in and stands; he holds still 6 s (4 s Easy); it sniffs, walks off, and its last footfall breaks the wall', () => {
  for (const easy of [false, true]) {
    const set = setOf(CLOSING, easy), step = frames(set.stepS), hold = frames(set.hold!);
    const { log, s } = run(CLOSING, easy, 2 * step + hold + frames(1.5) + 5 * step + 5);
    const stand = log.findIndex((fr) => fr.phase === 'stand');
    assert.equal(stand, 2 * step - 1, 'standing as its second foot lands');
    assert.deepEqual(at(log, 'sniff'), [stand + hold], `the sniff after ${hold} frames of his stillness`);
    const brk = log.flatMap((fr) => fr.ev.filter((e) => e.kind === 'break').map((e) => ({ f: fr.f, ...(e as Extract<GaitEvent, { kind: 'break' }>) })));
    assert.equal(brk.length, 1);
    assert.equal(brk[0].f, stand + hold + frames(1.5) + 3 * step, 'the third footfall of its walk off');
    assert.deepEqual([brk[0].wall, brk[0].x], [77, 1000 + 5 * 100]);
    const last = log[brk[0].f].ev.find((e) => e.kind === 'footfall') as Extract<GaitEvent, { kind: 'footfall' }>;
    assert.equal(last.weight, 2, 'that footfall is the stamp');
    assert.equal(s.phase, 'gone');
    assert.equal(s.broke, true);
    assert.equal(s.stamps, 0, 'nothing was taken from him');
  }
});

test('the closing takes nothing: a move while it stands only starts his hold again', () => {
  const { log, s } = run(CLOSING, false, 47 + 100 + 180 + 10, (f) => ({ moving: f >= 47 + 90 && f < 47 + 100 }));
  assert.deepEqual(at(log, 'stir'), [47 + 90]);
  assert.deepEqual(at(log, 'sniff'), [47 + 100 + 179], 'the whole 6 s again from when he was still: 180 frames, 147..326');
  assert.equal(s.stamps + s.misses, 0);
  assert.equal(at(log, 'tell').length, 0);
});

test('a respawn: before its stretch it starts over (a spare already used stays used); on it, nothing is heard before he has had the grace again', () => {
  const def: GaitDef = { ...DEF, normal: { ...SET, spare: 1 } };
  const a = run(def, false, 100, (f) => ({ moving: f >= 90 }));
  assert.equal(a.s.sparedN, 1);
  respawnGait(def, a.set, a.s, 200, false);
  assert.deepEqual([a.s.phase, a.s.feet, a.s.moved, a.s.spares], ['wait', 0, 0, 0]);
  const b = run(DEF, false, 110, (f) => ({ moving: f >= 105 }));
  assert.equal(b.s.phase, 'tell');
  respawnGait(DEF, b.set, b.s, 900, false);
  assert.equal(b.s.phase, 'stop');
  const c = run(DEF, false, 14, () => ({ moving: true }), b.s);
  assert.equal(c.s.phase, 'stop', 'the grace again');
  // (a closing whose wall is broken stays as it is)
  const d = run(CLOSING, false, 500);
  respawnGait(CLOSING, d.set, d.s, 0, false);
  assert.deepEqual([d.s.phase, d.s.broke], ['gone', true]);
});

test('walking() and along(): the beat\'s reads', () => {
  const s = newGait(DEF, false);
  assert.equal(walking(s), false);
  s.phase = 'walk';
  assert.equal(walking(s), true);
  assert.equal(along(DEF, 400), 0);
  assert.equal(along({ ...DEF, from: 3000, to: 400 }, 2900), 100, 'a stretch he travels leftward');
});

test('checkGait: the toy defs are clean, and each fairness fault planted once is named', () => {
  assert.deepEqual(checkGait(DEF), []);
  assert.deepEqual(checkGait(CLOSING), []);
  const plant = (over: Partial<GaitDef>, word: RegExp) => {
    const bad = checkGait({ ...DEF, ...over });
    assert.ok(bad.some((b) => word.test(b)), `${word}: ${JSON.stringify(bad)}`);
  };
  plant({ normal: { ...SET, tell: 0.4 } }, /normal: the tell is 0\.4 s, under 0\.5/);
  plant({ normal: { ...SET, tell: 0.9 } }, /Easy has a shorter tell/);
  plant({ easy: { ...EASY, grace: 0.4 } }, /Easy has less grace/);
  plant({ easy: { ...EASY, stepS: 0.7 } }, /Easy steps faster/);
  plant({ normal: { ...SET, stepS: 0.5 } }, /a step takes 0\.5 s, under 0\.6/);
  plant({ normal: { ...SET, beats: [{ steps: 2, stop: 0.6 }] } }, /has no listen window/);
  plant({ easy: { ...EASY, beats: [{ steps: 1, stop: 2, half: true }] } }, /Easy has a half-step/);
  plant({ easy: { ...EASY, spare: 0 }, normal: { ...SET, spare: 1 } }, /Easy spares fewer/);
  plant({ normal: { ...SET, beats: [{ steps: 0, stop: 1 }] } }, /needs 1 or more steps/);
  plant({ stride: 0 }, /stride/);
  plant({ far: 1250 }, /far \(1250\) is not a whole number of strides \(100\)/);
  plant({ normal: { ...SET, shadow: 0.4 } }, /a foot's shadow shows 0\.4 s, outside 0\.6\.\.one step/);
  plant({ normal: { ...SET, shadow: 0.8 }, easy: { ...EASY, shadow: 0.7 } }, /Easy shows a foot's shadow later/);
  plant({ beat: '' }, /names no beat/);
  plant({ stride: 130, tall: 300 }, /a foot's own step is 520 px \(four strides\), over how tall it stands \(300 px\)/);
  plant({ stride: 120, tall: undefined }, /a foot's own step is 480 px \(four strides\), over how tall it stands \(445\.5 px\)/);
  plant({ band: [600, 400] }, /band/);
  assert.ok(checkGait({ ...CLOSING, normal: { ...CLOSING.normal, hold: undefined } }).some((b) => /a closing needs its hold/.test(b)));
  assert.ok(checkGait({ ...CLOSING, easy: { ...CLOSING.easy, hold: 7 } }).some((b) => /Easy holds longer/.test(b)));
});

test('gaitsFaults: giants of one name are one creature, a stretch each; two of one name at once are refused, whichever way each is travelled', () => {
  const a = { ...DEF, id: 1, from: 400, to: 3000 }, b = { ...DEF, id: 2, from: 3000, to: 5000 };
  assert.deepEqual(gaitsFaults([a, b]), [], 'end to end: one after the other');
  assert.equal(gaitsFaults([a, { ...b, from: 2999 }]).length, 1);
  assert.equal(gaitsFaults([a, { ...b, from: 5000, to: 2500 }]).length, 1, 'a stretch he travels leftward');
  assert.deepEqual(gaitsFaults([a, { ...b, from: 1000, to: 2000, beat: 'other' }]), [], 'two names: two creatures');
});

test('usedPrints: the one line of prints its feet land on, the odd strides\' places, from its stance to its path\'s end and a closing\'s walk off', () => {
  assert.deepEqual(usedPrints({ ...DEF, far: 400 }, 350), [700, 900, 1100, 1300]);
  assert.deepEqual(usedPrints({ ...DEF, far: 400 }, 0, 3), [1100, 1300, 1500, 1700]);
  assert.deepEqual(usedPrints({ ...DEF, dir: -1, far: 300 }, 100), [1100, 900, 700]);
});

// ---- THE REST, AND ONE BODY OVER SEVERAL STRETCHES (ENG-33D) ----

test('THE REST: a stretch that `sleeps` walks on to its path\'s end once he is past it (a footfall every step, no stop), lies down over 1.6 s and sleeps: nothing is heard or counted again', () => {
  const def: GaitDef = { ...DEF, sleeps: true };
  // (he stands still on its stretch for 100 frames: 3 footfalls and into its first stop; then he is past it, running)
  const { log, s } = run(def, false, 500, (f) => (f < 100 ? {} : { x: 3100, moving: true }));
  assert.deepEqual(at(log, 'end'), [100]);
  assert.deepEqual(at(log, 'footfall').filter((f) => f > 100), [124, 148, 172, 196, 220, 244, 268, 292, 316], 'nine more strides to its path\'s end, 24 frames apart, none skipped for a stop');
  assert.equal(log[316].x, 1000 + 1200, 'it lies down where its path ends');
  assert.equal(count(log, 'home'), 216);
  assert.deepEqual(at(log, 'lie'), [316]);
  assert.equal(count(log, 'settle'), frames(GAIT_REST.lie), 'lying down takes 1.6 s: 48 frames');
  assert.equal(log[364].phase, 'asleep');
  assert.ok(log.slice(317).every((fr) => fr.ev.length === 0), 'asleep it does nothing: no footfall, no tell, no stamp, whatever he does');
  assert.deepEqual([s.misses, s.stamps, s.sparedN], [0, 0, 0]);
  assert.equal(walking({ ...s, phase: 'home' }), true, 'walking home its feet are in the air: their shadows show and the beat is written');
});

test('lying: 0 standing, eased down over the settle to 1 asleep, eased back up over the rise', () => {
  assert.equal(lying({ phase: 'walk', t: 0.4 }), 0);
  assert.equal(lying({ phase: 'asleep', t: 0 }), 1);
  const down = [0, 0.4, 0.8, 1.2, 1.6].map((t) => lying({ phase: 'settle', t })), up = [0, 0.35, 0.7, 1.05, 1.4].map((t) => lying({ phase: 'rise', t }));
  assert.deepEqual([down[0], down[4], up[0], up[4]].map((v) => +v.toFixed(6)), [0, 1, 1, 0]);
  assert.ok(down.every((v, i) => !i || v > down[i - 1]) && up.every((v, i) => !i || v < up[i - 1]), 'never a jump back');
});

/** two stretches of one body, each stepped as the piece steps them: the second told of the first's state, the first that one follows */
function runTwo(a: GaitDef, b: GaitDef, n: number, heroX: (f: number) => number) {
  const defs = [a, b], sa = newGait(a, false), sb = newGait(b, false, footOfStart(defs, b));
  const la: GaitLink = { next: true }, lb: GaitLink = { prev: sa };
  const out: GaitEvent[] = [], log: Array<{ f: number; a: GaitPhase; b: GaitPhase; ev: GaitEvent[]; evA: GaitEvent[]; xb: number; lieA: number; lieB: number }> = [];
  for (let f = 0; f < n; f++) {
    const h = { ...STILL, x: heroX(f) };
    stepGait(a, a.normal, sa, h, DT, printsOf(a), out, la);
    const evA = out.slice();
    stepGait(b, b.normal, sb, h, DT, printsOf(b), out, lb);
    log.push({ f, a: sa.phase, b: sb.phase, ev: out.slice(), evA, xb: gaitX(b, sb), lieA: lying(sa), lieB: lying(sb) });
  }
  return { log, sa, sb };
}
// (the first walks 10 strides, to x 2000; the second goes on from there. Ten strides on, the foot next to lift is the third)
const ONE: GaitDef = { ...DEF, id: 1, far: 1000, to: 3000, sleeps: true };
const TWO: GaitDef = { ...DEF, id: 2, after: 1, x: 2000, from: 3200, to: 6000, far: 800 };

test('ONE BODY: the next stretch waits for its body; asleep, it gets up over 1.4 s as he comes to that stretch (he may move), then walks on from where it lay, the foot that was next to lift first', () => {
  assert.equal(footOfStart([ONE, TWO], ONE), 0);
  assert.equal(footOfStart([ONE, TWO], TWO), 2, 'ten strides walked: its third foot is the rearmost of the stance it lay down in');
  // (past the first stretch at frame 100; it is asleep by 316; he comes to the second stretch at frame 400)
  const { log, sb } = runTwo(ONE, TWO, 520, (f) => (f < 100 ? 600 : f < 400 ? 3100 : 3300));
  assert.equal(log[315].a, 'settle');
  assert.equal(log[316].a, 'asleep');
  assert.ok(log.slice(0, 400).every((fr) => fr.b === 'wait' && fr.ev.length === 0), 'before he comes to it the second stretch is nothing: no footfall, no start');
  assert.deepEqual(log[400].ev.map((e) => e.kind), ['start', 'wake']);
  // (he came at frame 400; 42 steps of 1/30 s on, at frame 441, it is up and its first foot lifts)
  assert.equal(log.filter((fr) => fr.b === 'rise').length, frames(GAIT_REST.rise) - 1, 'getting up takes 1.4 s: 42 steps, the last of them the first of its walk');
  assert.equal(log[441].b, 'walk');
  const first = log.findIndex((fr) => fr.ev.some((e) => e.kind === 'footfall'));
  assert.equal(first, 441 + 24, 'its first foot lands one step (24 frames) after it is up');
  assert.equal(log[first].xb, 2100, 'a stride on from where it lay');
  assert.equal(sb.foot >= 3, true);
  assert.ok(log[400].lieB > 0.99 && log.slice(401, 441).every((fr) => fr.lieB < log[fr.f - 1].lieB), 'from flat on the floor it only ever comes up');
});

test('ONE BODY: he is at the next stretch before it has lain down: it gets up from as far down as it has got, and one that had only just reached its path\'s end walks straight on', () => {
  // (he runs on at once: the body is still walking home when he is on the next stretch; it reaches its path's end at frame 268)
  const early = runTwo(ONE, TWO, 320, (f) => (f < 100 ? 600 : 3300));
  assert.ok(early.log.slice(100, 268).every((fr) => fr.a === 'home' && fr.b === 'wait'), 'the next stretch waits until its body is there');
  assert.equal(early.log[268].b, 'walk', 'there, and it walks on: it never lies down for him');
  assert.equal(early.log.filter((fr) => fr.b === 'rise').length, 0);
  // (he comes on 24 frames into its lying down: half way down)
  const mid = runTwo(ONE, TWO, 340, (f) => (f < 100 ? 600 : f < 292 ? 3100 : 3300));
  assert.equal(mid.log[291].b, 'wait');
  assert.equal(mid.log[292].b, 'rise');
  assert.ok(Math.abs(mid.log[292].lieB - mid.log[291].lieA) < 0.08, `it gets up from where it had got to (${mid.log[291].lieA.toFixed(2)} down, then ${mid.log[292].lieB.toFixed(2)})`);
  assert.ok(mid.log.filter((fr) => fr.b === 'rise').length < frames(GAIT_REST.rise) * 0.6, 'and is up the sooner');
});

test('ONE BODY: a stretch that does not sleep stands at its path\'s end, and the next walks on from there with no getting up', () => {
  const { log } = runTwo({ ...ONE, sleeps: undefined }, TWO, 460, (f) => (f < 100 ? 600 : f < 400 ? 3100 : 3300));
  assert.equal(log[267].a, 'home');
  assert.equal(log[268].a, 'rest', 'it walked to its path\'s end and stands');
  assert.equal(log[400].b, 'walk');
  assert.deepEqual(log[400].ev.map((e) => e.kind), ['start']);
});

test('a lost life: a body in its bed stays there; the stretch after it goes back to waiting for him, its first foot kept', () => {
  const { sa, sb } = runTwo(ONE, TWO, 520, (f) => (f < 100 ? 600 : f < 400 ? 3100 : 3300));
  assert.ok(sb.phase === 'walk' || sb.phase === 'stop', 'it is on its second stretch');
  respawnGait(ONE, ONE.normal, sa, 300, false, 0);
  assert.equal(sa.phase, 'asleep', 'whatever he lost, it sleeps on');
  respawnGait(TWO, TWO.normal, sb, 3100, false, footOfStart([ONE, TWO], TWO));
  assert.deepEqual([sb.phase, sb.moved, sb.foot], ['wait', 0, 2]);
});

test('gaitsFaults refuses an impossible chain in words, each planted once; checkGait refuses a sleeper with a closing', () => {
  assert.deepEqual(gaitsFaults([ONE, TWO]), [], 'the chain above may be laid');
  const plant = (defs: GaitDef[], re: RegExp) => assert.ok(gaitsFaults(defs).some((b) => re.test(b)), `${re}: ${gaitsFaults(defs).join(' | ') || 'nothing refused'}`);
  plant([ONE, { ...TWO, after: 9 }], /it is after gait 9, and no giant of that id is laid before it/);
  plant([TWO, ONE], /no giant of that id is laid before it/);
  plant([{ ...ONE, sleeps: undefined, closing: { sniff: 1, steps: 2, out: 1, wall: 5 } }, TWO], /that one has a closing/);
  plant([ONE, TWO, { ...TWO, id: 3, from: 6000, to: 8000 }], /another stretch already follows that one/);
  plant([ONE, { ...TWO, beat: 'other' }], /one body writes one beat \("giant", not "other"\)/);
  plant([ONE, { ...TWO, dir: -1 }], /one body walks one way/);
  plant([ONE, { ...TWO, y: 600 }], /one body walks one floor \(y 500, not 600\)/);
  plant([ONE, { ...TWO, stride: 50 }], /one stride and one height/);
  plant([ONE, { ...TWO, tall: 500 }], /one stride and one height/);
  plant([ONE, { ...TWO, x: 2100 }], /it starts at x 2100, and that one's path ends at x 2000: it gets up where it lay down/);
  plant([{ ...ONE, far: 1100 }, { ...TWO, x: 2100 }], /that one walks 11 strides: an even number/);
  plant([ONE, { ...TWO, from: 2500 }], /its stretch starts \(2500\) before that one's ends \(3000\)/);
  assert.ok(checkGait({ ...CLOSING, sleeps: true }).some((b) => /it sleeps and it has a closing/.test(b)));
  assert.ok(checkGait({ ...TWO, after: 2 }).some((b) => /never its own/.test(b)));
  assert.deepEqual(checkGait(ONE).concat(checkGait(TWO)), []);
});

/** ONE WHO OBEYS IS NEVER TROD (ENG-33V; the lead's ruling 8:36 PM 12-08): a giant walking TOWARD him (its way against his stretch's) */
const TOWARD: GaitDef = { ...DEF, dir: -1, x: 2000 };
function runLinked(def: GaitDef, n: number, hero: (f: number, s: GaitState) => Partial<GaitHero>, link: (f: number, s: GaitState) => GaitLink) {
  const set = setOf(def, false), prints = printsOf(def), out: GaitEvent[] = [], s = newGait(def, false), log: Frame[] = [];
  for (let f = 0; f < n; f++) {
    stepGait(def, set, s, { ...STILL, ...hero(f, s) }, DT, prints, out, link(f, s));
    log.push({ f, phase: s.phase, ev: out.slice(), x: gaitX(def, s), listening: listening(set, s) });
  }
  return { s, log };
}

test('ONE WHO OBEYS IS NEVER TROD: walking toward him, a foot in the air due down within its reach of him (GaitLink.lands) HOLDS, up, while he walks on through having stood still through its last stop, and comes down the step he is clear; one who STANDS there is waited for a step\'s time at most (ENG-33U); one who moved in its last stop and was stamped is trod as before; a giant walking his way never holds', () => {
  // (Normal: 3 steps, footfalls 23, 47, 71; the 2 s stop 71-131; the next walk lifts on 131, its footfalls 155 and 179)
  const lands = (from: number, to: number) => (f: number): GaitLink => ({ lands: f >= from && f < to });
  const walkOn = (from: number, to: number) => (f: number): Partial<GaitHero> => ({ moving: f >= from && f < to });
  const falls = (log: Frame[], a: number, b: number) => at(log, 'footfall').filter((f) => f >= a && f < b);
  const plain = runLinked(TOWARD, 182, () => ({}), () => ({}));
  assert.deepEqual(falls(plain.log, 0, 182), [23, 47, 71, 155, 179], 'out of its reach: every foot lands as it always did');
  // (he stood through the stop, sets off at 136 and is coming under the foot's print, or under it, from 136 to 160)
  const ts: number[] = [];
  const held = runLinked(TOWARD, 200, walkOn(136, 200), (f, s) => { if (f > 137 && f <= 160) ts.push(s.t); return { lands: f >= 136 && f < 160 }; });
  const down = falls(held.log, 131, 200);
  assert.ok(down[0] >= 160 && down[0] < 160 + frames(0.8 * (1 - HOLD_U)) + 2, `the foot due at 155 held up while he came through, down soon after he was clear (${down[0]})`);
  assert.ok(Math.max(...ts) <= HOLD_U * 0.8 + 1e-6, `held high in its lift: never further through its step than HOLD_U while he was coming (${Math.max(...ts).toFixed(3)} s)`);
  assert.equal(held.s.obeyed, true);
  assert.equal(held.log[down[0]].x, 2000 - 4 * 100, 'it lands where it would have: on its line, a stride on');
  // (he stands on its print the whole walk: waited for a step's time at most, then it comes down: no wait without end, ENG-33U)
  const stands = runLinked(TOWARD, 230, () => ({}), lands(131, 230));
  const fell = falls(stands.log, 131, 230)[0];
  assert.ok(fell > 155 && fell <= 155 + frames(0.8) + 1, `standing on its print as it walks: a pause is waited out, a step's time at most (${fell})`);
  // (he moves through the stop's listen window: heard (no spare), told, stamped; the stop goes on after the stamp, and he walks in)
  const moved = runLinked(TOWARD, 400, (f) => ({ moving: (f >= 90 && f < 100) || f >= 200 }), (f, s) => ({ lands: s.phase === 'walk' && s.beat === 1 && s.step === 0 && s.t > 0.5 }));
  assert.ok(moved.s.stamps >= 1, 'he moved in the stop and was stamped, as always');
  assert.equal(moved.s.obeyed, false);
  const resume = moved.log.findIndex((fr, i) => i > 71 && fr.phase === 'walk');
  assert.equal(at(moved.log, 'footfall').find((f) => f > resume), resume + 24, 'stamped in its last stop: the first foot of the walk on lands on him as it always did');
  const sameWay = runLinked(DEF, 182, walkOn(140, 182), lands(150, 160));
  assert.deepEqual(falls(sameWay.log, 131, 182), [155, 179], 'a giant walking his way never holds (he keeps behind it, gaitPiece.ts keepBehind)');
});

test('ONE WHO OBEYS IS NEVER TROD, the walk\'s last foot: he froze within its reach as its head came up for the stop: it stops then, with that foot raised (GaitState.up), never down on him, and the foot finishes its step when it walks again, down on its line a stride on', () => {
  // (Normal: footfalls 23, 47, then the walk's last foot is due at 71 and the 2 s stop follows; he stands in its reach from 60)
  const ups: boolean[] = [];
  // (he is clear of its print as it walks again)
  const r = runLinked(TOWARD, 200, () => ({}), (f, s) => { ups.push(!!s.up); return { lands: f >= 60 && f < 115 }; });
  const falls = at(r.log, 'footfall');
  assert.deepEqual(falls.slice(0, 2), [23, 47]);
  assert.ok(!falls.includes(71), 'the last foot did not come down on him');
  const s0 = r.log.findIndex((fr) => fr.phase === 'stop'), s1 = r.log.findIndex((fr, i) => i > s0 && fr.phase === 'walk');
  assert.ok(s0 > 47 + frames(0.8 * HOLD_U) - 2 && s0 <= 71, `it stopped as the foot reached its hold, no later than its own time (${s0})`);
  assert.equal(s1 - s0, frames(2), 'the whole stop');
  assert.ok(ups.slice(s0 + 1, s1).every(Boolean), 'with that foot raised through the stop');
  const next = falls.find((f) => f > 71)!;
  assert.ok(next > s1 && next <= s1 + frames(0.8 * (1 - HOLD_U)) + 1, `and down as it walked on, the rest of its step (${next})`);
  assert.equal(r.log[next].x, 2000 - 3 * 100, 'on its line, a stride on');
});
