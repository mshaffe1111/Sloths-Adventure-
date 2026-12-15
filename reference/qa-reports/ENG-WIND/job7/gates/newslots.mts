// ENG-WIND job 7 (A): on the tree it runs in (cwd), every live stage, layouts a-b, both settings, built as the game builds them (slotcheck's
// build): the walk-under joints in the band the lead ruled (SLOT.level 12: a thin solid shelf at a floor's end, its top more than STEP_WALK
// over his feet, its BOTTOM less than 12 px over them), held cases as levelCheck's (another floor within 12 of his feet's height starting
// within SLOT.walk past the joint; a wall at the joint). Also, for each, whether the base rule (bottom within 2) finds it.
//   (cd <tree> && npx tsx /tmp/.../newslots.mts 1-16)
const root = process.cwd();
await import(root + '/src/game/headlessDom.ts');
const { generateAllLevels } = await import(root + '/src/game/worldsData.ts');
const { generateStage, setLayoutVariant } = await import(root + '/src/game/stageGenerator.ts');
const { easyStage } = await import(root + '/src/game/easyMode.ts');
const { withGoals } = await import(root + '/src/game/goals.ts');
const { STEP_WALK, SLOT } = await import(root + '/src/game/walkBand.ts');
const { WALL_H } = await import(root + '/src/game/physics.ts');
const LEVEL = 12, BODY = 48;
const [lo, hi] = (process.argv[2] ?? '1-16').split('-').map(Number);
const band = (a: any, floorTop: number) => a.type === 'solid' && a.height < WALL_H && floorTop > a.y + STEP_WALK && floorTop < a.y + a.height + LEVEL;
function joints(platforms: any[]): Array<{ id: string; was: boolean }> {
  const P = platforms.filter((p) => !p.broken && (p.type === 'solid' || p.type === 'fragile'));
  const out: Array<{ id: string; was: boolean }> = [];
  for (const a of P) {
    if (a.type !== 'solid' || a.height >= WALL_H) continue;
    for (const b of P) {
      if (a === b || !band(a, b.y)) continue;
      for (const dir of [1, -1] as const) {
        const joint = dir > 0 ? a.x : a.x + a.width;
        if (Math.abs((dir > 0 ? b.x + b.width : b.x) - joint) > SLOT.joint) continue;
        const x0 = dir > 0 ? joint : joint - SLOT.walk, x1 = dir > 0 ? joint + SLOT.walk : joint;
        if (P.some((q) => q !== a && q !== b && Math.abs(q.y - b.y) <= LEVEL && q.x <= x1 && q.x + q.width >= x0)) continue;
        if (P.some((q) => q !== b && q.type === 'solid' && q.height >= WALL_H && q.y < b.y && q.y + q.height > b.y - BODY
          && (dir > 0 ? q.x <= joint + SLOT.joint && q.x + q.width > joint : q.x + q.width >= joint - SLOT.joint && q.x < joint))) continue;
        const was = Math.abs(b.y - (a.y + a.height)) <= 2;
        out.push({ id: `x${Math.round(joint)}|${dir > 0 ? 'right' : 'left'}|shelf ${Math.round(a.x)}-${Math.round(a.x + a.width)} y${Math.round(a.y)} h${a.height} over floor y${Math.round(b.y)} (bottom ${Math.round(b.y - a.y - a.height)} over feet)`, was });
      }
    }
  }
  return out;
}
const t0 = Date.now();
let builds = 0, n = 0, nNew = 0;
const per: Record<string, number> = {};
for (const c of generateAllLevels().filter((c: any) => !c.secret)) {
  for (const s of ['normal', 'easy'] as const) for (let v = lo; v <= hi; v++) {
    setLayoutVariant(v);
    try {
      const st = s === 'easy' ? easyStage(withGoals(generateStage({ ...c, unlocked: true }, 'easy'))) : withGoals(generateStage({ ...c, unlocked: true }, 'normal'));
      builds++;
      for (const j of joints(st.platforms)) { n++; if (!j.was) { nNew++; per[c.id] = (per[c.id] ?? 0) + 1; } console.log(`${j.was ? 'OLD' : 'NEW'} ${c.id} ${s} L${v} ${j.id}`); }
    } catch (e) { console.log(`ERROR ${c.id} ${s} L${v}: ${String((e as Error).message).slice(0, 160)}`); }
    finally { setLayoutVariant(null); }
  }
}
console.log(`newslots: ${builds} builds, layouts ${lo}-${hi}, both settings, ${Math.round((Date.now() - t0) / 1000)} s; ${n} joints in the ruled band, ${nNew} NEW (the base rule misses them); by stage: ${JSON.stringify(per)}`);
