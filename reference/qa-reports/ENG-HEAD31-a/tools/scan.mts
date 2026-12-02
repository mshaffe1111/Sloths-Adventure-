// the engine tree's own rolls: 3-1's draft row + the thorn toy (towerBeds.test.ts (2)'s kit), seeds 1..N both settings: head-room hits
const R = process.argv[2], N = Number(process.argv[3] ?? 30);
await import(`${R}/src/game/headlessDom.ts`);
const { readyDraft } = await import(`${R}/tools/engine/draft.ts`);
const { generateAllLevels } = await import(`${R}/src/game/worldsData.ts`);
const { buildGen2Stage } = await import(`${R}/src/game/gen2/pipeline.ts`);
const { LISTED } = await import(`${R}/src/game/gen2/listed.ts`);
const { W3_DOWN } = await import(`${R}/src/game/gen2/worlds/w3.ts`);
readyDraft('3-1');
const cfg = { ...generateAllLevels().find((c: any) => c.id === '3-1' && !c.secret)!, unlocked: true };
const base = LISTED['3-1'].kit();
const drops = W3_DOWN.find((s: any) => s.pieces.some((p: any) => p.key === 'b' && p.place.kind === 'jump'))!;
const toy = { ...drops, id: 'w3-thorn-toy', maxPerStage: 1,
  pieces: drops.pieces.map((p: any) => (p.key === 'b' && p.place.kind === 'jump' ? { ...p, place: { ...p.place, hurt: true, gapPx: [80, 89] } } : p)) };
const kits = { draft: base, toy: { ...base, manifest: { ...base.manifest, sections: [...base.manifest.sections, toy] } } };
const capShelf = (p: any, all: readonly any[]) => p.type === 'bouncy' && Math.round(p.width) === 70 ? all.find((q) => q !== p && q.type !== 'bouncy' && Math.abs(q.y - (p.y + 30)) <= 1 && q.x <= p.x && q.x + q.width >= p.x + p.width) : undefined;
let rolls = 0, bad = 0, refused = 0;
for (const [kn, kit] of Object.entries(kits)) for (const d of ['normal', 'easy'] as const) for (let seed = 1; seed <= N; seed++) {
  let st: any;
  try { st = buildGen2Stage({ config: cfg, kit, seed, difficulty: d }); } catch (e) { refused++; continue; }
  rolls++;
  const P = st.platforms.filter((p: any) => p.type !== 'fragile' && p.type !== 'block' && p.y < st.gen2.tower!.floorY - 1);
  let n = 0;
  for (const a of P) for (const b of P) { const across = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x), over = a.y - b.y; if (across > 30 && over > 1 && over < 84 && capShelf(b, P) !== a) { n++; console.log(`${kn} seed ${seed} ${d}: x ${a.x}-${a.x + a.width}, y ${a.y} lies ${over} px under x ${b.x}-${b.x + b.width}, y ${b.y}`); } }
  if (n) bad++;
}
console.log(`SCAN counts: ${bad} of ${rolls} built rolls breach (${refused} refused), seeds 1-${N}, kits draft+toy, both settings`);
