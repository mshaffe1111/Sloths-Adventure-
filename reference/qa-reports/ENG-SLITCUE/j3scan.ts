import './src/game/headlessDom.ts';
import { RealPlay } from './src/game/realPlay.ts';
import { setDifficulty } from './src/game/difficulty.ts';
import { generateAllLevels } from './src/game/worldsData.ts';
const rows: string[] = [];
for (const setting of ['normal'] as const) {
  setDifficulty(setting);
  for (const c of generateAllLevels().filter((q) => !q.secret && q.id.startsWith('4-'))) {
    let r: RealPlay;
    try { r = new RealPlay(c.id, 1); } catch (e) { rows.push(`${c.id} ERROR ${(e as Error).message}`); continue; }
    const e = r.e as any;
    const w = e.w4?.w4;
    if (!w) { rows.push(`${c.id} no w4`); continue; }
    (w.knots ?? []).forEach((k: any, i: number) => rows.push(`${c.id}\tknot#${i}\t${k.releases.kind}${k.mesh ? ' mesh' : ''}${k.snag ? ' snag' : ''}${k.timed ? ' timed' : ''}${k.from ? ' FAR(via slit)' : ''}\tx ${Math.round(k.x)} spot ${Math.round(k.x0)}-${Math.round(k.x1)} feet ${Math.round(k.ground)}${k.name ? ' name ' + k.name : ''}`));
    (w.slits ?? []).forEach((s: any, i: number) => rows.push(`${c.id}\tslit#${i}\tside ${s.side}\tx ${s.x} place ${s.x0}-${s.x1} feet ${s.feet} knot ${s.knot}`));
    (e.nets ?? []).forEach((n: any) => n.scout?.length && rows.push(`${c.id}\tscout net ${n.id}\tx ${n.x0}-${n.x1} holds ${n.scout.length}`));
    (w.patience ?? []).forEach((p: any, i: number) => rows.push(`${c.id}\tpatience#${i}\t${p.kind}${p.area ? ' band' : ''}\tspot ${Math.round(p.x0)}-${Math.round(p.x1)} y ${Math.round(p.y)}${p.id ? ' id ' + p.id : ''}`));
    (w.fallTrees ?? []).forEach((f: any, i: number) => rows.push(`${c.id}\tfallTree#${i}\tx ${f.x}`));
  }
}
console.log(rows.join('\n'));
