const W = process.env.W!;
const R = `/home/user/wt/${W}`;
await import(`${R}/src/game/headlessDom.ts`);
const { readyDraft } = await import(`${R}/tools/engine/draft.ts`); readyDraft('3-1');
const { firstTimer } = await import(`${R}/tools/inspect/firsttimer.ts`);
const { CAST_BOTS } = await import(`${R}/tools/inspect/castBots.ts`);
const P: string[] = [];
const r = firstTimer('3-1', 18, { ...CAST_BOTS.expert.normal! }, { cap: 170, onFrame(sim: any) {
  const p = sim.p, t = sim.e.gameTime;
  if (Math.round(t * 30) % 60 === 0) P.push(`${t.toFixed(0)}:${Math.round(p.x)},${Math.round(p.y)}${p.grounded ? 'g' : ''}`);
} });
console.log(`${W} e18 end ${r.end} t ${r.time} rescues ${r.rescues} stuck ${JSON.stringify(r.stuck)} path ${P.join(' ')}`);
