// R-165.665 (Easy's wider landings sealing a down tower's drop): over 3-1 Easy seeds A..B (Normal's plan replayed on Easy, as the list
// plays it), easyMode.ts easyStage is applied to the built Easy stage and every piece it widens or moves (x or width changed) and every
// piece it adds is counted. Prints per seed and a COUNTS line: widened pieces, added pieces.
const root = process.cwd();
await import(root + '/src/game/headlessDom.ts');
const { generateAllLevels } = await import(root + '/src/game/worldsData.ts');
const { buildGen2Stage, keptFoes } = await import(root + '/src/game/gen2/pipeline.ts');
const { listedStage } = await import(root + '/src/game/gen2/listed.ts');
const { easyStage } = await import(root + '/src/game/easyMode.ts');
const id = '3-1', A = Number(process.argv[2] || 1), B = Number(process.argv[3] || 200);
const row = listedStage(id)!; const cfg = generateAllLevels().find((l: any) => l.id === id)!;
let widened = 0, added = 0, rolls = 0, refused = 0;
for (let seed = A; seed <= B; seed++) {
  let e: any;
  try {
    const n = buildGen2Stage({ config: cfg, kit: row.kit(), seed, difficulty: 'normal' });
    const replay = { seed: n.gen2.seed, rerolls: n.gen2.rerolls, plan: n.gen2.plan, foes: [...keptFoes(n)] };
    e = buildGen2Stage({ config: cfg, kit: row.kit(), seed, difficulty: 'easy', replay });
  } catch (x: any) { refused++; console.log('seed', seed, 'REFUSED (not counted)', String(x.message).slice(0, 160)); continue; }
  rolls++;
  const before = new Map(e.platforms.map((p: any) => [p.id, { x: p.x, w: p.width }]));
  const st = easyStage(e);
  let w = 0, a = 0;
  for (const p of st.platforms) { const b: any = before.get(p.id); if (!b) a++; else if (b.x !== p.x || b.w !== p.width) w++; }
  widened += w; added += a;
  console.log('seed', seed, 'widened', w, 'added', a);
}
console.log(`COUNTS 3-1 Easy seeds ${A}-${B}: rolls built ${rolls}, refused ${refused}; easyMode widened ${widened}, added ${added}`);
