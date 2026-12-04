const T = process.argv[2];
await import(`${T}/src/game/headlessDom.ts`);
const { TOWER } = await import(`${T}/src/game/gen2/tower.ts`);
(await import(`${T}/tools/engine/byNumber.ts`)).rollByNumber('3-1');
const { generateAllLevels } = await import(`${T}/src/game/worldsData.ts`);
const { buildGen2Stage } = await import(`${T}/src/game/gen2/pipeline.ts`);
const { LISTED } = await import(`${T}/src/game/gen2/listed.ts`);
const { W3_DOWN } = await import(`${T}/src/game/gen2/worlds/w3.ts`);
const cfg = { ...generateAllLevels().find((c: any) => c.id === '3-1' && !c.secret)!, unlocked: true };
const base = LISTED['3-1'].kit();
const drops = W3_DOWN.find((s: any) => s.pieces.some((p: any) => p.key === 'b' && p.place.kind === 'jump'))!;
const toy = { ...drops, id: 'w3-thorn-toy', maxPerStage: 1, pieces: drops.pieces.map((p: any) => (p.key === 'b' && p.place.kind === 'jump' ? { ...p, place: { ...p.place, hurt: true, gapPx: [80, 89] } } : p)) };
const kit = { ...base, manifest: { ...base.manifest, sections: [...base.manifest.sections, toy] } };
for (const d of ['normal', 'easy']) for (const seed of [1, 2, 3]) {
  const st = buildGen2Stage({ config: cfg, kit, seed, difficulty: d });
  for (const h of st.platforms.filter((p: any) => p.pit === 'hurt')) {
    const lips = st.platforms.filter((q: any) => q !== h && q.type === 'solid' && q.y < h.y - 30 && (Math.abs(q.x + q.width - h.x) < 3 || Math.abs(q.x - (h.x + h.width)) < 3));
    const hi = Math.min(...lips.map((q: any) => q.y));
    console.log(`${d} ${seed}: bed x ${h.x}..${h.x + h.width} @${h.y}; lips ${JSON.stringify(lips.map((q: any) => [q.x, q.width, q.y, q.y - h.y]))}; ${lips.length === 2 ? 'OK 2' : 'COUNT ' + lips.length}; under higher lip ${h.y - hi} (see ${TOWER.see})`);
  }
}
