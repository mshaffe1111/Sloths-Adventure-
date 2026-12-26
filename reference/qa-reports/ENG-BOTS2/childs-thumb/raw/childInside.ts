/** A child's thumb (childThumb.ts) inside a hand that runs its own loop: the level in its own place in the world, by real touch, hearts on, and between the hand and the glass sits the child (ENG-BOTS2) */
import '../../src/game/headlessDom.ts';
import { inPlace } from '../../src/game/direct/chairsToy.ts';
import type { RealPlay } from '../../src/game/realPlay.ts';
import { ChildSeat, type ChildRun, type ChildThumb, type Level } from './childThumb.ts';

export function childInside(stage: string, seed: number, thumb: ChildThumb, sight: (r: RealPlay, notes: string[]) => Pick<Level, 'see' | 'place'>, play: () => { out: boolean; at: string }): ChildRun {
  let seat!: ChildSeat; const notes: string[] = [];
  const q = inPlace(stage, seed, (r) => { r.useRealInput(undefined, true); r.safe = false; seat = new ChildSeat(sight(r, notes), thumb); const frame = r.frame.bind(r); r.frame = (pad) => frame(seat.step(pad)); }, play);
  return { through: q.out, t: seat.t, lost: seat.lost, caught: seat.caught, at: q.at, notes };
}
