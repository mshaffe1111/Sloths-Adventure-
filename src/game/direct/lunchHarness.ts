/**
 * HIS OWN LUNCH, the toy: 6-10's first course by itself (lunchCast.ts, ENG-W6BASKET). `?fixture=reaver`, or its own page (tools/testlink/build.py --toy reaver); in no world's list, and nothing of it is in the game: Matt has not seen it yet.
 * A toy HARNESS (generalitycheck.ts exempts *Harness.ts). The words are drafts.
 */
import type { GuardianRow } from '../guardian.ts';
import { COURSES, HIGH, POOL } from '../lunchCast.ts';
import type { DirectLayout, Floor, Setting } from './lay.ts';
export * from '../lunchCast.ts';
export const REAVER_TOY = '6-88';

const bank = POOL.y - POOL.bank, C = COURSES, at = (i: number, x: number, up: number) => ({ start: C[i].x + x, floor: POOL.y - up, room: { x0: C[i].x - 700, x1: C[i].x + 700 } });
export const REAVER_ROW: GuardianRow = {
  cast: 'diner', name: 'Marsh Reaver', need: 3, easyNeed: 3, rounds: [at(0, -174, 128), { ...at(1, 0, 60), comes: 'set' }, { ...at(2, 130, 172), comes: 'set', faces: -1, opens: 3.4 }], seam: { secs: 2.4, dark: true }, windows: false, firstFree: false,
  words: [
    { when: 'opens', round: 0, text: 'Mm. Feet.' }, { when: 'cue', cue: 'excuse', round: 0, text: 'Excuse me.' }, { when: 'cue', cue: 'ate 1', round: 0, text: '...Oh. Fig.' }, { when: 'help', round: 0, who: 'Flicker', text: 'Stand over a fruit! He stabs up!' },
    { when: 'cue', cue: 'mine', text: 'Mine.', again: true }, { when: 'won', round: 0, text: 'That was the soup.' },
    { when: 'opens', round: 1, text: 'More water. More lunch.' }, { when: 'cue', cue: 'again', round: 1, text: 'And the feet, please.' }, { when: 'help', round: 1, who: 'Flicker', text: 'Up! Hang over a fruit. Hold still!' }, { when: 'won', round: 1, text: 'Hrmph. Heavy.' }, { when: 'given', text: 'I will have that one, then.' },
    { when: 'opens', round: 2, text: 'And what is THAT?' }, { when: 'cue', cue: 'nobody', round: 2, text: 'You did not see that.' }, { when: 'cue', cue: 'jack 1', round: 2, text: 'Come back here, lunch.' }, { when: 'cue', cue: 'jack 2', round: 2, text: 'Hold it still, will you?' }, { when: 'cue', cue: 'lunch', round: 2, text: 'YOU are not lunch.' }, { when: 'help', round: 2, who: 'Flicker', text: 'Over the big one! He jumps there.' },
    { when: 'end', at: 0.4, text: '...Got it.' }, { when: 'end', at: 5.6, text: 'There is only the one chair.' },
  ],
  end: { moments: [[2.2, 'lets'], [5.2, 'sits']], lasts: 9.4 }, won: 'LUNCH IS SERVED',
};
const block = (x0: number, x1: number, y: number, thick: number): Floor => ({ x0, x1, y, thick }) as Floor;
export function reaverLayout(_s: Setting): DirectLayout {
  const W = C[2].x + 800, edges = [0, ...C.flatMap((c) => [c.x - POOL.half, c.x + POOL.half]), W];
  return {
    width: W, height: POOL.bed + 500, spawn: { x: REAVER_ROW.rounds[0].start, floor: REAVER_ROW.rounds[0].floor }, endsSelf: true, exit: { x: W - 60, floor: bank }, dotAway: true,
    beats: [{
      name: 'his pool', x0: 0, x1: W, floors: [...[0, 2, 4, 6].map((i) => block(edges[i], edges[i + 1], bank, 820)), block(edges[5], edges[6], POOL.bed, 400), ...[...C[2].roots, HIGH].map((r) => ({ x0: C[2].x + r.a, x1: C[2].x + r.b, y: POOL.y - r.up, thin: 26 }) as Floor)], guardian: REAVER_ROW,
      water: C.map((c) => ({ kind: c.noon ? 'clear' as const : 'gray' as const, x0: c.x - POOL.half, x1: c.x + POOL.half, y: POOL.y, bed: POOL.bed, ...(c.noon ? {} : { roots: c.roots.map((r) => ({ x0: c.x + r.a, x1: c.x + r.b, up: r.up })) }) })),
      clawRoots: C.flatMap((c) => (c.long ? [{ x0: c.x + c.long.a, x1: c.x + c.long.b, y: POOL.y - c.long.up - 38, catch: true as const, roll: true as const, from: 'both' as const }] : [])),
    }],
  };
}
