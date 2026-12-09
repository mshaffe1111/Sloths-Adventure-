// npx tsx --test src/game/humReplay.test.ts
/**
 * The EXIT REPLAY and the PER-PHRASE TALLY (3-4, ENG-34D; humReplay.ts, pieces/threadPiece.ts, engine.ts, StageCleared.tsx, stageBest.ts)
 * on the HUM TOY (threadFixtureStage.ts humToyLayout), the real engine, both settings:
 *   - the record: his last take of every phrase note, in the order he played them; a respawn keeps what he played;
 *   - the replay: at the door, on the stage's beat, in his order, true notes gold and soft ones pale, a phrase thread never played dark;
 *     a bounded length (a beat a phrase, REPLAY.most at most) and a tap ends it; it never holds him or the clear card;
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
import { REPLAY, humTally, isGold, lastTakes, mergeHumBest, nextBeat, phraseOrder, replayLength, replayPlan, replaySlot } from './humReplay.ts';
import { mergeBest, readStageResult } from './stageBest.ts';
import type { StageStats } from './badges.ts';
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

test('the replay plan: from the first beat after the door, a phrase a beat, its notes evenly across it in his order; bounded by REPLAY.most', () => {
  const B = 0.95;
  const played = [note(1, 1, 'true'), note(2, 2, 'soft'), note(3, 3, 'true'), note(4, 4, 'true', 'b'), note(5, 5, 'true', 'b')];
  const plan = replayPlan(played, 10.1, B);
  const start = nextBeat(10.1, B);
  assert.ok(start >= 10.1 && start - 10.1 < B + 1e-9 && Math.abs(start / B - Math.round(start / B)) < 1e-9, 'it starts on a beat of the stage');
  assert.deepEqual(plan.map((r) => r.take.thread), [1, 2, 3, 4, 5], 'in the order he played them');
  assert.deepEqual(plan.map((r) => r.take.verdict), ['true', 'soft', 'true', 'true', 'true'], 'with the same true/soft marks');
  const at = plan.map((r) => +(r.at - start).toFixed(6));
  assert.deepEqual(at, [0, +(B / 3).toFixed(6), +((2 * B) / 3).toFixed(6), +B.toFixed(6), +(B * 1.5).toFixed(6)]);
  for (const r of plan.filter((q) => q.take.phrase === 'b')) assert.ok(r.at >= start + B - 1e-9, "phrase b is in its own beat, the second");
  // each phrase starts on a beat of the stage
  for (const r of [plan[0], plan[3]]) assert.ok(Math.abs(r.at / B - Math.round(r.at / B)) < 1e-6);
  // the length: a beat a phrase, never over REPLAY.most
  assert.equal(replayLength(2, B), 2 * B);
  assert.equal(replayLength(20, B), REPLAY.most, 'twenty phrases share out REPLAY.most');
  assert.ok(replaySlot(20, B) < B);
  assert.equal(replayLength(0, B), 0);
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

test('THE REPLAY at the door, both settings: his performance again, in his order, on the stage beat, true gold, the same marks; a beat a phrase; it never holds him or the card', () => {
  withToy(() => {
    for (const s of SETTINGS) for (const who of [FT_ADULT, FT_KID, FT_EXPERT]) {
      const { sim, tp, heard, stats, door } = toDoor(who, s, 1);
      const B = humToyBeat(s);
      const takes = lastTakes(played(heard));
      assert.ok(tp.replaying, `${who.name} ${s}: the replay is running at the door`);
      // the card is not held: the engine files the win as it did (the cheer's 1.9 s at most), whatever the replay
      for (let i = 0; i < Math.ceil(2.2 / DT) && !stats.some((x) => x.win); i++) sim.frame();
      assert.ok(stats.some((x) => x.win), `${who.name} ${s}: the stage was won within the cheer`);
      for (let i = 0; i < Math.ceil((replayLength(2, B) + B + 0.2) / DT); i++) sim.frame();
      assert.ok(!tp.replaying, `${who.name} ${s}: the replay is over by the next beat + a beat a phrase`);
      const back = replayed(heard);
      assert.deepEqual(back.map((n) => `${n.thread}:${n.knot ?? 0}:${n.verdict}`), takes.map((n) => `${n.thread}:${n.knot ?? 0}:${n.verdict}`), 'his last takes, in his order, the same marks');
      assert.equal(back.length, HUM_TOY.notes + HUM_TOY.knots + 1, 'the creep and the climb, every note');
      const start = nextBeat(door, B);
      // each played on its slot, to the step: a phrase a beat from the first beat after the door
      const plan = replayPlan(played(heard), door, B);
      back.forEach((n, i) => assert.ok(Math.abs(n.t - plan[i].at) <= DT + 1e-9, `note ${i} at ${n.t.toFixed(3)}, due ${plan[i].at.toFixed(3)}`));
      assert.ok(Math.abs(back[0].t - start) <= DT + 1e-9 && back.at(-1)!.t < start + replayLength(2, B));
      // what the threads show: every played phrase thread gold (the bots play clean), the lone threads as they were
      for (const n of takes) assert.equal(tp.replayLook(n.thread), 'gold', `${who.name} ${s}: thread ${n.thread}`);
      // the tally on the card: the engine's stats, equal to the judged notes
      const won = stats.find((x) => x.win)!;
      assert.deepEqual(won.hum, humTally(played(heard), [{ phrase: 'creep', total: HUM_TOY.notes }, { phrase: 'climb', total: HUM_TOY.knots + 1 }]));
      assert.deepEqual(won.hum, [{ phrase: 'creep', true: HUM_TOY.notes, total: HUM_TOY.notes }, { phrase: 'climb', true: HUM_TOY.knots + 1, total: HUM_TOY.knots + 1 }]);
      console.log(`REPLAY ${who.name} ${s}: ${back.length}/${takes.length} notes replayed in order, first ${((back[0].t - door) * 1000).toFixed(0)} ms after the door, last ${((back.at(-1)!.t - door) * 1000).toFixed(0)} ms; tally ${won.hum!.map((p) => `${p.phrase} ${p.true}/${p.total}`).join(', ')}`);
    }
  });
});

test('a TAP ends the replay: one press at the door and no note is replayed after it; the threads stand at their end at once', () => {
  withToy(() => {
    for (const s of SETTINGS) {
      const { sim, tp, heard } = toDoor(FT_ADULT, s, 2);
      assert.ok(tp.replaying);
      sim.frame({ press: true });
      const n0 = replayed(heard).length;
      assert.ok(!tp.replaying, `${s}: a tap ended it`);
      for (let i = 0; i < 120; i++) sim.frame();
      assert.equal(replayed(heard).length, n0, `${s}: no note after the tap`);
      for (const n of lastTakes(played(heard))) assert.equal(tp.replayLook(n.thread), 'gold', `${s}: thread ${n.thread} at its end`);
    }
  });
});

test('a SOFT performance replays PALE and tallies short: rushed half a beat, the creep notes replay soft, the creep is not gold, the climb is', () => {
  withToy(() => {
    for (const s of SETTINGS) {
      HUM_SKILL.rush = humToyBeat(s) / 2;
      try {
        const { sim, tp, heard, stats } = toDoor(FT_ADULT, s, 1);
        for (let i = 0; i < 150; i++) sim.frame();
        const creep = replayed(heard).filter((n) => n.phrase === 'creep');
        assert.ok(creep.length === HUM_TOY.notes && creep.every((n) => n.verdict === 'soft'), `${s}: every creep note replays soft`);
        for (const n of creep) assert.equal(tp.replayLook(n.thread), 'pale');
        const won = stats.find((x) => x.win)!;
        const creepTally = won.hum!.find((p) => p.phrase === 'creep')!;
        assert.equal(creepTally.true, 0);
        assert.ok(!isGold(creepTally));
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
