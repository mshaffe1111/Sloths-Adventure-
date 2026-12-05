// ENG-LINE31-j (R-165.670, the lead's ruling (ii), 12-02): a down tower's thorn hollow. 3-1 seed 1 Normal (the thorn toy, w3Thorns.test.ts:57)
// laid its bed 760-846 @1275 under lips 846-1099 @927 and 537-760 @1121: the higher lip's end dropped 348 px into it, past TOWER.see (300),
// so towerCatches owed that end a catch, and rule 2's bridge off the far lip (catch 71, 760-912 @1121) ran across the whole hollow: the
// bed the design lays as the hazard was roofed, and its drop read 'floor 1121' (dropsOf), never the heart it is.
//   (1) no catch rule lays wood in a hurt bed's column (the bed's x, from its gap's higher lip down to the bed: towerCatches' keepOut);
//   (2) a down tower lays the bed within TOWER.see of its HIGHER lip, so the fall into thorns is always in view (D46: no blind fall).
//   npx tsx --test src/game/gen2/towerBeds.test.ts
import test from 'node:test';
import assert from 'node:assert/strict';
import '../headlessDom.ts';
import type { Platform } from '../types.ts';
import { TOWER, towerCatches, TowerRefusal } from './tower.ts';

const br = (id: number, x0: number, x1: number, y: number, pit?: 'hurt'): Platform => ({ id, x: x0, y, width: x1 - x0, height: 24, type: 'solid', style: 'branch', ...(pit ? { pit } : {}) }) as Platform;
const roofs = (cs: ReadonlyArray<{ x: number; y: number; w: number }>, bed: Platform, top: number) =>
  cs.filter((c) => c.x < bed.x + bed.width && c.x + c.w > bed.x && c.y >= top && c.y < bed.y).map((c) => `${Math.round(c.x)}-${Math.round(c.x + c.w)} @${Math.round(c.y)}`);

test('(1) no catch roofs a hurt bed: its column, from the gap\'s higher lip down to the bed, is kept out of every catch rule', () => {
  // (3-1 seed 1's hollow, as built: the higher lip, the far lip, the bed and its bare shelves, a branch below; the gap over the bed at the
  // higher lip's y. PLANTED RED on 1e7c13fae: bed @1275 (348 px under the higher lip) was laid a catch 760-912 @1121 across its column)
  const lay = (bedY: number) => {
    const bed = br(6, 760, 846, bedY, 'hurt');
    const P = [br(3, 846, 1099, 927), br(4, 537, 760, 1121), br(5, 326, 528, 1305), bed, br(7, 720, 760, bedY), br(8, 846, 886, bedY)];
    return { bed, cs: () => towerCatches('down', P, [], 1871, 1280, [{ x0: 760, x1: 846, y: 927 }]) };
  };
  // (a bed out of view of its higher lip: the end's only catch would roof the thorns, so none is laid, and the guarantee refuses the roll
  // by name (the seed search rolls again); it never returns a lay that hides the hazard)
  const far = lay(1275);
  assert.throws(far.cs, (e: unknown) => e instanceof TowerRefusal && /a blind drop off the piece at x 846-1099, y 927: 348 px/.test(String(e)), 'a bed 348 px down was roofed, or refused for another miss');
  // (a bed in view of it (within TOWER.see): the lay holds, and nothing roofs it)
  const near = lay(927 + TOWER.see);
  assert.deepEqual(roofs(near.cs(), near.bed, 927), [], 'a bed in view: catches roof the thorns');
});

test('(2) a down tower lays its thorn bed within TOWER.see of its HIGHER lip, under its lower lip (the fall into it is in view)', async () => {
  // (3-1 is LISTED: built roll by number, the one helper every listed-3-1 test uses (tools/engine/byNumber.ts); its draft row is gone)
  const { rollByNumber } = await import('../../../tools/engine/byNumber.ts');
  const { generateAllLevels } = await import('../worldsData.ts');
  const { buildGen2Stage } = await import('./pipeline.ts');
  const { LISTED } = await import('./listed.ts');
  const { W3_DOWN } = await import('./worlds/w3.ts');
  rollByNumber('3-1');
  const cfg = { ...generateAllLevels().find((c) => c.id === '3-1' && !c.secret)!, unlocked: true };
  const base = LISTED['3-1'].kit();
  const drops = W3_DOWN.find((s) => s.pieces.some((p) => p.key === 'b' && p.place.kind === 'jump'))!;
  const toy = { ...drops, id: 'w3-thorn-toy', maxPerStage: 1,
    pieces: drops.pieces.map((p) => (p.key === 'b' && p.place.kind === 'jump' ? { ...p, place: { ...p.place, hurt: true, gapPx: [80, 89] as [number, number] } } : p)) };
  const kit = { ...base, manifest: { ...base.manifest, sections: [...base.manifest.sections, toy] } };
  // (PLANTED RED on 1e7c13fae: seed 1 Normal's bed 348 px under its higher lip; seeds 2 and 3 lay theirs 272 and 278 under: green either way)
  let beds = 0;
  for (const d of ['normal', 'easy'] as const) for (const seed of [1, 2, 3]) {
    const st = buildGen2Stage({ config: cfg, kit, seed, difficulty: d });
    for (const h of st.platforms.filter((p) => p.pit === 'hurt')) {
      // (a LIP of the bed: a solid whose edge meets the bed's edge, ABOVE it and within TOWER.see (the rule this test names); the lead's ruling
      //  12-03 (READY-31-a): with no height bound the finder counted ledges 1,553 / 5,443 px up the listed tower whose edges happen to line up)
      // (ENG-31FIX 12-05: ONE lip a side, the NEAREST such solid over the bed on its left and on its right. Counted as "every solid whose
      //  edge lines up", the finder took a third: on Easy 2 the lay's run x 47-1113 at y 2571, 126 px over the lips at y 2697, has a seam at
      //  x 536, one px off the bed's right edge (535). A seam in wood over the lips is no lip; both sides must still hold one)
      const meets = st.platforms.filter((q) => q !== h && q.type === 'solid' && q.y < h.y - 30 && h.y - q.y <= TOWER.see);
      const nearest = (qs: typeof meets) => [...qs].sort((a, b) => b.y - a.y)[0];
      const lips = [nearest(meets.filter((q) => Math.abs(q.x + q.width - h.x) < 3)), nearest(meets.filter((q) => Math.abs(q.x - (h.x + h.width)) < 3))].filter(Boolean);
      assert.equal(lips.length, 2, `${d} ${seed}: the bed at x ${h.x} has a lip on each side: ${JSON.stringify(lips.map((q) => [q.x, q.width, q.y]))}`);
      const hi = Math.min(...lips.map((q) => q.y)), lo = Math.max(...lips.map((q) => q.y));
      beds++;
      assert.ok(h.y - hi <= TOWER.see, `${d} ${seed}: the bed at x ${h.x}..${h.x + h.width} @${h.y} lies ${h.y - hi} px under its higher lip @${hi} (in view: within ${TOWER.see})`);
      assert.ok(h.y > lo, `${d} ${seed}: the bed @${h.y} is not under its lower lip @${lo}`);
      // (and nothing roofs it: (1) on the built stage)
      assert.deepEqual(roofs(st.platforms.filter((q) => q !== h && q.type === 'solid').map((q) => ({ x: q.x, y: q.y, w: q.width })), h, hi + 1), [], `${d} ${seed}: wood roofs the bed`);
    }
  }
  assert.ok(beds >= 6, `only ${beds} beds across the 6 toy rolls`);
});

// ENG-THORN (12-04). The list builder's finish probe refused 12 of the first 29 listed 3-1 seeds on Easy, 'no way to the exit', all on
// one spot: the right lip of the thorn storey's second bed. Easy's run-on carried the 40 px lip to the wall under the turn's vine; the
// vine stopped on it; he climbed down onto it with the bed on one side and the wall on the other. The hole in the tower's own rule:
test('(3) a hurt bed is no wood he walks: a turn\'s catch level with a bed, the wall at its other end, hands him nowhere; with a free end it hands him on', async () => {
  const { handOn, towerHandOns } = await import('./tower.ts');
  // (seed 14 Easy as built on 8ff568bf: the storey's last bank 887-1131 @2688, the bed 785-887 @2846 with its left lip, the lip run on
  //  to the wall 887-1245 @2846, the next storey wall to wall @3127; the turn's vine at x 1157 from 2688 to 3127)
  const bank = { ...br(19, 887, 1131, 2688), height: 90 }, bed = br(23, 785, 887, 2846, 'hurt'), lipL = br(24, 745, 785, 2846), storey = br(27, 0, 1280, 3127);
  const pocket = [bank, bed, lipL, br(25, 887, 1245, 2846), storey];
  // (PLANTED RED on 8ff568bf: 'ok': the run was read across the bed, 745-1245, and its left end drops onto the storey)
  assert.equal(handOn(pocket, 887, 1245, 2846, 3127, 1280).state, 'past', 'a catch between a hurt bed and the wall was read as handing him on');
  assert.equal(towerHandOns([{ x: 1157, from: 2688, to: 3127 }], pocket, 1280).length, 1, 'the turn whose vine stops on it is not named');
  // (the lay as it should be: the lip left 40 px wide, a catch of the tower's own under the vine with a free end)
  const open = [bank, bed, lipL, br(25, 887, 927, 2846), br(83, 1000, 1244, 2846), storey];
  assert.equal(handOn(open, 1000, 1244, 2846, 3127, 1280).state, 'ok');
  assert.deepEqual(towerHandOns([{ x: 1157, from: 2688, to: 3127 }], open, 1280), []);
});
