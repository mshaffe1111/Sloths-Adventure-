/**
 * 3-1's REAL row carries 3-1.md's node string (KIT-W3a box n, the lead's ruling (1); level.md rule 23: R1 is read from the real row, never
 * a probe config). The string is read from the design doc itself (reference/design/3-1.md "THE NODE STRING", origin/t-design-31-32
 * 98a419dd9), so a row whose string drifts from the design goes red. PLANT (box n, reference/qa-reports/KIT-W3a/boxn/): ARC_31 changed
 * by one token -> tests 1 and 2 red.
 */
import '../../headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildListed, listedEntries } from '../../../../tools/engine/libstage.ts';
import { LISTED } from '../listed.ts';
import { parseCode } from '../nodeCode.ts';
import { stageRow } from './stageTable.ts';
import { STAGE_31 } from './w3.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const DOC = fs.readFileSync(path.join(ROOT, 'reference/design/3-1.md'), 'utf8');
/** the design's string: the backticked code after the bold "THE NODE STRING (...):**" label (the label's own backticks name the sim) */
const DESIGN = /THE NODE STRING[^\n]*?:\*\*\s*`([^`]+)`/.exec(DOC)?.[1] ?? '';

test("3-1.md names its node string (the test's source)", () => {
  assert.ok(DESIGN.startsWith('A ') && DESIGN.endsWith(' E'), `no node string read from 3-1.md: '${DESIGN}'`);
});

test("3-1's listed row lays its kit's graph, and that graph is 3-1.md's string word for word, with 3-1's brief", () => {
  const row = stageRow(STAGE_31);
  assert.equal(row?.kit, 'w3-31', "3-1's listed row names its own kit");
  const G = LISTED[STAGE_31].kit().manifest.graphs;
  assert.ok(G, "3-1's kit carries graphs");
  assert.deepEqual(G.list.map((g) => g.code), [DESIGN], "3-1's ONE graph is the design's string");
  assert.ok(G.briefs[STAGE_31], "3-1's brief is keyed by its stage id");
  assert.deepEqual(G.briefs[STAGE_31].teaches, ['still'], '3-1 teaches the stillness');
});

test('every roll of the real row records the design string as its plan: the same 14 beats in order, job and content as asked', () => {
  const asked = parseCode(DESIGN);
  // (KIT-W3a-am, the lead's ruling (A)(i): the list's first 2 entries (the rolls Play plays), both settings; were raw seeds 1-2; the bar unchanged)
  for (const { i, seed } of listedEntries(STAGE_31, 2)) for (const d of ['normal', 'easy'] as const) {
    const st = buildListed(STAGE_31, i, d);
    const laid = String(st.gen2?.codeString ?? '');
    assert.ok(laid, `${d} ${seed}: gen2.codeString is empty (the row laid no node string)`);
    const got = parseCode(laid);
    assert.deepEqual(got.map((t) => t.job), asked.map((t) => t.job), `${d} ${seed}: the beats' jobs in order (laid '${laid}')`);
  }
});

// (KIT-W3a box n, the lead's ruling (3): the teach node Tg1 holds ONE section, the one cap-1 'still' teach brick, as the
// shipped rows' teach nodes do (kitLib31's chunkSeconds, World 2's 60: pipeline.ts :738-749). PLANT: chunkSeconds dropped -> the node
// fills by clock and asks two slots of the cap-1 brick: 'pool short at slot 3/4 (n2 teach ...)' -> red (boxn/plant-teach31.txt)).
// THE PIN MOVED (KIT-W3a box aa, R-165.623, the lead's ruling 11-29 7:39 PM ET on box z): the brick is 3-1's own copy, w3StillDark31
// ('w3-still-dark-3-1', the shared brick plus 3-1.teach.drop's socket), which takes the shared one's place in kitLib31's pool only)
test("3-1's teach node holds one section, the still teach brick, and the pool never runs short on it", () => {
  // (KIT-W3a-am, the lead's ruling (A)(i): the list's first 2 entries (the rolls Play plays), both settings; were raw seeds 1-2; the bar unchanged)
  for (const { i, seed } of listedEntries(STAGE_31, 2)) for (const d of ['normal', 'easy'] as const) {
    const st = buildListed(STAGE_31, i, d);
    const errs = (st.gen2?.errors ?? []).filter((e: string) => /teach/.test(e) && /pool short/.test(e));
    assert.deepEqual(errs, [], `${d} ${seed}: the teach node ran short`);
    const teach = st.gen2?.graph.nodes.find((n: { id: string; job?: string }) => n.job === 'teach') as { id: string } | undefined;
    assert.ok(teach, `${d} ${seed}: a teach node`);
    const slots = st.gen2!.plan.filter((p: { node?: string }) => p.node === teach.id);
    assert.deepEqual(slots.map((p: { template: string }) => p.template), ['w3-still-dark-3-1'], `${d} ${seed}: the teach node's sections`);
  }
});

// (KIT-W3a box p, the lead's rulings 11-28: 3-1's own GROUND bricks, W3_31_GROUND. The TEST node Xg1> holds w3-31-thorn-gaps (box o, its
// gaps plain until R-165.604 (a)) and the COMBINE node Cg1> holds w3-31-shaft-drops, and neither node runs short of ground.
// PLANTS (reference/qa-reports/KIT-W3a/boxo/plant-a-dropped.txt, boxp/plant-c-dropped.txt): a brick dropped from W3_31_GROUND ->
// 'pool short (n# test|combine: ... no g section)' -> red)
test("3-1's test and combine nodes each hold their own ground brick, and neither runs short", () => {
  const want: Record<string, string> = { test: 'w3-31-thorn-gaps', combine: 'w3-31-shaft-drops' };
  // (KIT-W3a-am, the lead's ruling (A)(i): the list's first 2 entries (the rolls Play plays), both settings; were raw seeds 1-2; the bar unchanged)
  for (const { i, seed } of listedEntries(STAGE_31, 2)) for (const d of ['normal', 'easy'] as const) {
    const st = buildListed(STAGE_31, i, d);
    for (const [job, id] of Object.entries(want)) {
      const errs = (st.gen2?.errors ?? []).filter((e: string) => new RegExp(`n\\d+ ${job}:`).test(e) && /pool short/.test(e));
      assert.deepEqual(errs, [], `${d} ${seed}: the ${job} node ran short`);
      const node = st.gen2?.graph.nodes.find((n: { id: string; job?: string }) => n.job === job) as { id: string } | undefined;
      assert.ok(node, `${d} ${seed}: a ${job} node`);
      const slots = st.gen2!.plan.filter((p: { node?: string }) => p.node === node.id);
      assert.deepEqual(slots.map((p: { template: string }) => p.template), [id], `${d} ${seed}: the ${job} node's sections`);
    }
  }
});

// (KIT-W3a box r, the lead's ruling (b) 11-28: the COMBINE node Cg1>:#dark@puff is 'g' in every slot (pipeline.ts:752), so it lays ITS
// OWN puff: w3-31-shaft-drops' spore zone on its last bank, and the last drop's landing takes the puff's clocked light (gen2/dark.ts,
// spore.ts puffAt). PLANT (reference/qa-reports/KIT-W3a/boxr/): the zone dropped -> the C node's 'hazard #dark@puff' line and no clocked
// light -> red)
test("3-1's combine node lays its own spore puff, and the puff lights its last landing", () => {
  // (KIT-W3a-am, the lead's ruling (A)(i): the list's first 2 entries (the rolls Play plays), both settings; were raw seeds 1-2; the bar unchanged)
  for (const { i, seed } of listedEntries(STAGE_31, 2)) for (const d of ['normal', 'easy'] as const) {
    const st = buildListed(STAGE_31, i, d);
    const errs = (st.gen2?.errors ?? []).filter((e: string) => /"C[^"]*": hazard #dark@puff/.test(e));
    assert.deepEqual(errs, [], `${d} ${seed}: the combine node's @puff ask is served`);
    const zones = (st as { zones?: Array<{ kind: string; x0: number; x1: number; lights?: Array<{ x: number; clock?: unknown }> }> }).zones ?? [];
    const puffs = zones.filter((z) => z.kind === 'spore');
    assert.ok(puffs.length, `${d} ${seed}: a spore puff is laid`);
    const lit = zones.filter((z) => z.kind === 'dark').flatMap((z) => z.lights ?? []).filter((l) => l.clock && puffs.some((p) => l.x >= p.x0 && l.x <= p.x1));
    assert.ok(lit.length, `${d} ${seed}: a landing takes the puff's clocked light`);
  }
});
