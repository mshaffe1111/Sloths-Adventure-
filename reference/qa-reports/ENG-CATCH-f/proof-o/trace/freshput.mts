// read-only scratch: rowtrace.mts, but on the first frame the bot is put down at PUT=x,y with the call a rescue put-back makes (firsttimer.ts:4526 placeAt): fresh state, no rescue history
// read-only scratch: one castBots row on the tree at ROOT, run EXACTLY as castRun runs it (cap 1200, dotSetting), writing
// every frame (t x y grounded standingOn) to OUT.path and the stage's wood at the first frame to OUT.wood; prints end/time/rescues.
// ROOT=<tree> OUT=<prefix> npx tsx rowtrace.mts <stage> <bot> <setting> <seed>
const ROOT = process.env.ROOT!, OUT = process.env.OUT!;
const [stage, botName, setting, seedS] = process.argv.slice(2);
await import(ROOT + '/src/game/headlessDom.ts');
const { firstTimer } = await import(ROOT + '/tools/inspect/firsttimer.ts');
const { CAST_BOTS } = await import(ROOT + '/tools/inspect/castBots.ts');
const fs = await import('node:fs');
const who = (CAST_BOTS as any)[botName][setting];
const path: string[] = []; let wood: string[] | null = null; let prevR = 0; const resc: string[] = [];
const r = firstTimer(stage, Number(seedS), who, { cap: 1200, dotSetting: true, onFrame(sim: any, b: any) {
  if (!wood && process.env.PUT) { const [px, py] = process.env.PUT.split(",").map(Number); (b as any).placeAt(px, py); }
  if (!wood) fs.writeFileSync(OUT + ".vines", (sim.vines as any[]).map((v) => `${v.id} ${Math.round(v.x)} ${Math.round(v.topY)} ${Math.round(v.bottomY)} ${v.vineType}`).join("\n") + "\n");
  if (!wood) wood = (sim.platforms as any[]).filter((q) => q.type !== 'drift').map((q) => `${q.id} ${Math.round(q.x)} ${Math.round(q.x + q.width)} ${Math.round(q.y)} ${q.type}${q.style ? ' ' + q.style : ''}`);
  const p = sim.p;
  path.push(`${b.t.toFixed(3)} ${p.x.toFixed(1)} ${p.y.toFixed(1)} ${p.grounded ? 1 : 0} ${sim.standingOn}`);
  if (b.rescues !== prevR) { prevR = b.rescues; resc.push(`rescue ${prevR} at ${b.t.toFixed(2)} s put at ${Math.round(p.x)},${Math.round(p.y)}`); }
} } as any);
fs.writeFileSync(OUT + '.path', path.join('\n') + '\n');
fs.writeFileSync(OUT + '.wood', wood!.join('\n') + '\n');
console.log(`${stage} ${botName} ${setting} ${seedS} on ${ROOT.split('/').pop()}: end ${r.end} pass ${(r as any).pass} time ${r.time ?? ''} rescues ${prevR}; stuck ${JSON.stringify((r as any).stuck ?? []).slice(0, 300)}`);
for (const l of resc) console.log('  ' + l);
