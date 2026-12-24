/**
 * 7-4 "THE WAY UP", Two heads, one sloth, IN GRAY (DIRECT-58; Matt's pick: Super Mario Land). The design: SCOUT-W7's (reference/design/v2/w7-4-two-heads on t-w7-scout, b8993b69d), as the
 * lead ruled it on 12-23. Not in World 7's list yet: `window.__play('7-54')` or `?fixture=level74`, DEV only.
 *
 * THE WHOLE OF IT: the hall, his slide, 18 floors on two heads (headRoll.ts, ENG-W6BASKET), the two landings, the bottom with the two bodies, their palms and the vine (twoBodies.ts, ENG-STEPFOOT).
 *
 * ONE STOREY is FLOORS px: a floor, its closed end (a wall), its open end, and past that the outer wall of the storey, so that whoever leaves the road lands on the floor below and nowhere
 * else. UNDER EVERY OPENING HANGS A VINE, behind where the heads come down: wherever a head can come down, he can climb up again. All px from a floor's middle, `way` its open side.
 */
import type { Beat, Climb, DirectLayout, Floor, Setting } from './lay.ts';
import { HEAD_MOMENTS } from '../headMoments.ts';
import { HEAD, TWO, type HeadFloor, type HeadRow } from '../headRoll.ts';

export const LEVEL_74 = '7-54';
export const WORDS_74 = { name: 'The Way Up', description: 'It says THE WAY UP. It goes down.' } as const;
const FLOORS = 345, STEP = HEAD.open + HEAD.past;
export const HOUSE_74 = {
  x: 5510, y: 700, ledge: 190,
  /** a floor's two ends, its closed wall's far side, where its vine hangs, its storey's outer wall */
  closed: HEAD.shut + HEAD.r + 30, open: HEAD.open - 6, /* (as wide as he is, 44, or more: a thinner one is painted as earth behind him, and he bumps into it; paintcheck.ts) */ wall: 48, vine: HEAD.open + 16, outer: STEP + HEAD.shut + HEAD.r + 30,
  /** the vine reaches so far over the floor he climbs back to */
  over: 78,
  /** a landing: its walls so far past its beds, the hole in its floor, half as wide */
  past: 94, hole: TWO.hole / 2,
  /** the bottom: its floor so far under the last landing, the broken edge so high over it (ENG-STEPFOOT: 1010 to 1070), the way out along it, and its walls (ENG-STEPFOOT:
   *  nothing of mine within 590 px of its middle between floor and edge) */
  deep: 1420, edge: 1040, gap: 60, side: 600, home: 330,
} as const;
/** so far from a floor's middle hangs the vine under its open end (px): the first one clear of the loose stones that stop that end till a head pushes them out (ENG-W6A, 12-24: it hung in them) */
export const vineAt = (k: number): number => HOUSE_74.vine + (k ? 0 : HEAD.plug.wide - 8);
/** ONE FLOOR of the ride: its open side, a bar over the way there (px along it), its speed from here on. Or A LANDING, both ends shut: its two beds (the round head's, the three-cornered one's)
 *  and the hole between, `rest`, px from where they come down, `d` the side the floor above opens to; `eyes`: the face, both at the same time */
export interface Storey74 { way?: 1 | -1; bar?: number; roll?: number; /** its closed end stands so near (px; unset HEAD.shut) */ shut?: number; land?: { round: number; cornered: number; rest: number; eyes?: true } }
/**
 * The rule (DIRECT-52): no floor without a question: a bar on it, or the next one goes the other way; no bar before the eighth, away from everything new.
 * 4 THE MEETING: the second one sleeps on his way, in the picture from floor 2 on; after the bump both go right, so on 5 and 6 (which ask nothing else) the empty one runs on ahead of him, below, where he sees it, and
 * on 7 the wall is before it, and so near where they come down that he lands against it (33 of 40 hands had lost it there). From 8 to 12 each turns against the one before: it snores at the closed end, and he has to lean toward the snoring. (SCOUT-W7 has the meeting on 7; the lead, 7:28
 * PM: the second must be seen early.) 13 THE LANDING, no clock. 14 to 17 quick, a bar on each, 15 against the one before; 17 goes on as 16 does, so both come to 18 on the move (turned, it put the empty one to sleep right before the hard place). 18 THE HARD PLACE (ENG-W6BASKET's numbers).
 */
export const STOREYS_74: readonly Storey74[] = [
  { way: 1 }, { way: -1 }, { way: 1 },
  { way: 1 }, { way: 1 }, { way: 1 }, { way: -1, shut: 100 }, { way: 1, bar: 160 }, { way: -1 }, { way: 1 }, { way: -1, bar: 170 }, { way: 1, bar: 150 },
  { land: { round: -250, cornered: 250, rest: 0 } },
  { way: 1, bar: 170, roll: 190 }, { way: -1, bar: 160 }, { way: -1, bar: 180 }, { way: -1, bar: 150 },
  { land: { round: -420, cornered: 140, rest: -210, eyes: true } },
];
/** the lead's lines, to the letter, each once: his first lean has come true; the first closed end; the two have met; three seconds on a landing with only one; the face has yawned twice */
export const SAYS_74 = [[HEAD_MOMENTS.heard, 'Lean now, for the next floor.'], [HEAD_MOMENTS.wrong, 'No, no. My fault.'], [HEAD_MOMENTS.met, 'Oh. There are two of you.'], [HEAD_MOMENTS.one, "Somebody's still up there."], [HEAD_MOMENTS.missed, 'Both at the same time.']] as const;
/** the second head sleeps on this floor (0 is the first), so far along its open way (px) */
export const SECOND_74 = { k: 3, at: 150 } as const;

const stone = (x0: number, x1: number, y: number, thin: number): Floor => ({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), y, thin, style: 'moss_stone' });

export interface Landing74 { x: number; y: number; /** the round one's bed, the three-cornered one's, the hole's middle */ beds: [number, number]; rest: number; eyes: boolean }
export interface Marks74 { /** the two heads' row */ row: HeadRow; /** every floor, the landings among them */ all: Array<{ x: number; y: number; way: 1 | -1 | 0; bar?: number }>; landings: Landing74[]; vines: Array<Climb & { from: number }>; bottom: { x: number; y: number; edge: number }; door: number }
export const MARKS_74 = {} as Record<Setting, Marks74>;

/**
 * HIS SLIDE AT HALF ITS LENGTH (the lead, 12-23: too long at the wrong end; 55 to 65 s): what is left out of the course, s from its start. Kept: the drop in; of each kind the lesson and one or
 * two more; the climax but for its last three things; the light. His lines stand where they stood before each lesson, and a flag at every join.
 */
export const CUTS_74 = { normal: [[13.95, 20.1], [26.4, 36.1], [42.3, 52.1], [58, 67.6], [71.2, 80.6], [98.2, 102.6]], easy: [[12.6, 20.1], [26.8, 36.1], [42.9, 52.1], [58.6, 67.6], [71.4, 80.6], [98.4, 104.4]] } as const;

/** where the hall's beat ends and the ride's begins (px) */
const START_74 = 4300;
/** `ride0`: he starts on the ledge over the first head, without the slide (for the tests and the page's switch) */
export function level74Layout(s: Setting, ride0 = false): DirectLayout {
  const H = HOUSE_74, floors: Floor[] = [], vines: Marks74['vines'] = [], landings: Landing74[] = [], all: Marks74['all'] = [], path: HeadFloor[] = [], slab = HEAD.slab, room = FLOORS - slab;
  /** a wall from this floor up to the one over it */
  const wall = (x0: number, d: number, y: number, up = room) => { floors.push(stone(x0, x0 + d * H.wall, y - up, up + slab)); };
  let x: number = H.x, from: 1 | -1 = 1;
  STOREYS_74.forEach(({ way, bar, roll, shut, land }, k) => {
    const y = H.y + k * FLOORS;
    if (land) {
      const at = (d: number) => x + from * d, beds: [number, number] = [at(land.round), at(land.cornered)], rest = at(land.rest), [l, r] = [Math.min(...beds) - H.past, Math.max(...beds) + H.past];
      all.push({ x, y, way: 0 }); landings.push({ x, y, beds, rest, eyes: !!land.eyes }); path.push({ x, y, way: from, land: { beds, rest, ...(land.eyes ? { eyes: true } : {}) } });
      floors.push(stone(l, rest - H.hole, y, slab), stone(rest + H.hole, r, y, slab));
      // (its wall on the side he comes down is the outer wall of the storey over it too, all the way up: ENG-W6BASKET's rule, nobody leaps over it)
      wall(l, -1, y, from < 0 ? room + FLOORS : room); wall(r, 1, y, from > 0 ? room + FLOORS : room);
      x = rest;
      return;
    }
    const w = way!; from = w;
    all.push({ x, y, way: w, ...(bar ? { bar } : {}) }); path.push({ x, y, way: w, ...(bar ? { bar } : {}), ...(roll ? { roll } : {}), ...(shut ? { shut } : {}) });
    const closed = H.closed - HEAD.shut + (shut ?? HEAD.shut);
    floors.push(stone(x - w * closed, x + w * H.open, y, slab));
    // (the first floor's walls go up past the ledge he comes from; where the next floor turns, its closed wall is this storey's outer one as well, in one piece: ENG-W6BASKET's rule, as at a landing)
    const next = STOREYS_74[k + 1], over = k ? room : room + 400, turned = k > 0 && STOREYS_74[k - 1].way === -w;
    wall(x - w * closed, -w, y, turned ? room + FLOORS + (k === 1 ? 400 : 0) : over); if (!next.land && next.way === w) wall(x + w * H.outer, w, y, over);
    vines.push({ x: x + w * vineAt(k), top: y - H.over, bottom: y + FLOORS - 8, from: k, ...(STOREYS_74[k + 1].land ? { straight: true as const } : {}) });
    x += w * STEP;
  });
  // THE BOTTOM: under the last landing's hole, high and empty for the two bodies; the broken edge over it runs right to the door, right of all the ride (the engine ends the run for whoever
  // passes the door's x, at any height)
  const last = landings.at(-1)!, M = last.rest, foot = last.y + H.deep, lip = foot - H.edge, right = Math.max(...floors.map((f) => f.x1)) + 200;
  floors.push(stone(M - H.side, M + H.side, foot, 300), stone(M - H.side, M - H.side - H.wall, last.y + slab, foot - last.y - slab), /* (50 thick: moss_stone has no painted piece at 60; ENG-LIGHT) */ stone(M + H.gap, right + 500, lip, 50), stone(M + H.side, M + H.side + H.wall, lip + 50, foot - lip - 50));
  // (the ledge under the chute's mouth: his flag after the slide; one step on and he is over the head)
  floors.push(stone(H.x - H.closed, H.x - 62, H.y - H.ledge, 26));
  // (EVERY WALL ONE PIECE: a storey's wall stood on the next one's, and the seam between them read as a ledge as wide as the wall in the middle of the stone: the level check named seven, ENG-W6A)
  for (let i = 0; i < floors.length; i++) for (let j = floors.length - 1; j > i; j--) {
    const a = floors[i], b = floors[j], end = (q: Floor) => q.y + q.thin!; if (a.x0 !== b.x0 || a.x1 !== b.x1 || a.x1 - a.x0 !== H.wall || Math.max(a.y, b.y) > Math.min(end(a), end(b))) continue;
    floors[i] = stone(a.x0, a.x1, Math.min(a.y, b.y), Math.max(end(a), end(b)) - Math.min(a.y, b.y)); floors.splice(j, 1); j = floors.length;
  }
  const width = right + 500, height = foot + 300;
  // (petals: one under each bar, in the gap he ducks through; one in each fall, where the way goes down)
  const petals = all.flatMap((f) => !f.way ? [] : [...(f.bar ? [{ x: f.x + f.way * f.bar, floor: f.y - 2 * HEAD.r + 7, n: 1 }] : []), { x: f.x + f.way * (STEP - 6), floor: f.y + 60, n: 1 }]);
  // (his flags: on the first landing, and on the floor before the hard place, 130 px toward its opening: ENG-W6BASKET)
  const hard = all.length - 1;
  const row: HeadRow = { house: { wall: H.wall, left: 4440, right: 7600, top: H.y - 719, lip: { x: M + H.gap, y: lip }, mouth: { x: H.x - H.closed + 2, y: H.y - 396 } }, shut: true, path, end: { x: M, y: foot }, roll: HEAD.roll, second: SECOND_74, homes: [M - H.home, M + H.home], hollow: path[0].x - 190 };
  const ride: Omit<Beat, 'name' | 'x0' | 'x1'> = { floors: floors.map((f) => ({ ...f, kit: true as const })), climbs: vines.map(({ from: _k, ...v }) => v), petals, heads: [row], says: SAYS_74.map(([on, text]) => ({ x: START_74, text, on, story: 'Pokey' as const })), flags: [{ x: landings[0].x + 200, floor: landings[0].y }, { x: all[hard - 1].x + (all[hard - 1].way || 1) * 130, floor: all[hard - 1].y }],
    // (Easy's heart by the first landing's flag: laid here on the bare stone before the bed; by itself it came to lie in the bed)
    ...(s === 'easy' ? { hearts: [{ x: landings[0].x + 130, floor: landings[0].y }] } : {}),
    // THE TWO BODIES, their palms and the green vine (ENG-STEPFOOT's, twoBodies.ts)
    twoBodies: { x: M, floor: foot, sky: lip, /* (loose stones from the landing down to the edge: he goes down to them first) */ shut: last.y },
    // (and the great voice's word for this level, on the way out, past his last look back at the two of them: ENG-W6HERD's, litWord.ts)
    // (its slab stands on two old columns: nothing of stone hangs in the air, oldHouse.ts)
    houses: [{ x0: right - 304, x1: right - 236, y0: lip - 108, y1: lip - 108, legs: [right - 304, right - 236], foot: lip }],
    words: [{ word: 'THE', x: right - 270, y: lip - 150, near: 150 }] };
  MARKS_74[s] = { row, all, landings, vines, bottom: { x: M, y: foot, edge: lip }, door: right };
  // HIS SLIDE, whole: the hall at the very places of the old 7-4's (w7Slide.ts buildSlideStage), so its light and its falling picture need no new numbers; the piece that breaks is the row's own
  const G = 580, S = { x0: 3300, x1: 3700, y: G }, block = (x0: number, x1: number, up: number) => stone(x0, x1, G - up, 90 + up), hop = [990, 1895, 2680];
  const hall: Omit<Beat, 'name' | 'x0' | 'x1'> = {
    floors: [block(0, 900, 0), block(900, 1080, 70), block(1080, 1800, 0), block(1800, 1990, 90), block(1990, 2600, 0), block(2600, 2760, 70), block(2760, S.x0, 0), block(S.x1, S.x1 + 400, 0)],
    petals: [...[400, 480, 560].map((px) => ({ x: px, floor: G, n: 1 })), ...hop.map((px) => ({ x: px, floor: G - 130, n: 1 }))],
    // (one at the hall's end, before the floor that breaks: from the start to the slide's first flag were 32 s, and 30 are the most a lost life may cost: the lead, 12-24)
    // (820 px before the floor that breaks: no two flags, nor the start and the first, stand 2,300 apart, and 24 s from here to the slide's own first one)
    flags: [{ x: S.x0 - 820, floor: G }],
    slide: { cuts: CUTS_74, /* (one last petal to lean over to, two seconds before the light, on the side he does not come from: from the row in the middle to the ledge he had 4.6 s with nothing to do; ENG-BOTS2, the lead 12-24) */ petals: { normal: [{ before: 2, lane: 0 }], easy: [{ before: 2, lane: 2 }] }, breaks: S, out: { x: H.x - H.closed, y: H.y - 400 }, flag: { x: H.x - H.closed + 42, floor: H.y - H.ledge } },
  };
  return { width, height, spawn: ride0 ? { x: H.x - 230, floor: H.y - H.ledge } : { x: 220, floor: G }, exit: { x: right, floor: lip },
    // (it rains over the court while he is in the halls; as his head comes over the broken edge the rain stops and it is noon, for good: the lead, 12-24)
    hourOut: { set: 'w7noon', over: lip + 90, from: last.y + slab, to: lip - 20 }, lean: true, /* (his way winds: by x the flag on floor 17 lies left of the one on 13, and by height the hall's is no further than the start) */ flagsMet: true, beats: [{ name: 'the hall and his slide', x0: 0, x1: START_74, ...hall }, { name: 'the ride and the way up', x0: START_74, x1: width, ...ride }] };
}
