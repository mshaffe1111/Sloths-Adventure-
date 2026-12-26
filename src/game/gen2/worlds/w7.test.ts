/**
 * World 7's old generator: its manifest, every section laid in its own space, its tiles by levelCheck's tile rules, Pokey's lines. No stage rolls it any more
 * (World 7 is laid by hand, direct/world7.ts, 12-24; its crumbling floors are held by the levels' own tests and the level check): the tests on whole rolls went with
 * the rolls, and this file goes with the generator.
 */
import '../../headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { generateAllLevels } from '../../worldsData.ts';
import { CRUMBLE_TILE_W } from '../../zones.ts';
import { layLocal, planBudget, rngFor } from '../pipeline.ts';
import { W7_CREATURES, W7_GEN2_STAGES, W7_MANIFEST, W7_NEW_LINES, W7_PROPS, W7_TIPS } from './w7.ts';
import { HALL, W7_GROUND_SECTIONS, W7_STAGE_ONLY, W7_THEME, W7_TILE_SECTIONS } from './w7Ground.ts';
import { W7_GAME_STAGES } from './w7Game.ts';
import { W7R_NEW_LINES } from './w7Rooms.ts';

const LEVELS = generateAllLevels();
const cfgOf = (id: string) => LEVELS.find((c) => c.id === id)!;
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;

test('the manifest: ids unique, every socket asks for something the world has, every section laid in its own space, tiles by the rules', () => {
  const ids = (xs: Array<{ id: string }>) => new Set(xs.map((x) => x.id)).size === xs.length;
  assert.ok(ids(W7_PROPS) && ids(W7_CREATURES) && ids(W7_GROUND_SECTIONS));
  assert.deepEqual([...W7_GAME_STAGES], [...W7_GEN2_STAGES]);
  const tags = new Set([...W7_PROPS.flatMap((p) => p.tags), ...W7_PROPS.map((p) => p.id)]);
  const creatures = new Set(W7_CREATURES.flatMap((c) => [c.id, ...(c.tags ?? [])]));
  const themes = new Set<string>(Object.values(W7_THEME));
  const taughtBy = new Set(W7_GROUND_SECTIONS.flatMap((s) => (s.teaches ? [s.teaches] : [])));
  for (const d of ['normal', 'easy'] as const) {
    const budget = planBudget(cfgOf('7-6'), W7_MANIFEST, d);
    for (const s of W7_GROUND_SECTIONS) {
      const L = layLocal(s, budget, rngFor(3));
      const keys = new Set(L.pieces.map((p) => p.key));
      for (const k of L.sockets) {
        assert.ok(keys.has(k.on), `${s.id}.${k.id} sits on a piece it has`);
        if (k.role === 'prop') assert.ok(k.allow!.some((a) => tags.has(a)), `${s.id}.${k.id}`);
        if (k.role === 'enemy') assert.ok(k.allow!.length && k.allow!.every((a) => creatures.has(a)), `${s.id}.${k.id}`);
        if (k.role === 'tip') assert.ok(W7_TIPS[k.allow![0]], `${s.id}.${k.id}: Pokey has a line for ${k.allow![0]}`);
        // (nothing stands on a tile: no animal, no flag, no relic)
        if (k.role !== 'pickup') assert.ok(!L.pieces.find((p) => p.key === k.on)?.crumble, `${s.id}.${k.id} stands on a tile`);
      }
      for (const m of s.uses ?? []) if (themes.has(m)) assert.ok(taughtBy.has(m), `${s.id} uses ${m}, which no gate opens`);
      assert.ok(L.width >= 600 && L.width <= 1800, `${s.id}: ${L.width} px`);
      if (!L.mirrored) assert.ok(Math.abs(L.exit.y - s.exitDy) <= 25, `${s.id}: exitDy ${s.exitDy}, laid ${L.exit.y}`);
      if (s.exitDy !== 0) assert.equal(s.mirrorable, false, s.id);
      // the tiles: a tile's width, never main, over a hall HALL.depth down whose floor runs under them all, never mirrored
      const tiles = L.pieces.filter((p) => p.crumble);
      if (tiles.length) {
        assert.ok(W7_TILE_SECTIONS.includes(s.id) && !s.mirrorable && (s.uses ?? []).concat(s.teaches ?? []).includes('crumble'), s.id);
        for (const t of tiles) {
          assert.equal(t.w, CRUMBLE_TILE_W, `${s.id}.${t.key}`);
          assert.ok(!t.main, `${s.id}.${t.key} is on the main route`);
          const under = L.pieces.find((p) => p.key.endsWith('hall') && p.x <= t.x + 1 && p.x + p.w >= t.x + t.w - 1);
          assert.ok(under && under.y - (t.y + t.h) >= 80 && t.h === 40, `${s.id}.${t.key}: no hall walked under it (${under ? under.y - t.y : 'none'})`);
        }
      }
    }
  }
  assert.ok(W7_GROUND_SECTIONS.length >= 30, `${W7_GROUND_SECTIONS.length} sections`);
  assert.equal(HALL.step * 2, HALL.depth);
  // (the chasms are deep on Normal, soft on Easy: the pipeline's rule; the halls under the tiles are floors, never pits)
  assert.equal(W7_MANIFEST.pit, 'void');
  for (const id of Object.keys(W7_STAGE_ONLY)) assert.ok(W7_GROUND_SECTIONS.some((s) => s.id === id), id);
  // (Pokey's lines: under 10 words, his own: Dot is gone in World 7)
  for (const l of [...W7_NEW_LINES, ...W7R_NEW_LINES]) assert.ok(words(l) < 10 && !/\bDot\b|Pokey/.test(l), l);
});
