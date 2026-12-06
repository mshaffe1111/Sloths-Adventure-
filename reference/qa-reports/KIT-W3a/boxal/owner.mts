// KIT-W3a-al: which beat (node) laid each platform in a y band of a built 3-1 roll. Usage: D=normal npx tsx <this> <seed> <y0> <y1>
import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { listJudge } from '/home/user/Sloths-Adventure-/tools/engine/listRules.ts';
import { buildGen2Stage } from '/home/user/Sloths-Adventure-/src/game/gen2/pipeline.ts';
import { listedStage, playFinish } from '/home/user/Sloths-Adventure-/src/game/gen2/listed.ts';
import { QUIET_MAX } from '/home/user/Sloths-Adventure-/src/game/gen2/seedList.ts';
import { generateAllLevels } from '/home/user/Sloths-Adventure-/src/game/worldsData.ts';
const ID = '3-1'; const row = listedStage(ID)!; const cfg = generateAllLevels().find((l) => l.id === ID)!;
const d = (process.env.D as any) ?? 'normal';
const also = listJudge(cfg, (st, dd) => playFinish(row, st, dd), QUIET_MAX, row.kit);
const [seed] = process.argv.slice(2).map(Number);
const n: any = buildGen2Stage({ config: cfg, kit: row.kit(), seed, difficulty: d, also });
console.log('gen2 keys', Object.keys(n.gen2).join(' '));
const pl = n.gen2.plan; console.log('plan', typeof pl, Array.isArray(pl) ? pl.length : Object.keys(pl ?? {}).join(' '));
console.log(JSON.stringify(pl).slice(0, 1500));
const secs = n.gen2.sections; console.log('sections', Array.isArray(secs) ? secs.length : typeof secs);
for (const s of (secs ?? []).slice(0, 8)) console.log(JSON.stringify(s).slice(0, 400));
const f = n.gen2.fills; console.log('fills', Array.isArray(f) ? f.length : typeof f, JSON.stringify(f).slice(0, 1200));
console.log('tower', JSON.stringify(n.gen2.tower).slice(0, 1500));
