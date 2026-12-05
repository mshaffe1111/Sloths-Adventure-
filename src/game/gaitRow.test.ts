/**
 * The walking giant's TOY ROW in the REAL engine (direct/gaitHarness.ts; realPlay.ts runs engine.ts one 30 fps frame at a time, the
 * controls through the game's own InputEngine), on Normal and Easy: its walk, stop, tell and stamp counted on the engine's frames;
 * the footfall beat other pieces read (footBeat.ts, asked for by its name); the knock-back to the last firm print with no heart lost;
 * the spared first miss; a thumb held down gets nowhere; a firm print is a respawn point; and the closing, ending with the wall broken
 * and the way out open.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DT, RealPlay, type Pad } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { CLOSE, GAIT_LEVEL, GAIT_TOY, TOY, TOY_BEAT, WALK, gaitCfg } from './direct/gaitHarness.ts';
import { withGaitToy } from './direct/gaitPlayHarness.ts';
import { layDirect } from './direct/lay.ts';
import { checkGait, gaitX, printsOf, type GaitPhase } from './gait.ts';
import { GaitPiece, KNOCK_S, type GaitRun } from './pieces/gaitPiece.ts';
import { claimFootBeat, footBeat, type FootBeat } from './footBeat.ts';
import type { Platform } from './types.ts';

type Setting = 'normal' | 'easy';
const SETTINGS: Setting[] = ['normal', 'easy'];
const frames = (s: number) => Math.round(s * 30);

interface Frame { f: number; x: number; y: number; hp: number; lives: number; ph: GaitPhase; ph2: GaitPhase; count: number; walking: boolean; next: number; flashes: number; knocks: number; giant: number }
interface Ctx { f: number; walk: GaitRun; close: GaitRun; F: FootBeat; sim: RealPlay; piece: GaitPiece }

/** play the toy row for `n` frames with a thumb, every frame recorded; `from`: stand him here first (on the floor) */
function play(setting: Setting, n: number, thumb: (c: Ctx) => Pad, from?: number, until?: (c: Ctx) => boolean) {
  setDifficulty(setting);
  try {
    return withGaitToy(() => {
      const sim = new RealPlay(GAIT_TOY, 1, gaitCfg);
      sim.useRealInput();
      const e = sim.e;
      const piece = (e.pieces as GaitPiece[]).find((q) => q.kind === 'gait')!;
      const [walk, close] = piece.runs;
      // (the beat, asked for by its name as a thread or a frog asks: the same live object the giant writes)
      const F = footBeat(e.currentStage, TOY_BEAT);
      if (from !== undefined) sim.stand(from, TOY.floor);
      const log: Frame[] = [];
      const c: Ctx = { f: 0, walk, close, F, sim, piece };
      for (let f = 0; f < n; f++) {
        c.f = f;
        sim.frame(thumb(c));
        log.push({ f, x: sim.p.x, y: sim.p.y, hp: sim.p.hp, lives: e.lives, ph: walk.s.phase, ph2: close.s.phase, count: F.steps, walking: F.walking, next: F.next, flashes: F.flashes, knocks: piece.knocks.length, giant: gaitX(walk.def, walk.s) });
        if (until?.(c)) break;
      }
      return { log, sim, piece, walk, close, F, e };
    });
  } finally {
    setDifficulty('normal');
  }
}
/** the frames on which the count of footfalls rose */
const landings = (log: Frame[]) => log.filter((fr, i) => fr.count > (i ? log[i - 1].count : 0)).map((fr) => fr.f);
const first = (log: Frame[], ph: GaitPhase) => log.findIndex((fr) => fr.ph === ph);

test('the toy row lays two giants and the wall, and both pass checkGait', () => {
  for (const setting of SETTINGS) {
    const st = layDirect(gaitCfg, GAIT_LEVEL.layouts[0][setting]);
    assert.equal(st.gaits?.length, 2);
    for (const g of st.gaits!) assert.deepEqual(checkGait(g), []);
    const wall = st.platforms.find((q) => q.id === st.gaits![1].closing!.wall) as Platform;
    assert.deepEqual([wall.x, wall.y, wall.width, wall.y + wall.height], [CLOSE.wall.x0, CLOSE.wall.top, CLOSE.wall.x1 - CLOSE.wall.x0, TOY.floor], 'the wall stands on the floor where the row put it');
    assert.equal(st.gaits![1].closing!.steps * TOY.stride + CLOSE.x, CLOSE.wall.x0, 'its last footfall lands at the wall');
  }
});

test('the lay refuses what would break a beat, each planted once: two giants on one name whose stretches overlap; a giant and a script on one name; and the piece\'s claim throws on a beat another writer holds', () => {
  const L = GAIT_LEVEL.layouts[0].normal;
  const giants = L.beats.flatMap((b) => b.giants ?? []);
  // (the toy as written: the walker and the closing share the name, a stretch each, one after the other: laid)
  assert.equal(new Set(giants.map((g) => g.beat)).size, 1);
  assert.doesNotThrow(() => layDirect(gaitCfg, L));
  // PLANT 1: the closing's stretch pulled back over the walker's
  const overlap = { ...L, beats: L.beats.map((b) => ({ ...b, giants: b.giants?.map((g) => (g.closing ? { ...g, from: WALK.to - 400 } : g)) })) };
  assert.throws(() => layDirect(gaitCfg, overlap), /gaits 1 and 2 share the beat "giant" and their stretches overlap \(700\.\.3300 and 2900\.\.5000\)/);
  // (the same two stretches on two names are two creatures: laid)
  const apart = { ...overlap, beats: overlap.beats.map((b) => ({ ...b, giants: b.giants?.map((g) => (g.closing ? { ...g, beat: 'other' } : g)) })) };
  assert.doesNotThrow(() => layDirect(gaitCfg, apart));
  // PLANT 2: a script with no body writing the giant's own beat
  const script = { ...L, beats: L.beats.map((b, i) => (i ? b : { ...b, walkers: [{ beat: TOY_BEAT, prints: [100, 200, 300], every: 0.8, moves: [{ steps: 2 }] }] })) } as typeof L;
  assert.throws(() => layDirect(gaitCfg, script), /footfall beat "giant" has two writers: walker 1 and gait/);
  // PLANT 3: an unfair giant is refused before the stage is built (gait.ts checkGait)
  const unfair = { ...L, beats: L.beats.map((b) => ({ ...b, giants: b.giants?.map((g) => ({ ...g, normal: { ...g.normal, tell: 0.3 } })) })) };
  assert.throws(() => layDirect(gaitCfg, unfair), /the tell is 0\.3 s, under 0\.5/);
  // (and at the stage's start the piece claims the name as the one writer 'gait': a beat another writer holds throws)
  const stage = {};
  claimFootBeat(stage, 'giant', 'walker 1');
  const def = layDirect(gaitCfg, L).gaits![0];
  assert.throws(() => new GaitPiece([def], false, 48, stage), /footfall beat "giant" has two writers: walker 1 and gait/);
  assert.doesNotThrow(() => new GaitPiece(layDirect(gaitCfg, L).gaits!, false, 48, {}), 'two giants of one name are one writer');
});

test('the walk and the stop on the engine\'s frames, and the beat the other pieces read: Normal a footfall every 24 frames, Easy every 27', () => {
  for (const setting of SETTINGS) {
    // (he stands still on its stretch: it walks its script whatever he does)
    const { log, walk, F } = play(setting, 420, () => ({}), 800);
    const step = frames(walk.set.stepS), stop = frames(walk.set.beats[0].stop);
    const L = landings(log);
    assert.equal(log[0].ph, 'walk', 'it sets off the step he is on its stretch');
    assert.deepEqual(L.slice(0, 5), [step - 1, 2 * step - 1, 3 * step - 1, 4 * step - 1, 4 * step - 1 + stop + step], `${setting}: four footfalls, the stop, the next`);
    const s0 = 4 * step - 1;
    assert.equal(log.slice(s0, s0 + stop).every((fr) => fr.ph === 'stop' && !fr.walking && fr.next === Infinity), true, 'the beat says it is not walking for the whole stop');
    assert.equal(log.slice(0, s0).every((fr) => fr.walking), true);
    // (a reader hangs still on this: false on the very step its last foot lands, true again on the very step its first foot lifts)
    assert.deepEqual([log[s0 - 1].walking, log[s0].walking, log[s0 + stop - 1].walking, log[s0 + stop].walking], [true, false, false, true], 'walking turns on the stop\'s own step and on the lift\'s own step');
    assert.ok(Math.abs(log[0].next - (walk.set.stepS - DT)) < 1e-6 && log[step - 2].next < DT + 1e-6, 'and counts down to each landing');
    assert.equal(F.every, walk.set.stepS);
    assert.equal(log[s0].giant, WALK.x + 4 * TOY.stride);
    assert.equal(log.at(-1)!.knocks, 0);
    assert.equal(F.flashes, 0);
  }
});

test('a miss: the first of the stretch is spared (the beat flashes, nothing taken); the next turns its head 0.5 s (0.8 s Easy), then the stamp sets him back on the last firm print, no heart, no life', () => {
  for (const setting of SETTINGS) {
    // (he walks beside it, thumb down through its first stop, until the stamp; then he stands where it put him)
    const { log, piece, walk, e } = play(setting, 400, (c) => ({ right: !c.piece.knocks.length }), 1300, (c) => c.piece.knocks.length > 0 && c.sim.p.grounded && c.walk.s.phase === 'stop');
    const set = walk.set, s0 = first(log, 'stop');
    const flash = log.findIndex((fr) => fr.flashes > 0);
    assert.equal(flash - s0, frames(set.grace), `${setting}: the spared miss the frame the window opens`);
    assert.equal(log[flash].knocks, 0);
    const tell = first(log, 'tell'), stamp = first(log, 'stamp');
    assert.equal(tell - flash, frames(set.grace), 'the next miss a grace later');
    assert.equal(stamp - tell, frames(set.tell), `the tell is ${frames(set.tell)} frames`);
    assert.ok(stamp - tell >= 15);
    assert.equal(log.slice(tell, stamp + 1).every((fr) => !fr.walking), true, 'a stamp never lands while it walks');
    // (the stamp is seen to land before he is put back: KNOCK_S, 9 frames)
    assert.equal(log.findIndex((fr) => fr.knocks > 0) - stamp, frames(KNOCK_S), 'the put-back 0.3 s after the stamp lands');
    // (the firm prints: every sixth footfall's print on the toy; a stamp puts him on the last one he passed while it walked, though he
    //  ran past the next inside the stop)
    const prints = printsOf(walk.def);
    assert.deepEqual(prints.slice(0, 3).map((q) => q.x), [WALK.x, WALK.x + TOY.firmEvery * TOY.stride, WALK.x + 2 * TOY.firmEvery * TOY.stride]);
    const k = piece.knocks[0];
    assert.ok(k.from > k.to.x + 200, `knocked back ${Math.round(k.from - k.to.x)} px`);
    assert.ok(prints.some((q) => q.x === k.to.x && q.y === k.to.y), 'onto a firm print');
    assert.ok(log[stamp - 1].x > prints.find((q) => q.x > k.to.x)!.x, 'though he had run past the next print inside the stop');
    const end = log.at(-1)!;
    assert.ok(Math.abs(end.x - k.to.x) < 3 && Math.abs(end.y - TOY.floor) < 1, `standing on it: ${end.x.toFixed(1)}, ${end.y}`);
    assert.deepEqual([end.hp, end.lives, e.statHeartsLost], [log[0].hp, log[0].lives, 0], 'no heart and no life');
    assert.deepEqual([e.checkpoint.x, e.checkpoint.y], [k.to.x, k.to.y], 'and that print is his respawn point');
  }
});

test('a thumb held down gets nowhere: 60 s of it, and he is never past the print he held when the stop began by more than one stop\'s run', () => {
  for (const setting of SETTINGS) {
    const { log, piece, walk } = play(setting, 1800, () => ({ right: true }), 1300);
    const to = new Set(piece.knocks.map((k) => k.to.x));
    assert.ok(piece.knocks.length >= 15, `${piece.knocks.length} stamps`);
    assert.equal(to.size, 1, `every stamp puts him back on the same print: ${[...to]}`);
    assert.ok(Math.max(...log.map((fr) => fr.x)) < WALK.to, `never out of its stretch: his furthest ${Math.round(Math.max(...log.map((fr) => fr.x)))}, its end ${WALK.to}`);
    assert.equal(walk.s.phase !== 'rest', true);
    assert.equal(log.at(-1)!.hp, log[0].hp);
  }
});

test('an honest thumb (down while it walks, up when it stops) follows it to the end of its stretch with no miss; then the closing: he holds still, it sniffs, walks off, its last stamp breaks the wall, and he walks out', () => {
  for (const setting of SETTINGS) {
    let wallAt = -1, outAt = -1;
    const { log, walk, close } = play(setting, 30 * 240, (c) => {
      // (the closing: still while it stands; on once it has sniffed)
      if (c.walk.s.phase === 'rest') return { right: c.close.s.phase === 'wait' || c.close.s.phase === 'walk' || c.close.s.phase === 'sniff' || c.close.s.phase === 'off' || c.close.s.phase === 'gone' };
      return { right: c.F.walking };
    }, 800, (c) => {
      const wall = (c.sim.e.platforms as Platform[]).find((q) => q.id === c.close.def.closing!.wall)!;
      if (wall.broken && wallAt < 0) wallAt = c.f;
      if (c.sim.p.x > CLOSE.wall.x1 + 200 && outAt < 0) outAt = c.f;
      return outAt >= 0;
    });
    assert.deepEqual([walk.s.misses, walk.s.stamps, walk.s.sparedN], [0, 0, 0], `${setting}: no miss on the stretch`);
    assert.equal(walk.s.phase, 'rest');
    const rest = first(log, 'rest');
    assert.ok(log[rest].x > WALK.to, 'he reached its end');
    // (the closing: it stood; the wall held him; the hold; the sniff; the stamp)
    const stand = log.findIndex((fr) => fr.ph2 === 'stand'), sniff = log.findIndex((fr) => fr.ph2 === 'sniff'), off = log.findIndex((fr) => fr.ph2 === 'off');
    assert.ok(stand > rest && sniff > stand && off > sniff && wallAt > off);
    assert.ok(sniff - stand >= frames(close.set.hold!), `he held still ${((sniff - stand) / 30).toFixed(2)} s (the hold is ${close.set.hold} s)`);
    assert.equal(off - sniff, frames(close.def.closing!.sniff));
    assert.equal(wallAt - off, close.def.closing!.steps * frames(close.set.stepS), 'the wall breaks on its last footfall');
    assert.ok(log.slice(0, wallAt).every((fr) => fr.x < CLOSE.wall.x0), 'the wall stood until the stamp');
    assert.ok(outAt > wallAt, 'and he walked out through it');
    assert.equal(close.s.stamps + close.s.misses, 0);
    assert.equal(log.at(-1)!.hp, log[0].hp);
  }
});

test('the closing\'s last footfall is the beat\'s stamp (weight 2) at the wall; the two giants are one creature on ONE beat, its count running on', () => {
  const { F, close, walk } = play('normal', 30 * 60, () => ({}), CLOSE.from + 100, (c) => c.close.s.broke);
  assert.equal(walk.beat, close.beat, 'one live beat for the name both giants give');
  assert.equal(F.steps, walk.s.feet + close.s.feet, 'every footfall of either is on it');
  assert.equal(close.s.broke, true);
  assert.equal(F.weight, 2);
  assert.equal(gaitX(close.def, close.s), CLOSE.wall.x0);
});

test('a firm print is a respawn point: a life lost on its stretch puts him back on the last print he won, and it stands a moment before it listens again', () => {
  for (const setting of SETTINGS) {
    // (an honest thumb until he has won two prints; then he is hurt somewhere on the stretch)
    const { e, walk, sim, piece } = play(setting, 30 * 120, (c) => ({ right: c.F.walking }), 1300, (c) => c.walk.s.last >= 2 && c.walk.s.phase === 'walk');
    const print = printsOf(walk.def)[walk.s.last];
    assert.deepEqual([e.checkpoint.x, e.checkpoint.y], [print.x, print.y], `${setting}: his respawn point is the print`);
    e.respawnAtCheckpoint('pit');
    assert.equal(Math.round(sim.p.x), print.x);
    assert.equal(walk.s.phase, 'walk', 'it walks on (it was walking): nothing to hear');
    assert.equal(piece.knocks.length, 0);
    assert.equal(walk.s.misses, 0);
  }
});

test('a lost life puts him back before its stretch and it starts over, waiting; on its stretch nothing is heard before the grace', () => {
  const { e, walk, sim } = play('normal', 200, () => ({ right: true }), 1300, (c) => c.walk.s.phase === 'tell');
  assert.equal(walk.s.phase, 'tell');
  // (the flag is the spawn: he respawns before the stretch)
  e.checkpoint = { x: 300, y: TOY.floor };
  e.respawnAtCheckpoint('pit');
  assert.deepEqual([walk.s.phase, walk.s.feet, gaitX(walk.def, walk.s)], ['wait', 0, WALK.x]);
  assert.equal(Math.round(sim.p.x), 300);
  // (the writer's duty to its readers: the beat starts over on a respawn, footBeat.ts resetFootBeat)
  const F = footBeat(e.currentStage, TOY_BEAT);
  assert.deepEqual([F.steps, F.at, F.flashes, F.walking, F.next], [0, -Infinity, 0, false, Infinity]);
});
