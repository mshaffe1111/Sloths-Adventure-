// (b)'s RED as a toy: box 1's shelf/cap/under toy (tower.test.ts, ENG-ROOF) with the cap 328 px under the shelf, the class-B gap
// (classB-geometry.txt: 11 of 12 refused ends sit 293-350 px over a bounce). Today: TowerRefusal. (b) wants a catch beside the column.
const R = process.env.ROOT!;
await import(R + '/src/game/headlessDom.ts');
const { towerCatches, TowerRefusal } = await import(R + '/src/game/gen2/tower.ts');
const solid = (x: number, y: number, width: number, id: number) => ({ id, x, y, width, height: 24, type: 'solid' }) as any;
for (const gap of [293, 328, 350]) {
  const capY = 214 + gap, shelf = solid(828, 214, 382, 1), cap = { id: 2, x: 774, y: capY, width: 70, height: 24, type: 'bouncy' } as any;
  try { const cs = towerCatches('down', [shelf, cap, solid(716, capY + 30, 295, 3), solid(0, 3000, 1280, 9)], [], 3000, 1280);
    console.log(`gap ${gap}: laid ${cs.map((c: any) => `${c.x}-${c.x + c.w}@${c.y}`).join(' ')}`); }
  catch (e) { console.log(`gap ${gap}: ${e instanceof TowerRefusal ? 'REFUSED' : 'THREW'} ${(e as Error).message}`); }
}
