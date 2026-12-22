import '../../src/game/headlessDom.ts';
const { CAST_BOTS } = await import('./castBots.ts'); const { firstTimer, freshPhone } = await import('./firsttimer.ts'); const { setDifficulty } = await import('../../src/game/difficulty.ts');
const [st, bots, ss, seeds, kn] = process.argv.slice(2); const [a, b] = seeds.split('-').map(Number);
for (const bot of bots.split(',')) for (const s of ss.split(',') as any[]) { const who = (CAST_BOTS as any)[bot][s]; if (!who) continue; let ok = 0, resc = 0, soft = 0, t = 0; const at: any = {};
  for (let seed = a; seed <= b; seed++) { freshPhone(s); setDifficulty(s); const r: any = firstTimer(st, seed, who, { cap: 1200, dotSetting: true, realInput: true, ...(kn ? { knows: kn.split('+') } : {}) }); t += r.time; if (r.end === 'shrine' && !r.rescues) ok++; resc += r.rescues; soft += (r.softFalls ?? []).length + r.harms.filter((h: any) => h.kind === 'life').length; for (const x of r.rescueXs) at[Math.round(x)] = (at[Math.round(x)] ?? 0) + 1; }
  console.log(st, bot, s, `clean ${ok}/${b - a + 1}`, 'put past', resc, 'set back', soft, 'time', Math.round(t / (b - a + 1)), JSON.stringify(at).slice(0, 200)); }
