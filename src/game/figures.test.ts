/**
 * A FIGURE IN THE SCENE (ENG-W5T; the lead, 12-22; figures.ts, figuresLook.ts, direct/lay.ts Beat.figures): somebody painted, laid as scenery.
 * On 5-48, the Seamstress knitting with her back to him and a smaller butler facing him:
 *   - laid as the row says; no platform, creature, pickup or zone comes with them; Pokey walks through both, nothing lost, nothing said;
 *   - each drawn once a frame, from the back layer only (behind Pokey), at her place, the way she faces, at the row's height;
 *   - every name has a painting; a name with none, no floor, a wrong side or a wrong size is refused in words.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { withFixtureConfig, RealPlay } from './realPlay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { FIGURE_H, figureFaults, type Figure } from './figures.ts';
import { drawFigure } from './figuresLook.ts';
import { VOICE_ROW as R, VOICE_TOY, voiceToyLayout } from './direct/voiceHarness.ts';

/** the stage's own goal line, as the shrine comes near */
const GOAL = /shrine|door|flower|petal/i;
const lay = (change: (L: DirectLayout) => void = () => {}) => { const L = structuredClone(voiceToyLayout('normal')); change(L); return layDirect(threadFixtureLevel(VOICE_TOY), L, 'normal'); };
const figuresOf = (st: unknown) => (st as { proto: { w5: { figures?: Figure[] } } }).proto.w5.figures;

test('laid as the row says, and nothing comes with them', () => {
  const st = lay(), bare = lay((L) => { for (const b of L.beats) delete b.figures; });
  assert.deepEqual(figuresOf(st), R.figures.map((f) => ({ name: f.name, x: f.x, y: R.y, dir: f.facing, size: f.size })));
  assert.equal(figuresOf(bare), undefined);
  for (const k of ['platforms', 'enemies', 'collectibles', 'zones', 'vines', 'checkpoints'] as const) assert.deepEqual(st[k], bare[k], k);
  // (unsaid: her own height, facing the way he comes from)
  assert.deepEqual(figuresOf(lay((L) => { L.beats[1].figures = [{ name: 'seamstress', x: 3260, floor: R.y }]; }))![0], { name: 'seamstress', x: 3260, y: R.y, dir: -1, size: FIGURE_H.seamstress });
});

test('he walks through them both: nothing lost, nothing said, never stopped', () => {
  DIRECT_LEVELS[VOICE_TOY] = { id: VOICE_TOY, layouts: [{ normal: voiceToyLayout('normal'), easy: voiceToyLayout('easy') }] };
  let sim: RealPlay;
  try { sim = withFixtureConfig(threadFixtureLevel(VOICE_TOY), () => new RealPlay(VOICE_TOY, 1)); } finally { delete DIRECT_LEVELS[VOICE_TOY]; }
  sim.safe = false;
  // (put down here, the lines laid before this place are said or gone first)
  sim.stand(3060, R.y);
  for (let i = 0; i < 4; i++) sim.frame();
  const n = sim.said.length, hp = sim.p.hp;
  let i = 0;
  for (; i < 90 && sim.p.x < 3650; i++) sim.frame({ right: true });
  assert.ok(sim.p.x >= 3650 && i < 80, `through in ${(i / 30).toFixed(1)} s`);
  assert.equal(sim.p.hp, hp);
  assert.deepEqual(sim.said.slice(n).map((l) => l.text).filter((t) => !GOAL.test(t)), [], 'no line of hers, or about her');
});

test('drawn from the back layer only, at her place, her way and her height', () => {
  const src = fs.readFileSync(new URL('./w5Play.ts', import.meta.url), 'utf8');
  const back = src.slice(src.indexOf('  drawBack('), src.indexOf('  drawFront('));
  assert.equal(src.split('drawFigure(ctx').length - 1, 1, 'one place draws them');
  assert.ok(back.includes('drawFigure(ctx'), 'drawBack, before Pokey');
  for (const [size, dir] of [[124, 1], [150, -1]] as const) {
    const calls: Array<[string, number[]]> = [];
    const ctx = new Proxy({}, { get: (_t, k) => (...a: number[]) => { calls.push([String(k), a]); }, set: () => true }) as unknown as CanvasRenderingContext2D;
    drawFigure(ctx, { name: 'seamstress', x: 500, y: 900, dir, size }, 1);
    const of = (k: string) => calls.find((c) => c[0] === k)![1];
    assert.deepEqual(of('translate'), [500, 900]);
    assert.deepEqual(of('scale').map((v) => +v.toFixed(3)), [+((size / 124) * dir).toFixed(3), +(size / 124).toFixed(3)]);
    assert.equal(calls.filter((c) => c[0] === 'save').length, calls.filter((c) => c[0] === 'restore').length, 'the canvas left as it was');
  }
});

test('refused in words: a name with no painting, no floor under her, a wrong side, a wrong size', () => {
  const bad = (f: object) => () => lay((L) => { L.beats[1].figures = [{ name: 'seamstress', x: 3260, floor: R.y, ...f } as never]; });
  assert.throws(bad({ name: 'queen' }), /figures: no painted figure 'queen' \(seamstress, butler\)/);
  assert.throws(bad({ floor: 700 }), /the seamstress at 3260: no floor under her at 700/);
  assert.throws(bad({ facing: 0 }), /she faces 1 \(right\) or -1 \(left\)/);
  assert.throws(bad({ size: 300 }), /300 px tall \(124 to 161\)/);
  assert.throws(bad({ size: 100 }), /100 px tall \(124 to 161\)/);
  assert.deepEqual(figureFaults([], []), []);
});
