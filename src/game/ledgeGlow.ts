/**
 * ledgeGlow — the LISTENING LEDGE's floor glow (3-4; phrase.ts ListeningLedge): a soft light on the ledge's floor, the width of the
 * ledge, that BREATHES ON THE STAGE BEAT (THE ONE CLOCK, the lead's ruling: the beat is read by index from the stage's bar, phrase.ts
 * StageBar beatOf, tempo.ts tempoBeat; it has no clock of its own), a little brighter on ONE, and holds STEADY while he stands on it
 * once its score has shown (the thread piece marks that: phrase.ts scoreShown).
 *
 * Pure (no canvas): the piece (pieces/ledgePiece.ts) draws one baked picture at this alpha; the tests read the alpha.
 */
export const LEDGE_GLOW = {
  /** its height (px) and how far past each end of the ledge it spills (px) */
  h: 44,
  spill: 22,
  /** its light between beats; what each beat adds at its start (ONE adds more), dying away through the beat; steady, its light */
  rest: 0.3,
  beat: 0.26,
  one: 0.46,
  steady: 0.62,
} as const;

/** the glow's alpha at game time `t`: `beat` s a beat, `beats` to a bar, beat index from the bar (ONE is 0); `steady` holds it */
export function ledgeGlow(t: number, beat: number, beats: number, steady: boolean): number {
  if (steady) return LEDGE_GLOW.steady;
  const k = Math.floor(t / beat + 1e-9);
  const idx = ((k % beats) + beats) % beats;
  const u = Math.max(0, Math.min(1, t / beat - k));
  const pulse = (1 - u) * (1 - u);
  return LEDGE_GLOW.rest + (idx === 0 ? LEDGE_GLOW.one : LEDGE_GLOW.beat) * pulse;
}
