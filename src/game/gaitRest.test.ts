/**
 * THE REST AND ONE BODY (ENG-33D), in the REAL engine on the rest-and-wake toy row (direct/gaitHarness.ts REST_LEVEL; realPlay.ts runs
 * engine.ts a 30 fps frame at a time), Normal and Easy: ONE giant on the screen from its first stretch to its closing; it walks to its
 * path's end, lies down and sleeps (nothing is heard, nothing falls, its beat is silent); it gets up when he comes to its next stretch
 * and walks on from the stance it lay down in, on the same line of prints; a lost life before that stretch finds it asleep again; and
 * the lay's rows (`then`), with the chains it refuses in words.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, type Pad } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { GAIT_TOY, REST, REST_FROG, REST_LEVEL, REST_X2, TOY, TOY_BEAT, gaitCfg } from './direct/gaitHarness.ts';
import { withGaitToy } from './direct/gaitPlayHarness.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { GAIT_REST, gaitX, lying, usedPrints, type GaitPhase } from './gait.ts';
import { gaitLook } from './gaitDraw.ts';
import { GaitPiece, has, rearmost, type GaitRun } from './pieces/gaitPiece.ts';
import { footBeat, type FootBeat } from './footBeat.ts';

type Setting = 'normal' | 'easy';
const SETTINGS: Setting[] = ['normal', 'easy'];

interface Ctx { f: number; runs: GaitRun[]; cur: GaitRun; F: FootBeat; sim: RealPlay; piece: GaitPiece }
interface Frame { f: number; x: number; hp: number; lives: number; ph: GaitPhase[]; bodies: number; steps: number; walking: boolean; lead: number }

/** play the rest row with a thumb, every frame recorded; `from`: stand him here first */
function play(setting: Setting, n: number, thumb: (c: Ctx) => Pad, from: number, until?: (c: Ctx) => boolean) {
  setDifficulty(setting);
  try {
    return withGaitToy(() => {
      const sim = new RealPlay(GAIT_TOY, 1, gaitCfg);
      sim.useRealInput();
      const e = sim.e;
      const piece = (e.pieces as GaitPiece[]).find((q) => q.kind === 'gait')!;
      const F = footBeat(e.currentStage, TOY_BEAT);
      sim.stand(from, TOY.floor);
      const log: Frame[] = [];
      const c: Ctx = { f: 0, runs: piece.runs, cur: piece.runs[0], F, sim, piece };
      for (let f = 0; f < n; f++) {
        c.f = f;
        c.cur = piece.runs.find((r) => has(r)) ?? c.cur;
        sim.frame(thumb(c));
        const cur = piece.runs.find((r) => has(r)) ?? c.cur;
        log.push({ f, x: sim.p.x, hp: sim.p.hp, lives: e.lives, ph: piece.runs.map((r) => r.s.phase), bodies: piece.runs.filter((r) => has(r)).length, steps: F.steps, walking: F.walking, lead: gaitX(cur.def, cur.s) });
        if (until?.(c)) break;
      }
      return { log, sim, piece, runs: piece.runs, F, e };
    }, REST_LEVEL);
  } finally {
    setDifficulty('normal');
  }
}
/** an HONEST FOLLOWER: he walks while it walks and he is a body's room behind its hindmost foot; he stands in its stops, as it lies
 *  down and as it gets up; while it sleeps he walks on (toward its next stretch) */
const follower = (c: Ctx): Pad => {
  const ph = c.cur.s.phase, behind = c.sim.p.x < rearmost(c.cur) - 60;
  if (ph === 'asleep' || ph === 'rest') return { right: behind };
  if (ph === 'gone') return { right: true };
  return { right: c.F.walking && behind };
};
const sum = (runs: GaitRun[], k: 'misses' | 'stamps' | 'sparedN') => runs.reduce((n, r) => n + r.s[k], 0);

test('the lay: one giant row with `then` is three stretches of ONE body, each starting where the one before ends; a body of its own for every other row', () => {
  const st = layDirect(gaitCfg, REST_LEVEL.layouts[0].normal);
  assert.deepEqual(st.gaits!.map((g) => [g.id, g.after, g.x, g.from, g.to, g.far / TOY.stride, !!g.sleeps, !!g.closing]), [
    [1, undefined, REST.one.x, REST.one.from, REST.one.to, 22, true, false],
    [2, 1, REST_X2, REST.two.from, REST.two.to, 16, false, false],
    [3, 2, REST_X2 + REST.two.far, REST.three.from, REST.three.to, 2, false, true],
  ]);
  assert.ok(st.gaits!.every((g) => g.beat === TOY_BEAT && g.dir === 1 && g.y === TOY.floor && g.stride === TOY.stride), 'one beat, one way, one floor, one stride');
  assert.equal(st.gaits![1].trail, undefined, 'the floor behind a next stretch is the stretch before\'s to mark');
  const wall = st.platforms.find((q) => q.id === st.gaits![2].closing!.wall)!;
  assert.deepEqual([wall.x, wall.y + wall.height], [REST.three.wall.x0, TOY.floor]);
  // (the chains the lay refuses, each planted once, in words)
  const lay = (edit: (L: DirectLayout) => void) => { const L = structuredClone(REST_LEVEL.layouts[0].normal) as DirectLayout; edit(L); return () => layDirect(gaitCfg, L); };
  const G = (L: DirectLayout) => L.beats[0].giants![0];
  assert.throws(lay((L) => { G(L).far = 21 * TOY.stride; }), /that one walks 21 strides: an even number/);
  assert.throws(lay((L) => { G(L).then![0].from = 2300; }), /its stretch starts \(2300\) before that one's ends \(2440\)/);
  assert.throws(lay((L) => { G(L).then![1].sleeps = true; }), /it sleeps and it has a closing/);
  assert.throws(lay((L) => { G(L).then = [G(L).then![1], G(L).then![0]]; }), /that one has a closing/);
});

test('ONE BODY, start to finish: he follows it, it walks to its path\'s end, lies down and sleeps, gets up as he comes on, walks its second stretch, and its closing breaks the wall: one giant on the screen every frame, nothing taken', () => {
  for (const setting of SETTINGS) {
    const { log, runs, piece, sim, e } = play(setting, 30 * 200, follower, 760, (c) => c.sim.p.x > REST.three.wall.x1 + 200);
    const name = `${setting}:`;
    const gone = log.findIndex((fr) => fr.ph[2] === 'gone');
    assert.ok(gone > 0, `${name} its closing ran to the end`);
    assert.ok(log.slice(0, gone).every((fr) => fr.bodies === 1), `${name} one body on the screen every frame until it is gone (${log.slice(0, gone).filter((fr) => fr.bodies !== 1).length} frames were not)`);
    // (the order of things, by the stretch that has the body)
    const order: string[] = [];
    for (const fr of log) { const k = fr.ph.join(','); if (order[order.length - 1] !== k) order.push(k); }
    const seen = (re: RegExp) => order.findIndex((k) => re.test(k));
    const marks = [seen(/^home,wait,wait$/), seen(/^settle,wait,wait$/), seen(/^asleep,wait,wait$/), seen(/^asleep,rise,wait$/), seen(/^asleep,walk,wait$/), seen(/^asleep,(home|rest),wait$/), seen(/^asleep,rest,stand$/), seen(/^asleep,rest,sniff$/), seen(/^asleep,rest,off$/), seen(/^asleep,rest,gone$/)];
    assert.ok(marks.every((m, i) => m > (i ? marks[i - 1] : 0)), `${name} home, lie down, asleep, get up, walk, stand, the closing: ${order.join(' > ')}`);
    // (it lies where its first path ends, and gets up there)
    const asleep = log.find((fr) => fr.ph[0] === 'asleep')!;
    assert.equal(asleep.lead, REST_X2);
    const woke = log.find((fr) => fr.ph[1] === 'rise')!;
    assert.equal(woke.lead, REST_X2, 'it gets up where it lay down');
    assert.ok(woke.x >= REST.two.from && woke.x < REST.two.from + 30, `${name} it woke as he came to its second stretch (he was at ${woke.x.toFixed(0)})`);
    // (asleep: its beat is silent. What moves on it hangs still)
    const slept = log.filter((fr) => fr.ph[0] === 'asleep' && fr.ph[1] === 'wait');
    assert.ok(slept.length >= 5 && slept.every((fr) => !fr.walking && fr.steps === slept[0].steps), `${name} asleep ${slept.length} frames: no footfall, not walking`);
    assert.deepEqual([sum(runs, 'misses'), sum(runs, 'stamps'), piece.knocks.length, runs.reduce((n, r) => n + r.trod, 0), sim.p.hp, e.lives], [0, 0, 0, 0, log[0].hp, log[0].lives], `${name} misses, stamps, knocks, feet on him, hearts, lives`);
    assert.equal(runs[2].s.broke, true);
    assert.ok(sim.p.x > REST.three.wall.x1, 'and he is out through the wall');
  }
});

test('it walks on from the stance it lay down in: its feet where they stood, the foot whose turn it was lifting first, every landing on the one line of prints', () => {
  const line = new Set(usedPrints({ x: REST.one.x, dir: 1, stride: TOY.stride, far: REST.one.far + REST.two.far + REST.three.far }, 16 * TOY.stride, 10));
  const { runs, sim, piece } = play('normal', 30 * 120, follower, 760, (c) => c.runs[1].s.phase === 'rise');
  const [one, two] = runs;
  assert.deepEqual(two.feet, one.feet, 'the second stretch starts on the four prints the first left its feet on');
  assert.equal(two.s.foot % 4, 2, '22 strides walked: its third foot lifts first');
  assert.equal(Math.min(two.feet[0], two.feet[2]), two.feet[2], 'and of its two front feet, the one further back');
  // (its next eight footfalls: each on the line, and no foot ever further from its joint than a leg can reach)
  const landed: number[] = [];
  let feet = two.s.feet, worst = 0;
  for (let f = 0; f < 30 * 14 && landed.length < 8; f++) {
    sim.frame({});
    if (two.s.feet > feet) { feet = two.s.feet; landed.push(piece.runs[1].beat.x); }
    const L = gaitLook(two, sim.e.gameTime as number, sim.p.x);
    for (let i = 0; i < 4; i++) worst = Math.max(worst, Math.abs(L.feet[i] - (i % 2 ? L.hip : L.shoulder)));
  }
  assert.equal(landed.length, 8);
  assert.ok(landed.every((x) => line.has(x)), `every landing on the one line of prints: ${landed.join(', ')}`);
  assert.ok(worst <= 0.5 * two.tall + 1, `no foot further from its joint than its leg is long (${worst.toFixed(0)} of ${(0.5 * two.tall).toFixed(0)} px), through the getting up and the walk`);
});

test('asleep it is scenery: he walks along it, jumps and runs beside it for five seconds, and nothing is heard, no foot falls, nothing is taken; its back is low and its paws are tucked in by its joints', () => {
  for (const setting of SETTINGS) {
    const { runs, sim, piece, F, e } = play(setting, 30 * 120, follower, 760, (c) => c.runs[0].s.phase === 'asleep');
    const one = runs[0], steps = F.steps, hp = sim.p.hp, lives = e.lives;
    // (back and forth and a jump, all short of its second stretch's start)
    for (let f = 0; f < 150; f++) sim.frame({ left: f < 60, right: f >= 90 && f < 130 && sim.p.x < REST.two.from - 40, jump: f === 70 });
    assert.equal(one.s.phase, 'asleep');
    assert.deepEqual([one.s.misses, one.s.stamps, piece.knocks.length, one.trod, F.steps, sim.p.hp, e.lives], [0, 0, 0, 0, steps, hp, lives], `${setting}: misses, stamps, knocks, feet on him, footfalls, hearts, lives`);
    assert.equal(runs[1].s.phase, 'wait');
    const L = gaitLook(one, sim.e.gameTime as number, sim.p.x);
    assert.equal(L.down, 1);
    assert.equal(lying(one.s), 1);
    assert.ok([0, 1, 2, 3].every((i) => Math.abs(L.feet[i] - (i % 2 ? L.hip : L.shoulder)) <= 0.21 * one.tall && L.lift[i] < 1e-6), 'its four paws tucked in by their joints, on the floor');
    assert.ok(Math.abs(L.breath) <= 1, 'it breathes');
    assert.ok(GAIT_REST.low < 0.7, 'lying, its back is well under two thirds of its height');
  }
});

test('a life lost on its second stretch before he has won a print there: he is back in the breather, it is asleep where it lay, its beat starts over, and its frogs sit behind it THERE, not back where their line began; he comes on and it gets up again', () => {
  const { runs, sim, e, F } = play('normal', 30 * 120, follower, 760, (c) => c.runs[1].s.phase === 'walk' && c.runs[1].s.feet >= 3);
  const [one, two] = runs;
  assert.ok(F.steps > 0);
  e.checkpoint = { x: REST.one.to + 20, y: TOY.floor };
  e.respawnAtCheckpoint('pit');
  assert.deepEqual([one.s.phase, two.s.phase, two.s.moved, two.s.foot], ['asleep', 'wait', 0, 2]);
  assert.equal(has(one) && !has(two), true, 'the body is the sleeper\'s again');
  assert.deepEqual(two.feet, one.feet, 'and its second stretch\'s feet are back on the prints it sleeps on');
  assert.deepEqual([F.steps, F.walking, F.next], [0, false, Infinity], 'the beat starts over with the stretch');
  const line = (e.pieces as Array<{ kind: string; runs?: Array<{ frogs: Array<{ i: number }> }> }>).find((q) => q.kind === 'frog-line')!.runs![0];
  for (let k = 0; k < 40; k++) sim.frame({});
  assert.deepEqual(line.frogs.map((f) => f.i), REST_FROG.slots.map((sl) => REST_FROG.wake - sl), 'the frogs sit 5 and 7 prints behind the print it sleeps on');
  assert.ok(REST_FROG.wake - REST_FROG.from === 11, 'eleven prints on from where their line began');
  // (and on he comes: it gets up, and walks)
  for (let f = 0; f < 30 * 12 && two.s.phase !== 'walk'; f++) sim.frame({ right: sim.p.x < REST.two.from + 10 });
  assert.equal(two.s.phase, 'walk');
  assert.equal(gaitX(two.def, two.s), REST_X2);
});

test('its frogs live in its prints through the sleep: they follow it to its bed, sit 5 and 7 prints behind the print it sleeps on, never hop while it sleeps, and go on with it when it gets up', () => {
  for (const setting of SETTINGS) {
    const { runs, sim, e } = play(setting, 30 * 120, follower, 760, (c) => c.runs[0].s.phase === 'asleep');
    const line = (e.pieces as Array<{ kind: string; runs?: Array<{ frogs: Array<{ i: number; phase: string }>; hops: number }> }>).find((q) => q.kind === 'frog-line')!.runs![0];
    // (he stands still: it sleeps on. The last hop settles, then nothing moves)
    for (let k = 0; k < 40; k++) sim.frame({});
    const sat = line.frogs.map((f) => f.i), hops = line.hops;
    assert.deepEqual(sat, REST_FROG.slots.map((sl) => REST_FROG.wake - sl), `${setting}: the frogs sit behind the print it sleeps on`);
    for (let k = 0; k < 90; k++) sim.frame({});
    assert.equal(runs[0].s.phase, 'asleep');
    assert.deepEqual([line.frogs.map((f) => f.i), line.frogs.every((f) => f.phase === 'sit'), line.hops], [sat, true, hops], `${setting}: three seconds asleep and no frog has moved`);
    // (he comes on: it gets up and walks; at its second new print the frogs have hopped on, a print each)
    for (let f = 0; f < 30 * 20 && runs[1].s.moved < 4 * TOY.stride; f++) sim.frame(follower({ f, runs, cur: runs.find((r) => has(r))!, F: footBeat(e.currentStage, TOY_BEAT), sim, piece: (e.pieces as GaitPiece[]).find((q) => q.kind === 'gait')! }));
    for (let k = 0; k < 20; k++) sim.frame({});
    assert.ok(line.frogs.every((f, k) => f.i > sat[k]), `${setting}: they go on with it (${sat.join(', ')} then ${line.frogs.map((f) => f.i).join(', ')})`);
  }
});
