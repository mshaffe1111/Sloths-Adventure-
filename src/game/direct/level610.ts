/**
 * 6-10, the Marsh Reaver, World 6's guardian: HIS OWN LUNCH (the plan: SCOUT-W6's reference/design/v2/w6-boss.md; the words: W8-PITCH-1's w6-10-words.md; ENG-W6BASKET, 12-31). Nobody is beaten in it: he stabs up at Pokey's
 * feet, a fruit in the way is his, and in three courses he has his whole lunch on the spear. The rule is lunchCast.ts, the small pictures lunchArt.ts, on the guardians' frame (guardian.ts, pieces/guardianPiece.ts), which
 * says when it is won. One pool to whoever plays it, laid three times beside each other.
 */
import type { GuardianRow } from '../guardian.ts';
import { BOUGH, COURSES, JACK, POOL } from '../lunchCast.ts';
import type { DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';

const bank = POOL.y - POOL.bank, C = COURSES, at = (i: number, x: number, up: number) => ({ start: C[i].x + x, floor: POOL.y - up, room: { x0: C[i].x - 700, x1: C[i].x + 700 } });
export const REAVER_ROW: GuardianRow = {
  cast: 'diner', name: 'Marsh Reaver', need: 3, easyNeed: 3, rounds: [at(0, -174, 128), { ...at(1, 0, 60), comes: 'set' }, { ...at(2, 130, BOUGH), need: JACK.length, comes: 'set', faces: -1, opens: 3.4 }], seam: { secs: 2.4, dark: true }, windows: false, firstFree: false,
  words: [
    // (W8-PITCH-1's, reference/design/v2/w6-10-words.md, 12-31: it is a meal and he counts it; he wants FEET, and gets fruit)
    { when: 'opens', round: 0, text: 'Mm. Feet.' }, { when: 'cue', cue: 'excuse', round: 0, text: 'Excuse me.' }, { when: 'cue', cue: 'ate 1', round: 0, text: 'That was not a foot. Good, though.' }, { when: 'cue', cue: 'mine', text: 'Mine.', again: true }, { when: 'help', round: 0, who: 'Flicker', text: 'He pokes straight up. Stand over a fruit.' }, { when: 'won', round: 0, text: 'That was only the soup.' },
    { when: 'opens', round: 1, text: 'Now the main course. A foot, please.' }, { when: 'cue', cue: 'again', round: 1, text: 'And the other foot.' }, { when: 'help', round: 1, who: 'Flicker', text: 'Hang up there, over a fruit. Keep still.' }, { when: 'won', round: 1, text: 'Hrmph. This is getting heavy.' }, { when: 'given', text: 'I will get that one myself, then.' },
    { when: 'opens', round: 2, text: 'Wait. I know those feet.' }, { when: 'cue', cue: 'sees', round: 2, text: 'Oh. Is that dessert?' }, { when: 'cue', cue: 'nobody', round: 2, text: 'You did not see that.', cuts: true }, { when: 'cue', cue: 'jack 1', round: 2, text: 'Come back, dessert.' }, { when: 'cue', cue: 'jack 2', round: 2, text: 'Could you hold it still, please?' }, { when: 'cue', cue: 'lunch', round: 2, text: 'Up you go. YOU are not lunch.' }, { when: 'help', round: 2, who: 'Flicker', text: 'He jumps at you. Stand over the fruit.' },
    { when: 'end', at: 0.4, text: '...Got it.' }, { when: 'end', at: 5.6, text: 'There is only the one chair.' }, { when: 'end', at: 8.6, who: 'Pokey', text: 'That\'s all right. I hang.' },
  ],
  end: { moments: [[2.2, 'lets'], [5.2, 'sits']], lasts: 11.6 }, won: 'LUNCH IS SERVED',
};
const block = (x0: number, x1: number, y: number, thick: number): Floor => ({ x0, x1, y, thick }) as Floor;
export function layout610(_s: Setting): DirectLayout {
  const W = C[2].x + 800, edges = [0, ...C.flatMap((c) => [c.x - POOL.half, c.x + POOL.half]), W];
  return {
    width: W, height: POOL.bed + 500, spawn: { x: REAVER_ROW.rounds[0].start, floor: REAVER_ROW.rounds[0].floor }, endsSelf: true, exit: { x: W - 60, floor: bank }, dotAway: true,
    beats: [{
      name: 'his pool', x0: 0, x1: W, floors: [...[0, 2, 4, 6].map((i) => block(edges[i], edges[i + 1], bank, 820)), block(edges[5], edges[6], POOL.bed, 400), ...C[2].roots.map((r) => ({ x0: C[2].x + r.a, x1: C[2].x + r.b, y: POOL.y - r.up, thin: 26 }) as Floor)], guardian: REAVER_ROW,
      water: C.map((c) => ({ kind: c.noon ? 'clear' as const : 'gray' as const, x0: c.x - POOL.half, x1: c.x + POOL.half, y: POOL.y, bed: POOL.bed, ...(c.noon ? {} : { roots: c.roots.map((r) => ({ x0: c.x + r.a, x1: c.x + r.b, up: r.up })) }) })),
      clawRoots: C.flatMap((c) => (c.long ? [{ x0: c.x + c.long.a, x1: c.x + c.long.b, y: POOL.y - c.long.up - 38, catch: true as const, roll: true as const, from: 'both' as const }] : [])),
    }],
  };
}

export const LEVEL_610: DirectLevel = { id: '6-10', layouts: [{ normal: layout610('normal'), easy: layout610('easy') }] };
