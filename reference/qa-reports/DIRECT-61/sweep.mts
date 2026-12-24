import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
const L: any = await import('/home/user/Sloths-Adventure-/src/game/direct/level61.ts'); const { DIRECT_LEVELS }: any = await import('/home/user/Sloths-Adventure-/src/game/direct/registry.ts'); const { castRun }: any = await import('/home/user/Sloths-Adventure-/tools/inspect/castBots.ts');
const { RINGS_SKILL }: any = await import('/home/user/Sloths-Adventure-/tools/inspect/ringsSkill.ts'); RINGS_SKILL.on = process.argv[5] !== 'blind';
const V: any = JSON.parse(process.argv[2]), bots = process.argv[3].split(','), [a, b] = process.argv[4].split('-').map(Number);
for (const k in V) { if (k.startsWith('crux.')) L.EASE.normal.crux[k.slice(5)] = V[k]; else L.EASE.normal[k] = V[k]; }
DIRECT_LEVELS['6-1'] = { id: '6-1', layouts: [{ normal: L.build61('normal'), easy: L.build61('easy') }] }; const x8 = L.cruxAt?.('normal') ?? 0;
for (const bot of bots) { const n: number[] = [], cr: number[] = [], t: number[] = []; let lift = 0; for (let q = a; q <= b; q++) { const r = castRun(bot, 'normal', '6-1', q, 'touch'); const pb = r.putBacks ?? []; n.push(pb.length + r.hits); cr.push(pb.filter((x: number) => x > 24500).length); lift += r.rescues; t.push(Math.round(r.time)); } console.log(process.argv[2].slice(0, 90), process.argv[5] ?? 'reads', bot, 'tries', n.join(' '), '| crux', cr.join(' '), '| lifted', lift, '| s', t.join(' ')); }
