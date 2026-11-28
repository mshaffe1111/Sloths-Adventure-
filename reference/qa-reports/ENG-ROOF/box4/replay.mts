// replay a dumped down-tower input through towerCatches on ROOT's tower.ts; CROP=y0,y1 keeps pieces in that band (and the floor)
import fs from 'node:fs';
const R = process.env.ROOT!;
await import(R + '/src/game/headlessDom.ts');
const { towerCatches } = await import(R + '/src/game/gen2/tower.ts');
const d = JSON.parse(fs.readFileSync(process.argv[2], 'utf8').split('\n')[0]);
const sealed = new Set(d.sealedIds); const lv = new Map(d.platforms.map((p: any, i: number) => [p.id, d.levels[i]]));
let ps = d.platforms;
const [y0, y1] = (process.env.CROP ?? '').split(',').map(Number);
if (process.env.CROP) ps = ps.filter((p: any) => (p.y >= y0 && p.y <= y1) || p.y >= d.floorY - 1);
const vs = process.env.CROP ? d.vines.filter((v: any) => v.bottomY >= y0 && v.topY <= y1) : d.vines;
console.log('pieces', ps.length, 'of', d.platforms.length, 'vines', vs.length, 'of', d.vines.length, 'line:', d.line.slice(0, 120));
try { const cs = towerCatches('down', ps, vs, d.floorY, d.width, d.gaps, (p: any) => (lv.get(p.id) as number) ?? 0, (p: any) => sealed.has(p.id), d.keepOut, d.turns); console.log('LAID', cs.length, 'catches'); }
catch (e) { console.log('THROWS', String((e as Error).message).slice(0, 200)); }
if (process.env.NEAR) { const [nx0, nx1, ny0, ny1] = process.env.NEAR.split(',').map(Number);
  for (const p of d.platforms.filter((p: any) => p.x < nx1 && p.x + p.width > nx0 && p.y >= ny0 && p.y <= ny1)) console.log(`  ${p.type} ${p.id} ${p.x}-${p.x + p.width}@${p.y}${sealed.has(p.id) ? ' SEALED' : ''} L${lv.get(p.id)}`);
  for (const v of d.vines.filter((v: any) => v.x > nx0 - 50 && v.x < nx1 + 50 && v.bottomY >= ny0 && v.topY <= ny1)) console.log(`  vine ${v.id} ${v.vineType} x ${v.x} ${v.topY}-${v.bottomY}`);
  for (const g of d.gaps.filter((g: any) => g.x1 > nx0 && g.x0 < nx1 && g.y >= ny0 && g.y <= ny1)) console.log(`  gap ${g.x0}-${g.x1}@${g.y}`);
  console.log('  floorY', d.floorY, 'width', d.width, 'keepOut', JSON.stringify(d.keepOut).slice(0, 100), 'turns', d.turns.length); }
