/**
 * 3-1's TEACH lines all reach the built stage (R-165.623, KIT-W3a box aa; the lead's ruling 11-29 7:39 PM ET on box z's find): for EVERY
 * id in W3_TEACH (w3.ts, the kit's teachTips), each roll of the REAL row (level.md rule 23: buildStage, never a toy), seeds 1-8 (R1's 16
 * rolls) on both settings, carries a laid tip socket allowing it (gen2.fills, role 'tip', said: not `unsaid`) and its hint, in the kit's
 * words, marked the stage's own TEACH (pipeline.ts tip fill: `teach` when M.teachTips holds the id). Before box aa the drop line's only
 * socket sat on 3-1's copy of T (w3StillDark31), which no pool read: the line had no road to the screen and nothing failed.
 * PLANT (reference/qa-reports/KIT-W3a/boxaa/): kitLib31 laying the shared w3StillDark again -> '3-1.teach.drop' missing on every roll -> red.
 *   npx tsx --test src/game/gen2/worlds/w3Teach31.test.ts
 */
import '../../headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { STAGE_31, W3_TEACH, W3_TIPS } from './w3.ts';

type Fill = { role: string; what?: string | null; unsaid?: boolean; x: number; section: string };
type Hint = { x: number; text: string; teach?: boolean };

if (readied !== STAGE_31) readyDraft(STAGE_31);
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];

test("every W3_TEACH line has words in the kit (the socket test's premise)", () => {
  assert.ok(W3_TEACH.length > 0, 'W3_TEACH is empty');
  for (const id of W3_TEACH) assert.ok(W3_TIPS[id], `${id} has no words in W3_TIPS`);
});

test("on every roll of 3-1's real row, both settings, every W3_TEACH line is laid on a tip socket and said as the stage's TEACH", () => {
  const misses: string[] = [], lines: string[] = [];
  for (const seed of SEEDS) for (const d of ['normal', 'easy'] as const) {
    let st: { gen2: { fills: Fill[]; sections: Array<{ uid: string; template: string }> }; proto?: { hints?: Hint[] } };
    try { st = buildStage(STAGE_31, seed, d); } catch (e) { misses.push(`${d} ${seed}: the roll threw: ${(e as Error).message.slice(0, 160)}`); lines.push(`${d} ${seed}: THREW`); continue; }
    const tpl = new Map(st.gen2.sections.map((s) => [s.uid, s.template]));
    const got: string[] = [];
    for (const id of W3_TEACH) {
      const f = st.gen2.fills.find((q) => q.role === 'tip' && q.what === id);
      const h = (st.proto?.hints ?? []).find((q) => q.text === W3_TIPS[id]);
      if (!f) misses.push(`${d} ${seed}: '${id}' is on no laid tip socket`);
      else if (f.unsaid) misses.push(`${d} ${seed}: '${id}' is laid but unsaid (the kit has no words for it)`);
      else if (!h) misses.push(`${d} ${seed}: '${id}' is laid at x ${Math.round(f.x)} but no hint says it`);
      else if (!h.teach) misses.push(`${d} ${seed}: '${id}' is said at x ${Math.round(h.x)} but not as the stage's TEACH`);
      got.push(`${id.replace('3-1.teach.', '')} ${f ? `${tpl.get(f.section) ?? '?'} x${Math.round(f.x)}${h?.teach ? ' TEACH' : ''}` : 'NONE'}`);
    }
    lines.push(`${d} ${seed}: ${got.join('; ')}`);
  }
  console.log(`TEACH31 counts: ${lines.length} rolls x ${W3_TEACH.length} lines, ${misses.length} misses\n  ${lines.join('\n  ')}`);
  assert.deepEqual(misses, [], 'teach lines with no road to the screen');
});
