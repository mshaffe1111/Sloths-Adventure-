/**
 * humPoint — the HUM COMPASS (3-7's pieces, ENG-37B P3): a low hum placed at one point of a direct level (direct/lay.ts layout row
 * `hum: {x, y}`) that grows louder as he comes nearer. It is a compass for the ear only: nothing in the stage reads it, no bot hears it,
 * and a player with the sound off loses nothing (the level's way is always seen too).
 *
 * The level is a PURE function of his distance to the point (this file): silent past its reach (the row's `reach`, default HUM.reach), rising on a smooth curve to its loudest
 * inside `near`. Easy is louder (the 3-7 board: "the hum is louder" on Easy), never over 1. The sound itself (audio/humPointVoice.ts)
 * sits on the effects bus, so the effects volume, the mute and the app going to the background all reach it there; pieces/humPiece.ts
 * hands it this level each step, and it falls silent by itself when the steps stop (a pause, the stage ending).
 */

/** the curve: silent past `reach` (world px), loudest inside `near`; `cap` is Normal's loudest (0..1 of the voice), Easy's x `easy` */
export const HUM = { reach: 2600, near: 160, cap: 0.7, easy: 1.35 } as const;

/** the hum's level (0..1) at distance `d` (world px) from its point, on this setting, heard out to `reach` (the level's own number, its
 *  hum row's `reach`; default HUM.reach). Pure; monotone (never louder further away) */
export function humGain(d: number, easy: boolean, reach: number = HUM.reach): number {
  const R = Math.max(HUM.near + 1, reach);
  if (!Number.isFinite(d) || d >= R) return 0;
  const u = d <= HUM.near ? 1 : 1 - (d - HUM.near) / (R - HUM.near);
  // (an ease-in square: far off it is a murmur that only just starts, close in it opens out; the ear hears loudness roughly as a log)
  const g = HUM.cap * u * u;
  return Math.min(1, easy ? g * HUM.easy : g);
}

/** the hum's level for him at (x, his middle y) and a point */
export function humAt(p: { x: number; y: number }, at: { x: number; y: number; reach?: number }, easy: boolean): number {
  return humGain(Math.hypot(p.x - at.x, p.y - at.y), easy, at.reach);
}
