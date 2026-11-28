const W = process.env.W!;
const R = `/home/user/wt/${W}/src/game`;
await import(`${R}/headlessDom.ts`);
const { onDarkToy } = await import(`${R}/gen2/darkHarness.ts`);
const { generateAllLevels } = await import(`${R}/worldsData.ts`);
const { generateStage, setLayoutVariant } = await import(`${R}/stageGenerator.ts`);
const { entryPieces, darkRims, darkLandings } = await import(`${R}/gen2/dark.ts`);
const built = (seed: number, d: string) => { setLayoutVariant(seed); try { return generateStage({ ...generateAllLevels().find((c: any) => c.id === '3-1' && !c.secret)!, unlocked: true }, d); } finally { setLayoutVariant(null); } };
const [seed, d] = [Number(process.env.S ?? 30), process.env.D ?? 'easy'];
await onDarkToy(() => {
  const st: any = built(seed, d);
  const dark = st.zones.filter((z: any) => z.kind === 'dark');
  for (const z of dark) {
    const mouth = entryPieces(st.platforms, z);
    const rims = darkRims({ platforms: st.platforms, zones: [z] });
    const r175 = rims.filter((r: any) => Math.round(r.x) === 175 && Math.round(r.y) === 2190);
    console.log(`${W} zone x ${z.x0}-${z.x1} y ${z.top}-${z.bottom} lights ${z.lights.length} asleep ${z.lights.filter((l: any) => l.sleep).length} mouthPieces ${[...mouth].map((p: any) => `${p.x}-${p.x + p.width}@${p.y}`).join(',')} rim175 ${r175.length ? (mouth.has(r175[0].piece) ? 'MOUTH' : 'inside') : '-'}`);
  }
  console.log(`${W} darkLandings ${JSON.stringify(darkLandings(st, d))}`);
});
