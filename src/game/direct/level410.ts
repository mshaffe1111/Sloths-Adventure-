/**
 * 4-10, the Sky Sovereign, World 4's guardian: WHO'S HIGHER? (whosHigher.ts, the rule and every number; whosHigherCast.ts, how she plays; ENG-W5G; W8-PITCH-2's page bosses-3-4.md, idea A, after Balloon Fight, 1984). Nobody is beaten in it: whoever is
 * above wins, and she cannot bear it. On the guardians' frame (guardian.ts). All her words are here: Dot's lines and "Excuse me" are the page's, "Do I look like a branch?" W8-PITCH-2's, the rest the builder's.
 */
import type { GuardianRow } from '../guardian.ts';
import type { SkyRow } from '../whosHigher.ts';
import type { DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';

const F = 1100, W = 900, X0 = 40, X1 = W - 40;
export const EAGLE_SKY: SkyRow = { x0: X0, x1: X1, floor: F, lanes: [170, 450, 730], nest: { x: 772, h: 385 } };
// (it roams: seen from wall to wall all the time he was 44 px high upright. Now it opens only as far as what matters just then, and is near while he sits on her)
const room = { x0: X0, x1: X1, roams: true as const };
/** the chick's one word: it hangs at the egg */ export const MAMA = '...Mama?';
/** and his: it hangs at him the moment he is down on her. (Said as Pokey's it waited behind Dot for two seconds, and she had shaken him off by then: the real game, 12-30) */ export const EXCUSE = 'Excuse me.';
/** the same, down on her as she skims along the floor */ export const AGAIN = 'Excuse me. Again.';
/** and what he says to that (the lead's line, 12-30): it hangs at him too, beside the egg on his head */ export const AM_I = "I'm not your mama. ...Am I?";
/** the egg shakes for a second, and then somebody looks out (s into the end): when her own word is gone, for upright its bubble may reach over the egg */ export const HATCH = 4.2;
export const EAGLE_ROW: GuardianRow = {
  cast: 'eagle', name: 'Sky Sovereign', won: 'COME UP ANY TIME.', /* (she began with "Nothing climbs my cliffs.") */ need: 2, firstFree: false, /* (no hit is free but the third in a row: her first dive goes beside him, and shows it. The lead, 12-30: an ordinary hand one heart, a child one or two) */ end: { moments: [[HATCH - 1, 'crack'], [HATCH, 'hatch'], [10.6, 'laughs']], lasts: 12 },
  rounds: [{ start: 300, floor: F, room }, { start: 300, floor: F, room, comes: 'stays', need: 3, easyNeed: 2 }, { start: 300, floor: F, room, comes: 'stays', need: 2, easyNeed: 1 }],
  words: [
    { when: 'opens', round: 0, text: 'Nothing climbs my cliffs.' }, { when: 'cue', cue: 'wake', round: 0, who: 'Dot', text: 'Hold your thumb up: open your leaf!' }, { when: 'cue', cue: 'sinks', round: 0, text: EXCUSE, cuts: true }, { when: 'cue', cue: 'bucks', round: 0, text: 'Off. Off! OFF!', cuts: true }, { when: 'cue', cue: 'bump', text: 'That is my stomach.', cuts: true }, { when: 'cue', cue: 'taught', text: 'You are standing where I land.' }, { when: 'help', round: 0, who: 'Dot', text: 'Up on her wind, then onto her back!' },
    { when: 'opens', round: 1, text: 'Then I stay up here. Forever.' }, { when: 'cue', cue: 'asks', round: 1, text: 'Do I look like a branch?', cuts: true }, { when: 'cue', cue: 'low', round: 1, who: 'Dot', text: 'Hop over her!', cuts: true }, { when: 'cue', cue: 'over', round: 1, text: AGAIN, cuts: true }, { when: 'cue', cue: 'slides', round: 1, text: 'NOT the tail!', cuts: true }, { when: 'cue', cue: 'tired', round: 1, text: 'I am not tired. I am hovering.', cuts: true /* (at once: it was cut short as he came down on her) */ }, { when: 'cue', cue: 'lower', round: 1, who: 'Dot', text: 'She is low now! Up her wind!' }, { when: 'cue', cue: 'holds', round: 1, who: 'Dot', text: 'Thumb up in the wind, and hold!' }, { when: 'help', round: 1, who: 'Dot', text: 'The chime rings. Then it blows!' },
    { when: 'opens', round: 2, text: 'The nest! No. No, no, no!' }, { when: 'cue', cue: 'rolls', round: 2, who: 'Dot', text: 'Under it, Pokey! Under it!' }, { when: 'cue', cue: 'hers1', round: 2, text: 'I have it. I have it.' }, { when: 'cue', cue: 'hers2', round: 2, text: 'You have hands. Use them!' }, { when: 'cue', cue: 'brings', round: 2, text: 'Here. Like this. Carefully.', cuts: true }, { when: 'help', round: 2, who: 'Dot', text: 'The egg falls! Stand under it!' },
    { when: 'given', round: 0, text: 'Oh, sit down. My wings are tired.' }, { when: 'given', round: 1, text: 'There. I was landing anyway.' }, /* (she says it when she lies there, and not on her way down: the lead, 12-30) */ { when: 'end', at: 1.3, text: 'Fine. I am on the ground. Happy?' }, { when: 'end', at: 4.2, text: MAMA }, { when: 'end', at: 6.4, text: AM_I }, { when: 'end', at: 9.2, text: 'She means you.' },
  ],
};
const block = (x0: number, x1: number, y: number, thick: number): Floor => ({ x0, x1, y, thick }) as Floor;
/** (it ends with her, on the ground: there is no shrine, and nobody tells him of one) */
export const layout410 = (_s?: Setting): DirectLayout => ({ width: W, height: F + 420, spawn: { x: 300, floor: F }, exit: { x: W - 80, floor: F } /* (nobody sees it, but his walk ends 35 px past it: the wall has to come first) */, endsSelf: true, ownLight: true, room, beats: [{ name: 'who is higher', x0: 0, x1: W, floors: [block(0, W, F, 420), block(0, X0, 100, F - 100), block(X1, W, 100, F - 100)], guardian: EAGLE_ROW }] });
export const LEVEL_410: DirectLevel = { id: '4-10', layouts: [{ normal: layout410('normal'), easy: layout410('easy') }] };
