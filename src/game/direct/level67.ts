/**
 * 6-7 "The Old Mill" (World 6's seventh stage; the lead's GO of 12-23): the whole level, hand-made. One idea: THREE WHEELS, ANY ORDER, and each one makes the way to another
 * easier. The level never says so; the pipes do: a wheel's water runs down its own pipe, stays lit, and ends where the way is easy now. First gray light, no Dot.
 *
 *   F THE FIRST WHEEL     he starts beside it, the shut mill and its gray pool on his right. It lifts the raft in the ditch: a wheel moves water, and water carries him
 *   C THE CELLAR          dry: down the opening and through three rooms of thorn roots, under and up again, gray below. Full (the HIGH wheel): in, under the lip, and there
 *   H THE HIGH WHEEL      three ledges, a thorn root, three more, a leap. Or (the REEDS' wheel): two bucket rides, a board between them. He steps off its end straight into the opening
 *   R THE REEDS           three boards on posts over a dry ditch. Or (the CELLAR's wheel): from raft to raft
 *     THE POOL            each wheel clears a third of it. All three: down, under, a small island, under, and what lies at the bottom
 *   X THE MILL AWAKE      the crux, along: the high wheel's water lifts a raft; a channel in the air; two swings and a thorn root over the gray; the cellar's water lifts
 *                         a raft; a second channel; old planks that give way, and a root he catches out of the air; the reeds' water drives the one bucket. The door
 *
 * Nobody can be shut out of a way: a filled way is easier and a dry one is still there. The window by the cellar's wheel is only for a swimmer: nothing stands under it for
 * 300 px, and his highest leap is 185 (directLevel67.test.ts tries it with every kind of thumb). Every row is a frozen piece's; a bad one throws.
 * Easy: the same places in the same order; wider boards, shorter gaps, planks that hold longer.
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';

/** the wheels he turns in any order, by the pool's thirds */
export const WHEELS_67 = ['high', 'cellar', 'reed'] as const;
export const LINES_67 = { start: 'Three wheels. Which one first?', me: 'Oh. It was me.' } as const;

/** the bank everything stands on, and the world's foot */
export const LAND = 1500, HEIGHT = 2880;
/** the cellar: its water's mark, the wheel's ledge a hand under it, the two storeys of roots, the well's floor, the gray and its bed */
export const CELLAR = { x0: 1740, x1: 3250, mark: 1650, ledge: 1690, upper: 1980, lower: 2282, floor: 2364, gray: 2444, bed: 2620, sill: [1956, 2000], opening: [2132, 2268] } as const;
/** the high wheel's shelf; the mill's two heights and its door's */
export const HIGH = 880, MILL_LOW = 1230, MILL_HIGH = 1050, DOOR = 600;
/** the ledges on the way up to it, and the thorn root between the third and the fourth */
const HIGH_LEDGES = [[2540, 1410, 110], [2700, 1320, 110], [2880, 1232, 118], [2300, 1062, 110], [2430, 976, 84], [2260, 890, 118]] as const, HIGH_ROOT = { x0: 2450, x1: 2840, y: 1148 } as const;
const START = 3980, FIRST = 3870, POOL: readonly [number, number] = [4040, 5000];

const step = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y });
/** a board, held by a wall or on posts (boards.ts) */
const board = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, thin: 30, ...(x1 - x0 >= 60 ? { boards: true as const } : {}) });
const wall = (x0: number, x1: number, y: number, to: number): Floor => ({ x0, x1, y, thin: to - y });
/** in a channel (Beat.troughs lays its walls, its floor, its water and its legs): the trunk he dives under, the post he goes over, the block he climbs across */
const trunk = (x: number, y: number): Floor => wall(x, x + 60, y - 900, y + 92);
const post = (x: number, y: number): Floor => wall(x, x + 30, y + 90, y + 200);
const weir = (x: number, y: number): Floor => wall(x, x + 80, y - 24, y + 200);
const stump = (x: number, w = 90, up = 205) => ({ x0: x, x1: x + w, up });
/** a ball of fireflies on a wheel: seen from far off, and they scatter as he turns it */
const bugs = (...at: Array<readonly [x: number, y: number]>): Pick<Beat, 'fireflies'> => ({ fireflies: { bunches: at.map(([x, y]) => ({ x, y })) } });

/** petals, each where he goes through it: x, and its own y */
const petals = (...at: Array<readonly [x: number, y: number]>): NonNullable<Beat['petals']> => at.map(([x, y]) => ({ x: Math.round(x), floor: Math.round(y) + 34, n: 1 }));

function reeds(easy: boolean): Beat {
  const H = LAND, r0 = 464, r1 = 1490, bed = H + 270, w = easy ? 116 : 100;
  return {
    name: 'R the reeds', x0: 0, x1: 1590,
    floors: [step(420, r0, H), step(r1, 1590, H), step(r0 + 200, r1 - 200, bed),
      ...[0, 1].flatMap((k) => [step(r0 + k * 100, r0 + (k + 1) * 100, H + 90 * (k + 1)), step(r1 - (k + 1) * 100, r1 - k * 100, H + 90 * (k + 1))]),
      ...[1205, 920, 635].map((x) => board(x, x + w, H)), step(330, 420, H - 88), step(240, 330, H - 176), step(0, 240, H - 264)],
    ...bugs([120, H - 374]),
    flags: [{ x: 1550, floor: H }],
    petals: petals([970, H - 34], [375, H - 122]),
    wheels: [{ id: 'reed', x: 120, floor: H - 264, pipe: [[120, H - 170], [120, H + 420], [1642, H + 420], [1642, H + 140]], shows: { x: 1642, y: H - 260 } }],
    tides: [{ id: 'reeds', x0: r0, x1: r1, bed, from: 'dry', fish: 3, moves: [{ when: { wheel: 'cellar' }, to: H + 16, gush: { x: r1, y: H + 130, dir: -1 } }],
      petals: [[1140, H + 90], [835, H + 90]],
      floats: [{ kind: 'raft', x: 1056, w: 120, on: bed }, { kind: 'raft', x: 771, w: 120, on: bed }] }],
    // (said once, and where he has a few quiet seconds: at the reeds he has filled, or, if they were still dry as he turned their wheel, by the buckets it runs. In the cellar it came as he
    //  laid hands on the next wheel, and the picture of what that one moves took it down before it was painted: SCOUT-W6)
    says: [{ x: 420, beforeX: 1590, text: LINES_67.me, story: 'Pokey', on: 'tide:reeds:0:rest' }],
  };
}
function buckets(): Beat {
  const H = LAND, mid = H - 310, ride = (id: string, x: number, bottom: number, top: number) => ({ id, wheel: 'reed', x, w: 96, bottom, top: top - 170, speed: 90, every: 230 });
  return {
    name: 'H the high wheel', x0: 1590, x1: 1694,
    floors: [/* (one broad bank under both: the cellar's water ends in it) */ step(1590, 1740, H + 90), wall(1900, 2128, HIGH, HIGH + 44), /* (the shaft's back: who misses the second bucket drops to the bank by the first, and does not sail out under the shelf) */ wall(1904, 1948, HIGH + 44, mid + 30), board(1698, 1786, mid)],
    wheels: [{ id: 'high', x: 2005, floor: HIGH, pipe: [[2005, HIGH + 100], [1980, HIGH + 100], [1980, H + 150], [2200, H + 150]], /* (down where the water comes in: at its mark the picture was home again before there was any to see; READ-1) */ shows: { x: 2300, y: CELLAR.gray - 90 } }],
    // (over his highest leap from the bank and from the board: only a bucket brings him to them)
    petals: petals([1642, 1250], [1842, 1010]),
    says: [{ x: 1500, beforeX: 1740, text: LINES_67.me, story: 'Pokey', on: 'wheel:reed' }],
    buckets: [ride('mill', 1642, H + 86, mid), ride('mill2', 1842, mid + 100, HIGH)],
  };
}
function cellar(): Beat {
  const H = LAND, C = CELLAR, [s0, s1] = C.sill, [o0, o1] = C.opening, foot = C.upper - 134;
  return {
    name: 'C the bank, and the cellar under it', x0: 1694, x1: 3294,
    floors: [wall(1694, C.x0, H, H + 90), wall(C.x0, s0, H, H + 28), wall(s1, o0 - 44, H, H + 28), /* (down into the full cellar's water: with a hand of air under it he leapt up through the earth) */ wall(2400, 3030, H, C.mark + 40), /* (a hump, so the long bank is no bare walk) */ wall(3030, 3140, H - 86, C.mark + 40), wall(3140, C.x1, H, C.mark + 40), step(C.x1, 3294, H),
      // (the window: over it, and the sill level with the wheel's ledge; the lip he dives under. Nothing under it but the crawl's first floor)
      wall(s0, s1, H, H + 92), wall(s0, s1, C.ledge, 2200), wall(o0 - 44, o0, H, 1790), wall(s1, 2392, C.upper, C.upper + 34),
      // (the high wheel's hard way: three ledges, back along a thorn root, three more, and a leap to its shelf)
      ...HIGH_LEDGES.map(([x, y, w]) => ({ ...board(x, x + w, y), thin: 24 })),
      // (the bank's side: one deck a hand over the water, to climb out on)
      wall(o1, 2400, H + 128, foot),
      // (the well: seven plain hops up to the wheel)
      step(C.x0, 2390, C.floor), ...[80, 160, 240, 320, 400, 480, 558].map((up, i) => board(i % 2 ? 1868 : C.x0, i % 2 ? s0 : 1802, C.floor - up)), /* (from wall to wall: a pit beside it held him, afloat) */ board(C.x0, s0, C.ledge), /* (the way out, dry: this board, and up through the bank. The bank is 190 over the ledge, past his best leap: at 180 it was a leap he could just miss, out by the window and down again) */ board(C.x0, 1812, C.ledge - 96), step(2390, C.x1, C.bed)],
    flags: [{ x: 2700, floor: H }],
    water: [{ kind: 'gray', x0: 2390, x1: C.x1, y: C.gray, bed: C.bed }],
    stiltRoots: [{ x: 2370, w: 64 }, { x: 2738, w: 64 }, { x: 3176, w: 64 }, { x: HIGH_ROOT.x1 + 14, w: 64 }],
    clawRoots: [
      { ...HIGH_ROOT, roll: true, grows: 'right', stumps: [stump(2710, 80), stump(2550, 80)] },
      // (room 1: under, up, under, and stop over the drop; room 2: back the other way, under; room 3: over the gap, and under)
      { x0: 2392, x1: 3000, y: C.upper, roll: true, grows: 'left', stumps: [stump(2530, 90, 200), stump(2760, 90, 200)] }, // (200: broken off, and past his best leap. Taller is a tree, solid up into the bank: full, he climbed out on it into the earth and was thrown back)
      { x0: 2820, x1: 3154, y: C.lower, roll: true, grows: 'right', stumps: [stump(2900, 60, 170)] },
      { x0: 2420, x1: 2716, y: C.lower, roll: true, catch: true, grows: 'right', stumps: [stump(2520, 80, 170)] },
    ],
    ...bugs([1884, C.ledge - 116], [2005, HIGH - 110]),
    petals: petals([2595, 1376], [2755, 1286], [2355, 1028], [2472, 942], [3085, H - 120], [3080, C.lower - 34]),
    wheels: [{ id: 'cellar', x: 1884, floor: C.ledge, pipe: [[1884, C.ledge + 60], [1884, C.floor + 100], [1400, C.floor + 100], [1400, H + 300]], shows: { x: 1080, y: H + 60 } }],
    tides: [{ id: 'cellar', x0: C.x0, x1: C.x1, bed: C.bed, from: 'dry', fish: 3, /* (under the bank, out of reach of his best leap from the roots: only a swimmer has them) */ petals: [[2465, 1725], [2690, 1725]], moves: [{ when: { wheel: 'high' }, to: C.mark }] }],
  };
}
function first(): Beat {
  const H = LAND, q0 = 3294, q1 = 3680, [p0, p1] = POOL, thirds = (n: number) => ({ wheels: [...WHEELS_67], n });
  return {
    name: 'F the first wheel, its ditch, and the pool', x0: q0, x1: p1,
    floors: [step(q0 + 146, q1 - 85, H + 260), step(q0, q0 + 73, H + 90), step(q0 + 73, q0 + 146, H + 180), step(q1 - 85, q1, H + 130), step(q1, p0, H), step(p0, p1, H + 480),
      wall(4230, 4290, H - 900, H + 385), step(4440, 4530, H - 20), wall(4690, 4750, H - 900, H + 385)],
    flags: [{ x: START, floor: H }],
    ...bugs([FIRST, H - 110]),
    wheels: [{ id: 'first', x: FIRST, floor: H, pipe: [[FIRST, H + 60], [FIRST, H + 330], [3480, H + 330], [3480, H + 200]], shows: { x: 3470, y: H + 40 } }],
    tides: [
      { id: 'ditch', x0: q0, x1: q1, bed: H + 260, from: 'dry', fish: 2, petals: [[3560, H + 60]], moves: [{ when: { wheel: 'first' }, to: H + 16 }], floats: [{ kind: 'raft', x: 3452, w: 130, on: H + 260 }] },
      { id: 'pool', x0: p0, x1: p1, bed: H + 480, from: H + 16, gray: true, fish: 4, /* (down, under, and up) */ petals: [[4130, H + 150], [4150, H + 310], [4260, H + 440], [4370, H + 310], [4390, H + 150], [4720, H + 440]], moves: [{ when: thirds(1), clear: H + 180 }, { when: thirds(2), clear: H + 330 }, { when: thirds(3), clear: 'bed' }] },
    ],
    finds: [{ id: 'w6_note', x: 4600, floor: H + 480 }],
    says: [{ x: 3900, beforeX: 4040, text: LINES_67.start, story: 'Pokey' }],
  };
}
/** the crux. Laid from left to right; `x` is where the next room begins */
function mill(easy: boolean): { beat: Beat; end: number } {
  const H = LAND, L = MILL_LOW, U = MILL_HIGH, x0 = POOL[1], floors: Floor[] = [], b: Beat = { name: 'X the mill awake', x0, x1: x0, floors, flags: [], water: [], tanks: [], buckets: [], lianas: [], troughs: [], petals: [], stiltRoots: [], clawRoots: [] };
  const petal = (...at: Array<readonly [number, number]>) => b.petals!.push(...petals(...at));
  const flag = (x: number, floor: number) => b.flags!.push({ x, floor }), grayAt = (a: number, z: number) => { b.water!.push({ kind: 'gray', x0: a, x1: z, y: H + 60, bed: H + 300 }); floors.push(step(a, z, H + 300)); };
  /** a thorn root 340 px long with one stump on it, on its own trunk; `caught`: its stump stands at its near end, so he can only take it out of the air, from under */
  /** `blunt`: its stump stands at its far end: under it he goes, and there is no coming up again. He lets go */
  const thorn = (at: number, y: number, how?: 'caught' | 'blunt') => { b.clawRoots!.push({ x0: at, x1: at + 340, y, roll: true, ...(how === 'caught' ? { catch: true } : {}), grows: 'right', stumps: [stump(at + (how === 'caught' ? 24 : how ? 244 : 120), 90)] }); b.stiltRoots!.push({ x: at + 354, w: 56 }); };
  // 1 the first raft: the high wheel's water
  floors.push(step(x0, x0 + 124, H), step(x0 + 124, x0 + 214, H - 90), step(x0 + 214, x0 + 416, H + 40), /* (the shaft's own floor, planks like the channels') */ wall(x0 + 214, x0 + 416, H + 10, H + 40), board(x0 + 416, x0 + 498, L), /* (a plank under it and on to the channel, one hop under both: who walked off its end stood 270 down between two walls, and never came out; stuckcheck.ts. It lies under the whole board: with an end under there he walked back in below the board and off it, levelCheck.ts) */ board(x0 + 416, x0 + 568, L + 90)); flag(x0 + 165, H - 90);
  b.tanks!.push({ id: 'lock', wheel: 'high', x0: x0 + 240, x1: x0 + 390, low: H - 90, high: L, door: -1 }); petal([x0 + 315, L + 70]);
  // 2 the channel in the air: under, over, under, over, under
  const c0 = x0 + 598, c1 = c0 + 1560;
  floors.push(trunk(c0 + 220, L), post(c0 + 470, L), trunk(c0 + 720, L), post(c0 + 940, L), trunk(c0 + 1160, L), post(c0 + 1390, L), step(x0 + 416, c1 + 30, H));
  b.troughs!.push({ x0: c0, x1: c1, y: L });
  petal([c0 + 250, L + 150], [c0 + 485, L + 46], [c0 + 750, L + 150], [c0 + 955, L + 46], [c0 + 1190, L + 150], [c0 + 1405, L + 46]);
  // 3 over the gray: two swings, and the cellar's own crawl once more
  let x = c1 + 30; const g0 = x, near = -60;
  floors.push(board(x + 120, x + 300, L - 40)); flag(x + 170, L - 40); // (wide: he comes flying out of the channel)
  for (const k of [0, 1]) { const v = x + 420 + k * 480; b.lianas!.push({ x: v, top: L - 460, bottom: L - 110, free: true }); petal([v + 130, L - (k ? 165 : 200)]); floors.push(board(v + 150 - near, v + 330 + (k ? 20 : 0) + (easy ? 50 : 0), L - 60 + k * 10)); }
  x += 420 + 480 + 350 + (easy ? 50 : 0); flag(x - 60, L - 50);
  // (in pieces, with gaps between: a root in one piece he hung along from end to end with his thumb held. So: under, up, over the gap, and under again)
  // (Normal, here and once more at the last roots: the second is blunt, and from its end he lets go onto the third, which begins right under that end, 234 lower. It lies in the picture before he
  //  does. It began 30 px on, and then only a thumb that went sideways in the very frame he let go came down on it: luck, 56 misses in 100 for every hand; ENG-BOTS2)
  thorn(x + 70, L - 40);
  petal([x + 70 + 280, L - 74]);
  if (easy) { for (const k of [1, 2, 3]) thorn(x + 70 + k * 440, L - 40 - (k % 2) * 24); x += 1860; }
  else { thorn(x + 510, L - 64, 'blunt'); thorn(x + 850, L + 170); thorn(x + 1280, L + 76); petal([x + 1130, L + 136], [x + 1560, L + 42]); x += 1706; }
  grayAt(g0, x);
  // 4 the second raft: the cellar's water
  floors.push(step(x, x + 56, L - (easy ? 64 : 24))); x += 44; // (a stone to come down from: from its foot on he has only the ride to wait for)
  // (one block down to its foot: on a second floor under it that one's mist lay across it like a box)
  floors.push(step(x + 12, x + 100, L), step(x + 100, x + 302, L + 130), wall(x + 100, x + 302, L + 100, L + 130), board(x + 302, x + 384, U)); flag(x + 56, L);
  b.tanks!.push({ id: 'lock2', wheel: 'cellar', x0: x + 126, x1: x + 276, low: L, high: U, door: -1 }); petal([x + 201, U + 70]);
  // 5 the second channel: out of the water and in again
  const d0 = x + 488, d1 = d0 + 1900;
  floors.push(weir(d0 + 330, U), trunk(d0 + 630, U), weir(d0 + 960, U), trunk(d0 + 1260, U), weir(d0 + 1600, U), wall(d1 + 30, d1 + 130, U, U + 230), step(x + 302, d1 + 130, H));
  b.troughs!.push({ x0: d0, x1: d1, y: U }); petal([d0 + 370, U - 58], [d0 + 660, U + 150], [d0 + 1290, U + 150], [d0 + 1640, U - 58]); flag(d0 + 1000, U - 24); flag(d1 + 80, U);
  // 6 old planks that give way; then the root he can only catch out of the air, as in the cellar's last room; a board, and the reeds' bucket
  x = d1 + 130; const g1 = x, w = easy ? 110 : 90, on = easy ? 160 : 200, n = 6;
  for (let i = 0; i < n; i++) floors.push({ x0: x + (easy ? 90 : 110) + i * on, x1: x + (easy ? 90 : 110) + i * on + w, y: U - 24 - i * 14, thin: 24, crumble: true, planks: true, ...(easy ? {} : { crumbleAfter: 0.8 }) });
  petal(...[1, 3, 5].map((i) => [x + (easy ? 90 : 110) + i * on - (on - w) / 2, U - 24 - i * 14 - 80] as const)); // (over the gap before every other one)
  // (Normal: the hop off the last plank and the one off the last root are the level's two leaps, 160 across and 76 up)
  x += (easy ? 90 : 110) + (n - 1) * on + w + (easy ? 50 : 160); const top = U - (easy ? 90 : 170);
  floors.push(board(x, x + 130, top)); flag(x + 100, top);
  const r0 = x + 130 + (easy ? 90 : 170);
  thorn(r0, top, 'caught'); thorn(r0 + 440, top - 24, easy ? undefined : 'blunt'); petal([r0 + 280, top - 34]); let on2 = r0 + 440, y2 = top - 24;
  if (!easy) { on2 += 340; y2 += 234; thorn(on2, y2); }
  petal([on2 + 280, y2 - 34]);
  x = on2 + 340 + (easy ? 90 : 160); floors.push(board(x, x + 110, y2 - (easy ? 16 : 76)));
  // (Normal: one bucket's length more of rope, 346 under the board: who misses one comes down in the next. It came out 116 under him, and there was often none)
  b.buckets!.push({ id: 'last', wheel: 'reed', x: x + 195, w: 96, bottom: U + 80 + (easy ? 0 : 230), top: DOOR - 170, speed: 90, every: 230 }); petal([x + 195, DOOR + 160]);
  x += 260; grayAt(g1, x);
  floors.push(step(x, x + 420, DOOR));
  b.x1 = x + 420;
  return { beat: b, end: x + 420 };
}
/** (Easy: a heart at every flag, easyMode.test.ts) 70 px past it, or before it where the ground ends; on a small top, right beside it */
function heartBy(f: { x: number; floor: number }, beats: readonly Beat[]): { x: number; floor: number } {
  const on = beats.flatMap((b) => b.floors ?? []).filter((q) => q.y === f.floor && f.x >= q.x0 && f.x <= q.x1), x0 = Math.min(...on.map((q) => q.x0)), x1 = Math.max(...on.map((q) => q.x1));
  return { x: f.x + (f.x + 90 <= x1 ? 70 : f.x - 90 >= x0 ? -70 : f.x + 48 <= x1 ? 30 : -30), floor: f.floor };
}
export function build67(s: Setting): DirectLayout {
  const easy = s === 'easy', m = mill(easy);
  const beats = [first(), reeds(easy), buckets(), cellar(), m.beat];
  return { width: m.end, height: HEIGHT, spawn: { x: START, floor: LAND }, exit: { x: m.end - 200, floor: DOOR }, dotAway: true, beats: easy ? beats.map((b) => (b.flags?.length ? { ...b, hearts: b.flags.map((f) => heartBy(f, beats)) } : b)) : beats };
}
export const LEVEL_67: DirectLevel = { id: '6-7', layouts: [{ normal: build67('normal'), easy: build67('easy') }] };
