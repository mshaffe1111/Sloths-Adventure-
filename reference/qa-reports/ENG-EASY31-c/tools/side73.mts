// 3-1 seed 73: the pieces and climb vines at a given y on Normal and on Easy (Normal's plan replayed), the stage's tower side(s) there,
// and whether the piece's end lies within TOWER.catchW of the side it faces (rule 4d's reach). Read on whichever tree it runs in.
const root = process.cwd();
await import(root + '/src/game/headlessDom.ts');
const { generateAllLevels } = await import(root + '/src/game/worldsData.ts');
const { buildGen2Stage, keptFoes } = await import(root + '/src/game/gen2/pipeline.ts');
const { listedStage } = await import(root + '/src/game/gen2/listed.ts');
const { TOWER } = await import(root + '/src/game/gen2/tower.ts');
const id = '3-1', seed = Number(process.argv[2] || 73), Y = Number(process.argv[3] || 2717);
const row = listedStage(id)!; const cfg = generateAllLevels().find((l: any) => l.id === id)!;
const n = buildGen2Stage({ config: cfg, kit: row.kit(), seed, difficulty: 'normal' });
console.log('catchW', TOWER.catchW, 'wall', TOWER.wall, 'stage width', n.width ?? n.worldWidth);
const replay = { seed: n.gen2.seed, rerolls: n.gen2.rerolls, plan: n.gen2.plan, foes: [...keptFoes(n)] };
let e: any = null; try { e = buildGen2Stage({ config: cfg, kit: row.kit(), seed, difficulty: 'easy', replay }); } catch (x: any) { console.log('easy THROWS:', String(x.message).slice(0, 400)); }
const show = (st: any, d: string) => {
  console.log(d, 'errors', JSON.stringify(st.gen2.errors ?? []).slice(0, 600));
  const ps = st.platforms.filter((p: any) => Math.abs(p.y - Y) <= 60).sort((a: any, b: any) => a.y - b.y || a.x - b.x);
  for (const p of ps) console.log(d, 'piece', p.type, p.style, 'x', p.x, '-', p.x + p.width, 'y', p.y, 'h', p.height, 'id', p.id);
  // (the walls at that height: blocks taller than a storey reaching across Y)
  const walls = st.platforms.filter((p: any) => p.y <= Y && p.y + p.height >= Y && p.height > 300);
  for (const w of walls) console.log(d, 'wall/block across y', w.style, 'x', w.x, '-', w.x + w.width, 'y', w.y, '-', w.y + w.height);
  for (const v of st.vines) if (v.topY <= Y + 60 && v.bottomY >= Y - 60) console.log(d, 'vine', v.vineType, 'x', v.x, 'top', v.topY, 'bottom', v.bottomY);
};
show(n, 'N'); if (e) show(e, 'E');
