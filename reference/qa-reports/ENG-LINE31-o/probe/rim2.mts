const root = process.argv[2];
await import(root + '/src/game/headlessDom.ts');
const h = await import(root + '/src/game/gen2/lureHarness.ts');
const { st } = h.baitBuilt();
for (const [x, y] of [[2271, 529], [12077, 497], [23388, 560]]) console.log(x, y, st.platforms.filter((p: any) => p.x < x + 200 && p.x + p.width > x - 200 && Math.abs(p.y - y) < 260).map((p: any) => `${p.type}${p.id} x${Math.round(p.x)}-${Math.round(p.x + p.width)} y${Math.round(p.y)} h${Math.round(p.height)}`).join(' | '));
