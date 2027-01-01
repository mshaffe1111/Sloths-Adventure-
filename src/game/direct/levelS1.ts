/**
 * S-1, THORNBARK'S HOLLOW: "One bite at a time" (thornbarkRoom.ts, thornbarkArt.ts on the guardians' base guardian.ts; W8-PITCH-2's page bosses-9-s1.md; the lead 12-26 and 12-29). Nobody is beaten in it: Pokey
 * bites him free of his thorns, three rounds in one room. From the left: the old roots, a bit of open floor, the hedge, Thornbark. Its toy: thornHedgeHarness.ts.
 * "Run." is said every time, and so it is drawn, not laid (thornbarkArt.ts).
 */
import { sound } from '../audio.ts';
import { GUARDIANS, type Guardian, type GuardDoes, type GuardianCast, type GuardianRow } from '../guardian.ts';
import { drawBack, drawFront, drawPokey, thornbarkReady } from '../thornbarkArt.ts';
import { ROOM, ThornbarkRoom, ThornbarkRound, type ThornbarkRow } from '../thornbarkRoom.ts';
import type { HedgeRow } from '../thornHedge.ts';
import type { DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';

const F = 1250, L = 400;
export const HEDGE_ROW: HedgeRow = { x: L + 218, floor: F, bite: [22, 44], deep: 7, high: 11, roots: [L, L + 96] };
/** he sits behind it, this far over; the room's right wall */
export const SITS = L + 474, WALL = L + 640;
export const THORNBARK_ROOM: ThornbarkRow = { hedge: HEDGE_ROW, sits: SITS, lash: { from: L + 104, to: SITS - 96, floor: F, hands: [L + 262, L + 214, L + 164, L + 246, L + 166, L + 250], pairs: 3 } };
export const THORNBARK_ROW: GuardianRow = {
  cast: 'thornbark', name: 'Thornbark', won: 'FREE AT LAST', need: 1, seam: { secs: 3.2 }, helpAgain: true,
  rounds: [{ start: L + 48, floor: F }, { start: L + 48, floor: F, comes: 'stays', need: 3 }, { start: SITS - 150, floor: F, faces: -1, comes: 'stays', need: 8 }],
  /* (all of them Pokey's own thoughts: Dot is away through World 7, and the real game says no line of hers while she is, dotLines.ts engineGuideLine; on the toy's page alone they were heard. 12-30) */ words: [
    { when: 'opens', round: 0, who: 'Pokey', text: "I'll nibble. Then back to the roots!" }, { when: 'free', round: 0, text: 'That was not me.' }, { when: 'help', round: 0, who: 'Pokey', text: 'Red eyes? Back to the roots!' }, /* (by turns: who never left the roots has to hear where to go, not only to go back) */ { when: 'help', round: 0, who: 'Pokey', text: 'No red eyes? To the hedge!' }, { when: 'cue', cue: 'hedge', round: 0, who: 'Pokey', text: 'That hedge looks tasty. One nibble?' },
    { when: 'opens', round: 1, text: 'It grows back. Follow my arm in.' }, { when: 'help', round: 1, who: 'Pokey', text: 'Right behind his arm: in I go!' }, { when: 'cue', cue: 'root', round: 1, who: 'Pokey', text: "I'll bite the root!" },
    { when: 'opens', round: 2, text: 'They want you now. Get behind me.' }, { when: 'cue', cue: 'stuck', round: 2, who: 'Pokey', text: "It's stuck! Now I bite!" }, { when: 'cue', cue: 'last', round: 2, who: 'Pokey', text: "The last bit! I'll eat it up!" }, { when: 'help', round: 2, who: 'Pokey', text: 'Behind his arm! Then I bite!' },
    { when: 'cue', cue: 'paw', round: 2, text: 'One is left. In my paw.' }, { when: 'cue', cue: 'pull', round: 2, who: 'Pokey', text: "I'll pull it out!" },
  ],
  end: { moments: [[ROOM.end.climbs, 'climbs in'], [ROOM.end.shut, 'closes'], [ROOM.end.hums[0], 'hums']], lasts: ROOM.end.lasts },
};
export const roomOf = (g: Pick<Guardian, 'rounds'>): ThornbarkRoom => (g.rounds[0] as ThornbarkRound).H;
export const THORNBARK_CAST: GuardianCast = {
  rounds: (_row, easy) => { thornbarkReady(); /* (his sheet is asked for as the stage is built: the title card waits for it, pictureHold.ts) */ const H = new ThornbarkRoom(THORNBARK_ROOM, easy); return [0, 1, 2].map((i) => new ThornbarkRound(i, H)); },
  mouth: () => ({ x: SITS - 34, y: F - 304, head: { x0: SITS - 84, x1: SITS + 68, y: F - 240 } }),
  // (upright from the roots to his back, his face whole; sideways the hedge from top to bottom)
  look: (g, _p, v) => (v.h > v.w ? { x0: L + 22, x1: SITS + 118, y0: F - 500, y1: F + 24, foot: 0.77, wide: 1.4, rate: 4 } : { x0: L, x1: SITS + 90, y0: F - (g.i < 2 ? 486 : 340), y1: F + /* (under the floor room for what Dot says: it lay over the bite, DIRECT-65) */ 84, wide: 1.12, rate: g.i < 2 ? 4 : 1.6, ...{ foot: g.i < 2 ? 0.92 : 0.8, still: 'both' as const } }),
  draw(c, layer, host, g) { const H = roomOf(g); H.speaks = !!g.word && (g.word.word.who ?? 'guardian') === 'guardian'; if (layer === 'world') drawBack(c, H, host); else if (layer === 'front') drawFront(c, H, host); },
  hero: (c, host, g) => drawPokey(c, roomOf(g), host),
  hears(e, _host, g) { if (e.what === 'end') roomOf(g).begin(); },
  runs(host, g, dt) {
    const H = roomOf(g); H.runs(host, dt);
    for (const q of H.cues.splice(0)) switch (q) {
      case 'bite': sound.playNibble(H.log.length); break;
      case 'no': case 'grows': sound.playThorns(); if (q === 'grows') host.shake(0.3); break;
      case 'red': sound.playBossTell(11); sound.playThorns(); break;
      case 'out': case 'loose': sound.playWhoosh(); break;
      case 'thud': case 'arm': host.shake(0.3); sound.playGiantFist(); break;
      case 'closes': case 'stuck': case 'heals': sound.playVineGrab(); break;
      case 'creaks': sound.playThornCreak(); break;
      case 'opens': sound.playThorns(); break;
      case 'snaps': sound.playNibble(H.log.length); sound.playRoadStep([0, 4, 7][Math.min(2, H.way.done - 1)]); host.shake(0.25); break;
      case 'pulls': sound.playVineGrab(); break;
      case 'struck': host.shake(0.25); sound.playBounce(); break;
      case 'lands': sound.playLand(0.5); break;
      case 'through': sound.playRoadStep(0); break;
      case 'withers': sound.playNibble(H.log.length); sound.playRoadStep([0, 2, 4, 5, 7, 9, 12, 12][Math.min(7, H.lash.n - 1)]); break;
      case 'plop': sound.playBounce(); host.shake(0.15); break;
      case 'hum': sound.playRoadStep([0, 4, 7][H.sings]); break;
      default:
    }
  },
  /** the thorns are between them, and in round three the paw he holds out: nobody gets nearer than 107 px (ENG-W5H measured it) */
  outOfReach: true,
  /** nothing but his arm as it is out, or the thorn as it comes, costs a heart; all before it only tells */
  winds(g) { const H = roomOf(g), l = H.lash; return g.i === 0 ? H.it.mood !== 'out' : g.i === 1 ? H.way.mood !== 'out' : l.mood !== 'out' && l.two !== 'light'; },
  /** WHO KNOWS IT, and keeps to the low hole */
  knows(g, h): GuardDoes {
    const H = roomOf(g), it = H.it, l = H.lash; if (g.part !== 'plays' || H.carry) return {};
    if (g.i === 1) { const w = H.way; if (w.mood === 'red' || w.mood === 'out') return h.x > HEDGE_ROW.roots[1] - 22 ? { goes: -1 } : {}; if (w.mood === 'shuts' || (w.mood === 'back' && w.struck)) return {}; return w.near(h.x, h.y, h.facing) && (!w.way || w.rootX - h.x < 66) ? { punch: true } : { goes: 1 }; }
    if (l.mood === 'paw') return H.pawed > ROOM.paw.down && !H.pulling ? { punch: true } : {};
    if (g.i < 1) { if (it.shut) return h.x > HEDGE_ROW.roots[1] - 22 ? { goes: -1 } : {}; return it.near(h.x, h.y, h.facing) ? { punch: true } : { goes: 1 }; }
    if (l.mood === 'last') return h.x < l.row.from + 66 && h.facing < 0 ? { punch: true } : { goes: -1 };
    if (l.mood === 'stuck' && l.two !== 'light') { if (h.x > l.at + 30) return { goes: -1 }; return h.facing < 0 || h.x < l.at - 26 ? { punch: true } : { goes: -1 }; }
    // (behind his arm, wherever it comes down; and not all the way to him: one wants to be quick at the thorn)
    const to = l.at + 58; return Math.abs(h.x - to) > 26 ? { goes: h.x > to ? -1 : 1 } : {};
  },
};
GUARDIANS.thornbark = THORNBARK_CAST;
export function thornbarkLayout(_s: Setting): DirectLayout {
  const R = HEDGE_ROW, [w, h] = R.bite, block = (x0: number, x1: number, y: number, thin?: number, kit?: true): Floor => ({ x0, x1, y, style: 'moss_stone', ...(thin ? { thin } : {}), ...(kit ? { kit } : {}) });
  return {
    width: WALL + 400, height: 2100, spawn: { x: L + 48, floor: F }, exit: { x: WALL + 380, floor: F }, /* (upright a brown shade of leaves and haze lay over it all, over "Run." too: SCOUT-W7) */ bareAir: true,
    beats: [{
      name: 'one bite at a time', x0: 0, x1: WALL + 400, guardian: THORNBARK_ROW,
      floors: [
        block(0, WALL + 400, F), block(0, L, 100, F - 100), block(WALL, WALL + 200, 100, F - 100),
        // (what is left standing under a hole high up holds him: each bite's top, out of the way till then)
        ...Array.from({ length: (R.high - 1) * R.deep }, (_, i) => { const r = 1 + Math.floor(i / R.deep), c = i % R.deep; return block(R.x + c * w, R.x + (c + 1) * w, F - r * h, 6, true); }),
      ],
    }],
  };
}
export const LEVEL_S1: DirectLevel = { id: 'S-1', layouts: [{ normal: thornbarkLayout('normal'), easy: thornbarkLayout('easy') }] };
