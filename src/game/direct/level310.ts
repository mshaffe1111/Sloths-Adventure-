/**
 * 3-10, the Shadow Prowler, World 3's guardian: HE'S A CAT (W8-PITCH-2's page bosses-3-4.md, first pick; ENG-W6HERD). Nobody is beaten in it: he guards the dark, and cannot leave a light alone. The rule is lightCat.ts, his
 * picture lightCatArt.ts, on the guardians' frame (guardian.ts, pieces/guardianPiece.ts), which says when it is won. One hall, wall to wall, three rounds:
 *   ROUND ONE: a glowing bead lies there. Punch, and it flies the way he looks; the cat goes after it, always. Twice; then he knows it, and holds that side: past him, and throw it on.
 *   ROUND TWO: the light wakes the sleeping mushrooms, five of them. The one in the middle is tall: hop, then throw. He takes it in his mouth now and then: go up to him, and he gives it back.
 *   ROUND THREE: he sits before the great one and guards it. He cannot sit still for long: he washes, and then its three spots are to be had.
 */
import type { CatGuardianRow } from '../lightCatCast.ts';
import type { CatRow } from '../lightCat.ts';
import type { DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';

const F = 900, W = 1800, /** (the wall at each end) */ WALL = 40;
export const CAT_HALL: CatRow = { x0: WALL, x1: W - WALL, floor: F, light: 290, cat: 660, caps: [{ x: 125, high: 92 }, { x: 470, high: 92 }, { x: 800, high: 92 }, { x: 1150, high: 190 }, { x: 1375, high: 92 }, { x: 1600, high: 110, spots: 3 }], guards: 1505 };
const room = { x0: WALL, x1: W - WALL };
export const CAT_ROW: CatGuardianRow = {
  cast: 'lightCat', hall: CAT_HALL, name: 'Shadow Prowler', won: 'GOOD NIGHT', need: 3, mercies: 'hers', end: { moments: [[1.2, 'flat'], [4.6, 'looks']], lasts: 12 },
  rounds: [{ start: 170, floor: F, room }, { start: 170, floor: F, room, comes: 'stays', need: 5 }, { start: 1200, floor: F, room, comes: 'stays' }],
  words: [
    { when: 'opens', round: 0, text: 'Nobody passes me in the dark. Nobody.' }, { when: 'cue', cue: 'home', round: 0, who: 'Dot', text: 'He\'s a cat. Throw it!' }, { when: 'help', round: 0, who: 'Dot', text: 'Tap to throw. Far away from you!' }, { when: 'cue', cue: 'aims', round: 0, text: 'I was aiming for the light.' }, { when: 'cue', cue: 'soft', again: true, who: 'Dot', text: 'Let him chase it! Not you!' }, { when: 'cue', cue: 'mine', round: 0, text: 'Mine. Obviously.' }, { when: 'cue', cue: 'there', round: 0, again: true, who: 'Dot', text: 'Go past him! Then throw!' },
    { when: 'opens', round: 1, text: 'I was only stretching.' }, { when: 'cue', cue: 'lit', round: 1, text: 'That one woke up. Not me.' }, { when: 'cue', cue: 'takes', text: 'Mmf. Mmf mmf.' }, { when: 'cue', cue: 'fetch', who: 'Dot', text: 'Get it back! Go to him!' }, { when: 'help', round: 1, who: 'Dot', text: 'Throw it on a purple one!' }, { when: 'cue', cue: 'left', round: 1, who: 'Dot', text: 'The purple one, on the left!' }, { when: 'cue', cue: 'right', round: 1, who: 'Dot', text: 'The purple one, on the right!' }, { when: 'cue', cue: 'tall', round: 1, again: true, who: 'Dot', text: 'That one is tall. Hop, then throw!' },
    { when: 'opens', round: 2, text: 'This one I guard. I see everything.' }, { when: 'cue', cue: 'lit', round: 2, text: 'That was the floor\'s fault.' }, { when: 'cue', cue: 'go', round: 2, who: 'Dot', text: 'Go to him!' }, { when: 'cue', cue: 'go2', round: 2, again: true, who: 'Dot', text: 'He sits on the right! Go to him!' }, { when: 'help', round: 2, who: 'Dot', text: 'Stand still. He\'ll wash. Then throw!' },
    { when: 'given', text: 'Fine. I touched it. Once.' }, { when: 'end', at: 5, text: 'Did anyone see that?' },
  ],
};

const block = (x0: number, x1: number, y: number, thick: number): Floor => ({ x0, x1, y, thick }) as Floor, /** (the mushrooms: what looks like a step is a step, from above only; lightCatCast.ts has them there when they are) */ cap = (c: CatRow['caps'][number]): Floor => ({ x0: c.x - 70, x1: c.x + 70, y: F - c.high, thin: 14 }) as Floor;
export function layout310(_s: Setting): DirectLayout {
  return {
    width: W, height: F + 420, spawn: { x: 170, floor: F }, /* (it ends with him, asleep: there is no shrine, and nobody tells him of one) */ endsSelf: true, exit: { x: W - 120, floor: F }, ownLight: true, room,
    beats: [{ name: 'he is a cat', x0: 0, x1: W, floors: [block(0, W, F, 420), block(0, WALL, 100, F - 100), block(W - WALL, W, 100, F - 100), ...CAT_HALL.caps.map(cap)], guardian: CAT_ROW }],
  };
}

export const LEVEL_310: DirectLevel = { id: '3-10', layouts: [{ normal: layout310('normal'), easy: layout310('easy') }] };
