const root = process.argv[2];
await import(root + '/src/game/headlessDom.ts');
const { generateStage } = await import(root + '/src/game/stageGenerator.ts');
const { levelConfig } = await import(root + '/src/game/realPlay.ts');
const st: any = generateStage({ ...levelConfig('4-6'), unlocked: true }, 'normal');
for (const z of st.zones ?? []) console.log('zone', z.kind, Math.round(z.x0), Math.round(z.x1), 'baseY', z.baseY);
for (const c of st.proto?.w4?.chimes ?? []) console.log('chime', Math.round(c.x), 'zone', c.zone);
for (const h of st.proto?.hints ?? []) if (/wind|chime|gust|flying/i.test(h.text)) console.log('hint', Math.round(h.x), h.text.slice(0, 50));
