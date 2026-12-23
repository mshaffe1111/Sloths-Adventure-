/**
 * TWO SKIES (GeneratedStage.skies; 8-1's sleepwalk): awake he stands in one painted set and asleep in another. Both are in and fitted before play, no third is
 * ever held beside them, and they change places only while the picture is dark. In a browser, on a phone a quarter as fast: qa-reports/ENG-W8WALK.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chairToy } from './direct/chairsToy.ts';
import { SKIES_TOY, skiesToyLayout, TREE as T } from './direct/walkHarness.ts';
import { layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { decodedSets, onSetGone, setBackdropStage, setNamed, setStripFiles, shownStem, standNow } from './paintedBackdrops.ts';
import { setSkies } from './scenery.ts';
import type { SleepPiece } from './pieces/sleepPiece.ts';

class Pic {
  static all: Pic[] = [];
  complete = false; naturalWidth = 0; src = ''; decoding = '';
  constructor() { Pic.all.push(this); }
  decode(): Promise<void> { return new Promise(() => {}); }
  addEventListener(): void {}
}
const SKIES = ['w8sunset', 'w8night'] as const;
(globalThis as Record<string, unknown>).Image = Pic;
setStripFiles(Object.fromEntries(['w8', 'w8dawn', ...SKIES].flatMap((s) => ['far', 'mid', 'near', 'sky'].map((p) => [`../assets/backdrops/${s}-${p}.webp`, `/${s}-${p}.webp`]))));
/** this set's files all arrive now, and it stands */
const lands = (stem: string) => { setNamed(stem); for (const p of Pic.all) if (p.src.startsWith(`/${stem}-`)) Object.assign(p, { complete: true, naturalWidth: 100 }); assert.ok(standNow(stem) || stem === 'w8', stem); };
const held = () => decodedSets().sort();

test('it opens in the first of the two, and a set of its world landing late pushes neither out', () => {
  setBackdropStage(SKIES_TOY, SKIES);
  assert.equal(shownStem(8), 'w8sunset');
  lands('w8sunset'); lands('w8night');
  const gone: unknown[] = [], off = onSetGone((s) => gone.push(s));
  lands('w8');
  off();
  assert.deepEqual(held(), ['w8night', 'w8sunset']);
  assert.equal(gone.length, 1, 'the late one is let go itself, and what was made of it');
  setBackdropStage(SKIES_TOY, SKIES);
  assert.deepEqual(held(), ['w8night', 'w8sunset'], 'played again: both still there');
});

test('asleep the night is shown, awake the evening; one not in yet leaves the one that is', () => {
  setSkies(8, SKIES, true); assert.equal(shownStem(8), 'w8night');
  setSkies(8, SKIES, false); assert.equal(shownStem(8), 'w8sunset');
  setSkies(8, ['w8sunset', 'w8none'], true); assert.equal(shownStem(8), 'w8sunset');
});

test('the next stage holds neither, and its own two at most again', () => {
  setBackdropStage('8-2');
  assert.ok(!held().includes('w8night'));
  lands('w8dawn');
  assert.ok(held().length <= 2 && held().includes('w8dawn'), held().join());
});

test('they change places only in the dark: as he falls asleep, as he misses and wakes; and at the top the night stays', () => {
  const sim = chairToy(SKIES_TOY, skiesToyLayout, 'normal'), e = sim.e as unknown as { pieces: Array<{ kind: string }>; input: { touchesBegun: number }; currentStage: { skies?: readonly string[] } };
  assert.deepEqual(e.currentStage.skies, SKIES);
  const piece = e.pieces.find((q) => q.kind === 'sleep') as unknown as SleepPiece, road = piece.rows[0].road!, look = piece as unknown as { blink: number; night: boolean };
  let was = piece.dreams(), missed = false, again = false; const turns: string[] = [];
  const stand = () => Object.assign(sim.p, { x: T.bloom - 50, y: 1000, vx: 0, vy: 0 });
  stand();
  for (let i = 0; i < 30 * 70 && !look.night; i++) {
    const w = piece.walks[0];
    if (w?.phase === 'walk' && w.air < 0) { const k = road.holes.findIndex((h) => w.s < h.b - 10); if (k >= 0 && w.s > road.holes[k].a - 30 && !(k === 1 && !missed)) e.input.touchesBegun++; }
    const before = piece.runs[0].phase;
    sim.frame({});
    if (!missed && before === 'walk' && piece.runs[0].phase === 'awake') missed = true;
    if (!again && turns.length === 2 && look.blink === 0) { again = true; stand(); e.input.touchesBegun++; }
    const now = piece.dreams();
    // (how black the picture is as it is drawn next: the lid of his sleep, or the blink's)
    if (now !== was) { const black = now ? piece.runs[0].dark : 1 - Math.abs(2 * (look.blink / 0.5) - 1); turns.push(now ? 'night' : 'evening'); assert.ok(black > 0.85, `${now ? 'asleep' : 'awake'} at ${sim.t.toFixed(2)} s: ${black.toFixed(2)} black`); }
    was = now;
  }
  assert.deepEqual(turns, ['night', 'evening', 'night']);
  for (let i = 0; i < 90; i++) { sim.frame({}); assert.ok(piece.dreams()); }
});

test('a level without the field has none, and under the card both are waited for and fitted, the one he wakes in last', () => {
  const { skies: _s, ...L } = skiesToyLayout('normal');
  assert.equal(layDirect(threadFixtureLevel(SKIES_TOY), L, 'normal').skies, undefined);
  const ready = fs.readFileSync(new URL('./stageReady.ts', import.meta.url), 'utf8');
  const at = ['await firstViewStands(skies[1]', 'setSkies(cfg.worldIndex, skies, true); fitScenery(cfg.worldIndex, engine); setSkies(cfg.worldIndex, skies, false); }', '\n  fitScenery(cfg.worldIndex, engine);'].map((s) => ready.indexOf(s));
  assert.ok(at.every((v, i) => v > 0 && (!i || v > at[i - 1])), at.join());
});
