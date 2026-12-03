import '../../src/game/headlessDom.ts';
import { listJudge } from '../engine/listRules.ts';
import { buildGen2Stage } from '../../src/game/gen2/pipeline.ts';
import { listedStage, playFinish } from '../../src/game/gen2/listed.ts';
import { QUIET_MAX } from '../../src/game/gen2/seedList.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
const ID = '3-1', row = listedStage(ID)!, cfg = generateAllLevels().find((l) => l.id === ID)!;
for (const seed of process.argv.slice(2).map(Number)) {
  const also = listJudge(cfg, (st, d) => playFinish(row, st, d), QUIET_MAX, row.kit);
  const n = buildGen2Stage({ config: cfg, kit: row.kit(), seed, difficulty: 'normal', also }) as any;
  const g = n.gen2;
  console.log('seed', seed, 'gen2 keys', Object.keys(g).join(','));
  const secs = g.sections ?? g.placed ?? [];
  for (const s of secs.slice(0, 6)) console.log(' ', s.template?.id ?? s.id ?? s.uid, 'x', Math.round(s.x0 ?? s.x ?? NaN), '-', Math.round(s.x1 ?? NaN), 'entry', JSON.stringify(s.entry), 'exit', JSON.stringify(s.exit));
  const tips = (n.tips ?? n.dotTips ?? []).slice(0, 4); console.log('  tips', JSON.stringify(tips).slice(0, 400));
  const P = (n.platforms ?? []).filter((p: any) => Math.abs(p.y - 1772) <= 2 || Math.abs(p.y - 1771) <= 2); console.log('  pieces at the closed floor', P.map((p: any) => `${p.id}:${Math.round(p.x)}-${Math.round(p.x + p.width)} ${p.type}${p.style ? ' ' + p.style : ''}${p.section ? ' ' + p.section : ''}`).join(' | '));
}
