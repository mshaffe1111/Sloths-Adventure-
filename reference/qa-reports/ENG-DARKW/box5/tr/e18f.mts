const W = process.env.W!;
const R = `/home/user/wt/${W}`;
await import(`${R}/src/game/headlessDom.ts`);
const { readyDraft } = await import(`${R}/tools/engine/draft.ts`); readyDraft('3-1');
const { firstTimer } = await import(`${R}/tools/inspect/firsttimer.ts`);
const { CAST_BOTS } = await import(`${R}/tools/inspect/castBots.ts`);
const L: string[] = [];
const r = firstTimer('3-1', 18, CAST_BOTS.expert.normal!, { cap: 75, dotSetting: true, onFrame(sim: any) {
  const p = sim.p, e = sim.e, t = e.gameTime;
  if (t >= 44 && t <= 70 && Math.round(t * 30) % 10 === 0) L.push(`${t.toFixed(1)} ${Math.round(p.x)},${Math.round(p.y)}${p.grounded ? 'g' : ''} f${p.facing} vx${Math.round(p.vx)} on${e.standingOnId ?? '-'}${p.climbing ? ' climb' : ''}${p.hanging ? ' hang' : ''}`);
} });
console.log(`${W} e18 frames: ${L.join(' | ')}\nend ${r.end} rescues ${r.rescues} dark ${JSON.stringify(r.dark)}`);
