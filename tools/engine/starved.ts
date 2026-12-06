/**
 * STARVED BRICKS (ENG-31FIX 12-05): for every stage rolled from a proven list, each section of its own pool (pipeline.ts stagePool) and how many of the list's
 * rolls lay it, read from the list's own pinned plans (no build). A brick in the pool that no roll, or almost none, lays is starved:
 * the kit holds it, a beat is meant to deal it, and Play never shows it. Why is another question (its window, its jobs, the pick): this
 * prints the count; reference/qa-reports/ENG-31FIX/probes/pickTrace.mts reads the pick itself.
 *   npx tsx tools/engine/starved.ts [--stage 3-1] [--under 2]      (--under: the share of rolls, in %, at or under which a brick is named)
 * Exit 0 always: a count, not a gate.
 */
import '../../src/game/headlessDom.ts';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { stagePool } from '../../src/game/gen2/pipeline.ts';
import { listedEntries, stageSource } from './libstage.ts';

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const under = Number(arg('--under') ?? 2);
const dir = fileURLToPath(new URL('../../src/game/gen2/proven/', import.meta.url));
const stages = arg('--stage') ? [arg('--stage')!] : fs.readdirSync(dir).map((f) => /^seeds-(.+)\.ts$/.exec(f)?.[1]).filter((s): s is string => !!s)
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
let named = 0, bricks = 0;
for (const id of stages) {
  const entries = listedEntries(id);
  // (the stage's OWN pool, as the roll reads it: pipeline.ts stagePool)
  const pool = stagePool(stageSource(id).kit().manifest, id);
  const laidOn = new Map<string, number>(pool.map((t) => [t.id, 0]));
  for (const e of entries) for (const t of new Set(e.replay.plan.map((p) => p.template))) laidOn.set(t, (laidOn.get(t) ?? 0) + 1);
  const low = [...laidOn].filter(([, n]) => (n / entries.length) * 100 <= under).sort((a, b) => a[1] - b[1]);
  bricks += pool.length; named += low.length;
  console.log(`${id}: ${entries.length} rolls, ${pool.length} bricks in the pool, ${low.length} laid on ${under}% of rolls or fewer${low.length ? ': ' + low.map(([t, n]) => `${t} ${n}`).join(', ') : ''}`);
}
console.log(`STARVED counts: ${stages.length} listed stages, ${bricks} bricks, ${named} laid on ${under}% of their stage's rolls or fewer`);
