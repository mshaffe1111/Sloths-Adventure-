/**
 * The played read (ENG-GROW 12-09): the asPlayed switch (extraStages.ts) and a laid climb's time along its route (climbTime.ts).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { asPlayed, newStagesOn } from './extraStages.ts';
import { protoStageEnabled } from './protoStage.ts';
import { generateAllLevels } from './worldsData.ts';
import { generateStage, setLayoutVariant } from './stageGenerator.ts';
import { isLaidClimb, modelPlayed, routeSeconds } from './climbTime.ts';
import { MODEL_TYPICAL, modelStage } from './stageTime.ts';

/** the second layout asked: any roll but the first */
const SECOND = 101;
const build = (id: string, layout: number | null = null) => {
  const l = generateAllLevels().find((x) => x.id === id);
  assert.ok(l, id);
  setLayoutVariant(layout);
  try { return generateStage(l); } finally { setLayoutVariant(null); }
};

test('asPlayed turns the played stages on for its call only: off after it returns, off after it throws, and a browser is unchanged', () => {
  assert.equal(protoStageEnabled(), false, 'outside a browser the generator\'s own stages, as before');
  assert.equal(asPlayed(() => protoStageEnabled() && newStagesOn()), true, 'inside: the hand-built and the extra stages');
  assert.equal(asPlayed(() => asPlayed(() => protoStageEnabled()) && protoStageEnabled()), true, 'nested: still on in the outer call');
  assert.equal(protoStageEnabled(), false, 'off again after it returns');
  assert.throws(() => asPlayed(() => { throw new Error('planted'); }), /planted/);
  assert.equal(protoStageEnabled() || newStagesOn(), false, 'off again after it throws');
  // (a browser: location is there, the switch is on whether asPlayed runs or not)
  const g = globalThis as { location?: unknown };
  g.location = { search: '', href: 'http://localhost/', hash: '', pathname: '/' };
  try {
    assert.equal(protoStageEnabled() && newStagesOn(), true, 'a browser plays the hand-built stages');
  } finally {
    delete g.location;
  }
  assert.equal(protoStageEnabled(), false);
});

test('the played list is the game\'s: the extra stages (4-D, 5-M) and the hand-built ones, built by their own builders', () => {
  const ids = asPlayed(() => generateAllLevels().map((l) => l.id));
  assert.ok(ids.includes('4-D') && ids.includes('5-M'), 'the extra stages are in their worlds as played');
  assert.ok(!generateAllLevels().some((l) => l.id === '4-D'), 'and not outside it: the generator\'s own tests see what they did');
  // (4-1 is a direct level now, DIRECT-41: its hand-made file inside asPlayed and outside it alike, never the old builder's chain)
  const played = asPlayed(() => build('4-1')) as { direct?: boolean; proto?: unknown; meta?: { ascentChain?: unknown[] } };
  assert.ok(played.direct && played.proto && !played.meta?.ascentChain?.length, '4-1 as played is its hand-made climb (no chain)');
  assert.equal(JSON.stringify(build('4-1')), JSON.stringify(played), 'outside asPlayed it is the same hand-made file');
});

test('a laid climb is timed along its route, not as a second: every played climb of Worlds 3 and 4 takes over 100 s', () => {
  const ids = asPlayed(() => generateAllLevels().filter((l) => l.objectiveType === 'ascent' && l.worldIndex >= 3 && l.worldIndex <= 4).map((l) => l.id));
  const laid = ids.map((id) => asPlayed(() => build(id))).filter(isLaidClimb);
  // (the exact set, never a count: 4-3 left it when it became the direct level 'Not in a Hurry', a 'sprint' (the lead's ruling 12-15,
  //  DIRECT-43: its shrine 420 px over its start across 15,700, not a climb); a stage that joins or leaves the list is named here.
  //  4-5 joined as the direct climb 'Together', the soldiers' nets, DIRECT-45; REL-45)
  assert.deepEqual(laid.map((st) => st.config.id).sort(), ['4-1', '4-5', '4-6'], 'the played laid climbs in Worlds 3-4');
  for (const st of laid) {
    const t = modelPlayed(st, MODEL_TYPICAL);
    assert.ok(Number.isFinite(t) && t > 100, `${st.config.id} as played: ${t.toFixed(1)} s`);
    // (until ENG-43A job 3 the time model itself read such a climb as seconds, on its empty chain (why this file exists): it now times it
    //  along the same route, stageTime.ts playedRoute, so the two agree)
    assert.ok(Math.abs(modelStage(st, MODEL_TYPICAL).total - t) < 1e-6, `${st.config.id}: the time model reads ${modelStage(st, MODEL_TYPICAL).total.toFixed(1)} s, as played ${t.toFixed(1)} s`);
  }
});

test('the route model agrees with the old chain model on the old builder\'s own climbs: within 10% each, and reads short on average', () => {
  const errs: number[] = [], drawn = new Set<string>();
  // (each climb in the layout the game's list names first, and in a second one, a roll of the computer's: World 8's levels are being laid by hand, 12-26, and one a climb gave fewer than this wants. The same
  //  bar, more climbs; the lead's ruling, 12-26)
  for (const l of generateAllLevels().filter((x) => x.objectiveType === 'ascent')) for (const v of [null, SECOND]) {
    const st = build(l.id, v);
    if (!st.meta?.ascentChain?.length) continue;
    drawn.add(JSON.stringify(st.platforms));
    const fight = st.enemies.reduce((a, e) => a + (e.type === 'eagle' ? 0 : MODEL_TYPICAL.fightGround), 0);
    const err = (routeSeconds(st, MODEL_TYPICAL) + fight) / modelStage(st, MODEL_TYPICAL).total - 1;
    console.log(`ROUTE vs CHAIN ${l.id}${v === null ? '' : ` layout ${v}`}: ${(100 * err).toFixed(1)}%`);
    errs.push(err);
  }
  assert.equal(drawn.size, errs.length, 'no climb is counted twice: every one is another');
  // (seven were left when World 7's three were laid by hand, 12-24: every ascent the old builder still makes)
  assert.ok(errs.length >= 7, `old climbs: ${errs.length}`);
  const mean = errs.reduce((a, b) => a + b, 0) / errs.length;
  console.log(`ROUTE vs CHAIN: n ${errs.length}, mean ${(100 * mean).toFixed(1)}%, worst ${(100 * Math.max(...errs.map(Math.abs))).toFixed(1)}%`);
  assert.ok(errs.every((e) => Math.abs(e) <= 0.1), 'each within 10%');
  assert.ok(mean <= 0, 'short on average, never long');
});

test('a climb the route does not reach reads NaN, never a short number (planted: the exit piece cut off)', () => {
  const st = asPlayed(() => build('4-1'));
  const cut = { ...st, platforms: st.platforms.filter((p) => p.y > st.spawnY - 400) };
  assert.ok(Number.isNaN(routeSeconds(cut, MODEL_TYPICAL)), 'no route, no time');
});
