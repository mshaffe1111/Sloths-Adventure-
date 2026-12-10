// npx tsx --test src/game/humReplay.test.ts
/**
 * The EXIT REPLAY and the PER-PHRASE TALLY (3-4, ENG-34D; humReplay.ts, pieces/threadPiece.ts, engine.ts, StageCleared.tsx, stageBest.ts)
 * on the HUM TOY (threadFixtureStage.ts humToyLayout), the real engine, both settings:
 *   - the record: his last take of every phrase note, in the order he played them; a respawn keeps what he played;
 *   - the replay: at the door, from the stage's next beat, in his order, evenly spaced with a rest between phrases, true notes gold and
 *     soft ones pale, a phrase thread never played dark; the clear card WAITS for it (the lead's ruling, 9:45 PM 12-08), at most
 *     REPLAY.most s from its first beat, and a tap ends it and brings the card at once; the stage's time and stars leave the wait out;
 *   - the tally: per phrase, the last takes TRUE of its notes, equal to the judged notes; a phrase all true is GOLD; the best per phrase is
 *     kept with the stage's other bests (stageBest.ts mergeBest) and an old save loads unchanged;
 *   - a stage that lays no hum thread: its exit and its card are the base's.
 * (in src/game so the CI's test list runs it: ciTests.test.ts)
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { onHum, type HumEvent, type HumNote } from './thread.ts';
import type { ThreadPiece } from './pieces/threadPiece.ts';
import { HUM_FIXTURE_ID, HUM_TOY, THREAD_FIXTURE_ID, humToyBeat, humToyLayout, threadFixtureLevel, threadToyLayout } from './threadFixtureStage.ts';
import { REPLAY, humTally, isGold, lastTakes, mergeHumBest, nextBeat, phraseOrder, phraseRuns, replayLength, replayPlan, replayStep } from './humReplay.ts';
import { mergeBest, readStageResult } from './stageBest.ts';
import type { StageStats } from './badges.ts';
import { CHEER_SECONDS } from './heroClips.ts';
import { firstTimer, FT_ADULT, FT_EXPERT, FT_KID, HUM_SKILL, type FirstTimer } from '../../tools/inspect/firsttimer.ts';

const DT = 1 / 30;
const SETTINGS: Setting[] = ['normal', 'easy'];

function withToy<T>(fn: () => T, id = HUM_FIXTURE_ID, lay: (s: Setting) => DirectLayout = humToyLayout): T {
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(id), fn);
  } finally {
    delete DIRECT_LEVELS[id];
    setDifficulty('normal');
  }
}

/** a note as the piece records it (`phrase` null: a lone thread's) */
const note = (thread: number, t: number, verdict: 'true' | 'soft', phrase: string | null = 'a', knot?: number): HumNote =>
  ({ kind: 'note', thread, ...(knot ? { knot } : {}), ...(phrase !== null ? { phrase } : {}), how: 'touch', t, due: t, off: 0, verdict });

// ───────────────────────────── the rules ─────────────────────────────

test('the record: the LAST take of every phrase note, in the order he played those; a lone thread is no part of the song', () => {
  const played = [note(1, 1, 'soft'), note(2, 2, 'true'), note(9, 2.5, 'true', null), note(1, 3, 'true'), note(3, 4, 'true', 'b'), note(3, 4.5, 'true', 'b', 1)];
  const takes = lastTakes(played);
  assert.deepEqual(takes.map((n) => `${n.thread}:${n.knot ?? 0}@${n.t}`), ['2:0@2', '1:0@3', '3:0@4', '3:1@4.5'], 'the last takes, in time order; the lone thread 9 is out');
  assert.deepEqual(phraseOrder(takes), ['a', 'b']);
  assert.equal(takes[1].verdict, 'true', "the retake's verdict, not the first take's");
});

test('the replay plan: from the first beat after the door, every note a space apart in his order, a rest between phrases; half a beat a note at most; never over REPLAY.most', () => {
  for (const B of [0.95, 1.1]) {
    const played = [note(1, 1, 'true'), note(2, 2, 'soft'), note(3, 3, 'true'), note(4, 4, 'true', 'b'), note(5, 5, 'true', 'b')];
    const plan = replayPlan(played, 10.1, B);
    const start = nextBeat(10.1, B);
    assert.equal(plan.start, start);
    assert.ok(start >= 10.1 && start - 10.1 < B + 1e-9 && Math.abs(start / B - Math.round(start / B)) < 1e-9, 'it starts on a beat of the stage');
    assert.deepEqual(plan.notes.map((r) => r.take.thread), [1, 2, 3, 4, 5], 'in the order he played them');
    assert.deepEqual(plan.notes.map((r) => r.take.verdict), ['true', 'soft', 'true', 'true', 'true'], 'with the same true/soft marks');
    // a short song: half a beat a note (the tune's own pace), a rest of one space between the phrases
    const d = B * REPLAY.pace;
    assert.equal(replayStep(5, 2, B), d);
    assert.deepEqual(plan.notes.map((r) => +(r.at - start).toFixed(6)), [0, d, 2 * d, 4 * d, 5 * d].map((x) => +x.toFixed(6)));
    assert.ok(Math.abs(plan.end - start - 6 * d) < 1e-9, 'it ends a space after the last note');
  }
  // a long song shares out REPLAY.most: 25 notes in 5 phrases, both settings' beats
  for (const B of [0.95, 1.1]) {
    assert.ok(Math.abs(replayLength(25, 5, B) - REPLAY.most) < 1e-9);
    assert.ok(Math.abs(replayStep(25, 5, B) - REPLAY.most / 29) < 1e-9);
  }
  assert.equal(replayLength(0, 0, 0.95), 0);
  assert.equal(phraseRuns([note(1, 1, 'true'), note(2, 2, 'true', 'b'), note(3, 3, 'true')]), 3, 'a phrase come back to is a new run');
  // the numbers the lead asked for (s a note): the toy's 10 notes in 2 phrases and a 5-phrase, 25-note stage, both settings
  const say = (n: number, r: number, B: number) => `${replayStep(n, r, B).toFixed(3)} s a note, ${replayLength(n, r, B).toFixed(2)} s`;
  console.log(`PACE: toy (10 notes, 2 phrases) Normal ${say(10, 2, 0.95)}, Easy ${say(10, 2, 1.1)}; 5 phrases 25 notes Normal ${say(25, 5, 0.95)}, Easy ${say(25, 5, 1.1)}`);
});

test("the tally: per phrase, the last takes TRUE of all its notes (one never played counts in the total); GOLD only when all are TRUE", () => {
  const played = [note(1, 1, 'soft'), note(2, 2, 'true'), note(1, 3, 'true'), note(4, 4, 'true', 'b'), note(5, 5, 'soft', 'b')];
  const tally = humTally(played, [{ phrase: 'a', total: 2 }, { phrase: 'b', total: 3 }, { phrase: 'c', total: 4 }]);
  assert.deepEqual(tally, [{ phrase: 'a', total: 2, true: 2 }, { phrase: 'b', total: 3, true: 1 }, { phrase: 'c', total: 4, true: 0 }]);
  assert.deepEqual(tally.map(isGold), [true, false, false]);
});

test('the save: the best per phrase is kept with the stage\'s other bests (its most TRUE); an OLD save loads unchanged; a damaged entry is none', () => {
  // an old record (no hum) and a run on a stage with no hum: the base's own result, byte for byte
  const old = { completed: true, stars: 2, highScore: 900, bestTime: 120, starsMode: 'normal' as const };
  const base = mergeBest(old, { stars: 1, score: 500, time: 130 }, 'normal');
  assert.deepEqual(JSON.parse(JSON.stringify(base)), { completed: true, stars: 2, highScore: 900, bestTime: 120, starsMode: 'normal' }, 'an old save merges as it did');
  assert.ok(!('hum' in base), 'no hum key on a stage with no hum');
  assert.deepEqual(readStageResult(JSON.stringify(old)), { completed: true, stars: 2, highScore: 900, bestTime: 120 });
  // a hum run: kept; a worse one later never lowers it; a better one raises it; the other bests are untouched by it
  const a = mergeBest(old, { stars: 1, score: 500, time: 130, hum: [{ phrase: 'creep', true: 4, total: 6 }, { phrase: 'climb', true: 4, total: 4 }] }, 'normal');
  assert.deepEqual(a.hum, { creep: [4, 6], climb: [4, 4] });
  assert.equal(a.highScore, 900);
  const b = mergeBest(JSON.parse(JSON.stringify(a)), { stars: 1, score: 500, time: 130, hum: [{ phrase: 'creep', true: 6, total: 6 }, { phrase: 'climb', true: 1, total: 4 }] }, 'easy');
  assert.deepEqual(b.hum, { creep: [6, 6], climb: [4, 4] });
  const c = mergeBest(JSON.parse(JSON.stringify(b)), { stars: 3, score: 9000, time: 60 }, 'normal');
  assert.deepEqual(c.hum, { creep: [6, 6], climb: [4, 4] }, 'a run with no tally keeps the saved bests');
  assert.deepEqual(mergeHumBest({ creep: [7, 6], climb: 'x', ok: [1, 2] }, undefined), { ok: [1, 2] }, 'a damaged entry is read as none');
  assert.equal(mergeHumBest(undefined, []), undefined);
});

// ───────────────────────────── on the engine ─────────────────────────────

/** a bot's run of the toy to its door, the sim kept, with everything its hum told and the stats the engine filed */
function toDoor(who: FirstTimer, setting: Setting, seed: number) {
  setDifficulty(setting);
  const heard: HumEvent[] = [];
  let sim: RealPlay | null = null;
  const stats: StageStats[] = [];
  const r = firstTimer(HUM_FIXTURE_ID, seed, { ...who, setting }, {
    cap: 120,
    onFrame: (s) => {
      if (sim) return;
      sim = s;
      onHum(s.stage, (e) => heard.push(e));
      (s.e.callbacks as { onStageStats?: (x: StageStats) => void }).onStageStats = (x) => stats.push(x);
    },
  });
  assert.equal(r.end, 'shrine', `${who.name} ${setting} ${seed}: ${r.end}`);
  const s = sim as unknown as RealPlay;
  const tp = (s.e.pieces as Array<{ kind: string }>).find((p) => p.kind === 'thread') as unknown as ThreadPiece;
  return { sim: s, tp, heard, stats, door: s.t };
}
const replayed = (heard: HumEvent[]) => heard.filter((e): e is HumNote => e.kind === 'note' && !!e.replay);
const played = (heard: HumEvent[]) => heard.filter((e): e is HumNote => e.kind === 'note' && !e.replay);

test('THE REPLAY at the door, both settings: his performance again, in his order, from the next beat, the same marks, gold; the card WAITS for it (no longer than REPLAY.most) and the stage\'s time leaves the wait out', () => {
  withToy(() => {
    for (const s of SETTINGS) for (const who of [FT_ADULT, FT_KID, FT_EXPERT]) {
      const { sim, tp, heard, stats, door } = toDoor(who, s, 1);
      const B = humToyBeat(s);
      const takes = lastTakes(played(heard));
      const plan = replayPlan(played(heard), door, B);
      assert.ok(tp.replaying, `${who.name} ${s}: the replay is running at the door`);
      // the card waits: no win is filed while the replay plays; it is filed within a step of its end, never past REPLAY.most
      let wonAt = NaN;
      for (let i = 0; i < Math.ceil((B + REPLAY.most + 1) / DT) && Number.isNaN(wonAt); i++) {
        sim.frame();
        if (stats.some((x) => x.win)) wonAt = sim.t;
        else assert.ok(sim.p.x === sim.p.x && Math.abs(sim.p.vx) < 1e-9, 'he stands at the door while it plays');
      }
      assert.ok(!tp.replaying, `${who.name} ${s}: the replay is over`);
      assert.ok(wonAt >= plan.end - 1e-9 && wonAt <= plan.end + 2 * DT + 1e-9, `${who.name} ${s}: the card came at ${(wonAt - door).toFixed(3)} s, the replay ends at ${(plan.end - door).toFixed(3)} s`);
      assert.ok(plan.end - plan.start <= REPLAY.most + 1e-9);
      const back = replayed(heard);
      assert.deepEqual(back.map((n) => `${n.thread}:${n.knot ?? 0}:${n.verdict}`), takes.map((n) => `${n.thread}:${n.knot ?? 0}:${n.verdict}`), 'his last takes, in his order, the same marks');
      assert.equal(back.length, HUM_TOY.notes + HUM_TOY.knots + 1, 'the creep and the climb, every note');
      // each played at its time, to the step: the first on the first beat after the door
      back.forEach((n, i) => assert.ok(Math.abs(n.t - plan.notes[i].at) <= DT + 1e-9, `note ${i} at ${n.t.toFixed(3)}, due ${plan.notes[i].at.toFixed(3)}`));
      assert.ok(Math.abs(back[0].t - nextBeat(door, B)) <= DT + 1e-9);
      // what the threads show: every played phrase thread gold (the bots play clean)
      for (const n of takes) assert.equal(tp.replayLook(n.thread), 'gold', `${who.name} ${s}: thread ${n.thread}`);
      // the tally on the card: the engine's stats, equal to the judged notes
      const won = stats.find((x) => x.win)!;
      assert.deepEqual(won.hum, humTally(played(heard), [{ phrase: 'creep', total: HUM_TOY.notes }, { phrase: 'climb', total: HUM_TOY.knots + 1 }]));
      assert.deepEqual(won.hum, [{ phrase: 'creep', true: HUM_TOY.notes, total: HUM_TOY.notes }, { phrase: 'climb', true: HUM_TOY.knots + 1, total: HUM_TOY.knots + 1 }]);
      // the stage's time leaves the wait out: what the base files (the door, plus the cheer where it plays)
      assert.ok(won.timeSec <= door + CHEER_SECONDS + DT + 1e-9, `${who.name} ${s}: time ${won.timeSec.toFixed(3)} filed, the door at ${door.toFixed(3)}`);
      console.log(`REPLAY ${who.name} ${s}: ${back.length}/${takes.length} notes in order, first ${((back[0].t - door) * 1000).toFixed(0)} ms after the door, last ${((back.at(-1)!.t - door) * 1000).toFixed(0)} ms, card at ${((wonAt - door) * 1000).toFixed(0)} ms; time filed ${won.timeSec.toFixed(2)} s (door ${door.toFixed(2)}); tally ${won.hum!.map((p) => `${p.phrase} ${p.true}/${p.total}`).join(', ')}`);
    }
  });
});

test('a TAP (a punch: a still tap on the glass) ends the replay and brings the card: one press at the door, no note replayed after it, the threads at their end at once, the win filed at once', () => {
  withToy(() => {
    for (const s of SETTINGS) {
      const { sim, tp, heard, stats, door } = toDoor(FT_ADULT, s, 2);
      assert.ok(tp.replaying);
      sim.frame({ punch: true });
      const n0 = replayed(heard).length;
      assert.ok(!tp.replaying, `${s}: a tap ended it`);
      let wonAt = NaN;
      for (let i = 0; i < 120; i++) {
        sim.frame();
        if (Number.isNaN(wonAt) && stats.some((x) => x.win)) wonAt = sim.t;
      }
      assert.equal(replayed(heard).length, n0, `${s}: no note after the tap`);
      assert.ok(wonAt <= door + Math.max(CHEER_SECONDS, 2 * DT) + 2 * DT + 1e-9, `${s}: the card came ${(wonAt - door).toFixed(3)} s after the door`);
      for (const n of lastTakes(played(heard))) assert.equal(tp.replayLook(n.thread), 'gold', `${s}: thread ${n.thread} at its end`);
    }
  });
});

test('a SOFT performance replays PALE and tallies short: rushed half a beat, the creep notes replay soft (pale), the creep tallies 0 and is not gold; each tally equals its judged notes', () => {
  withToy(() => {
    for (const s of SETTINGS) {
      HUM_SKILL.rush = humToyBeat(s) / 2;
      try {
        const { sim, tp, heard, stats } = toDoor(FT_ADULT, s, 1);
        for (let i = 0; i < 300 && !stats.some((x) => x.win); i++) sim.frame();
        const creep = replayed(heard).filter((n) => n.phrase === 'creep');
        assert.ok(creep.length === HUM_TOY.notes && creep.every((n) => n.verdict === 'soft'), `${s}: every creep note replays soft`);
        for (const n of creep) assert.equal(tp.replayLook(n.thread), 'pale');
        const won = stats.find((x) => x.win)!;
        const creepTally = won.hum!.find((p) => p.phrase === 'creep')!;
        assert.equal(creepTally.true, 0);
        assert.ok(!isGold(creepTally));
        assert.deepEqual(won.hum, humTally(played(heard), [{ phrase: 'creep', total: HUM_TOY.notes }, { phrase: 'climb', total: HUM_TOY.knots + 1 }]));
        console.log(`SOFT ${s}: ${creep.length} creep notes replayed soft (pale); tally ${won.hum!.map((p) => `${p.phrase} ${p.true}/${p.total}${isGold(p) ? ' gold' : ' pale'}`).join(', ')}`);
      } finally {
        HUM_SKILL.rush = 0;
      }
    }
  });
});

test('a RESPAWN keeps what he played: notes played before it are still in the record, and a phrase thread never played stays DARK in the replay', () => {
  withToy(() => {
    setDifficulty('normal');
    const sim = new RealPlay(HUM_FIXTURE_ID, 1);
    const tp = (sim.e.pieces as Array<{ kind: string }>).find((p) => p.kind === 'thread') as unknown as ThreadPiece;
    // touch the first creep thread by hand (walk him through it on the floor's height is too low: put a note in as the piece would)
    const th = sim.stage.threads!.find((t) => t.note?.phrase === 'creep')!;
    tp.played.push({ kind: 'note', thread: th.id, phrase: 'creep', beat: th.note!.beat, how: 'pass', t: sim.t, due: sim.t, off: 0, verdict: 'true' });
    (sim.e as { respawnPlayer?: () => void }).respawnPlayer?.();
    tp.respawn();
    assert.equal(tp.played.length, 1, 'the record survives the respawn');
    const host = (sim.e as { pieceHost: never }).pieceHost;
    tp.exit(host);
    for (let i = 0; i < 90; i++) sim.frame();
    assert.equal(tp.replayLook(th.id), 'gold');
    const never = sim.stage.threads!.filter((t) => t.note?.phrase && t.id !== th.id);
    assert.ok(never.length > 0);
    for (const t of never) assert.equal(tp.replayLook(t.id), 'dark', `thread ${t.id} was never played: dark`);
    const lone = sim.stage.threads!.filter((t) => t.note && !t.note.phrase);
    for (const t of lone) assert.equal(tp.replayLook(t.id), undefined, `lone thread ${t.id}: no part of the replay`);
  });
});

test('a stage with NO hum thread: its exit starts no replay and files no tally (the thread toy, the bots to its door)', () => {
  withToy(() => {
    setDifficulty('normal');
    let sim: RealPlay | null = null;
    const stats: StageStats[] = [];
    const r = firstTimer(THREAD_FIXTURE_ID, 1, { ...FT_ADULT, setting: 'normal' }, {
      cap: 120,
      onFrame: (s) => {
        if (sim) return;
        sim = s;
        (s.e.callbacks as { onStageStats?: (x: StageStats) => void }).onStageStats = (x) => stats.push(x);
      },
    });
    assert.equal(r.end, 'shrine');
    const s = sim as unknown as RealPlay;
    for (let i = 0; i < 90; i++) s.frame();
    const tp = (s.e.pieces as Array<{ kind: string; replaying?: boolean }>).find((p) => p.kind === 'thread');
    assert.ok(tp, 'the thread toy has a thread piece');
    assert.ok(!tp!.replaying, 'no replay');
    const won = stats.find((x) => x.win);
    assert.ok(won, 'won');
    assert.ok(!('hum' in won!), 'no tally key in its stats');
  }, THREAD_FIXTURE_ID, threadToyLayout);
});
