import { writeFileSync } from 'node:fs';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import { buildRoll } from './eraRoll.ts';
const [id, v, set, out] = [process.argv[2], Number(process.argv[3]), process.argv[4], process.argv[5]];
const c = generateAllLevels().find((x) => x.id === id)!;
const t0 = Date.now();
const st = buildRoll(c, v, set === 'easy');
writeFileSync(out, JSON.stringify(st));
console.log(id, v, set, 'built in', ((Date.now() - t0) / 1000).toFixed(1), 's ->', out, 'keys', Object.keys(st).join(','));
