const root = process.cwd();
await import(root + '/src/game/headlessDom.ts');
const { generateAllLevels } = await import(root + '/src/game/worldsData.ts');
const { buildGen2Stage, keptFoes } = await import(root + '/src/game/gen2/pipeline.ts');
const { listedStage } = await import(root + '/src/game/gen2/listed.ts');
const row = listedStage('3-1')!; const cfg = generateAllLevels().find((l: any) => l.id === '3-1')!;
for (const d of ['normal', 'easy'] as const) {
  const n = buildGen2Stage({ config: cfg, kit: row.kit(), seed: 2, difficulty: 'normal' });
  const st = d === 'normal' ? n : buildGen2Stage({ config: cfg, kit: row.kit(), seed: 2, difficulty: 'easy', replay: { seed: n.gen2.seed, rerolls: n.gen2.rerolls, plan: n.gen2.plan, foes: [...keptFoes(n)] } });
  const keys = ['width', 'worldWidth', 'levelWidth'].map((k) => `${k}=${(st as any)[k]}`).join(' ');
  const near = st.platforms.filter((p: any) => p.y < 2700 && p.y + (p.height || 0) > 2600 && p.x + p.width > 1250).map((p: any) => `${p.type} ${Math.round(p.x)}-${Math.round(p.x + p.width)} y${Math.round(p.y)} h${Math.round(p.height)}`);
  console.log(d, keys, JSON.stringify(near), 'walls:', JSON.stringify(((st as any).walls || []).slice(0, 4)));
}
