// prints the pieces and climb vines near 3-1's thorn storey (y 2661) on Normal and Easy (Normal's plan replayed), and where
// drawPerchArt (protoArt.ts:982) would put the perch art over each run-on: the art's span and its walkable top (inventory w3#perch
// walk_x0 67 / walk_x1 177 of 260)
const root = process.cwd();
await import(root + '/src/game/headlessDom.ts');
const { generateAllLevels } = await import(root + '/src/game/worldsData.ts');
const { buildGen2Stage, keptFoes } = await import(root + '/src/game/gen2/pipeline.ts');
const { listedStage } = await import(root + '/src/game/gen2/listed.ts');
const id = '3-1', seed = Number(process.argv[2] || 2), Y = Number(process.argv[3] || 2661);
const row = listedStage(id)!; const cfg = generateAllLevels().find((l: any) => l.id === id)!;
const n = buildGen2Stage({ config: cfg, kit: row.kit(), seed, difficulty: 'normal' });
const replay = { seed: n.gen2.seed, rerolls: n.gen2.rerolls, plan: n.gen2.plan, foes: [...keptFoes(n)] };
let e: any = null; try { e = buildGen2Stage({ config: cfg, kit: row.kit(), seed, difficulty: 'easy', replay }); } catch (x: any) { console.log('easy THROWS:', x.message); }
const show = (st: any, d: string) => {
  console.log(d, 'errors', JSON.stringify(st.gen2.errors ?? []));
  const ps = st.platforms.filter((p: any) => Math.abs(p.y - Y) <= 2);
  for (const p of ps) console.log(d, 'piece', p.type, p.style, 'x', p.x, '-', p.x + p.width, 'y', p.y, 'h', p.height, 'id', p.id);
  const tops = st.vines.filter((v: any) => v.vineType === 'tree_climb' && !v.rope && !v.pair && !v.field);
  for (const v of tops) if (Math.abs(v.topY - Y) < 8 || Math.abs(v.bottomY - Y) < 8) console.log(d, 'vine x', v.x, 'top', v.topY, 'bottom', v.bottomY);
  for (const p of ps) {
    if (p.height >= 50 || p.push || p.art) continue;
    const t = tops.find((v: any) => v.x >= p.x && v.x <= p.x + p.width && Math.abs(v.topY + 2 - p.y) < 4);
    if (!t || p.width > 220) { console.log(d, 'no perch for', p.x, '-', p.x + p.width); continue; }
    const w = Math.max(120, p.x + p.width - t.x + 70), x0 = t.x - w * 0.2;
    console.log(d, 'PERCH for', p.x, '-', p.x + p.width, 'trunk', t.x, 'art', x0.toFixed(1), '-', (x0 + w).toFixed(1), 'walk top', (x0 + w * 67 / 260).toFixed(1), '-', (x0 + w * 177 / 260).toFixed(1), 'box start - top start', (p.x - (x0 + w * 67 / 260)).toFixed(1));
  }
};
show(n, 'N'); if (e) show(e, 'E');
