const root = process.cwd();
await import(root + '/src/game/headlessDom.ts');
const { loadSeedList, provenSeeds } = await import(root + '/src/game/gen2/seedList.ts');
await loadSeedList('3-1');
const s = provenSeeds('3-1');
console.log('3-1 listed', s.length, 'first 12:', s.slice(0, 12).join(','), 'positions of 32,65,108,113,177,182,200,272:', [32,65,108,113,177,182,200,272].map((x) => s.indexOf(x) + 1).join(','));
const { RealPlay } = await import(root + '/src/game/realPlay.ts');
for (const L of [1, 2, 64]) { const r = new RealPlay('3-1', L); console.log('RealPlay L' + L, 'seed', (r as any).e.currentStage?.gen2?.seed); }
