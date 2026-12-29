/**
 * THE FERRY, a gray toy (2-10, Crocus Rex; reference/design/v2/bosses-1-2.md; DIRECT-64; ferry.ts, pieces/ferryPiece.ts, direct/lay.ts Beat.ferry) on the guardians' frame (guardian.ts): `?fixture=ferry`, DEV only; in no
 * world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. A bank, his tail on it like a ramp, his back, his teeth; and water. His words are here.
 */
import type { DirectLayout, Setting } from './lay.ts';
import type { GuardianRow } from '../guardian.ts';
import { FERRY, type FerryRow } from '../ferry.ts';

export const FERRY_TOY = '2-70';
export const FERRY_WORDS = { name: 'The Ferry', description: 'He cannot bite his own back.' } as const;
const GROUND = 1200, X = 1120, Y = GROUND - 40, ON = { start: X - 60, floor: Y, comes: 'stays' } as const;
export const FERRY_GUARDIAN: GuardianRow = {
  cast: 'ferryman', name: 'Crocus Rex', won: 'UPSIDE DOWN', need: 3, easyNeed: 2, seam: { secs: 2.4 },
  rounds: [{ start: 380, floor: GROUND }, ON, ON],
  words: [
    { when: 'opens', round: 0, who: 'Dot', text: "Get on his back! He can't bite there!" }, { when: 'free', round: 0, text: 'Ptoo! All fur.' }, { when: 'help', round: 0, who: 'Dot', text: 'When he tips, run up to his tail!' }, { when: 'won', round: 0, text: 'Hmpf. Then we go where it is deep.' },
    { when: 'opens', round: 1, who: 'Dot', text: 'His bite can throw you to the vine!' }, { when: 'opens', round: 1, text: 'Come closer. I can hardly see you.' }, { when: 'free', round: 1, text: 'Ptoo! Still fur.' }, { when: 'help', round: 1, who: 'Dot', text: 'Go close! When he gapes, run back!' }, { when: 'won', round: 1, text: 'My jaw is tired. Is that the village?' },
    { when: 'opens', round: 2, who: 'Dot', text: "They're coming along! Keep him level!" }, { when: 'help', round: 2, who: 'Dot', text: 'Stand where nobody else stands!' },
    { when: 'given', text: 'Oh, hold on tight, then.' }, { when: 'end', at: 2, text: 'Upside down!' }, { when: 'end', at: 7, text: 'It stays crooked.' },
  ],
  end: { moments: [[0.3, 'off'], [1.5, 'rolls'], [2.7, 'crown']], lasts: 10.6 },
};
/** the liana hangs over the tail's end of the back */
export const FERRY_LAID: FerryRow = { x: X, y: Y, bank: GROUND, water: GROUND + 60, vine: { s: -120, up: 180, long: 200 }, guardian: FERRY_GUARDIAN, wave: 'A wave! To the front, then back!', tells: { text: 'Lure him! Then back to his tail!', tail: 'Be on his tail when he bites!', after: 12, again: 20, up: 'Higher! Right up to his tail!', side: 'They go one way. You go the other!' } };
/** the same in paint, before World 2's own village */
export const ferryPainted = (L: DirectLayout): DirectLayout => ({ ...L, width: L.width + 1760, gray: undefined, beats: L.beats.map((b) => ({ ...b, floors: [...(b.floors ?? []), { x0: L.width - 40 + 40, x1: L.width + 1700, y: Y - 6, style: 'moss_stone' as const }], ...(b.ferry ? { ferry: { ...b.ferry, painted: true as const } } : {}) })) });
export function ferryLayout(_s?: Setting): DirectLayout {
  const row = FERRY_LAID, width = row.x + 900; return {
    width, height: GROUND + 500, spawn: { x: 380, floor: GROUND }, exit: { x: 200, floor: GROUND }, endsSelf: true, gray: true,
    beats: [{ name: 'his back', x0: 0, x1: width, floors: [{ x0: 0, x1: X + FERRY.bank, y: GROUND, style: 'moss_stone' }], ferry: row, lianas: [{ x: row.x + row.vine.s, top: row.y - row.vine.up - row.vine.long, bottom: row.y - row.vine.up, free: true }] }],
  };
}
