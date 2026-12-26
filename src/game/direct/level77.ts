/**
 * 7-7 "HEAVY SLEEPER" WHOLE, IN PAINT (DIRECT-62; the beat list with the lead's GO: reference/design/v2/w7-7-beats.md; world7.ts gives it its number, and `?fixture=heavy` still opens it
 * as the toy 7-57). Five of DIRECT-54's six rooms and ENG-W6HERD's slope and arms (rooms77.ts) from door to door in the ruled order, with the rest before the judged room.
 * The rooms are laid by brinkLay.ts; the ground between them is this file's.
 *
 *   0 THE GREAT HAND: he stands on it behind the little one and leans once: off the fingers, straight into its hollow. Nothing in it can go wrong
 *   1 two edges, 2 a floor, 3 on his back, 4 he goes alone, THE REST, 6 the other way (the judged place), the slope, and behind it the arms. DIRECT-54's room 5, the whole road,
 *   is out of the level (the lead, 12-23: room 2 at the end of room 4, and nothing after it needs it); its numbers stay in rooms77.ts
 *   THE REST: Meeca's mended bear on a shelf 230 up. From the ground his best jump ends at 180 (Easy 200); from the back of the one big stone there he has it. Or he walks by
 *   FOR THE PAINTER: outside, no masonry, sky on both sides (the lead, 12-23). What goes down at each room's end is always a STANDING STONE of the sleepers' family, eyes shut: it sinks on
 *   the long breath because it breathes out too. Tree trunks stand behind and beside, never as the wall (SCOUT-W7)
 */
import { layRoom, type BigRoom, type BrinkRoom } from './brinkLay.ts';
import { DOT_LINES } from '../dotLinesData.ts';
import { STONE_MOMENTS } from '../roller.ts';
import { ARMS_77, ROOMS_77, type Way77 } from './rooms77.ts';
import type { DirectLayout, Setting } from './lay.ts';

export const HEAVY_TOY = '7-57';
export type HeavyRoom = BigRoom & Partial<BrinkRoom> & { way?: readonly Way77[] };
/** the rest's room: nothing to bring home, no wall */
export const isRest = (r: HeavyRoom): boolean => !r.hollow;
/** the great hand, a block 160 high here: from its wrist (the way in) to the tips of its fingers, and the hollow right under them */
export const HAND_77: HeavyRoom = {
  n: 'hand', hand: [0, 160], w: 560, floors: [[0, 400, 160], [400, 560, 0]], stones: [{ id: 'little', mid: 200, up: 160, size: 52, little: true }], hollow: [440, 0], enter: 160, out: 0,
  way: [{ stone: 'little', mid: 200, up: 160, to: 1 }],
};
/** DIRECT-54's rooms that are in the level, before the rest and after it, by their names: one that goes is taken out here and nowhere else */
const BEFORE = ['1', '2', '3', '4'], AFTER = ['6'], named = (ns: string[]) => ROOMS_77.filter((r) => ns.includes(r.n));
/** THE REST: one big one, no little one, and the bear's shelf at the FAR end, a leap over 900 px from room 4's top ledge. At the near end (brinkHarness.ts BIG_ROOM) a double jump from up there, a glide
 *  after it, had the bear with no stone moved: 810 px at the most (ENG-W6HERD's find, 12-24). He sees it ahead of him, and leans the big one the way he is walking */
export const REST_77: HeavyRoom = { n: 'rest', w: 640, floors: [[0, 640, 0], [560, 640, 230, 40]], stones: [{ id: 'big1', mid: 280, up: 0, size: 80 }], enter: 0, out: 0 };
export const HEAVY_ROOMS: readonly HeavyRoom[] = [HAND_77, ...named(BEFORE), REST_77, ...named(AFTER), ARMS_77];
/** the ground before a room, from the wall behind him (px): 100 px back out of a room it begins again, so there is more than that */
const WAY = 220;
/** after the rest, before room 6: its ground this long, the flag this far in */
const REST = { w: 480, flag: 170 } as const;
/** THE THORN GATE'S LEDGE (the only door to Thornbark's Hollow; the lead, 12-24): off the way, on the walk to room 2, never in a room, seen as he goes by under it, up a climb of its own that begins over his head.
 *  It stands early because whoever steps into it leaves the level at once: forty seconds are lost here, three minutes before the slope. `wide`: the walk is this much longer for it; the rest from the
 *  walk's start. The gate itself is the row `thornGate` (ENG-W6A), at thornGateSpot() */
const GATE = { before: '2', wide: 380, ledge: [90, 300], up: 250, vine: 324, hangs: 70 } as const;
/** POKEY'S THREE LINES (SCOUT-W7's w7-words.md, accepted by the lead 12-23; the words are dotLinesData.ts's). After the arms not a word */
const line = (id: string): string => { const r = DOT_LINES.find((q) => q[0] === id); if (!r?.[4]) throw new Error(`7-7: no line '${id}' in dotLinesData.ts`); return r[4]; };
export const LINES_77 = { pull: line('say.7-7.pull'), funny: line('say.7-7.funny'), ledge: line('say.7-7.ledge') } as const;
/** FLAGS (the lead's rule, 12-24: a lost life never costs more than some 30 s of what he has done): on the walk after every second room this far before the next one's door (px), at the rest, on top of the slope,
 *  and on the flat behind the slope's wall, this far past its near side: clear of the wall's own stone (ENG-W6LEAF's thingsee, 12-24: at 45 it stood behind it), and still on the level. Under 2,300 px from one to the next, under 2,000 from the last to the door; 200 and more from the Thorn Gate */
const FLAG = { before: ['2', '4'], door: 120, past: 88 } as const;
/** the bear, in the middle of its shelf, in plain sight (its picture: plainFindArt.ts, ART-W6) */
const BEAR = { x: 600, up: 230 } as const;
/** PETALS (Matt's rule of 10-30, no more than two screens without one; ENG-W6A, 12-24): [px from the room's left end, height of the ground it floats over]. One a room, never where it could speak for a wrong lean:
 *  over a leap (off the hand's fingers, over room 2's gap), on a stone's far side (1, 3), at the top of the climb (4), down the slope he has to run; and two on the long way
 *  down behind the wall, 95 px over the ground, so that he jumps for them while the little one rolls home (the lead, 12-24: with the thumb held right there was nothing to do for 8 s, ENG-BOTS2). NONE in the judged room (6), at the rest's shelf (the bear's
 *  place), by the Thorn Gate (whoever follows it in leaves the level) or by the giant. A minus is the walk before the room */
export const PETALS_77: Readonly<Record<string, ReadonlyArray<readonly [number, number]>>> = {
  hand: [[500, 110]], 1: [[520, 240]], 2: [[360, 290]], 3: [[600, 240]], 4: [[530, 480]], 6: [[-150, 0]], arms: [[-196, 80], [560, 54], [1190, 78], [1660, 19]],
};
const F = 1000, STEP = 80;
/** the last ground runs on past the level's end (px): cut there, its rounded end and the dark under it stood in the picture */
const PAST = 300;

/** `from`: the room he starts before (its place in HEAVY_ROOMS) */
export function heavyLayout(_s: Setting, from = 0): DirectLayout {
  const beats: DirectLayout['beats'] = []; let x = 0, up = HEAVY_ROOMS[0].enter, spawn = { x: 0, floor: F };
  HEAVY_ROOMS.forEach((r, i) => {
    const rest = i > 0 && isRest(HEAVY_ROOMS[i - 1]), gate = r.n === GATE.before, w = rest ? REST.w : WAY + (r.enter > up ? WAY : 0) + (gate ? GATE.wide : 0), X = x + w, laid = layRoom(r, X, F);
    // (up to a door that lies higher: steps no higher than one hop, the last of them the door's own ground)
    const rise = r.enter - up, n = Math.ceil(rise / STEP), ground = Array.from({ length: n + 1 }, (_, k) => ({ x0: k ? X - WAY + ((k - 1) * 100) / n : x, x1: k < n ? X - WAY + (k * 100) / n : X, y: F - up - (n && (rise * k) / n), style: 'moss_stone' as const }));
    // (at the top of the slope a flag, and ONE LOOK DOWN IT to the hollow he has to run to: upright he can't see it from there. Once, any press ends it, never after a put-back: the lead, 12-23)
    const top = r.slope ? { x: X - 60, floor: F - r.enter } : null;
    if (i === from) spawn = { x: X - 60, floor: F - r.enter };
    beats.push({ name: `room ${r.n}`, x0: x, x1: laid.x1, floors: [...ground, ...laid.floors, ...(gate ? [{ x0: x + GATE.ledge[0], x1: x + GATE.ledge[1], y: F - up - GATE.up, thin: 40, style: 'moss_stone' as const }] : [])], climbs: [...laid.climbs, ...(gate ? [{ x: x + GATE.vine, top: F - up - GATE.up, bottom: F - up - GATE.hangs, hung: x + GATE.ledge[1] }] : [])], rollers: gate ? laid.rollers.map((q) => ({ ...q, edges: { ...q.edges!, walk: { from: x - 40, over: 40 } } })) : laid.rollers, ...(rest ? { flags: [{ x: x + REST.flag, floor: F - up }] } : FLAG.before.some((n) => n === r.n) ? { flags: [{ x: X - FLAG.door, floor: F - up }] } : {}),
      ...(top ? { flags: [top, { x: X + r.w + FLAG.past, floor: F - r.out }], lookAlong: [{ at: top.x, floor: top.floor, path: [[X + ARMS_77.hollow[0], F - ARMS_77.hollow[1] - 100]], sideways: true as const }] } : {}),
      // (as he comes to the shelf with the bear; 7.5 s to read: whoever runs by has the end of it on his first steps in room 6)
      ...(gate ? { thornGate: { x: x + GATE.ledge[1] - 85, floor: F - up - GATE.up } } : {}),
      ...(isRest(r) ? { says: [{ x: X - 150, text: LINES_77.ledge, story: 'Pokey' as const, passX: laid.x1 + REST.w + 620 }] } : {}),
      ...(PETALS_77[r.n] ? { petals: PETALS_77[r.n].map(([px, h]) => ({ x: X + px, floor: F - h, n: 1 })) } : {}),
      ...(isRest(r) ? { finds: [{ id: 'w7_keepsake', x: X + BEAR.x, floor: F - BEAR.up, plain: true as const }] } : {}) });
    x = laid.x1; up = r.out - (r.arms?.down ?? 0);
  });
  // (said once each, in whichever room it happens first; down on the slope he has other things to do)
  const first = beats.find((b) => b.name === 'room 1')!, slope = beats.find((b) => b.name === 'room arms')!.x0;
  first.says = [{ x: first.x0, text: LINES_77.funny, story: 'Pokey', on: STONE_MOMENTS.laughed, passX: slope }, { x: first.x0, text: LINES_77.pull, story: 'Pokey', on: STONE_MOMENTS.round, passX: slope }];
  beats.push({ name: 'the way out', x0: x, x1: x + 460, floors: [{ x0: x, x1: x + 460 + PAST, y: F - up, style: 'moss_stone' }] });
  return { width: x + 460, height: 1800, spawn, exit: { x: x + 260, floor: F - up }, beats };
}
/** where the Thorn Gate stands: its middle, and the floor under it: 85 px in from the end he comes on to it by */
export function thornGateSpot(): { x: number; floor: number } {
  const b = heavyLayout('normal').beats.find((q) => q.name === `room ${GATE.before}`)!; return { x: b.x0 + GATE.ledge[1] - 85, floor: F - GATE.up };
}
