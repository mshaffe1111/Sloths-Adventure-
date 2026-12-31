/**
 * HIS OWN LUNCH, the toy: 6-10's first course by itself (lunchCast.ts, ENG-W6BASKET). `?fixture=reaver`, or its own page (tools/testlink/build.py --toy reaver); in no world's list, and nothing of it is in the game: Matt has not seen it yet.
 * A toy HARNESS (generalitycheck.ts exempts *Harness.ts). The words are drafts.
 */
import type { GuardianRow } from '../guardian.ts';
import { POOL, ROOTS } from '../lunchCast.ts';
import type { DirectLayout, Floor, Setting } from './lay.ts';
export * from '../lunchCast.ts';
export const REAVER_TOY = '6-88';

const bank = POOL.y - POOL.bank, start = { start: POOL.x + ROOTS[0].a + 26, floor: POOL.y - ROOTS[0].up, room: { x0: POOL.x - 760, x1: POOL.x + 760 } };
export const REAVER_ROW: GuardianRow = {
  cast: 'diner', name: 'Marsh Reaver', need: 3, easyNeed: 3, rounds: [{ ...start }, { ...start, comes: 'stays' }, { ...start, comes: 'stays' }], seam: { secs: 1.8 }, windows: false,
  words: [
    { when: 'opens', round: 0, text: 'Mm. Feet.' }, { when: 'cue', cue: 'excuse', round: 0, text: 'Excuse me.' }, { when: 'cue', cue: 'ate 1', round: 0, text: 'Oh! Fig. More, please.' }, { when: 'help', round: 0, who: 'Flicker', text: 'Stand over a fruit! He stabs up!' }, { when: 'free', round: 0, who: 'Flicker', text: 'No fruit there. Find another one!' },
    { when: 'won', round: 0, text: 'Excuse me. That was the soup.' }, { when: 'opens', round: 1, text: 'Next course.' }, { when: 'help', round: 1, who: 'Flicker', text: 'Over a fruit! Then he gets that.' }, { when: 'given', text: 'I will have that one, then.' },
    { when: 'opens', round: 2, text: 'And one more.' }, { when: 'help', round: 2, who: 'Flicker', text: 'Fruit first. Then feet.' }, { when: 'end', at: 0.4, text: 'Hrmph. Good.' },
  ],
  end: { moments: [], lasts: 4 }, won: 'STILL HUNGRY',
};
const block = (x0: number, x1: number, y: number, thick: number): Floor => ({ x0, x1, y, thick }) as Floor;
export function reaverLayout(_s: Setting): DirectLayout {
  const W = 2 * POOL.x, x0 = POOL.x - POOL.half, x1 = POOL.x + POOL.half;
  return {
    width: W, height: POOL.bed + 300, spawn: { x: start.start, floor: start.floor }, endsSelf: true, exit: { x: W - 60, floor: bank }, dotAway: true,
    beats: [{ name: 'his pool', x0: 0, x1: W, floors: [block(0, x0, bank, 620), block(x1, W, bank, 620)], water: [{ kind: 'gray', x0, x1, y: POOL.y, bed: POOL.bed, roots: ROOTS.map((r) => ({ x0: POOL.x + r.a, x1: POOL.x + r.b, up: r.up })) }], guardian: REAVER_ROW }],
  };
}
