/**
 * dangerRim — who wears the ember rim (readable.ts drawAura 'danger', drawn by engine.ts round every animal): everything that can hurt
 * him, always. A WANT's body (Enemy.kitWant, the want kit: 3-9's pangolin mum, the jaguar cub) is someone to help, not an enemy: it
 * wears the rim ONLY while its act can hurt him, its tell into a hurting act (state 'rear', then 'strike'), never standing, held by its
 * want ('held'), winded ('recover'), calmed ('calm'), nor on a free run (core.ts sparedPass: it cannot hurt). The lead's ruling 12-12.
 */
import { AURA_RING } from './readable.ts';

/** the rim is drawn round an animal at this share of its size, each way (engine.ts: drawAura's half-size is its width and height times it) */
export const RIM_SIZE = 0.8;

/** the box an animal's rim is drawn in, round its middle (x, y): what a camera frame keeps whole (engine.ts, a wanting animal near him) */
export function rimBox(e: { x: number; y: number; width: number; height: number }): { x0: number; x1: number; y0: number; y1: number } {
  const rx = e.width * RIM_SIZE * AURA_RING, ry = e.height * RIM_SIZE * AURA_RING;
  return { x0: e.x - rx, x1: e.x + rx, y0: e.y - ry, y1: e.y + ry };
}

export interface RimBody {
  defeated: boolean;
  glide?: number;
  kitWant?: string;
  state?: string;
  /** its kit state's phase (castPlay: the PredatorState), when it has one */
  kit?: { phase?: string } | null;
}

/** does this animal wear the danger rim now? `spared`: its act now (or the one it tells) is a free run that cannot hurt */
export function wearsDangerRim(e: RimBody, spared = false): boolean {
  if (e.defeated || e.glide !== undefined || e.kit?.phase === 'calm') return false;
  if (!e.kitWant) return true;
  return (e.state === 'rear' || e.state === 'strike') && !spared;
}
