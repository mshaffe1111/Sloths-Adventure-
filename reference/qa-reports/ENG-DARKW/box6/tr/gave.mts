// R-165.601's second half: box 5's three glow give-ups (child Easy 23, 24, 57) on this tree: his facing, speed, grounding and
// position every frame in the 5 s before each give-up, and the give-up record (r.dark.gaveUp). W = the worktree under /home/user/wt
const W = process.env.W!;
const R = `/home/user/wt/${W}`;
await import(`${R}/src/game/headlessDom.ts`);
const { readyDraft } = await import(`${R}/tools/engine/draft.ts`); readyDraft('3-1');
const { firstTimer } = await import(`${R}/tools/inspect/firsttimer.ts`);
const { CAST_BOTS } = await import(`${R}/tools/inspect/castBots.ts`);
const at: Record<number, number> = { 23: 123.7, 24: 249.7, 57: 0 };
for (const s of [23, 24, 57]) {
  const F: string[] = [];
  const r = firstTimer('3-1', s, CAST_BOTS.child.easy!, { cap: 1200, dotSetting: true, onFrame(sim: any) {
    const p = sim.p, t = sim.e.gameTime;
    if (at[s] && t >= at[s] - 5 && t <= at[s] + 0.5 && Math.round(t * 30) % 3 === 0) F.push(`${t.toFixed(1)} x${Math.round(p.x)} y${Math.round(p.y)} f${p.facing} vx${Math.round(p.vx)} g${p.grounded ? 1 : 0}`);
  } });
  console.log(`${W} child easy ${s}: end ${r.end} t ${r.time} rescues ${r.rescues} | gaveUp ${JSON.stringify(r.dark?.gaveUp)} unlit ${JSON.stringify(r.dark?.unlit)}`);
  console.log(`  frames: ${F.join(' | ')}`);
}
