// 3-1 Easy refusals by cause over seeds A..B: each seed's Normal is built, its plan replayed on Easy (as the list's finishProbe does);
// every refusal line printed, then counted by cause (numbers stripped). 'R-165.668 cause' (this script's own reading, not a's count.py):
// a blind running walk-off or blind drop off a piece whose end lies within TOWER.catchW of the stage's side (x 0 or the width).
const root = process.cwd();
await import(root + '/src/game/headlessDom.ts');
const { generateAllLevels } = await import(root + '/src/game/worldsData.ts');
const { buildGen2Stage, keptFoes } = await import(root + '/src/game/gen2/pipeline.ts');
const { listedStage } = await import(root + '/src/game/gen2/listed.ts');
const { TOWER } = await import(root + '/src/game/gen2/tower.ts');
const id = '3-1', A = Number(process.argv[2] || 1), B = Number(process.argv[3] || 200);
const row = listedStage(id)!; const cfg = generateAllLevels().find((l: any) => l.id === id)!;
const causes = new Map<string, number>(); let r668 = 0, ok = 0, nref = 0;
for (let seed = A; seed <= B; seed++) {
  let n: any;
  try { n = buildGen2Stage({ config: cfg, kit: row.kit(), seed, difficulty: 'normal' }); } catch (x: any) { nref++; console.log('seed', seed, 'NORMAL THROWS', String(x.message).slice(0, 300)); continue; }
  const W = 1280;
  const replay = { seed: n.gen2.seed, rerolls: n.gen2.rerolls, plan: n.gen2.plan, foes: [...keptFoes(n)] };
  let msg = '';
  try { const e = buildGen2Stage({ config: cfg, kit: row.kit(), seed, difficulty: 'easy', replay }); if ((e.gen2.errors ?? []).length) msg = 'errors: ' + JSON.stringify(e.gen2.errors); } catch (x: any) { msg = String(x.message); }
  if (!msg) { ok++; console.log('seed', seed, 'easy OK'); continue; }
  console.log('seed', seed, 'easy REFUSED', msg.slice(0, 400));
  const m = msg.match(/blind (running walk-off|drop) off the piece at x (\d+)-(\d+), y (\d+)/);
  const near = m ? Math.min(Number(m[2]), W - Number(m[3])) <= TOWER.catchW : false;
  const key = (m ? `blind ${m[1]} off a piece ${near ? 'within catchW of the side (R-165.668 cause)' : 'mid-tower (R-165.683)'}` : msg.replace(/gen2 3-1 \(easy\): /, '').replace(/\d+/g, '#').slice(0, 160));
  if (m && near) r668++;
  causes.set(key, (causes.get(key) ?? 0) + 1);
}
console.log(`COUNTS seeds ${A}-${B}: easy OK ${ok}, easy refused ${B - A + 1 - ok - nref}, normal refused ${nref}, R-165.668 cause ${r668}`);
for (const [k, v] of [...causes].sort((a, b) => b[1] - a[1])) console.log('  CAUSE', v, k);
