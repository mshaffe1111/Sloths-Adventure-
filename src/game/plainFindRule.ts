/**
 * plainFindRule — WHAT A FIND IN PLAIN SIGHT MUST PROVE (the lead's design ruling, 12-23, for one find, 6-6's feather). Every other keepsake lies under a
 * fern, and the fern is what makes it a find. This one lies open in the water: there the DANGER hides it. So it proves more than a ferned one does:
 *   it lies under water, over the bed
 *   gray water has him where he takes it: no light ever falls there
 *   from the light he gets to it and back with time to spare in the gray's own grace, and dry wood stands close by
 *   he sees it from dry wood before he has to choose, on both screens
 *   it is as far from the start and the exit as every find (START_EXIT)
 * It takes every light as lit, and a moving one as wherever it goes: that the light is there when he comes is for the level's own test to play (ENG-W6LIGHTS's read; directLevel66.test.ts).
 * Pure; read by finds.test.ts on both settings. No stage id, world number or x of its own.
 */
import { waysOut, type OpenWaterRow } from './openWater.ts';
import { LIGHT, lightReach } from './waterLight.ts';
import type { Platform } from './types.ts';

export const START_EXIT = 320;
export const PLAIN = {
  /** how sure he swims (px/s: under his own speed), and the share of the grace the way there and back may take */
  swim: 200, share: 0.6,
  /** seen from dry wood: the wood ends within this of it (an upright screen shows about 260 px ahead of him), and it is no deeper under that wood (a sideways screen shows about 260 px under his feet) */
  ahead: 200, under: 230,
} as const;

export interface PlainStage { platforms: Platform[]; openWater?: OpenWaterRow[]; spawnX: number; exitTotemX: number }

/** what is wrong with a find that lies open at (x, y), in words; [] when it may */
export function plainFindFaults(st: PlainStage, c: { x: number; y: number }, easy: boolean): string[] {
  const bad: string[] = [], w = (st.openWater ?? []).find((q) => c.x > q.x0 && c.x < q.x1 && c.y > q.y && c.y < q.bed);
  if (Math.abs(c.x - st.spawnX) <= START_EXIT || Math.abs(c.x - st.exitTotemX) <= START_EXIT) bad.push(`it is within ${START_EXIT} px of the start or the exit`);
  if (!w) { bad.push('it lies open and not under water: a find on dry ground is hidden by a fern'); return bad; }
  const lit = (w.lights ?? []).map((l) => lightReach(l, easy));
  if (w.kind !== 'gray' || lit.some(([a, z]) => c.x >= a && c.x <= z)) { bad.push('nothing endangers him where he takes it: gray water that no light falls on, or a fern'); return bad; }
  const outs = waysOut(w, st.platforms), grace = LIGHT.grace[easy ? 'easy' : 'normal'];
  const off = Math.min(...lit.map(([a, z]) => (c.x < a ? a - c.x : c.x - z)));
  if (!((2 * off) / PLAIN.swim <= grace * PLAIN.share)) bad.push(`from the light and back is ${Number.isFinite(off) ? `${((2 * off) / PLAIN.swim).toFixed(2)} s` : 'for ever: no light on this water'}, over ${(grace * PLAIN.share).toFixed(2)} s of the gray's ${grace} s`);
  const seen = outs.some((p) => Math.max(p.x - c.x, c.x - p.x - p.width, 0) <= PLAIN.ahead && c.y - p.y <= PLAIN.under && c.y > p.y);
  if (!seen) bad.push(`no dry wood within ${PLAIN.ahead} px of it and ${PLAIN.under} px over it: he does not see it, upright and sideways, before he has to choose`);
  return bad;
}
