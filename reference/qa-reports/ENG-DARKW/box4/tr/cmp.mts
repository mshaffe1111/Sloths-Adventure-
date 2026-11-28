const W = process.env.W!;
const R = `/home/user/wt/${W}/src/game`;
await import(`${R}/headlessDom.ts`);
const { onDarkToy } = await import(`${R}/gen2/darkHarness.ts`);
const { generateAllLevels } = await import(`${R}/worldsData.ts`);
const { generateStage, setLayoutVariant } = await import(`${R}/stageGenerator.ts`);
const { createHash } = await import('node:crypto');
const built = (seed: number, d: string) => { setLayoutVariant(seed); try { return generateStage({ ...generateAllLevels().find((c: any) => c.id === '3-1' && !c.secret)!, unlocked: true }, d); } finally { setLayoutVariant(null); } };
const h = (o: unknown) => createHash('sha1').update(JSON.stringify(o)).digest('hex').slice(0, 8);
await onDarkToy(() => {
  for (const [s, d] of [[30, 'easy'], [15, 'normal'], [26, 'normal']] as const) {
    const st: any = built(s, d);
    const dark = (st.zones ?? []).filter((z: any) => z.kind === 'dark');
    const secs = (st as any).proto?.gen2?.sections ?? (st as any).proto?.sections;
    console.log(`${W} ${d} ${s}: plats ${st.platforms.length} #${h(st.platforms.map((p: any) => [p.x, p.y, p.width, p.type]))} vines #${h(st.vines)} zones ${(st.zones ?? []).length} darks ${dark.map((z: any) => `${z.x0}-${z.x1}/${z.top}-${z.bottom}(${z.lights?.length})`).join(' ')} secs ${secs ? h(secs) : '-'}`);
  }
});
