/**
 * 3-1's beats lay what its design asks (KIT-W3a box ac, the design check of TAIL-31-a's first look, origin/t-tail-31a 529bd0e8f): on
 * EVERY roll of the REAL row (level.md rule 23: buildStage, never a toy), seeds 1-8 on both settings (R1's 16 rolls), read from the BUILT
 * stage (rule 27):
 *   beat 2 'D_' (reference/design/3-1.md:24): "Three shelves down a wall, 160-200 px each, every one soft" -> w3-31-soft-shelves, its
 *     storey built as four shelves stepping down 160-200 px each (built platform tops), no hurt hollow in it;
 *   beat 5 'Dc1_' (3-1.md:27): "A root curtain to climb down" -> a climb brick (a vine laid in it);
 *   beat 7 'Pb1<' (3-1.md:29): "A big springy cap" -> a bounce brick.
 * (Beat 3 'Pf1' (3-1.md:25, glowing caps always lit) is NOT held here: its shape, plain hops shelf to shelf, is w3-shelf-hops', but its
 *  look and light are not 3-1 data: the fungus shelf art is 'needs fix' in the World 3 inventory and World 3's lights all sleep. Named
 *  MISSING with its owners in KIT-W3a's REPORT.)
 * PLANT (reference/qa-reports/KIT-W3a/boxac/): kitLib31 without its no-descent copies -> beat 2 lays roots or a cap again -> red.
 *   npx tsx --test src/game/gen2/worlds/w3Beats31.test.ts
 */
import '../../headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { STAGE_31 } from './w3.ts';
import { w3SoftShelves31 } from './w3Soft31.ts';

type Plat = { x: number; y: number; width: number; pit?: string; kind?: string };
type Sec = { uid: string; node?: string; template: string; x0: number; x1: number };
type Leg = { entry: { y: number }; exit: { y: number } };

if (readied !== STAGE_31) readyDraft(STAGE_31);
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
const CLIMBS = ['w3-root-down', 'w3-two-roots'], BOUNCES = ['w3-cap-down', 'w3-cap-steps'];

test('w3-31-soft-shelves declares three walk-off drops of 160-200 px, none hurt, a descent of ground', () => {
  const drops = w3SoftShelves31.pieces.filter((p) => p.place.kind === 'jump');
  assert.equal(drops.length, 3, 'three drops');
  for (const p of drops) {
    const pl = p.place as { dyPx?: [number, number]; gapPx?: [number, number]; hurt?: boolean };
    assert.ok(pl.dyPx && pl.dyPx[0] >= 160 && pl.dyPx[1] <= 200, `${p.key}: drop ${JSON.stringify(pl.dyPx)} (want 160-200)`);
    assert.ok(pl.gapPx && pl.gapPx[1] <= 14, `${p.key}: across ${JSON.stringify(pl.gapPx)} (a walk-off lands)`);
    assert.ok(!pl.hurt, `${p.key}: soft, never hurt`);
  }
  assert.deepEqual([w3SoftShelves31.content, w3SoftShelves31.jobs], ['ground', ['descent']]);
});

test("on every roll of 3-1's real row, both settings, beats 2, 5 and 7 lay what 3-1.md asks (read from the built stage)", () => {
  const misses: string[] = [], lines: string[] = [];
  for (const seed of SEEDS) for (const d of ['normal', 'easy'] as const) {
    const st = buildStage(STAGE_31, seed, d) as unknown as { gen2: { sections: Sec[]; graph: { nodes: Array<{ id: string; job?: string }> }; tower?: { route?: { legs?: Leg[] } } }; platforms: Plat[]; proto?: { climbables?: unknown[] } };
    const secs = st.gen2.sections, nodes = st.gen2.graph.nodes, legs = st.gen2.tower?.route?.legs ?? [];
    const job = (s: Sec) => nodes.find((n) => n.id === s.node)?.job;
    const desc = secs.map((s, i) => ({ s, i })).filter((x) => job(x.s) === 'descent');
    const prac = secs.map((s, i) => ({ s, i })).filter((x) => job(x.s) === 'practise');
    const tag = `${d} ${seed}`;
    // beat 2: the first descent, right after the teach
    const b2 = desc[0];
    if (!b2 || b2.s.template !== w3SoftShelves31.id) { misses.push(`${tag}: beat 2 lays ${b2?.s.template} (want ${w3SoftShelves31.id})`); lines.push(`${tag}: b2 ${b2?.s.template}`); continue; }
    if (job(secs[b2.i - 1]) !== 'teach') misses.push(`${tag}: beat 2 is not right after the teach (before it: ${secs[b2.i - 1]?.template})`);
    const leg = legs[b2.i];
    const yTop = leg ? Math.min(leg.entry.y, leg.exit.y) - 40 : -Infinity, yBot = leg ? Math.max(leg.entry.y, leg.exit.y) + 200 : Infinity;
    const inSec = st.platforms.filter((p) => p.x >= b2.s.x0 - 1 && p.x + p.width <= b2.s.x1 + 1 && p.y >= yTop && p.y <= yBot);
    const hurt = inSec.filter((p) => p.pit === 'hurt');
    if (hurt.length) misses.push(`${tag}: beat 2 holds ${hurt.length} hurt hollow(s) (every shelf soft)`);
    const tops = [...new Set(inSec.filter((p) => !p.pit && p.width >= 150).map((p) => Math.round(p.y)))].sort((a, b) => a - b);
    const steps = tops.slice(1).map((y, k) => y - tops[k]);
    if (tops.length !== 4 || steps.some((s) => s < 160 || s > 200)) misses.push(`${tag}: beat 2 built shelf tops ${tops.join(',')} (want four, each 160-200 below the last; steps ${steps.join(',')})`);
    // beat 5: the second descent climbs; beat 7: the second practise bounces
    const b5 = desc[1], b7 = prac[1];
    if (!b5 || !CLIMBS.includes(b5.s.template)) misses.push(`${tag}: beat 5 lays ${b5?.s.template} (want a climb: ${CLIMBS.join('/')})`);
    if (!b7 || !BOUNCES.includes(b7.s.template)) misses.push(`${tag}: beat 7 lays ${b7?.s.template} (want a bounce: ${BOUNCES.join('/')})`);
    lines.push(`${tag}: b2 ${b2.s.template} tops ${tops.join(',')} steps ${steps.join(',')} hurt ${hurt.length}; b5 ${b5?.s.template}; b7 ${b7?.s.template}`);
  }
  console.log(`BEATS31 counts: ${SEEDS.length * 2} rolls, ${misses.length} misses\n  ${lines.join('\n  ')}`);
  assert.deepEqual(misses, [], misses.join('\n'));
});
