/**
 * 5-10, the Tarantula Queen, World 5's guardian: TABLE FOR TWO (W8-PITCH-2's page bosses-5-6.md, 5-10, idea A; the words are W8-PITCH-1's, w5-10.md; ENG-W89). Nobody is beaten in it: she has poured for nobody in nine
 * years, and he catches her cups, and sits down. The rule is teaCast.ts, her picture teaArt.ts, on the guardians' frame (guardian.ts, pieces/guardianPiece.ts), which says when it is won. One room, three rounds in it.
 */
import type { GuardianRow } from '../guardian.ts';
import { bounds, CX, F, SPANS, TEA } from '../teaCast.ts';
import type { DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';

const start = { start: CX + SPANS.up - 30, floor: TEA.tops[1], room: bounds };
export const QUEEN_ROW: GuardianRow = {
  cast: 'hostess', mercies: 'hers', name: 'Tarantula Queen', need: 5, easyNeed: 4, rounds: [{ ...start, /* (one sees her pour the first, and it slips) */ opens: 2.3 }, { ...start, need: 11, easyNeed: 8, comes: 'stays' }, { ...start, start: CX, floor: F, need: 1, easyNeed: 1, comes: 'stays' }], seam: { secs: 1.6 },
  // (the words: W8-PITCH-1's, reference/design/v2/w5-10.md, 12-29)
  words: [
    { when: 'opens', round: 0, text: 'Oh.' }, { when: 'cue', cue: 'china', round: 0, who: 'Dot', text: 'Catch it! That\'s her best china!' }, { when: 'cue', cue: 'pull', who: 'Dot', text: 'Pull down! Drop through!' }, { when: 'cue', cue: 'first', round: 0, text: 'Oh, you caught it, darling.' }, { when: 'help', round: 0, who: 'Dot', text: 'Go where the cup is going!' },
    { when: 'cue', cue: 'broke 1', text: 'That was Grandmother\'s.' }, { when: 'cue', cue: 'broke 2', text: 'So was that.' }, { when: 'cue', cue: 'broke 3', text: 'They were all Grandmother\'s.' }, { when: 'cue', cue: 'stays', text: 'Do stay, darling.' }, { when: 'cue', cue: 'there', text: 'There.' }, { when: 'cue', cue: 'comfy', who: 'Dot', text: 'Too comfy! Hop out!', again: true }, { when: 'cue', cue: 'soon', text: 'So soon?' },
    { when: 'won', round: 0, text: 'A full shelf. I\'d forgotten how that looks.' }, { when: 'opens', round: 1, text: 'Everybody at once. It was always like that.' }, { when: 'help', round: 1, who: 'Dot', text: 'The quick one first!' }, { when: 'cue', cue: 'chair', round: 1, who: 'Dot', text: 'Don\'t wait there! A chair!' },
    { when: 'given', text: 'I\'ll hold that one for you.' }, { when: 'opens', round: 2, text: 'That was the last cup. You\'ll be going, then.' }, { when: 'cue', cue: 'sit', round: 2, who: 'Dot', text: 'Pokey. Sit.' }, { when: 'help', round: 2, who: 'Dot', text: 'That one is only wood.' },
    { when: 'cue', cue: 'tall', round: 2, text: 'Not that one, darling. That one is taken.' }, { when: 'cue', cue: 'nearer', round: 2, text: '...If you like, darling.' }, { when: 'cue', cue: 'first', round: 2, who: 'Dot', text: 'I\'ll go first.' },
    { when: 'end', at: 0.5, text: '...Oh.' }, { when: 'end', at: 3.2, after: 'doubts', text: 'It\'s only a chair, darling.' }, { when: 'end', at: 6.4, text: 'Nine years, and it still pours.' },
  ],
  end: { moments: [[2.5, 'wiggles'], [5.8, 'pours'], [8.4, 'drinks']], lasts: 9.8 }, won: 'ANOTHER CUP?',
};

const plank = (y: number): Floor => ({ x0: TEA.left, x1: TEA.right, y, thin: TEA.thick }) as Floor, block = (x0: number, x1: number, y: number, thick: number): Floor => ({ x0, x1, y, thick }) as Floor, W = 2 * CX, /** (the room at rest is the upright one; turned, the walls go back: teaCast.ts fit) */ WALL = CX - SPANS.up - SPANS.past;
export function layout510(_s: Setting): DirectLayout {
  return {
    width: W, height: F + 420, spawn: { x: CX + SPANS.up - 30, floor: TEA.tops[1] }, /* (it ends with him at her table: there is no shrine, and nobody tells him of one) */ endsSelf: true, exit: { x: W - WALL - 12, floor: F } /* (at the far end: nobody goes much further than a level's exit, 35 px) */, ownLight: true, room: bounds,
    beats: [{ name: 'her table', x0: 0, x1: W, floors: [block(0, W, F, 420), block(0, WALL, 60, F - 60), block(W - WALL, W, 60, F - 60), ...TEA.tops.map(plank)], guardian: QUEEN_ROW }],
  };
}

export const LEVEL_510: DirectLevel = { id: '5-10', layouts: [{ normal: layout510('normal'), easy: layout510('easy') }] };
