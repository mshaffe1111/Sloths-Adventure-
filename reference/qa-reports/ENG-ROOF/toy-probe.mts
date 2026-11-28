const R = process.env.ROOT!;
await import(R + '/src/game/headlessDom.ts');
const { towerCatches } = await import(R + '/src/game/gen2/tower.ts');
const W = 1280, FLOOR = 3000;
const P = (x0: number, x1: number, y: number, id: number, type = 'solid') => ({ id, x: x0, y, width: x1 - x0, height: 24, type });
for (const cy of [549, 569, 589, 609]) {
  const ps = [P(828, 1210, 214, 1), P(774, 844, cy, 2, 'bouncy'), P(716, 1011, cy + 30, 3), P(0, 1280, FLOOR, 9)];
  try {
    const cs = towerCatches('down', ps as any, [], FLOOR, W);
    console.log(cy, cs.filter((c: any) => c.y < cy + 40).map((c: any) => `${c.x}-${c.x + c.w}@${c.y} (${cy - c.y} over cap${c.x < 844 && c.x + c.w > 774 ? ', ACROSS' : ''})`).join(' | '));
  } catch (e: any) { console.log(cy, 'refused', e.message); }
}
