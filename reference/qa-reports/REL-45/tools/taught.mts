const root = process.argv[2];
await import(root + '/src/game/headlessDom.ts');
const ft: any = await import(root + '/tools/inspect/firsttimer.ts');
for (const id of ['4-2', '4-3', '4-4', '4-5', '4-6']) for (const s of ['normal', 'easy']) console.log(id, s, JSON.stringify(ft.taughtBefore(id, s)));
