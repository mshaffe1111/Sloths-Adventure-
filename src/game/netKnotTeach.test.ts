/**
 * DOT TEACHES A NET KNOT IN ITS OWN WORDS (DIRECT-45's fault on 0b5a3d8a2, the lead 12-17): w4Play.ts said KNOT_TEACH ("That vine is
 * tied up too high! Stand still on the glowing spot...") under every tied knot, nets too, under one tip id 'w4:knot'. On a net the words
 * were wrong, and a player who had heard the vine teach got no teach at all at the first net knot. Now (w4Kit.ts knotTeach, the one place):
 * a knot whose spot is on a net's mesh tips 'w4:knotNet' with "Hang still under the knot. I'll untie it.", heard or not 'w4:knot'; a vine
 * knot keeps KNOT_TEACH under 'w4:knot'. Real engine: the net toy 4-51 (direct/netKnotHarness.ts) and 4-8's first vine knot.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, levelConfig, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { KNOT_TOY, knotToyLayout, knotToyW4 } from './direct/knotToyHarness.ts';
import { NET_KNOT_ROW as T, NET_KNOT_TOY, netKnotToyLayout } from './direct/netKnotHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { forgetSent, keep, tipHeard } from './tipMemory.ts';
import { KNOT_TEACH, knotTeach, type DotKnot } from './w4Kit.ts';
import { engineGuideLine } from './dotLines.ts';
import { helpAllows } from './dotGuideHelp.ts';
import { generateAllLevels } from './worldsData.ts';
import { generateStage } from './stageGenerator.ts';

/** the lead's words, verbatim (12-17) */
const NET_WORDS = "Hang still under the knot. I'll untie it.";

const fresh = () => {
  forgetSent();
  localStorage.clear();
};
const stageOf = (r: RealPlay) => (r.e as unknown as { currentStage: { config: { id: string } } }).currentStage.config.id;
const knotsOf = (r: RealPlay) => (r.e as unknown as { w4: { knots: Array<{ phase: string }>; w4: { knots: DotKnot[] } } }).w4;

function netToy<R>(fn: (r: RealPlay) => R): R {
  setDifficulty('normal');
  DIRECT_LEVELS[NET_KNOT_TOY] = { id: NET_KNOT_TOY, layouts: [{ normal: netKnotToyLayout('normal'), easy: netKnotToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(NET_KNOT_TOY), () => fn(new RealPlay(NET_KNOT_TOY, 1)));
  } finally {
    delete DIRECT_LEVELS[NET_KNOT_TOY];
  }
}

/** onto the first net, up to the knot's patch, and hang still there until she has picked it */
function hangUnderNetKnot(r: RealPlay) {
  r.stand(860, T.floor);
  for (let i = 0; i < 10; i++) r.frame({});
  for (let i = 0; i < 30 * 6 && !(r.p.netId === 1 && r.p.y <= T.spot.feet + 1 && r.p.x >= T.spot.x0 + 30); i++) r.frame({ up: true, right: true });
  assert.equal(r.p.netId, 1, 'on the first net');
  for (let i = 0; i < 30 * 6 && knotsOf(r).knots[0].phase !== 'free'; i++) r.frame({});
  assert.equal(knotsOf(r).knots[0].phase, 'free', 'she picked it');
}

test("the kit holds the teach: a mesh knot is 'w4:knotNet' with the lead's words, any other knot 'w4:knot' with KNOT_TEACH", () => {
  assert.deepEqual(knotTeach({ mesh: true }), { id: 'w4:knotNet', text: NET_WORDS, teach: true });
  assert.deepEqual(knotTeach({}), { id: 'w4:knot', text: KNOT_TEACH });
  assert.notEqual(knotTeach({ mesh: true }).id, knotTeach({}).id, 'a net knot and a vine knot never share a tip id');
});

test("4-51's first net knot: Dot says the net teach even though the vine teach 'w4:knot' was already heard", () => {
  fresh();
  try {
    netToy((r) => {
      const id = stageOf(r);
      assert.equal(knotsOf(r).w4.knots[0].mesh, true, 'the toy knot is on the mesh');
      keep(id, 'w4:knot');
      assert.ok(tipHeard(id, 'w4:knot'), 'the vine teach counts as heard');
      hangUnderNetKnot(r);
      const lines = r.said.map((s) => s.text);
      assert.equal(lines.filter((t) => t === NET_WORDS).length, 1, `the net teach, once (said: ${JSON.stringify(lines)})`);
      assert.ok(!lines.includes(KNOT_TEACH), 'never the vine words on a net');
      assert.ok(tipHeard(id, 'w4:knotNet'), "under its own id 'w4:knotNet'");
    });
  } finally {
    fresh();
    setDifficulty('normal');
  }
});

test("4-51's net knot on a fresh phone: the net teach, not the vine words", () => {
  fresh();
  try {
    netToy((r) => {
      hangUnderNetKnot(r);
      const lines = r.said.map((s) => s.text);
      assert.ok(lines.includes(NET_WORDS), JSON.stringify(lines));
      assert.ok(!lines.includes(KNOT_TEACH), 'never the vine words on a net');
      assert.ok(!tipHeard(stageOf(r), 'w4:knot'), "the vine teach's id is left for a vine knot");
    });
  } finally {
    fresh();
    setDifficulty('normal');
  }
});

/** `body` on the first shipped stage (every world, layout 1) laying a knot on the ground that frees a vine, given that stage's builder and
 *  the knot's index (found by the property over every shipped stage, never by id: the old 4-8 laid it until 4-8 went direct without knots,
 *  DIRECT-48; REL-48); when none lays one (the old 4-9 was the last: ENG-49REDS built all 102, layouts 1-6, both settings), on the knot toy
 *  (4-39, direct/knotToyHarness.ts), found on it by the same property; it throws only if neither has one */
function onGroundVineKnot(body: (play: () => RealPlay, ki: number) => void): void {
  const ground = (q: DotKnot) => q.releases.kind === 'vine' && !q.mesh;
  const find = (r: RealPlay) => ((r.e as unknown as { w4?: { w4: { knots?: DotKnot[] } } }).w4?.w4.knots ?? []).findIndex(ground);
  for (const c of generateAllLevels().filter((q) => !q.secret)) {
    const lays = (generateStage(levelConfig(c.id), 'normal') as { proto?: { w4?: { knots?: DotKnot[] } } }).proto?.w4?.knots ?? [];
    if (!lays.some(ground)) continue;
    const ki = find(new RealPlay(c.id, 1));
    if (ki >= 0) return body(() => new RealPlay(c.id, 1), ki);
  }
  let ki = -1;
  DIRECT_LEVELS[KNOT_TOY] = { id: KNOT_TOY, layouts: [{ normal: knotToyLayout('normal'), easy: knotToyLayout('easy') }], w4: knotToyW4 };
  try {
    withFixtureConfig(threadFixtureLevel(KNOT_TOY), () => {
      ki = find(new RealPlay(KNOT_TOY, 1));
      if (ki >= 0) body(() => new RealPlay(KNOT_TOY, 1), ki);
    });
  } finally {
    delete DIRECT_LEVELS[KNOT_TOY];
  }
  if (ki < 0) throw new Error('no shipped stage and not the knot toy lays a knot on the ground that frees a vine');
}

test("a World 4 stage's first vine knot is unchanged: KNOT_TEACH under 'w4:knot', and not said again once 'w4:knot' is heard", () => onGroundVineKnot((play, ki) => {
  fresh();
  try {
    const run = (heard: boolean) => {
      const r = play();
      const id = stageOf(r);
      const k = knotsOf(r).w4.knots[ki];
      assert.equal(k.releases.kind, 'vine', 'a vine knot');
      assert.ok(!k.mesh, 'on the ground');
      if (heard) keep(id, 'w4:knot');
      r.stand((k.x0 + k.x1) / 2, k.ground);
      for (let i = 0; i < 30 * 6 && knotsOf(r).knots[ki].phase !== 'free'; i++) r.frame({});
      assert.equal(knotsOf(r).knots[ki].phase, 'free', 'she picked it');
      const lines = r.said.map((s) => s.text);
      assert.ok(!lines.includes(NET_WORDS), 'never the net words on a vine knot');
      assert.ok(!tipHeard(id, 'w4:knotNet'), "the net teach's id is left for a net knot");
      return { lines, id };
    };
    const first = run(false);
    assert.equal(first.lines.filter((t) => t === KNOT_TEACH).length, 1, `the vine teach, once (said: ${JSON.stringify(first.lines)})`);
    assert.ok(tipHeard(first.id, 'w4:knot'), "under 'w4:knot'");
    fresh();
    const again = run(true);
    assert.ok(!again.lines.includes(KNOT_TEACH), "heard already: not said again (as before)");
  } finally {
    fresh();
  }
}));

/** would Tips (Normal's default help, dotGuideHelp.ts) let this line through, as the page's guide builds it from the engine's call? */
const onTips = (text: string, stageId: string, o?: { teach?: true }) => {
  const l = engineGuideLine(text, stageId, o?.teach ? { teach: true } : {});
  return !!l && helpAllows(l, 'reminders', new Set());
};

test("4-51's net teach goes out as the stage's own teach, so Tips (Normal's default) lets it through; plain, it would be dropped", () => {
  fresh();
  try {
    netToy((r) => {
      hangUnderNetKnot(r);
      const said = r.said.find((s) => s.text === NET_WORDS);
      assert.ok(said, 'said');
      assert.equal(said!.o?.teach, true, "said as the stage's teach (GuideOpts.teach)");
      assert.equal(onTips(NET_WORDS, stageOf(r), said!.o as { teach?: true }), true, 'Tips lets it through');
      assert.equal(onTips(NET_WORDS, stageOf(r)), false, 'without it, Tips drops it (the fault on 0b5a3d8a2)');
    });
  } finally {
    fresh();
    setDifficulty('normal');
  }
});

test("a World 4 stage's vine teach is said as before: not as a teach (its stage hint teaches it on Normal; no second card)", () => onGroundVineKnot((play, ki) => {
  fresh();
  try {
    const r = play();
    const k = knotsOf(r).w4.knots[ki];
    r.stand((k.x0 + k.x1) / 2, k.ground);
    for (let i = 0; i < 30 * 6 && knotsOf(r).knots[ki].phase !== 'free'; i++) r.frame({});
    const said = r.said.filter((s) => s.text === KNOT_TEACH);
    assert.ok(said.length >= 1, 'the vine words were said');
    const tip = said.find((s) => !s.o?.teach && s.s === 3.6);
    assert.ok(tip, `the knot tip (3.6 s) is plain: ${JSON.stringify(said.map((s) => ({ o: s.o, s: s.s })))}`);
  } finally {
    fresh();
  }
}));
