// REL-44 freeze 4 (the lead 9:47 PM: 4-6/4-9 may move in proto.hints only, and only by his three new texts): builds 4-6 and 4-9 as
// lockall.ts does (16 layouts x both settings), puts the OLD words back in place of the three new ones in proto.hints, hashes it the
// way lockall does, and compares with a lock record taken before the change. Every build equal = the hints moved by those texts only.
//   npx tsx reference/qa-reports/REL-44/tools/hintswap.ts <lock record before>
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import '../../../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { generateStage, setLayoutVariant } from '../../../../src/game/stageGenerator.ts';
import { easyStage } from '../../../../src/game/easyMode.ts';
import { withGoals } from '../../../../src/game/goals.ts';
const h = (x: unknown) => createHash('sha256').update(JSON.stringify(x) ?? 'undefined').digest('hex').slice(0, 12);
const was: Record<string, Record<string, string>> = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const SWAP: [string, string][] = [
  ['Thick mist! Stand still here and it settles to show the ledges.', 'Thick mist! Stand still here and it settles to show the ledges. Then remember the way'],
  ['More mist further up. Stand still and it settles again.', 'Further up this time. Stand still, look hard, and remember'],
  ['Mist again! Stand still at the foot to settle it.', 'Mist again! Stand still at the foot and it settles to show the ledges. Then remember the way'],
];
let same = 0, diff = 0, swapped = 0, raw = 0;
for (const c of generateAllLevels().filter((l) => l.id === '4-6' || l.id === '4-9')) {
  for (const setting of ['normal', 'easy'] as const) for (let v = 1; v <= 16; v++) {
    setLayoutVariant(v);
    const st: any = setting === 'easy' ? easyStage(withGoals(generateStage({ ...c, unlocked: true }, 'easy'))) : withGoals(generateStage({ ...c, unlocked: true }, 'normal'));
    setLayoutVariant(null);
    const now = st.proto?.hints;
    let back = JSON.stringify(now) ?? 'undefined';
    for (const [n, o] of SWAP) { const k = back.split(JSON.stringify(n).slice(1, -1)).length - 1; swapped += k; back = back.split(JSON.stringify(n).slice(1, -1)).join(JSON.stringify(o).slice(1, -1)); }
    const key = `${c.id} ${setting} ${v}`;
    if (h(now) === was[key]?.['proto.hints']) raw++;
    const ok = createHash('sha256').update(back).digest('hex').slice(0, 12) === was[key]?.['proto.hints'];
    ok ? same++ : diff++;
    if (!ok) console.log(`DIFFERS after the swap: ${key}`);
  }
}
console.log(`hintswap: ${same} builds equal to the record once the three new texts read as the old (${swapped} texts swapped), ${diff} differ; ${raw} equal before the swap`);
process.exit(diff ? 1 : 0);
