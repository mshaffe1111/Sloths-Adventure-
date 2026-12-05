// ENG-31FIX probe (needs the TEMP __towerDump hook): the tower lay's input on a RAW 3-1 seed, one setting -> <out>.json (the last call)
import fs from 'node:fs';
import '../../../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { buildGen2Stage } from '../../../../src/game/gen2/pipeline.ts';
import { listedStage } from '../../../../src/game/gen2/listed.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
const [seed, d, out] = [Number(process.argv[2]), process.argv[3] as 'normal' | 'easy', process.argv[4]];
const row = listedStage('3-1')!, cfg = generateAllLevels().find((l) => l.id === '3-1')!;
const dump: any[] = ((globalThis as any).__towerDump = []);
// (built as the list search builds it: libstage buildStage, the list's whole judge as `also`)
const st: any = buildStage('3-1', seed, d);
// (a build lays its tower more than once (the length loop's tries); the call kept is the one whose pieces are the built stage's)
const key = (p: any) => `${Math.round(p.x)},${Math.round(p.y)},${Math.round(p.width)}`;
const have = new Set(st.platforms.map(key));
const q = dump.filter((x) => x.setting === d).map((x) => ({ x, n: x.platforms.filter((p: any) => have.has(key(p))).length - x.platforms.length * 0.001 })).sort((a, b) => b.n - a.n)[0].x;
fs.writeFileSync(out, JSON.stringify(q));
console.log(`seed ${seed} ${d}: ${dump.length} lay calls, rerolls ${st.gen2.rerolls}, errors ${st.gen2.errors?.length ?? 0}; wrote ${out} (${q.platforms.length} pieces, ${q.gaps.length} gaps)`);
