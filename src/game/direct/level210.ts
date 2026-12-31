/**
 * 2-10, Crocus Rex, World 2's guardian: THE FERRY (DIRECT-64; reference/design/v2/bosses-1-2.md). Nobody is beaten in it: he cannot bite his own back, so Pokey runs on it. Three rounds on the guardians' frame (guardian.ts): at the bank
 * he tips him, and uphill is safe; out on the river his own bite throws Pokey up to the vine; and then he ferries three of the village across, and Pokey keeps him level. The rule is ferry.ts; pieces/ferryPiece.ts carries him,
 * pieces/ferryPaint.ts paints him. All his words are here.
 */
import type { DirectLayout, DirectLevel, Setting } from './lay.ts';
import type { GuardianRow } from '../guardian.ts';
import { FERRY, type FerryRow } from '../ferry.ts';

/** the bank's ground, his middle, how high his back lies */ const GROUND = 1200, X = 1120, Y = GROUND - 40, ON = { start: X - 60, floor: Y, comes: 'stays' } as const;
export const FERRY_GUARDIAN: GuardianRow = {
  cast: 'ferryman', name: 'Crocus Rex', won: 'UPSIDE DOWN', need: 3, easyNeed: 2, seam: { secs: 2.4 },
  rounds: [{ start: 380, floor: GROUND }, ON, ON],
  words: [
    { when: 'opens', round: 0, who: 'Dot', text: 'Come on, Pokey! Walk on to his back!' }, { when: 'cue', cue: 'mouth', round: 0, who: 'Dot', text: 'Mind his mouth!' }, { when: 'free', round: 0, text: 'Ptoo! All fur.' }, { when: 'help', round: 0, who: 'Dot', text: 'When he tips, run up to his tail!' }, { when: 'cue', cue: 'higher', round: 0, who: 'Dot', text: 'Higher! Right up to his tail!' }, { when: 'won', round: 0, text: 'Hmpf. Then we go where it is deep.' },
    { when: 'opens', round: 1, text: 'Come closer. I can hardly see you.' }, { when: 'free', round: 1, text: 'Ptoo! Still fur.' }, { when: 'help', round: 1, who: 'Dot', text: 'Go close! When he gapes, run back!' }, { when: 'cue', cue: 'bitten', round: 1, who: 'Dot', text: 'Be on his tail when he bites!' }, { when: 'cue', cue: 'lure', round: 1, who: 'Dot', text: 'Lure him! Then back to his tail!' }, { when: 'cue', cue: 'vine', round: 1, who: 'Dot', text: 'His bite can throw you to the vine!' }, { when: 'won', round: 1, text: 'My jaw is tired. Is that the village?' },
    { when: 'opens', round: 2, who: 'Dot', text: "They're coming along! Keep him level!" }, { when: 'cue', cue: 'aboard', round: 2, who: 'Dot', text: 'They go one way. You go the other!' }, { when: 'cue', cue: 'wave', round: 2, who: 'Dot', text: 'A wave! To the front, then back!', cuts: true }, { when: 'cue', cue: 'bow', round: 2, who: 'Dot', text: 'He bows! Run to the tail!', cuts: true }, { when: 'help', round: 2, who: 'Dot', text: 'Stand where nobody else stands!' },
    { when: 'given', text: 'Oh, hold on tight, then.' }, { when: 'end', at: 2, text: 'Upside down!' }, { when: 'end', at: 7, text: 'It stays crooked.' },
  ],
  end: { moments: [[0.3, 'off'], [1.5, 'rolls'], [2.7, 'crown']], lasts: 10.6 },
};
/** the liana hangs over the tail's end of the back */
export const FERRY_LAID: FerryRow = { x: X, y: Y, bank: GROUND, water: GROUND + 60, vine: { s: -120, up: 180, long: 200 }, guardian: FERRY_GUARDIAN };
/** the same in paint, before World 2's own village */
export const ferryPainted = (L: DirectLayout): DirectLayout => ({ ...L, width: L.width + 1760, /* (nobody sees it: he ends it himself. It stands at the far end, for the level's own walls close at it: beside the start they held Pokey fast in the real game, 12-30) */ exit: { x: L.width + 1560, floor: Y - 6 }, gray: undefined, /* (only what is painted grows on the two banks: drawn stones and mushrooms stood beside the painted village, and as the far bank came into the picture nine of them were made in one frame, ENG-W5H 12-30) */ grows: ['pflower', 'pplant'], beats: L.beats.map((b) => ({ ...b, floors: [...(b.floors ?? []), { x0: L.width - 40 + 40, x1: L.width + 1700, y: Y - 6, style: 'moss_stone' as const }], ...(b.ferry ? { ferry: { ...b.ferry, painted: true as const } } : {}) })) });
export function ferryLayout(_s?: Setting): DirectLayout {
  const row = FERRY_LAID, width = row.x + 900; return {
    width, height: GROUND + 500, spawn: { x: 380, floor: GROUND }, exit: { x: 200, floor: GROUND }, endsSelf: true, gray: true,
    beats: [{ name: 'his back', x0: 0, x1: width, floors: [{ x0: 0, x1: X + FERRY.bank, y: GROUND, style: 'moss_stone' }], ferry: row, lianas: [{ x: row.x + row.vine.s, top: row.y - row.vine.up - row.vine.long, bottom: row.y - row.vine.up, free: true }] }],
  };
}

export const LEVEL_210: DirectLevel = { id: '2-10', layouts: [{ normal: ferryPainted(ferryLayout()), easy: ferryPainted(ferryLayout()) }] };
