// yesterday's 330 links on 1-1: does the check make each one now? and what of links on the same stages that come or go beside them
import '../../../../src/game/headlessDom.ts';
import fs from 'node:fs';
import { RealPlay } from '../../../../src/game/realPlay.ts';
import { setDifficulty } from '../../../../src/game/difficulty.ts';
import { validateAsJudged } from '../../../../src/game/levelCheck.ts';
const L = JSON.parse(fs.readFileSync('reference/qa-reports/ENG-BOTS2/logs/tierBots-1-1/links.json', 'utf8')) as any[];
const V = fs.readFileSync('reference/qa-reports/ENG-BOTS2/logs/tierBots-1-1/dropped-links.txt', 'utf8').split('\n');
const [k, n] = [Number(process.argv[2]), Number(process.argv[3])]; const seen = new Map<string, any>(); const out: any[] = [];
for (const q of L.filter((q) => q.v % n === k)) { const id = `${q.s} ${q.v}`; if (!seen.has(id)) { setDifficulty(q.s); const r: any = new RealPlay('1-1', q.v); let g: any; validateAsJudged(r.stage, { inspect: (x: any) => (g = x) }); seen.set(id, g); }
  const line = V.find((l) => l.startsWith(`${q.s} layout ${q.v}: ${q.from} x ${q.a.x}..`) && l.includes(`-> ${q.to} x`)); const was = !line ? '?' : line.includes('buried') ? 'buried' : line.includes('FLOWN') ? 'real' : 'not done';
  out.push({ ...q, was, now: !!seen.get(id).adj.get(q.from)?.has(q.to) }); }
fs.writeFileSync(process.argv[4], JSON.stringify(out));
