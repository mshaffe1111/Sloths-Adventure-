// bisect probe: the thorn toy (w3Thorns' recipe) on 3-1, normal seed 1: every bed has painted shelf under it lip to lip (the test's reading)
// exit 0 good, 1 bad, 125 cannot tell
const T = process.cwd();
const fs = await import('node:fs');
try {
  await import(`${T}/src/game/headlessDom.ts`);
  if (fs.existsSync(`${T}/tools/engine/byNumber.ts`)) { const L = await import(`${T}/src/game/gen2/listed.ts`); if (!L.LISTED['3-1']) (await import(`${T}/tools/engine/draft.ts`)).readyDraft('3-1'); else (await import(`${T}/tools/engine/byNumber.ts`)).rollByNumber('3-1'); }
  else (await import(`${T}/tools/engine/draft.ts`)).readyDraft('3-1');
  const { generateAllLevels } = await import(`${T}/src/game/worldsData.ts`);
  const P = await import(`${T}/src/game/gen2/pipeline.ts`);
  const { LISTED } = await import(`${T}/src/game/gen2/listed.ts`);
  const { W3_DOWN } = await import(`${T}/src/game/gen2/worlds/w3.ts`);
  const { paintedPlatforms } = await import(`${T}/src/game/protoArt.ts`);
  if (!P.HURT_BASE_LIP) process.exit(125);
  const cfg = { ...generateAllLevels().find((c: any) => c.id === '3-1' && !c.secret)!, unlocked: true };
  const base = LISTED['3-1'].kit();
  const drops = W3_DOWN.find((s: any) => s.pieces.some((p: any) => p.key === 'b' && p.place.kind === 'jump'));
  if (!drops) process.exit(125);
  const toy = { ...drops, id: 'w3-thorn-toy', maxPerStage: 1, pieces: drops.pieces.map((p: any) => (p.key === 'b' && p.place.kind === 'jump' ? { ...p, place: { ...p.place, hurt: true, gapPx: [80, 89] } } : p)) };
  const kit = { ...base, manifest: { ...base.manifest, sections: [...base.manifest.sections, toy] } };
  const st = P.buildGen2Stage({ config: cfg, kit, seed: 1, difficulty: 'normal' });
  const painted = paintedPlatforms(st.platforms);
  let beds = 0, floats = 0;
  for (const h of st.platforms.filter((p: any) => p.pit === 'hurt' && !p.broken)) {
    beds++;
    const under = st.platforms.filter((q: any) => q.type === 'solid' && !q.broken && Math.abs(q.y - h.y) <= 2 && painted.has(q.id)).sort((a: any, b: any) => a.x - b.x);
    const w0 = h.x - P.HURT_BASE_LIP, w1 = h.x + h.width + P.HURT_BASE_LIP; let reach = w0;
    for (const q of under) if (q.x <= reach + 2 && q.x + q.width > reach) reach = q.x + q.width;
    if (!(under.some((q: any) => q.x <= w0 + 2 && q.x + q.width > w0) && reach >= w1 - 2)) floats++;
  }
  console.log(`LIPCHECK beds ${beds} floats ${floats}`);
  process.exit(beds === 0 ? 125 : floats ? 1 : 0);
} catch (e: any) { console.log('LIPCHECK cannot run:', String(e.message).slice(0, 120)); process.exit(125); }
