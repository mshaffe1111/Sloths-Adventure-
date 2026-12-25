/** 8-8 "LIGHT SLEEPERS" in its place in the game (direct/level88.ts, world8.ts; ENG-W6LIGHTS, 12-25) */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { FIND_88, level88Layout, SLY_88, TWINS_88 } from './direct/level88.ts';
import { NIGHT_TREE_TOY } from './direct/nightTreeHarness.ts';
import { DIRECT_LEVELS, directStage } from './direct/registry.ts';
import type { NightTreePiece } from './pieces/nightTreePiece.ts';
import { DOT_HINTS } from './finds.ts';
import { generateAllLevels } from './worldsData.ts';
import { STAGE_PLAN } from './stagePlan.ts';

const cfg = generateAllLevels().find((l) => l.id === '8-8')!, words = (s: string) => s.replace(/\u00a0/g, ' ').split(/\s+/).length;
test('8-8 is this level, both settings: no door, the album in it, its own name on the map and in the hint', () => {
  assert.ok(DIRECT_LEVELS['8-8']); for (const set of ['normal', 'easy'] as const) { const st = directStage(cfg, set)!; assert.ok(st.endsSelf && st.nightTree?.next?.next && !st.nightTree.next.next.next); assert.deepEqual(st.collectibles.filter((c) => c.type === 'find').map((c) => c.findId), [FIND_88]); assert.equal(st.enemies.length, 0, 'nobody in it hurts him'); assert.ok(st.collectibles.filter((c) => c.type === 'flower').every((c) => c.hidden && !c.collected)); }
  const row = STAGE_PLAN[8][7]; assert.equal(row.name, 'Light Sleepers'); assert.ok(DOT_HINTS[FIND_88].startsWith(`${row.name}.`)); assert.ok(words(row.desc!) <= 10 && words(row.end!) <= 7 && words(SLY_88) <= 8 && words(TWINS_88) <= 8);
});
test('IT ENDS BY ITSELF: he sleeps in the last of its trees, a while of nothing but that; not before, and not in the trees before it', () => {
  const r = chairToy(NIGHT_TREE_TOY, level88Layout, 'normal'), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'nightTree') as unknown as NightTreePiece, on = () => (P as unknown as { onward(p: unknown): void }).onward(e.player), e = r.e as unknown as { exitTotemReached: boolean; player: unknown };
  const all = () => { const T = P.tree; T.beasts.forEach((b, i) => { const h = T.hollows[i % (T.hollows.length - 1)]; Object.assign(b, { mode: 'bed', hollow: T.hollows.indexOf(h), x: h.x, y: h.y, up: -1 }); h.full ??= i; }); };
  assert.equal(P.far(), 0); P.tree.him.bed = 99; assert.ok(!P.ends(), 'the small tree'); P.tree.him.bed = -1; on(); assert.ok(P.far() > 0 && P.far() < 0.3); on(); assert.ok(!P.tree.r.next);
  all(); let f = 0; for (; f < 60 * 30 && P.tree.him.bed <= 0; f++) r.frame({}); assert.ok(P.tree.him.bed > 0 && !e.exitTotemReached, 'he lies down'); assert.equal(P.far(), 1); assert.ok(P.music()!.lullaby && P.music()!.full === 0); for (f = 0; f < 20 * 30 && !P.ends(); f++) r.frame({}); assert.ok(P.ends() && f / 30 > 3 && f / 30 < 8, `${f / 30} s`);
  assert.ok(P.dotOut(), 'she sits over his bed, and there is no second one');
});
