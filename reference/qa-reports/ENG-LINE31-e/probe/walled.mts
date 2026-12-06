// probe: Normal rolls A-B of the dark toy draft 3-1: every vine foot the route comes down onto (a corner at a vine's x and bottomY), the
// run of wood there and its walled ends (tower.ts walledEnd), and the route's way off it, with walledEnd and without it (a temp copy of
// towerRoute.ts with walledEnd read false, tools/inspect/towerRoute.planttmp.ts, deleted after; never committed). Args: A B
const R = '/home/user/Sloths-Adventure-/';
const [A, B] = [+process.argv[2], +process.argv[3]];
const { onDarkToy } = await import(R + 'src/game/gen2/darkHarness.ts');
const { readyDraft } = await import(R + 'tools/engine/draft.ts');
const { walledEnd } = await import(R + 'src/game/gen2/tower.ts');
const real = await import(R + 'tools/inspect/towerRoute.ts');
const plant = await import(R + 'tools/inspect/towerRoute.planttmp.ts');
readyDraft('3-1');
await onDarkToy(async () => {
  const { generateAllLevels } = await import(R + 'src/game/worldsData.ts');
  const { generateStage, setLayoutVariant } = await import(R + 'src/game/stageGenerator.ts');
  for (let roll = A; roll <= B; roll++) {
    setLayoutVariant(roll);
    const st: any = generateStage({ ...generateAllLevels().find((c: any) => c.id === '3-1' && !c.secret)!, unlocked: true } as any, 'normal');
    setLayoutVariant(null);
    const c = real.towerCorners(st, { x: st.spawnX, y: st.spawnY });
    const cp = plant.towerCorners(st, { x: st.spawnX, y: st.spawnY });
    if (!c || !cp) { console.log(roll, 'no route'); continue; }
    const wood = st.platforms;
    for (let k = 0; k < c.length; k++) {
      const q = c[k];
      const v = st.vines.find((v: any) => Math.abs(v.x - q.x) <= 2 && Math.abs(v.bottomY - q.y) <= 2);
      if (!v) continue;
      const on = wood.filter((p: any) => Math.abs(p.y - q.y) <= 4 && p.x <= q.x && p.x + p.width >= q.x);
      if (!on.length) continue;
      let lo = Math.min(...on.map((p: any) => p.x)), hi = Math.max(...on.map((p: any) => p.x + p.width));
      for (let grew = true; grew;) { grew = false; for (const p of wood) if (Math.abs(p.y - q.y) <= 4 && p.x <= hi + 2 && p.x + p.width >= lo - 2 && (p.x < lo || p.x + p.width > hi)) { lo = Math.min(lo, p.x); hi = Math.max(hi, p.x + p.width); grew = true; } }
      const wl = walledEnd(wood, lo, -1, q.y), wr = walledEnd(wood, hi, 1, q.y);
      if (wl === wr) continue;
      const off = c.slice(k + 1).find((z: any) => z.y > q.y + 2);
      const kp = cp.findIndex((z: any) => Math.abs(z.x - q.x) <= 2 && Math.abs(z.y - q.y) <= 2);
      const offp = kp >= 0 ? cp.slice(kp + 1).find((z: any) => z.y > q.y + 2) : undefined;
      const side = (z: any) => (!z ? '-' : z.x < lo ? 'L' : z.x > hi ? 'R' : 'in');
      console.log(`roll ${roll} vine ${v.id} x ${v.x} ${v.topY}-${v.bottomY} run ${lo}-${hi} y ${q.y} walled ${wl ? 'L' : 'R'} | off ${side(off)} ${off ? `${off.x},${off.y}` : ''} | planted off ${side(offp)} ${offp ? `${offp.x},${offp.y}` : ''}${side(off) !== side(offp) ? '  <== BITES' : ''}`);
    }
  }
});
