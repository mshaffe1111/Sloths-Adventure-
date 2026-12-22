/**
 * 5-9 "Table for One" (World 5's last stage before the Queen; the lead's page, direct-59.txt of 12-22; the drawn plan:
 * reference/qa-reports/DIRECT-59/PLAN.md): tiny rooms up the parlour stairs, one rule each. A miss puts him back at the room's door at once.
 *
 * This file is the stairwell: where each room stands and what is between them. The rooms are in level59Rooms.ts.
 *
 * Each room is a function of its left side and its door's floor; `up` px over that floor is the way every height below is written.
 */
import type { Beat, DirectLayout, Floor, Setting } from './lay.ts';
import { ROOM } from '../w5Rooms.ts';
import { ROOMS_59, type At } from './level59Rooms.ts';

type Pt = { x: number; y: number };
/** everything past the turn stands this much higher than WELL writes it (px): there his road back must be past any jump from his road out */
const TURN = 110;
/** a room's way out stands this far inside its far side (px; the door is drawn on the line between two rooms) */
const OUT = 40;

/** the level's lines, the lead's words, each held here only (they move to dotLinesData.ts, `say.5-9.*`, with the level's place in the registry) */
export const LINES_59 = {
  /** the long leap, where it is learned (the lead, 12-22 11:31 AM): a must, once, on both settings */
  leap: 'Jump, jump, then hold the leaf.',
} as const;

/** THE STAIRWELL (PLAN.md, plan/stairwell.jpg): where each stretch stands, its left side and its height over the foot. He climbs right to the first
 *  landing, back left over his own head, up the vine, out through a ceiling, on right to the last rooms, and turns once more: the last table stands over them */
export const WELL = {
  /** what each such room's door meets (its height over the foot, as the stretch after it is written) */
  next: { seating: 325, answer: 1160, same: 2381, answered: 3309 } as Partial<Record<string, number>>,
  /** the golden orchid post before the last three rooms: its x, and its height over the foot */
  post: [4080, 2161],
  /** (the foot far enough down that the last table has a whole screen of sky over it: the view stops at the world's top) */
  foot: 4540, height: 4840, width: 6590, spawn: 160, exit: 6350,
  seating: [1000, 105], cakes: [1440, 325], tune: [2200, 640], answer: [2200, 960], cloth: [1760, 1160], thirsty: [1760, 1500], view1: [2200, 1835], empty: [3290, 2121], same: [4210, 2161], view2: [4650, 2381], last: [5260, 2607], answered: [5870, 2959],
} as const;
type RoomId = Exclude<keyof typeof WELL, 'next' | 'post' | 'foot' | 'height' | 'width' | 'spawn' | 'exit'>;

/** `way`: the way up, place by place (world px; `rope`: up a vine to here), for what plays or measures the level: no tool can trace a way that a chair or
 *  a flower has to make */
export interface Built59 { layout: DirectLayout; rooms: Array<{ name: string; x0: number; x1: number }>; way: Array<{ x: number; y: number; rope?: true }> }

/** `only`: just these rooms, one after the other, between a plain foot and a plain top (how a room is played on its own) */
export function build59(s: Setting, only?: readonly string[]): Built59 {
  const beats: Beat[] = [], rooms: Array<{ name: string; x0: number; x1: number }> = [];
  const W = WELL, way: Built59['way'] = [];
  /** the room before has laid this one's near floor */
  let near = true;
  const put = (id: string, x0: number, floorY: number) => {
    const make = ROOMS_59[id];
    const a: At = { x: (dx) => x0 + dx, y: (up) => floorY - up }, r = make(a, s, near), x1 = x0 + ROOM.w;
    near = !r.over;
    beats.push({
      name: r.name, x0, x1, ...r.beat,
      rooms: [{ id, x0, x1, top: a.y(r.top), bottom: a.y(-r.low), door: { x: a.x(r.door ?? 30), floor: floorY }, out: { x: r.left ? x0 + OUT : x1 - OUT, floor: a.y(r.rise), ...(r.up ? { up: true as const } : {}) }, ...(r.sit ? { sit: r.sit } : {}) }],
    });
    rooms.push({ name: r.name, x0, x1 });
    way.push({ x: a.x(r.door ?? 30), y: floorY }, ...(r.way ?? []).map(([dx, up]) => ({ x: a.x(dx), y: a.y(up) })), { x: r.left ? x0 + OUT : x1 - OUT, y: a.y(r.rise) });
    return { x: x1, y: a.y(r.rise) };
  };
  // (rooms on their own, between a plain foot and a plain top: how they are played while they are built)
  if (only) {
    let c: Pt = { x: 700, y: 1400 };
    way.push({ x: 160, y: c.y });
    beats.push({ name: 'the foot', x0: 0, x1: c.x, floors: [{ x0: 0, x1: c.x, y: c.y, style: 'moss_stone' }], flags: [{ x: 500, floor: c.y }] });
    for (const id of only) c = put(id, c.x, c.y);
    beats.push({ name: 'the top', x0: c.x, x1: c.x + 900, floors: [{ x0: near ? c.x : c.x + 100, x1: c.x + 900, y: c.y, style: 'moss_stone' }], flags: [{ x: c.x + 200, floor: c.y }] });
    return { layout: { width: c.x + 900, height: 1700, spawn: { x: 160, floor: 1400 }, exit: { x: c.x + 650, floor: c.y }, beats }, rooms, way: [...way, { x: c.x + 650, y: c.y }] };
  }
  /** a chair's ledge is lower on Easy, and room 10's and 11's doors stand at their own heights: everything after such a door moves with it */
  let less = 0;
  const y = (up: number) => W.foot - up + less;
  const g = (x0: number, x1: number, up: number): Floor => ({ x0, x1, y: y(up), style: 'moss_stone' });
  /** a floor with a way under it: `thin` px deep */
  const t = (x0: number, x1: number, up: number, thin = 24): Floor => ({ ...g(x0, x1, up), thin });
  const by = (...q: Array<readonly [number, number]>) => { way.push(...q.map(([x, up]) => ({ x, y: y(up) }))); };
  /** a gap between two landings: one easy jump. A landing is where he breathes, the rooms are where it costs (the lead, 12-22 12:54 PM; 190 cost more than
   *  most rooms did) */
  const gap = 110;
  /** the stairs' second gap, the same; and how much nearer the bank the taught leap starts on Easy (two jumps' worth) */
  const step = 110, near2 = s === 'easy' ? 110 : 0;
  const flag = (x: number, up: number) => ({ x, floor: y(up) });
  const at = (id: RoomId) => {
    const out = put(id, W[id][0], y(W[id][1])).y;
    if (W.next[id]) less += out - y(W.next[id]!);
  };

  // (the stairs are broken twice: 125 px, then 145 px and higher, and a hollow under both. A fall is the climb back out, by a step at each gap's near side)
  beats.push({
    name: 'the broken stairs', x0: 0, x1: 1000,
    floors: [g(0, 410, 0), g(410, 515, -80), g(515, 660, 45), g(660, 730, -30), g(730, 660 + step, -80), g(660 + step, 1000, 105)], flags: [flag(900, 105)],
  });
  by([W.spawn, 0], [390, 0], [590, 45], [860, 105]);
  at('seating');
  at('cakes');
  beats.push({ name: 'the first landing', x0: 1880, x1: 2200, floors: [g(1880, 2040, 565), g(2040, 2200, 640)], flags: [flag(1960, 565)] });
  by([1960, 565], [2120, 640]);
  at('tune');
  // (room 2's cookie again, two of them: on, and on. Then up and round, and back left over his own head by two gaps: short of one he is down on the
  //  road under it, and goes round again. The road back is 230 over the road out, past any jump: at 120 he hopped straight up and never went round)
  const out = { x0: 2640, x1: 3560, floors: [g(2640, 2750, 840), g(2750, 3090, 776), g(3090, 3320, 840), g(3320, 3400, 900), g(3400, 3480, 960), g(3480, 3560, 1020)], cookies: [{ x0: 2790, y: y(840), n: 2 }] };
  by([2700, 840], [2920, 840], [3200, 840], [3360, 900], [3440, 960], [3520, 1020]);
  less -= TURN;
  beats.push({ name: 'the turn', ...out, floors: [...out.floors, g(3560, 3730, 960), t(3560 - gap - 110, 3560 - gap, 960), t(2640, 3450 - 2 * gap, 960)], x1: 3730, flags: [flag(3620, 960)] });
  by([3610, 960], [3505 - gap, 960], [2700, 960]);
  at('answer');
  at('cloth');
  // (the cloth of room 5 again, with no lid on it; the vine; and a gap at its top, over the way he came)
  beats.push({
    name: 'the vine, and he turns again', x0: 1160, x1: 1760,
    floors: [t(1200, 1760, 1160, 120), t(1160, 1200, 1800, 760), t(1310, 1420, 1500), t(1420 + gap, 1760, 1500)],
    cloths: [{ x0: 1400, x1: 1610, floor: y(1160), id: 'landing' }], climbs: [{ x: 1270, top: y(1500), bottom: y(1160) }], flags: [flag(1690, 1160)],
  });
  by([1640, 1160], [1270, 1160]);
  way.push({ x: 1270, y: y(1500), rope: true });
  by([1390, 1500], [1450 + gap, 1500]);
  at('thirsty');
  // (over the whole of room 6, with a wall at its left end: turned the wrong way he meets it, never the drop back down)
  beats.push({ name: 'the floor above', x0: 1720, x1: 2200, floors: [t(1760, 2200, 1835), t(1720, 1760, 2060, 249)] });
  by([2160, 1835]);
  at('view1');
  // (its far bank and room 9 are 260 deep, no more: the turn passes under them)
  // THE LEAP, LEARNED (the lead, 12-22: room 11's last leap must have been done once before, lower and without cost): 330 px across and 60 up, more
  // than two jumps carry him (about 290), well inside two jumps and the leaf; petals along its line. Under it a hollow: a miss is the climb back
  // by its near step. Its far wall is 220 up, over any jump, so the leap is the way on
  beats.push({
    name: 'the leap, learned', x0: 2640, x1: 3290,
    floors: [t(2640, 2800 + near2, 2061, 160), t(2800 + near2, 2880 + near2, 1981, 230), t(2880 + near2, 3130, 1901, 150), t(3130, 3290, 2121, 260)], flags: [flag(2720, 2061)],
    petals: [[2850, 2190], [2930, 2235], [3010, 2240], [3090, 2205]].map(([x, up]) => ({ x, floor: y(up), n: 1 })),
    // (only at this height: the first turn passes under this same x, 1,100 px below)
    says: [{ x: 2665, text: LINES_59.leap, warn: true, band: [y(2061) - 40, y(2061) + 10] }],
  });
  by([2720, 2061], [2785 + near2, 2061], [2965, 2200], [3160, 2121]);
  at('empty');
  // (one gap before the post, over a hollow: the last place he can fall before the joke is told)
  beats.push({ name: 'the golden post', x0: 3730, x1: 4210, floors: [g(3730, 4030 - gap, 2121), g(4030 - gap, 4030, 2051), g(4030, 4210, 2161)], flags: [flag(3790, 2121)] }); // (the post at WELL.post, 280 px on: two rests stand 260 apart at least)
  by([3780, 2121], [4080, 2161]);
  at('same');
  // (the hard one, late: two flowers, right before the last room)
  at('view2');
  // (a breath and a flag, right before the last two rooms)
  beats.push({ name: 'before the last two', x0: 5090, x1: 5260, floors: [t(5090, 5260, 2607)], flags: [flag(5150, 2607)] });
  by([5175, 2607]);
  at('last');
  // (a breath, and the last one)
  beats.push({ name: 'the last landing', x0: 5700, x1: 5870, floors: [t(5700, 5870, 2959)], flags: [flag(5760, 2959)] });
  by([5785, 2959]);
  at('answered');
  // (he comes out leftward, goes up two steps and turns: the table runs back right, over the last room. The shrine stands past everything he must reach:
  //  the level's end stops him 35 px past it, at every height)
  beats.push({
    name: 'the last table', x0: 5480, x1: W.width,
    floors: [t(5730, 5870, 3309, 150), t(5620, 5730, 3369, 210), t(5480, 5620, 3429, 270), t(5480, 5520, 3741, 312), t(5650, 6080, 3481), t(6080, 6210, 3515), t(6210, W.width, 3549)], flags: [flag(5800, 3309)],
  });
  by([5800, 3309], [5680, 3369], [5580, 3429], [5700, 3481], [6050, 3481], [6150, 3515], [W.exit, 3549]);
  return { layout: { width: W.width, height: W.height, spawn: { x: W.spawn, floor: W.foot }, exit: { x: W.exit, floor: y(3549) }, beats }, rooms, way };
}
