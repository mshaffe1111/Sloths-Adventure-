// sporeBots' pinned rim: the dark drops with a sleeping landing light on the listed 3-1, layout 1, Normal (as RealPlay builds it)
const [T] = process.argv.slice(2);
await import(`${T}/src/game/headlessDom.ts`);
(await import(`${T}/tools/engine/byNumber.ts`)).rollByNumber('3-1');
const { RealPlay } = await import(`${T}/src/game/realPlay.ts`);
const { darkRims } = await import(`${T}/src/game/gen2/dark.ts`);
const { setDifficulty } = await import(`${T}/src/game/difficulty.ts`);
setDifficulty('normal');
const sim = new RealPlay('3-1', 1);
const st = sim.e.currentStage;
const rims = darkRims(st as never);
const want = rims.filter((q: any) => q.drop && q.light?.sleep);
console.log('rims', rims.length, 'drops with a sleeping landing light', want.length, 'pinned (846,927,-1) present:', rims.some((q: any) => q.x === 846 && Math.round(q.y) === 927 && q.dir === -1));
for (const q of want.slice(0, 6)) console.log('  ', q.x, Math.round(q.y), 'dir', q.dir);
