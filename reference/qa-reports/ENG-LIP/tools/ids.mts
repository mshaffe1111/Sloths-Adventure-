const wt = process.argv[2];
await import(`${wt}/src/game/headlessDom.ts`);
const { generateAllLevels } = await import(`${wt}/src/game/worldsData.ts`);
console.log(generateAllLevels().filter((c: any) => !c.secret).map((c: any) => c.id).join(' '));
