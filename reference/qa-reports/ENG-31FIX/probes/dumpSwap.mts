// ENG-31FIX probe (needs the TEMP __towerDump hook): a listed 3-1 entry replayed on Normal with one brick swapped; the tower lay's input -> <out>
import fs from 'node:fs';
import '../../../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { buildGen2Stage } from '../../../../src/game/gen2/pipeline.ts';
import { listedStage } from '../../../../src/game/gen2/listed.ts';
import { listedEntries } from '../../../../tools/engine/libstage.ts';
const [a, b, i, out] = [process.argv[2], process.argv[3], Number(process.argv[4]), process.argv[5]];
const row = listedStage('3-1')!, cfg = generateAllLevels().find((l) => l.id === '3-1')!;
const e = listedEntries('3-1', i + 1)[i];
const replay = { ...e.replay, plan: e.replay.plan.map((p) => (p.template === a ? { ...p, template: b } : p)) };
const dump: any[] = ((globalThis as any).__towerDump = []);
let msg = 'built';
try { buildGen2Stage({ config: cfg, kit: row.kit(), seed: e.seed, difficulty: 'normal', replay }); } catch (x) { msg = String((x as Error).message).slice(0, 200); }
fs.writeFileSync(out, JSON.stringify(dump[dump.length - 1]));
console.log(`entry ${i} seed ${e.seed}: ${msg}`);
