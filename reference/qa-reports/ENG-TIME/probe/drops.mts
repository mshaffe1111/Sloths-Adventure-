const root = process.env.ROOT!;
await import(root + '/src/game/headlessDom.ts');
await import(root + '/tools/engine/draft.ts');
const { buildStage } = await import(root + '/tools/engine/libstage.ts');
const { PHYS, SIM_DTS } = await import(root + '/src/game/physics.ts');
const { MODEL_TYPICAL, MODEL_FAST, walkSpeed } = await import(root + '/src/game/stageTime.ts');
const fall = (h: number, dt: number) => { let y = 0, v = 0, t = 0; while (y < h) { v = Math.min(PHYS.maxFall, v + PHYS.gravDown * dt); y += v * dt; t += dt; } return t; };
for (const d of ['normal', 'easy'] as const) for (const s of [1, 2, 3, 4]) {
  const st: any = buildStage('3-1', s, d);
  const R = st.gen2.tower?.route; if (!R) { console.log('no route'); continue; }
  let at = R.spawn; const steps: Array<[number, number]> = [];
  for (const g of R.legs) { steps.push([g.entry.x - at.x, g.entry.y - at.y]); steps.push([g.exit.x - g.entry.x, g.exit.y - g.entry.y]); at = g.exit; }
  steps.push([R.exit.x - at.x, R.exit.y - at.y]);
  const out: string[] = [];
  for (const P of [MODEL_TYPICAL, MODEL_FAST]) for (const dt of SIM_DTS) {
    let drops = 0, n = 0, extra = 0, tall = 0;
    for (const [dx, dy] of steps) if (dy > 8) { n++; const f = fall(dy, dt); drops += f; tall = Math.max(tall, dy); extra += Math.max(0, f - Math.abs(dx) / walkSpeed(P)); }
    out.push(`${P === MODEL_TYPICAL ? 'typ' : 'fast'}@${Math.round(1 / dt)}: ${n} drops (tallest ${tall.toFixed(0)} px) fall ${drops.toFixed(1)} s, over their walk ${extra.toFixed(1)} s`);
  }
  console.log(`3-1 ${d} seed ${s}: descent ${(R.exit.y - R.spawn.y).toFixed(0)} px; ` + out.join('; '));
}
