// a cropped toy from a dump: pieces with y in [Y0, Y1], vines inside it (clipped), a full-width floor at FL; prints the toy and its lay
import fs from 'node:fs';
const R = process.env.ROOT!;
await import(R + '/src/game/headlessDom.ts');
const { towerCatches, towerFalls } = await import(R + '/src/game/gen2/tower.ts');
const d = JSON.parse(fs.readFileSync(process.argv[2], 'utf8').split('\n')[0]);
const [Y0, Y1, FL] = process.env.BOX!.split(',').map(Number);
const ps = d.platforms.filter((p: any) => p.y >= Y0 && p.y <= Y1).map((p: any) => ({ id: p.id, x: p.x, y: p.y, width: p.width, height: 24, type: p.type }));
ps.push({ id: 999, x: 0, y: FL, width: d.width, height: 24, type: 'solid' });
const vs = d.vines.filter((v: any) => v.topY >= Y0 - 1 && v.bottomY <= Y1 + 1);
const sealed = new Set(d.sealedIds);
console.log('toy', ps.map((p: any) => `${p.type[0]}${p.id} ${p.x}-${p.x + p.width}@${p.y}`).join('; '));
console.log('vines', vs.map((v: any) => `${v.id} ${v.vineType} x${v.x} ${v.topY}-${v.bottomY}`).join('; '), 'sealed in toy', ps.filter((p: any) => sealed.has(p.id)).map((p: any) => p.id).join(','));
try { const cs = towerCatches('down', ps, vs, FL, d.width); console.log('LAID', JSON.stringify(cs.map((c: any) => `${c.x}-${c.x + c.w}@${c.y}${c.into ? ' into ' + c.into : ''}`)));
  const pieces = [...ps.filter((p: any) => !cs.some((c: any) => c.into?.includes(p.id))), ...cs.map((c: any, i: number) => ({ id: 200 + i, x: c.x, y: c.y, width: c.w, height: 24, type: 'solid' }))];
  console.log('falls', JSON.stringify(towerFalls('down', pieces, FL, d.width)).slice(0, 300)); }
catch (e) { console.log('THROWS', String((e as Error).message).slice(0, 200)); }
