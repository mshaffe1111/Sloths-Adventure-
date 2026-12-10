const root = process.argv[2];
const { generateAllLevels } = await import(`${root}/src/game/worldsData.ts`);
const { guardRoll } = await import(`${root}/tools/inspect/eraRoll.ts`);
const c = generateAllLevels().find((l: any) => l.id === '3-5');
const g = guardRoll(c, 1); console.log('3-5 quick', g.quick.toFixed(2), 'floor', g.floor, 'ok', g.ok, g.errors.slice(0, 2).join('; '));
