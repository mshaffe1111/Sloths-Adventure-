// probe: roll 32 Normal of the dark toy draft: the route's corners around the walled catch (y 8000-8600), and the kid's run (cap 135):
// when he first stands at y 8232 and every stuck there (y 8150-8420)
const R = '/home/user/Sloths-Adventure-/';
const { onDarkToy } = await import(R + 'src/game/gen2/darkHarness.ts');
const { readyDraft } = await import(R + 'tools/engine/draft.ts');
readyDraft('3-1');
const roll = +(process.argv[2] ?? 32);
await onDarkToy(async () => {
  const { generateAllLevels } = await import(R + 'src/game/worldsData.ts');
  const { generateStage, setLayoutVariant } = await import(R + 'src/game/stageGenerator.ts');
  setLayoutVariant(roll);
  const st: any = generateStage({ ...generateAllLevels().find((c: any) => c.id === '3-1' && !c.secret)!, unlocked: true } as any, 'normal');
  setLayoutVariant(null);
  const { towerCorners } = await import(R + 'tools/inspect/towerRoute.ts');
  const c = towerCorners(st, { x: st.spawnX, y: st.spawnY })!;
  console.log('corners', JSON.stringify(c.filter((q: any) => q.y > 7900 && q.y < 8700)));
  for (const q of st.platforms) if (q.y > 8150 && q.y < 8450) console.log('P', q.id, q.type, q.x, q.x + q.width, q.y, q.height ?? '');
  const { firstTimer } = await import(R + 'tools/inspect/firsttimer.ts');
  const { CAST_BOTS } = await import(R + 'tools/inspect/castBots.ts');
  const t0 = Date.now();
  let first = -1, last = -1;
  const r = firstTimer('3-1', roll, CAST_BOTS.kid.normal!, { cap: +(process.argv[3] ?? 135), onFrame(sim: any) { if (first < 0 && sim.p.grounded && Math.abs(sim.p.y - 8232) < 4) first = sim.t; if (last < 0 && sim.p.grounded && Math.abs(sim.p.y - 8406) < 4) last = sim.t; } });
  console.log('kid wall ms', Date.now() - t0, 'first on y 8232 at t', first.toFixed(2), 'first on y 8406 at t', last.toFixed(2), 'end y', Math.round((r as any).endY ?? -1));
  console.log('stuck', JSON.stringify(r.stuck.filter((s: any) => s.y >= 8000 && s.y <= 8700)));
  console.log('last stuck', JSON.stringify(r.stuck.slice(-2)));
});
