/**
 * 3-2's REAL row carries 3-2.md's node string (KIT-W3b box 4; level.md rule 23: R1 is read from the real row, never a probe config), with
 * the lead's ruling (2) of 11-28 (reference/STATE.md: THE KEEPER HOLDS) on n2: the design's 'Tr1<:#soft' reads 'Tr1<' on the row. The
 * string is read from the design doc itself (reference/design/3-2.md "THE NODE STRING", origin/t-design-31-32 98a419dd9), so a row
 * whose string drifts from the design (past the one ruled token) goes red. The LENGTH is the design's by count (kitLib32 chunkSeconds):
 * every node one section. PLANTS (reference/qa-reports/KIT-W3b/box4/): ARC_32 changed by one token -> tests 2 and 3 red; chunkSeconds
 * dropped -> test 4 red.
 */
import '../../headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { LISTED } from '../listed.ts';
import { parseCode } from '../nodeCode.ts';
import { draftRow } from './stageTable.ts';
import { STAGE_32 } from './w3.ts';

if (readied !== STAGE_32) readyDraft(STAGE_32);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const DOC_PATH = path.join(ROOT, 'reference/design/3-2.md');
/** the design's string: the backticked code after the bold "THE NODE STRING (...):**" label; the doc lives on t-design-31-32 until
 *  that lands, so the test reads the ruled string below when the doc is not in the tree (and holds it to the doc when it is) */
const DOC = fs.existsSync(DOC_PATH) ? fs.readFileSync(DOC_PATH, 'utf8') : '';
const DESIGN_DOC = /THE NODE STRING[^\n]*?:\*\*\s*`([^`]+)`/.exec(DOC)?.[1] ?? '';
/** the design's string as written (3-2.md:43, 98a419dd9), and the one token the lead ruled (2): n2 loses ':#soft' */
const DESIGN_AS_WRITTEN = 'A Tr1<:#soft Pg1> Pr1<:#dark Pc1> Xr1&<:#dark:&ocelot*1 R Pf1< Wm1&>:#dark:&ocelot*1 R Pg1&<:&ocelot*1 Cr1&>:#dark:&ocelot*2 R Sr1&<:#dark:&ocelot*3 E';
const RULED = (code: string) => code.replace(/^A Tr1<:#soft /, 'A Tr1< ');

test("3-2's design string is the one the row was built from (the doc's, when it is in the tree)", () => {
  if (DESIGN_DOC) assert.equal(DESIGN_DOC, DESIGN_AS_WRITTEN, "3-2.md's node string moved: re-read the design before the row");
  assert.ok(DESIGN_AS_WRITTEN.startsWith('A ') && DESIGN_AS_WRITTEN.endsWith(' E'));
});

test("3-2's draft row lays its kit's graph, and that graph is 3-2.md's string with the ruled n2, with 3-2's brief", () => {
  const row = draftRow(STAGE_32);
  assert.equal(row?.kit, 'w3-32', "3-2's draft row names its own kit");
  const G = LISTED[STAGE_32].kit().manifest.graphs;
  assert.ok(G, "3-2's kit carries graphs");
  assert.deepEqual(G.list.map((g) => g.code), [RULED(DESIGN_AS_WRITTEN)], "3-2's ONE graph is the design's string, n2 ruled 'Tr1<'");
  assert.ok(G.briefs[STAGE_32], "3-2's brief is keyed by its stage id");
  assert.deepEqual(G.briefs[STAGE_32].teaches, ['root'], '3-2 teaches the root (hang and creep)');
});

test('every roll of the real row records the design string as its plan: the same 15 beats in order, job as asked', () => {
  const asked = parseCode(RULED(DESIGN_AS_WRITTEN));
  for (const seed of [1, 2]) for (const d of ['normal', 'easy'] as const) {
    const st = buildStage(STAGE_32, seed, d);
    const laid = String(st.gen2?.codeString ?? '');
    assert.ok(laid, `${d} ${seed}: gen2.codeString is empty (the row laid no node string)`);
    const got = parseCode(laid);
    assert.deepEqual(got.map((t) => t.job), asked.map((t) => t.job), `${d} ${seed}: the beats' jobs in order (laid '${laid}')`);
  }
});

// (the LENGTH by count: kitLib32's chunkSeconds makes every node hold sections by COUNT, so the teach node Tr1< holds ONE section, the
// one cap-1 teach root, and no node swells by the clock (3-1's row before its chunkSeconds: one node of 7 slots). PLANT: chunkSeconds
// dropped -> the teach node fills by clock -> red)
test("3-2's teach node holds one section and no node holds more than two (the design's length, by count)", () => {
  for (const seed of [1, 2]) for (const d of ['normal', 'easy'] as const) {
    const st = buildStage(STAGE_32, seed, d);
    const nodes = (st.gen2?.graph.nodes ?? []) as Array<{ id: string; job?: string }>;
    const teach = nodes.find((n) => n.job === 'teach');
    assert.ok(teach, `${d} ${seed}: a teach node`);
    const plan = (st.gen2?.plan ?? []) as Array<{ node?: string; template: string }>;
    assert.equal(plan.filter((p) => p.node === teach.id).length, 1, `${d} ${seed}: the teach node's sections`);
    const per = new Map<string, number>();
    for (const p of plan) if (p.node) per.set(p.node, (per.get(p.node) ?? 0) + 1);
    const fat = [...per].filter(([, n]) => n > 2);
    assert.deepEqual(fat, [], `${d} ${seed}: a node swelled past two sections`);
  }
});
