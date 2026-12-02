const root = process.argv[2];
await import(root + '/src/game/headlessDom.ts');
const h = await import(root + '/src/game/gen2/lureHarness.ts');
const b = h.baitBuilt();
const p = b.st.proto.cast.lures[0];
console.log('seed', b.seed, 'patch', Math.round(p.x), Math.round(p.y), 'plats', b.st.platforms.length, 'errors', JSON.stringify(b.st.gen2.errors ?? []), 'width', b.st.config?.levelWidth);
