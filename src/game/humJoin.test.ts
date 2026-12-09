// npx tsx --test src/game/humJoin.test.ts
/**
 * THE JOIN of 3-4's note voices (ENG-34C, humMusic.ts) and its exit replay (ENG-34D, humReplay.ts, pieces/threadPiece.ts), made in the
 * merge (ENG-34Y, engine.ts startHum): the replay is HEARD, and only heard. Every note the replay tells on onHum (HumNote.replay) goes to
 * HumMusic.ring at its time, never to HumMusic.hear, so a replayed note never brings a band layer in or drops one, Easy's band never
 * answers it, and the tally (the piece's own record of judged notes) never counts it again. On the real engine, the hum toy, both settings:
 *   - the bots to the door, a clean and a soft performance: the replay's ring calls equal his judged notes (their last takes), in his
 *     order, with the same marks, at the replay's times; hear never gets one; the band's layers stand still through the replay;
 *   - a BAR-LATE set-off (34C's note: he catches the root a moment after a ONE and creeps at once, so the phrase's ONE is the next bar):
 *     the creep's notes are judged true, the replay rings them and the tally counts them, each once;
 *   - a stage with no hum thread (the bar toy: a tempo, no threads; the thread toy: threads, none with a note): no ring call, no replay.
 * (in src/game so the CI's test list runs it: ciTests.test.ts)
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { HANG_DROP, ropeYAt } from './rope.ts';
import { tempoBar } from './tempo.ts';
import { sound } from './audio.ts';
import { onHum, type HumEvent, type HumNote } from './thread.ts';
import type { ThreadPiece } from './pieces/threadPiece.ts';
import { HumMusic, type HumCue } from './humMusic.ts';
import { humTally, lastTakes, replayPlan } from './humReplay.ts';
import type { StageStats } from './badges.ts';
import { BAR_TOY, withBarToy } from './direct/barHarness.ts';
import { HUM_FIXTURE_ID, HUM_TEMPO, HUM_TOY, THREAD_FIXTURE_ID, humToyBeat, humToyLayout, threadFixtureLevel, threadToyLayout } from './threadFixtureStage.ts';
import { firstTimer, FT_ADULT, FT_KID, HUM_SKILL, type FirstTimer } from '../../tools/inspect/firsttimer.ts';

const DT = 1 / 30;
const SETTINGS: Setting[] = ['normal', 'easy'];
const PHRASES = [{ phrase: 'creep', total: HUM_TOY.notes }, { phrase: 'climb', total: HUM_TOY.knots + 1 }];

function withToy<T>(fn: () => T, id = HUM_FIXTURE_ID, lay: (s: Setting) => DirectLayout = humToyLayout): T {
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(id), fn);
  } finally {
    delete DIRECT_LEVELS[id];
    setDifficulty('normal');
  }
}

/** a note's place and mark: the thread, its knot (0: the thread itself), true or soft */
const key = (n: Pick<HumNote, 'thread' | 'knot' | 'verdict'>) => `${n.thread}:${n.knot ?? 0}:${n.verdict}`;

/** a ring call made from outside hear (hear rings his live notes itself): the note, the game time it rings at, and whether it was a replay's */
type Rung = { note: HumNote; g: number };
/** every HumMusic.ring call made from outside hear, every event hear was handed, and every cue the engine handed the sound */
interface Spy { rung: Rung[]; heard: HumEvent[]; cues: Array<HumCue & { now: number }> }
function spy<T>(fn: (s: Spy) => T): T {
  const P = HumMusic.prototype as unknown as { hear: (e: HumEvent, g: number) => void; ring: (n: HumNote, g: number) => void };
  const S = sound as unknown as Record<string, (...a: unknown[]) => unknown>;
  const was = { hear: P.hear, ring: P.ring, humTick: S.humTick };
  const s: Spy = { rung: [], heard: [], cues: [] };
  let inHear = 0;
  P.hear = function (this: HumMusic, e, g) {
    s.heard.push(e);
    inHear++;
    try {
      return was.hear.call(this, e, g);
    } finally {
      inHear--;
    }
  };
  P.ring = function (this: HumMusic, n, g) {
    if (!inHear) s.rung.push({ note: n, g });
    return was.ring.call(this, n, g);
  };
  S.humTick = (now: unknown, cues: unknown) => {
    for (const c of cues as HumCue[]) s.cues.push({ ...c, now: now as number });
  };
  try {
    return fn(s);
  } finally {
    P.hear = was.hear;
    P.ring = was.ring;
    S.humTick = was.humTick;
  }
}

/** the engine's hum music (null: a stage that does not hum), with what the band holds: layers now, the layers coming in and when */
/** what the test reads of the band (target and enterAt are HumMusic's own private fields) */
type BandView = { layers: number; target: number; enterAt: number };
const music = (sim: RealPlay) => (sim.e as unknown as { humMusic: BandView | null }).humMusic;
const band = (m: BandView) => `layers ${m.layers}, target ${m.target}, enterAt ${m.enterAt}`;
/** the band as it must stand at game time `t` if nothing but its own clock moves it from `door`: what it has earned (target) never
 *  changes; a layer it earned before the door and had not yet brought in lands on its ONE (enterAt), as it would with no replay */
const bandDue = (door: { layers: number; target: number; enterAt: number }, t: number) =>
  t >= door.enterAt - 1e-9 ? `layers ${door.target}, target ${door.target}, enterAt Infinity` : `layers ${door.layers}, target ${door.target}, enterAt ${door.enterAt}`;
const pieceOf = (sim: RealPlay) => (sim.e.pieces as Array<{ kind: string }>).find((p) => p.kind === 'thread') as unknown as ThreadPiece;
const judgedOf = (heard: HumEvent[]) => heard.filter((e): e is HumNote => e.kind === 'note' && !e.replay);
const replayedOf = (heard: HumEvent[]) => heard.filter((e): e is HumNote => e.kind === 'note' && !!e.replay);

/** from the door: frames until the win is filed (the replay over), the band read every frame; what the replay rang and handed the sound */
function throughReplay(s: Spy, sim: RealPlay, setting: Setting, told: HumEvent[], stats: StageStats[], door: number, label: string) {
  const m = music(sim)!;
  const tp = pieceOf(sim);
  const B = humToyBeat(setting);
  const judged = judgedOf(told);
  const plan = replayPlan(judged, door, B);
  const atDoor = band(m), door0 = { layers: m.layers, target: m.target, enterAt: m.enterAt };
  const playedAtDoor = tp.played.length, r0 = s.rung.length, c0 = s.cues.length;
  assert.ok(tp.replaying, `${label}: the replay runs at the door`);
  assert.equal(r0, 0, `${label}: a ring call from outside hear before the replay`);
  for (let i = 0; i < 400 && !stats.some((x) => x.win); i++) {
    sim.frame();
    assert.equal(band(m), bandDue(door0, sim.t), `${label}: the band moved during the replay at ${sim.t.toFixed(3)} (at the door: ${atDoor})`);
  }
  const won = stats.find((x) => x.win);
  assert.ok(won, `${label}: the card came`);
  assert.ok(!tp.replaying, `${label}: the replay is over`);
  const rung = s.rung.slice(r0);
  // every replayed note RUNG, never heard; nothing but the replay rung from outside hear
  assert.equal(s.heard.filter((e) => e.kind === 'note' && e.replay).length, 0, `${label}: hear was handed a replayed note`);
  assert.ok(rung.every((r) => r.note.replay), `${label}: a ring call from outside hear that is no replay's`);
  assert.equal(rung.length, replayedOf(told).length, `${label}: every replayed note told is rung once`);
  // equal to his judged notes (their last takes), in his order, the same marks, at the replay's times
  assert.deepEqual(rung.map((r) => key(r.note)), lastTakes(judged).map(key), `${label}: the ring calls are his judged notes, in order, same marks`);
  rung.forEach((r, i) => assert.ok(Math.abs(r.g - plan.notes[i].at) <= 1e-9, `${label}: ring ${i} at ${r.g.toFixed(4)}, its replay time ${plan.notes[i].at.toFixed(4)}`));
  // what reached the sound: his voice for each (true clear, soft pale) at its time, and nothing of Easy's band answering
  const after = s.cues.slice(c0).filter((c) => c.g >= plan.start - 1e-9);
  const voices = after.filter((c) => c.kind === 'true' || c.kind === 'soft').sort((a, b) => a.g - b.g);
  assert.deepEqual(voices.map((c) => `${c.kind}@${c.g.toFixed(4)}`), rung.map((r) => `${r.note.verdict}@${r.g.toFixed(4)}`), `${label}: the voices handed the sound`);
  assert.equal(after.filter((c) => c.kind === 'band').length, 0, `${label}: the band answered a replayed note`);
  // the band after: as at the door (a layer earned before it and pending then has landed on its ONE); the record and the tally count
  // each judged note once
  const pending = Number.isFinite(door0.enterAt);
  assert.equal(band(m), bandDue(door0, sim.t), `${label}: the band after the replay (at the door: ${atDoor})`);
  if (!pending) assert.equal(band(m), atDoor, `${label}: nothing pending at the door, the band's layer count the same before and after`);
  assert.equal(tp.played.length, playedAtDoor, `${label}: the replay added to the record`);
  assert.deepEqual(won!.hum, humTally(judged, PHRASES), `${label}: the tally is his judged notes'`);
  return { rung, won: won!, plan, atDoor, after: band(m), pending, voices };
}

/** a bot's run of the toy to its door, with everything its hum told and the stats the engine filed */
function toDoor(who: FirstTimer, setting: Setting, seed: number) {
  setDifficulty(setting);
  const told: HumEvent[] = [];
  const stats: StageStats[] = [];
  let sim: RealPlay | null = null;
  const r = firstTimer(HUM_FIXTURE_ID, seed, { ...who, setting }, {
    cap: 120,
    onFrame: (s) => {
      if (sim) return;
      sim = s;
      onHum(s.stage, (e) => told.push(e));
      (s.e.callbacks as { onStageStats?: (x: StageStats) => void }).onStageStats = (x) => stats.push(x);
    },
  });
  assert.equal(r.end, 'shrine', `${who.name} ${setting} ${seed}: ${r.end}`);
  return { sim: sim as unknown as RealPlay, told, stats, door: (sim as unknown as RealPlay).t };
}

test('THE JOIN, the toy played to the door by the bots, both settings, clean and soft: the replay\'s ring calls are his judged notes, in order, same marks, at the replay\'s times; hear never gets one; the band\'s layers stand still; the tally counts each note once', () => {
  withToy(() => {
    for (const setting of SETTINGS) {
      for (const [who, rush] of [[FT_ADULT, 0], [FT_KID, 0], [FT_ADULT, humToyBeat(setting) / 2]] as Array<[FirstTimer, number]>) {
        HUM_SKILL.rush = rush;
        try {
          spy((s) => {
            const label = `${who.name} ${setting}${rush ? ' rushed half a beat' : ''}`;
            const { sim, told, stats, door } = toDoor(who, setting, 1);
            const r = throughReplay(s, sim, setting, told, stats, door, label);
            assert.equal(r.rung.length, HUM_TOY.notes + HUM_TOY.knots + 1, `${label}: the creep and the climb, every note`);
            if (rush) assert.ok(r.rung.filter((x) => x.note.phrase === 'creep').every((x) => x.note.verdict === 'soft'), `${label}: the rushed creep rings soft`);
            else assert.ok(r.rung.every((x) => x.note.verdict === 'true'), `${label}: a clean run rings true`);
            const marks = r.rung.map((x) => (x.note.verdict === 'true' ? 'T' : 's')).join('');
            console.log(`JOIN ${label}: ${r.rung.length} ring calls = ${lastTakes(judgedOf(told)).length} judged notes' last takes, marks ${marks}, first at +${(r.rung[0].g - door).toFixed(3)} s, last +${(r.rung.at(-1)!.g - door).toFixed(3)} s after the door; hear handed 0 replayed; band at the door ${r.atDoor}, after ${r.after}; voices ${r.voices.length}, band answers 0; tally ${r.won.hum!.map((p) => `${p.phrase} ${p.true}/${p.total}`).join(', ')}`);
          });
        } finally {
          HUM_SKILL.rush = 0;
        }
      }
    }
  });
});

test('a BAR-LATE set-off (he catches the root a moment after a ONE and creeps at once: the phrase\'s ONE is the next bar): the creep is judged true, the replay rings its six notes and the tally counts them, each once; the climb never played counts in its total, never as true; to the door at once (the creep\'s layer may still be due) or after a bar', () => {
  withToy(() => {
    for (const setting of SETTINGS) for (const wait of [2, 2 + tempoBar(HUM_TEMPO, setting === 'easy')]) {
      spy((s) => {
        setDifficulty(setting);
        const sim = new RealPlay(HUM_FIXTURE_ID, 1);
        const told: HumEvent[] = [];
        const stats: StageStats[] = [];
        onHum(sim.stage, (e) => told.push(e));
        (sim.e.callbacks as { onStageStats?: (x: StageStats) => void }).onStageStats = (x) => stats.push(x);
        const bar = tempoBar(HUM_TEMPO, setting === 'easy');
        // on the listening ledge until a ONE; there he takes the root (taking hold steps him off the ledge: phrase.ts step) and creeps
        sim.stand(HUM_TOY.ledge[0] + 40, 770);
        sim.frame();
        let one = NaN;
        for (let i = 0; i < 400 && Number.isNaN(one); i++) {
          const o = Math.round(sim.t / bar) * bar;
          if (o > 0 && Math.abs(sim.t - o) <= DT / 2 + 1e-9) one = o;
          else sim.frame();
        }
        const root = sim.ropes[0];
        sim.hang(root, root.x0, ropeYAt(root, root.x0) + HANG_DROP);
        for (let i = 0; i < 900 && sim.p.x < HUM_TOY.root[1] - 30; i++) sim.frame({ right: true });
        const start = (sim.e as unknown as { bar: { phraseStart(id: string): number | null } }).bar.phraseStart('creep');
        assert.ok(start !== null && Math.abs(start - (one + bar)) < 1e-6, `${setting}: the case: set off on the ONE at ${one.toFixed(3)}, the phrase's ONE ${start?.toFixed(3)} (a bar late is ${(one + bar).toFixed(3)})`);
        const creep = judgedOf(told);
        assert.deepEqual(creep.map((n) => `${n.phrase}:${n.verdict}`), Array(HUM_TOY.notes).fill('creep:true'), `${setting}: the creep judged`);
        assert.ok(told.some((e) => e.kind === 'phrase' && e.phrase === 'creep' && e.clean), `${setting}: the creep told clean`);
        // the climb left unplayed on purpose; on to the door (its high floor) and through the replay
        for (let i = 0; i < Math.round(wait / DT); i++) sim.frame();
        sim.stand(HUM_TOY.exit - 120, 480);
        sim.frame();
        for (let i = 0; i < 200 && !pieceOf(sim).replaying; i++) sim.frame({ right: true });
        const r = throughReplay(s, sim, setting, told, stats, sim.t, `bar-late ${setting}, the door ${wait.toFixed(1)} s after the creep`);
        assert.deepEqual(r.rung.map((x) => key(x.note)), creep.map(key), `${setting}: the replay rings the creep's six, in order`);
        assert.deepEqual(r.won.hum, [{ phrase: 'creep', true: HUM_TOY.notes, total: HUM_TOY.notes }, { phrase: 'climb', true: 0, total: HUM_TOY.knots + 1 }], `${setting}: the tally`);
        console.log(`BAR-LATE ${setting}, the door ${wait.toFixed(1)} s after the creep: set off on the ONE at ${one.toFixed(3)} s, the phrase's ONE ${start!.toFixed(3)} s (a bar of ${bar.toFixed(3)} s late); creep judged ${creep.map((n) => (n.verdict === 'true' ? 'T' : 's')).join('')} off ${creep.map((n) => (n.off * 1000).toFixed(0)).join('/')} ms; replay rang ${r.rung.length} (${r.rung.map((x) => key(x.note)).join(' ')}); band at the door ${r.atDoor}, after ${r.after}${r.pending ? ' (the creep\'s layer, pending at the door, landed on its ONE)' : ''}; tally ${r.won.hum!.map((p) => `${p.phrase} ${p.true}/${p.total}`).join(', ')}`);
      });
    }
  });
});

test('a stage with NO hum thread: no hum music, no ring call, no replay, no tally (the bar toy: a tempo and no thread; the thread toy: threads, none with a note), the bots to the door', () => {
  const run = (id: string, setting: Setting) =>
    spy((s) => {
      setDifficulty(setting);
      const told: HumEvent[] = [];
      const stats: StageStats[] = [];
      let sim: RealPlay | null = null;
      const r = firstTimer(id, 1, { ...FT_ADULT, setting }, {
        cap: 180,
        onFrame: (x) => {
          if (sim) return;
          sim = x;
          onHum(x.stage, (e) => told.push(e));
          (x.e.callbacks as { onStageStats?: (y: StageStats) => void }).onStageStats = (y) => stats.push(y);
        },
      });
      assert.equal(r.end, 'shrine', `${id} ${setting}: ${r.end}`);
      const sm = sim as unknown as RealPlay;
      for (let i = 0; i < 120 && !stats.some((x) => x.win); i++) sm.frame();
      assert.equal(music(sm), null, `${id} ${setting}: hum music on a stage that does not hum`);
      assert.equal(s.rung.length + s.heard.length, 0, `${id} ${setting}: ring ${s.rung.length}, hear ${s.heard.length}`);
      assert.equal(replayedOf(told).length, 0, `${id} ${setting}: a replayed note`);
      const tp = (sm.e.pieces as Array<{ kind: string; replaying?: boolean }>).find((p) => p.kind === 'thread');
      assert.ok(!tp?.replaying, `${id} ${setting}: a replay`);
      const won = stats.find((x) => x.win);
      assert.ok(won && !('hum' in won), `${id} ${setting}: a tally`);
      console.log(`NO HUM ${id} ${setting}: threads ${sm.stage.threads?.length ?? 0} (with a note ${sm.stage.threads?.filter((t) => t.note).length ?? 0}), tempo ${!!sm.stage.tempo}; ring calls 0, hear 0, replayed 0, tally none`);
      return sm;
    });
  for (const setting of SETTINGS) {
    const bar = withBarToy(() => run(BAR_TOY, setting));
    assert.ok(bar.stage.tempo && !bar.stage.threads?.length, 'the bar toy: a tempo and no thread');
    const toy = withToy(() => run(THREAD_FIXTURE_ID, setting), THREAD_FIXTURE_ID, threadToyLayout);
    assert.ok(toy.stage.threads?.length && !toy.stage.threads.some((t) => t.note), 'the thread toy: threads, none with a note');
  }
});
