const W = process.env.W!;
const R = `/home/user/wt/${W}/src/game`;
await import(`${R}/headlessDom.ts`);
const { onDarkToy } = await import(`${R}/gen2/darkHarness.ts`);
const { generateAllLevels } = await import(`${R}/worldsData.ts`);
const { generateStage, setLayoutVariant } = await import(`${R}/stageGenerator.ts`);
const { entryPieces, darkRims, darkLandings } = await import(`${R}/gen2/dark.ts`);
const built = (seed: number, d: string) => { setLayoutVariant(seed); try { return generateStage({ ...generateAllLevels().find((c: any) => c.id === '3-1' && !c.secret)!, unlocked: true }, d); } finally { setLayoutVariant(null); } };
const mouthLights = (st: any, z: any) => { const m = entryPieces(st.platforms, z); return new Set(darkRims({ platforms: st.platforms, zones: [z] }).filter((r: any) => r.light && m.has(r.piece)).map((r: any) => r.light)); };
await onDarkToy(() => {
  for (const [s, d] of (process.env.SD ?? '30:easy').split(',').map((x) => x.split(':')) as [string, string][]) {
    const st: any = built(Number(s), d);
    const zones = st.zones.map((z: any) => { if (z.kind !== 'dark' || !z.lights) return z; const m = mouthLights(st, z); return { ...z, lights: z.lights.map((l: any) => (m.has(l) ? { ...l, sleep: true } : l)) }; });
    console.log(`${W} ${d} ${s} green ${JSON.stringify(darkLandings(st, d))} | mouth-asleep RED: ${JSON.stringify(darkLandings({ ...st, zones }, d))}`);
  }
});
