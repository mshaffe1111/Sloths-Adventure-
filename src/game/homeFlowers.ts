/**
 * homeFlowers — HOME BY THE FLOWERS HE DID NOT PICK (World 8's 8-4, a gray toy; DIRECT-68). Out with a jar of seven lights, back without one.
 *
 *   OUT    the lights in his jar nod off one by one. A hop into a flower and all seven are awake again, and THAT FLOWER IS SHUT FROM NOW ON. On every stretch two stand in sight and one is
 *          enough: one low, a plain hop; one high, both his jumps. And one nobody can reach.
 *   A DEAD END first (`turns`): a trunk, a flower before it; he takes it, turns, and what he took is dark on the way back. Seconds, and nothing to lose.
 *   BED    at the firefly tree the lights go up to bed. The jar is empty.
 *   HOME   THE FLOWERS HE LEFT ARE THE ROAD: a low one he left bends down as he comes, he steps on it, and it throws him up on the head of a tall one. That one bows under him: a flick
 *          then, and it throws him on to the next, in one rhythm, home. No flick, and it lets him down on the bough under it, one storey and no more; the next tall one bends down and takes him up again.
 *   WHAT HE FETCHED IS NEVER HELD AGAINST HIM (READ-2's cold play and the lead, 12-25: he had drunk from the low ones, found those very ones asleep, and went out in the dark for having played well): as the
 *          way home begins every flower that carries him is awake again, far out of his sight; lights fly to them out of the tree. The others he took stay dark, and cost him nothing; whoever left
 *          the low ones before the quiet place is thrown to the find.
 *
 * THE FIRST RIDE IS ALWAYS THERE (W8-PITCH-1, 12-24): as his jar is empty one light flies back from the tree and lights the nearest low one, whatever he took; so he is shown what one he left is.
 * On the third head he is thrown straight up and caught again before he goes on: one, two, three-three, four.
 * His breath goes in the dark and comes back whole in any light; he can hold it from one light nobody can take to the next.
 * The rule alone, plain and pure; pieces/homeFlowersPiece.ts runs and draws it. It names no stage and no x.
 */
export const HOME = {
  /** lights in his jar; one nods off every so many seconds (Easy) */
  lights: 7, nods: 0.9, nodsEasy: 1.1,
  /** a flower's head hangs so high over its floor (px): over a runner, in a hopper's way; only by both his jumps; by none. Touched this near his chest */
  head: { low: 134, high: 200, old: 300 }, touch: 46, chest: 40,
  /** a high one leans over to him who leaps for it, so far to either side (px): early or late, his second flick has it */
  lean: 110,
  /** the light a flower throws on the ground, to each side, the one nobody can reach, and the tree's (px): in it he breathes */
  pool: 160, oldPool: 240, bedPool: 220,
  /** how long he can go in the dark (s; Easy), and how fast it comes back in the light (shares a second) */
  breath: 6, breathEasy: 7, back: 4,
  /** out, with every light asleep, so long before the dark shuts (s) */
  out: 1.8,
  /** NOBODY IS CAUGHT IN THE AIR (READ-2, 12-25: a hand's breadth from the next light): the dark waits for his landing, and so much longer on his feet (s); and so long before it comes his light flickers (s) */
  lands: 0.25, warns: 1.3,
  /** both his jumps lift him so high (px, measured: homeFlowersPiece.test.ts) */
  leaps: 169,
  /** a low one throws him when he is this near its foot (px: anywhere on its petals; at 30 he stood in them and was not taken, READ-2, 12-25); a throw takes so long at the least, and so much more for every px (s) */
  near: 46, lift: 0.6, throw: 0.34, perPx: 0.0006,
  /** the picture opens for a head no further on than this (px) */
  shows: 400,
  /** the ring closes on the head he flies to, so long before he lands (s) */
  rings: 0.45,
  /** where a flower let him down, his breath only begins to go so far from there (px) */
  stays: 90,
  /** (each: from the tree, and from the jar in his hand as he turns round at a dead end, where the way is short) the first light comes down to him and round before his face, so long, and is at the nearest low flower so long after it set out, or before he comes this near (s; s; px); and the third head of a road, if it has more than three, throws him straight up first, so long and so high (s; px) */
  greets: [1.1, 0.4], first1: [2, 1], sooner: [260, 110], up2: 0.5, high2: 120,
  /** THE COLD ONE IN THE DARK: so long beside it, and it is warm (s); this near (px); slower than this he sits, a thumb that only rests on the glass too (px/s); and over its arch he floats, slower still (2.6, and a look of 3 s from its top: the ordinary player's 125 s, stageQuality.test.ts) */
  warms: 3, beside: 90, still: 25, arch: 2.6,
  /** in the dark half he floats: every throw takes so many times as long */
  floats: 1.25,
  /** and every head there has so much more patience: in the dark he looks first and flicks then (s) */
  patient: 0.3,
  /** set down in the great flower he sinks into it so long (s) */
  sinks: 1,
  /** THE BEAT: he sits on a tall one's head so long, and a flick in that time throws him on (s; Easy; any fresh touch is one, from the moment it comes down); on the first head of a road, where the rhythm begins, so much longer; one that came so long before he landed counts too */
  sit: 0.5, sitEasy: 0.72, first: 0.4, early: 0.16, spring: 0.07,
  /** and in the black, with nothing but his breath to see by, he feels his way: so much slower (px/s) */
  feels: 70,
  /** the lights going up to bed (s); the dark shutting over him (s); how fast he runs (px/s) */
  bed: 2.2, shuts: 0.45, run: 270,
  /** a dead end is for learning: the last light never sleeps there, and by its trunk, this near (px), none does */
  rests: 330,
  /** home is anywhere before the gate, between its posts or a step beside them (px from its middle: it is 176 wide. READ-2, 12-25: at 24 he stood in front of its post for twelve seconds) */
  gate: 105,
  
  /** the picture's edge glows for a light no further past it than this (px) */
  gleam: 330,
} as const;

export interface Place { x: number; floor: number }
/** a head of the road home: its x and its height, the bough `under` it, and which flower it is, if it is one of the row's own (taken, it is passed over) */
export interface Pad extends Place { under: number; of?: number; /** it throws him straight up first, and catches him: two flicks */ twice?: true; /** it keeps him so long at the least, whatever he does: the top of an arch, to look (s) */ holds?: number }
/** `road`: the heads a low one throws him to, one after the other, and `down`, the ground at their end (the next low one's foot, or the door's bough); `up`: its own height over the floor, unset by its kind */
export interface Flower extends Place { kind: 'low' | 'high' | 'old'; up?: number; road?: readonly Pad[]; down?: Place; /** A COLD ONE: it has no light of its own, and stands shut. On the way out a hop into it lays one of his in it, the sleepiest: his jar is one light poorer from then on, and it will carry him home */ cold?: true; /** THE COLD ONE IN THE DARK (12-25; first he gives a light, then himself): shut and gray on the way out, and nothing there can wake it. On the way home, with no light left to give, he sits still beside it till it is warm; then it opens and throws him over its whole road, slowly, and lets him down nowhere on the way */ sits?: true; /** THE FIND: he has never taken these himself, and the last head throws him higher, on to a bough no jump reaches */ find?: { left: readonly number[]; to: Place } }
/** THE STILL WATER under the road: so far below its lowest bough (px) */
const WATER_UNDER = 150;
/** how wide the wood is painted, to each side of its middle (px): a trunk he climbs, and the slim trees under his landings (homeFlowersArt.ts `post`, `slim`) */
export const WOOD = { climbed: 44, slim: 20 } as const;
export const waterOf = (r: HomeRow): number => Math.max(...r.flowers.map((q) => q.floor), r.door.floor, r.bed.floor) + WATER_UNDER;
/** every upright piece of wood of these roads, as it is painted: what tools/engine/heldUp.ts takes as holding a bough. The trunks he climbs are the stage's climbs */
export const woodOf = (rows: readonly HomeRow[], climbs: ReadonlyArray<{ x: number; topY: number; bottomY?: number }>): Array<{ x0: number; x1: number; top: number; foot: number }> => [
  ...climbs.map((v) => ({ x0: v.x - WOOD.climbed, x1: v.x + WOOD.climbed, top: v.topY, foot: v.bottomY ?? v.topY })),
  ...rows.flatMap((r) => (r.posts ?? []).map((q) => ({ x0: q.x - WOOD.slim, x1: q.x + WOOD.slim, top: q.top, foot: waterOf(r) })))];
/** a walk out and back along one road: the door it begins and ends at, its flowers in the order of the way out, where the lights sleep, who sleeps on the road, and how many lights are awake as he sets out */
export interface HomeRow { id: string; /** THE SLIM TREES that hold his landings high over the wood: the middle of each, and the underside of its bough; its foot is in the water (waterOf) */ posts?: ReadonlyArray<{ x: number; top: number }>; door: Place; flowers: readonly Flower[]; bed: Place; /** where, on the way out, he sees the great tree far off over the wood, once */ afar?: Place; awake?: number; /** A DEAD END: a trunk, no tree to go to bed in; the flower at its end taken, he turns round, his jar still in his hand (`bed` is only where it ends) */ turns?: true; /** THE DARK HALF: it begins at `bed`, a great flower and no tree, on the way home, with these already taken; the light round him is spent, and up there only the flower under him and the next one glow */ dark?: { took: readonly number[] }; /** THE GATE'S LAMP: so far from the door no light falls asleep (px; unset: a step) */ /** THE TREE HE CLIMBS: its foot; `bed` is the bough up in its crown (unset: he puts them to bed from the ground) */ foot?: Place; lamp?: number; /** and where Flicker waits for him in it, one after the other, before it goes back to the gate */ leads?: readonly Place[]; /** THE QUIET PLACE on the way home: a great flower; from there on it is the dark half */ quiet?: Place }
export type HomePhase = 'before' | 'out' | 'bed' | 'home' | 'done';
export type HomeEvent = 'nods' | 'wakes' | 'last' | 'bed' | 'empty' | 'turns' | 'lit' | 'flies' | 'first' | 'lifts' | 'again' | 'lands' | 'throws' | 'misses' | 'down' | 'dark' | 'shut' | 'back' | 'home' | 'quiet' | 'deep' | 'gives' | 'warms';

export interface HomeRun {
  phase: HomePhase;
  /** lights awake in the jar; how long since the last nodded off (s) */
  awake: number; nod: number;
  /** which flowers he has taken; into which a light came down (the flower's number each); how far each bows now (0..1) */
  taken: boolean[]; bows: number[];
  /** 0..1: his breath of light on the way home, and out once the last light sleeps */
  breath: number;
  /** his breath all gone: so long on his feet since (s) */
  over: number;
  /** the light he stands in or was last in (a flower's number, flowers.length the bed, -2 the door) */
  last: number; inLight: boolean;
  /** the flower that is lifting him (-1 none), how long already (s), and from where */
  lift: number; liftT: number; from: Place;
  /** and on its road: to which head he flies or on which he sits (-1: on to the ground), whether he sits, since when he has flicked (s), and how many beats he has made and missed */
  pad: number; sits: boolean; /** whose road he was let down from, and off which head: the ones after it bend down to him (-1 none) */ open: number; off: number; flick: number; to: Place; /** he has been thrown up by this head already */ caught: boolean; beats: number; missed: number;
  /** how often the dark has shut or he has fallen, out and home; how often in a row from the same light; how often he ran into somebody, was lifted; the shutting under way (s, NaN: not) */
  /** how slow his flights are (1, or HOME.floats) */
  slow: number;
  /** every head waits for him as long as those in the dark half do (a whole level: one patience from the gate to the gate) */
  calm: boolean;
  /** he is in the dark half, and since when (s); which flowers he has taken himself, whatever has woken since */
  /** the light he was last put back to, and how often running */
  there: { last: number; n: number };
  /** how warm the one is he sits with (0..1): it only grows */
  warm: number;
  /** into which cold ones he has laid a light */
  given: number[];
  deep: boolean; deepT: number; took: boolean[];
  lost: [number, number]; lifts: number; shutT: number;
  /** held in the great flower he sinks into (s left) */
  held: number;
  /** how far from the door he has come (px) */
  far: number;
  /** the first light on its way from the tree: how long already (s; NaN not), and to which flower; the floor he last stood on; where a ride let him down, if he has been in no light since */
  firstT: number; firstTo: number; stood: number; mark: Place | null;
  t: number; bedT: number; homeAt: number;
}
export const newHome = (r: HomeRow): HomeRun => ({ phase: 'before', awake: r.dark ? 0 : r.awake ?? HOME.lights, nod: 0, warm: 0, taken: r.flowers.map((f, i) => !!f.cold || !!f.sits || !!r.dark?.took.includes(i)), bows: r.flowers.map(() => 0), breath: 1, over: 0, far: 0, last: -2, inLight: true, lift: -1, liftT: 0, from: r.door, pad: -1, sits: false, open: -1, off: -1, flick: 9, to: r.door, caught: false, beats: 0, missed: 0, slow: r.dark ? HOME.floats : 1, calm: !!r.dark || !!r.quiet, deep: !!r.dark, deepT: 0, took: r.flowers.map(() => false), given: [], there: { last: NaN, n: 0 }, lost: [0, 0], lifts: 0, shutT: NaN, held: 0, firstT: NaN, firstTo: -1, stood: r.door.floor, mark: null, t: 0, bedT: 0, homeAt: NaN });

export interface Hero { x: number; y: number; grounded: boolean; vx?: number }
export const dirOf = (r: HomeRow): 1 | -1 => (r.bed.x > r.door.x ? 1 : -1);
/** a flower's head, hanging over its place */
export const headOf = (p: Flower): Place => ({ x: p.x, floor: p.floor - (p.up ?? HOME.head[p.kind]) });
/** how far a head leans over to him now (px) */
export const leanOf = (h: Hero, p: Flower): number => (p.kind === 'high' && !h.grounded && Math.abs(h.x - p.x) < 220 && h.y < p.floor + 60 && h.y > p.floor - 380 ? Math.max(-HOME.lean, Math.min(HOME.lean, h.x - p.x)) : 0);
/** he has hopped into it */
export const touches = (h: Hero, p: Flower): boolean => !h.grounded && Math.hypot(h.x - p.x - leanOf(h, p), h.y - HOME.chest - headOf(p).floor) < HOME.touch;
/** A COLD ONE HE COMES TO (its number, -1 none): from so far off his lights are all eyes for it, and none nods off till he is past it (px before it, px past it) */
export const COLD = { from: 520, past: 130 } as const;
export const coldBy = (r: HomeRow, s: Pick<HomeRun, 'phase' | 'taken'>, h: Hero): number => (s.phase !== 'out' ? -1 : r.flowers.findIndex((p, i) => { const d = (p.x - h.x) * dirOf(r); return !!p.cold && s.taken[i] && d < COLD.from && d > -COLD.past && Math.abs(h.y - p.floor) < 300; }));
/** how many lights his jar holds now */
export const jarOf = (r: HomeRow, s: Pick<HomeRun, 'given'>): number => (r.awake ?? HOME.lights) - s.given.length;
/** how long they take to bed (s): up in the crown, one by one */
/**
 * LIGHTS OUT, at the great tree (s): his lights are up in the crown by `up`; from `stirs` on the whole tree answers them, light after light, outward from his, till `all`; then from `out` on they go out, one by
 * one, from the top down as windows do at bedtime, his own the last, dark by `dark`; and at `ends` the first comes down to him and it is homeward (the lead, 12-26: a few seconds more by a thing to look at; no longer than this: he watches, and has nothing else to do, handMadePace.test.ts)
 */
export const BED = { up: 3.6, stirs: 2.3, all: 4.2, out: 4.6, dark: 7.3, ends: 7.6 } as const;
export const bedOf = (r: HomeRow): number => (r.foot ? BED.ends : HOME.bed);
/** his breath, whole, in the dark (s) */
export const breathOf = (easy: boolean): number => (easy ? HOME.breathEasy : HOME.breath);
/** the cold one in the dark he is beside, on his feet (its number, -1 none) */
export const besideCold = (r: HomeRow, s: Pick<HomeRun, 'phase' | 'taken' | 'lift'>, h: Hero): number => (s.phase !== 'home' || s.lift >= 0 || !h.grounded ? -1 : r.flowers.findIndex((p, i) => !!p.sits && s.taken[i] && Math.abs(h.x - p.x) < HOME.beside && Math.abs(h.y - p.floor) < 20));
/** the light he stands in on the way home: a flower's number, flowers.length the bed, -2 the door, -3 the quiet place, -1 none */
export function lightAt(r: HomeRow, s: HomeRun, h: Hero): number {
  const near = (p: Place, d: number) => Math.abs(h.x - p.x) <= d && h.y < p.floor + 140 && h.y > p.floor - 320;
  if (near(r.door, HOME.pool)) return -2;
  if (!r.turns && (near(r.bed, HOME.bedPool) || (r.foot && Math.abs(h.x - r.foot.x) <= HOME.bedPool && h.y < r.foot.floor + 140))) return r.flowers.length; // (all the way up the tree: hanging on its trunk he breathes)
  if (r.quiet && s.phase === 'home' && near(r.quiet, HOME.bedPool)) return -3;
  return r.flowers.findIndex((p, i) => !s.taken[i] && near(p, p.kind === 'old' ? HOME.oldPool : HOME.pool));
}
/** the next light the way he goes that is still awake: out, the next flower or the bed; home, the last he left or the door */
export function nextLight(r: HomeRow, s: HomeRun, x: number): Place | null {
  const way = dirOf(r) * (s.phase === 'home' ? -1 : 1);
  return [...r.flowers.filter((_, i) => !s.taken[i]), ...(s.phase === 'home' ? [r.door, ...(r.quiet ? [r.quiet] : [])] : r.turns ? [] : [r.bed])].filter((p) => (p.x - x) * way > 40).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0] ?? null;
}
/** THE WAY OF THE LAST PICTURE, from the door back along his road to its end: at the road's own height from flower to flower, and only at the tree's foot up to the crown (the middle of the picture) */
export function roadBack(r: HomeRow, taken: readonly boolean[] = []): Array<[number, number]> {
  const dir = dirOf(r), low = r.flowers.filter((p) => !r.foot || p.floor > r.foot.floor - 100).sort((a, b) => (a.x - b.x) * dir), arch = r.flowers.find((p, i) => p.sits && taken[i] === false), over = arch?.road ?? [], from = Math.min(...over.map((q) => (q.x - r.door.x) * dir)), to = arch ? (arch.x - r.door.x) * dir : 0;
  // (over the arch, if he has woken it: from head to head)
  const way: Array<[number, number]> = [...[...over].sort((a, b) => (a.x - b.x) * dir).map((q): [number, number] => [q.x, Math.min(q.floor + 60, r.door.floor - 130)]), ...low.filter((p) => !arch || (p.x - r.door.x) * dir < from || (p.x - r.door.x) * dir >= to).map((p): [number, number] => [p.x, p.floor - 130])];
  return r.foot ? [...way, [r.bed.x, r.foot.floor - 130], [r.bed.x, r.bed.floor - 110]] : way;
}
/** where the dark puts him back: at the last light he had; out, a step before the last flower he passed */
export const backTo = (r: HomeRow, s: HomeRun): Place => {
  if (s.phase === 'home' && s.mark) return s.mark;
  if (s.last === -3) return r.quiet!;
  // (on the way in: the last of Flicker's lights he passed, never all the way to the door)
  if (s.last < 0) { const led = (r.leads ?? []).filter((q) => (q.x - r.door.x) * dirOf(r) <= s.far).at(-1); return led ?? { x: r.door.x + dirOf(r) * 50, floor: r.door.floor }; }
  const p = s.last >= r.flowers.length ? r.bed : r.flowers[s.last];
  return s.phase === 'home' ? p : { x: p.x - (s.last < r.flowers.length && r.flowers[s.last].kind === 'high' ? 0 : dirOf(r) * 60), floor: p.floor };
};
/** AS THE WAY HOME BEGINS every flower that carries him, and that he took, is awake again (the one the first light flies to he sees wake: sendFirst) */
function awaken(r: HomeRow, s: HomeRun, say: (e: HomeEvent, i: number) => void): void { r.flowers.forEach((p, i) => { if (p.road && !p.cold && !p.sits && s.taken[i] && i !== s.firstTo) { s.taken[i] = false; say('back', i); } }); }
/** NOBODY LOSES MUCH MORE THAN THREE AT ONE PLACE WITHOUT HELP (the lead, 12-24): after the third the light there lasts half a second longer each time, up to double (`whole`, s) */
export const longer = (s: Pick<HomeRun, 'there' | 'last'>, whole: number): number => (s.there.last === s.last ? Math.min(whole, Math.max(0, s.there.n - 2) * 0.5) : 0);
/** he has fallen, or the dark has shut: it cost a try */
/** it goes (`secs` for all of it), and when it is gone and he stands, so long, the dark shuts; true as it begins to */
function goes(s: HomeRun, dt: number, secs: number, h: Hero): boolean { s.breath = Math.max(0, s.breath - dt / secs); s.over = s.breath > 0 ? 0 : s.over + (h.grounded ? dt : 0); return s.over >= HOME.lands; }
/** in a light it comes back */
function breathes(s: HomeRun, dt: number) { s.breath = Math.min(1, s.breath + dt * HOME.back); s.over = 0; }
/** how long his light still lasts, the last of the jar asleep (s; Infinity: long enough) */
export const lasts = (r: HomeRow, s: HomeRun, easy: boolean): number => (s.awake > 0 || s.breath >= 1 || s.lift >= 0 || (s.phase !== 'out' && s.phase !== 'home') ? Infinity : s.breath * (s.phase === 'out' ? darkOf(r, s) : breathOf(easy) + longer(s, breathOf(easy))));
/** out: from the last light asleep to the dark (s) */
const darkOf = (r: HomeRow, s: HomeRun): number => HOME.out + longer(s, jarOf(r, s) * HOME.nods + HOME.out);
export function lose(r: HomeRow, s: HomeRun): void {
  s.breath = 1; s.over = 0; s.held = 0; s.lift = -1;
  s.there = { last: s.last, n: s.there.last === s.last ? s.there.n + 1 : 1 };
  if (s.phase !== 'home') { s.lost[0]++; s.awake = jarOf(r, s); s.nod = 0; return; }
  s.lost[1]++;
  // (put back right under a tall one that would bend, he goes on to the one after it: nothing takes him up by itself)
  if (s.open >= 0) s.off = Math.max(s.off, r.flowers[s.open].road!.findIndex((q) => q.of !== undefined && q.of === s.last));
}
/** how long a throw takes (s) */
export const flight = (s: Pick<HomeRun, 'from' | 'to' | 'pad' | 'slow'>): number => s.slow * (s.to.x === s.from.x && s.pad >= 0 ? HOME.up2 : (s.pad === 0 ? HOME.lift : HOME.throw) + Math.abs(s.to.x - s.from.x) * HOME.perPx + Math.max(0, Math.abs(s.to.floor - s.from.floor) - 200) * HOME.perPx);
/** where he is now, thrown or sitting: over in an arc; on a head, down with it and up again */
export function liftAt(s: Pick<HomeRun, 'from' | 'to' | 'pad' | 'slow' | 'calm' | 'sits' | 'liftT'>, easy: boolean): Place {
  if (s.sits) return { x: s.to.x, floor: s.to.floor + bowOf(s, easy) };
  const u = Math.max(0, Math.min(1, s.liftT / flight(s))), high = s.to.x === s.from.x && s.pad >= 0 ? HOME.high2 : 60 + Math.abs(s.to.x - s.from.x) * 0.12;
  return { x: s.from.x + (s.to.x - s.from.x) * u, floor: s.from.floor + (s.to.floor - s.from.floor) * u - 4 * u * (1 - u) * high };
}
/** how long he may sit on this head (s) */
export const sitOf = (s: Pick<HomeRun, 'pad' | 'calm'>, easy: boolean): number => (easy ? HOME.sitEasy : HOME.sit) + (s.pad === 0 ? HOME.first : s.calm ? HOME.patient : 0);
/** how far a head is bowed under him (px) */
export const bowOf = (s: Pick<HomeRun, 'liftT' | 'pad' | 'calm'>, easy: boolean): number => 34 * Math.sin(Math.min(1, s.liftT / sitOf(s, easy)) * Math.PI * 0.6);
/** where he is thrown next from the head he sits on, or the first of the road if he is only just lifted: the head, or the ground at the road's end */
export function aheadOf(r: HomeRow, s: Pick<HomeRun, 'lift' | 'pad' | 'taken' | 'took'>, k = s.pad): { n: number; to: Place } {
  const f = r.flowers[s.lift], road = f.road!;
  let n = k + 1; while (n < road.length && road[n].of !== undefined && s.taken[road[n].of!]) n++;
  return n < road.length ? { n, to: { x: road[n].x, floor: road[n].floor } } : { n: -1, to: f.find?.left.every((i) => !s.took[i]) ? f.find.to : f.down! };
}
/** on to the next head of flower i's road after head k that is still there; the last of them throws him down to the ground at the road's end */
function throwOn(r: HomeRow, s: HomeRun, k: number, at: Place): void {
  const a = aheadOf(r, s, k);
  s.from = at; s.liftT = 0; s.sits = false; s.flick = 9; s.pad = a.n; s.to = a.to; s.open = -1; s.caught = false;
}
function ride(r: HomeRow, s: HomeRun, dt: number, flick: boolean, easy: boolean, say: (e: HomeEvent, i: number) => void): void {
  s.liftT += dt; s.breath = 1; s.flick = flick ? 0 : s.flick + dt;
  if (!s.sits) {
    if (s.liftT < flight(s)) return;
    if (s.pad < 0) { if (r.flowers[s.lift].sits) s.slow = HOME.floats; s.lift = -1; s.mark = { ...s.to }; if (r.quiet && s.to.x === r.quiet.x) s.held = HOME.sinks; say('down', 0); return; }
    s.sits = true; s.liftT = 0; say('lands', s.pad); return;
  }
  const over = r.flowers[s.lift].sits, holds = r.flowers[s.lift].road![s.pad].holds ?? 0;
  if (s.flick <= s.liftT + HOME.early && s.liftT >= Math.max(HOME.spring, holds)) {
    const k = s.pad, q = r.flowers[s.lift].road![k]; s.beats++;
    if (q.twice && !s.caught) { s.caught = true; s.from = liftAt(s, easy); s.to = { x: q.x, floor: q.floor }; s.liftT = 0; s.sits = false; s.flick = 9; say('again', k); return; }
    throwOn(r, s, k, liftAt(s, easy)); say('throws', k); return; }
  // (the arch goes on by itself: nobody is let down from up there)
  if (over && s.liftT >= Math.max(holds, sitOf(s, easy))) { const k = s.pad; throwOn(r, s, k, liftAt(s, easy)); say('throws', k); return; }
  if (over) return;
  // (no flick: it lets him down on the bough under it)
  if (s.liftT >= sitOf(s, easy)) { const p = r.flowers[s.lift].road![s.pad]; s.missed++; s.open = s.lift; s.off = s.pad; s.from = liftAt(s, easy); s.to = { x: p.x, floor: p.under }; s.pad = -1; s.sits = false; s.liftT = 0; say('misses', 0); }
}

/** THE FIRST RIDE IS ALWAYS THERE: one light sets out for the nearest flower that gives one. (At a dead end only if he has taken it: there it comes out of the jar in his hand) */
function sendFirst(r: HomeRow, s: HomeRun, say: (e: HomeEvent, i: number) => void): void {
  const to = r.flowers.map((p, i) => ({ i, d: Math.abs(p.x - r.bed.x) })).filter((q) => r.flowers[q.i].road).sort((a, b) => a.d - b.d)[0]?.i ?? -1;
  if (to < 0 || (r.turns && !s.taken[to])) return;
  if (r.turns) s.awake = Math.max(1, s.awake - 1);
  s.firstTo = to; s.firstT = 0; say('flies', to);
}
/** no light falls asleep now: a dead end's last one ever, and any of them by its trunk; and the last one on the first stretch of a long road */
const rests = (r: HomeRow, s: HomeRun, h: Hero): boolean => (r.turns ? s.awake <= 1 || Math.abs(h.x - r.bed.x) < HOME.rests : s.awake <= 1 && s.phase === 'out' && gentle(r, h));
/** THE FIRST STRETCH OF A LONG ROAD forgives a missed flower (the lead, 12-25): up to the second light nobody can take his last light holds */
const gentle = (r: HomeRow, h: Hero): boolean => { const old = r.flowers.filter((p) => p.kind === 'old')[1]; return !!old && !r.dark && (h.x - old.x) * dirOf(r) < 0; };
/** does head n of flower i's road bend down to him: he was let down before it, and it is there */
export const bends = (s: Pick<HomeRun, 'open' | 'off' | 'taken' | 'lift'>, i: number, n: number, q: Pad): boolean => s.open === i && s.lift < 0 && n > s.off && (q.of === undefined || !s.taken[q.of]);

export function stepHome(r: HomeRow, s: HomeRun, dt: number, h: Hero, easy: boolean, say: (e: HomeEvent, i: number) => void, flick = false): void {
  if (s.phase === 'done') return;
  const dir = dirOf(r), n = r.flowers.length;
  if (h.grounded) s.far = Math.max(s.far, (h.x - r.door.x) * dir);
  if (s.phase === 'before' && r.dark) { if ((h.x - r.bed.x) * dir < -60) { s.phase = 'home'; s.last = n; say('empty', 0); } else return; }
  if (s.phase === 'before') { if ((h.x - r.door.x) * dir > (r.lamp ?? 60)) s.phase = 'out'; else return; }
  s.t += dt;
  s.held = Math.max(0, s.held - dt);
  if (h.grounded && s.lift < 0) s.stood = h.y;
  if (!Number.isNaN(s.firstT) && ((s.firstT += dt) >= HOME.first1[r.turns ? 1 : 0] || Math.abs(h.x - r.flowers[s.firstTo].x) < HOME.sooner[r.turns || r.foot ? 1 : 0])) { s.firstT = NaN; s.taken[s.firstTo] = false; say('first', s.firstTo); }
  if (!Number.isNaN(s.shutT)) { s.shutT += dt; if (s.shutT >= HOME.shuts) { s.shutT = NaN; lose(r, s); say('shut', s.last); } return; }
  if (s.deep && s.phase === 'home') s.deepT += dt;
  if (s.lift >= 0) { ride(r, s, dt, flick, easy, say); return; }
  if (s.phase === 'out') {
    r.flowers.forEach((p, i) => {
      if (Math.abs(h.x - p.x) < 60 && Math.abs(h.y - p.floor) < 260 && h.grounded) s.last = i;
      // (a cold one: the sleepiest light goes into it, one that has nodded off already if there is one)
      if (p.cold) { if (s.taken[i] && touches(h, p)) { s.taken[i] = false; s.given.push(i); s.awake = Math.min(s.awake, jarOf(r, s)); say('gives', i); } return; }
      if (s.taken[i] || p.kind === 'old' || !touches(h, p)) return;
      // (from below or falling in from above, it gives its light: READ-2, 12-25. But only a hop from its own bough was his choice: who only fell through a low one has still left it, for the find)
      s.taken[i] = true; if (p.kind !== 'low' || Math.abs(s.stood - p.floor) <= 20) s.took[i] = true; s.last = i; s.awake = jarOf(r, s); s.nod = 0; s.breath = 1; say('wakes', i);
    });
    if (rests(r, s, h) || coldBy(r, s, h) >= 0) { /* (by the trunk they rest; by a cold one they look) */ } else if (s.awake > 0) { s.nod += dt; if (s.nod >= (easy ? HOME.nodsEasy : HOME.nods)) { s.nod = 0; s.awake--; say(s.awake ? 'nods' : 'last', s.awake); } } else if (lightAt(r, s, h) === -1) { /* (no dark shuts on him under a flower that shines) */ if (goes(s, dt, darkOf(r, s), h)) { s.shutT = 0; say('dark', -1); } } else breathes(s, dt);
    // (its flower taken, or the trunk itself reached: there is no further, and home he goes)
    if (r.turns) { if (s.taken[n - 1] || (h.grounded && (h.x - r.bed.x) * dir > 28)) { s.phase = 'home'; s.shutT = NaN; s.last = n - 1; say('turns', 0); sendFirst(r, s, say); awaken(r, s, say); } return; }
    if ((h.x - r.bed.x) * dir > -40 && h.grounded && Math.abs(h.y - r.bed.floor) < 60) { s.phase = 'bed'; s.bedT = 0; s.shutT = NaN; s.last = n; say('bed', s.awake); }
    return;
  }
  if (s.phase === 'bed') { s.bedT += dt; if (s.bedT >= bedOf(r)) {
    s.phase = 'home'; s.awake = 0; s.breath = 1; say('empty', 0);
    sendFirst(r, s, say); awaken(r, s, say);
  } return; }
  // (back from a dead end the jar is in his hand still, and nods off on the way: his breath is only wanted after the last)
  if (s.awake > 0 && !rests(r, s, h) && (s.nod += dt) >= (easy ? HOME.nodsEasy : HOME.nods)) { s.nod = 0; s.awake--; say(s.awake ? 'nods' : 'last', s.awake); }
  // (THE QUIET PLACE behind him, the light round him has gone out: from here on they float)
  if (r.quiet && !s.deep && (h.x - r.quiet.x) * dir < -60) { s.deep = true; s.slow = HOME.floats; say('deep', 0); }
  // the cold one in the dark: still beside it he warms it, and gets up when he likes, it stays as warm as it was
  const c = besideCold(r, s, h);
  if (c >= 0) { breathes(s, dt); s.last = c; if (Math.abs(h.vx ?? 0) < HOME.still) { s.warm = Math.min(1, s.warm + dt / HOME.warms); if (s.warm >= 1) { s.taken[c] = false; s.lift = c; s.lifts++; s.slow = HOME.arch; throwOn(r, s, -1, { x: h.x, floor: h.y }); say('warms', c); say('lifts', c); return; } } }
  // a flower he left, right before him: he steps on it, and up
  // (only on his way home: who goes back out again is not thrown home against his will)
  const outward = (h.vx ?? 0) * dir > 40;
  const up = outward ? -1 : r.flowers.findIndex((p, i) => p.road && !s.taken[i] && h.grounded && Math.abs(h.x - p.x) < HOME.near && Math.abs(h.y - p.floor) < 20);
  if (up >= 0) { s.lift = up; s.lifts++; s.last = up; throwOn(r, s, -1, { x: h.x, floor: h.y }); say('lifts', up); return; }
  // (let down off one, the next tall one before him bends down too, and takes him on)
  if (s.open >= 0 && h.grounded && !outward) { const j = r.flowers[s.open].road!.findIndex((q, n) => bends(s, s.open, n, q) && Math.abs(h.x - q.x) < HOME.near && Math.abs(h.y - q.under) < 20); if (j >= 0) { s.lift = s.open; s.lifts++; s.breath = 1; throwOn(r, s, j, { x: h.x, floor: h.y }); say('lifts', s.lift); return; } }
  const l = lightAt(r, s, h), was = s.inLight;
  s.inLight = l !== -1;
  if (l !== -1) { if (l !== s.last || !was) { say('lit', l); s.mark = null; } s.last = l; breathes(s, dt); } else if (s.awake <= 0 && c < 0 && !(s.mark && Math.abs(h.x - s.mark.x) < HOME.stays)) { /* (where a flower let him down he may stand as long as he likes) */ if (goes(s, dt, breathOf(easy) + longer(s, breathOf(easy)), h)) { s.shutT = 0; say('dark', -1); } }
  // (it bends down as he comes, and stands up again behind him)
  r.flowers.forEach((p, i) => { const want = !s.taken[i] && !outward && Math.abs(h.x - p.x) < (p.road ? 190 : 130) && h.y > p.floor - 200 ? 1 : 0; s.bows[i] += Math.sign(want - s.bows[i]) * Math.min(Math.abs(want - s.bows[i]), dt * (want ? 3.2 : 1.4)); });
  if ((h.x - r.door.x) * dir < HOME.gate && h.grounded) { s.phase = 'done'; s.homeAt = s.t; say('home', s.taken.filter((q) => !q).length); }
}

/** what is wrong with a road, in words */
export function homeFaults(r: HomeRow): string[] {
  const dir = dirOf(r), all = [r.door, ...r.flowers, r.bed], out: string[] = [];
  // (one over the other, a storey of the tree apart, they may stand as they like)
  if (all.some((p, i) => i > 0 && Math.abs(p.floor - all[i - 1].floor) < 300 && (p.x - all[i - 1].x) * dir < 100)) out.push(`the road '${r.id}': its flowers stand in a row from the door to the bed, 100 px apart at the least`);
  // (nobody goes home in the black: from one light nobody can take to the next is one breath, feeling his way on the ground and flying as ever, with a tenth over)
  const sure: Array<[number, number]> = [[r.door.x, HOME.pool], ...r.flowers.filter((p) => p.kind === 'old').map((p): [number, number] => [p.x, HOME.oldPool]), ...(r.quiet ? [[r.quiet.x, HOME.bedPool] as [number, number]] : []), ...(r.turns ? [] : [[r.bed.x, HOME.bedPool] as [number, number]])]; sure.sort((a, b) => (a[0] - b[0]) * dir);
  for (let i = 1; i < sure.length; i++) { const d = Math.abs(sure[i][0] - sure[i - 1][0]) - sure[i][1] - sure[i - 1][1]; if (d > HOME.breath * (HOME.run - HOME.feels / 3) * 0.9) out.push(`the road '${r.id}': ${Math.round(d)} px of dark between two lights nobody can take`); }
  for (const p of r.flowers) {
    // (READ-2, 12-25: one hung 5 px too high for him who stands under it; only who came leaping from the higher bough before it ever had it)
    if (p.kind !== 'old') { const needs = p.floor - headOf(p).floor - HOME.chest - HOME.touch; if (needs > HOME.leaps - 15) out.push(`the road '${r.id}': the flower at x ${p.x} hangs ${needs} px over his leap from its own bough, and he leaps ${HOME.leaps}`); }
if (p.road && (p.kind !== 'low' || !p.down || !p.road.length)) out.push(`the road '${r.id}': the flower at x ${p.x} throws him from low, to a head at the least, and to the ground at its end`);
    for (const [k, q] of (p.road ?? []).entries()) if ((q.x - (k ? p.road![k - 1].x : p.x)) * dir > -100 || q.under - q.floor < 180) out.push(`the road '${r.id}': the head at x ${q.x} stands on towards home, 100 px at the least, and high over its bough`);
  }
  // (a light he has laid in a cold one is no more in his jar; the one up in the crown he comes to when they are in bed)
  const lit = [r.door.x + dir * (r.lamp ?? 0), ...r.flowers.filter((p) => p.kind !== 'old' && !p.cold && !p.sits).map((p) => p.x), r.bed.x], held = (x: number) => (r.awake ?? HOME.lights) - r.flowers.filter((p) => p.cold && (x - p.x) * dir > 0 && !(r.foot && Math.abs(p.floor - r.bed.floor) < 100)).length;
  for (let i = 1; i < lit.length; i++) if (Math.abs(lit[i] - lit[i - 1]) > held(lit[i - 1]) * HOME.nods * HOME.run) out.push(`the road '${r.id}': no jar lasts from ${lit[i - 1]} to ${lit[i]}`);
  return out;
}
