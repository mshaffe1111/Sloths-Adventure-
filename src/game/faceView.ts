/**
 * faceView — WHAT THE LEVEL CHECK SEES of a stone that answers a face, and of the great hand (faceStone.ts; ENG-W7DIG; levelCheck.ts validateStage): a lift from where it rests to as
 * high as it rises, for he asks by treading, and it takes him up. Known limits, for the level's own test to play: that he can get to the stone that ASKS is not looked at (where one
 * stone asks and answers, he must get to it anyway), nor how long the answer takes. A gate that rises is no lift: it is left as it is. A stage with no face is handed back as it is.
 */
import type { FaceLaid } from './faceStone.ts';
import type { Platform } from './types.ts';

export function faceView<S extends { platforms: Platform[]; faces?: readonly FaceLaid[] }>(stage: S): S {
  const up = new Map((stage.faces ?? []).filter((f) => !f.gate && f.rise > 0).map((f) => [f.stone, f]));
  if (!up.size) return stage;
  return { ...stage, platforms: stage.platforms.map((p) => { const f = up.get(p.id); return f && !p.lift ? { ...p, lift: { top: f.baseY - f.rise, bottom: f.baseY, speed: f.speed ?? 100, wait: 0, phase: 0 } } : p; }) };
}
