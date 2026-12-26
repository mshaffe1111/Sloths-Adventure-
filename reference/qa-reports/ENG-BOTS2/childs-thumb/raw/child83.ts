/**
 * 8-3 BY A CHILD'S THUMB (childThumb.ts), over its builder's own hand (catchHand.ts). What has him: a monkey, or the chain. What he is taught, each a play of its own (--taught):
 *   wider   "Hold to a side: wider!": from then on he holds to his friend's side at every one of them, from 0.25 s after the catch till he lands, whoever asks it or not (Matt's own thumb, 12-25)
 *   early   "Let go early, and low!": from then on he flicks the moment he hangs, wherever a pale one or anybody waits
 *   flick   "Flick up: they let go!": he flicks as soon as he is caught, everywhere, and looks at nobody
 * Lost: thrown to nobody, or set back.
 *   npx tsx tools/inspect/child83.ts [--runs 12] [--setting normal,easy] [--habit plain,taught,double,...] [--often 0.3] [--hand typical|slow] [--taught wider|early|flick]
 */
import '../../src/game/headlessDom.ts';
import { inPlace } from '../../src/game/direct/chairsToy.ts';
import type { TroopPiece } from '../../src/game/pieces/troopPiece.ts';
import type { BabiesPiece } from '../../src/game/pieces/babiesPiece.ts';
import type { Pad, RealPlay } from '../../src/game/realPlay.ts';
import { onward } from '../../src/game/troop.ts';
import { playCatch } from '../difficulty/catchHand.ts';
import { ChildSeat, childPlays, type ChildRun, type ChildThumb } from './childThumb.ts';

const arg = (k: string, d: string) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
export type Lesson = 'wider' | 'early' | 'flick';
export function play83(setting: 'normal' | 'easy', seed: number, thumb: ChildThumb, hand: 'typical' | 'slow' = 'typical', lesson: Lesson = 'wider'): ChildRun {
  let seat!: ChildSeat, hearts = () => 0; const notes: string[] = [];
  const q = inPlace('8-3', 1, (r: RealPlay) => {
    r.useRealInput(undefined, true); r.safe = false; const e = r.e as unknown as { pieces: Array<{ kind: string }>; statHeartsLost: number }, T = e.pieces.find((k) => k.kind === 'troop') as unknown as TroopPiece, B = e.pieces.find((k) => k.kind === 'babies') as unknown as BabiesPiece, rows = T.row.monkeys;
    hearts = () => e.statHeartsLost; let plan: Pad = {}, n = 0, m = 0, lost = 0, catches = 0, since = 0, told = false, last = -1, /** set back, he lifts his thumb before he does anything else (steps) */ lifts = 0, side: -1 | 0 | 1 = 0; const frame = r.frame.bind(r), words = (T.row.words ?? []), early = words.find((w) => /early/i.test(w.text))?.at ?? 99;
    seat = new ChildSeat({
      see: () => {
        since += 1 / 30;
        for (; n < T.log.length; n++) { const l = T.log[n]; if (l.what === 'catch' || l.what === 'joins' || l.what === 'pale' || l.what === 'heave') { catches++; since = 0; last = l.who; } if (l.what === 'set') { lost++; lifts = 12; side = 0; notes.push(`set back, thrown by ${last + 1}`); } if (l.what === 'miss') notes.push(`caught by nobody, thrown by ${last + 1}`); }
        for (; m < B.log.length; m++) if (B.log[m].what === 'dropped') { lost++; notes.push('a little one dropped'); }
        told ||= !!T.tells || (T.by >= 0 && words.some((w) => w.at === T.by && /wider/i.test(w.text)));
        let taught: Pad | null = null; const ground = r.p.grounded && T.by < 0 && !T.fly; if (ground) side = 0;
        if (T.by >= 0) {
          const chain = !!rows[T.by].chain, f = rows[T.by].back ? undefined : onward(rows, T.by).find((k) => !rows[k].back), dx = f === undefined ? 0 : rows[f].x - rows[T.by].x;
          if (lesson === 'wider' && told && !chain) { side = dx < 0 ? -1 : 1; if (since > 0.25) taught = { press: plan.press, jump: plan.jump, ...(side < 0 ? { left: true } : { right: true }) }; }
          if (lesson === 'early' && T.by >= early && !chain) taught = since > 0.4 && Math.floor(since * 30) % 15 === 0 ? { press: true, up: true } : {};
          if (lesson === 'flick' && !chain) taught = since > 0.4 && Math.floor(since * 30) % 15 === 0 ? { press: true, up: true } : {};
        } else if (T.fly && lesson === 'wider' && side) taught = side < 0 ? { left: true } : { right: true };
        return { held: T.by >= 0 ? `m ${T.by}.${catches}` : null, lost, taught };
      },
      place: (h) => { const i = Number(h.slice(2).split('.')[0]); return `held by ${i + 1}${rows[i].back ? ' (pale)' : rows[i].chain ? ' (chain)' : ''}`; },
    }, thumb);
    r.frame = (pad) => { plan = pad; const o = seat.step(pad); frame(lifts-- > 0 ? {} : o); };
  }, () => playCatch(setting, hand, seed));
  if (hearts()) notes.push(`hearts lost ${hearts()}`);
  return { through: q.out, t: seat.t, lost: seat.lost, caught: seat.caught, at: q.at, notes };
}
if (process.argv[1]?.endsWith('child83.ts')) childPlays(`8-3 (${arg('hand', 'typical')}, ${arg('taught', 'wider')})`, (s, seed, thumb) => play83(s, seed, thumb, arg('hand', 'typical') as 'typical', arg('taught', 'wider') as Lesson));
