/**
 * WHOSE VOICE THE HELP IS WHEN DOT IS AWAY (ENG-W5T; the lead, 12-23): "This way, Pokey! Try over here." stood under Pokey's own name from 6-6 on. By the
 * story Flicker is with him from there, so a line that calls him by name is Flicker's while he is in the picture; with nobody there to call him he thinks the
 * rest of it. And a stage's goal card says the stage's own words where nothing is counted (StageSpec.end; 6-7: the mill), not its kind's.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { helpVoice, type SayWho } from './speaker.ts';
import { STRUGGLE, STRUGGLE_LINES, StruggleWatch } from './dotGuideWatch.ts';
import { STAGE_PLAN } from './stagePlan.ts';
import { goalInfo } from '../components/hud/goalInfo.ts';

const CALL = STRUGGLE_LINES.stuck;

test('a line that calls him: Dot, else Flicker where he is, else his own thought without his name', () => {
  assert.equal(CALL, 'This way, Pokey! Try over here.');
  const at = (dot: boolean, flicker: boolean): [SayWho, string] => { const v = helpVoice(CALL, dot, flicker); return [v.who, v.text]; };
  assert.deepEqual([at(true, false), at(true, true), at(false, true), at(false, false)], [['Dot', CALL], ['Dot', CALL], ['Flicker', CALL], ['Pokey', 'Try over here.']]);
});

test('no help line is ever said by Pokey to Pokey, none is lost, and one that calls nobody keeps its voice and its words', () => {
  for (const text of Object.values(STRUGGLE_LINES)) for (const dot of [true, false]) for (const flicker of [true, false]) {
    const v = helpVoice(text, dot, flicker);
    assert.ok(v.text.length > 5, text);
    if (v.who === 'Pokey') assert.doesNotMatch(v.text, /\bPokey\b/, text);
    if (!/\bPokey\b/.test(text)) assert.deepEqual(v, { who: dot ? 'Dot' : 'Pokey', text });
  }
});

test("a stage's own end is its goal card's words, where nothing is counted; every other stage's card is as it was", () => {
  const card = (w: number, m: number) => goalInfo({ id: `${w}-${m}`, worldIndex: w, miniIndex: m, objectiveType: STAGE_PLAN[w][m - 1].type, targetCount: 0 }).line;
  assert.equal(card(6, 7), 'This stage: find what Dot left you');
  assert.equal(card(7, 1), 'This stage: the temple door stands open. Go\u00a0in.');
  assert.equal(card(7, 3), 'This stage: give everybody back\u00a0their\u00a0chair');
  assert.equal(card(7, 4), 'This stage: find the way\u00a0up');
  assert.equal(card(7, 5), 'This stage: find out who is\u00a0awake');
  assert.equal(card(7, 6), 'This stage: dig your own way\u00a0down');
  assert.equal(card(7, 7), 'This stage: somebody small is a\u00a0long way from\u00a0home');
  assert.equal(card(8, 2), `This stage: ${STAGE_PLAN[8][1].end}`);
  assert.equal(card(8, 7), 'This stage: get them to\u00a0bed');
  assert.equal(card(8, 3), 'This stage: let the monkeys throw\u00a0you');
  assert.equal(card(8, 4), 'This stage: take the lights home\u00a0to\u00a0bed');
  assert.equal(card(8, 6), "This stage: don't wake anybody");
  assert.equal(card(9, 8), 'This stage: follow the thread\u00a0up');
  assert.equal(card(6, 3), 'This stage: reach the shrine'); // (hand-made, 12-23: no run of vines any more)
  const vines = Object.entries(STAGE_PLAN).flatMap(([w, row]) => row.flatMap((s, i) => (s.type === 'vine_runner' && !s.end ? [[+w, i + 1]] : [])));
  assert.ok(vines.some(([w, m]) => card(w, m) === 'This stage: swing to the end'), 'the runs of vines that are left keep their words');
  assert.equal(card(6, 8), 'This stage: climb to the top');
  assert.deepEqual(Object.entries(STAGE_PLAN).flatMap(([w, row]) => row.flatMap((s, i) => (s.end ? [`${w}-${i + 1}`] : []))), ['6-7', '7-1', '7-3', '7-4', '7-5', '7-6', '7-7', '7-9', '8-1', '8-2', '8-3', '8-4', '8-5', '8-6', '8-7', '8-8', '8-9', '9-1', '9-2', '9-3', '9-4', '9-5', '9-6', '9-7', '9-8', '9-9']);
});

/** he goes from stop to stop (px, his run 250 px/s); how many times he is called stuck */
function calls(stops: ReadonlyArray<readonly [number, number]>): number {
  const w = new StruggleWatch();
  let [x, y] = stops[0], n = 0;
  w.step(33, x, y);
  for (const [tx, ty] of stops.slice(1)) {
    for (const steps = Math.max(1, Math.ceil(Math.hypot(tx - x, ty - y) / 8.3)), dx = (tx - x) / steps, dy = (ty - y) / steps, k = { i: 0 }; k.i < steps; k.i++) { x += dx; y += dy; if (w.step(33, x, y)) n++; }
  }
  return n;
}
test('new ground is progress whichever way it lies: a level that sets off left (6-7), or down, is no going back and forth', () => {
  const zigzag = (n: number, dx: number, dy: number): Array<[number, number]> => [[3000, 900], ...Array.from({ length: n * 2 }, (_, i): [number, number] => [3000 + dx * i + (i % 2 ? -80 : 80), 900 + dy * i])];
  assert.equal(calls(zigzag(14, -90, 0)), 0, 'left, with a step back at every hop');
  assert.equal(calls(zigzag(14, 0, 90)), 0, 'down');
  assert.equal(calls(zigzag(14, 90, 0)), 0, 'right');
  assert.equal(calls(zigzag(14, 0, 0)), 1, 'to and fro on the same ground: called, once in STRUGGLE.stuckEveryMs');
  assert.ok(STRUGGLE.turns === 6 && STRUGGLE.stuckEveryMs === 45000);
});
