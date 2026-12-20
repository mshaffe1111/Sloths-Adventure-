// REL-45: which built stages have a puzzle room (kit room) with a floor 200 px or more under its box (stillSpot.test's property)
const root = process.argv[2];
await import(root + '/src/game/headlessDom.ts');
const { generateAllLevels } = await import(root + '/src/game/worldsData.ts');
const { RealPlay } = await import(root + '/src/game/realPlay.ts');
const out: string[] = [];
for (const l of generateAllLevels()) {
  if (l.secret) continue;
  for (const seed of [1, 8]) {
    let r: any;
    try { r = new RealPlay(l.id, seed); } catch { continue; }
    const rooms = r.e.kit?.rooms ?? [];
    if (!rooms.length) continue;
    const fl = r.platforms.filter((q: any) => q.type === 'solid' && q.height === 24 && q.width >= 120);
    for (const rm of rooms) {
      const hit = fl.find((q: any) => { const lo = Math.max(q.x, rm.box.x0) + 20, hi = Math.min(q.x + q.width, rm.box.x1) - 20; return q.y - rm.box.y1 >= 200 && hi - lo >= 40; });
      if (hit) { out.push(`${l.id} seed ${seed}: room ${rm.kind ?? rm.id ?? '?'} box ${Math.round(rm.box.x0)}-${Math.round(rm.box.x1)} y1 ${Math.round(rm.box.y1)}; floor ${Math.round(hit.x)} y ${hit.y}`); break; }
    }
  }
}
console.log(out.join('\n') || 'none');
