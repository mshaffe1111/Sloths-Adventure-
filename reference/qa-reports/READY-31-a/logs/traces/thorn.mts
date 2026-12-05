// w3Thorns' thorn toy on the listed 3-1: each hurt bed, the solids touching its top, and which section laid them
const [T] = process.argv.slice(2);
await import(`${T}/src/game/headlessDom.ts`);
(await import(`${T}/tools/engine/byNumber.ts`)).rollByNumber('3-1');
const { generateAllLevels } = await import(`${T}/src/game/worldsData.ts`);
const { buildGen2Stage } = await import(`${T}/src/game/gen2/pipeline.ts`);
const { LISTED } = await import(`${T}/src/game/gen2/listed.ts`);
const { W3_DOWN } = await import(`${T}/src/game/gen2/worlds/w3.ts`);
const { paintedPlatforms } = await import(`${T}/src/game/protoArt.ts`);
const cfg = { ...generateAllLevels().find((c: any) => c.id === '3-1' && !c.secret)!, unlocked: true };
const base = LISTED['3-1'].kit();
const drops = W3_DOWN.find((s: any) => s.pieces.some((p: any) => p.key === 'b' && p.place.kind === 'jump'))!;
const toy = { ...drops, id: 'w3-thorn-toy', maxPerStage: 1, pieces: drops.pieces.map((p: any) => (p.key === 'b' && p.place.kind === 'jump' ? { ...p, place: { ...p.place, hurt: true, gapPx: [80, 89] } } : p)) };
const kit = { ...base, manifest: { ...base.manifest, sections: [...base.manifest.sections, toy] } };
for (const d of ['normal', 'easy']) for (const seed of [1, 2, 3]) {
  const st = buildGen2Stage({ config: cfg, kit, seed, difficulty: d });
  const painted = new Set(paintedPlatforms(st.platforms));
  const sec = (x: number, y: number) => st.gen2.sections.find((s: any) => x >= s.x0 && x < s.x1)?.template;
  for (const h of st.platforms.filter((p: any) => p.pit === 'hurt')) {
    const at = st.platforms.filter((q: any) => q !== h && q.type === 'solid' && Math.abs(q.y - h.y) <= 2 && q.x < h.x + h.width + 60 && q.x + q.width > h.x - 60);
    console.log(`${d} ${seed}: bed ${h.x}..${h.x + h.width} y${h.y} h${h.height} look ${h.look ?? h.art ?? ''} | at its top/bottom: ${at.map((q: any) => `[${q.x}..${q.x + q.width} y${q.y} h${q.height} ${q.look ?? q.art ?? q.kind ?? ''} painted ${painted.has(q)}]`).join(' ')}`);
  }
}
