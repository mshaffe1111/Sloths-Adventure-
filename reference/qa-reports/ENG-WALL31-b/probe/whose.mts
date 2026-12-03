import path from 'node:path';
const root = path.resolve(process.argv[2]);
await import(path.join(root, 'src/game/headlessDom.ts'));
const { generateAllLevels } = await import(path.join(root, 'src/game/worldsData.ts'));
const { generateStage, setLayoutVariant } = await import(path.join(root, 'src/game/stageGenerator.ts'));
const cfg = generateAllLevels().find((c: any) => c.id === '3-1' && !c.secret);
for (const [v, d, ex, ey, dir] of [[11,'normal',719,8323,-1],[49,'normal',770,7778,1],[96,'normal',624,7469,-1],[55,'easy',541,10594,-1],[61,'easy',703,8237,1],[63,'easy',680,9453,1],[84,'easy',530,9257,-1]] as const) {
  setLayoutVariant(v); const st = generateStage({ ...cfg, unlocked: true }, d); setLayoutVariant(null);
  const P = st.platforms as any[];
  const run = P.find((q) => q.type === 'solid' && Math.abs(q.y - ey) <= 1 && Math.abs((dir < 0 ? q.x : q.x + q.width) - ex) <= 1);
  const keys = run ? Object.fromEntries(Object.entries(run).filter(([k, val]) => typeof val !== 'object' || val === null)) : null;
  const past = P.filter((q) => q !== run && !q.decorative && q.y < ey - 8 && q.y > ey - 140 && (dir < 0 ? q.x + q.width <= ex && q.x + q.width > ex - 40 : q.x >= ex && q.x < ex + 40)).map((q) => `id ${q.id} ${q.style} x ${q.x}-${q.x + q.width} top ${q.y} h ${q.height}`);
  console.log(`L${v} ${d} end ${ex}: run id ${run.id} ${run.style} x ${run.x}-${run.x + run.width} h ${run.height} of ${P.length} pieces; past the end: ${past.join("; ")}`);
}
