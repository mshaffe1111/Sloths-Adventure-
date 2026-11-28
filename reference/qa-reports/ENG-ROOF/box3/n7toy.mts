// n7's shape as a toy (y less 2,731): end 450-669 @214, cap 581-651 @564, wood 712-890 @345, wood 543-760 @594 (the cap's), floor
const R = process.env.ROOT!;
await import(R + '/src/game/headlessDom.ts');
const { towerCatches, TowerRefusal } = await import(R + '/src/game/gen2/tower.ts');
const solid = (x: number, y: number, width: number, id: number) => ({ id, x, y, width, height: 24, type: 'solid' }) as any;
const ps = [solid(450, 214, 219, 1), { id: 2, x: 581, y: 564, width: 70, height: 24, type: 'bouncy' } as any, solid(712, 345, 178, 3), solid(543, 594, 217, 4), solid(0, 3000, 1280, 9)];
try { const cs = towerCatches('down', ps, [], 3000, 1280); console.log('laid ' + cs.map((c: any) => `${c.x}-${c.x + c.w}@${c.y}${c.into ? ' into ' + c.into : ''}`).join(' ')); }
catch (e) { console.log(`${e instanceof TowerRefusal ? 'REFUSED' : 'THREW'} ${(e as Error).message}`); }
