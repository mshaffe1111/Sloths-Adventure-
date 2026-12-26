// npx tsx --test src/game/dotLight.test.ts
/**
 * DOT IN THE LIGHT (3-4's piece F, ENG-34L; dotLight.ts): on the real engine, the hum toy (threadFixtureStage.ts humToyLayout), both
 * settings, through what Dot's guide reads each frame (engine.ts guideView, GuideView.light):
 *   1 her place stays on LIT things at or behind him: the creep's ledge ring while he listens, each thread as he plays it through a whole
 *     phrase, the ring again after a put-back, and the finished phrase's gold road as he walks on;
 *   2 the count-in: her wings' flash times are the stage's beats BY INDEX (k x B, tempoBeat) for 16 bars, bigger on ONE, on Normal and on
 *     Easy's stretch; on while he listens after the score and while the phrase counts in; off once it plays;
 *   3 the exit flight starts with the replay and ends at his shoulder before the card; with no thread played, no flight;
 *   4 the open door's "Touch the door!" goes when he touches the door, on every stage (the hum toy and a stage with no hum).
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
import { tempoBar, tempoBeat } from './tempo.ts';
import type { ThreadPiece } from './pieces/threadPiece.ts';
import { emptyGuideView, type GuideView } from './dotGuideView.ts';
import { HUM_FIXTURE_ID, HUM_TEMPO, HUM_TOY, humToyLayout, threadFixtureLevel } from './threadFixtureStage.ts';
import { BAR_TOY, withBarToy } from './direct/barHarness.ts';
import * as door from './sanctuaryDoor.ts';
import { DOT_LIGHT, type DotLight } from './dotLight.ts';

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

const pieceOf = (sim: RealPlay) => (sim.e.pieces as Array<{ kind: string }>).find((p) => p.kind === 'thread') as unknown as ThreadPiece;
const view: GuideView = emptyGuideView();
/** what Dot reads of the light now (the engine's own guideView) */
function light(sim: RealPlay): DotLight {
  sim.e.guideView(view);
  const l = (view as GuideView & { light?: DotLight }).light;
  assert.ok(l, 'GuideView.light: the engine gives Dot no read of the light');
  return l;
}
const mid = (sim: RealPlay) => sim.p.x + sim.p.width / 2;
const creepRuns = (sim: RealPlay) => pieceOf(sim).runs.filter((r) => r.hum && r.th.note?.phrase === 'creep');
const onOne = (sim: RealPlay, bar: number, shift = 0) => {
  for (let i = 0; i < 400; i++) {
    const k = Math.round((sim.t - shift) / bar);
    if (k > 0 && Math.abs(sim.t - shift - k * bar) <= DT / 2 + 1e-9) return;
    sim.frame();
  }
  throw new Error('no ONE in 400 frames');
};

/** her place now is a lit thing at or behind him: the ring of a ledge he has stood on (over it), or a hum thread drawn lit */
function placeIsLit(sim: RealPlay, l: DotLight, stood: Set<string>, why: string): string {
  if (Number.isNaN(l.x)) return 'shoulder';
  assert.ok(l.x <= mid(sim) + DOT_LIGHT.at, `${why}: her place x ${l.x.toFixed(0)} is AHEAD of him (his middle ${mid(sim).toFixed(0)})`);
  const ledge = sim.stage.ledges?.find((q) => l.x >= q.x0 - 0.5 && l.x <= q.x1 + 0.5 && [DOT_LIGHT.ringUp, DOT_LIGHT.ringOver].some((up) => Math.abs(l.y - (q.floor - up)) < 1));
  if (ledge) {
    assert.ok(stood.has(ledge.id), `${why}: the ring of '${ledge.id}', a ledge he has not stood on`);
    return `ring:${ledge.id}`;
  }
  const run = pieceOf(sim).runs.find((r) => r.hum && Math.abs(r.th.x - l.x) < 0.5);
  assert.ok(run, `${why}: her place (${l.x.toFixed(0)}, ${l.y.toFixed(0)}) is neither a stood ledge's ring nor a hum thread`);
  assert.ok(run.hum!.woke || run.hum!.gold, `${why}: her place is thread ${run.th.id} at x ${run.th.x.toFixed(0)}, drawn DARK`);
  // (never on him: a thread is her place once it is clear behind him)
  assert.ok(mid(sim) - l.x >= DOT_LIGHT.clear - 1e-6, `${why}: at thread ${run.th.id} she is ${(mid(sim) - l.x).toFixed(0)} px from his middle, on him`);
  return `thread:${run.th.id}`;
}

test('1 her place stays on LIT things at or behind him: the ledge ring, each thread as he plays it, the ring after a put-back, the finished phrase\'s road (both settings)', () => {
  withToy(() => {
    for (const setting of SETTINGS) {
      setDifficulty(setting);
      const sim = new RealPlay(HUM_FIXTURE_ID, 1);
      const bar = tempoBar(HUM_TEMPO, setting === 'easy');
      const stood = new Set<string>();
      const watch = (why: string) => {
        for (const q of sim.stage.ledges ?? []) if ((sim.e as unknown as { bar: { phrase(id: string): { listening: boolean } } }).bar.phrase(q.id).listening) stood.add(q.id);
        return placeIsLit(sim, light(sim), stood, why);
      };
      // listening on the creep's ledge: the ring
      sim.stand(HUM_TOY.ledge[0] + 120, 770);
      for (let i = 0; i < 150; i++) {
        sim.frame();
        watch(`${setting} listening`);
      }
      assert.equal(watch(`${setting} listening`), 'ring:creep', `${setting}: listening on the ledge, she is in its ring`);
      // a whole played phrase, set off on ONE: she moves up to each thread as he plays it, never ahead
      onOne(sim, bar);
      const root = sim.ropes[0];
      sim.hang(root, root.x0, ropeYAt(root, root.x0) + HANG_DROP);
      const seen: string[] = [];
      const runs = creepRuns(sim);
      for (let i = 0; i < 900 && sim.p.x < HUM_TOY.root[1] - 30; i++) {
        sim.frame({ right: true });
        const w = watch(`${setting} creeping at x ${sim.p.x.toFixed(0)}`);
        if (seen[seen.length - 1] !== w) seen.push(w);
      }
      const order = ['ring:creep', ...runs.map((r) => `thread:${r.th.id}`)];
      // (the creep ends at the root's far end: the last thread may still be within DOT_LIGHT.clear of him there; walking on, it is hers)
      assert.ok(seen.length >= order.length - 1, `${setting}: her places through the phrase: ${seen.join(' > ')}`);
      assert.deepEqual(seen, order.slice(0, seen.length), `${setting}: her places through the phrase (the ring, then each thread as he plays it)`);
      assert.ok(runs.every((r) => r.hum!.gold), `${setting}: the creep played clean (gold)`);
      // the road: walking on in the dark to the climb's ledge she waits at the last gold thread, then the climb's ring
      sim.stand(HUM_TOY.water[1] + 120, 770);
      let far = 0;
      for (let i = 0; i < 400 && !stood.has('climb'); i++) {
        sim.frame({ right: true });
        const w = watch(`${setting} walking on`);
        if (!stood.has('climb')) {
          assert.equal(w, `thread:${runs[runs.length - 1].th.id}`, `${setting}: on the road she waits at the last gold thread`);
          far = Math.max(far, mid(sim) - light(sim).x);
        }
      }
      assert.equal(watch(`${setting} at the climb`), 'ring:climb', `${setting}: on the climb's ledge, its ring`);
      // a put-back: back at the creep's ledge (a soft fall puts him there) she is in its ring with him, the gold threads ahead of him
      sim.stand(HUM_TOY.ledge[0] + 40, 770);
      for (let i = 0; i < 30; i++) {
        sim.frame();
        watch(`${setting} put back`);
      }
      assert.equal(watch(`${setting} put back`), 'ring:creep', `${setting}: put back at the creep's ledge, its ring`);
      console.log(`PLACE ${setting}: ${seen.join(' > ')}; on the road to the climb she waited up to ${far.toFixed(0)} px behind his middle`);
    }
  });
});

test('1b a put-back mid-phrase (a soft fall into the creep\'s water): she goes back to the ledge\'s ring with him (both settings)', () => {
  withToy(() => {
    for (const setting of SETTINGS) {
      setDifficulty(setting);
      const sim = new RealPlay(HUM_FIXTURE_ID, 1);
      const bar = tempoBar(HUM_TEMPO, setting === 'easy');
      sim.stand(HUM_TOY.ledge[0] + 120, 770);
      for (let i = 0; i < 150; i++) sim.frame();
      onOne(sim, bar);
      const root = sim.ropes[0];
      sim.hang(root, root.x0, ropeYAt(root, root.x0) + HANG_DROP);
      const runs = creepRuns(sim);
      for (let i = 0; i < 900 && mid(sim) < runs[2].th.x + DOT_LIGHT.clear + 4; i++) sim.frame({ right: true });
      const before = { ...light(sim) };
      assert.ok(Math.abs(before.x - runs[2].th.x) < 0.5, `${setting}: after his third note she is at the third thread (x ${before.x.toFixed(0)})`);
      // he lets go over the water: a soft fall during the phrase puts him back on its ledge
      for (let i = 0; i < 200 && !(sim.p.grounded && sim.p.x < HUM_TOY.ledge[1]); i++) sim.frame({ down: true });
      assert.ok(sim.p.x < HUM_TOY.ledge[1] && sim.p.x > HUM_TOY.ledge[0] - 60, `${setting}: put back at the ledge (x ${sim.p.x.toFixed(0)})`);
      for (let i = 0; i < 10; i++) sim.frame();
      const l = light(sim);
      assert.ok(l.x >= HUM_TOY.ledge[0] && l.x <= HUM_TOY.ledge[1] && l.x <= mid(sim) + DOT_LIGHT.at, `${setting}: after the put-back she is in the ledge's ring (x ${l.x.toFixed(0)})`);
      console.log(`PUT-BACK ${setting}: at the third thread x ${before.x.toFixed(0)}, put back to x ${sim.p.x.toFixed(0)}: her place x ${l.x.toFixed(0)} (the ring)`);
    }
  });
});

test('2 the count-in: her wings flash on the stage\'s beats BY INDEX for 16 bars, bigger on ONE (Normal and Easy\'s stretch); on while he listens after the score and while the phrase counts in, off once it plays', () => {
  withToy(() => {
    for (const setting of SETTINGS) {
      setDifficulty(setting);
      const sim = new RealPlay(HUM_FIXTURE_ID, 1);
      const B = tempoBeat(HUM_TEMPO, setting === 'easy');
      const beats = HUM_TEMPO.beats;
      sim.stand(HUM_TOY.ledge[0] + 120, 770);
      // the score shows (a still sloth, then its threads wake a beat apart): then the count-in is on
      let on = -1;
      for (let i = 0; i < 400 && on < 0; i++) {
        sim.frame();
        if (light(sim).flash > 0) on = sim.t;
      }
      assert.ok(on > 0, `${setting}: no flash while he listens`);
      const ks: number[] = [];
      let lastK = -1;
      const kEnd = Math.floor(on / B) + 16 * beats;
      for (let i = 0; i < 2000 && lastK < kEnd; i++) {
        const l = light(sim);
        assert.ok(l.beatK >= 0, `${setting}: the count-in went off while he stood still listening (t ${sim.t.toFixed(3)})`);
        assert.equal(l.beatAt, l.beatK * B, `${setting}: the flash's beat time is k x B by index (k ${l.beatK})`);
        assert.ok(sim.t >= l.beatAt - 1e-9 && sim.t < l.beatAt + B, `${setting}: t ${sim.t.toFixed(4)} is in beat ${l.beatK}`);
        assert.equal(l.one, l.beatK % beats === 0, `${setting}: ONE is k a whole bar (k ${l.beatK})`);
        if (l.beatK !== lastK) {
          // the first frame of a beat: its flash is up, bigger on ONE
          assert.ok(l.flash > 0, `${setting}: beat ${l.beatK} has no flash on its first frame`);
          if (l.one) assert.ok(l.flash > 0.85, `${setting}: ONE's flash ${l.flash.toFixed(2)}`);
          else assert.ok(l.flash <= 0.56 && l.flash > 0.3, `${setting}: an off-beat's flash ${l.flash.toFixed(2)}`);
          if (lastK >= 0) assert.equal(l.beatK, lastK + 1, `${setting}: beat ${lastK} then ${l.beatK}`);
          ks.push(l.beatK);
          lastK = l.beatK;
        }
        sim.frame();
      }
      assert.ok(ks.length >= 16 * beats, `${setting}: ${ks.length} beats flashed`);
      // he steps off (takes the root a moment after a ONE): the phrase counts in to the next ONE, and the flash goes on; then it plays: off
      onOne(sim, tempoBar(HUM_TEMPO, setting === 'easy'), 0.1);
      const root = sim.ropes[0];
      sim.hang(root, root.x0, ropeYAt(root, root.x0) + HANG_DROP);
      sim.frame();
      const start = (sim.e as unknown as { bar: { phraseStart(id: string): number | null } }).bar.phraseStart('creep');
      assert.ok(start !== null && start > sim.t, `${setting}: the phrase counts in (its ONE ${start} after t ${sim.t.toFixed(3)})`);
      let flashes = 0;
      while (sim.t < start! - 1e-9) {
        const l = light(sim);
        assert.ok(l.beatK >= 0, `${setting}: no count-in read while the phrase counts in (t ${sim.t.toFixed(3)})`);
        assert.equal(l.beatAt, l.beatK * B);
        if (l.flash > 0) flashes++;
        sim.frame();
      }
      assert.ok(flashes > 0, `${setting}: no flash while the phrase counted in`);
      for (let i = 0; i < 6; i++) sim.frame();
      assert.equal(light(sim).flash, 0, `${setting}: the phrase plays: no count-in`);
      console.log(`COUNT-IN ${setting}: B ${B.toFixed(4)} s; ${ks.length} beats k ${ks[0]}..${ks[ks.length - 1]} each flashed on its k x B, ${ks.filter((k) => k % beats === 0).length} ONEs bigger; the phrase's count-in flashed ${flashes} frames, off once it played`);
    }
  });
});

/** the creep played on ONE (clean), then to the door; or (`play` false) straight to the door with nothing played */
function toDoor(sim: RealPlay, setting: Setting, play: boolean) {
  const bar = tempoBar(HUM_TEMPO, setting === 'easy');
  if (play) {
    sim.stand(HUM_TOY.ledge[0] + 120, 770);
    for (let i = 0; i < 60; i++) sim.frame();
    onOne(sim, bar);
    const root = sim.ropes[0];
    sim.hang(root, root.x0, ropeYAt(root, root.x0) + HANG_DROP);
    for (let i = 0; i < 900 && sim.p.x < HUM_TOY.root[1] - 30; i++) sim.frame({ right: true });
  }
  sim.stand(HUM_TOY.exit - 120, 480);
  sim.frame();
  for (let i = 0; i < 200 && !(sim.e as unknown as { exitTotemReached: boolean }).exitTotemReached; i++) sim.frame({ right: true });
  assert.ok((sim.e as unknown as { exitTotemReached: boolean }).exitTotemReached, `${setting}: he reached the door`);
}

test('3 the exit flight: it starts with the replay, flies the lit path, and is home at his shoulder before the card; with no thread played, no flight (both settings)', () => {
  withToy(() => {
    for (const setting of SETTINGS) {
      setDifficulty(setting);
      const sim = new RealPlay(HUM_FIXTURE_ID, 1);
      toDoor(sim, setting, true);
      const tp = pieceOf(sim);
      const runs = creepRuns(sim);
      const xs = runs.map((r) => r.th.x);
      let first = NaN, minHome = 1, minX = Infinity, last: DotLight | null = null, frames = 0;
      for (let i = 0; i < 400; i++) {
        const l = light(sim);
        if (tp.replaying) {
          assert.ok(l.fly, `${setting}: the replay plays (t ${sim.t.toFixed(3)}) and she is not flying`);
          if (Number.isNaN(first)) first = sim.t;
          minHome = Math.min(minHome, l.home);
          if (l.home < 0.5) minX = Math.min(minX, l.fx);
          frames++;
        } else if (!Number.isNaN(first)) {
          last = { ...l };
          break;
        } else assert.ok(!l.fly, `${setting}: flying before the replay`);
        sim.frame();
      }
      assert.ok(!Number.isNaN(first), `${setting}: no replay`);
      assert.equal(minHome, 0, `${setting}: she never left his shoulder`);
      assert.ok(minX <= xs[0] + 1, `${setting}: she flew back along the path to its first thread (x ${xs[0].toFixed(0)}): the farthest ${minX.toFixed(0)}`);
      assert.ok(last && !last.fly && last.home === 1 && Number.isNaN(last.x), `${setting}: the replay over (the card's frame), she is home at his shoulder: ${JSON.stringify(last)}`);
      console.log(`FLIGHT ${setting}: from t ${first.toFixed(3)} for ${frames} frames; out as far back as x ${minX.toFixed(0)} (the creep's first thread ${xs[0].toFixed(0)}); home ${last!.home} when the replay ended`);
      // no thread played: no flight
      const sim2 = new RealPlay(HUM_FIXTURE_ID, 1);
      toDoor(sim2, setting, false);
      for (let i = 0; i < 120; i++) {
        assert.ok(!light(sim2).fly, `${setting}: a flight with no played thread`);
        sim2.frame();
      }
    }
  });
});

const doorCallShown = (c: Parameters<typeof door.doorCallShown>[0]): boolean => {
  assert.equal(typeof door.doorCallShown, 'function', 'sanctuaryDoor.ts doorCallShown: no rule for when the open door calls');
  return door.doorCallShown(c);
};

test('4 the open door\'s "Touch the door!" goes at the door touch, on every stage (the hum toy, and the bar toy: no hum)', () => {
  const run = (id: string, at: () => void) => {
    const sim = new RealPlay(id, 1);
    sim.frame();
    const door = () => sim.collectibles.find((c) => c.type === 'exit_totem')!;
    assert.ok(door(), `${id}: an exit`);
    at.call(null);
    return { sim, door };
  };
  for (const setting of SETTINGS) {
    setDifficulty(setting);
    withToy(() => {
      const { sim, door } = run(HUM_FIXTURE_ID, () => undefined);
      sim.stand(HUM_TOY.exit - 120, 480);
      sim.frame();
      assert.equal(doorCallShown(door()), true, `${setting}: the open door calls before the touch`);
      for (let i = 0; i < 200 && !(sim.e as unknown as { exitTotemReached: boolean }).exitTotemReached; i++) sim.frame({ right: true });
      sim.frame();
      assert.equal(doorCallShown(door()), false, `${setting}: "Touch the door!" still up after the touch (hum toy)`);
    });
    withBarToy(() => {
      const sim = new RealPlay(BAR_TOY, 1);
      sim.frame();
      const door = sim.collectibles.find((c) => c.type === 'exit_totem')!;
      // (the bar toy's goal is the door: it is open from the start)
      sim.stand(door.x - 140, door.y + 24);
      // (set down 6 px over it: landed, he stands on the door's own floor, and only from there does it call)
      for (let i = 0; i < 4; i++) sim.frame();
      assert.equal(doorCallShown(door), !door.isLocked, `${setting}: the bar toy's door calls while open`);
      for (let i = 0; i < 200 && !(sim.e as unknown as { exitTotemReached: boolean }).exitTotemReached; i++) sim.frame({ right: true });
      assert.ok((sim.e as unknown as { exitTotemReached: boolean }).exitTotemReached, `${setting}: the bar toy's door reached`);
      assert.equal(doorCallShown(door), false, `${setting}: "Touch the door!" still up after the touch (bar toy)`);
    });
  }
});
