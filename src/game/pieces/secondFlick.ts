/**
 * THE SECOND FLICK (READ-1's cold play of 8-5, 12-25: "the second flick kicks him off her"; ENG-W5F). A child's flick is often two: about one jump in four has a second flick, 0.3 to 0.7 s after the first, on Easy up to
 * 1.25 s (READ-1's childrens-hands.md, measured). So whatever has just caught him does not let go of him for a flick that comes so soon after the one that brought him there: that flick does nothing. And one that
 * comes the very moment he is taken, walking, was meant for a hop.
 * A piece says `took` as his hands close, and gives him `jumps` for this step: none while it is too soon, so the engine never makes a jump of it (no sound, no puff, no roll).
 */
import type { PieceHost } from '../stagePiece.types.ts';

export const SECOND = { /** s after the flick that brought him; on Easy */ wait: 0.75, easy: 1.15, /** s after he is taken */ takes: 0.2 } as const;
export class SecondFlick {
  private at = -9;
  /** when the flick was that brought him (NaN: nobody has said `took` yet) */
  private brought = NaN;
  took(host: PieceHost): void { this.at = host.t; this.brought = host.t - (host.flicked ?? 9); }
  /** (counted from the flick that BROUGHT him: where he stands while he is held, the engine makes a jump of each new one, and counted from the last he never got out; ENG-W6HERD, 12-26) */
  tooSoon(host: PieceHost): boolean { return (Number.isNaN(this.brought) ? host.flicked ?? 9 : host.t - this.brought) < (host.easy ? SECOND.easy : SECOND.wait) || host.t - this.at < SECOND.takes; }
  jumps(host: PieceHost): 0 | 1 { return this.tooSoon(host) ? 0 : 1; }
}
