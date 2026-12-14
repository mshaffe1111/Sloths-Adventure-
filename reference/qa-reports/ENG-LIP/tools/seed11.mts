const wt = process.argv[2];
await import(`${wt}/src/game/headlessDom.ts`);
const { setDifficulty } = await import(`${wt}/src/game/difficulty.ts`);
const { RealPlay } = await import(`${wt}/src/game/realPlay.ts`);
const { runTier } = await import(`${wt}/tools/inspect/tierBots.ts`);
setDifficulty('normal');
for (const v of [3, 10]) {
  const r = new RealPlay('1-1', v);
  const st: any = r.e.currentStage;
  const b = r.e.platforms.find((z: any) => z.id === 24);
  console.log('RealPlay', v, 'seed', st.gen2?.seed ?? st.seed, 'block24', b && [b.x, b.y], 'width', st.config.levelWidth);
}
