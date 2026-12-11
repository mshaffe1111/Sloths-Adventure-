/**
 * THE WALK-UNDER SLOT GATE (ENG-SLOT, the lead 12-11; levelCheck.ts walkUnderSlots): every live stage, layouts 1-16 (the release lock's),
 * both settings, built as the game builds it; every walk-under slot found must be on src/game/walkUnderSlot.known.json, and every entry
 * there must still be found (shrink-only both ways: a NEW slot fails, and so does one FIXED but still listed). The generator never
 * judges slots (its rolls and repairs pass validateStage `slots: false`, the lead's ruling A: World 8 lays its fungus trunks after the
 * roll); a FINISHED stage's own test refuses an unlisted slot (validateStage's default), and this gate catches a slot in a live roll,
 * layouts 1-16. Never passes on nothing: 0 builds fails.
 *   npx tsx tools/engine/slotcheck.ts [--layouts 16]      (about 9 min here; CI's slotcheck job)
 */
import '../../src/game/headlessDom.ts';
import { readFileSync } from 'node:fs';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '../../src/game/stageGenerator.ts';
import { easyStage } from '../../src/game/easyMode.ts';
import { withGoals } from '../../src/game/goals.ts';
import { walkUnderSlotsAll } from '../../src/game/levelCheck.ts';

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const N = Number(arg('--layouts') ?? 16);
const known: Array<{ id: string; layouts: string[] }> = JSON.parse(readFileSync(new URL('../../src/game/walkUnderSlot.known.json', import.meta.url), 'utf8')).known;
const found = new Map<string, { text: string; at: string[] }>();
let builds = 0;
const t0 = Date.now();
for (const c of generateAllLevels().filter((q) => !q.secret)) for (const s of ['normal', 'easy'] as const) for (let v = 1; v <= N; v++) {
  setLayoutVariant(v);
  try {
    const st = s === 'easy' ? easyStage(withGoals(generateStage({ ...c, unlocked: true }, 'easy'))) : withGoals(generateStage({ ...c, unlocked: true }, 'normal'));
    builds++;
    for (const q of walkUnderSlotsAll(st)) { const f = found.get(q.id) ?? { text: q.text, at: [] }; f.at.push(`${s} L${v}`); found.set(q.id, f); }
  } finally { setLayoutVariant(null); }
}
const knownIds = new Set(known.map((k) => k.id));
// (a listed slot is only FIXED if it is gone from the layouts this run built)
const fixed = known.filter((k) => k.layouts.some((l) => Number(l.split(' L')[1]) <= N) && !found.has(k.id));
const added = [...found].filter(([id]) => !knownIds.has(id));
for (const [id, f] of added) console.log(`NEW: ${f.text} [${f.at.join(', ')}] (${id})`);
for (const k of fixed) console.log(`FIXED, still listed (take it off walkUnderSlot.known.json): ${k.id} [${k.layouts.join(', ')}]`);
console.log(`slotcheck: ${builds} builds (layouts 1-${N}, both settings) in ${Math.round((Date.now() - t0) / 1000)} s; ${found.size} slots found, ${known.length} listed; ${added.length} new, ${fixed.length} fixed-still-listed`);
if (!builds) { console.log('slotcheck: 0 builds: FAIL'); process.exit(1); }
process.exit(added.length || fixed.length ? 1 : 0);
