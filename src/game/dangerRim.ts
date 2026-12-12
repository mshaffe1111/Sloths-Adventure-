/**
 * dangerRim — who wears the ember rim (readable.ts drawAura 'danger', drawn by engine.ts round every animal): everything that can hurt
 * him, always. A WANT's body (Enemy.kitWant, the want kit: 3-9's pangolin mum, the jaguar cub) is someone to help, not an enemy: it
 * wears the rim ONLY while its act can hurt him, its tell into a hurting act (state 'rear', then 'strike'), never standing, held by its
 * want ('held'), winded ('recover'), calmed ('calm'), nor on a free run (core.ts sparedPass: it cannot hurt). The lead's ruling 12-12.
 */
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
