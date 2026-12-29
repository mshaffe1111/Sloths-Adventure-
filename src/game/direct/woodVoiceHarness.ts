/**
 * WHOEVER SPEAKS, EVERYBODY COMES: 8-9 as a gray toy (ENG-W6BASKET; the lead's picks for World 8, 12-24): `window.__play('8-97')`, DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id. Four of it: the whole (`?fixture=woodall`), the whole with the sleeper (`?fixture=woodsleep`), that with the last stretch (`?fixture=woodlast`), and that with the quiet place and the find (`?fixture=woodfull`). No heart to lose: what is lost is a little one, back to its leaf.
 *   A  HIS CALL: a tap, and the little one runs to where he called, and sits. It never follows
 *   B  SHE SAYS IT IN HER SLEEP, the first time he sits up on something: the moth comes up to that step, sits there and looks silly; the little one runs under it and nothing happens to it. That is the whole law, before it
 *      has cost anything (the lead, 4:19).
 *      UP ON SOMETHING: a moth asleep on their road, in a hollow log. Called on the ground it comes down on the little one. Called from the step before the log it sits up there, and the little one under it; he is over the
 *      log meanwhile, and calls again from the branch beyond: the road is empty, and the little one runs through. THE DANGER: off that branch it is 190 px. By the step it is quiet; straight down, and Dot says the next
 *      word, on the ground, among them
 *   C  THE FAR BRANCH: too far for one hop, and too far for his voice. He lands hard on it, and she calls them for him. THE TRICK
 *  The whole has two more waiting at the second leaf, one quick, one very small and slow (the night light is hers), and then:
 *      (with the sleeper) THE LITTLEST SLEEPS there, beside the others: called, she only turns over; the two come running over her and she wakes. That is taught by itself, before anybody has to know it
 *   S  (with the sleeper) on open ground, no moth sleeping near: a pillow lies on the road between two low boughs, and she curls up on it. The two go on. He must call from the side where their road goes back across her
 *   D  TWO MOTHS on the road, one log after the other: from up between them he calls them into the little place between the two, and from the branch beyond out again. The second pillow lies at the far end of that little place:
 *      two come out and one does not, and he goes back over his branches to call them through the log to her
 *   E  THE NIGHT BLOOM: a hole too wide for them. He hangs from the bloom, a thumb held down, and calls: they go over him. The moth comes and sits down on the bloom, his eyes are closing. This one time he must hold on
 *   Then their little door; and something enormous lands above, without a sound
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import { WOOD, type WoodRow } from '../woodVoice.ts';

const F = 900, UP = 190, STEP = 95, style = 'moss_stone' as const;
const thin = (x0: number, x1: number, up: number): Floor => ({ x0, x1, y: F - up, style, thin: 20 });
/** ONE MOTH'S PLACE, by the moth: the step before its log, the log's roof and the branch that runs on from it, the step down; and under the step and the end of the branch a hollow where the little ones sit safe. His road lies right over theirs, so upright they stay in the picture (the lead, 4:19); and from one place to the next is no further than he is heard, so he never has to call them on the open ground, and never waits for them */
export const PLACE = { half: 62, before: -150, beyond: 165, down: 305, /** the first moth sleeps in a low burrow through its block: the little ones fit through, he does not, so the only way is over it, by the step (the lead, 12-24, 8:55 PM) */ low: 74 } as const;
const before = (m: number): Floor => thin(m + PLACE.before - 42, m + PLACE.before + 42, STEP), roof = (m: number): Floor => ({ x0: m - PLACE.half, x1: m + PLACE.half, y: F - UP, style, thin: 52 });
const block = (m: number): Floor => ({ x0: m - PLACE.half - 34, x1: m + PLACE.half + 34, y: F - UP, style });
const beyond = (m: number): Floor[] => [thin(m + PLACE.half, m + PLACE.beyond + 50, UP), thin(m + PLACE.down - 42, m + PLACE.down + 42, STEP)];
/** over him at the big door (a draft) */
export const DOOR_SAYS = 'Shh. They are all asleep.';
/** A to C */
export const WOOD_ONE = { floor: F, up: F - UP, step: F - STEP, logs: [1420, 2170], /** the first little one starts behind him, at the wood's edge (a trunk he does not get by): wherever he calls first, it comes nearer the door */ start: 84, edge: 44, /** the first dip, before the first moth and in its hearing: the quick one sits in it, whispers, and the moth does not find him there (the lead, 12-24, 10:21 PM: first met where it costs nothing). From here to the step every call on the ground gathers them in a dip */ dip: 1015, /** (as far from it as an upright picture shows behind him) */ spawn: 184, leaves: [84, 800, 1800], /** 190 from the roof: two flicks carry 190 to 260, quick or late (240 was too far: he fell short, landed loudly on the ground, and two were taken). One quiet hop can make it from the very edge, on Easy from a little before; so she says it in her sleep the first time he stands there */ far: [2422, 2610], door: 2880 } as const;
/** (on Easy the far branch is longer at its far end, so a late second flick does not carry a small hand past it) */
const first = (s: Setting): Floor[] => { const [a, b] = WOOD_ONE.logs, [l, r] = WOOD_ONE.far; return [before(a), block(a), ...beyond(a), before(b), roof(b), thin(l, r + (s === 'easy' ? 42 : 0), UP), thin(r + 55, r + 140, STEP)]; };
const at = (x: number) => ({ x, floor: F });
export const WOOD_ONE_ROW: WoodRow = { kids: [at(WOOD_ONE.start)], leaves: WOOD_ONE.leaves.map(at), moths: WOOD_ONE.logs.map((x, i) => (i ? at(x) : { ...at(x), slow: true as const })), burrows: [{ x0: WOOD_ONE.logs[0] - PLACE.half - 34, x1: WOOD_ONE.logs[0] + PLACE.half + 34, floor: F, high: PLACE.low }], door: at(WOOD_ONE.door), dreams: [{ x0: 1228, x1: 1312 }, { x0: WOOD_ONE.far[0] - 20, x1: WOOD_ONE.far[1] + 60, loud: true }], hollows: [WOOD_ONE.dip, 1270, 1585, 2020, 2540] };
export const WOOD_ALL_TOY = '8-97';
/** from the far branch on, `s` px further along: the pair of moths, the bloom's hole, the two doors */
const rest = (s: number) => ({ pair: [3130 + s, 3420 + s], mid: 3277 + s, out: 3585 + s, hole: [3915 + s, 4105 + s], bloom: 4010 + s, pit: F + WOOD.bloom.bed, last: 4485 + s, width: 4880 + s, leaves: [2790 + s, 3835 + s], flags: [2830 + s, 3850 + s], door: 4255 + s, exit: 4360 + s }) as const;
type Rest = ReturnType<typeof rest>;
const rowOf = (W: Rest, more: Pick<WoodRow, 'pillows'> & { asleep?: true; hollows?: number[]; leaves?: number[] } = {}): WoodRow => ({
  ...WOOD_ONE_ROW, kids: [at(WOOD_ONE.start), { ...at(WOOD_ONE.dip - 14), legs: 1.15, later: true, whispers: true }, { ...at(1836), legs: 0.8, light: true, later: true, ...(more.asleep ? { asleep: true } : {}) }], leaves: [...WOOD_ONE_ROW.leaves, ...(more.leaves ?? []).map(at), ...W.leaves.map(at)], moths: [...WOOD_ONE_ROW.moths, ...W.pair.map(at), at(W.last)],
  hollows: [...WOOD_ONE_ROW.hollows!, ...(more.hollows ?? []), W.pair[0] + PLACE.before, W.mid, W.out], ...(more.pillows ? { pillows: more.pillows } : {}), blooms: [{ x: W.bloom, y: F - 128, hole: W.hole, floor: F }], door: at(W.door), out: W.door + 25,
});
const whole = (s: Setting, W: Rest, woodVoice: WoodRow, floors: Floor[] = [], flags: number[] = []): DirectLayout => {
  const [a, b] = W.pair;
  return {
    width: W.width, height: 1500, spawn: at(WOOD_ONE.spawn), exit: at(W.exit), gray: true, dotAway: true, grows: [], doorSays: DOOR_SAYS,
    beats: [{
      name: 'whoever speaks', x0: 0, x1: W.width, woodVoice, flags: [850, 1886, ...flags, ...W.flags].map(at),
      floors: [{ x0: 0, x1: WOOD_ONE.edge, y: F - 420, style }, { x0: 0, x1: W.hole[0], y: F, style }, { x0: W.hole[1], x1: W.width, y: F, style }, { x0: W.hole[0], x1: W.hole[1], y: W.pit, style }, thin(W.hole[0], W.hole[0] + 60, -85), thin(W.hole[1] - 60, W.hole[1], -85), ...first(s), ...floors, thin(a + PLACE.before - 142, a + PLACE.before + 42, STEP), roof(a), thin(a + PLACE.half, b - PLACE.half, UP), roof(b), ...beyond(b)],
    }],
  };
};
/** 440 further along: so her loud word on the far branch does not reach the pair of moths (one that came all that way flew home over their heads as they ran by: 19 of 80 plays lost one there). Two low boughs stand in between */
export const WOOD_ALL = { ...rest(440), near: 2707, meet: 2980 } as const;
const between = { hollows: [WOOD_ALL.near, WOOD_ALL.meet], leaves: [2630] }, lay = (s: Setting, row: WoodRow) => whole(s, WOOD_ALL, row, [thin(WOOD_ALL.meet - 42, WOOD_ALL.meet + 42, STEP)], [2790]);
export const WOOD_ALL_ROW = rowOf(WOOD_ALL, between);
export const woodAllLayout = (s: Setting): DirectLayout => lay(s, WOOD_ALL_ROW);
/** THE SAME WITH THE SLEEPER (`?fixture=woodsleep`): one pillow, on open ground between the two low boughs, no moth sleeping near. (There was a second between the pair of moths: the only place where W8-PITCH-1 got
 *  tired, 12-24. A late hand lost 4.9 little ones from there to the flower with it, 3.1 without, and as many as before with it behind the pair) */
export const WOOD_SLEEP_TOY = '8-98';
export const WOOD_SLEEP = { ...WOOD_ALL, pillow: 2840 } as const;
export const WOOD_SLEEP_ROW = rowOf(WOOD_ALL, { ...between, asleep: true, pillows: [WOOD_SLEEP.pillow] });
export const woodSleepLayout = (s: Setting): DirectLayout => lay(s, WOOD_SLEEP_ROW);
/** THE LAST STRETCH in gray (`?fixture=woodlast`; w8-9-level.md, part 8): after the first bloom a second, wider hole, and he is so warm that the littlest falls asleep on him. The moth that comes to both flowers sleeps up on a
 *  bough between them, over the road; nobody else is on this side of the wood */
export const WOOD_LAST_TOY = '8-95';
export const WOOD_LAST = { hole: [4905, 5205], bloom: 5055, /** (too far to hear a call at the first flower's edge, 4275) */ perch: 4835, /** so high over the road: no head hits her board on the way to the flower, and nobody gets up to her (190 did both: DIRECT-64, 12-25; on Easy he jumps higher, and 300 was still too low) */ high: 330, leaf: 4650, flag: 4700, door: 5600, exit: 5705, width: 6200 } as const;
export const WOOD_LAST_ROW: WoodRow = {
  ...WOOD_SLEEP_ROW, leaves: [...WOOD_SLEEP_ROW.leaves, at(WOOD_LAST.leaf)], moths: [...WOOD_SLEEP_ROW.moths.slice(0, -1), { x: WOOD_LAST.perch, floor: F - WOOD_LAST.high }],
  blooms: [...WOOD_SLEEP_ROW.blooms!, { x: WOOD_LAST.bloom, y: F - 128, hole: WOOD_LAST.hole, floor: F, pillow: true }], door: at(WOOD_LAST.door), out: WOOD_LAST.door + 25,
};
export const woodLastLayout = (s: Setting): DirectLayout => {
  const L = woodSleepLayout(s), b = L.beats[0], [x0, x1] = WOOD_LAST.hole, from = WOOD_ALL.hole[1];
  const floors = b.floors!.filter((f) => !(f.y === F && f.x0 === from)); // (the last ground, up to the wood's end, is cut in two)
  return { ...L, width: WOOD_LAST.width, exit: at(WOOD_LAST.exit), beats: [{ ...b, x1: WOOD_LAST.width, woodVoice: WOOD_LAST_ROW, flags: [...b.flags!, at(WOOD_LAST.flag)], floors: [...floors, { x0: from, x1: x0, y: F, style }, { x0: x1, x1: WOOD_LAST.width, y: F, style }, { x0, x1, y: F + 170, style }, thin(x0, x0 + 60, -85), thin(x1 - 60, x1, -85), thin(WOOD_LAST.perch - 80, WOOD_LAST.perch + 80, WOOD_LAST.high)] }] };
};
/** ALL OF IT in gray (`?fixture=woodfull`): the quiet place stands between the far branch and the first pillow, and all behind it moves on by its length; the old one of the find sleeps far up over the far branch's end */
export const WOOD_FULL_TOY = '8-94';
export const WOOD_FULL = { from: 2790, by: 520, rest: { x0: 2850, x1: 3300, x: 3090 }, elder: { x: 2640, y: F - 900 } } as const;
const on = (x: number) => (x >= WOOD_FULL.from ? x + WOOD_FULL.by : x), onAt = <T extends { x: number }>(q: T): T => ({ ...q, x: on(q.x) });
export const WOOD_FULL_ROW: WoodRow = {
  ...WOOD_LAST_ROW, leaves: WOOD_LAST_ROW.leaves.map(onAt), moths: WOOD_LAST_ROW.moths.map(onAt), hollows: WOOD_LAST_ROW.hollows!.map(on), pillows: WOOD_LAST_ROW.pillows!.map(on), blooms: WOOD_LAST_ROW.blooms!.map((b) => ({ ...onAt(b), hole: [on(b.hole[0]), on(b.hole[1])] as const })),
  door: onAt(WOOD_LAST_ROW.door), out: on(WOOD_LAST_ROW.out!), rest: WOOD_FULL.rest, elder: WOOD_FULL.elder, wakes: { x: WOOD_ONE.spawn, floor: F },
};
export const woodFullLayout = (s: Setting): DirectLayout => { const L = woodLastLayout(s), b = L.beats[0]; return { ...L, width: on(L.width), exit: onAt(L.exit), beats: [{ ...b, x1: on(b.x1), woodVoice: WOOD_FULL_ROW, flags: b.flags!.map(onAt), floors: b.floors!.map((f) => ({ ...f, x0: on(f.x0), x1: on(f.x1) })) }] }; };
/** THE LONGER WOOD in gray (`?fixture=woodlong`; the lead, 12-25: "She was the price, now she is the point"): one place between the pair of moths and the first flower, one behind the second flower; the moth is asked for on purpose, twice; and then his voice is taken from him
 *   M  THE MOTH'S BACK: a trunk across his way, too high for two hops; they fit through at its foot. The moth sleeps on top of it. He calls, she sits down beside him, he hops on her back, and she flies home, as they all do
 *   N  TWO BACKS: a hole no two hops cross, with a root over it too thin for him: they run over it. He calls, and two moths sit down, one on each side of him, each on the side she came from. One sleeps up behind him, the other beyond the hole: each flies home. The wrong one costs him the way down again, nothing else
 *   P  THE SECOND PAIR, restless: they hardly look and fly home, and the littlest is still running. They have to stay away till the last of them is by: one more call, and they turn round in the air. No grass between them, and nobody ever sits there: a call from the first half of the bough leaves them where they are. (Easy: two like the others.)
 *   Q  THE LONG LOG along the road, too low for him: they go through, he goes over, and on its far end, across his way, a moth sleeps. He calls HER to him, on purpose; over her empty bed; and from there them. Two run home. The littlest has fallen asleep in the log's mouth:
 *   R  CARRIED HOME: back over the log, she comes up on his back, and he does not call any more. The moth would rather sleep too, and moves over for him. And over two stumps, softly: comes he down hard, she stirs, and he stands till she sleeps again */
export const WOOD_LONG_TOY = '8-92';
export const WOOD_LONG = { /** all behind here moves on by so much, for the trunk and the pair; all behind the second hole by so much more, for the log; and the doors by so much more, for the two stumps */ from: 4740, by: 2930, then: 5740, more: 1540,
  /** the low bough before the trunk, the grass by it, the trunk with her bed on it, the grass behind it, the boughs down on its far side (x0, x1, up) */ trunk: { step: [4930, 5140], dip: 5050, x: [5170, 5360], up: 425, bed: 5265, out: 5440, down: [[5390, 5470, 315], [5505, 5585, 205], [5612, 5700, 95]] },
  /** the low bough between the two beds, where he calls from it, the grass by it (at the very edge: so they hear him from over there), the hole and how deep, the bough with the one bed, the stump with the other */ backs: { step: [5750, 5930], call: 5820, dip: 5905, hole: [5955, 6260], deep: WOOD.bloom.bed, bough: [5560, 5760, 330], beds: [[5640, 330], [6300, UP]], stump: [6260, 6452], after: [6490, 6574], out: 6550 },
  start: 6840, pair: [7030, 7300], out: 7450, /** the low bough before the log, and the grass by it: from there they hear him and she does not, so it is his own idea to call her */ step: 8990, dip: 9060, log: [9135, 9605], bed: 9555, nap: 9130, /** the two stumps on the way home, and the low boughs: one before the first; one behind it (who walks off comes down on it softly; a hop goes right over to the second); and one behind the second, where a step off its edge comes down (80 px out, he has one pace): who hops is over it and comes down hard (Easy: longer) */ stumps: [[9782, 9974], [10126, 10318]], boughs: [[9670, 9754], [10014, 10098], [10354, 10446]], leaves: [4790, 5620, 6700, 8905], flags: [4775, 5600, 6720, 8915] } as const;
const far = (x: number) => (x >= WOOD_LONG.then ? x + WOOD_LONG.by + WOOD_LONG.more : x >= WOOD_LONG.from ? x + WOOD_LONG.by : x), farAt = <T extends { x: number }>(q: T): T => ({ ...q, x: far(q.x) });
export const woodLongRow = (): WoodRow => { const R = WOOD_FULL_ROW, L = WOOD_LONG, T = L.trunk; return {
  ...R, leaves: [...R.leaves.map(farAt), ...L.leaves.map(at)].sort((a, b) => a.x - b.x), moths: [...R.moths.map(farAt), { x: T.bed, floor: F - T.up, lift: true as const }, ...L.backs.beds.map(([x, up]) => ({ x, floor: F - up, lift: true as const })), ...L.pair.map((x) => ({ ...at(x), quick: true as const })), { x: L.bed, floor: F - STEP, deep: true as const }], hollows: [...R.hollows!.map(far), T.dip, T.out, L.backs.dip, L.backs.out, L.start, L.out, L.dip],
  burrows: [...R.burrows!, { x0: T.x[0], x1: T.x[1], floor: F, high: PLACE.low, look: 'trunk' as const }, { x0: L.log[0], x1: L.log[1], floor: F, high: PLACE.low, look: 'log' as const }, { x0: L.backs.hole[0], x1: L.backs.hole[1], floor: F, high: 0, look: 'root' as const, deep: L.backs.deep }, ...[L.backs.stump, ...L.stumps].map(([x0, x1]) => ({ x0, x1, floor: F, high: PLACE.low }))], blooms: R.blooms!.map((b) => ({ ...farAt(b), hole: [far(b.hole[0]), far(b.hole[1])] as const })), pillows: [...R.pillows!, L.nap], nap: L.nap, door: { ...farAt(R.door), near: 1160 }, out: far(R.out!),
}; };
export const woodLongLayout = (s: Setting): DirectLayout => { const L = woodFullLayout(s), b = L.beats[0], [p, q] = WOOD_LONG.pair, T = WOOD_LONG.trunk, B = WOOD_LONG.backs, [h0, h1] = B.hole; return { ...L, width: far(L.width), exit: farAt(L.exit), beats: [{ ...b, x1: far(b.x1), woodVoice: woodLongRow(), flags: [...b.flags!.map(farAt), ...WOOD_LONG.flags.map(at)].sort((a, c) => a.x - c.x),
  floors: [...b.floors!.map((f) => ({ ...f, x0: far(f.x0), x1: far(f.x1) })).flatMap((f) => (f.y === F && f.x0 < h0 && f.x1 > h1 ? [{ ...f, x1: h0 }, { ...f, x0: h1 }] : [f])), { x0: h0, x1: h1, y: F + B.deep, style }, thin(h0, h0 + 110, -85) /* (out of it again on this side only) */,
    thin(B.step[0], B.step[1], STEP), thin(B.bough[0], B.bough[1], B.bough[2]), { x0: B.stump[0], x1: B.stump[1], y: F - UP, style }, thin(B.after[0], B.after[1], STEP), thin(T.step[0], T.step[1], STEP), { x0: T.x[0], x1: T.x[1], y: F - T.up, style }, ...T.down.map(([x0, x1, up]) => thin(x0, x1, up)),
    thin(WOOD_LONG.start - 142, WOOD_LONG.start + 60, STEP), roof(p), thin(p + PLACE.half, q - PLACE.half, UP), roof(q), ...beyond(q), thin(WOOD_LONG.step - 42, WOOD_LONG.step + 42, STEP), { x0: WOOD_LONG.log[0], x1: WOOD_LONG.log[1], y: F - STEP, style }, ...WOOD_LONG.stumps.map(([x0, x1]) => ({ x0, x1, y: F - UP, style })), ...WOOD_LONG.boughs.map(([x0, x1], i) => thin(x0, s === 'easy' && i === 2 ? x1 + 62 : x1, STEP))] }] }; };
/** THE SAME IN PAINT, for the lead only (`?fixture=woodpaint`): World 8's wood in the gray hour (sheetSkin.ts). What has no picture yet still stands there drawn flat */
export const WOOD_PAINT_TOY = '8-93';
/** (the thick roofs over the moths and the thin boughs that run on from them are one bough there: a short thick piece is painted as a post down to the road, right behind the moth) */
const oneBough = (floors: readonly Floor[]): Floor[] => { const up = floors.filter((f) => f.thin && f.y === F - UP).sort((a, b) => a.x0 - b.x0), out: Floor[] = []; for (const f of up) { const l = out.at(-1); if (l && f.x0 <= l.x1) l.x1 = Math.max(l.x1, f.x1); else out.push({ ...f, thin: 20 }); } return [...floors.filter((f) => !up.includes(f)), ...out]; };
/** petals where it is good to stand and call: up on the boughs, on the trunk, on the log, before the flowers; and so never two screens without one (petals.test.ts) */
const PETALS: ReadonlyArray<readonly [number, number, number]> = [[620, 0, 2], [1560, UP, 1], [2500, UP, 1], [3180, 0, 1], [4170, UP, 2], [5310, WOOD_LONG.trunk.up, 1], [5725, 330, 1], [WOOD_LONG.backs.call, STEP, 1], [6375, UP, 1], [WOOD_LONG.pair[0] + 200, UP, 1], [7740, 0, 1], [8210, 0, 1], [8700, 0, 2], [9290, STEP, 2], [9878, UP, 1], [10222, UP, 1]];
export const woodPaintLayout = (s: Setting): DirectLayout => { const L = woodLongLayout(s); return { ...L, gray: undefined, exit: { ...L.exit, x: L.exit.x + 80 } /* (clear of the stump the little ones live in) */, beats: L.beats.map((b) => ({ ...b, petals: PETALS.map(([x, up, n]) => ({ x, floor: F - up, n })), floors: oneBough(b.floors!).map((f) => (b.woodVoice?.burrows?.some((q) => q.look !== 'root' && q.x0 === f.x0 && q.x1 === f.x1) ? { ...f, kit: true as const } /* (the piece draws the block, its burrow with it) */ : f.y === F + WOOD.bloom.bed ? { ...f, x0: f.x0 - 30, x1: f.x1 + 30 } /* (a hole's bed goes on under its banks: where it ended just there its round end left a bright corner) */ : f)) })) }; };
