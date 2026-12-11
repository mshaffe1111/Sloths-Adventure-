import { RealPlay } from '../src/game/realPlay.ts';
const ids = process.argv.slice(2);
for (const id of ids) {
  let cfg: any;
  try { cfg = { platforms: new RealPlay(id, 1).platforms }; } catch (e) { console.log(id, 'no config', String(e).slice(0, 80)); continue; }
  const P = (cfg.platforms ?? []).filter((p: any) => p.type !== 'oneway' && p.type !== 'cloud');
  const hits: string[] = [];
  for (const a of P) for (const b of P) {
    if (a === b) continue;
    const aBot = a.y + a.height;
    if (Math.abs(aBot - b.y) > 2) continue; // b's top level with a's bottom: walking along b at its top, his feet are at a's bottom
    const touchL = Math.abs(b.x + b.width - a.x) <= 6; // b ends where a starts (walking right from b into a)
    const touchR = Math.abs(a.x + a.width - b.x) <= 6; // walking left from b into a
    if (!touchL && !touchR) continue;
    hits.push(`${a.type} x${Math.round(a.x)}-${Math.round(a.x + a.width)} y${a.y} h${a.height} | from x${Math.round(b.x)}-${Math.round(b.x + b.width)} y${b.y} ${touchL ? 'walking right' : 'walking left'}`);
  }
  console.log(id, 'platforms', P.length, 'slots', hits.length);
  for (const h of hits) console.log('   ', h);
}
