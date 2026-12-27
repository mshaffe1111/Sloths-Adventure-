/**
 * WORLD 7'S LAST DOORS SAY ONE SENTENCE (READ-1 read the world as one journey and found three words missing and two cut; the lead, 12-24): MIND THE STEP. THE FLOOR IS NOT VERY GOOD.
 * One word a level, by its last door: on the lintel of a gate; 7-2's stands before the bird, 7-8's is cut in the wall over the tower's door. 7-7's NOT is on its two stone arms, 7-9's GOOD. on the
 * great brow. Whole in the picture where he stands to go in, upright and sideways: looked at on the page (qa-reports/ENG-W7DIG/words); held here by where they lie.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { generateAllLevels } from './worldsData.ts';
import { generateStage } from './stageGenerator.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { SENTENCE } from './direct/litWordHarness.ts';
import { LIT, slabOver } from './litWord.ts';
import type { GeneratedStage } from './stageGenerator.ts';

const BOTH = ['normal', 'easy'] as const, HALF = LIT.size / 2 + LIT.padY;
const built = (id: string, s: 'normal' | 'easy') => generateStage({ ...generateAllLevels().find((l) => l.id === id)!, unlocked: true }, s) as GeneratedStage & { words?: Array<{ word: string; x: number; y: number; floor: number; near?: number }> };
const door = (st: GeneratedStage) => { const q = st.collectibles.find((c) => c.type === 'exit_totem'); return q && { x: q.x, floor: q.y + 30, under: q.under }; };

test('the eight levels and the ninth say it in order, a word each, on both settings', () => {
  for (const s of BOTH) {
    const said = SENTENCE.map((_w, i) => { const id = `7-${i + 1}`, st = built(id, s), beats = DIRECT_LEVELS[id].layouts[0][s].beats, arms = beats.flatMap((b) => b.rollers ?? []).flatMap((r) => (r.edges?.arms ? [r.edges.arms.word] : [])); return [...(st.words ?? []).map((q) => q.word), ...arms]; });
    assert.deepEqual(said.slice(0, 8), SENTENCE.slice(0, 8).map((w) => [w]), s);
    assert.deepEqual(said[8], [], 'GOOD. is on the brow (brow.ts), no slab beside it');
  }
});

test('on a gate the slab lies in its lintel\'s place: clear of the bar and the menu over it, of his head under it, and what the door calls stands under it; it lights as he comes to the door', () => {
  for (const s of BOTH) for (const id of ['7-1', '7-3', '7-4', '7-5', '7-6']) {
    const st = built(id, s), q = st.words![0], d = door(st)!, up = d.floor - q.y;
    assert.ok(Math.abs(q.x - d.x) < 1 && q.floor === d.floor, `${id}: over its door`);
    if (id !== '7-1') assert.equal(up, LIT.lintel, id);
    assert.ok(up - HALF >= 95, `${id}: over his head by ${up - HALF - 75}`);
    // (sideways the view shows some 298 px over the floor he stands on, and the bar and the menu's leaf take 94 of them: 7-1's hard room is seen from further off)
    if (id !== '7-1') assert.ok(up + HALF <= 298 - 94, `${id}: under the bar`);
    assert.equal(d.under, up - HALF, `${id}: the call goes under it`);
    // (its right side inside the level: a view never shows past it. 7-5's FLOOR is the widest, 250 px)
    assert.ok(st.config.levelWidth - q.x >= 125, id);
    if (id !== '7-6') assert.ok(q.near! >= 100);
  }
});

test('where the door is no gate: 7-2\'s stands before the bird\'s gate and under her wing, 7-8\'s over the tower\'s own door, in its wall', () => {
  for (const s of BOTH) {
    const b = built('7-2', s), q = b.words![0], d = door(b)!; assert.equal(d.under, undefined, 'nothing over the bird');
    assert.ok(d.x - q.x >= 150 && d.x - q.x <= 170, 'nearer it lies over her gate, further off an upright phone cuts it'); assert.ok(d.floor - q.y - HALF >= 95 && d.floor - q.y + HALF <= 195, 'over his head, under her wing');
    const t = built('7-8', s), v = t.words![0], L = DIRECT_LEVELS['7-8'].layouts[0][s]; assert.equal(v.floor, L.exit.floor); assert.ok(Math.abs(v.x - L.exit.x) < 30 && L.exit.floor - v.y - HALF >= 160, 'clear of the arch');
  }
});

test('a slab over a door is found by where it lies: over it, not beside it, not a storey up', () => {
  const d = { x: 1000, floor: 500 };
  assert.equal(slabOver([{ x: 1000, y: 500 - LIT.lintel }], d), LIT.lintel - HALF);
  assert.equal(slabOver([{ x: 790, y: 350 }, { x: 1000, y: 100 }, { x: 1000, y: 700 }], d), undefined);
  assert.equal(slabOver([], d), undefined);
});
