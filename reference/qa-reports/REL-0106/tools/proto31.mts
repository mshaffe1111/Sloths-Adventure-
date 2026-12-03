// REL-0106 scratch: build 3-1 (layout variant v, setting) as lockall builds it and print proto's keys with sizes, and the dress lists' first rows
const W = process.cwd();
await import(`${W}/src/game/headlessDom.ts`);
const { generateAllLevels } = await import(`${W}/src/game/worldsData.ts`);
const { generateStage, setLayoutVariant } = await import(`${W}/src/game/stageGenerator.ts`);
const c = generateAllLevels().find((l: { id: string; secret?: boolean }) => l.id === '3-1' && !l.secret)!;
setLayoutVariant(Number(process.argv[2] ?? 1));
const st: any = generateStage({ ...c, unlocked: true }, 'normal');
setLayoutVariant(null);
console.log('top keys:', Object.keys(st).join(' '));
for (const [k, v] of Object.entries(st.proto ?? {})) console.log(`proto.${k}: ${Array.isArray(v) ? `array ${v.length}` : typeof v}`);
for (const k of ['dress', 'decor', 'w3decor', 'kitDecor']) if (st.proto?.[k]?.length) console.log(k, JSON.stringify(st.proto[k].slice(0, 3)).slice(0, 400));
console.log('spawn', st.spawnX, st.spawnY, 'seed', st.gen2?.seed);
