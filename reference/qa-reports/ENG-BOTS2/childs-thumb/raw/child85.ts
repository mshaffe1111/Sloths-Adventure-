/**
 * 8-5's MOTHS BY A CHILD'S THUMB (childThumb.ts), over their builder's own hand (tools/difficulty/mothHand.ts, `wait`, 0.5 s late), in the painted toy's three gaps: the first, the stairs, the last. What has him: a moth, or the
 * bud he stands on. What the level teaches is WHEN to push off (the bud's light), and the hand under it does that already: no `taught` of its own. Lost: a miss.
 *   npx tsx tools/inspect/child85.ts [--part first|stairs|last] [--runs 12] [--setting normal,easy] [--habit plain,double,...] [--often 0.4]
 */
import '../../src/game/headlessDom.ts';
import type { MothPart } from '../../src/game/direct/mothHarness.ts';
import type { MothPiece } from '../../src/game/pieces/mothPiece.ts';
import { RealPlay, type Pad } from '../../src/game/realPlay.ts';
import { playMoth } from '../difficulty/mothHand.ts';
import { ChildSeat, childPlays, type ChildRun, type ChildThumb } from './childThumb.ts';

export function play85(part: MothPart, setting: 'normal' | 'easy', seed: number, thumb: ChildThumb): ChildRun {
  const proto = RealPlay.prototype as unknown as { frame(p: Pad): void }, frame = proto.frame; let seat: ChildSeat | undefined; const notes: string[] = [];
  proto.frame = function (this: RealPlay, pad: Pad) {
    if (!seat) {
      const P = (this.e.pieces as unknown as Array<{ kind: string }>).find((q) => q.kind === 'moth') as unknown as MothPiece; let n = 0, lost = 0, k = 0, was = false;
      seat = new ChildSeat({
        see: () => {
          const on = !!P.on || !!P.stand; if (on && !was) k++; was = on;
          for (; n < P.log.length; n++) if (P.log[n].what === 'miss') lost++;
          return { held: on ? `${P.stand ? 'the shut bud' : 'moth'}|${k}` : null, lost, taught: null };
        },
        place: (h) => `${part}: ${h.split('|')[0]}`,
      }, thumb);
    }
    frame.call(this, seat.step(pad));
  };
  try { const q = playMoth(part, 'wait', 0.5, seed, 120, false, setting); return { through: q.over, t: q.t, lost: q.total, caught: seat?.caught ?? [], at: part, notes }; } finally { proto.frame = frame; }
}
if (process.argv[1]?.endsWith('child85.ts')) { const i = process.argv.indexOf('--part'); for (const part of (i > 0 ? [process.argv[i + 1]] : ['first', 'stairs', 'last']) as MothPart[]) childPlays(`8-5 ${part}`, (s, seed, thumb) => play85(part, s, seed, thumb)); }
