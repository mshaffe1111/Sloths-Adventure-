const root = process.argv[2];
const { W3_DOWN, W3_LEVEL } = await import(root + '/src/game/gen2/worlds/w3.ts');
const out: Record<string, string> = {};
for (const s of [...W3_DOWN, ...W3_LEVEL]) out[s.id] = JSON.stringify(s);
console.log(JSON.stringify({ ids: [...W3_DOWN, ...W3_LEVEL].map((s: { id: string }) => s.id), out }));
