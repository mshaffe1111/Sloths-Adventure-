/**
 * THREE MOMENTS A LINE MAY WAIT ON (ENG-W7DIG; DIRECT-58's for 7-6): the hall he dug has fallen, he held a stone up and let go of it (said once he is out of the picture), a face's stone is up.
 * Each is named to the level by its rows (direct/lay.ts MOMENT_NAMERS) and comes in play, once, the first time.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { chairToy } from './direct/chairsToy.ts';
import { DIG_TOY, digHallLayout } from './direct/digHarness.ts';
import { PALM_ROW, PALM_TOY, palmToyLayout } from './direct/palmHarness.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import { DUG_MOMENTS } from './dugHall.ts';
import { DIG_HELD } from './pictures/dig.ts';
import { faceTop } from './faceStone.ts';
import { LEVEL_76, level76Layout } from './direct/level76.ts';
import { pictureHand } from '../../tools/difficulty/pictureHand.ts';

const withLine = (lay: DirectLayout, on: string): DirectLayout => ({ ...lay, beats: lay.beats.map((b, i) => (i ? b : { ...b, says: [{ x: b.x0 + 1, text: 'What I dig in there falls out here.', on }] })) });
const moments = (r: { e: unknown }) => (r.e as { moments: string[] }).moments;

test('the first hall he digs falls, and he held a stone up in it: both moments, once, in the first hall; a line waiting on it goes once, though three halls fall', () => {
  const r = chairToy(DIG_TOY, (s) => withLine(digHallLayout(s, 'dig-three', 1), DUG_MOMENTS.fell), 'normal'), hand = pictureHand(r, 'ordinary', 1, { through: true });
  const pic = r.e.pieces.find((q: { kind: string }) => q.kind === 'picture') as { run: unknown };
  let held = 0, inside = 0;
  for (let f = 0; f < 300 * 30 && !(r.e as unknown as { exitOn: boolean }).exitOn; f++) {
    r.frame(hand.pad() ?? { right: true });
    if (moments(r).includes(DIG_HELD) && !held) { held = f; inside = pic.run ? 1 : 0; }
  }
  assert.ok(held, `he held one up (${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)}, ${moments(r)}, plays ${JSON.stringify(hand.plays)} hp ${r.p.hp})`); assert.equal(inside, 0, 'it comes once he is out');
  assert.equal(moments(r).filter((m) => m === DUG_MOMENTS.fell).length, 1);
  assert.equal(r.said.filter((q) => q.text.startsWith('What I dig')).length, 1, 'said once');
});

test('the palm has come up: its moment, and not before it is there', () => {
  const r = chairToy(PALM_TOY, (s: Setting) => withLine(palmToyLayout(s), faceTop(0)), 'normal'), face = r.e.pieces.find((q: { kind: string }) => q.kind === 'face') as { rows: Array<{ ask: number }>; runs: Array<{ phase: string }> };
  const ask = r.platforms.find((q) => q.id === face.rows[0].ask)!;
  r.stand(ask.x + ask.width / 2, ask.y);
  for (let f = 0; f < 60 * 30 && !moments(r).includes(faceTop(0)); f++) { r.frame({}); /* (heard: he is put back on the sill by hand, or he would fall and all of it be whole again) */ if (face.runs[0].phase === 'breath') r.stand(ask.x - 90, PALM_ROW.floor - PALM_ROW.sill); if (face.runs[0].phase === 'breath' || face.runs[0].phase === 'move') assert.ok(!moments(r).includes(faceTop(0)), 'not yet'); }
  assert.ok(moments(r).includes(faceTop(0)));
});

test('a level without the row has no such moment to wait on: refused as it is laid', () => {
  assert.throws(() => chairToy(PALM_TOY, (s: Setting) => withLine(palmToyLayout(s), DUG_MOMENTS.fell), 'normal'), /dug:fell/);
});

test('nothing lies over an open picture: the page is told as it opens and as it goes back into its wall, and Dot\'s card waits for as long (DIRECT-61: the hearts and the goal lay on 7-3\'s row of chairs)', () => {
  const root = document.documentElement as unknown as { dataset?: Record<string, string> }, had = root.dataset; root.dataset ??= {};
  try {
    const r = chairToy(LEVEL_76, level76Layout, 'normal'), e = r.e as unknown as { guideView(o: object): { storyPanel?: boolean }; pieces: Array<{ kind: string }>; endStage?(): void }, pic = e.pieces.find((q) => q.kind === 'picture') as unknown as { run: { phase: string } | null };
    const told = () => [root.dataset!.pictureOpen === '1', !!e.guideView({}).storyPanel];
    assert.deepEqual(told(), [false, false]);
    for (let f = 0; f < 400 && !pic.run; f++) { const hop = f > 10 && r.p.grounded && r.p.vx < 1 && r.p.x < 900; /* (over the lintel in the empty hall) */ r.frame({ right: true, press: hop, jump: hop }); }
    assert.ok(pic.run); assert.deepEqual(told(), [true, true], 'as it opens');
    for (let f = 0; f < 40; f++) r.frame({}); assert.equal(pic.run!.phase, 'play'); assert.deepEqual(told(), [true, true]);
    // (out again by the edge he came in at)
    for (let f = 0; f < 200 && pic.run; f++) r.frame({ left: true });
    assert.ok(!pic.run, 'he is out'); assert.deepEqual(told(), [false, false]);
  } finally { if (had) root.dataset = had; else delete root.dataset; }
});
