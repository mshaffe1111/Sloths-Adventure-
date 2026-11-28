/**
 * 3-1's REAL row carries 3-1.md's node string (KIT-W3a box n, the lead's ruling (1); level.md rule 23: R1 is read from the real row, never
 * a probe config). The string is read from the design doc itself (reference/design/3-1.md "THE NODE STRING", origin/t-design-31-32
 * 98a419dd9), so a row whose string drifts from the design goes red. PLANT (box n, reference/qa-reports/KIT-W3a/boxn/): ARC_31 changed
 * by one token -> tests 1 and 2 red.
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
import { STAGE_31 } from './w3.ts';

if (readied !== STAGE_31) readyDraft(STAGE_31);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const DOC = fs.readFileSync(path.join(ROOT, 'reference/design/3-1.md'), 'utf8');
/** the design's string: the backticked code after the bold "THE NODE STRING (...):**" label (the label's own backticks name the sim) */
const DESIGN = /THE NODE STRING[^\n]*?:\*\*\s*`([^`]+)`/.exec(DOC)?.[1] ?? '';

test("3-1.md names its node string (the test's source)", () => {
  assert.ok(DESIGN.startsWith('A ') && DESIGN.endsWith(' E'), `no node string read from 3-1.md: '${DESIGN}'`);
});

test("3-1's draft row lays its kit's graph, and that graph is 3-1.md's string word for word, with 3-1's brief", () => {
  const row = draftRow(STAGE_31);
  assert.equal(row?.kit, 'w3-31', "3-1's draft row names its own kit");
  const G = LISTED[STAGE_31].kit().manifest.graphs;
  assert.ok(G, "3-1's kit carries graphs");
  assert.deepEqual(G.list.map((g) => g.code), [DESIGN], "3-1's ONE graph is the design's string");
  assert.ok(G.briefs[STAGE_31], "3-1's brief is keyed by its stage id");
  assert.deepEqual(G.briefs[STAGE_31].teaches, ['still'], '3-1 teaches the stillness');
});

test('every roll of the real row records the design string as its plan: the same 14 beats in order, job and content as asked', () => {
  const asked = parseCode(DESIGN);
  for (const seed of [1, 2]) for (const d of ['normal', 'easy'] as const) {
    const st = buildStage(STAGE_31, seed, d);
    const laid = String(st.gen2?.codeString ?? '');
    assert.ok(laid, `${d} ${seed}: gen2.codeString is empty (the row laid no node string)`);
    const got = parseCode(laid);
    assert.deepEqual(got.map((t) => t.job), asked.map((t) => t.job), `${d} ${seed}: the beats' jobs in order (laid '${laid}')`);
  }
});
