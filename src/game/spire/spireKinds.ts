/**
 * WHAT A TURNING SPIRE MAY HOLD (4-9's piece 7, ENG-49B): the engine draws a spire stage by its own branch (engine.ts renderSpire), which
 * draws round, through the projecting context (spireCtx.ts), only these: the ledges (solid and crumbling: spireArt.ts, and a painted
 * piece's own platform, a frond's bridge or a bud's pad, by World 4's pieces), the climbing vines and trunks, the shimmy ropes, the zones'
 * strips (the gusts), World 4's pieces (w4Play: chimes, fronds, buds, mist, rocks), the stage's pieces (pieces/index.ts), the flags, the
 * pickups and the exit. Anything else laid on a spire would be in play but not drawn: a kind with no round draw. spireKindFaults names
 * each one, so the level check refuses it (levelCheck.ts validateStage) until its round draw is built and added here.
 */
import type { GeneratedStage } from '../stageGenerator.ts';

/** the platform kinds and painted platforms a spire draws (spireArt.ts drawLedges; w4Play's patience pieces draw their own) */
export const SPIRE_PLATFORMS = { types: ['solid', 'fragile'], art: ['frond', 'bud'] } as const;

/** every thing on a spire stage the spire does not draw round, named (empty: everything on it is drawn) */
export function spireKindFaults(st: GeneratedStage): string[] {
  if (!st.spire) return [];
  const out: string[] = [];
  for (const p of st.platforms) {
    if (!(SPIRE_PLATFORMS.types as readonly string[]).includes(p.type)) out.push(`a ${p.type} platform at x ${Math.round(p.x)} (the spire draws solid and crumbling ledges)`);
    else if (p.art && !(SPIRE_PLATFORMS.art as readonly string[]).includes(p.art)) out.push(`a painted '${p.art}' platform at x ${Math.round(p.x)} (no round draw)`);
  }
  for (const e of st.enemies ?? []) out.push(`a ${e.type} at x ${Math.round(e.x)} (no creature has a round draw yet)`);
  for (const v of st.vines) if (v.vineType === 'swing_liana') out.push(`a swinging liana at x ${Math.round(v.x)} (only climbing vines are drawn round)`);
  if ((st.trees ?? []).length) out.push(`${st.trees.length} trees (no round draw)`);
  if (st.waterY !== undefined || (st.rivers ?? []).length) out.push('water (no round draw)');
  if ((st.nets ?? []).length) out.push(`${st.nets!.length} nets (no round draw)`);
  return out;
}
