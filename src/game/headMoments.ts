/** headMoments — THE ROLLING HEADS' MOMENTS (pieces/headPiece.ts, direct/lay.ts; ENG-W7HEAD) */
/** the moments a line may wait on: it has gone his way the first time; the first closed end; they have met; a landing, three seconds, and only one of them there; the face has yawned twice; the landings, as they open */
export const HEAD_MOMENTS = { heard: 'heads:heard', wrong: 'heads:wrong', met: 'heads:met', one: 'heads:one', missed: 'heads:missed' } as const, headOpens = (i: number) => `heads:open:${i + 1}`;
