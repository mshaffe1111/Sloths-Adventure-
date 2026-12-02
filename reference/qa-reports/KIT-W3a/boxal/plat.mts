// KIT-W3a-al: dump the built 3-1 (the listed row, the finish path) platforms in a y band with every own field, and the stage's drops and
// descents there. Usage: D=normal npx tsx <this> <seed> <y0> <y1>
import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { listJudge } from '/home/user/Sloths-Adventure-/tools/engine/listRules.ts';
import { buildGen2Stage } from '/home/user/Sloths-Adventure-/src/game/gen2/pipeline.ts';
import { listedStage, playFinish } from '/home/user/Sloths-Adventure-/src/game/gen2/listed.ts';
import { QUIET_MAX } from '/home/user/Sloths-Adventure-/src/game/gen2/seedList.ts';
import { towerDescents } from '/home/user/Sloths-Adventure-/src/game/gen2/tower.ts';
import { generateAllLevels } from '/home/user/Sloths-Adventure-/src/game/worldsData.ts';
const ID = '3-1'; const row = listedStage(ID)!; const cfg = generateAllLevels().find((l) => l.id === ID)!;
const d = (process.env.D as any) ?? 'normal';
const also = listJudge(cfg, (st, dd) => playFinish(row, st, dd), QUIET_MAX, row.kit);
const [seed, y0, y1] = process.argv.slice(2).map(Number);
const n: any = buildGen2Stage({ config: cfg, kit: row.kit(), seed, difficulty: d, also });
console.log('errors', JSON.stringify(n.gen2.errors ?? []).slice(0, 400));
console.log('code', n.gen2.codeString);
for (const p of n.platforms.filter((p: any) => p.y >= y0 && p.y <= y1).sort((a: any, b: any) => a.y - b.y || a.x - b.x)) {
  const o: any = {}; for (const k of Object.keys(p)) if (!['x', 'y', 'width', 'height', 'id', 'type'].includes(k)) o[k] = p[k];
  console.log('plat', p.id, `x ${Math.round(p.x)}-${Math.round(p.x + p.width)} y ${Math.round(p.y)} h ${Math.round(p.height)}`, p.type, JSON.stringify(o).slice(0, 220));
}
for (const dr of (n.gen2.drops ?? []).filter((q: any) => q.lipY >= y0 && q.lipY <= y1)) console.log('drop', JSON.stringify(dr).slice(0, 260));
const T = n.gen2.tower; console.log('tower', JSON.stringify({ flow: T?.flow, floorY: T?.floorY, width: T?.width }));
for (const q of towerDescents(n.platforms, T.floorY, T.width).filter((q) => q.y0 >= y0 && q.y0 <= y1)) console.log('descent', JSON.stringify(q));
