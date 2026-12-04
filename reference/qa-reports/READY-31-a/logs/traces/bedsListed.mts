// w3Thorns' NO BED FLOATS reading over 3-1's LISTED layouts (every proven seed, both settings, built as Play builds them: libstage buildListed)
const [T] = process.argv.slice(2);
await import(`${T}/src/game/headlessDom.ts`);
const { listedEntries, buildListed } = await import(`${T}/tools/engine/libstage.ts`);
const { HURT_BASE_LIP } = await import(`${T}/src/game/gen2/pipeline.ts`);
const { paintedPlatforms } = await import(`${T}/src/game/protoArt.ts`);
const BED_REST = 2;
const E = listedEntries('3-1');
let beds = 0, floats = 0; const bad: string[] = []; const errs: string[] = [];
for (const d of ['normal', 'easy']) for (const e of E) {
  let st: any; try { st = buildListed('3-1', e.i, d); } catch (x: any) { errs.push(`${d} i${e.i} seed ${e.seed}: ${String(x.message).slice(0, 120)}`); continue; }
  const painted = paintedPlatforms(st.platforms);
  for (const h of st.platforms.filter((p: any) => p.pit === 'hurt' && !p.broken)) {
    beds++;
    const under = st.platforms.filter((q: any) => q.type === 'solid' && !q.broken && Math.abs(q.y - h.y) <= BED_REST && painted.has(q.id)).sort((a: any, b: any) => a.x - b.x);
    const want0 = h.x - HURT_BASE_LIP, want1 = h.x + h.width + HURT_BASE_LIP;
    let reach = want0;
    for (const q of under) if (q.x <= reach + BED_REST && q.x + q.width > reach) reach = q.x + q.width;
    const startOk = under.some((q: any) => q.x <= want0 + BED_REST && q.x + q.width > want0);
    if (!(startOk && reach >= want1 - BED_REST)) { floats++; bad.push(`${d} i${e.i} seed ${e.seed}: ${h.floorArt} bed x ${h.x}..${h.x + h.width} y ${h.y}: painted ${startOk ? want0 : 'nothing'}..${reach} (want ${want0}..${want1})`); }
  }
}
console.log(`listed 3-1: ${E.length} seeds x 2 settings; beds ${beds}; floating ${floats}; build errors ${errs.length}`);
for (const b of bad) console.log('  FLOATS', b);
for (const x of errs.slice(0, 5)) console.log('  ERR', x);
