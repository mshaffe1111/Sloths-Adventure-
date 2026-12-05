// ENG-31FIX probe: what a listed 3-1 layout holds in the sideways view at a spot: pieces by kind, and the stage's densest view.
//   npx tsx viewCount.mts <root> <list index> <camX> <camY> [w=880] [h=400]
const R = process.argv[2].replace(/\/?$/, '/');
await import(R + 'src/game/headlessDom.ts');
const { buildListed } = await import(R + 'tools/engine/libstage.ts');
const i = Number(process.argv[3]), cx = Number(process.argv[4]), cy = Number(process.argv[5]), W = Number(process.argv[6] ?? 880), H = Number(process.argv[7] ?? 400);
const st: any = buildListed('3-1', i, 'normal');
const kind = (p: any) => `${p.type}${p.height && p.height > 30 ? ':bank' : ':bough'}${p.style ? ':' + p.style : ''}`;
const inBox = (p: any, x: number, y: number) => p.x < x + W && p.x + p.width > x && p.y < y + H && p.y + (p.height ?? 24) > y;
const count = (x: number, y: number) => { const m: Record<string, number> = {}; for (const p of st.platforms) if (inBox(p, x, y)) m[kind(p)] = (m[kind(p)] ?? 0) + 1; return m; };
const zones = (x: number, y: number) => { const m: Record<string, number> = {}; for (const z of st.zones ?? []) if (z.x0 < x + W && z.x1 > x && (z.top ?? z.baseY - 200) < y + H && (z.bottom ?? z.baseY) > y) m[z.kind] = (m[z.kind] ?? 0) + 1; return m; };
console.log(`list index ${i} seed ${st.gen2.seed}: ${st.platforms.length} pieces; view at cam (${cx}, ${cy}) ${W}x${H}: ${JSON.stringify(count(cx, cy))}; zones ${JSON.stringify(zones(cx, cy))}`);
let best = { n: 0, y: 0 };
for (let y = 0; y < 12500; y += 40) { const n = st.platforms.filter((p: any) => (p.height ?? 24) <= 30 && inBox(p, 136, y)).length; if (n > best.n) best = { n, y }; }
console.log(`  the densest ${W}x${H} view down the stage (cam x 136): ${best.n} boughs at cam y ${best.y}`);
