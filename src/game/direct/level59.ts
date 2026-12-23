/**
 * 5-9 "Table for One" (World 5's last stage before the Queen; the lead's page, direct-59.txt of 12-22; the drawn plan:
 * reference/qa-reports/DIRECT-59/PLAN.md): tiny rooms up the parlour stairs, one rule each. A miss puts him back at the room's door at once.
 *
 * This file is the stairwell: where each room stands and what is between them. The rooms are in level59Rooms.ts.
 *
 * Each room is a function of its left side and its door's floor; `up` px over that floor is the way every height below is written.
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Say, Setting } from './lay.ts';
import { ROOM } from '../w5Rooms.ts';
import { DOT_LINES } from '../dotLinesData.ts';
import { NAME_CARD, POST_59, ROOMS_59, type At } from './level59Rooms.ts';

type Pt = { x: number; y: number };
/** everything past the turn stands this much higher than WELL writes it (px): there his road back must be past any jump from his road out */
const TURN = 110;
/** the bank at the turn is this much higher than its ledge (px): out of his reach (218 is, on either setting), and the sky stands over it */
const BANK = 230;
/** a room's way out stands this far inside its far side (px; the door is drawn on the line between two rooms) */
const OUT = 40;

/** the level's lines by their dotLinesData id (the lead's words, 12-22: a change is a text edit in that one row) */
export const LINE_IDS_59 = {
  menu: 'say.5-9.menu', trees: 'say.5-9.trees', leap: 'say.5-9.leap', empty: 'say.5-9.empty', emptyOut: 'say.5-9.empty.out', post: 'say.5-9.post', dust: 'say.5-9.dust',
  crowd: 'say.5-9.crowd', door: 'say.5-9.door', doorOn: 'say.5-9.door.on',
} as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`5-9: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
export const LINES_59 = Object.fromEntries(Object.entries(LINE_IDS_59).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_59, string>;

/** THE STAIRWELL (PLAN.md, plan/stairwell.jpg): where each stretch stands, its left side and its height over the foot. He climbs right to the first
 *  landing, back left over his own head, up the vine, out through a ceiling, on right to the last rooms, and turns once more: the last table stands over them */
export const WELL = {
  /** what each such room's door meets (its height over the foot, as the stretch after it is written) */
  next: { seating: 325, answer: 1160, round: 2121, same: 2381, answered: 3529, breath: 4480 } as Partial<Record<string, number>>,
  /** the golden orchid post before the last three rooms: its x, and its height over the foot */
  post: [4520, 2161],
  /** (the foot far enough down that the last table has a whole screen of sky over it: the view stops at the world's top) */
  foot: 5776, height: 6076, width: 10720, spawn: 160, exit: 10480,
  seating: [1000, 105], cakes: [1440, 325], tune: [2200, 640], answer: [2200, 960], cloth: [1760, 1160], thirsty: [1760, 1500], view1: [2200, 1835], empty: [3290, 2121], round: [3730, 2121], same: [4650, 2161], view2: [5090, 2381], last: [7060, 2827], answered: [7670, 3179], breath: [9470, 4119],
} as const;
type RoomId = Exclude<keyof typeof WELL, 'next' | 'post' | 'foot' | 'height' | 'width' | 'spawn' | 'exit'>;

/** `way`: the way up, place by place (world px; `rope`: up a vine to here), for what plays or measures the level: no tool can trace a way that a chair or
 *  a flower has to make */
export interface Built59 { layout: DirectLayout; rooms: Array<{ name: string; x0: number; x1: number }>; way: Array<{ x: number; y: number; rope?: true }> }

/** two floors at one height that touch are laid as ONE: as two, each was painted to its own end, and there was a seam in the earth or a step in the wood under
 *  every door. A climb's own ledge (up to 220 wide) stays its own: a longer one is no perch (protoArt.ts perchOver) */
function oneFloor(beats: Beat[]): void {
  const all = beats.flatMap((b) => (b.floors ?? []).map((f) => ({ b, f })));
  const plain = (f: Floor) => Object.keys(f).every((k) => ['x0', 'x1', 'y', 'style', 'thin'].includes(k));
  /** a door's own bit of shelf: it takes the depth of the floor it leads onto */
  const stub = (f: Floor) => f.thin === 24 && f.x1 - f.x0 <= 100;
  const perch = (f: Floor) => beats.some((b) => (b.climbs ?? []).some((c) => Math.abs(c.top - f.y) < 2 && c.x >= f.x0 && c.x <= f.x1));
  for (let again = true; again; ) {
    again = false;
    for (const p of all) for (const q of all) {
      if (p === q || !p.b.floors!.includes(p.f) || !q.b.floors!.includes(q.f)) continue;
      if (Math.abs(p.f.x1 - q.f.x0) > 0.5 || Math.abs(p.f.y - q.f.y) > 0.5 || (p.f.thin !== q.f.thin && !stub(p.f) && !stub(q.f)) || p.f.style !== q.f.style || !plain(p.f) || !plain(q.f) || perch(p.f) || perch(q.f)) continue;
      const deep = p.f.thin === q.f.thin || !stub(p.f) ? p.f.thin : q.f.thin, { thin: _, ...top } = p.f;
      p.b.floors = p.b.floors!.map((f) => (f === p.f ? (p.f = { ...top, x1: q.f.x1, ...(deep === undefined ? {} : { thin: deep }) }) : f));
      q.b.floors = q.b.floors!.filter((f) => f !== q.f);
      again = true;
    }
  }
}

/** `only`: just these rooms, one after the other, between a plain foot and a plain top (how a room is played on its own) */
export function build59(s: Setting, only?: readonly string[], joined = true): Built59 {
  const beats: Beat[] = [], rooms: Array<{ name: string; x0: number; x1: number }> = [];
  const W = WELL, way: Built59['way'] = [];
  /** the room before has laid this one's near floor */
  let near = true, over = 0;
  const put = (id: string, x0: number, floorY: number) => {
    const make = ROOMS_59[id];
    const a: At = { x: (dx) => x0 + dx, y: (up) => floorY - up }, r = make(a, s, near), x1 = x0 + ROOM.w;
    near = !r.over;
    over = r.over ?? 0;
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
    beats.push({ name: 'the top', x0: c.x, x1: c.x + 900, floors: [{ x0: c.x + over, x1: c.x + 900, y: c.y, style: 'moss_stone' }], flags: [{ x: c.x + 200, floor: c.y }] });
    return { layout: { width: c.x + 900, height: 1700, spawn: { x: 160, floor: 1400 }, exit: { x: c.x + 650, floor: c.y }, beats }, rooms, way: [...way, { x: c.x + 650, y: c.y }] };
  }
  /** a chair's ledge is lower on Easy, and room 10's and 11's doors stand at their own heights: everything after such a door moves with it */
  let less = 0;
  const y = (up: number) => W.foot - up + less;
  const g = (x0: number, x1: number, up: number): Floor => ({ x0, x1, y: y(up), style: 'moss_stone' });
  /** a floor with a way under it: `thin` px deep */
  const t = (x0: number, x1: number, up: number, thin = 24): Floor => ({ ...g(x0, x1, up), thin });
  /** a cliff of earth at the end of a floor `deep` px thick at `up`: it stops him, and the ledge over a climb leans on it. (It was a bark post beside the
   *  climb: a great trunk wound with a vine, which is what a climb looks like; the climb itself stood behind it: the look again, 12-22) */
  const cliff = (x0: number, x1: number, up: number, top: number, deep: number): Floor => t(x0, x1, top, top - up + deep);
  const by = (...q: Array<readonly [number, number]>) => { way.push(...q.map(([x, up]) => ({ x, y: y(up) }))); };
  /** a gap between two landings: one easy jump. A landing is where he breathes, the rooms are where it costs (the lead, 12-22 12:54 PM; 190 cost more than
   *  most rooms did) */
  const gap = 110;
  /** the stairs' second gap, the same; and how far past 2800 the taught leap starts: 315 across on Normal (330 is past two jumps and the leaf from the
   *  run-up the level check leaves), two jumps' worth on Easy */
  const step = 110, near2 = s === 'easy' ? 110 : 15;
  const flag = (x: number, up: number) => ({ x, floor: y(up) });
  /** a line at his height only: the stairwell passes over itself, and the same x is met two and three times */
  const say = (x: number, up: number, text: string, story: 'Dot' | 'Pokey'): Say => ({ x, text, story, band: [y(up) - 60, y(up) + 10] });
  /** petals on the way between the rooms, one at a place: every landing pays him for coming up */
  const petal = (...q: Array<readonly [number, number]>) => q.map(([x, up]) => ({ x, floor: y(up), n: 1 }));
  const candle = (x: number, up: number) => ({ kind: 'candle' as const, x, floor: y(up) });
  const at = (id: RoomId) => {
    const out = put(id, W[id][0], y(W[id][1])).y;
    if (W.next[id]) less += out - y(W.next[id]!);
  };

  // (the stairs are broken twice, a petal over each gap, and a deep hollow under both: the first screen asks for two real jumps, the second a little higher. A fall is
  //  the climb back out, by a step at each gap's far side: at the near side it read as stairs down, and the kid ran on over it)
  beats.push({
    name: 'the broken stairs', x0: 0, x1: 1000,
    floors: [g(0, 410, 0), g(410, 455, -170), g(455, 500, -85), g(500, 660, 45), g(660, 715, -122), g(715, 660 + step, -38), g(660 + step, 1000, 105)], flags: [flag(900, 105)], petals: petal([455, 95], [590, 45], [715, 150], [820, 105]),
    // (the menu: its card holds the words)
    tables: [{ x: 270, floor: y(0), card: LINES_59.menu }], says: [say(330, 0, LINES_59.trees, 'Dot')], lights: [candle(60, 0), candle(960, 105)],
  });
  by([W.spawn, 0], [390, 0], [590, 45], [860, 105]);
  at('seating');
  at('cakes');
  beats.push({ name: 'the first landing', x0: 1880, x1: 2200, floors: [g(1880, 2040, 565), g(2040, 2200, 640)], flags: [flag(1960, 565)], lights: [candle(2010, 565)] });
  by([1960, 565], [2120, 640]);
  at('tune');
  // (room 2's cookie again, two of them: on, and on. Then up and round, and back left over his own head by two gaps: short of one he is down on the
  //  road under it, and goes round again. The road back is 230 over the road out, past any jump: at 120 he hopped straight up and never went round)
  const out = { x0: 2640, x1: 3560, floors: [g(2640, 2750, 840), g(2750, 3090, 776), g(3090, 3320, 840), g(3320, 3400, 900), g(3400, 3480, 960), g(3480, 3560, 1020)], cookies: [{ x0: 2790, y: y(840), n: 2 }] };
  by([2700, 840], [2920, 840], [3200, 840], [3360, 900], [3440, 960], [3520, 1020]);
  less -= TURN;
  beats.push({ name: 'the turn', ...out, floors: [...out.floors, g(3560, 3730, 960), g(3730, 3890, 960 + BANK), g(3890, 4120, 760), t(3560 - gap - 110, 3560 - gap, 960), t(2640, 3450 - 2 * gap, 960)], x1: 3730, flags: [flag(3620, 960)],
    // (he has run right into the cliff: Dot flies back left over his head to the ledge he goes to next, petals over the two gaps)
    shows: [{ x: 3640, floor: y(960), to: { x: 3395, floor: y(960) } }], petals: petal([3240, 840], [3505, 1040], [3285, 1030], [2960, 960]) });
  by([3665, 960], [3505 - gap, 960], [2700, 960]);
  at('answer');
  at('cloth');
  // (the cloth of room 5 again, with no lid on it; the vine; and a gap at its top, over the way he came)
  beats.push({
    name: 'the vine, and he turns again', x0: 1160, x1: 1760,
    floors: [t(1180, 1760, 1160, 120), cliff(900, 1180, 1160, 1730, 120), t(1180, 1390, 1500), t(1390 + gap, 1760, 1500)],
    cloths: [{ x0: 1400, x1: 1610, floor: y(1160), id: 'landing' }], climbs: [{ x: 1270, top: y(1500), bottom: y(1160), holds: true }], flags: [flag(1690, 1160)],
  });
  by([1640, 1160], [1270, 1160]);
  way.push({ x: 1270, y: y(1500), rope: true });
  by([1360, 1500], [1450 + gap, 1500]);
  at('thirsty');
  // (over the whole of room 6; turned the wrong way he is back on the landing before it)
  beats.push({ name: 'the floor above', x0: 1760, x1: 2200, shows: [{ x: 2164, floor: y(1730), to: { x: 2110, floor: y(1835) } }], petals: petal([2168, 1930]), floors: [t(1760, 2200, 1835)] });
  by([2160, 1835]);
  at('view1');
  // (its far bank and room 9 are 260 deep, no more: the turn passes under them)
  // THE LEAP, LEARNED (the lead, 12-22: room 11's last leap must have been done once before, lower and without cost): 315 px across and 60 up, more
  // than two jumps carry him (about 290), well inside two jumps and the leaf; petals along its line. Under it a hollow: a miss is the climb back
  // by its near step. Its far wall is 220 up, over any jump, so the leap is the way on
  beats.push({
    name: 'the leap, learned', x0: 2640, x1: 3290,
    floors: [t(2640, 2800 + near2, 2061, 200), t(2800 + near2, 2880 + near2, 1981, 120), t(2880 + near2, 3130, 1901, 40), t(3130, 3290, 2121, 260)], flags: [flag(2720, 2061)],
    petals: (s === 'easy' ? [[2975, 2170], [3035, 2205], [3095, 2190]] : [[2870, 2180], [2945, 2215], [3020, 2215], [3090, 2190]]).map(([x, up]) => ({ x, floor: y(up), n: 1 })),
    // (only at this height: the first turn passes under this same x, 1,100 px below)
    says: [{ x: 2665, text: LINES_59.leap, warn: true, band: [y(2061) - 40, y(2061) + 10] }],
  });
  by([2720, 2061], [2785 + near2, 2061], [2965, 2200], [3160, 2121]);
  at('empty');
  beats.push({ name: 'the empty room, said', x0: 3290, x1: 3730, says: [say(3370, 2121, LINES_59.empty, 'Dot'), say(3685, 2121, LINES_59.emptyOut, 'Pokey')] });
  at('round');
  // (a rest, and the golden post: 280 px on, two rests stand 260 apart at least)
  beats.push({ name: 'the golden post', x0: 4170, x1: 4650, floors: [g(4410, 4650, 2161)], flags: [flag(4240, 2121)], petals: petal([4310, 2121], [4450, 2161]), lights: [candle(4380, 2121), candle(4600, 2161)],
    ...POST_59({ x: W.post[0], floor: y(W.post[1]) }), says: [{ ...say(4430, 2161, LINES_59.post, 'Dot'), on: 'orchid:taken' }] });
  by([4290, 2121], [4520, 2161]);
  at('same');
  // (the hard one, late: two flowers, right before the last room)
  at('view2');
  // THE STAIRS, BROKEN AGAIN (the lead, 12-23: real jumps on the ways between the last rooms, for the two minutes; moving, never waiting): the opening's own gaps, a hollow
  // under each with its step at the far side, three of them, and then a climb. Up there, a breath and a flag right before the last three rooms
  const hollow = (x0: number, up: number): Floor[] => [g(x0, x0 + 50, up - 170), g(x0 + 50, x0 + gap, up - 85)];
  beats.push({
    name: 'the stairs, broken again', x0: 5530, x1: 7060,
    // (its first floor long enough for a run-up: on 110 px he stepped back for one through room 8's door)
    floors: [g(5530, 5860, 2607), ...hollow(5860, 2607), g(5970, 6130, 2655), ...hollow(6130, 2655), g(6240, 6440, 2700), ...hollow(6440, 2607), g(6550, 7000, 2607),
      t(6650, 6820, 2827), t(6820 + gap, 7060, 2827)],
    climbs: [{ x: 6730, top: y(2827), bottom: y(2607), holds: true }], flags: [flag(5600, 2607), flag(6640, 2607), flag(6990, 2827)],
    petals: petal([5915, 2715], [6185, 2765], [6495, 2765], [6875, 2900]), lights: [candle(5800, 2607), candle(6340, 2700), candle(6795, 2827), candle(7036, 2827)],
  });
  by([5840, 2607], [6050, 2655], [6340, 2700], [6640, 2607], [6730, 2607]);
  way.push({ x: 6730, y: y(2827), rope: true });
  by([6800, 2827], [6990, 2827]);
  at('last');
  // (a breath, and the next one)
  beats.push({ name: 'the last landing', x0: 7500, x1: 7670, floors: [t(7500, 7670, 3179)], flags: [flag(7560, 3179)], petals: petal([7664, 3179]), lights: [candle(7622, 3179)] });
  by([7585, 3179]);
  at('answered');
  // (he comes out leftward, up a climb, and over a gap to the next stretch, the one he came from 170 px under it: a miss is the climb again.
  // (nothing stops him at the left end: a wall there hung in the air. The floor runs on 210 past the climb, and who runs off it lands on a shelf 140 under)
  beats.push({
    name: 'the last climb', x0: 7080, x1: 8110,
    floors: [t(7260, 7670, 3529), t(7080, 7230, 3529 - 140), t(7390, 7560, 3699), t(7560 + gap, 8110, 3699)], climbs: [{ x: 7470, top: y(3699), bottom: y(3529), holds: true }], flags: [flag(7600, 3529)],
    lights: [candle(7535, 3699)], petals: petal([7615, 3770]),
  });
  by([7630, 3529], [7470, 3529]);
  way.push({ x: 7470, y: y(3699), rope: true });
  by([7540, 3699], [7690, 3699], [8085, 3699]);
  // HIS ROUND'S BOUGH, THREE IN A ROW (room 10 taught it): each breaks under him, so he goes on; a fall is the road under them, and up again by its step at the far
  // side (Easy: they hold). Then the last climb of all, over any jump, and a breath before the last room: a hill of earth, so the gap at the climb's top has a floor and the
  // road an end (over open air he fell the height of the level: the look again of 12-23)
  const bough = (x0: number, up: number): Floor => ({ ...t(x0, x0 + 96, up), ...(s === 'easy' ? {} : { crumble: true as const }) });
  beats.push({
    name: 'three boughs, and up', x0: 8110, x1: 9470,
    // (from the road the boughs over it are two jumps up, no more: who fell looks up at them and tries)
    floors: [bough(8220, 3729), bough(8426, 3749), bough(8632, 3769), t(8170, 8690, 3600), t(8124, 8216, 3496), t(8690, 8764, 3690, 180), t(8764, 8838, 3780, 270), t(8838, 9100 + gap, 3870, 360), t(8930, 9100, 4119), t(9100 + gap, 9470, 4119, 609)],
    climbs: [{ x: 9010, top: y(4119), bottom: y(3870), holds: true }], flags: [flag(8890, 3870), flag(9350, 4119)],
    petals: petal([8268, 3729], [8474, 3749], [8680, 3769], [9155, 4190]), lights: [candle(9075, 4119), candle(9422, 4119)],
  });
  by([8268, 3729], [8474, 3749], [8680, 3769], [8890, 3870], [9010, 3870]);
  way.push({ x: 9010, y: y(4119), rope: true });
  by([9080, 4119], [9230, 4119], [9350, 4119]);
  at('breath');
  // (the last table, up out of the last room. The shrine stands past everything he must reach: the level's end stops him 35 px past it, at every height)
  const T = 9910;
  beats.push({
    name: 'the last table', x0: T, x1: W.width, floors: [t(T, W.width, 4480)],
    // (HIS OWN CHAIR beside the last table, set for one: he sits down in it, and only then, if he missed at all, every try at once over the room that took him the most;
    //  then the door's own two lines)
    crowd: { x: T + 25, floor: y(4480), seat: T + 100, sits: LINES_59.dust, say: LINES_59.crowd }, tables: [{ x: T + 204, floor: y(4480), card: NAME_CARD }],
    says: [say(T + 380, 4480, LINES_59.door, 'Pokey'), say(T + 460, 4480, LINES_59.doorOn, 'Pokey')], lights: [candle(T + 290, 4480), candle(T + 740, 4480)],
    // (and one more chair, behind his own table, that would so like to come along: walked by, it only bows; who stops with his back to it is asked to sit)
    petals: petal([T + 490, 4480]),
    chairs: [{ x0: T + 305, x1: T + 425, floor: y(4480), at: [T + 365], id: 'one-more' }],
  });
  by([T + 20, 4480], [W.exit, 4480]);
  // (`joined` false: every room's floors its own, as the rooms lay them: w5ReachPieces.test.ts plants the rooms' lesson on that)
  if (joined) oneFloor(beats);
  // (Easy: a heart at every flag, 12-22: the golden post is a flag too, one heart between the two. On the flag's clear side: never on a door, whose arch stands on
  //  the line between two rooms, nor on a petal; with no such place, over the flag, a hop up. A child with all his hearts leaves it there: the lead, 12-23)
  if (s === 'easy') {
    const lines = rooms.flatMap((r) => [r.x0, r.x1]), level = (f: { y: number }, y0: number) => Math.abs(f.y - y0) < 1;
    const clear = (x: number, floor: number) => lines.every((d) => Math.abs(d - x) >= 84)
      && beats.every((o) => [...(o.petals ?? []), ...(o.tables ?? []), ...(o.flags ?? [])].every((r) => Math.abs(r.x - x) >= 44 || Math.abs(r.floor - floor) >= 60))
      && beats.some((o) => (o.floors ?? []).some((f) => level(f, floor) && x > f.x0 + 20 && x < f.x1 - 20));
    for (const b of beats) if (b.flags) b.hearts = b.flags.map((q) => {
      const dx = (b.posts ? [140] : [48, -48, 60, -60, 74, -74, 90, -90]).find((k) => clear(q.x + k, q.floor));
      const door = lines.reduce((m, d) => (Math.abs(d - q.x) < Math.abs(m - q.x) ? d : m));
      return dx === undefined ? { x: q.x + (door < q.x ? 14 : -14), floor: q.floor - 78 } : { x: q.x + dx, floor: q.floor };
    });
  }
  return { layout: { width: W.width, height: W.height, spawn: { x: W.spawn, floor: W.foot }, exit: { x: W.exit, floor: y(4480) }, light: [{ x: 0, mood: 'candles' }], crown: { from: 1250, over: 300, trees: true }, boughMist: true, beats }, rooms, way };
}
export const LEVEL_59: DirectLevel = { id: '5-9', layouts: [{ normal: build59('normal').layout, easy: build59('easy').layout }] };
