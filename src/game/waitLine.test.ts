/**
 * A LINE THAT WAITS TO BE NEEDED (ENG-W5T; the lead, 12-22; waitLine.ts, direct/lay.ts Say.after and Say.unless). On 5-51, 5-6's own butlers and
 * thirsty flower, in the REAL engine, both settings; a row as DIRECT-56 will write it:
 *   - said once he has been 8 s in its place, not before, and once only; the seconds add up over leaving and coming back, and ducked under the
 *     cloth they count;     - never said once the flower stands ('rude:<id>'), and one already sent goes (up or waiting) as it stands;
 *   - somebody who runs through never hears it;     - a new run starts its count over;     - the maker refuses a wrong row.
 * Planted: `after` off: said the moment he arrives (RED).
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout, type Say } from './direct/lay.ts';
import { withFixtureConfig, RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { engineGuideLine, passedKeys } from './dotLines.ts';
import { laidSoon } from './dotTips.ts';
import { waitDue, waitFault, waitStep, type WaitLine } from './waitLine.ts';
import { BUTLER_ROW as B, BUTLER_TOY, butlerToyLayout } from './direct/rudeHarness.ts';

const TEXT = 'He pours wherever you are, Pokey.';
const ROW: Say = { x: B.cloth.x0 - 60, beforeX: B.flower + 60, text: TEXT, story: 'Dot', after: 8, unless: 'rude:flower' };
type S = 'normal' | 'easy';
function layout(s: S, row: Partial<Say> = {}): DirectLayout {
  const L = structuredClone(butlerToyLayout(s));
  const beat = L.beats.find((b) => b.thirsty?.length)!;
  beat.thirsty![0].id = 'flower';
  beat.says = [{ ...ROW, ...row }];
  return L;
}
function play(s: S, row: Partial<Say> = {}): RealPlay {
  setDifficulty(s);
  DIRECT_LEVELS[BUTLER_TOY] = { id: BUTLER_TOY, layouts: [{ normal: layout('normal', row), easy: layout('easy', row) }] };
  try {
    return withFixtureConfig(threadFixtureLevel(BUTLER_TOY), () => new RealPlay(BUTLER_TOY, 1));
  } finally {
    delete DIRECT_LEVELS[BUTLER_TOY];
    setDifficulty('normal');
  }
}
const moments = (sim: RealPlay) => (sim.e as unknown as { moments: string[] }).moments;
const count = (sim: RealPlay) => sim.said.filter((l) => l.text === TEXT).length;
const wait = (sim: RealPlay, secs: number, pad = {}) => { for (let i = 0; i < secs * 30; i++) sim.frame(pad); };

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: after 8 s in its place, not before, once; leaving and coming back adds up; ducked under the cloth counts`, () => {
    const sim = play(s);
    // (outside his pour, at the place's start: 3 s; away 6 s; then under the cloth, ducked)
    sim.stand(ROW.x + 10, B.y);
    wait(sim, 3);
    sim.stand(ROW.x - 200, B.y);
    wait(sim, 6);
    assert.equal(count(sim), 0, 'away does not count');
    sim.stand(B.cloth.x0 - 30, B.y);
    for (let i = 0; i < 90 && sim.p.x < B.cloth.x0 + 60; i++) sim.frame({ right: true, down: true });
    const under = (sim.e as unknown as { w5: { rude: { creeping: boolean } } }).w5.rude;
    assert.ok(under.creeping, 'under the cloth');
    wait(sim, 3, { down: true });
    assert.equal(count(sim), 0, 'under 8 s in all: not yet');
    for (let i = 0; i < 30 * 4 && !count(sim); i++) sim.frame({ down: true });
    assert.equal(count(sim), 1, 'said, ducked under the cloth');
    assert.equal(sim.said.find((l) => l.text === TEXT)!.o?.who, 'Dot');
    wait(sim, 12);
    assert.equal(count(sim), 1, 'once');
  });

  test(`${s}: the flower stands: never said; sent already, it goes as it stands`, () => {
    const done = play(s);
    moments(done).push('rude:flower');
    done.stand(ROW.x + 10, B.y);
    wait(done, 12);
    assert.equal(count(done), 0, 'never');
    const late = play(s);
    late.stand(ROW.x + 10, B.y);
    wait(late, 8.5);
    assert.equal(count(late), 1);
    assert.ok(!late.passed.some((l) => l.text === TEXT));
    if (!moments(late).includes('rude:flower')) moments(late).push('rude:flower');
    late.frame();
    assert.equal(late.passed.filter((l) => l.text === TEXT).length, 1, 'taken down, up or waiting');
    // (and the guide finds it by its words, whether or not they have a row of their own in the switchboard: DotGuide.tsx passedLine)
    assert.ok(passedKeys(TEXT, BUTLER_TOY, true).has(engineGuideLine(TEXT, BUTLER_TOY, { dot: true, who: 'Dot', laid: true })!.key));
    assert.ok(passedKeys(TEXT, BUTLER_TOY, true).has(engineGuideLine(TEXT, BUTLER_TOY, { dot: true })!.key));
  });
}

test('running through he never hears it; planted, no `after`: he hears it as he arrives (RED)', () => {
  const run = (row: Partial<Say>) => {
    const sim = play('normal', row);
    sim.stand(ROW.x - 200, B.y);
    for (let i = 0; i < 90 && sim.p.x < ROW.x + 40; i++) sim.frame({ right: true });
    wait(sim, 2);
    return count(sim);
  };
  assert.equal(run({}), 0);
  assert.equal(run({ after: undefined }), 1, 'planted');
});

test('the rule: only inside its place and band, over when its moment comes; a line waiting to be needed holds no other line back; the maker refuses a wrong row', () => {
  const h: WaitLine = { x: 100, beforeX: 200, band: [0, 500], after: 2 };
  for (const [x, y] of [[90, 100], [210, 100], [150, 600]]) waitStep(h, x, y, 5);
  assert.equal(h.spent, undefined, 'outside it');
  waitStep(h, 150, 100, 1.9);
  assert.ok(!waitDue(h, []));
  waitStep(h, 150, 100, 0.2);
  assert.ok(waitDue(h, []) && !waitDue({ ...h, unless: 'done' }, ['done']) && waitDue({ x: 1 }, []));
  const ahead = { x: 300, text: 'a', story: 'Dot' };
  assert.ok(laidSoon([ahead], 200, 1, 200) && !laidSoon([{ ...ahead, after: 8 }], 200, 1, 200));
  assert.match(waitFault({ x: 1, after: 8 }, new Set())!, /beforeX/);
  assert.match(waitFault({ x: 1, beforeX: 2, after: 0 }, new Set())!, /2 or more/);
  const lay = (row: Partial<Say>) => () => layDirect(threadFixtureLevel(BUTLER_TOY), layout('normal', row), 'normal');
  assert.doesNotThrow(lay({}));
  assert.throws(lay({ unless: 'rude:flowr' }), /no moment this level's rows publish \(.*rude:flower/);
  assert.throws(lay({ beforeX: undefined }), /needs where that place ends/);
});
