// npx tsx --test src/game/eyes.test.ts
/**
 * The AMBER EYE PAIR (W3-KIT K4; eyes.ts, pieces/eyesPiece.ts) on the thread's toy row (threadFixtureStage.ts): scenery far back.
 *   - open / half / shut: a pair rests in its pose and blinks through all three, counted frame by frame at the game's 30 a second;
 *   - it appears as he comes, and slides away and is gone when he is near; a respawn puts it back;
 *   - NO HIT BOX: with the pairs laid or not, a bot's run over the toy is the same run, frame for frame; in the dark it glows over the
 *     veil (the piece layer 'glow') and lights nothing: no light is added to any dark zone.
 * (in src/game so the CI's test list runs it: ciTests.test.ts)
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { EYES, POSE_LID, eyeDrawn, eyeShow, eyeStep, lidAt, newEyeRun, poseOf, type EyePair, type EyePhase, type EyePose, type EyeShow } from './eyes.ts';
import type { EyesPiece } from './pieces/eyesPiece.ts';
import { PIECE_KINDS } from './pieces/index.ts';
import type { Zone } from './zones.ts';
import { loadInventory } from './art/catalogFiles.ts';
import { w3Height } from './w3Art.ts';
import { THREAD_FIXTURE_ID, TOY_X, TOY_Y, threadFixtureLevel, threadToyLayout } from './threadFixtureStage.ts';
import { firstTimer, FT_ADULT } from '../../tools/inspect/firsttimer.ts';

const DT = 1 / 30;
const SETTINGS: Setting[] = ['normal', 'easy'];
const SHOW = (): EyeShow => ({ x: 0, y: 0, lid: 0, alpha: 0 });

function withToy<T>(lay: (s: Setting) => DirectLayout, fn: () => T): T {
  DIRECT_LEVELS[THREAD_FIXTURE_ID] = { id: THREAD_FIXTURE_ID, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(), fn);
  } finally {
    delete DIRECT_LEVELS[THREAD_FIXTURE_ID];
    setDifficulty('normal');
  }
}
const play = (setting: Setting): RealPlay => {
  setDifficulty(setting);
  return new RealPlay(THREAD_FIXTURE_ID, 1);
};
const pieceOf = (sim: RealPlay): EyesPiece => (sim.e.pieces as Array<{ kind: string }>).find((p) => p.kind === 'eyes') as unknown as EyesPiece;

test('open / half / shut: a pair rests in its pose, and a blink passes through every pose on frames a player sees (30 a second)', () => {
  assert.deepEqual([poseOf(POSE_LID.open), poseOf(POSE_LID.half), poseOf(POSE_LID.shut)], ['open', 'half', 'shut']);
  for (const pose of ['open', 'half'] as EyePose[]) {
    const e = { pose, every: 2.4 };
    const seen: Record<EyePose, number> = { open: 0, half: 0, shut: 0 };
    let rest = 0, n = 0, blinks = 0, was = false;
    for (let i = 0; i < Math.round((2.4 * 5) / DT); i++) {
      const lid = lidAt(e, i * DT);
      assert.ok(lid >= POSE_LID[pose] - 1e-9 && lid <= 1, `${pose}: lid ${lid}`);
      seen[poseOf(lid)]++;
      n++;
      if (Math.abs(lid - POSE_LID[pose]) < 1e-9) rest++;
      const shut = lid >= 0.999;
      if (shut && !was) blinks++;
      was = shut;
    }
    console.log(`eyes at rest '${pose}', a blink every 2.4 s, 5 cycles at 30 fps: frames open ${seen.open} / half ${seen.half} / shut ${seen.shut}; at rest ${rest}/${n}; blinks ${blinks}`);
    assert.equal(blinks, 5, `${pose}: one blink a cycle`);
    assert.ok(seen.shut >= 2 * 5, `${pose}: shut is on screen 2+ frames a blink (${seen.shut} in 5)`);
    assert.ok(seen.half >= 2 * 5, `${pose}: half is on screen 2+ frames a blink (${seen.half} in 5)`);
    assert.ok(rest / n > 0.8, `${pose}: it rests in its pose most of the time (${rest}/${n})`);
    if (pose === 'open') assert.ok(seen.open > seen.half + seen.shut);
  }
  // a shut pair stays shut; a pair told never to blink never does
  for (let i = 0; i < 300; i++) assert.equal(lidAt({ pose: 'shut', every: 2 }, i * DT), 1);
  for (let i = 0; i < 300; i++) assert.equal(lidAt({ pose: 'open', every: 0 }, i * DT), 0);
  // its row's offset moves the blink, so two pairs do not blink as one
  assert.notEqual(lidAt({ every: 2.4 }, 2.3), lidAt({ every: 2.4, offset: 1 }, 2.3));
});

test('it appears as he comes, narrows and slides away when he is near, and is gone: each phase counted frame by frame', () => {
  const e: EyePair = { id: 1, x: 1000, y: 300, appear: 440, leave: { near: 210, dx: 150, dy: -8, secs: 1.1 } };
  const r = newEyeRun(e), s = SHOW();
  assert.equal(r.phase, 'hidden');
  assert.equal(eyeShow(e, r, s).alpha, 0, 'not there before he comes');
  const frames = { hidden: 0, there: 0, leaving: 0, gone: 0 };
  let px = 300, lastX = e.x, opened = false;
  const poses = new Set<EyePose>();
  for (let i = 0; i < 30 * 12; i++) {
    px += 100 * DT;
    eyeStep(e, r, DT, px - e.x);
    const phase = r.phase as EyePhase;
    frames[phase]++;
    eyeShow(e, r, s);
    if (phase === 'there' && s.alpha === 1 && s.lid === 0) opened = true;
    if (phase === 'leaving') {
      poses.add(poseOf(s.lid));
      assert.ok(s.x >= lastX - 1e-9 && s.x <= e.x + 150 + 1e-9, 'it slides one way, to its row\'s dx');
      assert.ok(s.alpha >= 0 && s.alpha <= 1);
      lastX = s.x;
    }
    if (phase === 'gone') assert.equal(s.alpha, 0);
  }
  console.log(`eyes over a walk past at 100 px/s: frames hidden ${frames.hidden} / there ${frames.there} / leaving ${frames.leaving} / gone ${frames.gone}; poses while leaving: ${[...poses].join(', ')}`);
  // (he starts 700 px off: hidden until 440 px, there until 210 px, leaving for 1.1 s)
  assert.ok(Math.abs(frames.hidden - (700 - 440) / 100 / DT) <= 1, `hidden ${frames.hidden} frames`);
  assert.ok(Math.abs(frames.there - (440 - 210) / 100 / DT) <= 1, `there ${frames.there} frames`);
  assert.equal(frames.leaving, Math.round(1.1 / DT));
  assert.ok(opened, 'it stood fully open before it left');
  assert.ok(poses.has('half') && poses.has('shut'), 'leaving, it narrows and then shuts');
  assert.ok(Math.abs(lastX - (e.x + 150)) < 3, `it slid ${Math.round(lastX - e.x)} of its 150 px`);
  // a pair with no `appear` is there from the start; one with no `leave` never goes
  const stay: EyePair = { id: 2, x: 0, y: 0 };
  const q = newEyeRun(stay);
  for (let i = 0; i < 600; i++) eyeStep(stay, q, DT, 0);
  assert.equal(q.phase, 'there');
});

test('on the engine: the toy lays two pairs, drawn far back (under the ground), with no hit box, and a respawn puts them back', () => {
  withToy(threadToyLayout, () => {
    for (const setting of SETTINGS) {
      const sim = play(setting), ep = pieceOf(sim);
      assert.ok(ep, `${setting}: no eyes piece`);
      assert.deepEqual(ep.layers, ['under', 'glow']);
      assert.equal((ep as unknown as { hurts?: unknown }).hurts, undefined, 'a piece with no `hurts` is never asked whether it hurts him');
      assert.deepEqual(ep.pairs.map((e) => e.x), [TOY_X.eyesA, TOY_X.eyesC]);
      assert.deepEqual(ep.runs.map((r) => r.phase), ['there', 'hidden']);
      // nothing of a pair is in what he collides with, climbs or is hit by
      assert.ok(!sim.e.enemies.some((q: { x: number }) => ep.pairs.some((e) => Math.abs(q.x - e.x) < 1)));
      assert.ok(!sim.platforms.some((q) => ep.pairs.some((e) => Math.abs(q.x - e.x) < 1 && Math.abs(q.y - e.y) < 60)));
      // he stands under the far pair's place: it appears, then leaves, then is gone; hearts untouched
      const hearts = sim.p.hp;
      sim.stand(TOY_X.eyesC - 400, TOY_Y.top);
      sim.wait(1);
      assert.equal(ep.runs[1].phase, 'there', `${setting}: it did not appear at 400 px`);
      assert.ok(ep.at(1).alpha === 1 && ep.at(1).lid < 0.3, `${setting}: open after a second`);
      sim.stand(TOY_X.eyesC - 150, TOY_Y.top);
      sim.frame();
      assert.equal(ep.runs[1].phase, 'leaving');
      sim.wait(EYES.leave + 0.1);
      assert.equal(ep.runs[1].phase, 'gone');
      sim.stand(TOY_X.eyesC, TOY_Y.top - 20);
      sim.wait(1);
      assert.equal(sim.p.hp, hearts, `${setting}: standing in the eyes cost a heart`);
      (sim.e.pieces as Array<{ respawn?: (h: unknown) => void }>).forEach((p) => p.respawn?.(sim.e.pieceHost));
      assert.deepEqual(ep.runs.map((r) => r.phase), ['there', 'hidden'], `${setting}: a respawn did not put them back`);
    }
  });
});

test('NO HIT BOX, measured: a bot\'s run over the toy with the pairs laid is the same run, frame for frame, as with none', () => {
  const noEyes = (s: Setting): DirectLayout => {
    const L = threadToyLayout(s);
    for (const b of L.beats) delete b.eyes;
    return L;
  };
  for (const setting of SETTINGS) {
    const trace = (lay: (s: Setting) => DirectLayout) => withToy(lay, () => {
      const xs: number[] = [];
      const r = firstTimer(THREAD_FIXTURE_ID, 1, { ...FT_ADULT, setting }, { cap: 120, onFrame: (sim) => { xs.push(Math.round(sim.p.x * 100), Math.round(sim.p.y * 100), sim.p.hp); } });
      return { xs, end: r.end, time: r.time };
    });
    const a = trace(threadToyLayout), b = trace(noEyes);
    console.log(`eyes, no hit box (${setting}): adult bot ${a.end} in ${a.time} s with the pairs, ${b.end} in ${b.time} s with none; ${a.xs.length / 3} frames compared`);
    assert.equal(a.end, 'shrine');
    assert.deepEqual(a.xs, b.xs, `${setting}: the eye pairs changed his run`);
  }
});

/** a canvas that only counts: every fill, stroke and picture drawn, and where the ellipses were put */
function countingCtx() {
  const n = { fill: 0, stroke: 0, drawImage: 0, ellipses: [] as Array<{ x: number; y: number; rx: number; ry: number }> };
  const ctx = new Proxy({} as Record<string, unknown>, {
    get: (t, k: string) => {
      if (k in t) return t[k];
      if (k === 'fill' || k === 'stroke' || k === 'drawImage') return () => { n[k]++; };
      if (k === 'ellipse') return (x: number, y: number, rx: number, ry: number) => { n.ellipses.push({ x, y, rx, ry }); };
      return () => {};
    },
    set: (t, k: string, v) => { t[k] = v; return true; },
  });
  return { ctx: ctx as unknown as CanvasRenderingContext2D, n };
}

test("in the dark a pair GLOWS and lights nothing: no light is added to any dark zone, and its two amber eyes are drawn on 'glow', over the veil, shut by its lids", () => {
  withToy(threadToyLayout, () => {
    const sim = play('normal'), ep = pieceOf(sim);
    assert.deepEqual(ep.layers, ['under', 'glow']);
    // no hole in the dark: the zones' lights are the stage's own and the threads', before and after the pairs have run and left
    const zones = (sim.stage.zones ?? []).filter((z) => z.kind === 'dark') as Zone[];
    const lights = () => zones.reduce((k, z) => k + (z.lights?.length ?? 0), 0);
    const before = lights();
    const noEyes = withToy((s) => { const L = threadToyLayout(s); for (const b of L.beats) delete b.eyes; return L; }, () => {
      const other = play('normal');
      return ((other.stage.zones ?? []).filter((z) => z.kind === 'dark') as Zone[]).reduce((k, z) => k + (z.lights?.length ?? 0), 0);
    });
    assert.equal(before, noEyes, 'the pairs added a light to the dark');
    // (so he is no more lit near a pair than with none there: 'lit = seen', zones.ts litRing, reads only those lights)
    const e = ep.pairs[0];
    // on 'glow' (view px): the resting pair, half shut, draws its two eyes where its layer puts them; shut in a blink, nothing
    const view = { x: e.x - 200, y: e.y - 300, w: 400, h: 880, zoom: 1 };
    const host = { ...sim.e.pieceHost, view, player: sim.p, t: sim.t } as never;
    let openFills = 0, shutFills = 0, sawShut = false;
    for (let i = 0; i < 30 * 5; i++) {
      sim.frame();
      const { ctx, n } = countingCtx();
      ep.draw(ctx, 'glow', host);
      const lid = ep.at(0).lid;
      if (lid > 0.97) { sawShut = true; shutFills += n.fill; } else if (lid < 0.6) {
        openFills += n.fill;
        const at = ep.drawnAt(0, view);
        assert.equal(n.ellipses.length, 6, 'a soft amber, an eye and a slit, twice');
        for (const q of n.ellipses) assert.ok(Math.abs(q.x - (at.x - view.x)) < EYES.w / 2 && Math.abs(q.y - (at.y - view.y)) < 1e-6, 'the eyes are drawn where the pair is, in view px');
        assert.equal(n.drawImage, 0, "the picture is not drawn on 'glow' (its dark patch stays under the veil)");
      }
    }
    assert.ok(openFills > 0 && sawShut && shutFills === 0, `open: ${openFills} fills; shut: ${shutFills} (shut eyes show nothing in the dark)`);
    assert.equal(lights(), before);
  });
  assert.ok(PIECE_KINDS.some((k) => k.id === 'eyes'));
});

test("sized from the catalog against Pokey, and FAR BACK: a third of the catalog's near size, on a layer that scrolls slower than his ground", async () => {
  const inv = await loadInventory(3);
  const row = inv.byId('w3-props#catEyes');
  assert.ok(row && row.pokey_scale !== null, 'the catalog has no sized row for the eyes');
  // the catalog's row is the picture's NEAR size (0.42 of Pokey: the ring's leap draws it so)
  const near = w3Height('catEyes', EYES.near);
  assert.ok(Math.abs(near / inv.pokeyUnits - row.pokey_scale!) < 0.01, `near: ${near.toFixed(1)} px tall, ${(near / inv.pokeyUnits).toFixed(3)} of Pokey; the catalog's row says ${row.pokey_scale}`);
  // far back it is drawn at a third of that: about a third of his head (his head is about 40 px of his 89), never a creature's size
  assert.ok(Math.abs(EYES.w - EYES.near * EYES.back) < 1, `EYES.w ${EYES.w} is not near x back (${(EYES.near * EYES.back).toFixed(1)})`);
  const tall = w3Height('catEyes', EYES.w);
  console.log(`eyes far back: ${EYES.w} px wide, ${tall.toFixed(1)} px tall = ${(tall / inv.pokeyUnits).toFixed(2)} of Pokey (near, the catalog's row: ${row.pokey_scale}); scrolls at ${EYES.depth} of his ground; drawn ${EYES.dim} solid`);
  assert.ok(tall / inv.pokeyUnits < 0.2 && tall / inv.pokeyUnits > 0.1, `${tall.toFixed(1)} px tall`);
  assert.ok(EYES.depth > 0 && EYES.depth < 1 && EYES.dim < 1);
  // the layer: at its own place when the view is centred on it; as the view moves 400 px it crosses the screen by only depth x 400
  assert.equal(eyeDrawn(1000, 1000, 0.5), 1000);
  for (const mid of [600, 800, 1200, 1400]) {
    const onScreen = eyeDrawn(1000, mid, 0.5) - mid, ground = 1000 - mid;
    assert.equal(onScreen, ground * 0.5, `view at ${mid}: it stands ${onScreen} px from the middle, his ground's own ${ground}`);
  }
  assert.equal(eyeDrawn(1000, 600, 1), 1000, 'depth 1 is his own ground');
});

test('on the engine the pair is drawn where its layer puts it (not on his ground): never further from the middle of the screen than its own place', () => {
  withToy(threadToyLayout, () => {
    const sim = play('normal'), ep = pieceOf(sim);
    const e = ep.pairs[0];
    for (const vx of [e.x - 700, e.x - 300, e.x - 200, e.x + 250]) {
      const view = { x: vx, y: 300, w: 400, h: 880, zoom: 1 };
      const at = ep.drawnAt(0, view);
      const mid = vx + 200;
      assert.equal(at.x, e.x + (mid - e.x) * (1 - EYES.depth));
      assert.equal(at.y, e.y, 'its height is its own (it never slides behind the ground under it)');
      assert.ok(Math.abs(at.x - mid) <= Math.abs(e.x - mid));
    }
  });
});
