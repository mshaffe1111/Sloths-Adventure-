/**
 * 9-10, the Magma Drake, World 9's guardian: FOR VISITORS (W8-PITCH-1's page reference/design/v2/w9-10.md, accepted by the lead 12-29; ENG-W5F). Nobody is beaten in it: he hides behind all he owns, he is bad at visitors, and he learns.
 * His rules are drakeWall.ts, drakeFloor.ts, drakeTurn.ts and drakeEnd.ts, on the guardians' frame (guardian.ts, pieces/guardianPiece.ts), which says when it is won. One hall, wall to wall:
 *   ROUND ONE, nobody is home: a coal hops out over his wall. Tap it back, and a stone is out from under it. Who does nothing sees two eyes come up.
 *   ROUND TWO, don't let it land on my stone: it has spilt over the whole floor. Three stones in the lava; hop to the light, and hit it before it lands. He learns to hit it back.
 *   ROUND THREE, your turn: he does what Pokey does, and gets it wrong. Nothing can be lost.
 *   THE END: his white coal, the kettle, a cup.
 * He says nothing before it: the level opens on "There is nobody here." (storyBosses.ts bossSpeaksFirst).
 */
import type { DrakeGuardianRow } from '../drakeCast.ts';
import { WALL, type WallRow } from '../drakeWall.ts';
import type { DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';

/** (upright the view is as high as the level: this high, he is about 77 px on the glass, and the wall with room for a word over it is all in it) */
const F = 640, HIGH = 970, X0 = 640, EDGE = X0 + 290, W = 1900, /** (the far wall) */ FAR = 40;
export const DRAKE_WALL: WallRow = { x: EDGE + 62 + WALL.w / 2, floor: F, edge: EDGE, plays: X0 + 130, from: X0 };
export const DRAKE_ROW: DrakeGuardianRow = {
  cast: 'magmaDrake', lair: DRAKE_WALL, name: 'Magma Drake', won: 'WELCOME', need: 5, easyNeed: 4, /** (the wall is what counts, and nothing else does) */ windows: false, /** (he notices that the wall hides him no more, drakeWall.ts WALL.ducks0 to up) */ seam: { secs: 3 },
  rounds: [{ start: X0 + 110, floor: F, room: { x0: X0 - 420, x1: W } }, { start: EDGE - 138, floor: F, room: { x0: X0 - 420, x1: W }, comes: 'stays', need: 7, easyNeed: 5, seam: 2.2 }, { start: X0 + 170, floor: F, room: { x0: X0 - 420, x1: W }, comes: 'stays', need: 3, easyNeed: 3 }],
  words: [
    { when: 'opens', round: 0, text: 'There is nobody here.' }, { when: 'opens', round: 0, who: 'Pokey', text: 'All right. I\'ll wait.' }, { when: 'cue', cue: 'hello', round: 0, text: 'Hello?' },
    { when: 'cue', cue: 'tidy', round: 0, text: 'You came. And I did not tidy.' }, { when: 'cue', cue: 'speech', round: 0, text: 'I am to burn you. There is a speech.' }, { when: 'cue', cue: 'place', round: 0, text: 'I have lost my place.' }, { when: 'cue', cue: 'ow', round: 0, text: 'Ow.' }, { when: 'won', round: 0, text: 'Oh.' }, { when: 'won', round: 0, who: 'Pokey', text: 'It starts with "I am to burn you." You did that part.' },
    { when: 'help', round: 0, who: 'Dot', text: 'Tap it back!' }, { when: 'cue', cue: 'shy', round: 0, who: 'Dot', text: 'Stand still. He is shy.' }, { when: 'given', text: 'That was my elbow.' },
    /* (it has spilt over Pokey's whole floor: everybody hears it) */ { when: 'opens', round: 1, text: 'Sorry. I mean, roar.' }, { when: 'cue', cue: 'wrist', round: 1, text: 'What is that? On your wrist. It glows. Is it for me?' }, { when: 'cue', cue: 'no', round: 1, who: 'Pokey', text: 'No.' }, { when: 'cue', cue: 'no', round: 1, text: 'No. Of course not.' }, { when: 'free', round: 1, who: 'Pokey', text: 'Ow!' }, { when: 'cue', cue: 'cool', round: 1, who: 'Dot', text: 'The middle one stays cool!' }, { when: 'cue', cue: 'can', round: 1, text: 'Oh. I can do this.' }, { when: 'cue', cue: 'again', round: 1, text: 'Again!' }, { when: 'help', round: 1, who: 'Dot', text: 'Hit it before it lands!' }, { when: 'cue', cue: 'light', round: 1, who: 'Dot', text: 'Hop to the light!' },
    { when: 'opens', round: 2, text: 'Do something. I am not looking.' }, { when: 'cue', cue: 'hop', round: 2, who: 'Dot', text: 'Hop! He\'ll copy you.' }, { when: 'cue', cue: 'look', round: 2, who: 'Dot', text: 'Look what he does!' }, { when: 'cue', cue: 'his', round: 2, text: 'Now me. Is this anything?' }, { when: 'cue', cue: 'ours', round: 2, text: 'Both of us. Now.' }, { when: 'help', round: 2, who: 'Dot', text: 'Your turn.' },
    /* (the end: drakeEnd.ts asks for them) */ { when: 'cue', cue: 'ring', round: 2, text: 'That was a practice one.' }, { when: 'cue', cue: 'ring', round: 2, who: 'Pokey', text: 'You sound terrible. Have some water. Actually, don\'t.' }, { when: 'cue', cue: 'quiet', round: 2, text: 'My fire. A hundred years I kept that going.' }, { when: 'cue', cue: 'quiet', round: 2, text: 'And the first visitor puts it out.' },
    { when: 'cue', cue: 'pot', round: 2, text: 'That is my pot.' }, { when: 'cue', cue: 'pot', round: 2, who: 'Pokey', text: 'It says for visitors. So sit down.' }, { when: 'cue', cue: 'forme', round: 2, text: 'Is it for me?' }, /* (and Pokey nods) */
  ],
  end: { moments: [], lasts: 1 },
};
const block = (x0: number, x1: number, y: number, thick: number): Floor => ({ x0, x1, y, thick }) as Floor;
export function layout910(_s: Setting): DirectLayout {
  return {
    width: W, height: HIGH, spawn: { x: X0 + 110, floor: F }, /* (it ends with the two of them and the cup: there is no shrine, and nobody tells him of one; it is named behind the Drake: he may go no further than it, so not on Pokey's side) */ endsSelf: true, exit: { x: W - 120, floor: F }, ownLight: true, room: { x0: X0, x1: W - FAR },
    beats: [{ name: 'nobody is home', x0: 0, x1: W, floors: [block(0, EDGE, F, HIGH - F), block(EDGE, DRAKE_WALL.x - WALL.w / 2, F + 90, HIGH - F - 90), block(DRAKE_WALL.x - WALL.w / 2, W, F, HIGH - F), block(0, X0, 40, F - 40), block(W - FAR, W, 40, F - 40)], guardian: DRAKE_ROW }],
  };
}

export const LEVEL_910: DirectLevel = { id: '9-10', layouts: [{ normal: layout910('normal'), easy: layout910('easy') }] };
