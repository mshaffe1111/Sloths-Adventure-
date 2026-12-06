// ENG-W3DARK-b (R-165.659): which painted banks' tops are covered by a later-painted bank's soil AS DRAWN (protoArt groundSoil, run on
// down out of sight), ANY gap (the paint gate soilOvers skips a gap under his height, a tuck). Usage: STAGE=3-1 SEEDS=1,2 npx tsx <this>
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { groundBanks, groundSoil, groundCeilings, soilCover, SOIL_JOIN, setKitWorld, bankOpen } from '../../../../src/game/protoArt.ts';
const STAGE = process.env.STAGE ?? '3-1';
if (STAGE.startsWith('3-') && readied !== STAGE) readyDraft(STAGE);
setKitWorld(Number(STAGE[0]));
for (const seed of (process.env.SEEDS ?? '1').split(',').map(Number)) for (const d of ['normal'] as const) {
  let st: any;
  try { st = buildStage(STAGE, seed, d); } catch (e) { console.log(`${STAGE} ${d} ${seed}: THREW ${(e as Error).message.slice(0, 120)}`); continue; }
  const plats = st.platforms, banks = groundBanks(plats), cs = groundCeilings(plats);
  const regions = groundSoil(banks, undefined, cs);
  const hits: string[] = [];
  for (let i = 0; i < regions.length; i++) for (let j = 0; j < i; j++) {
    const a = regions[i].p, b = regions[j].p;
    if (b.y <= a.y + 2) continue;
    const n = soilCover(regions[i].pts, b);
    if (n > SOIL_JOIN) {
      const how = bankOpen(a, banks, undefined, cs)!;
      hits.push(`  over #${a.id} x ${Math.round(a.x)}-${Math.round(a.x + a.width)} y ${Math.round(a.y)} h ${a.height} style ${a.style ?? '-'} underside ${!!how.open.underside} -> under #${b.id} x ${Math.round(b.x)}-${Math.round(b.x + b.width)} y ${Math.round(b.y)} covered ${n} gap ${Math.round(b.y - a.y - a.height)}`);
    }
  }
  console.log(`${STAGE} ${d} ${seed}: travel ${st.gen2?.tower?.flow ?? '-'} banks ${banks.length}, ${hits.length} buried tops`);
  for (const h of hits.slice(0, Number(process.env.SHOW ?? 12))) console.log(h);
}
// (the second fault, groundLine's y-blindness: each bank's top against the darkening line the square painter lays at its middle; a top
// more than DEPTH_BELOW (0.45) of a 900 view under its line is soil drawn full dark from its lip down)
{
  const { groundLine, setDepthView } = await import('../../../../src/game/protoArt.ts');
  setDepthView(900);
  for (const seed of (process.env.SEEDS ?? '1').split(',').map(Number)) {
    let st: any;
    try { st = buildStage(STAGE, seed, 'normal'); } catch { continue; }
    const banks = groundBanks(st.platforms), cs = groundCeilings(st.platforms), line = groundLine(banks, cs);
    const rows = banks.map((b) => { const [top] = line(b.x + b.width / 2); const lineY = top + 0.55 * 900; return { b, off: Math.round(b.y - lineY), hung: !!bankOpen(b, banks, undefined, cs)?.open.underside }; });
    const dark = rows.filter((r) => r.off > 0.45 * 900), light = rows.filter((r) => r.off < -0.55 * 900);
    console.log(`${STAGE} normal ${seed}: line vs tops: ${dark.length} tops full dark (>405 under the line): ${dark.map((r) => `#${r.b.id} y ${Math.round(r.b.y)} +${r.off}${r.hung ? ' hung' : ''}`).join(', ') || '-'}; ${light.length} over the light end (<-495): ${light.map((r) => `#${r.b.id} ${r.off}${r.hung ? ' hung' : ''}`).slice(0, 8).join(', ') || '-'}`);
  }
}
