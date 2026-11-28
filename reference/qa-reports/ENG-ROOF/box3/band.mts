const R = process.env.ROOT!;
await import(R + '/src/game/headlessDom.ts');
const { towerCatches, TowerRefusal } = await import(R + '/src/game/gen2/tower.ts');
const solid = (x: number, y: number, width: number, id: number) => ({ id, x, y, width, height: 24, type: 'solid' }) as any;
const show = process.env.SHOW;
const res: string[] = [];
for (let gap = 290; gap <= 356; gap += 2) {
  const capY = 214 + gap, shelf = solid(828, 214, 382, 1), cap = { id: 2, x: 774, y: capY, width: 70, height: 24, type: 'bouncy' } as any;
  try { const cs = towerCatches('down', [shelf, cap, solid(716, capY + 30, 295, 3), solid(0, 3000, 1280, 9)], [], 3000, 1280); res.push(`${gap}:ok`); if (show) console.log(gap, cs.map((c: any) => `${c.x}-${c.x + c.w}@${c.y}`).join(" ")); }
  catch (e) { res.push(`${gap}:${e instanceof TowerRefusal ? 'REF' : 'THREW'}`); }
}
console.log(res.join(' '));
