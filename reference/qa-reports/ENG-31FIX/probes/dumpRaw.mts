// ENG-31FIX probe (needs the TEMP __towerDump hook): the tower lay's input on a RAW 3-1 seed, one setting -> <out>.json (the last call)
import fs from 'node:fs';
import '../../../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { buildGen2Stage } from '../../../../src/game/gen2/pipeline.ts';
import { listedStage } from '../../../../src/game/gen2/listed.ts';
const [seed, d, out] = [Number(process.argv[2]), process.argv[3] as 'normal' | 'easy', process.argv[4]];
const row = listedStage('3-1')!, cfg = generateAllLevels().find((l) => l.id === '3-1')!;
const dump: any[] = ((globalThis as any).__towerDump = []);
const st: any = buildGen2Stage({ config: cfg, kit: row.kit(), seed, difficulty: d });
const q = dump.filter((x) => x.setting === d).pop();
fs.writeFileSync(out, JSON.stringify(q));
console.log(`seed ${seed} ${d}: ${dump.length} lay calls, rerolls ${st.gen2.rerolls}, errors ${st.gen2.errors?.length ?? 0}; wrote ${out} (${q.platforms.length} pieces, ${q.gaps.length} gaps)`);
