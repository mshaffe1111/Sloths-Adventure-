/**
 * 3-2's W, the drop into the fern (reference/design/3-2.md :37 beat 7, 'Wm1&>:#dark:&ocelot*1'; the lead's standing ruling: the fern
 * hide, w3-props#fern): on EVERY roll of 3-2's REAL row (level.md rule 23: buildStage on DRAFT_TABLE '3-2' kit 'w3-32', never a toy),
 * seeds 1-8 on both settings, the twist node is served by one of 3-2's own fern climbs ('w3-prowl-climb*-fern-3-2', kitLib32's only
 * twists, w3.ts climbFern32), its hide socket lays the fern ('w3-hide-fern', nodeAsks.ts FILL_LETTER m = a prop tagged 'hide') as a
 * watcher.ts Bush of kind 'grotto' 170 px wide, whole on W's own prowl floor (the foot), on the entry's side of the vine he leaves by
 * (rule 27: read from the BUILT stage), and no roll names W's ask 'no hide laid'.
 * PLANT (reference/qa-reports/KIT-W3b/box8/plant-nofern.txt): climbFern32 without its hide socket -> no fern on any roll -> red.
 *   npx tsx --test src/game/gen2/worlds/w3Fern32.test.ts
 */
import '../../headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { STAGE_32, W3_STILL32 } from './w3.ts';

if (readied !== STAGE_32) readyDraft(STAGE_32);
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
const FERN = 'w3-hide-fern';

test("W3_STILL32's fern is the grotto fern, 170 px wide (taller than Pokey: w3FernHeight(170) 105 px > 89.1 px)", () => {
  assert.deepEqual(W3_STILL32[FERN], { role: 'hide', bush: 'grotto', w: 170, minApart: 260 });
});

test("on every roll of 3-2's real row, both settings, W lays its grotto fern whole on its own prowl floor, before the vine he leaves by", () => {
  const misses: string[] = [], lines: string[] = [];
  for (const seed of SEEDS) for (const d of ['normal', 'easy'] as const) {
    let st: any;
    try { st = buildStage(STAGE_32, seed, d); } catch (e) { misses.push(`${d} ${seed}: the roll threw: ${(e as Error).message.slice(0, 160)}`); continue; }
    const nodes = st.gen2.graph.nodes as any[], secs = st.gen2.sections as any[], fills = st.gen2.fills as any[];
    const w = nodes.filter((n) => n.job === 'twist');
    if (w.length !== 1) { misses.push(`${d} ${seed}: ${w.length} twist nodes (ARC_32 has one, W)`); continue; }
    const ws = secs.filter((s) => s.node === w[0].id);
    if (ws.length !== 1 || !/^w3-prowl-climb.*-fern-3-2$/.test(ws[0].template)) { misses.push(`${d} ${seed}: W is served by ${ws.map((s) => s.template).join('+') || 'nothing'}`); continue; }
    const sec = ws[0];
    const ferns = fills.filter((f) => f.role === 'prop' && f.what === FERN && f.section === sec.uid);
    const bushes = ((st.proto?.bushes ?? []) as any[]).filter((b) => b.kind === 'grotto' && ferns.some((f) => Math.abs(b.x + b.w / 2 - f.x) <= 1));
    const asks = ((st.gen2.errors ?? []) as string[]).filter((e) => /no hide laid/.test(e));
    if (asks.length) misses.push(`${d} ${seed}: ${asks[0]}`);
    if (ferns.length !== 1 || bushes.length !== 1) { misses.push(`${d} ${seed}: W lays ${ferns.length} fern fills and ${bushes.length} grotto bushes (want 1 and 1)`); continue; }
    const b = bushes[0], mid = b.x + b.w / 2;
    // (W's prowl floor, read from the BUILT stage: the platform in W's span whose top the fern stands on; the vine he leaves by, W's)
    const foot = (st.platforms as any[]).find((p) => p.x >= sec.x0 - 1 && p.x + p.width <= sec.x1 + 1 && Math.abs(p.y - b.y) <= 4 && p.x <= mid && mid <= p.x + p.width);
    const vine = ((st.vines ?? []) as any[]).find((v) => v.x >= sec.x0 && v.x <= sec.x1);
    lines.push(`${d} ${seed}: ${sec.template} fern ${b.x}..${b.x + b.w} y ${b.y}; foot ${foot?.x}..${foot ? foot.x + foot.width : '?'} y ${foot?.y}; vine x ${vine?.x}`);
    if (b.w !== 170) misses.push(`${d} ${seed}: the fern is ${b.w} px wide`);
    if (!foot || b.x < foot.x || b.x + b.w > foot.x + foot.width || Math.abs(b.y - foot.y) > 40) misses.push(`${d} ${seed}: the fern (${b.x}..${b.x + b.w}, y ${b.y}) is not whole on W's foot`);
    if (!vine || !(mid < vine.x)) misses.push(`${d} ${seed}: the fern's middle ${mid} is not before the vine he leaves by (${vine?.x})`);
  }
  console.log(lines.join('\n'));
  assert.deepEqual(misses, [], misses.join('\n'));
});
