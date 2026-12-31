/**
 * direct/level96 — 9-6 ASH FIELDS, WHOLE, IN GRAY: "They don't want me. They want my mud!" (ENG-W9HEAT, 12-26; reference/design/v2/w9-picks.md; mudCoat.ts, heatGround.ts). Each place asks one new thing,
 * and the last asks all of it. A place is laid from its left end; it ends at a ledge no jump gets up (UP), and somebody big asleep before it is the way.
 *
 *   1  GIVE          mud, hot ground, a shy big one under the ledge
 *   2  KEEP IT       a greedy little one before the one who needs it: hop
 *   3  TO WHOM?      two big ones, two ways: over the shelf with petals, or low and long
 *   4  WHERE?        a big one who trots after the coat and lies down where he gets it: lead him to the ledge
 *   5  LET THEM      two greedy ones, and nobody under the ledge: whoever has a coat lies down there, the second on top of the first. The robbers are the stairs
 *   6  PAST A ROBBER lead him, with a greedy one on the way
 *      TWO FRIENDS   two storeys, and one of them lives on a shelf half way up: whoever follows is led under it, and the next coat is carried up over his back
 *   7  UP TO HIM     he sits up on the ledge: Pokey holds it up to him, he falls asleep up there, and his tail comes down. Then mud up the tail: a greedy one, and one who waits
 *                    under the next ledge
 *   8  FOR SOMEBODY ELSE  the tired little one has it first; and the big one, who has none himself, lifts Pokey up
 *      THE THIRD ONE  the greedy ones first, for they are the stairs; up there is mud again, a third one who grabs, a tired one, and a big one who lifts
 *   9  ALL OF IT     mud before a greedy one, and behind him (SCOUT-W7: one way back less); one who follows and has a tired one to think of first; and the ledge
 *  10  up there: a paw, mud on his head, a cloud
 */
import { COAT_MOMENTS, HUNTER, type CoatRow, type HunterRow } from '../mudCoat.ts';
import type { CoolRow, HotRow } from '../heatGround.ts';
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';

/** a ledge: too high for his double jump, and one hop and a jump from the back of who sleeps there */
export const UP = 218;
/** the ledge over two little ones on top of each other: too high from the back of one */
export const PILED = 258;
/** a shelf up to the wall: it has no lip that helps him up, so it hangs a little lower; on Easy he reaches 206 without anybody's back */
export const SHELF = 214;
/** the tail comes down so far before the wall */
const TAIL = 26;
const BIG = HUNTER.big.w / 2 + 2;
interface Place { name: string; w: number; mud: number[]; hot: Array<[number, number]>; /** on Easy, where somebody who would have been a cool place in it is not there */ easyHot?: Array<[number, number]>; who: Array<Omit<HunterRow, 'y' | 'tail' | 'pile' | 'lifts'> & { tail?: true; pile?: true; lifts?: true }>; /** its ledge, if not UP */ rise?: number; flag?: number; /** a heart lies here, on Normal: after what costs most (a flag gives none back) */ heart?: number; /** a shelf up to the wall, SHELF over this floor, and who lives on it; the ledge is over the shelf */ deck?: { x0: number; who: Array<Omit<HunterRow, 'y' | 'tail' | 'pile' | 'lifts'>> }; shelf?: [number, number]; petals?: Array<[x: number, up: number]> }
const wall = (w: number) => w - BIG;
export const PLACES: readonly Place[] = [
  { name: 'give', w: 1240, mud: [430], hot: [[560, 880]], who: [{ x: wall(1240), who: 'big', left: true }], petals: [[300, 60], [720, 70], [980, 60]] },
  { name: 'keep it', w: 1010, mud: [230], hot: [[320, 720]], who: [{ x: 560, who: 'small', left: true }, { x: wall(1010), who: 'big', left: true }], petals: [[560, 195], [700, 60]] },
  { name: 'to whom', w: 1450, mud: [230, 825], hot: [[320, 480], [915, 1240]], who: [{ x: 630, who: 'big', left: true }, { x: 1130, who: 'small', left: true }, { x: wall(1450), who: 'big', left: true }], shelf: [540, 1250],
    petals: [[710, UP + 50], [890, UP + 50], [1070, UP + 50], [1350, UP + 90]] },
  { name: 'where', w: 1300, mud: [230], hot: [[320, 560], [860, 1060]], who: [{ x: 700, who: 'big', left: true, follows: [420, wall(1300)] }], petals: [[960, 60], [1180, 60]] },
  { name: 'let them', w: 1330, rise: PILED, mud: [230], hot: [[320, 660], [780, 1040]], who: [{ x: 570, who: 'small', left: true, pile: true }, { x: 960, who: 'small', left: true, pile: true }], petals: [[570, 195], [765, 60], [960, 195], [1180, 60]] },
  { name: 'past a robber', w: 1500, mud: [230, 1265] /* (behind the robber too: who was robbed ran 730 px back and 730 on, twice; the lead's child, 12-30) */, hot: [[320, 480], [760, 1120]], easyHot: [[320, 480], [760, 900], [1020, 1120]], who: [{ x: 620, who: 'big', left: true, follows: [420, wall(1500)] }, { x: 960, who: 'small', left: true, normal: true }], petals: [[960, 195], [1395, 60]] },
  { name: 'two friends', w: 860, heart: 150, mud: [230], hot: [[320, 420]], who: [{ x: 505, who: 'big', left: true, follows: [470, wall(860)], goes: true }], deck: { x0: 610, who: [{ x: wall(860), who: 'big', left: true, shown: true }] }, petals: [[560, 150]] },
  { name: 'up to him', w: 760, mud: [230], hot: [[320, 520]], who: [] },
  { name: 'upstairs', w: 900, flag: 205, mud: [], hot: [[290, 640]], who: [{ x: BIG + 2, who: 'big', tail: true }, { x: 390, who: 'small', left: true }, { x: wall(900), who: 'big', left: true }], petals: [[390, 195], [620, 60]] },
  { name: 'for somebody else', w: 860, mud: [230], hot: [[320, 490]], who: [{ x: wall(860), who: 'big', gives: 582, lifts: true, left: true }], petals: [[400, 60]] },
  { name: 'the third one', w: 1040, rise: PILED, mud: [230], hot: [[385, 690]], who: [{ x: 540, who: 'small', left: true, pile: true }, { x: 790, who: 'small', left: true, pile: true }], petals: [[540, 195], [790, 195]] },
  // (the mud lies behind him: past him, and he comes after it. The sure hand was home in 119.6 s: the lead, 12-30: one small thing more to do)
  { name: 'behind him', w: 780, mud: [575], hot: [[390, 490]], who: [{ x: 300, who: 'big', left: true, follows: [290, wall(780)], goes: true }], petals: [[440, 60], [690, 60]] },
  { name: 'for him', w: 980, heart: 145, mud: [230], hot: [[330, 610]], who: [{ x: 540, who: 'small', left: true }, { x: wall(980), who: 'big', gives: 690, lifts: true, left: true }], petals: [[540, 195]] },
  { name: 'all of it', w: 1740, mud: [230, 870], hot: [[320, 740], [1300, 1410]], who: [{ x: 540, who: 'small', left: true }, { x: 1230, who: 'big', gives: 1010, follows: [1155, wall(1740)], left: true }], petals: [[540, 195], [1010, 195], [1355, 60], [1560, 60]] },
];
const END = { w: 760, paw: 240, exit: 560 };
const BASE = 600 + PLACES.reduce((n, p) => n + (p.rise ?? UP) + (p.deck ? SHELF : 0), 0);

export interface Laid96 { /** in the order he climbs them */ floors: Array<{ x0: number; x1: number; y: number; name: string; deck?: true }>; shelves: Array<{ x0: number; x1: number; y: number }>; coat: CoatRow; hot: HotRow[]; petals: Array<{ x: number; floor: number; n: number }>; flags: Array<{ x: number; floor: number }>; hearts: Array<{ x: number; floor: number }>; exit: { x: number; y: number }; width: number; height: number }
/** its words (W8-PITCH-1, the lead's yes, 12-29: reference/design/v2/w9-words.md on t-w8-pitch-1). Dot: the first time a coat is taken; and to who stands by the first big one in his coat and gives nothing. Flicker looks back at the sleepers */
export const WORDS_96 = {
  name: 'Ash Fields', description: 'The ground is hot, and so are they. Bring everybody some mud.', end: 'cool everybody\u00a0down',
  mud: "They don't want you. They want your mud!", stays: "Stay beside him. He'll take it.", wakes: 'He would wake for mud.', asleep: "Everyone's asleep. Everyone looks happy. What was in that mud?",
} as const;
/** what stands in the real level and not in its gray toy: the words, Flicker, and Dot's envelope on the shelf with the petals */
function own96(L: Laid96): Partial<Beat> {
  const at = (name: string) => L.floors.find((f) => f.name === name)!, first = at('give'), shelf = L.shelves[0], five = at('let them');
  return {
    fireflies: {}, finds: [{ x: shelf.x1 - 70, floor: shelf.y, id: 'w9_pocket' }],
    says: [
      { x: 0, text: WORDS_96.mud, teach: true, on: COAT_MOMENTS.takes },
      { x: first.x1 - 330, beforeX: first.x1, text: WORDS_96.stays, teach: true, on: COAT_MOMENTS.mud, after: 7, unless: COAT_MOMENTS.takes },
      // (somebody sleeps where no step is wanted, and Pokey waits at the wall, or by him: DIRECT-53, the lead, 12-30)
      { x: 0, text: WORDS_96.wakes, teach: true, on: COAT_MOMENTS.nosed, unless: COAT_MOMENTS.wakes },
      { x: five.x0 + 60, text: WORDS_96.asleep, story: 'Flicker', passX: five.x0 + 700 },
    ],
  };
}
/** the places one after the other, each a ledge higher */
export function lay96(places: readonly Place[] = PLACES, s: Setting = 'normal'): Laid96 {
  const L: Laid96 = { floors: [], shelves: [], coat: { puddles: [], hunters: [] }, hot: [], petals: [], flags: [], hearts: [], exit: { x: 0, y: 0 }, width: 0, height: BASE + 260 };
  let x = 0, y = BASE;
  places.forEach((p, i) => {
    const rise = p.rise ?? UP, end = x + p.w;
    L.floors.push({ x0: x, x1: x + p.w, y, name: p.name });
    for (const m of p.mud) L.coat.puddles.push({ x: x + m, w: 130, y });
    for (const { tail, pile, lifts, ...h } of p.who) if (!tail || i) L.coat.hunters.push({ ...h, x: x + h.x, y, ...(tail ? { tail: { x: x - TAIL, bottom: y + (places[i - 1].rise ?? UP) - 18 } } : {}), ...(pile ? { pile: end } : {}), ...(lifts ? { lifts: { x: end + 40, y: y - rise } } : {}), ...(h.gives !== undefined ? { gives: x + h.gives } : {}), ...(h.follows ? { follows: [x + h.follows[0], x + h.follows[1]] as const } : {}) });
    for (const [a, b] of (s === 'easy' && p.easyHot) || p.hot) L.hot.push({ x0: x + a, x1: x + b, y, burns: true });
    if (p.shelf) L.shelves.push({ x0: x + p.shelf[0], x1: x + p.shelf[1], y: y - UP });
    for (const [a, up] of p.petals ?? []) L.petals.push({ x: x + a, floor: y - up + 60, n: 1 });
    if (p.heart !== undefined) L.hearts.push({ x: x + p.heart, floor: y });
    if (i) L.flags.push({ x: x + (p.flag ?? 90), floor: y });
    if (p.deck) { y -= SHELF; L.floors.push({ x0: x + p.deck.x0, x1: end, y, name: `${p.name}, on the shelf`, deck: true }); for (const h of p.deck.who) L.coat.hunters.push({ ...h, x: x + h.x, y } as HunterRow); }
    x = end; y -= rise;
  });
  // (who is there on Normal only comes last in the list: on Easy everybody else keeps his number)
  L.coat.hunters.sort((a, b) => +!!a.normal - +!!b.normal);
  // (Easy: one robber less, in the place that cost a child most: the lead, 12-30)
  if (s === 'easy') L.coat.hunters = L.coat.hunters.filter((h) => !h.normal);
  L.floors.push({ x0: x, x1: x + END.w, y, name: 'asleep' });
  L.flags.push({ x: x + 90, floor: y });
  L.coat.paw = { x: x + END.paw, y }; L.exit = { x: x + END.exit, y }; L.width = x + END.w;
  return L;
}
export function layout96(s: Setting, places: readonly Place[] = PLACES, real = false): DirectLayout {
  const L = lay96(places, s);
  // (mud, and whoever may sleep: cool places he makes himself, learned in the first place)
  const cools: CoolRow[] = [...L.coat.puddles.map((q): CoolRow => ({ kind: 'earth', x: q.x, w: q.w, y: q.y })), ...L.coat.hunters.flatMap((h): CoolRow[] => [h.x, ...(h.gives !== undefined ? [h.gives] : [])].map((x) => ({ kind: 'earth', x, w: 112, y: h.y })))];
  return {
    width: L.width, height: L.height, spawn: { x: 150, floor: BASE }, exit: { x: L.exit.x, floor: L.exit.y }, ...(real ? { lean: true as const } : { gray: true as const }),
    beats: [{
      ...(real ? own96(L) : {}), name: 'the ash fields', x0: 0, x1: L.width, coat: L.coat, hot: L.hot, cools, flags: L.flags, petals: L.petals, ...(s === 'normal' ? { hearts: L.hearts } : {}),
      floors: [...L.floors.map((f): Floor => ({ x0: f.x0, x1: f.x1, y: f.y, style: 'moss_stone', ...(f.deck ? { thin: 24 } : {}) })), ...L.shelves.map((f): Floor => ({ ...f, style: 'moss_stone', thin: 24 }))],
    }],
  };
}
/** 9-6 as it will stand in world9.ts, once it is painted (ART-W6) and the lead has played it. Not entered before */
export const LEVEL_96: DirectLevel = { id: '9-6', layouts: [{ normal: layout96('normal', PLACES, true), easy: layout96('easy', PLACES, true) }] };
