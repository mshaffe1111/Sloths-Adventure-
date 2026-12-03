// REL-0106 scratch: 3-1's spawn and the piece under it on layout variants 1..N, both settings (as lockall builds them)
const W = process.cwd();
await import(`${W}/src/game/headlessDom.ts`);
const { generateAllLevels } = await import(`${W}/src/game/worldsData.ts`);
const { generateStage, setLayoutVariant } = await import(`${W}/src/game/stageGenerator.ts`);
const c = generateAllLevels().find((l: { id: string; secret?: boolean }) => l.id === '3-1' && !l.secret)!;
const N = Number(process.argv[2] ?? 6);
for (const d of ['normal', 'easy'] as const) for (let v = 1; v <= N; v++) {
  setLayoutVariant(v);
  const st: any = generateStage({ ...c, unlocked: true }, d);
  setLayoutVariant(null);
  const under = st.platforms.filter((p: any) => p.x <= st.spawnX && st.spawnX <= p.x + p.width && p.y >= st.spawnY - 4).sort((a: any, b: any) => a.y - b.y)[0];
  const near = st.platforms.filter((p: any) => p.y < (under?.y ?? 0) + 2 && p.y > (under?.y ?? 0) - 500 && Math.abs(p.x - st.spawnX) < 700).map((p: any) => `${Math.round(p.x)}+${Math.round(p.width)}@${Math.round(p.y)}${p.type !== 'solid' ? ':' + p.type : ''}`);
  console.log(`${d} v${v} seed ${st.gen2?.seed} width ${st.config.levelWidth} spawn ${st.spawnX},${st.spawnY} under ${under ? `${Math.round(under.x)}+${Math.round(under.width)}@${under.y} ${under.style ?? ''}` : 'NONE'} | near-above ${near.join(' ')} | w3decor ${st.proto?.w3decor?.length ?? 0}`);
}
