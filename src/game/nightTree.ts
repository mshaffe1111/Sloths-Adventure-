/**
 * nightTree — THE TREE THAT WON'T GO TO BED (8-8 Night Hunters; ENG-W6LIGHTS; Mario Bros. on the 7800, one of Matt's own; the page is SCOUT-W7's, reference/handoffs/briefs-1223/w8-8-toy.txt, the
 * design SCOUT-W6's). One great tree, one screen, boughs one over the other. Night animals who should be in bed come out of its hollows and stroll. He hops against the bough from UNDER them: it
 * bumps, over they go, legs up. He runs up and rolls them before him into a hollow, and they sleep. Too slow, and they are up again.
 *
 *   - A storey has a hollow at its ends, and those two are joined through the tree: in at one, out at the other, for them and for him. From the foot the way goes up, to the highest that is open.
 *   - A FULL HOLLOW IS SHUT, for them and for him, and so is the way through it. Rolled at a full one, one is up again at once, cross. So it is always: which end?
 *   - The hollow log, hanging low: his head on it, and everybody who has a floor under them goes over. So many times, and it splits.
 *   - The law of World 8: nobody is bad, nobody is hurt, and asleep is the safe place. Bump into one who is up, and you both yawn.
 *   - Everybody in bed: one hollow is left, and it is his. Both thumbs off, and he sleeps too. (The toy: then it is another night.)
 *     Thumbs off ANYWHERE will do: then he goes home by himself, along his bough, by the bark, and in (`homeward`). Nobody has to manage the climb with nothing left to do but that; a thumb, and he is his own again.
 *   - TWO FRIENDS (`twin`: hers is the one before her in the list): out together, to and fro on one bough. One goes over, and the other comes to look, yawns, and lies down beside her; a bump does not keep her from it.
 *     Neither goes to bed without the other: rolled to the door the one stops there, as long as the other can come. Rolled, the one takes the other along, into one bed. Awake again, they are both. The one with `wings`, whom no bump tips, flies to her friend wherever she lies: so she is got to bed, by him who waits for the yawn. (The lead,
 *     12-24: one new thing for the middle tree)
 *   - THE HARPY OF THE NEST: only the nest gets her, and only HIS push moves it (cradle.ts). A bump makes her look up at it; tired she sits and looks at it; and the little ones in it want to swing. (So late that the night does its work, a third bump will do)
 *   - HE ROLLS THEM IN: one who goes over right by an open bed does not drop into it. (READ-1, cold: the first of all fell asleep beside hers and was in it, and for ten seconds they thought all of them walk there.) Only who is so sleepy that she
 *     gives in goes by herself, and in a tree that says so early (`gives`), after he has rolled one to bed
 *   - NEVER A DEAD END: rolling only ever goes along or down, so where every hollow from her storey down is full, no bump there could put her to bed. There she runs up the bark at an end to the next
 *     storey: of herself after a while, and at once when he rolls her at it. So a full one is no failure either: it sends her up, towards one that is open.
 *
 *   - LIGHT SLEEPERS (`light`; the lead, 12-24, W8-PITCH-1's twist): a bump shakes them too, on their bough and within `reach` of their hollow. The first only opens one eye, his warning; the second,
 *     while it is open, wakes, and out she comes, drowsy: slow, and one bump is enough for her, whoever she is. He sees where: her tail hangs along under the bough, that far, and as he passes under it, her ear goes up. The middle of
 *     every bough is always free, so one bad bump never undoes a good minute. The log wakes nobody.
 *
 * Pure rules: pieces/nightTreePiece.ts runs them, nightTreeArt.ts draws them, direct/lay.ts Beat.nightTree lays them. No stage, no x of its own.
 */
import type { Slab } from './ceilingStone.ts';
import { Cradle, NEST, type NestRow } from './cradle.ts';
import { Pretender, type SlyEvent } from './pretender.ts';
import { tipFaults, type TipRow, type Worn } from './tiptoe.ts';

export type Two = Readonly<Record<'normal' | 'easy', number>>;
export const TREE = {
  /** a bough: how thick; how far each is over the one below (he has room to hop over one who comes at him, and gets up to the next in two hops); over the top one, his head and most of a hop; how deep the hollows go in at the sides (px) */
  thick: 26, storey: 155, over: 157, side: 62, /** over the top bough of a tree of two storeys: room for his highest double hop, head and all (he was out of the picture for 0.7 s: READ-2). Three storeys with so much over them, and he is too small: there the picture goes up with him (nightTreePiece.ts follow) */ sky: 280,
  /** his head over his feet, as he is drawn; half his body (px) */
  tall: 89, half: 19,
  /** who stands no further from his head than this goes over; up to there, a start, and turns round (px) */
  on: 45, near: 115,
  /** the last of its time on its back its legs are going (s) */
  kick: 1.8,
  /** he rolls one before him at this distance (px); let go, it rolls on and slows (px/s a second); only with his feet on the bough: in the air he is over it, and may roll it the other way */
  push: 46, slow: 420, atop: 22,
  /** rolled against plain bark it rolls back so fast (px/s), past him, and he does not touch it for so long (s): or it lay there with nobody able to get behind it */
  back: 330, by: 0.45,
  /** at a full hollow too; and on Normal it has no more than this left on its back (s) */
  wrong: 2,
  /** a bough with a hollow at its end is so long at the least (px) */
  least: 150,
  /** both yawn, so long (s), and for so long after it he meets nobody. It holds him no more: his thumb pushed, and he stood (READ-1) */
  yawn: { normal: 0.9, easy: 0.6 } as Two, after: 1.6,
  /** he goes in at a hollow from this near its end, his thumb that way (px); in to out (s); they take longer; and their eyes are there so long before they come (s) */
  mouth: 24, through: 0.5, inside: 0.6, eyes: 0.9,
  /** everybody in bed, and he stands by the last hollow, no thumb down, so long (s): he is in it; so long the whole tree snores */
  still: 0.6, his: 60, snore: 4.5, up: 0.8,
  /** everybody in bed and no thumb down, so long (s): he goes home of himself, so fast along a bough and by the bark (px/s) */
  alone: 1.6, pads: 150, bark: 210,
  /** his paws have a bough's end from so far under it, and so far beside it (px): one hop up a storey, if his thumb goes its way (the lead: the thinking here is who and when, not the hop).
   *  Not while he hops over one on his own storey, so near on that side (px): he went over her to get behind her, by the gap, and was up on the next bough each time */
  hops: 130, lain: 200,
  hand: 64, wide: 52,
  /** she lies so near a bough's open end (px): a hop at her across the gap, and his paws have that end, level as it is; and he runs on, and rolls her. (W8-PITCH-1 hopped at two there 7 times and dropped
   *  through each time: 284 of 1,296 such hops had them in bed, 0 of 216 where the bough overhead cuts the hop short) */
  by1: 90, level: 76,
  /** she never rests nearer to a bough's open end than this (px): she rolls in, as sleepers do, so slowly (px/s); so there is floor on both sides to push her from */
  inFrom: 72, rolls: 95, /** nor nearer to the bark than this, where no bed is for her */ offBark: 64,
  /** they fall (px/s a second, px/s); she runs up the bark (px/s) */
  g: 1800, down: 620, climb: 280,
  /** she has strolled so long on a storey before she goes up from it (s): he has that time to be under her; and at the foot, where no bump tells, so long */
  walks: 4.5, foot: 0.8,
  /** at the foot, where no bump tells, she trots so much faster; and when nobody could be bumped for so long (s), the next one comes */
  trot: 2.6, quiet: 0.8,
  /** up the bark, she sits down there and gets her breath (s) */
  sits: 1.8,
  /** the crossness wears off: on its feet so long (s) it is one step quieter, and out of the tree it is as it was at first (a slow hand had them all at their quickest for good, and never got one to bed) */
  calms: 8,
  /** and she tires: so long on her feet, nobody having tipped her, and on a bough she sits down and yawns, so long (s): a hand that is always late has her then */
  tires: 12, rests: 2.6,
  /** nothing has changed for so long (s) and he is under somebody's bough: she wonders what he is up to, and comes right over him. (Who runs after her where he sees her, his thumbs a little late, was never
   *  under her: 2 minutes and more without one over) */
  dull: { normal: 5, easy: 4 } as Two,
  /** and for so long (s): she who has been up the longest yawns, and tips over by herself; not one with no open bed from there down: she is on her way up. (He stood on their own bough, where nobody can come over him) */
  nods: { normal: 9, easy: 6 } as Two, /** SHE GOES OVER BY HIS DOING WHILE HE IS TRYING (the lead, READ-2, 12-24: his knock under her did nothing, he walked off, and she fell over): z's over her, any knock of his by her puts her over; by herself she
   *  goes only when he has neither knocked nor been on his way for so long; or, whatever he does, after `sat` (s); so late that the night does its work, when the z's have stood `tries` s */ tries: 6, sat: 12, /** two friends far over him, and he waits below so long (s): one looks down over the edge at him, so long, and yawns */ waits: 1.6, becks: 1.9, /** hit, and not over: she reels so long, on the spot (s) */ reels: 1.3, /** she sits first, yawns, z's over her: so long (s) */ naps: 2,
  /** it is late: each time she has been over, or has sat down so, she lies, or sits, so much longer the next time (s), and never more than so much: whatever he misses, the next try is easier */
  late: 1, latest: 7,
  /** in a tree of light sleepers: over, or sat down so, this often in one night, it is so sleepy that it goes home of itself, and a bump only makes it hop (the lead: he may not be at it for ever) */
  gives: 8,
  /** the ocelot stops at an edge before she steps down, and looks, so long (s): crumbs fall where she will come down, a bough before she is there */
  peeks: 0.7,
  /** he meets one whose middle is no further off than this (px) */
  meet: 32,
  /** woken, she goes so much slower, and a harpy sits so much longer between two hops */
  drowsy: 0.65,
  /** two friends: they walk so far apart (px; nearer, one bump was for both, and nobody needed the yawn), lie so far apart, side by side; she looks at the other so long before she lies down too, the last of it a yawn (s) */
  apart: 170, pair: 100, looks: 1.5, /** and then they have so long left at the least (s) */ left: { normal: 3, easy: 6 } as Two,
  /** one with wings, bumped so often: that will do, she yawns wide and goes over by herself (by the nest, where there is one: cradle.ts enough) */
  enough: 3,
  /** the nest's harpy, after every bump near her: she turns her head up to the nest and holds it there, so long (s). (DIRECT-64, cold: 13 bumps, then she went over, and nobody knew why) */
  peers: 1,
  /** pushed AWAY from a bed with room whose door is no further from her middle than this (px; one and a half of her body): she rolls into it, past his feet, whichever side he comes from. (She turned over, he ran past, she got up: read as a miss) */
  close: 96,
  /** a door that is told of glows so long; who sleeps in a full one pulls the leaf over its head so long (s) */
  tells: 1.6, /** ... a rim that stays lit goes out in so long once she is in or up (s) */ dims: 0.35,
  /** a bump by a sleeper: one eye is open so long (s), and only a bump in that time wakes; and so far from a bough's middle nobody's sleep reaches (px) */
  eye: 7, free: 24,
  /** woken so often in one night, it pulls the leaf over its ears and nothing wakes it any more. (Two could swap one bed for ever: he bumps the one by the hollow, and that wakes the one in it; 5 of 72 nights
   *  of a hand that minds nobody never ended. So every night ends, whatever he does) */
  deep: { normal: 3, easy: 2 } as Two,
  /** THE NIGHT DOES ITS WORK (the lead, 12-24; hands whose thumbs come half a second late had them over, came too late, and had them up again: 8 minutes in the middle tree). So long in one tree, or so long in all (s),
   *  and whom he has bumped once grows sleepy: `half` as fast, and it lies `lies` s longer, sits down sooner, and goes home of itself after fewer times over; the more so every further `more` s. Nothing says so */
  work: { /** however late it is: only when he has put one to bed himself in this tree, or has been so long in it (s). On Easy two were in bed 4 s after the second tree had opened, and he had done nothing: the slow child had got the bed and not the fun (the lead, 12-25) */ first: 40, tree: { normal: 50, easy: 42 } as Two, all: { normal: 140, easy: 115 } as Two, more: 30, half: 0.5, /** on her way to bed so much faster; and so long she lies then before she gets up and goes (s): his to roll her yet */ home: 1.5, naps: 4, lies: 4, gives: 5, /** nobody over: who yawns of herself does so sooner by this, for each */ nods: 1.2, /** from here on whom he has not bumped too, so much behind the others; and who has not come out yet looks out, her eyes fall shut, and she stays in bed: every second one, and from `every` on every one, never two within `apart` s (six beds had filled in nine seconds, and he had done nothing) */ all1: 0.4, stays: 1, every: 1.35, apart: 3.2 },
  /** so many at the least go to bed by his doing alone; and he is at it: so many knocks in this tree, wherever they land, a push at the nest too, the last no longer ago than this (s) */ needs: 3, knocks: 2, since: 20,
  /** THEY KNOCK FIRST (`knocks`; nobody had shown him the bump: READ-1): till he has bumped anything, who strolls over him, no further to a side than this (px), stops and stamps, and the bough bends down on his head, with his own knock's sound; every so often
   *  (s); she gathers herself for it so long, and is still so long after it (s). So he knocks back */
  stamp: { near: 26, each: 3.2, wind: 0.42, rests: 0.7 },
  /** a bump runs through the bough this long (s) */
  wave: 0.45,
} as const;
export type BeastKind = 'tayra' | 'ocelot' | 'harpy';
/**
 * who they are. `v` how fast they stroll (px/s); `bumps` it takes; `cross` how fast after the first of two; `lies` on its back (s); `again` how much quicker each time it is up again, and `most`
 * (never on Easy); `hop`: she goes by hops so long, so far (s, px), and is down between them so long (s): a bump tells only then
 */
export const BEASTS: Readonly<Record<BeastKind, { v: number; /** how high he must be to be over it (px) */ high: number; bumps: number; cross: number; lies: Two; hop?: { t: number; far: number; high: number; down: Two } }>> = {
  tayra: { v: 90, high: 28, bumps: 1, cross: 90, lies: { normal: 7, easy: 13 } },
  ocelot: { v: 75, high: 32, bumps: 2, cross: 130, lies: { normal: 7, easy: 13 } },
  harpy: { v: 0, high: 48, bumps: 1, cross: 0, lies: { normal: 7, easy: 13 }, hop: { t: 0.6, far: 130, high: 46, down: { normal: 0.5, easy: 0.9 } } },
};
/** up again: so much quicker each time, and never more than the last */
export const AGAIN = [1, 1.3, 1.6] as const;

/**
 * the tree: `x` its left end inside, `w` how wide; `floor` its foot; `boughs`: on which storey (1 the lowest), and from where to where; `log`: its middle, how wide, how far its foot is over the ground, how
 * many bumps it stands; `hollows`: at which end, on which storey (0 the foot); `beasts`: who, in this order, out of which hollow; the next comes when the last is in bed, after `every` s, or when there has been
 * nobody to bump for a while; and never more than `about` at once
 */
export interface NightTreeRow {
  x: number; w: number; floor: number;
  boughs: ReadonlyArray<{ up: number; x0: number; x1: number }>;
  log?: { x: number; w: number; over: number; bumps: number };
  hollows: ReadonlyArray<{ end: -1 | 1; up: number }>;
  beasts: ReadonlyArray<{ kind: BeastKind; hollow: number; quick?: number; /** she has wings and knows it: a bump only sends her up, and down again, unless she has sat down tired. The nest gets her (cradle.ts) */ wings?: true; /** the twin of the one before her */ twin?: true }>;
  every?: number; about?: number;
  /** a bump wakes who sleeps near it */
  light?: true;
  /** he sleeps, and then it is another night (to count many). Else he sleeps on */
  again?: true;
  /** so often over, and it goes home of itself; else TREE.gives among light sleepers, and never where they sleep sound. (The small first tree: a very late thumb had its last one over up to 15 times, 4 minutes long) */
  gives?: number;
  /** they knock on his head first, till he has bumped once (TREE.stamp) */
  knocks?: true;
  /** which of them only pretends to sleep, once all are in bed (pretender.ts) */
  sly?: number;
  /** the babies' nest, in the gap of a storey (cradle.ts) */
  nest?: NestRow;
  /** everybody in bed here, he goes up through the last hollow into the next (he falls asleep in the last tree only) */
  next?: NightTreeRow;
  /** ... by way of three doors, with one more to carry (tiptoe.ts) */
  via?: TipRow;
}
export const boughY = (r: Pick<NightTreeRow, 'floor'>, up: number): number => r.floor - up * TREE.storey;
export const topOf = (r: Pick<NightTreeRow, 'boughs'>): number => Math.max(0, ...r.boughs.map((b) => b.up));
/** everything that stops his head, height by height; the log while it is whole. A bough that ends at the tree's side goes on in it: nothing there to catch his shoulder */
export function treeSlabs(r: NightTreeRow, log: boolean): Array<{ y: number; thick: number; up: number; slabs: Slab[] }> {
  const out: Array<{ y: number; thick: number; up: number; slabs: Slab[] }> = [];
  for (let up = 1; up <= topOf(r); up++) out.push({ y: boughY(r, up), thick: TREE.thick, up, slabs: r.boughs.filter((b) => b.up === up).map((b) => ({ x0: r.x + b.x0 - (b.x0 <= 0.5 ? 200 : 0), x1: r.x + b.x1 + (b.x1 >= r.w - 0.5 ? 200 : 0), of: up })) });
  if (log && r.log) out.unshift({ y: boughY(r, 1), thick: TREE.storey - r.log.over, up: 0, slabs: [{ x0: r.x + r.log.x - r.log.w / 2, x1: r.x + r.log.x + r.log.w / 2, of: 0 }] });
  return out;
}

/** wait: not come yet; home: in a hollow, about to come; stroll; over: on its back; bed: tucked in; sly: out of it again, on tiptoe */
export type BeastMode = 'wait' | 'home' | 'stroll' | 'over' | 'bed' | 'sly';
export interface Beast {
  kind: BeastKind; mode: BeastMode; x: number; y: number; vx: number; vy: number; d: -1 | 1;
  /** in this mode, or till it ends (s) */ t: number;
  /** the storey it stands on, or -1 in the air */ up: number;
  hits: number; /** how often it has got up again */ times: number; quick: number; hollow: number;
  /** her hop: from where, how far, how long since (s), or -1: she is down; and how long she has been */ hop: number; from: number; far: number; sat: number;
  /** a start, a yawn, a shake as it gets up: since, or -1 (s) */ start: number; yawn: number; again: number;
  /** out since (s); the storey she is running up to, or 0; how long she has strolled on this one (s) */ out: number; climb: number; here: number; /** rolling back past him yet; sitting yet, up the bark (s) */ by: number; sits: number; /** on its feet since it last got up or grew quieter (s) */ calm: number; /** since she last lay or sat (s) */ awake: number; /** looking down from an edge: how long yet (s); -1: she has, on this bough */ peek: number; /** how often she has been over or sat down tired this night */ late: number; /** woken by a bump: till it is in bed again */ drowsy: boolean; /** how often tonight */ woken: number; /** she has looked at the nest so long (s); and where it is for her now, -1 left to 1 right */ look: number; gaze: number; /** rocked asleep, she lies there */ dozes: boolean; wings: boolean; /** her twin's number, or -1; she has looked at her lying there so long (s) */ twin: number; sees: number; /** she tips over by herself as she stops sitting */ nods: boolean; /** pushed away from the open bed beside her, once: she has turned over */ turned: boolean; /** pushed at a full bed, once: he has been shown */ told: boolean; /** bumped up on her wings so often */ flown: number; /** he has bumped her, or right by her, tonight */ met: boolean; /** he has never touched her, and she may go to bed of herself all the same (`spares`) */ spared: boolean; /** she stamps on the bough over his head: since she stopped for it (s), or -1 */ stamp: number; /** hit, and not over: reeling yet (s) */ reels: number; /** he has rolled her at the trunk: up it she goes, and into the first bed there */ sent: boolean; /** she looks over the edge, down at him, and yawns: since (s), or -1; so long till she may again (s) */ becks: number; becked: number; /** the nest's light is in her eyes (0 to 1) */ glare: number; /** z's over her, and she waits for him to knock: since (s) */ naps: number; /** the beds with room show themselves as long as she lies */ rim: boolean; /** he has pushed her, since she lies there */ ball: boolean; /** it is late: she only looks out, and stays in bed */ stays: boolean; /** a bump by her: her head up at the nest, so long yet (s) */ peer: number; /** on her wings to where her friend lies: since, how long it takes (s), from, to */ fly: { t: number; for: number; x0: number; y0: number; x: number; up: number } | null;
}
export interface Hollow { end: -1 | 1; x: number; y: number; up: number; /** who sleeps in it: a beast's number, HIS, or null */ full: number | null; /** since then; since somebody rolled at it full (s) */ t: number; knock: number; /** how long the one eye of who sleeps in it is open yet (s) */ eye: number; /** full, and somebody is rolled at it: the leaf over its head, so long yet; open, and he is shown it (s) */ leaf: number; glow: number }
/** his own number, in a hollow */
export const HIS = -1;
export type TreeEvent = { what: 'bump' | 'over' | 'startled' | 'cross' | 'up' | 'tucked' | 'full' | 'yawn' | 'log' | 'split' | 'out' | 'through' | 'his' | 'night' | 'bounce' | 'climbs' | 'woken' | 'eye' | 'rock' | 'lulled' | 'flutter' | 'copies' | 'turns' | 'taken' | 'stamps' | 'peeps' | 'slips' | 'freezes' | 'backs' | 'gives' | 'nods' | 'asks' | 'shuts'; who?: number; x?: number; y?: number };
/** what the tree is told of him each step, and what it does to him */
export interface TreeHim { x: number; y: number; vx: number; vy: number; grounded: boolean; steer: -1 | 0 | 1; /** which way he looks */ d?: -1 | 1 }
export interface TreeHold { /** he can do nothing: yawning, or in a hollow */ held: boolean; hidden: boolean; /** set down here now, facing so */ to: { x: number; y: number; d: -1 | 1 } | null; /** thrown up at this (px/s) */ toss: number; /** going home by himself: he is here now, looking so, on the bark or on a bough */ goes?: { x: number; y: number; d: -1 | 1; bark: boolean } }
const FIRST = 1.2;

export class NightTree {
  beasts: Beast[] = [];
  readonly hollows: Hollow[];
  readonly nest: Cradle | null;
  /** the one who only pretends: once all the others sleep */
  sly: Pretender | null = null;
  /** what the one he carried up wears in it (tiptoe.ts) */
  worn: Worn | null = null;
  readonly waves: Array<{ up: number; x: number; t: number; /** she stamped: it bends down */ down?: true }> = [];
  /** he has bumped something; since the last stamp (s) */
  private knocked = false; private stamped = 0;
  /** since he last knocked at something, or was on his way (s) */
  private idle = 0;
  /** the log: bumps left; since the last (s), or -1 */
  log = { left: 0, t: -1 };
  /** which night it is, from 1; how long all have been in bed (s), or -1; since the last one came (s) */
  night = 1;
  calm = -1;
  private came = 0;
  /** the last one who was called stayed in bed */
  private stayed = false;
  /** nobody could be bumped for so long (s) */
  private quiet = 0;
  /** him: yawning (s left); nobody meets him (s left); in a hollow, and on to which; how long yet (s); asleep (s, or -1), and in which; how long he has stood still by the last */
  him = { yawn: 0, safe: 0, to: -1, via: 0, bed: -1, in: -1, still: 0, off: 0, goes: null as null | { x: number; y: number } };
  readonly set: 'normal' | 'easy';
  /** so long in this tree (s); so long in the ones before it */
  time = 0; /** his knocks in this tree; and since the last of them (s) */ private tried = 0; private rests = 0;
  constructor(readonly r: NightTreeRow, easy: boolean, private readonly before = 0) {
    this.set = easy ? 'easy' : 'normal';
    this.nest = r.nest ? new Cradle(r.x + r.nest.x, boughY(r, r.nest.up) - NEST.over) : null;
    this.hollows = r.hollows.map((h) => ({ ...h, x: h.end < 0 ? r.x : r.x + r.w, y: boughY(r, h.up), full: null, t: 0, knock: -1, eye: 0, leaf: 0, glow: 0 }));
    this.wake();
  }
  private wake() {
    for (const h of this.hollows) { h.full = null; h.t = 0; h.knock = -1; h.eye = 0; }
    this.beasts = this.r.beasts.map((b, i) => ({ kind: b.kind, mode: 'wait', x: 0, y: 0, vx: 0, vy: 0, d: 1, t: 0, up: -1, hits: 0, times: 0, quick: b.quick ?? 1, hollow: b.hollow, hop: -1, from: 0, far: 0, sat: 0, start: -1, yawn: -1, again: -1, out: 0, climb: 0, here: 0, by: 0, sits: 0, calm: 0, awake: 0, peek: 0, late: 0, drowsy: false, woken: 0, look: 0, gaze: 0, dozes: false, wings: !!b.wings, twin: b.twin ? i - 1 : this.r.beasts[i + 1]?.twin ? i + 1 : -1, sees: 0, nods: false, turned: false, told: false, flown: 0, fly: null, peer: 0, met: false, spared: false, stays: false, ball: false, rim: false, stamp: -1, reels: 0, naps: 0, sent: false, becks: -1, becked: 0, glare: 0 }));
    this.sly = null; this.log = { left: this.r.log?.bumps ?? 0, t: -1 }; this.calm = -1; this.came = (this.r.every ?? 14) - FIRST;
  }
  hollowAt(up: number, end: -1 | 1): Hollow | undefined { return this.hollows.find((h) => h.up === up && h.end === end); }
  /** where the way in at this one comes out: through the tree on its own storey; from the foot, always up: to the highest that is open, the far end first (never to the foot's other end: they went round
   *  down there for ever, where no bump tells); null: it goes nowhere */
  way(h: Hollow): Hollow | null {
    if (h.full !== null || this.sly) return null;
    const far = -h.end as -1 | 1;
    if (h.up) { const q = this.hollowAt(h.up, far); return q?.full === null ? q : null; }
    return this.hollows.filter((q) => q.up > 0 && q.full === null).sort((a, b) => b.up - a.up || (a.end === far ? -1 : 1))[0] ?? null;
  }
  /** the storey whose top holds a thing at x whose feet go from y0 to y1, and that top; or null */
  private under(x: number, y0: number, y1: number): { up: number; y: number } | null {
    let best: { up: number; y: number } | null = null;
    for (const b of this.r.boughs) { const y = boughY(this.r, b.up); if (x - this.r.x >= b.x0 - 1 && x - this.r.x <= b.x1 + 1 && y >= y0 - 0.5 && y <= y1 && (!best || y < best.y)) best = { up: b.up, y }; }
    return best ?? (this.r.floor >= y0 - 0.5 && this.r.floor <= y1 ? { up: 0, y: this.r.floor } : null);
  }
  private speed(b: Beast): number { const k = BEASTS[b.kind]; return (b.hits ? k.cross : k.v) * (this.set === 'easy' ? 1 : b.quick * AGAIN[Math.min(b.times, AGAIN.length - 1)]) * (b.drowsy ? TREE.drowsy : 1) * (!this.sleepy(b) ? 1 : this.gives(b) ? TREE.work.home : TREE.work.half); }
  /** how far the night has done its work: 0, and from 1 on, up by 1 every `more` s. Where they grow sleepy at all: not in a tree of sound sleepers, who are cross and quicker each time */
  get works(): number { if (!this.r.light && this.r.gives === undefined) return 0; const w = TREE.work; if (!this.rolled && this.time < w.first) return 0; const t = Math.max(this.time - w.tree[this.set], this.time + this.before - w.all[this.set]); return t < 0 ? 0 : 1 + t / w.more; }
  /** and on her: only on one he has bumped */
  private sleepy(b: Beast): number { return b.met ? this.works : Math.max(0, this.works - TREE.work.all1); }
  /** so much longer it lies or sits by now (s) */
  private tired(b: Beast): number { return Math.min(TREE.latest, TREE.late * b.late) + TREE.work.lies * this.sleepy(b); }
  /** is it down on a floor, for a bump to tell */
  private down(b: Beast): boolean { return b.up >= 0 && b.hop < 0; }
  private tip(b: Beast, i: number, out: TreeEvent[]) { Object.assign(b, { mode: 'over', t: BEASTS[b.kind].lies[this.set] + this.tired(b), late: b.late + 1, hits: 0, vx: 0, vy: -240, up: -1, sits: 0, start: -1, again: -1, yawn: -1, hop: -1, dozes: false, nods: false, turned: false, told: false, flown: 0, ball: false, rim: true, sent: false, reels: 0 }); out.push({ what: 'over', who: i, x: b.x, y: b.y }); }

  /** who sleeps in it has the leaf over its ears: nothing wakes it */
  deaf(h: Hollow): boolean { return h.full !== null && h.full !== HIS && this.beasts[h.full].woken >= TREE.deep[this.set]; }
  /** how far along its bough the sleep of one in this hollow reaches (px): `near`, and never to the middle */
  reach(h: Hollow): number { const b = this.r.boughs.find((q) => q.up === h.up && (h.end < 0 ? q.x0 <= 0 : q.x1 >= this.r.w)); return b ? Math.min(TREE.near, (b.x1 - b.x0) / 2 - TREE.free) : 0; }
  /** somebody lies on storey `up` by this end of a bough (x): he hops at her across the gap */
  liesBy(up: number, x: number): boolean { return this.beasts.some((b) => b.mode === 'over' && b.up === up && Math.abs(b.x - x) < TREE.by1); }
  /** somebody on the storey at height y, by him on the side he goes to, or right under him: he is hopping over her */
  overHer(x: number, y: number, d: number): boolean { return this.beasts.some((b) => (b.mode === 'over' || b.mode === 'stroll') && Math.abs(b.y - y) < 12 && (b.x - x) * d > -40 && (b.x - x) * d < (b.mode === 'over' ? TREE.lain : TREE.hops)); }
  /** whom a bump on storey `up` at x would wake: their hollows */
  hears(up: number, x: number): Hollow[] { return this.r.light && this.calm < 0 && !this.sly ? this.hollows.filter((h) => h.up === up && h.full !== null && h.full !== HIS && !this.deaf(h) && Math.abs(h.x - x) <= this.reach(h)) : []; }
  /** HIS HEAD ON THE BOUGH of storey `up` at x */
  bump(up: number, x: number, out: TreeEvent[]) {
    this.knocked = true; this.idle = 0; this.tried++; this.rests = 0;
    for (const b of this.beasts) if ((b.mode === 'stroll' || b.mode === 'over') && b.up === up && Math.abs(b.x - x) <= TREE.near) b.met = true;
    out.push({ what: 'bump', x, y: boughY(this.r, up) });
    this.waves.push({ up, x, t: 0 });
    const light = this.hears(up, x);
    if (this.sly?.phase === 'out' && up > 0 && up === this.beasts[this.r.sly!].up && Math.abs(this.sly.x - x) <= TREE.near) { const e: SlyEvent[] = []; this.sly.knock(e); this.tells(e, out); }
    this.beasts.forEach((b, i) => {
      // (and in the middle of one of her hops)
      if (this.nests(b) && b.up === up && b.hop >= 0 && Math.abs(b.x - x) <= TREE.near) { this.answer(b); return; }
      if ((b.mode !== 'stroll' && b.mode !== 'over') || b.up !== up || !this.down(b)) return;
      // (z's over her: whoever she is, any knock by her, and over she goes: it is his)
      if (b.nods && b.mode === 'stroll' && b.sits > 0 && Math.abs(b.x - x) <= TREE.near) { this.tip(b, i, out); b.dozes = true; return; }
      const d = b.x - x, side = (d < 0 ? -1 : 1) as -1 | 1;
      if (Math.abs(d) > TREE.near) return;
      // (right by the nest's harpy: she looks up at it all the same, and it counts)
      if (this.nests(b) && Math.abs(d) > TREE.on) { this.answer(b); return; }
      // (one on its back: it bounces where it lies. A slow hand bumps twice: thrown to the side by the second it was off the short bough, away from the hollow beside it)
      if (b.mode === 'stroll' && this.gives(b)) { if (Math.abs(d) <= TREE.on && this.works < 1) { // (late, on her way to bed, nothing stops her: bump after bump had kept her hopping on the spot)
        b.vy = -140; b.up = -1; b.start = 0; } return; }
      // (her friend lies there, and she is on her way to look: a hop, no more. In half the games he had bumped both, and never saw the yawn)
      if (this.comes(b)) { if (Math.abs(d) <= TREE.on) { b.vy = -140; b.up = -1; } return; }
      if (b.mode === 'over') { if (Math.abs(d) <= TREE.on) { b.vy = -190; b.up = -1; b.vx = 0; } return; }
      // (she looks at the nest, and it will have her: a bump is nothing to her now. It had woken her out of it each time, and who only bumped was there two minutes)
      if (b.mode === 'stroll' && b.wings && b.look > 0 && this.nest?.gets) return;
      if (b.mode === 'stroll' && b.wings && (b.sits <= 0 || this.nest)) { if (Math.abs(d) <= TREE.on) this.flutter(b, i, out); return; }
      if (Math.abs(d) > TREE.on) { b.vy = -140; b.up = -1; b.start = 0; b.d = side; out.push({ what: 'startled', who: i }); return; }
      if (++b.hits >= (b.drowsy ? 1 : BEASTS[b.kind].bumps)) this.tip(b, i, out); else { Object.assign(b, { vy: -330, up: -1, start: 0, reels: TREE.reels }); out.push({ what: 'cross', who: i }); }
    });
    for (const h of light) {
      const i = h.full!, b = this.beasts[i], too = this.beasts[b.twin];
      if (h.eye <= 0) { h.eye = TREE.eye; h.knock = 0; out.push({ what: 'eye', who: i, x: h.x, y: h.y }); continue; }
      Object.assign(b, { mode: 'home', t: TREE.eyes, drowsy: true, woken: b.woken + 1, hits: 0, times: 0, d: -h.end, x: h.x, y: h.y, up: -1 }); h.full = null; h.t = 0; h.knock = 0; h.eye = 0;
      if (too?.mode === 'bed' && this.hollows[too.hollow] === h) Object.assign(too, { mode: 'home', t: TREE.eyes + 0.7, drowsy: true, woken: too.woken + 1, hits: 0, times: 0, d: -h.end, x: h.x, y: h.y, up: -1 });
      out.push({ what: 'woken', who: i, x: h.x, y: h.y });
    }
  }
  /** his head on the log: everybody who has a floor under them goes over */
  thump(out: TreeEvent[]) {
    if (this.log.left <= 0) return;
    this.log.left--; this.log.t = 0; this.idle = 0; this.tried++; this.rests = 0;
    out.push({ what: this.log.left ? 'log' : 'split' });
    for (const b of this.r.boughs) this.waves.push({ up: b.up, x: this.r.x + (b.x0 + b.x1) / 2, t: 0 });
    this.beasts.forEach((b, i) => { if (b.mode === 'stroll') b.met = true; if (b.mode === 'stroll' && this.down(b) && !this.gives(b)) this.tip(b, i, out); else if (b.mode === 'over' && b.up >= 0) { b.vy = -240; b.up = -1; } });
  }

  step(dt: number, him: TreeHim): { out: TreeEvent[]; hold: TreeHold } {
    const out: TreeEvent[] = [], hold: TreeHold = { held: false, hidden: false, to: null, toss: 0 };
    for (const b of this.beasts) if (!b.spared && (b.mode === 'stroll' || b.mode === 'over') && !this.handled(b) && this.wants(b)) this.spares(b);
    for (const w of this.waves) w.t += dt;
    while (this.waves.length && this.waves[0].t > TREE.wave) this.waves.shift();
    if (this.log.t >= 0) this.log.t += dt;
    for (const h of this.hollows) { h.leaf = Math.max(0, h.leaf - dt); h.glow = Math.max(0, h.glow - dt); h.eye = Math.max(0, h.eye - dt); if (h.full !== null) h.t += dt; if (h.knock >= 0 && (h.knock += dt) > 0.6) h.knock = -1; }
    this.call(dt); this.rests += dt; this.time += dt; this.idle = him.steer || Math.abs(him.vx) > 40 || Math.abs(him.vy) > 40 || this.him.to >= 0 ? 0 : this.idle + dt;
    if (this.nest?.step(dt, this.him.to >= 0 || this.him.bed >= 0 ? null : him)) {
      out.push({ what: 'rock', x: this.nest.at.x, y: this.nest.at.y }); this.idle = 0; this.tried++; this.rests = 0;
      // (his push, and she had z's over her: that was it)
      this.beasts.forEach((b, i) => { if (b.wings && b.nods && b.mode === 'stroll' && b.sits > 0 && b.up >= 0) { const up = b.up; this.tip(b, i, out); out.pop(); Object.assign(b, { up, vy: 0, dozes: true, met: true, t: b.t + NEST.longer }); out.push({ what: 'lulled', who: i, x: b.x, y: b.y }); } });
    }
    const away = this.him.to >= 0 || this.him.bed >= 0;
    this.stamped += dt; this.beasts.forEach((b, i) => { if (!this.stamps(b, i, dt, him, away, out) && !this.lull(b, i, dt, out) && !this.copies(b, i, dt, out) && !this.beckons(b, i, dt)) this.beast(b, i, dt, him, away, out, hold); });
    this.pretends(dt, him, out);
    // (her friend is at the edge, looking down: she does not walk through her)
    for (const b of this.beasts) { const o = this.beasts[b.twin]; if (o?.becks >= 0 && b.mode === 'stroll' && b.up === o.up && Math.abs(o.x - b.x) < 92 && b.d === Math.sign(o.x - b.x)) b.d = -b.d as -1 | 1; }
    this.rims();
    // two who meet turn round
    for (const [i, a] of this.beasts.entries()) for (const b of this.beasts.slice(i + 1)) if (a.mode === 'stroll' && b.mode === 'stroll' && a.up === b.up && this.down(a) && this.down(b)) { const d = b.x - a.x; if (a.twin !== this.beasts.indexOf(b) && Math.abs(d) < 66 && a.d === Math.sign(d) && b.d === -a.d) { a.d = -a.d as -1 | 1; b.d = -b.d as -1 | 1; } }
    this.his(dt, him, out, hold);
    this.dull = this.calm >= 0 || this.beasts.some((b) => b.mode === 'over') ? 0 : this.beasts.some((b) => b.mode === 'stroll') ? this.dull + dt : this.dull; // (one on her way through the tree by its doors: it waits, and does not begin again)
    const soon = 1 + TREE.work.nods * this.works;
    if (this.dull >= TREE.nods[this.set] / soon && !this.beasts.some((b) => b.nods && b.mode === 'stroll')) {
      const b = this.beasts.filter((q) => q.mode === 'stroll' && q.up > 0 && q.hop < 0 && !q.climb && !this.gives(q) && !this.closed(q.up) && this.canReach(q) && !(q.wings && this.nest)).sort((p, q) => q.awake - p.awake)[0];
      if (b) Object.assign(b, { nods: true, sits: TREE.naps, yawn: 0 });
    }
    if (out.some((e) => e.what === 'full')) this.knows = true;
    if (him.grounded) this.spot = { x: him.x, y: him.y };
    const top = Math.max(-1, ...this.beasts.filter((q) => q.mode === 'stroll').map((q) => q.up)); this.below2 = him.grounded && top >= 2 && (this.r.floor - him.y) / TREE.storey < top - 1.5 && !this.beasts.some((q) => q.mode === 'over' || (q.mode === 'stroll' && q.up >= 0 && q.up < top)) ? this.below2 + dt : 0;
    return { out, hold };
  }
  /** she whom he can see to be up to something */
  private tells(e: SlyEvent[], out: TreeEvent[]) { const i = this.r.sly!, b = this.beasts[i]; for (const what of e) out.push({ what, who: i, x: b.x, y: b.y }); }
  /** ALL IN BED, AND ONE IS NOT ASLEEP (pretender.ts): her bed is empty while she is out */
  private pretends(dt: number, him: TreeHim, out: TreeEvent[]) {
    const i = this.r.sly; if (i === undefined || !(this.sly || this.beasts.every((b) => b.mode === 'bed'))) return;
    const b = this.beasts[i], h = this.hollows[b.hollow]; if (!this.sly) { const k = this.r.boughs.find((q) => q.up === h.up && (h.end < 0 ? q.x0 <= 0 : q.x1 >= this.r.w)); this.sly = new Pretender(h.x, h.y, h.end, k ? k.x1 - k.x0 : this.r.w, this.set); }
    const s = this.sly, e = s.step(dt, him, this.time + this.before); if (e.includes('peeps')) h.knock = 0;
    if (s.out && b.mode === 'bed') { Object.assign(b, { mode: 'sly', up: h.up, y: h.y }); h.full = null; h.t = 0; }
    if (s.out) Object.assign(b, { x: s.x, d: s.d });
    this.tells(e, out); if (!s.out && b.mode === 'sly') { Object.assign(b, { mode: 'bed', x: h.x, woken: s.phase === 'in' ? TREE.deep[this.set] : 0 }); h.full = i; h.t = 0; h.eye = 0; }
  }
  /** there is a place under her bough, near enough to her, for him to stand and knock */
  canReach(b: Pick<Beast, 'x' | 'up'>): boolean { const k = this.r.boughs[this.bough(b)], x = b.x - this.r.x, n = TREE.near - 15; return !!k && (b.up === 1 || this.r.boughs.some((q) => q.up === b.up - 1 && Math.min(q.x1, k.x1, x + n) - Math.max(q.x0, k.x0, x - n) > 24)); }
  /** SHE LOOKS OVER THE EDGE, down at him, and yawns: they never come down, and he waited below for nothing (READ-1, 12-25). One of two friends, he two storeys and more under her for so long; true while she does */
  private below2 = 0;
  private beckons(b: Beast, i: number, dt: number): boolean {
    b.becked = Math.max(0, b.becked - dt);
    // (knocked over there, or off it: that was that)
    if (b.becks >= 0 && (b.mode !== 'stroll' || b.up < 0 || b.hop >= 0 || !this.openEnd(b))) { b.becks = -1; b.becked = 5; }
    if (b.becks >= 0) { const f = this.fromEnd(b, this.openEnd(b) as -1 | 1); if (f > 34) { b.x += b.d * 95 * dt; return true; } b.becks += dt; if (b.becks > TREE.becks) { b.becks = -1; b.becked = 5; b.d = -b.d as -1 | 1; } return true; }
    const end = b.up >= 2 ? this.openEnd(b) : 0;
    if (b.twin < 0 || i > b.twin || b.mode !== 'stroll' || !end || b.climb || b.hop >= 0 || b.wings || b.sits > 0 || b.start >= 0 || b.again >= 0 || b.becked > 0 || this.gives(b) || this.below2 < TREE.waits || this.hears(b.up, b.x).length || this.calm >= 0) return false;
    b.becks = 0; b.d = end; return true;
  }
  /** so long since somebody lay there for him to roll (s); where he last stood */
  dull = 0; private spot = { x: -9999, y: 9999 };
  /** she is the one who wonders what he is up to: the last one out, or, when nothing has changed for long, the nearest over him */
  private curious(b: Beast): boolean {
    if (this.r.light && this.beasts.every((q) => q === b || q.mode === 'bed')) return true;
    if (this.dull < TREE.dull[this.set] || this.r.floor - this.spot.y < -1) return false;
    const over = this.beasts.filter((q) => q.mode === 'stroll' && q.up > 0 && Math.abs(this.spot.y - boughY(this.r, q.up) - TREE.storey) < 12);
    return over.length > 0 && over.reduce((p, q) => (Math.abs(q.x - this.spot.x) < Math.abs(p.x - this.spot.x) ? q : p)) === b;
  }
  /** she has wings: up she goes, and down again; and her nest answers */
  private flutter(b: Beast, i: number, out: TreeEvent[]) { Object.assign(b, { vy: -430, up: -1, start: 0, hop: -1, sat: -0.7, look: this.nest ? b.look : 0 }); out.push({ what: 'flutter', who: i, x: b.x, y: b.y }); b.flown++;
    if (this.nest) this.answer(b); else if (b.flown >= TREE.enough && !this.gives(b)) Object.assign(b, { nods: true, sits: TREE.naps, yawn: -1, naps: TREE.sat }); /* (three knocks of his: she waits for no fourth) */ }
  /** she is the nest's: a bump is for her to look up at it, till it has her */
  private nests(b: Beast): boolean { return !!this.nest && b.wings && !b.nods && b.mode === 'stroll' && !b.climb && !this.gives(b) && !(b.look > 0 && this.nest.gets); }
  /** a bump by her: the nest swings, and lights up, and down again she turns her head to it */
  private answer(b: Beast) { const n = this.nest!; n.stir(); b.peer = TREE.peers; if (b.hop < 0) b.d = n.x < b.x ? -1 : 1; if (n.gets) b.look = Math.max(b.look, NEST.hers[this.set] - NEST.soon); }
  /** so late that the night does its work, she nods off without the nest too: after three bumps by her, and the later the fewer. (Hands too slow to get under her had no way on) */
  private late1(b: Beast): void { const w = this.works; if (w >= 1 && !b.nods && !this.gives(b) && b.up > 0 && b.hop < 0 && !b.climb && !this.nest!.gets && (!this.nest!.shone || this.nest!.shone >= NEST.asked) && this.nest!.bumps >= TREE.enough - 3 * (w - 1)) Object.assign(b, { nods: true, sits: TREE.naps, yawn: 0, peer: 0 }); }
  /** which end of her bough is an open one: -1 left, 1 right, 0: neither */
  private openEnd(b: Pick<Beast, 'x' | 'up'>): -1 | 0 | 1 { const k = this.r.boughs[this.bough(b)]; return !k ? 0 : k.x0 > 0 ? -1 : k.x1 < this.r.w ? 1 : 0; }
  /** she lies against the bark at this end (-1, 1), and there is no bed for her; 0: no */
  private flat(b: Beast): -1 | 0 | 1 { const x = b.x - this.r.x, k = this.r.boughs[this.bough(b)], room = k ? Math.min(TREE.offBark, (k.x1 - k.x0) / 2 - 10) : TREE.offBark, e = x < room ? -1 : this.r.w - x < room ? 1 : 0; return e && !this.bedBy(b, e) ? e : 0; }
  /** that way her friend lies against her: she stays where she is. (Each rolled in from her end, on a short bough, and they shoved each other to and fro for a minute, and never got up) */
  private shoves(b: Beast, d: -1 | 1): boolean { const o = this.beasts[b.twin]; return o?.mode === 'over' && o.up === b.up && (o.x - b.x) * d > 0 && Math.abs(o.x - b.x) < TREE.push + 6 && this.inward(o) === -d; }
  /** she lies too near an open end, or flat at the bark: the way she rolls by herself; 0: she lies well */
  private inward(b: Beast): -1 | 0 | 1 { const e = this.openEnd(b); return (e && this.fromEnd(b, e) < this.inFrom(this.r.boughs[this.bough(b)]) ? -e : -this.flat(b)) as -1 | 0 | 1; }
  /** so far in from its open end nobody rests (px): on a short bough less, or she would roll into bed by herself */
  private inFrom(k: { x0: number; x1: number }): number { return Math.min(TREE.inFrom, (k.x1 - k.x0) / 2 - 10); }
  private fromEnd(b: Pick<Beast, 'x' | 'up'>, e: -1 | 1): number { const k = this.r.boughs[this.bough(b)]; return e < 0 ? b.x - this.r.x - k.x0 : this.r.x + k.x1 - b.x; }
  /** is there room for her in the bed at this end of her storey */
  private bedBy(b: Beast, e: -1 | 1): boolean { const h = this.hollowAt(b.up, e), o = this.beasts[b.twin]; return !!h && (h.full === null || (o?.mode === 'bed' && this.hollows[o.hollow] === h)); }
  /** there is, and she lies close by it, nothing between */
  private bedClose(b: Beast, e: -1 | 1): boolean { const k = this.r.boughs[this.bough(b)], x = b.x - this.r.x; return (!b.up || (!!k && (e < 0 ? k.x0 <= 0 : k.x1 >= this.r.w))) && (e < 0 ? x : this.r.w - x) <= TREE.close && this.bedBy(b, e); }
  /** THE GOLD RIM STAYS LIT till she is in, or up again (READ-1: it was out before the ball could be there): whose beds have shown themselves */
  private rims() { for (const b of this.beasts) if (b.mode === 'over' && b.rim && b.up >= 0) this.show(b.up); }
  /** the open beds for one who lies on this storey: there; else on the next one down that has any, for down is the way she rolls; else the lowest over it */
  private show(up: number) { const free = this.hollows.filter((h) => h.full === null), at = free.some((h) => h.up === up) ? up : (free.filter((h) => h.up < up).sort((p, q) => q.up - p.up)[0] ?? free.sort((p, q) => p.up - q.up)[0])?.up; for (const h of free) if (h.up === at) h.glow = TREE.dims; }
  /** he has rolled one to bed */
  rolled = false;
  /** he has once rolled somebody at a full bed: from then on the open ones show themselves (Easy: always) */
  knows = false;
  /** THE BEDS WITH ROOM BREATHE, all on her storey, while he is by one who lies: he sees that a bed is where she can go, and which of them is his to think out */
  breathes(h: Hollow, him: { x: number; y: number }): boolean { return (this.knows || this.set === 'easy') && h.full === null && this.calm < 0 && this.beasts.some((b) => b.mode === 'over' && b.up === h.up && Math.abs(him.y - b.y) < 20 && Math.abs(him.x - b.x) < 170); }
  /** she stands over him and stamps; true while she does */
  private stamps(b: Beast, i: number, dt: number, him: TreeHim, away: boolean, out: TreeEvent[]): boolean {
    const S = TREE.stamp; if (!this.r.knocks) return false;
    if (b.stamp < 0) {
      if (this.knocked || away || this.stamped < S.each || b.mode !== 'stroll' || b.up < 1 || b.hop >= 0 || b.climb || b.sits > 0 || b.yawn >= 0 || b.again >= 0 || b.start >= 0 || !him.grounded || Math.abs(him.y - b.y - TREE.storey) > 12 || Math.abs(him.x - b.x) > S.near || !this.under(b.x, b.y - 1, b.y + 1)) return false;
      b.stamp = 0; b.vx = 0; return true;
    }
    if (b.mode !== 'stroll' || b.up < 0) { b.stamp = -1; return false; }
    const was = b.stamp; b.stamp += dt;
    if (was < S.wind && b.stamp >= S.wind) { this.waves.push({ up: b.up, x: b.x, t: 0, down: true }); this.stamped = 0; out.push({ what: 'stamps', who: i, x: b.x, y: b.y }); }
    if (b.stamp > S.wind + S.rests) b.stamp = -1;
    return true;
  }
  /** her friend lies where she can come to her: on her own bough; with wings, anywhere */
  private comes(b: Beast): boolean {
    const o = this.beasts[b.twin], up = b.up < 0 ? Math.round((this.r.floor - b.y - 12) / TREE.storey) : b.up;
    return !!o && b.mode === 'stroll' && !b.climb && o.mode === 'over' && !this.gives(b) && (b.wings || (up > 0 && Math.abs(o.y - b.y) < 60 && this.bough({ x: o.x, up }) === this.bough({ x: b.x, up })));
  }
  /** SHE WON'T GO TO BED WITHOUT HER: at the door she stops, as long as her friend can come and lie down too (and gets up, if that takes too long). Rolled off at once she had left the harpy alone, whom no
   *  bump tips, and nobody could tell why */
  private awaits(b: Beast): boolean {
    const o = this.beasts[b.twin];
    return !!o && !this.gives(b) && !this.gives(o) && ((o.mode === 'home' && o.t < 3) || !!o.fly || this.comes(o));
  }
  /** the bough she is on: its number in the row, or -1 */
  private bough(b: Pick<Beast, 'x' | 'up'>): number { const x = b.x - this.r.x; return this.r.boughs.findIndex((k) => k.up === b.up && x >= k.x0 - 1 && x <= k.x1 + 1); }
  /** HER FRIEND LIES THERE: on her own bough she goes to her (with wings, from anywhere), looks, yawns, and lies down beside her; true while she does */
  private copies(b: Beast, i: number, dt: number, out: TreeEvent[]): boolean {
    const o = this.beasts[b.twin], r = this.r;
    if (!o) return false;
    if (b.fly) {
      const f = b.fly, u = Math.min(1, (f.t += dt) / f.for), e = u * u * (3 - 2 * u);
      if (o.mode === 'over' && o.up >= 0) f.x = this.beside(b, o);
      if (o.mode === 'over' && o.up >= 0) f.up = o.up;
      b.d = f.x < f.x0 ? -1 : 1; b.x = f.x0 + (f.x - f.x0) * e; b.y = f.y0 + (boughY(r, f.up) - f.y0) * e - Math.sin(Math.PI * u) * 34;
      if (u >= 1) { Object.assign(b, { up: f.up, y: boughY(r, f.up), fly: null, hop: -1, sat: 0, here: 0, vy: 0, d: o.x < b.x ? -1 : 1 }); }
      return true;
    }
    const near = o.up >= 0 && o.up === b.up && this.bough(o) === this.bough(b), far = o.x - b.x, s = (far < 0 ? -1 : 1) as -1 | 1;
    if (b.mode !== 'stroll' || o.mode !== 'over' || o.up < 0 || b.up < 0 || b.hop >= 0 || b.start >= 0 || b.again >= 0 || b.sits > 0 || !(near || b.wings) || /* (so sleepy that she is off to bed: late in the night they had lain down in turns, each as the other got up, 40 s long) */ (b.sees <= 0 && this.gives(b))) { if (!this.comes(b)) b.sees = 0; return false; }
    if (b.wings && (!near || Math.abs(far) > TREE.pair + 24)) { const x = this.beside(b, o); b.fly = { t: 0, for: 0.35 + Math.hypot(x - b.x, o.y - b.y) / 330, x0: b.x, y0: b.y, x, up: o.up }; b.up = -1; b.sees = 0; return true; }
    // (up to her; or a step back from her, if she stands too near)
    b.d = s; const way = this.beside(b, o) - b.x;
    if (Math.abs(way) > 1) { b.x += Math.sign(way) * Math.min(Math.abs(way), Math.max(BEASTS[b.kind].v, 60) * 1.5 * dt); return true; }
    b.sees += dt;
    if (b.yawn >= 0) b.yawn += dt; else if (b.sees > TREE.looks - 0.8) b.yawn = 0;
    // (as long as she has yet: they are up together)
    if (b.sees >= TREE.looks) { const up = b.up; this.tip(b, i, out); out.pop(); Object.assign(b, { up, vy: 0, t: Math.max(o.t, TREE.left[this.set]), dozes: true, sees: 0 }); if (!o.dozes) o.t = b.t; /* (once: she came back and back, and they lay there for good) */ o.dozes = true; out.push({ what: 'copies', who: i, x: b.x, y: b.y }); }
    return true;
  }
  /** a place beside her on her bough, on the side she comes from if there is room; on a short one as far from her as it goes */
  private beside(b: Beast, o: Beast): number {
    const k = this.r.boughs[this.bough(o)], s = o.x < b.x ? 1 : -1, in1 = (x: number) => (k ? Math.max(this.r.x + (k.x0 > 0 ? k.x0 + this.inFrom(k) : 30), Math.min(this.r.x + (k.x1 < this.r.w ? k.x1 - this.inFrom(k) : this.r.w - 30), x)) : x), a = in1(o.x + s * TREE.pair), c = in1(o.x - s * TREE.pair);
    return Math.abs(a - o.x) >= Math.min(TREE.pair, Math.abs(c - o.x)) - 1 ? a : c;
  }
  /** SHE LOOKS AT THE NEST: on its storey or up at it from the one below, near enough, and not cross: she stands and looks, left, right; true while she does. Long enough, and over she goes by herself */
  private lull(b: Beast, i: number, dt: number, out: TreeEvent[]): boolean {
    const n = this.nest, r = this.r, lulls = b.wings ? NEST.hers[this.set] : NEST.lulls[this.set];
    if (!n || !r.nest || b.mode !== 'stroll') { b.look = 0; b.glare = 0; return false; }
    // (its light is on as long as she is up, and it is in her eyes: she looks into it, blinks, cannot sleep. It swings, and the light sinks, and she is off. A bump lit it, and nobody saw what for: READ-1, 12-25)
    if (b.wings) { n.wakes(); const g = b.up >= 0 && b.hop < 0 && !b.climb && !n.gets && !b.nods ? 1 : 0; b.glare += (g - b.glare) * Math.min(1, dt * 7); if (g && b.sits <= 0 && b.up > 0) b.d = n.x < b.x ? -1 : 1; }
    if (b.wings && !b.nods && this.beasts.every((q) => q === b || q.mode === 'bed')) { n.waits(dt); this.late1(b); }
    if (b.peer > 0 && b.up >= 0 && b.hop < 0 && !b.climb) { b.peer = Math.max(0, b.peer - dt); b.d = n.x < b.x ? -1 : 1; b.vx = 0; b.awake += dt; if (b.start >= 0 && (b.start += dt) > 0.8) b.start = -1; return true; }
    if (b.nods && b.sits > 0) return false;
    const at = n.at, sees = b.up > 0 && b.up >= r.nest.up - 1 && b.hop < 0 && b.climb === 0 && (b.yawn < 0 || b.look > 0) && b.again < 0 && b.start < 0 && (Math.abs(b.x - n.x) < NEST.sees || b.wings);
    if (!sees || n.swing < NEST.rocks || (b.look <= 0 && this.beasts.some((q) => q !== b && q.look > 0))) { b.look = Math.max(0, b.look - dt / 2); return false; }
    if (b.look <= 0) b.d = n.x < b.x ? -1 : 1;
    b.look += dt; b.vx = 0; if (b.wings) b.awake += dt; if (b.wings && !n.gets) b.look = Math.min(b.look, lulls - NEST.yawns - 0.05);
    if (b.yawn >= 0) b.yawn += dt; else if (b.look > lulls - NEST.yawns) b.yawn = 0;
    b.gaze += (Math.max(-1, Math.min(1, (at.x - n.x) / 90)) - b.gaze) * Math.min(1, dt * (9 - 5 * Math.min(1, b.look / lulls)));
    if (b.look >= lulls) { const up = b.up; this.tip(b, i, out); b.t += NEST.longer; b.vy = 0; b.up = up; b.look = 0; b.dozes = true; out.push({ what: 'lulled', who: i, x: b.x, y: b.y }); }
    return true;
  }
  /** the next one: when the last is in bed, or after `every` s, and never more than `about` at once. Out of its own hollow, or the first that is open, from the top */
  private call(dt: number) {
    this.came += dt;
    this.quiet = this.beasts.some((b) => b.mode === 'over' || (b.mode === 'stroll' && b.up > 0)) ? 0 : this.quiet + dt;
    if (this.stayed && this.came < TREE.work.apart) return;
    const next = this.beasts.find((b) => b.mode === 'wait'), about = this.beasts.filter((b) => b.mode !== 'wait' && b.mode !== 'bed').length, any = this.beasts.some((b) => b.mode !== 'wait');
    if (!next || about >= (this.r.about ?? 3) || !(this.came >= (this.r.every ?? 14) || (any && (about ? this.quiet > TREE.quiet && this.came > 2.5 : this.came > 1)))) return;
    const own = this.hollows[next.hollow], h = own.full === null ? own : [...this.hollows].filter((q) => q.full === null).sort((p, q) => q.up - p.up)[0];
    this.came = 0;
    Object.assign(next, { mode: 'home', t: TREE.eyes, hollow: this.hollows.indexOf(h), x: h.x, y: h.y, d: -h.end });
    const twin = this.beasts[next.twin], stays = this.works >= (this.stayed ? TREE.work.every : TREE.work.stays) && !(next.wings && this.nest) && (this.tries || this.spares(next)); this.stayed = stays; if (stays) { next.stays = true; next.t = TREE.eyes + 0.7; if (twin) { twin.stays = true; } }
    if (twin?.mode === 'wait') Object.assign(twin, { mode: 'home', t: TREE.eyes + TREE.apart / BEASTS[next.kind].v, hollow: next.hollow, x: h.x, y: h.y, d: -h.end });
  }

  private beast(b: Beast, i: number, dt: number, him: TreeHim, away: boolean, out: TreeEvent[], hold: TreeHold) {
    const K = BEASTS[b.kind], { x: l, w } = this.r, rim = 30;
    b.reels = Math.max(0, b.reels - dt); if (!b.nods) b.naps = 0;
    for (const k of ['start', 'yawn', 'again'] as const) if (b[k] >= 0 && (b[k] += dt) > 0.8) b[k] = -1;
    if (b.mode === 'wait' || b.mode === 'bed') return;
    if (b.mode === 'home') {
      if ((b.t -= dt) > 0) return;
      const h = this.hollows[b.hollow];
      if (b.stays && (h.full === null || (this.beasts[b.twin]?.mode === 'bed' && this.hollows[this.beasts[b.twin].hollow] === h))) { this.tuck(b, i, h, out); return; }
      // (it has been filled meanwhile: by the first that is open)
      if (h.full !== null) { const q = this.hollows.find((k) => k.full === null); if (q) Object.assign(b, { hollow: this.hollows.indexOf(q), t: TREE.eyes, x: q.x, y: q.y }); return; }
      Object.assign(b, { mode: 'stroll', up: h.up, x: h.x - h.end * 6, y: h.y, d: -h.end, vy: 0, vx: 0, hop: -1, sat: 0, here: 0 });
      out.push({ what: 'out', who: i, x: b.x, y: b.y });
      return;
    }
    b.out += dt;
    b.calm = b.mode === 'stroll' && b.times ? b.calm + dt : 0;
    // (to get her breath up the bark is no rest: she ran there every 14 s, was never tired, and a hand that only sees her never got the last one)
    b.awake = b.mode !== 'stroll' ? 0 : b.sits > 0 ? b.awake : b.awake + dt;
    if (b.awake > TREE.tires / (1 + this.sleepy(b)) && b.up > 0 && b.hop < 0 && !b.nods && !(this.sleepy(b) && this.gives(b))) { b.sits = TREE.rests + Math.min(TREE.latest, TREE.late * b.late); if (!(b.wings && this.nest)) b.late++; b.awake = 0; b.yawn = 0; }
    if (b.calm > TREE.calms) { b.times--; b.calm = 0; }
    if (b.climb) {
      b.y -= TREE.climb * dt;
      if (b.y > boughY(this.r, b.climb)) return;
      Object.assign(b, { y: boughY(this.r, b.climb), up: b.climb, climb: 0, here: 0, sat: 0, sits: TREE.sits });
      const h = this.hollowAt(b.up, b.x - l < w / 2 ? -1 : 1);
      // (THE SAME PUSH, THE SAME END: he has rolled her at the trunk, and wherever a bed is open up there she is in it. Only one who was `sleepy enough` was: READ-1, 12-25, once so and once so, and nothing told them why)
      const e = b.x - l < w / 2 ? -1 : 1; if (h?.full === null && (this.gives(b) || (b.sent && !this.awaits(b)))) this.tuck(b, i, h, out); else if (b.sent && this.hollows.some((q) => q.end === e && q.up > b.up && q.full === null) && this.r.boughs.some((k) => k.up > b.up && (e < 0 ? k.x0 <= 0 : k.x1 >= w))) { b.sits = 0; this.run(b, e, i, out); b.sent = true; } else b.sent = false;
      return;
    }
    const end = (b.x - l < w / 2 ? -1 : 1) as -1 | 1, side = b.up < 0 ? undefined : this.hollowAt(b.up, end), past = (b.x - (end < 0 ? l : l + w)) * end;
    if (b.mode === 'over') {
      // (while it rolls, or falls, its time stands still: nobody gets up out of his paws, nor just short of the bed)
      if (b.up >= 0 && (Math.abs(b.vx) < 60 || !b.ball)) b.t -= dt;
      if (this.sleepy(b) && this.gives(b)) b.t = Math.min(b.t, TREE.work.naps);
      // he rolls it before him
      // (all but on top of it, he takes it along the way he runs: one that lies at a bough's edge he could not get behind)
      const d = b.x - him.x, s = Math.abs(d) < TREE.atop && Math.abs(him.vx) > 20 ? Math.sign(him.vx) : d < 0 ? -1 : d > 0 ? 1 : him.steer || 1, was = b.x;
      b.by = Math.max(0, b.by - dt);
      const pushed = !away && b.by <= 0 && this.him.yawn <= 0 && b.up >= 0 && him.grounded && Math.abs(him.y - b.y) < 10 && Math.abs(d) < TREE.push && him.vx * s > 20, open = b.up >= 0 ? this.openEnd(b) : 0;
      // (away from a bed close by: into it she rolls, past his feet)
      if (pushed && this.bedClose(b, -s as -1 | 1)) { Object.assign(b, { d: -s, by: TREE.by, vx: -s * TREE.back, ball: true }); out.push({ what: 'turns', who: i, x: b.x, y: b.y }); }
      // (away from the bed at the other end of her bough: the first time she only turns over, to the side to push from, and he is past her, there)
      else if (pushed && !b.turned && open && s === open && this.bedBy(b, -open as -1 | 1)) { Object.assign(b, { turned: true, d: s, by: 0.4, vx: 0, vy: -130, up: -1 }); out.push({ what: 'turns', who: i, x: b.x, y: b.y }); }
      else if (pushed) {
        b.x = him.x + s * TREE.push; b.vx = him.vx; b.ball = true;
        // (toward a bed that has one: who is in it says so at the first push, and the open ones show themselves)
        if (!this.rolled) b.rim = true; // (his first one: at the first push)
        const full = b.told ? undefined : this.hollowAt(b.up, s as -1 | 1); b.told = true;
        if (full && full.full !== null && open !== s && !this.bedBy(b, s as -1 | 1)) { full.leaf = TREE.tells; b.rim = true; this.knows = true; out.push({ what: 'taken', who: i, x: full.x, y: full.y }); }
      }
      // (by the open end nobody could push her: she rolls in)
      else if (open && !this.shoves(b, -open as -1 | 1) && Math.abs(b.vx) < TREE.rolls + 1 && this.fromEnd(b, open) < this.inFrom(this.r.boughs[this.bough(b)])) { b.vx = -open * TREE.rolls; b.x += b.vx * dt; }
      // (nor flat against the bark with no bed for her in it: nobody could get behind her there, and he hopped over her for ever)
      else if (b.up >= 0 && Math.abs(b.vx) < TREE.rolls + 1 && b.by <= 0 && this.flat(b) && !this.shoves(b, -this.flat(b) as -1 | 1)) { b.vx = -this.flat(b) * TREE.rolls; b.x += b.vx * dt; }
      else if (b.up >= 0) { b.vx -= Math.sign(b.vx) * Math.min(Math.abs(b.vx), TREE.slow * dt); b.x += b.vx * dt; } else b.x += b.vx * dt;
      // (one twin rolled against the other takes her along)
      const o = this.beasts[b.twin];
      if (o?.mode === 'over' && o.up === b.up && b.up >= 0 && Math.abs(b.vx) > 20 && (o.x - b.x) * b.vx > 0 && Math.abs(o.x - b.x) < TREE.push) { o.x = b.x + Math.sign(b.vx) * TREE.push; o.vx = b.vx; o.ball ||= b.ball; }
      const e = (b.x - l < w / 2 ? -1 : 1) as -1 | 1, wall = e < 0 ? l + rim : l + w - rim;
      if ((b.x - wall) * e > 0) {
        // (in the air by the bark, bumped where she sat: she comes down again there. Taken for one rolled at it she was thrown across the tree, away from an open hollow beside her)
        if (b.up < 0) { b.x = wall; b.vx = 0; } else {
        const h = this.hollowAt(b.up, e), o = this.beasts[b.twin];
        b.x = wall;
        // (nobody has pushed her: she lies before the door)
        if (h && !b.ball && this.bedBy(b, e) && !this.gives(b)) { b.vx = 0; b.x = wall - e * 12; } else {
        const stays = h?.full === null && this.awaits(b);
        if (h && !stays && (h.full === null || (o?.mode === 'bed' && this.hollows[o.hollow] === h))) { this.tuck(b, i, h, out); return; }
        if (!stays && b.up >= 0 && (this.closed(b.up) || (h && b.up < topOf(this.r) && this.gives(b)))) { if (h) { h.knock = 0; out.push({ what: 'full', who: i, x: h.x, y: h.y }); } b.times++; const his = b.ball; this.run(b, e, i, out); b.sent = his; return; }
        // (at a full one it rolls back, past him; and on Normal it has little time left: he can still turn it round, if he is quick)
        if (stays) b.vx = 0; else if (h && (was - wall) * e < 0) { h.knock = 0; b.vx = -e * TREE.back; b.by = TREE.by; if (this.set === 'normal') b.t = Math.min(b.t, TREE.wrong + this.tired(b) - TREE.late); out.push({ what: 'full', who: i, x: h.x, y: h.y }); } else if (!h) { b.vx = -e * TREE.back; b.by = TREE.by; }
        } }
      }
      if (b.t <= 0 && b.up >= 0) { Object.assign(b, { mode: 'stroll', vx: 0, again: 0, hits: 0, d: d < 0 ? -1 : 1, times: b.times + 1, hop: -1, sat: 0 }); out.push({ what: 'up', who: i }); }
    } else if (b.up >= 0 && b.sits > 0) { b.sits -= dt; if (b.nods && b.sits <= 0 && this.idle < TREE.tries && (b.naps += dt) < (this.works >= 1 ? TREE.tries : TREE.sat - TREE.naps)) b.sits = 0.01; if (b.nods && b.sits <= 0) { const up = b.up; this.tip(b, i, out); Object.assign(b, { up, vy: 0, dozes: true }); } }
    else if (b.up >= 0 && b.yawn < 0 && b.again < 0 && b.reels <= 0) {
      const home = b.hop < 0 && this.gives(b) ? this.homeward(b) : null;
      if (home) { b.d = home.d; if (home.up && end === b.d && past > -rim - 4) { this.run(b, end, i, out); return; } }
      // (at an end: in, if the way through is open; else about)
      if (b.d === end && past > -8 && b.hop < 0) {
        if (side?.full === null && this.gives(b)) { this.tuck(b, i, side, out); return; }
        const to = side ? this.way(side) : null;
        if (to) { Object.assign(b, { times: 0, mode: 'home', t: TREE.inside, hollow: this.hollows.indexOf(to), x: to.x, y: to.y, up: -1 }); return; }
      }
      if (b.d === end && past > -rim && b.hop < 0 && !home && !(side && this.way(side))) b.d = -end as -1 | 1;
      // (nothing open for her from here down: up through the gap over her)
      // (nothing open for her from here down. A while she stays on her bough, and turns at its edge: his to bump. Then for the end under the nearest open one, down through a gap if it is on the
      //  other side of one, and up the bark there)
      const shut = b.hop < 0 && !home && this.shutIn(b.up), goes = shut && b.here > (b.up ? TREE.walks : TREE.foot);
      if (goes) { b.d = this.under1(b.up, this.ends(b) ?? end); if (end === b.d && past > -rim - 4) { this.run(b, end, i, out); return; } }
      // (at the foot she makes straight for a way up: nobody can bump her down there)
      else if (b.up === 0 && b.hop < 0 && !shut && !home) { const ways = this.hollows.filter((h) => h.up === 0 && this.way(h)).sort((p, q) => Math.abs(p.x - b.x) - Math.abs(q.x - b.x))[0]; if (ways) b.d = ways.end; }
      // (she stays on her bough: turns at its edge. On the lowest one so long too, when from the foot she would only come back to it: off its short end she was down there half the time, and he waited)
      const stays = b.up > 0 && !goes && !this.gives(b) && (b.up === this.r.nest?.up || (b.twin >= 0 && this.beasts[b.twin].mode !== 'bed') || shut || (b.up === 1 && b.here <= TREE.walks && !this.hollows.some((h) => h.up > 1 && h.full === null))), room = stays && b.hop < 0 ? this.room(b, rim) : Infinity;
      if (room < 24 && this.room({ ...b, d: -b.d as -1 | 1 }, rim) > room) b.d = -b.d as -1 | 1;
      let lure = Infinity;
      // THE LAST ONE OUT, among light sleepers, is a curious one: he stands under her bough where nobody snores, and she comes to look, right over him: so he lures her. And she turns back where somebody
      // snores, unless she is on her way to the bark. (He stood there and waited for her, half a minute: W8-PITCH-1)
      if (b.up > 0 && b.hop < 0 && !home && !goes && this.curious(b)) {
        const q = this.r.boughs.find((k) => k.up === b.up && b.x - l >= k.x0 - 1 && b.x - l <= k.x1 + 1), at = this.dull < TREE.dull[this.set] ? him : this.spot, under = (at !== him || him.grounded) && Math.abs(at.y - b.y - TREE.storey) < 12 && !!q && at.x - l > q.x0 && at.x - l < q.x1 && !this.hears(b.up, at.x).length, far = q ? Math.max(l + q.x0 + 34, Math.min(l + q.x1 - 34, at.x)) - b.x : 0;
        if (under) { lure = Math.abs(far); if (lure > 24) b.d = far < 0 ? -1 : 1; } else if (this.hears(b.up, b.x + b.d * 14).length && !this.hears(b.up, b.x - b.d * 14).length) b.d = -b.d as -1 | 1;
      }
      if (b.kind === 'ocelot' && b.up > 0 && !stays && !b.hits && b.peek >= 0 && this.room(b, 0) < 10 && !this.under(b.x + b.d * 14, b.y - 1, b.y + 1)) { b.peek = b.peek ? b.peek - dt : TREE.peeks; if (b.peek > 0) return this.touch(b, i, him, away, out, hold); b.peek = -1; }
      if (!K.hop) b.x += b.d * this.speed(b) * (b.up === 0 ? TREE.trot : 1) * dt;
      else if (b.hop < 0) { if ((b.sat += dt) >= K.hop.down[this.set] / ((this.set === 'easy' ? 1 : b.quick * AGAIN[Math.min(b.times, 2)]) * (b.up === 0 ? 2 * TREE.trot : 1) * (b.drowsy ? TREE.drowsy : 1))) { b.hop = 0; b.from = b.x; b.far = stays ? Math.max(0, Math.min(K.hop.far, lure, this.room(b, rim) - 10)) : Math.min(K.hop.far, lure); /* (on her way down to her bed: into the gap, not over it. She had hopped to and fro across it for ever) */ if (home && !home.up && this.openEnd(b) === b.d) b.far = Math.min(b.far, this.room(b, 0) + 24); } }
      else {
        b.hop = Math.min(K.hop.t, b.hop + dt);
        const u = b.hop / K.hop.t, rimAt = b.d < 0 ? l + (side ? 2 : rim) : l + w - (side ? 2 : rim);
        b.x = b.from + b.d * b.far * u; if ((b.x - rimAt) * b.d > 0) b.x = rimAt;
        b.y = boughY(this.r, b.up) - Math.sin(Math.PI * u) * K.hop.high;
          // (one with wings only goes up again: that had tipped the harpy of the nest too, now and then, and nobody could tell why. W8-PITCH-1)
        // (she comes down where the bough still shakes: over she goes. So he bumps where she is going to land)
        if (b.hop >= K.hop.t) { b.hop = -1; b.sat = 0; b.y = boughY(this.r, b.up); const w = this.gives(b) ? undefined : this.waves.find((q) => !q.down && q.up === b.up && Math.abs(q.x - b.x) <= TREE.on && this.under(b.x, b.y - 1, b.y + 1)); if (w) { if (b.wings) this.flutter(b, i, out); else this.tip(b, i, out); return; } }
      }
    }
    // off an edge, and down; a leap up through the gap, and on over the nearer edge of it
    b.here = b.up >= 0 && b.mode === 'stroll' ? b.here + dt : 0;
    if (b.up >= 0 && b.hop < 0 && !this.under(b.x, b.y - 1, b.y + 1)) { b.up = -1; b.peek = 0; b.vy = 0; if (b.mode === 'stroll') b.vx = b.d * Math.max(50, this.speed(b) * 0.6); }
    if (b.up < 0) {
      b.vy = Math.min(TREE.down, b.vy + TREE.g * dt);
      if (b.mode === 'stroll') {
        b.x = Math.max(l + rim, Math.min(l + w - rim, b.x + b.vx * dt));
      }
      const y = b.y + b.vy * dt, f = b.vy > 0 ? this.under(b.x, b.y, y) : null;
      b.y = f ? f.y : y;
      // (on the ground, on her back: the low door shows itself)
      if (f && !f.up && b.mode === 'over' && b.vy > 200) b.rim = true;
      if (f) { b.up = f.up; b.vy = 0; if (b.mode === 'stroll') { if (b.vx) b.d = b.vx < 0 ? -1 : 1; b.vx = 0; } }
    }
    this.touch(b, i, him, away, out, hold);
  }
  /** where she will come down from the edge she looks over: that floor's height */
  below(b: Beast): number { return this.under(b.x + b.d * 24, b.y + 4, Infinity)?.y ?? this.r.floor; }
  /** he and one who is up: on its back from above, a bounce; else they both yawn */
  private touch(b: Beast, i: number, him: TreeHim, away: boolean, out: TreeEvent[], hold: TreeHold) {
    const K = BEASTS[b.kind];
    if (b.mode !== 'stroll' || away || this.him.safe > 0 || this.him.yawn > 0) return;
    const d = b.x - him.x;
    if (Math.abs(d) > TREE.meet || him.y < b.y - K.high || him.y - TREE.tall > b.y - 6) return;
    if (him.vy > 60 && him.y < b.y - K.high * 0.5) { hold.toss = 420; b.start = 0; b.d = d < 0 ? -1 : 1; this.him.safe = 0.35; out.push({ what: 'bounce', who: i }); return; }
    this.him.yawn = TREE.yawn[this.set]; this.him.safe = this.him.yawn + TREE.after; b.yawn = 0;
    out.push({ what: 'yawn', who: i });
  }
  /** the end of the tree her own bough comes to (none, or both: null) */
  private ends(b: Pick<Beast, 'x' | 'up'>): -1 | 1 | null { const x = b.x - this.r.x, q = this.r.boughs.find((k) => k.up === b.up && x >= k.x0 - 1 && x <= k.x1 + 1); return !q || (q.x0 <= 0) === (q.x1 >= this.r.w) ? null : q.x0 <= 0 ? -1 : 1; }
  /** how far she can go on her bough the way she looks, to its edge or to the bark (px) */
  private room(b: Pick<Beast, 'x' | 'up' | 'd'>, rim: number): number { const x = b.x - this.r.x, q = this.r.boughs.find((k) => k.up === b.up && x >= k.x0 - 1 && x <= k.x1 + 1); return q ? (b.d < 0 ? x - Math.max(q.x0, rim) : Math.min(q.x1, this.r.w - rim) - x) : Infinity; }
  /** so sleepy by now that it goes to bed of itself */
  private gives(b: Beast): boolean { return this.wants(b) && (this.handled(b) || b.spared); }
  /** he has had a hand in it: bumped her or her friend, or rolled one of them; or he is at it and only comes too late (hands half a second late knocked and knocked in the crown, hit nobody, and never got her to bed) */
  private handled(b: Beast): boolean { const o = this.beasts[b.twin]; return b.met || b.ball || !!o?.met || !!o?.ball || this.tries; }
  /** he is at it in this tree */
  private get tries(): boolean { return this.tried >= TREE.knocks && this.rests < TREE.since; }
  /** AT LEAST THREE NEED HIM (the lead, 12-25; DIRECT-57 touched nothing for 17 s, and four of five had gone to bed): so late that the night does its work, those he has bumped go of themselves, for he is trying; of those he
   *  never touched only so many that three are left (in a tree of three or fewer, none). They stumble about and sit down tired as ever, and get up again. She may (and her friend with her)? */
  private spares(b: Beast): boolean { const o = this.beasts[b.twin], two = o && !o.spared && o.mode !== 'bed' ? 2 : 1; if (this.beasts.filter((q) => q.spared).length + two > Math.max(0, this.beasts.length - TREE.needs)) return false; b.spared = true; if (two > 1) o!.spared = true; return true; }
  /** so sleepy, whoever is to thank for it */
  private wants(b: Beast): boolean { if (this.r.gives !== undefined && !this.rolled && this.works < 1) return false; const w = this.sleepy(b), n = this.r.gives ?? (this.r.light ? TREE.gives : Infinity); return b.late >= (w ? Math.max(1, Math.min(n, TREE.gives) - TREE.work.gives * w) : n); }
  /** its way to a bed: one on its own storey; else up the bark under the lowest that is open over it; else down, by the gap */
  private homeward(b: Beast): { d: -1 | 1; up: boolean } | null {
    const open = this.hollows.filter((h) => h.full === null), near = (q: Hollow[]) => q.sort((h, k) => Math.abs(h.x - b.x) - Math.abs(k.x - b.x))[0], here = near(open.filter((h) => h.up === b.up));
    if (here) return { d: here.end, up: false };
    const over = open.filter((h) => h.up > b.up), low = Math.min(...over.map((h) => h.up));
    if (over.length) return { d: near(over.filter((h) => h.up === low)).end, up: true };
    const row = this.r.boughs.filter((q) => q.up === b.up), x = b.x - this.r.x, own = row.find((q) => x >= q.x0 - 1 && x <= q.x1 + 1);
    return open.length && own ? { d: own.x1 < this.r.w ? 1 : -1, up: false } : null;
  }
  /** (two friends have one bed: in at any door, she comes out in the one her friend lies in) */
  private tuck(b: Beast, i: number, door: Hollow, out: TreeEvent[]) { const o = this.beasts[b.twin], h = o?.mode === 'bed' ? this.hollows[o.hollow] : door; Object.assign(b, { mode: 'bed', drowsy: false, x: h.x, y: h.y, vx: 0, vy: 0, t: 0, hollow: this.hollows.indexOf(h) }); h.full = i; h.t = 0; h.eye = 0; if (b.ball) this.rolled = true; out.push({ what: 'tucked', who: i, x: h.x, y: h.y }); }
  /** up the bark at this end, to the next storey that has a bough there */
  private run(b: Beast, end: -1 | 1, i: number, out: TreeEvent[]) { Object.assign(b, { mode: 'stroll', climb: this.r.boughs.filter((k) => k.up > b.up && (end < 0 ? k.x0 <= 0 : k.x1 >= this.r.w)).sort((p, q) => p.up - q.up)[0]?.up ?? b.up + 1, up: -1, x: end < 0 ? this.r.x + 26 : this.r.x + this.r.w - 26, vx: 0, vy: 0, hop: -1, d: -end }); out.push({ what: 'climbs', who: i }); }
  /** the end she goes up by from storey `up`: under the lowest open hollow over her; none is, or one at each end: the nearer, `near` */
  private under1(up: number, near: -1 | 1): -1 | 1 { const open = this.hollows.filter((h) => h.up > up && h.full === null).sort((a, b) => a.up - b.up || (a.end === near ? -1 : 1))[0]; return open?.end ?? near; }
  /** can nobody on this storey be put to bed: every hollow from here down is full */
  private closed(up: number): boolean { return up < topOf(this.r) && this.hollows.every((h) => h.up > up || h.full !== null); }
  /** is nothing open for one on this storey: at the foot, no way out of it; higher up, every hollow full from there down */
  private shutIn(up: number): boolean { return up < topOf(this.r) && this.hollows.every((h) => h.up > up || (up ? h.full !== null : !this.way(h))); }
  /** a step of his way home: to the bark at the end his bough comes to; up or down it to the bed's storey; and if the bed is at the other end, down to the foot, across, and up there */
  private pad(p: { x: number; y: number }, h: Hollow, dt: number): { x: number; y: number; d: -1 | 1; bark: boolean } {
    const l = this.r.x + TREE.half, R = this.r.x + this.r.w - TREE.half, end = (e: -1 | 1) => (e < 0 ? l : R), side = p.x <= l + 1 ? -1 : p.x >= R - 1 ? 1 : 0, foot = Math.abs(p.y - this.r.floor) < 1;
    const row = (up: number) => Math.abs(p.y - boughY(this.r, up)) < 1, at = [1, 2, 3].find(row) ?? 0, walk = (e: -1 | 1) => { const x = end(e), go = TREE.pads * dt; p.x = Math.abs(x - p.x) <= go ? x : p.x + Math.sign(x - p.x) * go; return { ...p, d: e, bark: false }; };
    const climb = (y: number, e: -1 | 1) => { const go = TREE.bark * dt; p.y = Math.abs(y - p.y) <= go ? y : p.y + Math.sign(y - p.y) * go; return { ...p, d: e, bark: true }; };
    if (!side) { const x = p.x - this.r.x, b = at ? this.r.boughs.find((q) => q.up === at && x >= q.x0 - 8 && x <= q.x1 + 8) : undefined; return walk(foot || !b ? h.end : b.x0 <= 0 && b.x1 >= this.r.w ? h.end : b.x0 <= 0 ? -1 : 1); }
    if (side === h.end) return climb(h.y, h.end);
    return foot ? walk(h.end) : climb(this.r.floor, side);
  }
  private his(dt: number, him: TreeHim, out: TreeEvent[], hold: TreeHold) {
    const me = this.him;
    me.safe = Math.max(0, me.safe - dt);
    if (me.yawn > 0) { me.yawn = Math.max(0, me.yawn - dt); }
    const out1 = (h: Hollow) => ({ x: h.x - h.end * (TREE.half + 6), y: h.y, d: -h.end as -1 | 1 });
    if (me.to >= 0) {
      hold.held = hold.hidden = true;
      if ((me.via -= dt) > 0) return;
      const h = this.hollows[me.to];
      // (somebody has just been put to bed there: none can, he is in here; but never into a full one)
      me.to = -1; me.safe = Math.max(me.safe, 0.8); hold.held = hold.hidden = false; hold.to = out1(h);
      return;
    }
    if (me.bed >= 0) {
      hold.held = hold.hidden = true;
      me.bed += dt;
      // (the last tree: he sleeps, and that is the end of it. It began again a few seconds later, and took the best of it away: W8-PITCH-1)
      if (!this.r.next && !this.r.again) return;
      if (me.bed < (this.r.next ? TREE.up : TREE.snore)) return;
      const h = this.hollows[me.in];
      me.bed = me.in = -1; me.safe = 1.5; this.night++; this.wake(); hold.held = hold.hidden = false; hold.to = out1(h); out.push({ what: 'night' });
      return;
    }
    const all = this.beasts.every((b) => b.mode === 'bed') && (this.r.sly === undefined || this.sly?.phase === 'in');
    this.calm = all ? Math.max(0, this.calm) + dt : -1;
    const at = him.grounded && me.yawn <= 0 ? this.hollows.find((h) => h.full === null && Math.abs(h.y - him.y) < 4 && Math.abs(h.x - him.x) < TREE.his) : undefined, inTo = at && him.steer === at.end && Math.abs(at.x - him.x) < TREE.mouth;
    me.still = at && all && !him.steer && Math.abs(him.vx) < 5 ? me.still + dt : 0;
    // (no thumb, and not beside it: by himself)
    if (all && !at && (me.goes || (him.grounded && Math.abs(him.vx) < 5)) && !him.steer && me.yawn <= 0) {
      if (!me.goes && (me.off += dt) < TREE.alone) return;
      const h = this.hollows.find((q) => q.full === null);
      if (h) { me.goes ??= { x: him.x, y: him.y }; hold.held = true; hold.goes = this.pad(me.goes, h, dt); }
      return;
    }
    me.off = 0; me.goes = null;
    if (!at) return;
    if (all) { if (inTo || me.still >= TREE.still) { me.bed = 0; me.in = this.hollows.indexOf(at); at.full = HIS; at.t = 0; hold.held = hold.hidden = true; out.push({ what: 'his', x: at.x, y: at.y }); } return; }
    const to = inTo ? this.way(at) : null;
    if (to) { me.via = TREE.through; me.to = this.hollows.indexOf(to); hold.held = hold.hidden = true; out.push({ what: 'through', x: at.x, y: at.y }); }
  }
}

/** he may go this far to the side at this height: into the mouth of a hollow that leads on (or, all in bed, is his); else the bark holds him */
export function sideAt(t: NightTree, end: -1 | 1, y: number): number {
  const { x, w } = t.r, h = t.hollows.find((q) => q.end === end && q.full === null && y <= q.y + 1 && y > q.y - 40);
  return (end < 0 ? x : x + w) + end * (h && (t.calm >= 0 || t.way(h)) ? 0 : -TREE.half);
}

/** what is wrong with a tree, in words (direct/lay.ts throws them) */
export function treeFaults(r: NightTreeRow): string[] {
  const bad: string[] = [], at = `the night tree at x ${r.x}`, top = topOf(r);
  if (r.w > 640) bad.push(`${at}: ${r.w} wide: upright he would be under 45 px tall (640 at the most)`);
  if (top > 3) bad.push(`${at}: a bough on storey ${top}: sideways on the lowest phone he would be under 40 px tall (3 at the most)`);
  if (!top) bad.push(`${at}: no bough: nothing to bump`);
  for (let k = 1; k <= top; k++) {
    const row = r.boughs.filter((b) => b.up === k).sort((a, b) => a.x0 - b.x0);
    if (!row.length) { bad.push(`${at}: no bough on storey ${k}: nobody gets from ${k - 1} to ${k + 1}`); continue; }
    // (an end with no bough is no fault below the top, as long as no hollow is there: who climbs the bark goes on to the next)
    for (const [e, on] of [[-1, row[0].x0 <= 0], [1, row[row.length - 1].x1 >= r.w]] as const) if (!on && (k === top || (k === 1 && !row.some((b) => b.x0 <= 0 || b.x1 >= r.w)) || r.hollows.some((h) => h.up === k && h.end === e))) bad.push(`${at}: storey ${k} does not reach both ends of the tree: a hollow there would hang in the air`);
    if (row.some((b) => b.x0 < 0 || b.x1 > r.w || b.x1 - b.x0 < 80)) bad.push(`${at}: a bough on storey ${k} is under 80 long, or out of the tree`);
    const gaps = [row[0].x0, ...row.slice(1).map((b, i) => b.x0 - row[i].x1), r.w - row[row.length - 1].x1];
    if (!(Math.max(0, ...gaps) >= 100)) bad.push(`${at}: storey ${k} has no gap of 100: he can't get up to it`);
  }
  for (const [i, h] of r.hollows.entries()) { if (h.up > top) bad.push(`${at}: hollow ${i + 1} is on storey ${h.up}: there is none`); if (r.hollows.findIndex((q) => q.up === h.up && q.end === h.end) !== i) bad.push(`${at}: two hollows at one end of storey ${h.up}`); }
  for (const h of r.hollows) { const b = r.boughs.find((q) => q.up === h.up && (h.end < 0 ? q.x0 <= 0 : q.x1 >= r.w)); if (b && b.x1 - b.x0 < TREE.least) bad.push(`${at}: the bough at the ${h.end < 0 ? 'left' : 'right'} end of storey ${h.up} is ${b.x1 - b.x0} long and has a hollow: ${TREE.least} at the least, or he hops over her there and is off it`); }
  if (r.via) bad.push(...tipFaults(r.via), ...(r.next ? [] : [`${at}: doors that lead to no tree`]));
  if (!r.hollows.some((h) => h.up === 0)) bad.push(`${at}: no hollow at the foot: one who falls there on its back can't be put to bed`);
  const beds = r.beasts.filter((b) => !b.twin).length;
  if (r.hollows.length !== beds + 1) bad.push(`${at}: ${beds} beds for ${r.beasts.length} to put to bed and ${r.hollows.length} hollows: one each, and one for him (two friends share one)`);
  r.beasts.forEach((b, i) => { if (b.twin && (!i || r.beasts[i - 1].twin || r.beasts[i - 1].wings)) bad.push(`${at}: animal ${i + 1} is a friend of the one before her: there must be one, with no other friend, and she must be one a bump can tip`); });
  for (const [i, b] of r.beasts.entries()) if (!r.hollows[b.hollow]) bad.push(`${at}: animal ${i + 1} comes out of hollow ${b.hollow + 1}: there is none`);
  if (r.log) {
    if (r.log.over < TREE.tall + 4 || r.log.over > TREE.storey - TREE.thick) bad.push(`${at}: the log ${r.log.over} over the foot: it hangs under the lowest bough, and he walks under it (${TREE.tall + 4} to ${TREE.storey - TREE.thick})`);
    if (!r.boughs.some((b) => b.up === 1 && b.x0 <= r.log!.x - r.log!.w / 2 && b.x1 >= r.log!.x + r.log!.w / 2)) bad.push(`${at}: the log hangs from nothing: the lowest bough must be over all of it`);
  }
  return bad;
}
