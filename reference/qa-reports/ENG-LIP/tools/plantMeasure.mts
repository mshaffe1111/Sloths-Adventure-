// usage: npx tsx plantMeasure.mts <wt> <skill> <stage> <bot> <setting> <seeds a-b|list>   castRun with the skill on and off, one line a seed
const [wt, skill, stage, bot, setting, seedsArg] = process.argv.slice(2);
await import(`${wt}/src/game/headlessDom.ts`);
const { castRun } = await import(`${wt}/tools/inspect/castBots.ts`);
const { SKILLS, PAD_SKILL } = await import(`${wt}/tools/inspect/firsttimer.ts`);
const bag: any = skill in PAD_SKILL ? PAD_SKILL : SKILLS;
const seeds = seedsArg.split(',').flatMap((p) => { const [a, b] = p.split('-').map(Number); return Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i); });
const s = (r: any) => `${r.end}${r.rescues ? ' rescued' : ''} lives ${r.lives} t ${r.time}`;
for (const seed of seeds) {
  const on = castRun(bot, setting as any, stage, seed);
  bag[skill] = false;
  let off;
  try { off = castRun(bot, setting as any, stage, seed); } finally { bag[skill] = true; }
  console.log(JSON.stringify({ stage, bot, setting, seed, skill, on: s(on), off: s(off), onClean: on.end === 'shrine' && on.rescues === 0, offClean: off.end === 'shrine' && off.rescues === 0, moreLives: off.lives - on.lives }));
}
console.log('EXIT 0');
