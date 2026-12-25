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
import { PHYS } from './physics.ts';
import { setDifficulty } from './difficulty.ts';
import { CLOSE, GAIT_LEVEL, GAIT_TOY, TOY, TOY_BEAT, UNDER, WALK, gaitCfg } from './direct/gaitHarness.ts';
import { withGaitToy } from './direct/gaitPlayHarness.ts';
import { layDirect } from './direct/lay.ts';
import { FOOT_HALF, checkGait, gaitX, printsOf, type GaitPhase } from './gait.ts';
import { frogAt, type Frog, type FrogLine } from './frogLine.ts';
import { seatFaults } from './gaitDraw.ts';
import { GaitPiece, HERO_CORE, KNOCK_S, rearmost, type GaitRun } from './pieces/gaitPiece.ts';
import { claimFootBeat, footBeat, type FootBeat } from './footBeat.ts';
import type { Platform } from './types.ts';

type Setting = 'normal' | 'easy';
const SETTINGS: Setting[] = ['normal', 'easy'];
const frames = (s: number) => Math.round(s * 30);

interface Frame { f: number; x: number; y: number; hp: number; lives: number; ph: GaitPhase; ph2: GaitPhase; count: number; walking: boolean; next: number; flashes: number; knocks: number; giant: number }
interface Ctx { f: number; walk: GaitRun; under: GaitRun; close: GaitRun; F: FootBeat; sim: RealPlay; piece: GaitPiece }

/** play the toy row for `n` frames with a thumb, every frame recorded; `from`: stand him here first (on the floor) */
function play(setting: Setting, n: number, thumb: (c: Ctx) => Pad, from?: number, until?: (c: Ctx) => boolean) {
  setDifficulty(setting);
  try {
    return withGaitToy(() => {
      const sim = new RealPlay(GAIT_TOY, 1, gaitCfg);
      sim.useRealInput();
      const e = sim.e;
      const piece = (e.pieces as GaitPiece[]).find((q) => q.kind === 'gait')!;
      const [walk, under, close] = piece.runs;
      // (the beat, asked for by its name as a thread or a frog asks: the same live object the giant writes)
      const F = footBeat(e.currentStage, TOY_BEAT);
      if (from !== undefined) sim.stand(from, TOY.floor);
      const log: Frame[] = [];
      const c: Ctx = { f: 0, walk, under, close, F, sim, piece };
      for (let f = 0; f < n; f++) {
        c.f = f;
        sim.frame(thumb(c));
        log.push({ f, x: sim.p.x, y: sim.p.y, hp: sim.p.hp, lives: e.lives, ph: walk.s.phase, ph2: close.s.phase, count: F.steps, walking: F.walking, next: F.next, flashes: F.flashes, knocks: piece.knocks.length, giant: gaitX(walk.def, walk.s) });
        if (until?.(c)) break;
      }
      return { log, sim, piece, walk, under, close, F, e };
    });
  } finally {
    setDifficulty('normal');
  }
}
/** he is behind its hindmost foot by a body's room: a follower's place, where no foot comes down */
const behind = (c: Ctx) => c.sim.p.x < Math.min(...c.walk.feet) - 60;
/** a FOLLOWER's honest thumb: down while it walks and he is behind it, up when it stops */
const follow = (c: Ctx): Pad => ({ right: c.F.walking && behind(c) });
/** the frames on which the count of footfalls rose */
const landings = (log: Frame[]) => log.filter((fr, i) => fr.count > (i ? log[i - 1].count : 0)).map((fr) => fr.f);
const first = (log: Frame[], ph: GaitPhase) => log.findIndex((fr) => fr.ph === ph);

test('the toy row lays two giants and the wall, and both pass checkGait', () => {
  for (const setting of SETTINGS) {
    const st = layDirect(gaitCfg, GAIT_LEVEL.layouts[0][setting]);
    assert.equal(st.gaits?.length, 3);
    for (const g of st.gaits!) assert.deepEqual(checkGait(g), []);
    const wall = st.platforms.find((q) => q.id === st.gaits![2].closing!.wall) as Platform;
    assert.deepEqual([wall.x, wall.y, wall.width, wall.y + wall.height], [CLOSE.wall.x0, CLOSE.wall.top, CLOSE.wall.x1 - CLOSE.wall.x0, TOY.floor], 'the wall stands on the floor where the row put it');
    assert.equal(st.gaits![2].closing!.steps * TOY.stride + CLOSE.x, CLOSE.wall.x0, 'its last footfall lands at the wall');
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
  assert.throws(() => layDirect(gaitCfg, overlap), /gaits 1 and 3 share the beat "giant" and their stretches overlap \(700\.\.3200 and 2800\.\.7000\)/);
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
  assert.throws(() => new GaitPiece([def], false, stage), /footfall beat "giant" has two writers: walker 1 and gait/);
  assert.doesNotThrow(() => new GaitPiece(layDirect(gaitCfg, L).gaits!, false, {}), 'two giants of one name are one writer');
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
    // (he follows behind it through its first walk, then keeps his thumb down through its stop, until the stamp; then he stands where
    //  it put him)
    const { log, piece, walk, e } = play(setting, 400, (c) => ({ right: !c.piece.knocks.length && (c.walk.s.phase === 'walk' ? behind(c) : true) }), 760, (c) => c.piece.knocks.length > 0 && c.sim.p.grounded && c.walk.s.phase === 'stop');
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
    // (the firm prints: every second of the prints its feet land on, the whole stretch through; a stamp puts him on the last one he
    //  passed while it walked. Since ENG-33V his thumb held down through the stop carries him no further than a pace behind its hind
    //  foot (gaitPiece.ts keepBehind): there he presses on into its leg, and is heard. A print passed inside a stop is not won:
    //  gait.test.ts, 'the stamp knocks him back to the last firm print he passed while it walked')
    const prints = printsOf(walk.def), p0 = WALK.x - 7 * TOY.stride;
    assert.deepEqual(prints.slice(0, 3).map((q) => q.x), [p0, p0 + 2 * TOY.firmEvery * TOY.stride, p0 + 4 * TOY.firmEvery * TOY.stride]);
    assert.equal(walk.trod, 0, 'no foot came down on him: he kept behind it');
    const k = piece.knocks[0];
    assert.ok(k.from > k.to.x + 200, `knocked back ${Math.round(k.from - k.to.x)} px`);
    assert.ok(prints.some((q) => q.x === k.to.x && q.y === k.to.y), 'onto a firm print');
    const held = rearmost(walk) - walk.def.dir * (FOOT_HALF * walk.tall + HERO_CORE + 2);
    assert.ok(log.slice(s0, stamp + 1).every((fr) => (fr.x - held) * walk.def.dir <= PHYS.maxRun / 30 + 1), 'his thumb down through the stop: held a pace behind its hind foot, never under it');
    assert.ok((held - log[stamp - 1].x) * walk.def.dir < 15, `and pressed on into it to the stamp (${Math.round(held - log[stamp - 1].x)} px short)`);
    const end = log.at(-1)!;
    assert.ok(Math.abs(end.x - k.to.x) < 3 && Math.abs(end.y - TOY.floor) < 1, `standing on it: ${end.x.toFixed(1)}, ${end.y}`);
    assert.deepEqual([end.hp, end.lives, e.statHeartsLost], [log[0].hp, log[0].lives, 0], 'no heart and no life');
    assert.deepEqual([e.checkpoint.x, e.checkpoint.y], [k.to.x, k.to.y], 'and that print is his respawn point');
  }
});

test('a thumb held down gets nowhere: 60 s of it, and he is never past the print he held when the stop began by more than one stop\'s run', () => {
  for (const setting of SETTINGS) {
    // (put back, the push he was caught with is an old one and does nothing (freshThumb.ts): this hand lifts for a frame and pushes again, every time)
    let seen = 0;
    const { log, piece, walk } = play(setting, 1800, (c) => { if (c.piece.knocks.length > seen) { seen = c.piece.knocks.length; return {}; } return { right: c.walk.s.phase === 'walk' ? behind(c) : true }; }, 760);
    const to = new Set(piece.knocks.map((k) => k.to.x));
    assert.ok(piece.knocks.length >= 15, `${piece.knocks.length} stamps`);
    assert.equal(to.size, 1, `every stamp puts him back on the same print: ${[...to]}`);
    assert.ok(Math.max(...log.map((fr) => fr.x)) < WALK.to, `never out of its stretch: his furthest ${Math.round(Math.max(...log.map((fr) => fr.x)))}, its end ${WALK.to}`);
    assert.equal(walk.s.phase !== 'rest', true);
    assert.equal(log.at(-1)!.hp, log[0].hp);
  }
});

test('THE HELD THUMB ITSELF, never lifted: stamped once, and then 60 s of it do nothing; no heart, no life; one new push and he goes', () => {
  for (const setting of SETTINGS) {
    let at = NaN;
    const { log, piece, sim, e } = play(setting, 400 + 1800, (c) => { if (c.piece.knocks.length && Number.isNaN(at)) at = c.f; return { right: true }; }, 760);
    assert.ok(at < 400, `${setting}: stamped at frame ${at}`);
    assert.equal(piece.knocks.length, 1);
    const k = piece.knocks[0], still = log.slice(at + 3);
    assert.ok(still.length >= 1790 && still.every((fr) => Math.abs(fr.x - k.to.x) < 3), 'he stands where it put him');
    assert.deepEqual([log.at(-1)!.hp, log.at(-1)!.lives, e.statHeartsLost], [log[0].hp, log[0].lives, 0]);
    sim.frame({});
    for (let i = 0; i < 6; i++) sim.frame({ right: true });
    assert.ok(sim.p.x > k.to.x + 8, `a new push: ${sim.p.x} from ${k.to.x}`);
  }
});

test('a follower\'s honest thumb (down while it walks and he is behind it, up when it stops) follows it to the end of its stretch: no miss, no foot on him, and every put-back print is one its hindmost foot has left', () => {
  for (const setting of SETTINGS) {
    let safeChecked = 0;
    const { log, walk, e } = play(setting, 30 * 240, follow, 760, (c) => {
      // (the lead's rule 4: his respawn point is always a print BEHIND its hindmost foot, never one a foot will reach)
      if (c.walk.safe >= 0) {
        safeChecked++;
        assert.ok(c.walk.prints[c.walk.safe].x < rearmost(c.walk) - FOOT_HALF * c.walk.tall, `frame ${c.f}: the safe print ${c.walk.prints[c.walk.safe].x} is behind its hindmost foot ${rearmost(c.walk)}`);
      }
      return c.walk.s.phase === 'rest';
    });
    assert.deepEqual([walk.s.misses, walk.s.stamps, walk.s.sparedN, walk.trod], [0, 0, 0, 0], `${setting}: no miss on the stretch, and no foot on him`);
    assert.equal(walk.s.phase, 'rest');
    assert.ok(log.at(-1)!.x > WALK.to, 'he reached its end');
    assert.ok(safeChecked > 600 && walk.safe >= 5, `${safeChecked} frames checked, ${walk.safe + 1} prints made his`);
    assert.deepEqual([e.checkpoint.x, e.checkpoint.y], [walk.prints[walk.safe].x, TOY.floor], 'his respawn point is the last of them');
  }
});

/** UNDER a giant that walks toward him: an honest thumb goes while it walks, and does not step onto a shadowed print he cannot be off before the foot is down */
const underThumb = (c: Ctx): Pad => {
  if (!c.F.walking) return {};
  const L = c.piece.landing(c.under), reach = FOOT_HALF * c.under.tall + HERO_CORE + 12, x = c.sim.p.x;
  if (!L || L.left > c.under.set.shadow) return { right: true };
  const toNear = L.x - reach - x, toFar = L.x + reach - x;
  // (ahead of him and no time to be through it: he stands short of it; on it: on through)
  return toNear > 0 && toNear < 40 && toFar / 285 + 0.12 > L.left ? {} : { right: true };
};

test('UNDER a giant that walks toward him, step for step: an honest thumb passes between its feet with no miss and no foot on him; a foot\'s shadow shows 0.6 s (0.9 s Easy) before it lands, on a print of its one line', () => {
  for (const setting of SETTINGS) {
    const shown = new Map<number, number>();
    let landings = 0;
    const { log, under } = play(setting, 30 * 240, underThumb, UNDER.from + 20, (c) => {
      const L = c.piece.landing(c.under);
      if (L && L.left <= c.under.set.shadow) {
        if (!shown.has(c.under.s.feet)) { shown.set(c.under.s.feet, L.left); landings++; assert.ok(c.under.used.includes(L.x), `the shadow at ${L.x} is on its line of prints`); }
      }
      return c.under.s.phase === 'rest';
    });
    assert.deepEqual([under.s.misses, under.s.stamps, under.trod], [0, 0, 0], `${setting}: no miss, no stamp, no foot on him`);
    assert.ok(log.at(-1)!.x > UNDER.to, 'he came out the far side of it');
    assert.ok(log.some((fr) => fr.x > Math.min(...under.feet) && fr.x < Math.max(...under.feet)), 'he was under it, between its feet');
    // (every landing's shadow first showed its whole `shadow` before the foot came down: 18 frames Normal, 27 Easy)
    assert.ok(landings >= 6, `${landings} landings`);
    for (const [n, left] of shown) assert.ok(left > under.set.shadow - 1 / 30 - 1e-9 && under.set.shadow >= 0.6, `footfall ${n}: its shadow showed ${left.toFixed(2)} s ahead`);
    assert.equal(log.at(-1)!.hp, log[0].hp);
  }
});

test('PLANTED: a thumb that ignores the shadow and walks into the next landing is put back by the foot, onto a print it has left or where he came in, no heart; and never onto a print a foot will reach', () => {
  for (const setting of SETTINGS) {
    // (he walks to the shadowed print and stands on it)
    const { log, under, piece, e } = play(setting, 30 * 40, (c) => {
      if (!c.F.walking) return {};
      const L = c.piece.landing(c.under);
      if (!L || L.left > c.under.set.shadow) return { right: true };
      const d = L.x - c.sim.p.x;
      return Math.abs(d) < 12 ? {} : d > 0 ? { right: true } : { left: true };
    }, UNDER.from + 20, (c) => c.under.s.phase === 'rest');
    assert.ok(under.trod >= 1, `${setting}: ${under.trod} feet came down on him`);
    assert.equal(piece.knocks.length, under.trod);
    for (const k of piece.knocks) {
      // (behind this giant is to the RIGHT of it: nothing he has passed qualifies, so he goes back to where he came in)
      assert.ok(k.to.x <= UNDER.from + 40 || k.to.x > Math.max(...under.feet), `put back at ${k.to.x}`);
      assert.ok(k.from > k.to.x);
    }
    assert.deepEqual([log.at(-1)!.hp, e.statHeartsLost], [log[0].hp, 0], 'never a heart');
  }
});

test('the closing: he walks up, it walks in and stands; he holds still, it sniffs, walks off, its last stamp breaks the wall, and he walks out; nothing is taken, and no foot knocks him in it', () => {
  for (const setting of SETTINGS) {
    let wallAt = -1, outAt = -1;
    const { log, close } = play(setting, 30 * 120, (c) => ({ right: c.close.s.phase !== 'stand' }), CLOSE.from + 60, (c) => {
      const wall = (c.sim.e.platforms as Platform[]).find((q) => q.id === c.close.def.closing!.wall)!;
      if (wall.broken && wallAt < 0) wallAt = c.f;
      if (c.sim.p.x > CLOSE.wall.x1 + 200 && outAt < 0) outAt = c.f;
      return outAt >= 0;
    });
    // (the closing: it stood; the wall held him; the hold; the sniff; the stamp)
    const stand = log.findIndex((fr) => fr.ph2 === 'stand'), sniff = log.findIndex((fr) => fr.ph2 === 'sniff'), off = log.findIndex((fr) => fr.ph2 === 'off');
    assert.ok(stand > 0 && sniff > stand && off > sniff && wallAt > off);
    assert.ok(sniff - stand >= frames(close.set.hold!), `${setting}: he held still ${((sniff - stand) / 30).toFixed(2)} s (the hold is ${close.set.hold} s)`);
    assert.equal(off - sniff, frames(close.def.closing!.sniff));
    assert.equal(wallAt - off, close.def.closing!.steps * frames(close.set.stepS), 'the wall breaks on its last footfall');
    assert.ok(log.slice(0, wallAt).every((fr) => fr.x < CLOSE.wall.x0), 'the wall stood until the stamp');
    assert.ok(outAt > wallAt, 'and he walked out through it');
    assert.deepEqual([close.s.stamps + close.s.misses, close.trod, log.at(-1)!.knocks], [0, 0, 0]);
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

test("THE FROGS LIVE IN ITS PRINTS, with the real giant: every frame a frog sits still it sits on a print its feet made; one hop a frog for each NEW print; a hind foot's landing and the half-step are no hop; a line seated between prints is refused", () => {
  interface FrogRun { line: FrogLine; frogs: Frog[]; footfalls: number; laid: number; hops: number; scattered: boolean }
  for (const setting of SETTINGS) {
    let run: FrogRun | undefined, sat = 0, on = 0, air = 0, halves = 0, hopsAtHalf = 0;
    const at = { x: 0, y: 0, lift: 0 };
    let was = 0, newest = -Infinity, laid = 0;
    const { walk, F } = play(setting, 30 * 90, (c) => {
      run ??= (c.sim.e.pieces as unknown as Array<{ kind: string; runs: FrogRun[] }>).find((q) => q.kind === 'frog-line')!.runs[0];
      if (!run.scattered) {
        // (the frame after each landing: was it on new ground? Counted here from the beat alone, as the frogs must)
        if (c.F.steps > was) {
          if (c.F.weight < 1.5 && c.F.x > newest) { newest = c.F.x; laid++; }
          if (c.F.weight === 0.5) { halves++; hopsAtHalf = run.hops; }
          else if (hopsAtHalf) { assert.equal(run.hops, hopsAtHalf, `${setting}: a frog hopped on the half-step`); hopsAtHalf = 0; }
          was = c.F.steps;
        }
        for (const f of run.frogs) {
          if (f.phase === 'air') { air++; continue; }
          sat++;
          frogAt(run.line, f, at);
          if (c.walk.used.includes(at.x) && at.y === TOY.floor) on++;
        }
        assert.equal(run.hops, run.laid * run.frogs.length, `${setting}: frame ${c.f}: ${run.hops} hops for ${run.laid} new prints`);
        assert.equal(run.laid, laid, `${setting}: frame ${c.f}: the line counted ${run.laid} new prints, the beat showed ${laid}`);
      }
      return follow(c);
    }, 760, () => !!run?.scattered);
    assert.ok(run!.scattered, `${setting}: it walked on to the line's mark and the frogs went to their pool`);
    console.log(`frogs in the giant's prints (${setting}): ${F.steps} landings, ${run!.laid} new prints, ${halves} half-steps, ${run!.hops} hops of ${run!.frogs.length} frogs before the last print set them off to their pool; frames a frog was on the ground ${sat}, on one of its prints ${on}; in the air ${air}`);
    assert.ok(sat > 600 && on === sat, `${setting}: ${sat - on} of ${sat} frames a frog sat off a print`);
    assert.ok(run!.laid >= 8 && F.steps >= 2 * run!.laid - 2, `${setting}: ${run!.laid} new prints in ${F.steps} landings`);
    if (setting === 'normal') assert.ok(halves >= 1, 'the half-step was in the run');
    assert.equal(walk.s.misses, 0);
  }
  // (the check, planted: the old row's seats, a place every stride, and a frog under its hind feet)
  const st = layDirect(gaitCfg, GAIT_LEVEL.layouts[0].normal);
  assert.deepEqual(seatFaults(st.gaits!, st.frogLines!), []);
  const line = st.frogLines![0], stride = st.gaits![0].stride;
  const between = seatFaults(st.gaits!, [{ ...line, prints: line.prints.map((q, i) => ({ x: line.prints[0].x + i * stride, y: q.y })) }]);
  assert.match(between.join(), /is not a print of a giant on its beat/);
  assert.match(seatFaults(st.gaits!, [{ ...line, prints: line.prints.filter((_, i) => i !== 3) }]).join(), /none skipped/);
  assert.match(seatFaults(st.gaits!, [{ ...line, slots: [4, 7] }]).join(), /sits under its hind feet/);
  assert.match(seatFaults([{ ...st.gaits![0], trail: 0 }, ...st.gaits!.slice(1)], [line]).join(), /is floor no foot of a giant on its beat .* has marked/);
  const bad = structuredClone(GAIT_LEVEL.layouts[0].normal);
  bad.beats[0].frogLines![0].prints = bad.beats[0].frogLines![0].prints.map((q, i, all) => ({ x: all[0].x + i * stride, y: q.y }));
  assert.throws(() => layDirect(gaitCfg, bad), /is not a print of a giant on its beat/);
});

test('a firm print is a respawn point: a life lost on its stretch puts him back on the last print he won, and it stands a moment before it listens again', () => {
  for (const setting of SETTINGS) {
    // (an honest thumb until he has won two prints; then he is hurt somewhere on the stretch)
    const { e, walk, sim, piece } = play(setting, 30 * 120, follow, 760, (c) => c.walk.s.last >= 2 && c.walk.s.phase === 'walk');
    const print = printsOf(walk.def)[walk.s.last];
    assert.deepEqual([e.checkpoint.x, e.checkpoint.y], [print.x, print.y], `${setting}: his respawn point is the print`);
    // (THE FROGS' SNAP, ENG-33A's open point, with the real giant: on a respawn that leaves the giant where it is, its beat keeps its
    //  count, so the frog line on it keeps its place: no frog moves)
    const F = footBeat(e.currentStage, TOY_BEAT), steps = F.steps;
    const frogs = () => ((e.pieces as Array<{ kind: string; runs?: Array<{ frogs: Array<{ i: number }> }> }>).find((q) => q.kind === 'frog-line')!.runs![0].frogs.map((f) => f.i));
    const sat = frogs();
    assert.ok(steps >= 8 && sat.every((i) => i > 0), `${steps} footfalls so far; the frogs sit on prints ${sat.join(', ')}`);
    e.respawnAtCheckpoint('pit');
    assert.equal(F.steps, steps, 'the beat kept its count');
    for (let k = 0; k < 20; k++) sim.frame();
    // (20 frames on: it may have laid one more print, so a frog is where it sat or one print on, never back)
    const now = frogs();
    assert.ok(now.every((i, k) => i === sat[k] || i === sat[k] + 1), `${setting}: a respawn that left the giant where it was moved the frogs from prints ${sat.join(', ')} to ${now.join(', ')}`);
    assert.equal(Math.round(sim.p.x), print.x);
    assert.ok(walk.s.phase === 'walk' || walk.s.phase === 'stop', 'it keeps its place and its script');
    assert.equal(piece.knocks.length, 0);
    assert.equal(walk.s.misses, 0);
  }
});

test('a lost life puts him back before its stretch and it starts over, waiting; on its stretch nothing is heard before the grace', () => {
  const { e, walk, sim } = play('normal', 400, (c) => ({ right: c.walk.s.phase === 'walk' ? behind(c) : true }), 760, (c) => c.walk.s.phase === 'tell');
  assert.equal(walk.s.phase, 'tell');
  // (the flag is the spawn: he respawns before the stretch)
  e.checkpoint = { x: 300, y: TOY.floor };
  e.respawnAtCheckpoint('pit');
  assert.deepEqual([walk.s.phase, walk.s.feet, gaitX(walk.def, walk.s)], ['wait', 0, WALK.x]);
  assert.equal(Math.round(sim.p.x), 300);
  // (the writer's duty to its readers: the beat starts over on a respawn, footBeat.ts resetFootBeat)
  const F = footBeat(e.currentStage, TOY_BEAT);
  assert.deepEqual([F.steps, F.at, F.flashes, F.walking, F.next], [0, -Infinity, 0, false, Infinity]);
  // (and the frog line on it re-forms behind it at the start, with it: under the respawn's shut iris)
  const line = (e.pieces as Array<{ kind: string; runs?: Array<{ line: { from?: number; slots: readonly number[] }; frogs: Array<{ i: number }> }> }>).find((q) => q.kind === 'frog-line')!.runs![0];
  for (let k = 0; k < 40; k++) sim.frame();
  assert.deepEqual(line.frogs.map((f) => f.i), line.line.slots.map((sl) => line.line.from! - sl), 'the frogs are back on their first prints');
});
