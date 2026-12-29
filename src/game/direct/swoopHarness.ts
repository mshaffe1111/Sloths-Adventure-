/**
 * LET GO TO FALL, HOLD TO FLY, a toy (8-6; ENG-SWIM; swoop.ts, pieces/swoopPiece.ts, direct/lay.ts Beat.swoop), gray treetops under World 8's own night: `window.__play('8-60')` or
 * `?fixture=swoop`; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id.
 *   'whole'  8-60: two empty waves, a family to land beside, sleepers in the dips, three trees that breathe, she who turns over, the quiet place with the window near, and the long way down behind the second shadow
 *   'six'    8-62, the flying alone: six empty waves, no two alike in a row        'on'  8-61, the same six four times        'land'  8-63, landing alone: a family, a bough that throws him, a family
 */
import type { DirectLayout, Setting } from './lay.ts';
import { crestsOf, type SwoopRow, type Wave } from '../swoop.ts';

export const SWOOP_TOY = '8-60', SWOOP_ON_TOY = '8-61', SWOOP_SIX_TOY = '8-62', SWOOP_LAND_TOY = '8-63', SWOOP_PAINT_TOY = '8-64', SWOOP_BREATH_TOY = '8-65', SWOOP_LEVEL_TOY = '8-66', SWOOP_TURNS_TOY = '8-67';
export const SWOOP_WORDS = { name: 'Glide by Moonlight', description: 'Let go to fall. Hold to fly.', ground: 'Now I may talk again.' } as const;
export type SwoopWay = 'whole' | 'six' | 'on' | 'land' | 'painted' | 'breath' | 'level' | 'turns';
/** (he starts so far along that the painted moon, which drifts slowly back past him, stands behind him upright for most of the flight) */
const Y = 900, X = 3000;
/** THE FLYING ALONE, six waves: middling, shallow, wide and deep, two narrow shallow ones in a row, wide and deep again. Their sizes were searched for: of 289 steady beats 44 get over them (reference/qa-reports/ENG-SWIM/8-6/hands.txt) */
const SIX: readonly Wave[] = [
  { air: 500, deep: 490, up: -40, crown: { flat: [70, 60] } }, { air: 450, deep: 340, up: -60, crown: { flat: [70, 60] } }, { air: 620, deep: 630, up: 30, crown: { flat: [60, 90] } },
  { air: 360, deep: 340, up: -30, crown: { flat: [60, 90] } }, { air: 400, deep: 370, up: -60, crown: { flat: [70, 40] } }, { air: 590, deep: 610, up: 10, crown: { flat: [90, 90] } },
];
/** a family at the far end and room to come down before it; the bough throws him up to the high crowns */
const FAMILY: Wave = { air: 560, deep: 500, up: 0, crown: { flat: [130, 280], land: true, sleepers: [160, 206, 250], spring: 480 } };
const HIGH: Wave = { air: 540, deep: 460, up: 220, crown: { flat: [60, 50] } };
/** THE THREE TREES THAT BREATHE (the lead, 12-24). On the first he is set down: he stands on its rim and sees them breathe, and the crown behind it is out of reach without their breath; whatever goes
 *  wrong there costs nothing. The second takes him as he comes; the crown behind it stands as high. The third has two good answers: let go early he gets on; from the very top he comes up on the dead top over the valley, and there is the find */
const TREES: readonly Wave[] = [
  { air: 500, deep: 490, up: -20, crown: { flat: [110, 80], breath: 400, land: true, rest: true } }, { air: 560, deep: 480, up: 200, crown: { flat: [80, 60] } },
  { air: 450, deep: 380, up: -50, crown: { flat: [110, 80], breath: 400 } }, { air: 560, deep: 430, up: 250, crown: { flat: [110, 60], breath: 400 } },
  { air: 600, deep: 450, up: 120, crown: { flat: [110, 130], mast: [-230, 270], holds: 'w8_pocket' } },
];
/** SHE TURNS OVER (swoopTurns.ts): she alone, seen for a whole turn from the crest before; and once more, with the small ones on the crown after her, who roll over when she does. The crowns after her stand so high that whoever only holds on after her throw comes down short, and whoever lets go once, early or late, gets over */
const HER: NonNullable<Wave['crown']> = { flat: [126, 126], land: true, rest: true, turns: true, spring: 480 };
/** her two crowns, the high one between them, and the small ones: in the whole flight as here */
const SHE_TURNS: readonly Wave[] = [
  { air: 370, deep: 400, up: -60, warm: 0.3, crown: HER }, { ...HIGH, air: 640, up: 240, crown: { flat: [60, 60] } },
  { air: 400, deep: 380, up: -120, crown: HER }, { air: 640, deep: 440, up: 240, crown: { flat: [170, 216], land: true, sleepers: [10, 54, 98, 142, 186], rolls: true, spring: 480 } },
];
const TURNS: readonly Wave[] = [...SHE_TURNS, { ...HIGH, up: 200, crown: { flat: [100, 90], land: true, rest: true } }];
const WHOLE: readonly Wave[] = [
  // (a little warm air rises here for everybody, while he learns: the lead, 12-24, after a hand 0.3 s late that lost 22 in 152 s)
  { ...SIX[0], deep: 450, warm: 0.3 }, { ...SIX[1], air: 470, warm: 0.3 }, { ...FAMILY, warm: 0.3 }, { ...HIGH, warm: 0.3 },
  // sleepers at the bottom of the dips: up again over their heads, on the warm air that rises from them. By the first crown the bough throws him to a window is lit
  { air: 420, deep: 345, up: -20, nest: [-20, 24], basin: 80, warm: 0.7, crown: { flat: [50, 64] } }, { air: 440, deep: 460, up: -40, warm: 0.3, crown: { flat: [46, 54] } },
  { air: 440, deep: 360, up: -20, nest: [0], basin: 80, warm: 0.7, crown: { flat: [76, 60] } },
  // up on a warm breath, three times
  ...TREES,
  // a bed between two families
  { air: 420, deep: 360, up: -130, crown: { flat: [170, 300], land: true, sleepers: [-140, -94, 168, 214, 260], spring: 260 } },
  // she who turns over, twice, and the small ones after her: she is what throws him up to the highest crowns
  // (the bough before her throws him over the second family, and no further: who only holds on does not reach her)
  { ...SHE_TURNS[0], air: 460, deep: 450, up: 0 }, ...SHE_TURNS.slice(1),
  // THE QUIET PLACE, the highest crown of all, the window near; and only then the second shadow
  { ...HIGH, up: 200, crown: { flat: [100, 50], land: true, rest: true, quiet: true } },
  // the second shadow: a long one, two short ones, a little warm air in each: who follows it misses nothing
  { air: 580, deep: 500, up: -40, warm: 0.35, crown: { flat: [70, 50] } }, { air: 400, deep: 380, up: -70, warm: 0.35, crown: { flat: [44, 60] } },
  // THREE MORE, and over each she does what she has not done yet, and he after her (swoopHer.ts; the lead, 12-25): she combs the treetops, petals fly; she turns over once; she comes beside him for one breath,
  // over a long glide down, and is gone. The last one he flies alone
  { air: 640, deep: 610, up: -20, warm: 0.35, her: 'combs', crown: { flat: [70, 60] } }, { air: 550, deep: 460, up: -50, warm: 0.35, her: 'rolls', crown: { flat: [60, 60] } }, { air: 560, deep: 520, up: -360, warm: 0.7, her: 'beside', crown: { flat: [130, 600] } },
  { air: 400, deep: 350, up: -65, warm: 0.35, crown: { flat: [90, 70], land: true, rest: true, spring: 35 } },
  // the longest fall, one low bough, nine asleep, room for one
  { air: 145, deep: 30, up: -470, crown: { flat: [150, 436], land: true, sleepers: [-124, -76, 128, 174, 220, 266, 312, 358, 404], small: 128 } },
];
/** THE PETALS of the valleys, laid on the waves of the level (swoopPetals.ts): one where nearly every hand goes down, one deep, for who dares; in the first two one on the way up as well, so that the three show the
 *  whole of it; over a nest and behind the throws where the hands were seen to go (tools/inspect/swoopHands.ts, 80 flights: 90 in 100 come by the upper one). None over the last bed */
const DOWN = [-80, 260] as const, DEEP = [10, 120] as const, UP = [150, 330] as const, OTHER: Readonly<Record<number, ReadonlyArray<readonly [number, number]>>> = { 4: [[-140, 240]], 6: [[-140, 235]], 14: [[60, 290]], 15: [[40, 250]], 17: [[80, 290]], 19: [[-20, 220]], 22: [[20, 300]] };
const withPetals = (waves: readonly Wave[]): readonly Wave[] => waves.map((w, i) => (i === waves.length - 1 ? w : { ...w, petals: OTHER[i] ?? (i < 2 ? [DOWN, DEEP, UP] : [DOWN, DEEP]) }));
/** THE WAY ON: he takes the leaf at the brink, and the first step down is over solid ground, higher than he likes. Two sleep down there, where he falls who lets go: who holds sails over them and comes down
 *  like a feather, who falls on them sees one eye open and is told how to land, and it costs him nothing (the lead, 12-25: "taught once early") */
const STEP: Wave = { air: 150, deep: 30, up: -300, crown: { flat: [150, 420], land: true, sleepers: [-98, -52], learns: true } };
const ROWS: Readonly<Record<SwoopWay, readonly Wave[]>> = { turns: TURNS, whole: WHOLE, painted: [STEP, ...withPetals(WHOLE)], level: [STEP, ...withPetals(WHOLE)], breath: [{ air: 470, deep: 420, up: -40, crown: { flat: [70, 60] } }, ...TREES, { air: 460, deep: 380, up: -60, crown: { flat: [90, 90] } }], six: SIX, on: [SIX, SIX, SIX, SIX].flat(), land: [FAMILY, HIGH, { ...FAMILY, air: 520, deep: 520, up: -40 }] };
/** the foot of the wood: so far on past the last bed and under it, out of every picture from up there; and the petals on the way to its door, from where he comes out (px) */
const FOOT = { on: 740, down: 800, petals: [200, 420] } as const;
const NIGHT = { shadow: 9 + TREES.length + SHE_TURNS.length, window: 4, hill: 60 } as const;
/** he walks in over so much plain ground, unbroken (px): Worlds 8 to 10's safe start (safeStart.test.ts asks 1,300); petals on it, so far before the brink and so much higher than on any floor: the second hangs a hop high, or there were 5.4 s with nothing to do */
export const SAFE_WALK = 1310, WALK_PETALS = [[1000, 0], [620, 72]] as const;
/** EASY: more warm air out of every valley, from the first try; and the valleys he only flies over a little narrower, by this share (the lead, 12-25: "felt like Normal" is a fault). None narrower than a swing
 *  needs, nor after a breath or a high throw than so long a drop needs (px; swoop.ts swoopFaults); and not where he comes down on a bed: less air there is less time, and a slow hand lost more so, not less
 *  (0.82 tries a flight against 0.33; hands.txt). Nor behind the quiet place: the second shadow's way was laid for those, and who followed her there fell. Everything else is the same flight */
const EASY = 0.85, NARROW = { by: 0.92, least: 370, long: 525 } as const;
const narrow = (waves: readonly Wave[]): readonly Wave[] => waves.map((w, i) => { if (waves.slice(0, i).some((q) => q.crown?.quiet)) return w; const a = waves[i - 1]?.crown, least = a?.breath || (a?.spring ?? 0) > 400 ? NARROW.long : NARROW.least; return w.air <= least || w.crown?.land ? w : { ...w, air: Math.max(least, Math.round(w.air * NARROW.by)) }; });
/** (on Easy the air bears him higher through every valley: so much higher hang its petals, the deep ones most, or he has fewer there than on Normal) */
const higher = (waves: readonly Wave[]): readonly Wave[] => waves.map((w) => (w.petals ? { ...w, petals: w.petals.map(([x, up]) => [x + 20, up + (up < 200 ? EASIER.deep : EASIER.up)] as const) } : w)), EASIER = { up: 70, deep: 135 } as const;
export function swoopRow(what: SwoopWay = 'six', s: Setting = 'normal'): SwoopRow {
  const row: SwoopRow = { x: X, y: Y, waves: s === 'easy' ? higher(narrow(ROWS[what])) : ROWS[what], ...(s === 'easy' ? { warm: EASY } : {}) };
  if (what === 'whole') return { ...row, ...NIGHT };
  if (what !== 'level' && what !== 'painted') return row;
  // (one wave more, before the others; and the foot of the wood, far under the last bed and well past the hill behind it)
  const all: SwoopRow = { ...row, ...NIGHT, shadow: NIGHT.shadow + 1, window: NIGHT.window + 1, first: { spring: 20 }, walk: true, woods: [[5, 'fan'], [9, 'roof'], [16, 'needle']] }, c = crestsOf(all), end = c[c.length - 1];
  return { ...all, foot: { x: end.x + end.flat[1] + FOOT.on, y: end.y + FOOT.down } };
}
export function swoopToyLayout(s: Setting, what: SwoopWay = 'whole'): DirectLayout {
  const row = swoopRow(what, s), c = crestsOf(row), end = c[c.length - 1], foot = row.foot, low = Math.max(foot?.y ?? -Infinity, ...c.map((q) => q.y)), width = (foot?.x ?? end.x + end.flat[1]) + 1100;
  // (painted, the wood itself is the floor, swoopArt.ts draws it: no block of World 8's ground under the leaves, with its roots and flowers sticking out of them)
  return {
    width, height: low + 1500, spawn: { x: row.walk ? X + 20 - SAFE_WALK : X - 30, floor: Y }, exit: foot ? { x: foot.x + 640, floor: foot.y } : { x: end.x + end.flat[1] + 320, floor: end.y },
    ...(row.hill && !foot ? { endsSelf: true as const } : {}),
    // (treetops, and the dark foot of a wood: nothing of World 8's glows or grows there)
    grows: [],
    // (A PLAIN GRAY SKETCH: nothing goes to Matt with a stand-in on a painted ground; 'painted' is the workshop's)
    ...(what === 'painted' ? {} : { gray: 'night' as const }),
    // (he walks in on the level leaves themselves: what he stands on is seen, and nothing stops him, READ-1 and the lead, 12-25. And on the ground she keeps her word)
    beats: [{ name: 'over the treetops', x0: 0, x1: width, lessonsWait: true, ...(foot ? { says: [{ x: foot.x - 40, text: SWOOP_WORDS.ground, story: 'Dot' as const }] } : {}), floors: [...[{ x0: 0, x1: X + 20, y: Y, style: 'moss_stone' as const }, { x0: end.x - end.flat[0] + 8, x1: foot ? end.x + end.flat[1] + 60 : width, y: end.y, style: 'moss_stone' as const }].map((f) => (what === 'painted' ? { ...f, kit: true as const } : f)), ...(foot ? [{ x0: foot.x - 900, x1: width, y: foot.y, style: 'moss_stone' as const }] : [])], ...(row.walk ? { petals: [...WALK_PETALS.map(([on, up]) => ({ x: X - on, floor: Y - up, n: 1 })), ...(foot ? FOOT.petals.map((q) => ({ x: foot.x + q, floor: foot.y, n: 1 })) : [])] } : {}), swoop: row }],
  };
}
