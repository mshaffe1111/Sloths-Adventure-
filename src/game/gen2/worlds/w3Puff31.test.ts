/**
 * 3-1's PUFF SHELVES, THE TOY (KIT-W3a box q; level.md rules 21, 23, 27: the brick proven on the REAL pipeline, read from the BUILT stage).
 * buildGen2Stage on the readied 3-1 draft with 3-1's REAL kit (w3.ts kitLib31, its whole pool, w3-31-puff-shelves in it) and a toy code
 * that asks the twist's '#dark@puff' as 3-1.md's string does ('Wf1>:#dark@puff'), with a floating test before it and a floating
 * signature after (checkCode's V4, V6; no ground test, so beat 4's thorn gaps are not dealt). Its deal read from the toy code itself.
 *   - the twist node holds w3-31-puff-shelves; no '@puff' or '#dark' refusal on it; two spore zones on its shelves, each its shelf's
 *     clocked light in the glowworms' dark (gen2/dark.ts glowZone), each patch off the rim he waits at (PUFF_SPAN_31);
 *   - its declared widest roll inside the down tower's bar (w3.ts W3_TOWER_WIDEST of the 1140 storey, Easy's pads counted);
 *   - PLANT: every spore brick (box y: W3_31_PUFF, the combine's, the signature puff's) dropped from the pool -> the twist's '#dark@puff' is refused 'no section in the pool lays @puff' (the real row's
 *     16/16 family before this brick, boxn/, boxo/).
 */
import '../../headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildGen2Stage } from '../pipeline.ts';
import { LISTED } from '../listed.ts';
import { parseCode } from '../nodeCode.ts';
import { TYPE_OF_LETTER } from '../nodeAsks.ts';
import { generateAllLevels } from '../../worldsData.ts';
import { TOWER } from '../tower.ts';
import { EASY_LANDING, type ContentType, type SectionTemplate, type WorldKit } from '../types.ts';
import type { Zone } from '../../zones.ts';
import { STAGE_31, W3_TOWER_WIDEST } from './w3.ts';
import { PUFF_SPAN_31, W3_31_PUFF, w3PuffShelves31 } from './w3Puff31.ts';

const CODE = 'A Tg1:#soft Xf1> R Wf1>:#dark@puff R Sf1_< E';
const SEEDS = [1, 2];
const BOTH = ['normal', 'easy'] as const;

/** 3-1's real kit with the toy code as its one graph (the brief 3-1's, its deal the toy code's); `plant` drops every spore brick */
function toyKit(plant = false): WorldKit {
  const k = LISTED[STAGE_31].kit(), G = k.manifest.graphs!;
  const deal: Partial<Record<ContentType, number>> = {};
  for (const t of parseCode(CODE)) {
    const ty = t.content ? TYPE_OF_LETTER[t.content] : undefined;
    if (ty) deal[ty] = (deal[ty] ?? 0) + 1;
  }
  // (box y, on the lead's order: the pool also holds the combine's and the signature puff's spore zones, so the plant drops EVERY section
  //  that lays one, read from the pool itself, not a list: the '@puff' ask must find none)
  const drop = new Set(plant ? k.manifest.sections.filter((t) => (t.zones ?? []).some((z) => z.kind === 'spore')).map((t) => t.id) : []);
  return { ...k, manifest: { ...k.manifest, sections: k.manifest.sections.filter((t) => !drop.has(t.id)), graphs: { ...G, list: [{ ...G.list[0], code: CODE }], briefs: { [STAGE_31]: { ...G.briefs[STAGE_31], deal } } } } };
}
const config = () => generateAllLevels().find((c) => c.id === STAGE_31 && !c.secret)!;
type Built = { zones?: Zone[]; platforms: Array<{ x: number; y: number; width: number }>; gen2: { errors?: string[]; codeString?: string; sections: Array<{ template: string; node: string }>; graph: { nodes: Array<{ id: string; job?: string }> } } };
const rolls = new Map<string, Built>();
function roll(seed: number, d: (typeof BOTH)[number], plant = false): Built {
  if (readied !== STAGE_31) readyDraft(STAGE_31);
  const key = `${plant}:${seed}:${d}`;
  if (!rolls.has(key)) rolls.set(key, buildGen2Stage({ config: config(), kit: toyKit(plant), seed, difficulty: d }) as unknown as Built);
  return rolls.get(key)!;
}
/** the built roll's twist node id (its graph's node with the job, as w3Row31.test reads the teach node) */
const twistNode = (st: Built) => st.gen2.graph.nodes.find((n) => n.job === 'twist')?.id ?? 'none';

test("the toy's twist node holds the puff shelves, and its '#dark@puff' is laid (no refusal on it)", () => {
  for (const seed of SEEDS) for (const d of BOTH) {
    const st = roll(seed, d);
    const at = st.gen2.sections.filter((s) => s.node === twistNode(st)).map((s) => s.template);
    assert.deepEqual(at, [w3PuffShelves31.id], `${d} ${seed}: the twist ${twistNode(st)} holds ${at.join(', ') || 'nothing'}`);
    const refused = (st.gen2.errors ?? []).filter((e) => e.includes(`node ${twistNode(st)} `) || /@puff/.test(e));
    assert.deepEqual(refused, [], `${d} ${seed}: the twist's ask refused`);
  }
});

test('each puff shelf carries its spore zone, the shelf is lit by the puff (a clocked light), and the patch is off the rim he waits at', () => {
  for (const seed of SEEDS) for (const d of BOTH) {
    const st = roll(seed, d);
    const spores = (st.zones ?? []).filter((z) => z.kind === 'spore');
    assert.equal(spores.length, 2, `${d} ${seed}: two puffs laid (${spores.length})`);
    const lights = (st.zones ?? []).filter((z) => z.kind === 'dark').flatMap((z) => z.lights ?? []);
    for (const p of spores) {
      const shelf = st.platforms.find((q) => Math.abs(q.y - p.baseY) <= 1 && p.x0 >= q.x - 1 && p.x1 <= q.x + q.width + 1);
      assert.ok(shelf, `${d} ${seed}: the puff ${p.x0}-${p.x1} at y ${p.baseY} stands on a shelf`);
      // (its patch PUFF_SPAN_31 of the shelf, mirrored or not: the far 30% of the shelf clear of the cloud)
      const clear = Math.max(p.x0 - shelf.x, shelf.x + shelf.width - p.x1);
      assert.ok(clear >= Math.floor((1 - PUFF_SPAN_31[1]) * shelf.width) - 1, `${d} ${seed}: the patch ${p.x0}-${p.x1} leaves its shelf's far end clear (${shelf.x}-${shelf.x + shelf.width})`);
      // (the rim he waits at, over the shelf: its stand 230 px+ above it, over the cloud's 220 px box)
      const rim = st.platforms.find((q) => q.y < p.baseY && p.baseY - q.y < 300 && (Math.abs(q.x + q.width - shelf.x) <= 24 || Math.abs(q.x - (shelf.x + shelf.width)) <= 24));
      assert.ok(rim && rim.y < p.top, `${d} ${seed}: the rim over the puff at ${p.x0}-${p.x1} stands above its cloud (rim y ${rim?.y}, cloud top ${p.top})`);
      const lit = lights.filter((l) => l.clock && l.x >= p.x0 - 1 && l.x <= p.x1 + 1 && l.y < p.baseY);
      assert.equal(lit.length, 1, `${d} ${seed}: the puff at ${p.x0}-${p.x1} is its landing's light (${lit.length} clocked lights over it)`);
    }
  }
});

/** a brick's widest roll as its template declares it (w3Tower.test's measure: widest widths and gap bands, Easy's pad on each landing) */
function declaredWidest(t: SectionTemplate): number {
  const at = new Map<string, { x: number; w: number }>();
  for (const pc of t.pieces) {
    const pl = pc.place;
    const w = (Array.isArray(pc.w) ? pc.w[1] : pc.w) + (pc.landing && pl.kind !== 'start' ? EASY_LANDING : 0);
    if (pl.kind === 'start') { at.set(pc.key, { x: 0, w }); continue; }
    assert.ok(pl.kind === 'jump' && pl.gapPx, `${t.id}: ${pc.key} is a ${pl.kind} with no pixel band`);
    const a = at.get(pl.after)!;
    at.set(pc.key, { x: a.x + a.w + pl.gapPx[1], w });
  }
  const ps = [...at.values()];
  return Math.max(...ps.map((p) => p.x + p.w)) - Math.min(...ps.map((p) => p.x));
}

test("the puff shelves declare their widest roll inside the down tower's bar, every piece 120 px+", () => {
  const bar = Math.floor(W3_TOWER_WIDEST * (TOWER.width - 2 * TOWER.wall));
  for (const t of W3_31_PUFF) {
    assert.ok(declaredWidest(t) <= bar, `${t.id} declares ${declaredWidest(t)} px, past the ${bar} px bar`);
    for (const pc of t.pieces) assert.ok((Array.isArray(pc.w) ? pc.w[0] : pc.w) >= 120, `${t.id}: ${pc.key} under 120 px`);
  }
});

test("PLANTED: the puff bricks dropped from 3-1's pool -> the twist's '#dark@puff' is refused by name", () => {
  for (const d of BOTH) {
    const errs = roll(SEEDS[0], d, true).gen2.errors ?? [];
    assert.ok(errs.some((e) => e.includes('hazard #dark@puff: no section in the pool lays @puff')), `${d}: no '@puff' refusal with the bricks dropped: ${errs.join(' | ')}`);
  }
});
