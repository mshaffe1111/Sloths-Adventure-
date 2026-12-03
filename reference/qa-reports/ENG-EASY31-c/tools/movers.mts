// 3-1 seeds A..B on this tree: for Normal and for Easy (Normal's plan replayed) one line each: the build's fingerprint (every piece's
// x, y, width, height, type, style; every vine), its rerolls, and every run-on into a side wider than rule 1's reach (a solid branch
// h <= 24 that ends at x 0 or at the width, wider than TOWER.wall + 40: the shape only rule 4d lays). Run on two trees and diff by seed.
import { createHash } from 'node:crypto';
const root = process.cwd();
await import(root + '/src/game/headlessDom.ts');
const { generateAllLevels } = await import(root + '/src/game/worldsData.ts');
const { buildGen2Stage, keptFoes } = await import(root + '/src/game/gen2/pipeline.ts');
const { listedStage } = await import(root + '/src/game/gen2/listed.ts');
const { TOWER } = await import(root + '/src/game/gen2/tower.ts');
const id = '3-1', A = Number(process.argv[2] || 1), B = Number(process.argv[3] || 200), W = 1280, R1 = TOWER.wall + 40;
const row = listedStage(id)!; const cfg = generateAllLevels().find((l: any) => l.id === id)!;
const fp = (st: any) => createHash('sha1').update(JSON.stringify([st.platforms.map((p: any) => [p.x, p.y, p.width, p.height, p.type, p.style]), st.vines.map((v: any) => [v.x, v.topY, v.bottomY])])).digest('hex').slice(0, 12);
const runOns = (st: any) => st.platforms.filter((p: any) => p.type === 'solid' && p.height <= 24 && (p.x <= 0 || p.x + p.width >= W) && p.width > R1 && p.width <= TOWER.catchW + 1).map((p: any) => `${p.x}-${p.x + p.width}@${p.y}`).join(' ') || '-';
for (let seed = A; seed <= B; seed++) {
  let n: any;
  try { n = buildGen2Stage({ config: cfg, kit: row.kit(), seed, difficulty: 'normal' }); } catch (x: any) { console.log(`seed ${seed} N THROWS ${String(x.message).slice(0, 200)}`); continue; }
  console.log(`seed ${seed} N fp ${fp(n)} rerolls ${JSON.stringify(n.gen2.rerolls ?? null)} wideRunOns ${runOns(n)}`);
  const replay = { seed: n.gen2.seed, rerolls: n.gen2.rerolls, plan: n.gen2.plan, foes: [...keptFoes(n)] };
  try { const e = buildGen2Stage({ config: cfg, kit: row.kit(), seed, difficulty: 'easy', replay }); console.log(`seed ${seed} E fp ${fp(e)} wideRunOns ${runOns(e)}`); }
  catch (x: any) { console.log(`seed ${seed} E REFUSED ${String(x.message).replace(/\s+/g, ' ').slice(0, 220)}`); }
}
