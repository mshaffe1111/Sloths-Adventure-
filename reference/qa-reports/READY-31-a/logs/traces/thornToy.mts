// w3Thorns' thorn toy, normal/easy seeds 1-3: each bed, the PAINTED pieces at its height (the test's reading), and every solid at its height
const [T, mode] = process.argv.slice(2);
await import(`${T}/src/game/headlessDom.ts`);
if (mode === 'draft') (await import(`${T}/tools/engine/draft.ts`)).readyDraft('3-1'); else (await import(`${T}/tools/engine/byNumber.ts`)).rollByNumber('3-1');
const { generateAllLevels } = await import(`${T}/src/game/worldsData.ts`);
const P = await import(`${T}/src/game/gen2/pipeline.ts`);
const { LISTED } = await import(`${T}/src/game/gen2/listed.ts`);
const { W3_DOWN } = await import(`${T}/src/game/gen2/worlds/w3.ts`);
const { paintedPlatforms } = await import(`${T}/src/game/protoArt.ts`);
const cfg = { ...generateAllLevels().find((c: any) => c.id === '3-1' && !c.secret)!, unlocked: true };
const base = LISTED['3-1'].kit();
const drops = W3_DOWN.find((s: any) => s.pieces.some((p: any) => p.key === 'b' && p.place.kind === 'jump'))!;
const toy = { ...drops, id: 'w3-thorn-toy', maxPerStage: 1, pieces: drops.pieces.map((p: any) => (p.key === 'b' && p.place.kind === 'jump' ? { ...p, place: { ...p.place, hurt: true, gapPx: [80, 89] } } : p)) };
const kit = { ...base, manifest: { ...base.manifest, sections: [...base.manifest.sections, toy] } };
console.log('HURT_BASE_LIP', P.HURT_BASE_LIP, 'kit', base.id ?? base.manifest?.id);
for (const d of ['normal']) for (const seed of [1, 2]) {
  const st = P.buildGen2Stage({ config: cfg, kit, seed, difficulty: d });
  const painted = paintedPlatforms(st.platforms);
  for (const h of st.platforms.filter((p: any) => p.pit === 'hurt' && !p.broken)) {
    const at = st.platforms.filter((q: any) => q !== h && q.type === 'solid' && !q.broken && Math.abs(q.y - h.y) <= 2 && q.x < h.x + h.width + 120 && q.x + q.width > h.x - 120);
    const sec = st.gen2.sections.find((s: any) => h.x >= s.x0 && h.x < s.x1 && (s.y0 === undefined || true));
    console.log(`${d} ${seed}: ${h.floorArt} bed ${h.x}..${h.x + h.width} y${h.y} | at its height: ${at.map((q: any) => `${q.x}..${q.x + q.width}${painted.has(q.id) ? ' PAINTED' : ' unpainted'}${q.decorative ? ' deco' : ''}${q.soil ? ' soil' : ''}`).join(', ') || 'none'}`);
  }
}
