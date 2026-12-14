/**
 * The preload keys (stageSheets.ts) a BUILT stage draws from its own pieces: its creatures (foe:), World 1's second sheet (props2), World 2's
 * new sheet (w2-new), a walking giant (giant), a roof-rail hunter (rail), World 3's painted hum pieces (hum-thread, hum-drip, hum-grotto) and
 * its lit caps (w3-caps). ONE reading, called by stageSheets.test.ts and the registration check (tools/engine/registrycheck.ts), so the
 * gate judges what the test judges (ENG-36R: registrycheck read only foe: and props2, and 3-6's missing row passed it).
 */
import type { GeneratedStage } from './stageGenerator.ts';
import { stageAnims, stageExtras, stageFriends, stagePainted39, stageRails } from './sheetWarm.ts';
import { throughFloor } from './w3CapsArt.ts';

export function stageDrawKeys(st: GeneratedStage): string[] {
  // (World 2's new sheet where its dressing lays a piece from it: riverArt.ts drawW2Decor `nw`, w2NewArt.ts; 2-3's post, BUILD-23b)
  const w2New = ((st as { proto?: { decor?: Array<{ nw?: string }> } }).proto?.decor ?? []).some((q) => !!q.nw);
  // (World 3's painted hum pieces, humArt.ts, ENG-34P: a thread, a drip (a pod with no vine), a backdrop; a lit cap is World 3's cap)
  const hum = [
    ...(st.threads?.length ? ['hum-thread'] : []),
    ...((st.pods ?? []).some((q) => q.vine === undefined) ? ['hum-drip'] : []),
    // (the grotto sheet only for a 'grotto' backdrop: 3-8's 'shaft' is beadRoomArt.ts's own picture, baked when its piece starts,
    //  pieces/backdropPiece.ts start(): warmBeadRoomArt(); ENG-38B)
    ...(st.backdrops?.some((b) => b.kind === 'grotto') ? ['hum-grotto'] : []),
    ...(st.platforms.some((q) => q.pad?.look === 'cap') ? ['w3-caps'] : []),
  ];
  // (a walking giant: its painted pictures, giantArt.ts, ENG-33T; a roof-rail hunter: its painted pieces, railArt.ts, the 'rail' key)
  return [
    ...stageAnims(st as never).map((n) => `foe:${n}`),
    ...(stageExtras(st as never).props2 ? ['props2'] : []),
    ...(w2New ? ['w2-new'] : []),
    ...(st.gaits?.length ? ['giant'] : []),
    ...(stageRails(st as never) ? ['rail'] : []),
    ...(stagePainted39(st as never) ? ['w39'] : []),
    ...(stageFriends(st as never) ? ['friends'] : []),
    ...hum,
  ];
}

/** does a World 3 stage draw from its caps sheet (w3CapsArt.ts): a cap over a 'fungus_shelf' piece (protoArt.ts), or the snapped trunk top
 *  where a down tower's trunk goes through a floor (engine.ts wayDownTrunks, throughFloor). The caller asks it of World 3's stages only
 *  (stageSheets.ts W3_CAP_STAGES); the same reading in stageSheets.test.ts and registrycheck.ts */
export function drawsCapsSheet(st: GeneratedStage, travel?: string): boolean {
  return st.platforms.some((p) => p.style === 'fungus_shelf') || (travel === 'down' && st.vines.some((q) => q.vineType === 'tree_climb' && throughFloor(q, st.platforms)));
}
