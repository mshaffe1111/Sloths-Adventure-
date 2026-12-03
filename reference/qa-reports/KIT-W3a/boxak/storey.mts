import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { listJudge } from '/home/user/Sloths-Adventure-/tools/engine/listRules.ts';
import { buildGen2Stage } from '/home/user/Sloths-Adventure-/src/game/gen2/pipeline.ts';
import { listedStage, playFinish } from '/home/user/Sloths-Adventure-/src/game/gen2/listed.ts';
import { QUIET_MAX } from '/home/user/Sloths-Adventure-/src/game/gen2/seedList.ts';
import { generateAllLevels } from '/home/user/Sloths-Adventure-/src/game/worldsData.ts';
const ID = '3-1'; const row = listedStage(ID)!; const cfg = generateAllLevels().find((l) => l.id === ID)!;
const also = listJudge(cfg, (st, d) => playFinish(row, st, d), QUIET_MAX, row.kit);
const [seed, y0, y1] = process.argv.slice(2).map(Number);
const n: any = buildGen2Stage({ config: cfg, kit: row.kit(), seed, difficulty: (process.env.D as any) ?? 'normal', also });
const st = playFinish(row, n, (process.env.D as any) ?? 'normal') as any;
for (const p of st.platforms.filter((p: any) => p.y >= y0 && p.y <= y1).sort((a: any, b: any) => a.y - b.y || a.x - b.x))
  console.log('plat', p.id, `x ${Math.round(p.x)}-${Math.round(p.x + p.width)} y ${Math.round(p.y)} h ${Math.round(p.height)}`, p.type, p.style ?? '', p.section ?? '', p.gen2 ? JSON.stringify(p.gen2).slice(0, 80) : '');
for (const v of st.vines.filter((v: any) => v.bottomY >= y0 && v.topY <= y1)) console.log('vine', v.id, Math.round(v.x), Math.round(v.topY), Math.round(v.bottomY), v.vineType);
for (const k of ['hazards', 'thorns', 'spikes', 'hurts', 'hurtBeds']) if (Array.isArray(st[k])) for (const h of st[k].filter((h: any) => (h.y ?? 0) >= y0 - 50 && (h.y ?? 0) <= y1)) console.log(k, JSON.stringify(h).slice(0, 150));
console.log('keys', Object.keys(st).filter((k) => Array.isArray(st[k]) && st[k].length).join(' '));
