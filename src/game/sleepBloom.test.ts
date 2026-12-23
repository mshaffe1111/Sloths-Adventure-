import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { DT, type Pad, type RealPlay } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { SLEEP_ROW as T, SLEEP_TOY, sleepToyLayout } from './direct/sleepHarness.ts';
import { layDirect, type Setting } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { InputEngine } from './inputEngine.ts';
import { SleepWatch } from './sleepWatch.ts';
import { answerOrder, bloomFaults, bowAt, breathAt, setRestToSleep, SLEEP, SLEEP_START, SLEEP_TRY, trySleep, type SleepRun } from './sleepBloom.ts';
import type { SleepPiece } from './pieces/sleepPiece.ts';
import { sound } from './audio.ts';
import { play } from '../../tools/difficulty/sleepHand.ts';
import { clipPick } from './heroClips.ts';

const SET: readonly Setting[] = ['normal', 'easy'];
interface Hands { touchesDown: number; touchesBegun: number; breaks: number; away: boolean; moves: number }
interface Toy { sim: RealPlay; piece: SleepPiece; r: SleepRun; hands: Hands; lay(n: number): void; go(s: number, pad?: Pad): void; stand(x: number, y?: number): void }
function toy(s: Setting = 'normal', seconds = SLEEP_START[s], rest = false): Toy {
  trySleep(s, seconds);
  setRestToSleep(rest);
  const sim = chairToy(SLEEP_TOY, sleepToyLayout, s), piece = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'sleep') as unknown as SleepPiece;
  const hands = (sim.e as unknown as { input: Hands }).input;
  const t: Toy = {
    sim, piece, hands, get r() { return piece.runs[0]; },
    // (n fingers on the glass from now on: a finger put down is a touch begun)
    lay: (n) => { if (n > hands.touchesDown) hands.touchesBegun += n - hands.touchesDown; hands.touchesDown = n; },
    go: (secs, pad = {}) => { for (let i = 0; i < Math.round(secs / DT); i++) sim.frame(pad); },
    stand: (x, y = T.floor) => { Object.assign(sim.p, { x, y, vx: 0, vy: 0 }); sim.frame({}); },
  } as Toy;
  return t;
}
const until = (t: Toy, fn: () => boolean, cap: number, pad: Pad = {}): number => { const t0 = t.sim.t; while (!fn() && t.sim.t - t0 < cap) t.sim.frame(pad); assert.ok(fn(), `not within ${cap} s (x ${Math.round(t.sim.p.x)}, y ${Math.round(t.sim.p.y)}, ${t.r.phase}, count ${t.r.count.toFixed(2)}, rest ${t.r.rest.toFixed(2)})`); return t.sim.t - t0; };
const said = (t: Toy, row = 0) => t.piece.log.filter((e) => e.row === row).map((e) => e.what);
/** by bloom 1 with two thumbs on the glass, standing */
const by = (t: Toy) => { t.lay(2); t.stand(T.one - 40); assert.ok(t.r.ready); };
const near = (a: number, b: number, slack = DT * 1.5) => Math.abs(a - b) <= slack;

test('the row lays clean on both settings, and one with a fault says so', () => {
  for (const s of SET) assert.equal(layDirect(threadFixtureLevel(SLEEP_TOY), sleepToyLayout(s), s).nightBlooms?.length, 3);
  const off = sleepToyLayout('normal');
  off.beats[0].nightBlooms![0].floor -= 40;
  assert.throws(() => layDirect(threadFixtureLevel(SLEEP_TOY), off, 'normal'), /no floor at 960/);
  assert.match(bloomFaults({ x: 50, floor: 100, wakes: [] }, []).join(), /no floor.*wakes to nothing/);
});

for (const s of SET) for (const seconds of SLEEP_TRY) test(`${s}, ${seconds} s: open on the next frame, eyes at 0.6, the yawn at 1.0, asleep at ${seconds}; nothing moves until a finger; awake on the lights`, () => {
  const t = toy(s, seconds);
  by(t);
  t.go(1.5);
  assert.equal(t.r.open, 0, 'shut while a thumb is on');
  t.lay(1); t.go(0.5);
  assert.equal(t.r.open, 0, 'one thumb is still on');
  t.lay(0);
  const off = t.sim.t;
  t.sim.frame({});
  assert.equal(t.r.open, 1, 'open, all the way, on the very next frame');
  until(t, () => t.r.eyes === 1, 1);
  assert.ok(near(t.sim.t - off, SLEEP.eyes, DT * 2));
  assert.ok(!t.sim.p.idleBy?.clip || t.sim.p.idleBy.at > t.sim.t - DT, 'no yawn yet');
  until(t, () => t.sim.p.idleBy?.clip === 'idle-yawn' && t.sim.p.idleBy.at <= t.sim.t, 1);
  assert.ok(near(t.sim.t - off, SLEEP.yawn, DT * 3), `yawns at ${(t.sim.t - off).toFixed(2)}`);
  until(t, () => t.r.phase === 'asleep', 4);
  assert.ok(near(t.sim.t - off, seconds, DT * 2), `asleep after ${(t.sim.t - off).toFixed(2)} s`);
  assert.equal(t.r.dark, 1);
  const at = [t.sim.p.x, t.sim.p.y];
  t.go(8);
  assert.equal(t.r.phase, 'asleep', 'nothing moves by itself');
  assert.equal(t.r.lit, 0);
  t.lay(1);
  const down = t.sim.t;
  until(t, () => t.r.phase === 'done', 4, { right: true });
  assert.ok(near(t.sim.t - down, SLEEP.join, DT * 3));
  assert.deepEqual([t.sim.p.x, t.sim.p.y], at, 'he wakes where he was, whatever the finger did');
  assert.deepEqual(said(t).filter((w) => w !== 'near'), ['open', 'eyes', 'asleep', 'start', ...Array(5).fill('light'), 'awake']);
  until(t, () => t.sim.p.x > T.edge1 + T.gap + 30, 12, { right: true });
  assert.ok(Math.abs(t.sim.p.y - T.floor) < 2, 'walked over on the lights');
});

test('in the black the lights breathe from the first frame, and his breath is heard', () => {
  const heard: number[] = [], was = sound.playSleepBreath;
  const t = toy();
  sound.playSleepBreath = () => { heard.push(t.sim.t); };
  try {
    by(t); t.lay(0);
    until(t, () => t.r.phase === 'asleep', 3);
    const at = t.sim.t;
    t.go(SLEEP.breath * 2 + 0.5);
    assert.equal(heard.length, 3);
    assert.ok(heard[0] - at < DT * 2 && near(heard[1] - heard[0], SLEEP.breath), heard.join());
    assert.ok(breathAt(0) < 0.01 && breathAt(SLEEP.breath / 2) > 0.99);
  } finally { sound.playSleepBreath = was; }
});

test('the light under the finger answers first, on the next frame, and the rest go outward from it', () => {
  assert.deepEqual(answerOrder([0, 1, 2, 3, 4].map((k) => ({ x: k * 40, y: 0 })), { x: 118, y: 9 }), [3, 2, 4, 1, 0]);
  for (const k of [0, 2, 4]) {
    const t = toy(), host = (t.sim.e as unknown as { pieceHost: Parameters<SleepPiece['lights']>[1] }).pieceHost, glass = host.glass!;
    by(t); t.lay(0);
    until(t, () => t.r.phase === 'asleep', 3);
    t.go(1);
    const q = t.piece.lights(t.piece.rows[0], host, 0).at[k];
    host.glass = () => ({ ...glass(), spots: [{ x: q.x + 9, y: q.y - 12 }] });
    t.lay(1); t.sim.frame({});
    assert.deepEqual([t.r.phase, t.r.lit, t.piece.order[0]], ['joining', 1, k]);
  }
});

test('he is held until he is up, and the lights are in their places before he can be on them', () => {
  const t = toy();
  by(t); t.lay(0); until(t, () => t.r.phase === 'asleep', 3); t.lay(1);
  until(t, () => t.r.phase === 'done', 3, { right: true });
  const at = t.sim.p.x, s = t.sim.t;
  until(t, () => t.sim.p.x > at + 1, 2, { right: true });
  assert.ok(t.sim.t - s >= SLEEP.up - DT);
  until(t, () => t.sim.p.x > T.edge1, 2, { right: true });
  assert.ok(t.sim.t - s > SLEEP.spread);
});

test('a thumb down before it is over: a blink, all of it back in 0.2 s, and the count starts from nothing', () => {
  const t = toy();
  by(t); t.lay(0); t.go(1.8);
  assert.ok(t.r.count > 1.7 && t.r.dark > 0.8);
  t.lay(1); t.go(SLEEP.back + DT);
  assert.deepEqual([t.r.count, t.r.dark, t.r.open, t.r.eyes, t.r.phase], [0, 0, 0, 0, 'awake']);
  t.lay(0); t.go(1.8);
  assert.equal(t.r.phase, 'awake', 'from nothing: 1.8 s on it is not yet asleep');
  t.go(0.3);
  assert.equal(t.r.phase, 'asleep');
});

test('a tap that is over between two frames still ends the count', () => {
  const t = toy();
  by(t); t.lay(0); t.go(1.5);
  t.hands.touchesBegun++;
  t.sim.frame({});
  assert.equal(t.r.count, 0);
});

test('a thumb lifted for under a second and put back: the bloom opens and shuts, no more', () => {
  const t = toy();
  by(t); t.piece.log.length = 0;
  t.lay(0); t.go(0.5); t.lay(2); t.go(0.4);
  assert.deepEqual(said(t), ['open', 'touched']);
  assert.equal(t.r.dark, 0);
});

test('keys and a pad: nothing held is off; a key held is a finger', () => {
  const t = toy();
  t.stand(T.one - 40);
  t.go(1, { down: true });
  assert.equal(t.r.count, 0);
  t.go(2.2);
  assert.equal(t.r.phase, 'asleep');
});

test('MUST NOT, away from a bloom: thumbs off for 10 s and he is awake', () => {
  const t = toy();
  t.lay(2); t.stand(T.one - SLEEP.near - 12); t.lay(0); t.go(10);
  assert.deepEqual(t.piece.runs.map((r) => [r.phase, r.count, r.dark]), t.piece.rows.map(() => ['awake', 0, 0]));
  assert.deepEqual(t.piece.log, []);
});

test('MUST NOT, in the air or running past', () => {
  const t = toy();
  t.lay(0); t.stand(T.one - 200);
  until(t, () => t.sim.p.x > T.one + 20, 3, { right: true });
  assert.equal(t.r.count, 0);
});

/** each way somebody is taken from the glass: put him through it 1 s into a count, wait long after, and he is awake at nothing */
const TAKEN: Record<string, (t: Toy) => void> = {
  'the pause menu': (t) => { const e = t.sim.e as unknown as { pause(): void; resume(): void }; e.pause(); t.go(6); assert.notEqual(t.r.phase, 'asleep', 'asleep behind the menu'); e.resume(); },
  'the page hidden, or a call over it': (t) => { t.hands.breaks++; t.hands.away = true; t.go(6); assert.notEqual(t.r.phase, 'asleep'); t.hands.breaks++; t.hands.away = false; },
  'the phone turned': (t) => { t.hands.breaks++; },
};
for (const [name, take] of Object.entries(TAKEN)) test(`MUST NOT, ${name}: back awake, the count at nothing, until a finger has been down again`, () => {
  const t = toy();
  by(t); t.lay(0); t.go(1);
  assert.ok(t.r.count > 0.9);
  take(t);
  t.go(5);
  assert.deepEqual([t.r.phase, t.r.count, t.r.dark, t.r.open], ['awake', 0, 0, 0]);
  t.lay(1); t.go(0.2); t.lay(0); t.go(2.1);
  assert.equal(t.r.phase, 'asleep', 'and then it works as ever');
});

test('the browser\'s own events, through the real input: touches, a hidden page, a blur, a call that takes the touch, a turn', () => {
  const on = new Map<string, Set<(e: unknown) => void>>(), w = globalThis.window as unknown as Record<string, unknown>, d = globalThis.document as unknown as Record<string, unknown>;
  const kept = [w.addEventListener, d.addEventListener, w.innerWidth, w.innerHeight];
  const add = (n: string, f: (e: unknown) => void) => (on.get(n) ?? on.set(n, new Set()).get(n)!).add(f);
  w.addEventListener = add; d.addEventListener = add;
  const send = (type: string, n?: number) => { for (const f of on.get(type) ?? []) f({ type, touches: Array.from({ length: n ?? 0 }, (_, k) => ({ clientX: 60 + k * 200, clientY: 300 })) }); };
  try {
    const t = toy(), inp = new InputEngine();
    (t.sim.e as unknown as { input: InputEngine }).input = inp;
    const go = (s: number) => { for (let i = 0; i < Math.round(s / DT); i++) (t.sim.e as unknown as { update(dt: number): void }).update(DT); };
    const again = () => { send('touchstart', 1); go(0.2); send('touchend', 0); };
    Object.assign(t.sim.p, { x: T.one - 40, y: T.floor, vx: 0, vy: 0 });
    send('touchstart', 1); send('touchstart', 2); send('touchstart', 3); go(1);
    send('touchend', 2); go(0.5); send('touchend', 1); go(0.5);
    assert.equal(t.r.count, 0, 'three fingers, two lifted: one is on');
    send('touchend', 0); go(1);
    assert.ok(t.r.count > 0.9);
    const hold = (name: string) => { go(5); assert.deepEqual([t.r.phase, t.r.count], ['awake', 0], name); again(); go(1); assert.ok(t.r.count > 0.9, `${name}: counts again after a touch`); };
    d.hidden = true; send('visibilitychange'); go(4); assert.equal(t.r.phase, 'awake'); d.hidden = false; send('visibilitychange'); hold('hidden');
    send('blur'); go(4); assert.equal(t.r.phase, 'awake'); send('focus'); hold('blurred');
    [w.innerWidth, w.innerHeight] = [390, 844]; send('resize'); hold('turned');
    // a call with a finger down: the page blurs (kept, inputBlur.test.ts) and the phone takes the touch
    send('touchstart', 1); go(0.3); send('blur'); go(0.2); send('touchcancel', 0); hold('a call');
    // a resize that is no turn (the browser's bar) ends nothing
    const was = t.r.count; [w.innerWidth, w.innerHeight] = [390, 790]; send('resize'); go(0.2);
    assert.ok(t.r.count > was);
    // the blur Facebook's browser sends into every touch stops nothing
    send('touchstart', 1); go(0.1); send('blur'); go(0.2); send('touchend', 0); go(2.1);
    assert.equal(t.r.phase, 'asleep');
    inp.destroy();
  } finally { [w.addEventListener, d.addEventListener, w.innerWidth, w.innerHeight] = kept; d.hidden = false; }
});

test('the child who never lets go: his eyes once at 5 s, the words once at 9 s at the first bloom only, asleep at 14 s all the same', () => {
  const t = toy();
  const spoke: string[] = [];
  (t.sim.e as unknown as { pieceHost: { say(s: string): void } }).pieceHost.say = (s) => { spoke.push(s); };
  by(t);
  const t0 = t.sim.t, clock = () => t.sim.t - t0 - SLEEP.rests;
  until(t, () => t.r.eyes === 1, 8); assert.ok(near(clock(), 5, DT * 3), `eyes at ${clock().toFixed(2)}`);
  until(t, () => t.r.eyes === 0, 2);
  until(t, () => said(t).includes('bow'), 2); assert.ok(near(clock(), 6, DT * 3), `it bows at ${clock().toFixed(2)}`);
  assert.equal(spoke.length, 0, 'the bow has no words');
  until(t, () => bowAt(t.r) === null, 3); assert.ok(near(clock(), 8, DT * 3));
  until(t, () => spoke.length > 0, 8); assert.ok(near(clock(), 9, DT * 3), `the words at ${clock().toFixed(2)}`);
  until(t, () => t.r.phase === 'asleep', 8); assert.ok(near(clock(), 14, DT * 3), `asleep at ${clock().toFixed(2)}`);
  assert.equal(t.r.by, 'rest');
  assert.deepEqual(spoke, [T.line]);
  t.go(3);
  assert.equal(t.r.phase, 'asleep', 'the finger that never left lies still: nothing moves');
  t.hands.moves++;
  until(t, () => t.r.phase === 'done', 3);
  // the second bloom says nothing
  t.stand(T.two - 40);
  until(t, () => t.piece.runs[1].phase === 'asleep', 16);
  assert.equal(spoke.length, 1);
  assert.ok(said(t).filter((w) => w === 'bow').length === 1 && !said(t, 1).includes('bow'), 'once, at the first bloom');
});

test('a finger that moves him starts the ladder again', () => {
  const t = toy();
  by(t); t.go(8);
  t.go(0.2, { left: true });
  t.go(0.6);
  assert.ok(t.r.rest < 1);
});

test('"Rest a thumb to sleep": a resting thumb is asleep at the setting\'s own time', () => {
  const t = toy('normal', 2, true);
  by(t);
  const s = until(t, () => t.r.phase === 'asleep', 3);
  assert.ok(near(s, 2, DT * 3), `${s.toFixed(2)}`);
  setRestToSleep(false);
});

test('he runs past and falls: nothing the first two times, the third time the bloom opens and shuts once', () => {
  const t = toy();
  t.lay(1);
  for (let k = 1; k <= 3; k++) {
    t.stand(T.one - 200);
    until(t, () => t.sim.p.y > T.floor + 200 && t.sim.p.grounded, 8, { right: true });
    assert.equal(t.piece.runs[0].falls, k);
    t.stand(T.one - 60);
    assert.equal(said(t).includes('call'), k === 3, `fall ${k}`);
  }
  let top = 0;
  for (let i = 0; i < 40; i++) { t.sim.frame({}); top = Math.max(top, t.r.open); }
  assert.ok(top > 0.95 && t.r.open === 0);
});

for (const s of SET) test(`${s}: the gaps need the bloom, with the leaf, off every place he can stand; and the wall`, () => {
  const t = toy(s), p = t.sim.p;
  t.lay(1);
  assert.ok((t.sim.e as unknown as { skills: Set<string> }).skills.has('glide'), 'he has the leaf');
  const from: Array<[string, number, number, number, number]> = [['the floor', T.edge1 - 200, T.edge1, T.floor, T.floor], ['the step', T.edge1 + 5, T.edge1 + T.step[0], T.floor + T.step[1], T.floor], ['the low step', T.edge1 + T.step[0] + 5, T.edge1 + 2 * T.step[0], T.floor + 2 * T.step[1], T.floor], ['the hollow', T.edge1 + T.gap - 300, T.edge1 + T.gap - 10, T.floor + T.drop, T.floor], ['the wall\'s foot', T.wall - 360, T.wall - 10, T.floor, T.floor - T.up]];
  let far = 0;
  for (const [name, x, edge, y, top] of from) for (let jx = edge - 40; jx <= edge + 24; jx += 16) for (const air of [0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1.1]) {
    Object.assign(p, { x, y, vx: 0, vy: 0 });
    for (let i = 0; i < 6; i++) t.sim.frame({});
    let since = -1, twice = false;
    for (let i = 0; i < 260; i++) {
      const pad: Pad = { right: true };
      if (since < 0) { if (p.x >= jx) { pad.press = pad.jump = true; since = 0; } } else { since += DT; pad.jump = true; if (!twice && since >= air) { pad.press = true; twice = true; } }
      t.sim.frame(pad);
      if (name === 'the floor' && p.y <= T.floor && since > 0) far = Math.max(far, p.x - T.edge1);
      if ((since > 0.2 && p.grounded) || (since < 0 && i > 100)) break;
    }
    assert.ok(!(p.grounded && p.y <= top + 2 && p.x > edge + 30), `over from ${name}, off x ${jx}, again after ${air}: x ${Math.round(p.x)}, y ${Math.round(p.y)}`);
  }
  assert.ok(far > 500 && far < T.gap - 200, `his farthest is ${Math.round(far)} of ${T.gap}`);
});

for (const s of SET) test(`${s}: a miss in any gap can be walked back out of`, () => {
  const t = toy(s);
  for (const edge of [T.edge1, T.edge2]) {
    t.stand(edge + T.gap - 40, T.floor + T.drop);
    // (one plain jump a step: no second jump, no leaf)
    let up = 0;
    for (let i = 0; i < 14 / DT && !(t.sim.p.grounded && Math.abs(t.sim.p.y - T.floor) < 3 && t.sim.p.x < edge); i++) {
      const press = t.sim.p.grounded && up <= 0 && i > 10 && Math.abs(t.sim.p.vx) < 5;
      if (press) up = 12;
      t.sim.frame({ left: true, press, jump: up-- > 0 });
    }
    assert.ok(t.sim.p.x < edge && Math.abs(t.sim.p.y - T.floor) < 3, `still down there at ${Math.round(t.sim.p.x)}, ${Math.round(t.sim.p.y)}`);
  }
});

for (const s of SET) for (const seconds of SLEEP_TRY) test(`${s}, ${seconds} s: the whole row to the way out, and what is written down`, () => {
  const t = toy(s, seconds), watch = new SleepWatch();
  let out = false;
  const step = (pad: Pad) => { t.sim.frame(pad); watch.step(t.piece, { fingers: t.hands.touchesDown }, t.sim.t, Math.abs(t.sim.p.vx) > 20); };
  const go = (fn: () => boolean, cap: number, pad: () => Pad) => { const t0 = t.sim.t; while (!fn() && t.sim.t - t0 < cap) step(pad()); assert.ok(fn(), `stuck at ${Math.round(t.sim.p.x)}, ${Math.round(t.sim.p.y)}`); };
  t.lay(1);
  [T.one, T.two, T.three].forEach((x, k) => {
    go(() => t.sim.p.x > x - 60, 15, () => ({ right: true }));
    go(() => t.piece.runs[k].ready, 2, () => ({}));
    t.lay(0);
    go(() => t.piece.runs[k].phase === 'asleep', 5, () => ({}));
    go(() => false || t.sim.t > 0, 1, () => ({}));
    t.lay(1);
    go(() => t.piece.runs[k].phase === 'done' && t.piece.runs[k].dark === 0, 4, () => ({}));
  });
  for (const b of t.piece.rows[2].wakes) {
    for (let tries = 0; tries < 4 && !(t.sim.p.grounded && Math.abs(t.sim.p.y - b.y) < 3); tries++) {
      let i = 0;
      go(() => i > 8 && t.sim.p.grounded, 4, () => { i++; const d = b.x - t.sim.p.x; return { left: d < -8, right: d > 8, jump: i < 14, press: i === 1 }; });
    }
    assert.ok(Math.abs(t.sim.p.y - b.y) < 3, `on the step at ${b.y}, he is at ${Math.round(t.sim.p.y)}`);
  }
  let i = 0;
  go(() => (out = t.sim.p.x > T.wall + 100 && t.sim.p.grounded), 6, () => ({ right: true, press: ++i === 1, jump: i < 10 }));
  assert.ok(out && Math.abs(t.sim.p.y - (T.floor - T.up)) < 3);
  assert.equal(watch.plays.length, 3);
  for (const b of watch.plays) assert.ok(b.asleep !== null && b.off !== null && near(b.asleep - b.off, seconds, DT * 3) && b.lifts.length === 1, JSON.stringify(b));
  assert.match(watch.say().join('\n'), /stood by bloom 3/);
});

test('by a bloom he does nothing else: no other idle clip plays', () => {
  const t = toy();
  by(t);
  const calm = { hurtUntil: 0 } as unknown as Parameters<typeof clipPick>[2];
  for (let i = 0; i < 30 * 12; i++) { t.sim.frame({}); if (t.r.ready) assert.equal(clipPick(t.sim.p as never, t.sim.t, calm), null); }
});

test('three hands and one that never lets go reach the way out, at the shortest and the longest (tools/difficulty/sleepHand.ts)', () => {
  for (const s of SET) for (const b of [1.5, 3]) for (const who of ['sure', 'child', 'never'] as const) for (const seed of [1, 2]) {
    const q = play(s, b, who, seed);
    assert.ok(q.done, `${s} ${b} ${who} ${seed}: at ${q.at}`);
  }
});

for (const slept of [false, true]) test(`down in a gap for 3 s (${slept ? 'its lights are his bridge already' : 'he has not slept'}): three lights go back ahead of him, slowly, in an upright view, and stop at the bloom's rim`, () => {
  const t = toy(), rim = { x: T.one, y: T.floor - 124 };
  if (slept) { by(t); t.lay(0); until(t, () => t.r.phase === 'asleep', 3); t.lay(1); until(t, () => t.r.phase === 'done' && t.r.dark === 0, 5); }
  t.lay(1); t.stand(T.edge1 + T.gap - 40, T.floor + T.drop);
  t.go(2.8, { right: true });
  const guides = () => t.piece.guides;
  assert.equal(guides(), null, 'not before');
  until(t, () => guides() !== null, 0.4, { right: true });
  assert.equal(guides()?.at.length, 3);
  let fastest = 0, was = guides()!.at.map((q) => ({ ...q }));
  for (let i = 0; i < 120; i++) { t.sim.frame({ right: true }); guides()!.at.forEach((q, j) => { fastest = Math.max(fastest, Math.hypot(q.x - was[j].x, q.y - was[j].y) / DT); }); was = guides()!.at.map((q) => ({ ...q })); }
  assert.ok(fastest <= 110, `slow: ${fastest.toFixed(0)} px/s`);
  for (const q of guides()!.at) assert.ok(q.x < t.sim.p.x - 25 && q.x > t.sim.p.x - 125 && Math.abs(q.y - t.sim.p.y) < 200, `they wait on the bloom's side of him, in view: ${Math.round(q.x - t.sim.p.x)}, ${Math.round(q.y - t.sim.p.y)}`);
  let lost = -999;
  until(t, () => t.sim.p.x < T.edge1 + T.gap - 340, 4, { left: true });
  until(t, () => { lost = Math.max(lost, ...guides()!.at.map((q) => q.x - t.sim.p.x)); return t.sim.p.x < T.edge1 + 200; }, 6, { left: true });
  assert.ok(lost < -10, `they keep ahead of him as he comes: ${lost.toFixed(0)}`);
  // (he goes on past the bloom: they stay by it)
  t.stand(T.one - 300);
  if (slept) { t.go(1); assert.equal(guides(), null, 'he has his bridge: they are done'); return; }
  t.go(6);
  for (const q of guides()!.at) assert.ok(Math.hypot(q.x - rim.x, q.y - rim.y) < 60, `at the rim: ${Math.round(q.x)}, ${Math.round(q.y)}`);
  t.stand(T.one - 40); t.lay(0); until(t, () => t.r.phase === 'asleep', 3); t.go(1.5);
  assert.equal(guides(), null);
});

test('no lights go back with one who is out again before 3 s, or on the floor above', () => {
  const t = toy();
  t.lay(1); t.stand(T.edge1 + 60, T.floor + T.step[1]); t.go(2.5); t.stand(T.one - 300); t.go(5);
  assert.equal(t.piece.guides, null);
});
