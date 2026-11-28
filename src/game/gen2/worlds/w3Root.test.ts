/**
 * w3Root.test — World 3's ROOT BRICKS (KIT-W3b box 3; ENG-ROOT's spec, its REPORT "THE ROOT BRICK SPEC"): 3-2's 'r' beats, each laid
 * by gen2 from the place `root` over a walkable floor. Each brick is read on its OWN TOY ROW (rootHarness.ts's toy stage on World 3's real
 * kit, R-165.599: a piece test reads a toy, never a live level's draft), 8 rolls x both settings:
 *   - laid: a root (Rope look 'root') whose whole length is over the brick's floor, 190 up on Normal and 170 on Easy;
 *   - THE WATCH RULE: every ocelot on the root's floor keeps patrolMinX - sight.ahead >= root.x0 and patrolMaxX + sight.ahead <= root.x1
 *     (the root starts and ends outside its watch). PLANTED RED: the bricks' Socket.patch bounds taken off -> a roll breaks it.
 */
import '../../headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildGen2Stage } from '../pipeline.ts';
import { rootCfg, rootKit } from '../rootHarness.ts';
import type { SectionTemplate, WorldKit } from '../types.ts';
import { W3_ROOTS, w3RootDen, w3RootLit, w3RootProwl } from './w3.ts';

const SIGHT = 240; // (World 3's ocelot, predators/world3.ts sight.ahead)
const FROM = [1, 6, 11, 16, 21, 26, 31, 36];

/** the toy row for one brick: rootHarness's kit with the brick in place of the harness's own row, on the toy's late phases (its feel
 *  lifted: the toy stage is no level of the game), its enemy sockets always filled (the toy has no node code to ask for them) */
function toyKit(b: SectionTemplate, strip = false): WorldKit {
  const row: SectionTemplate = { ...b, feel: undefined, phases: ['ten', 'ketsu'], maxPerStage: 1,
    sockets: b.sockets.map((k) => (k.role === 'enemy' ? { ...k, chance: 1, ...(strip ? { patch: undefined } : {}) } : k)) };
  return { ...rootKit, manifest: { ...rootKit.manifest, sections: [...rootKit.manifest.sections.filter((s) => s.id !== 'toy-root-row'), row] } };
}

/** the first roll from `from` on that lays the brick whole (no errors, a root, an ocelot); a roll the toy's small graph cannot fill (it
 *  throws 'no section fits' by name) is skipped, the audit's raw.ts way */
function rootBuilt(difficulty: 'normal' | 'easy', K: WorldKit, from: number) {
  for (let seed = from; seed < from + 200; seed++) {
    let st;
    try { st = buildGen2Stage({ config: rootCfg, kit: K, seed, difficulty }); } catch { continue; }
    if (!st.gen2.errors?.length && st.ropes?.some((r) => r.look === 'root') && st.enemies.some((e) => e.type === 'ocelot')) return { st, seed };
  }
  throw new Error(`no roll lays the brick (${difficulty}, from ${from})`);
}

/** every watch-rule break on one brick's toy row, 8 rolls x both settings */
function breaks(b: SectionTemplate, strip = false): string[] {
  return (['normal', 'easy'] as const).flatMap((difficulty) => FROM.flatMap((from) => {
    const { st, seed } = rootBuilt(difficulty, toyKit(b, strip), from);
    return st.ropes!.filter((r) => r.look === 'root').flatMap((root) => st.enemies
      .filter((e) => e.type === 'ocelot' && Math.abs(e.y - root.g0) < 40 && e.patrolMinX < root.x1 && e.patrolMaxX > root.x0)
      .filter((e) => e.patrolMinX - SIGHT < root.x0 || e.patrolMaxX + SIGHT > root.x1)
      .map((e) => `${b.id} ${difficulty[0]}${seed}: patrol ${e.patrolMinX}..${e.patrolMaxX}, root ${root.x0}..${root.x1}`));
  }));
}

test("the root bricks: World 3's level stages only, content 'rope', a root over the brick's own floor, the ocelot sockets bounded", () => {
  for (const b of W3_ROOTS) {
    assert.equal(b.content, 'rope', b.id);
    assert.ok(b.feel?.includes('3-2') && !b.feel.includes('3-1'), `${b.id}: 3-2's, never 3-1's`);
    const root = b.pieces.find((p) => p.place.kind === 'root')!;
    assert.ok(root && root.place.kind === 'root' && root.place.on === 'floor', `${b.id}: a root on its floor`);
    assert.ok(b.sockets.filter((k) => k.role === 'enemy').every((k) => k.patch), `${b.id}: every ocelot held to its patch`);
    // (the first of a kind is safe, level.md rule 7: the teach root has nothing below it; a root with an ocelot is never a teach)
    if (b.jobs?.includes('teach')) assert.equal(b.sockets.filter((k) => k.role === 'enemy').length, 0, `${b.id}: a teach with an ocelot`);
  }
});

// (how many ocelots stand is the node's ask, '&ocelot*N', counted on 3-2's own roll; the toy's threat budget stands fewer)
test('laid on its toy row: the root over the floor, 190 up on Normal and 170 on Easy, an ocelot of the brick on that floor', () => {
  for (const b of [w3RootProwl, w3RootLit, w3RootDen]) {
    for (const difficulty of ['normal', 'easy'] as const) {
      const { st, seed } = rootBuilt(difficulty, toyKit(b), 1);
      const root = st.ropes!.find((r) => r.look === 'root')!;
      assert.equal(Math.round(root.g0 - root.y), difficulty === 'normal' ? 190 : 170, `${b.id} ${difficulty} ${seed}: the root's height`);
      const under = st.enemies.filter((e) => e.type === 'ocelot' && Math.abs(e.y - root.g0) < 40 && e.patrolMinX < root.x1 && e.patrolMaxX > root.x0);
      assert.ok(under.length >= 1, `${b.id} ${difficulty} ${seed}: an ocelot under the root`);
    }
  }
});

test('THE WATCH RULE on every root brick with an ocelot, 8 rolls x both settings; PLANT the patch bounds taken off -> red', () => {
  for (const b of [w3RootProwl, w3RootLit, w3RootDen]) {
    assert.deepEqual(breaks(b), [], b.id);
    assert.ok(breaks(b, true).length > 0, `${b.id}: unbound, an ocelot patrols past the root's ends`);
  }
});
