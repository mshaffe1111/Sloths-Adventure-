/**
 * woodVoice — WHOEVER SPEAKS, EVERYBODY COMES (8-9, a gray toy; reference/design/v2/w8-picks.md, as the lead changed it at 4:10 PM on 12-24; ENG-W6BASKET). The rule alone, no drawing, no engine:
 *  - A WORD is a place. The little ones in hearing run to it and sit down there; so does every moth. Nobody follows by himself, and nobody has to be told to wait: they wait when nobody speaks.
 *  - HIS CALL (a tap) carries a little way. DOT, ASLEEP ON HIS HEAD, talks when he lands from a second hop, however softly, or comes down hard (WOOD.loud: a drop off a branch), and she carries right across the wood; but only UP ON A BOUGH. Down on the ground she only mumbles, and nobody stirs (three players lost little ones there to a call they had not made, 12-24).
 *  - A DIP in their road is where it does not find them: who SITS in one is not taken, who still runs is. The first of them says so himself: a little one sits in it, whispers to him, and the moth comes down on the whisper, looks right over the little one, and flies home (READ-2, 12-24: the first moth was the hardest place, and nobody saw what a dip is for).
 *  - A MOTH as big as a door comes down on the word, looks who said it, and flies home. Who sits or runs in its reach there is carried back to the last leaf; it shoves Pokey off.
 *  - THE NIGHT BLOOM over a hole: he hangs from it as long as a thumb holds him there, and what he calls from it goes over the hole on him. This one time he must hold on.
 *  - ASLEEP, one little one hears nobody, and no moth takes her: a pillow of moss lies on the road, and the littlest curls up on it. The others, running over her, wake her. So he calls from where their road goes across her.
 *  So where he speaks is everything: on the ground the moth comes down on the little ones; from up on a branch they sit below it, where it never looks. And then he has to be gone from there, softly.
 */
import type { Platform } from './types.ts';
import { PHYS } from './physics.ts';

export const WOOD = {
  /** he lands harder than this (px/s, in the step before he touches down): a hop's 652 at the most is quiet; two flicks land at 697 to 865, a drop of 130 px at 720 */
  loud: 690,
  /** how far a word is heard (px): his, and hers */
  hears: { him: 520, dot: 860, /** and the little ones, who are waiting for it, hear him so much further than a moth does: the hindmost of them still from his next place */ more: 45 },
  /** the bloom: his feet hang so far under it (px); he catches it so near, sideways and up or down, from any ordinary jump (it was 44 and 118: one hop went under it, two quick ones over; the lead, 12-25); he hangs there by himself, thumb or no thumb, as on every vine in the game (the lead, 12-24, 9:50 PM); it takes him again no sooner than this (s). A flick swings him off that way, so far beyond the hole's edge (px), so long (s) and so high (px); not the second flick of the jump that brought him (s). A pull down drops him */
  bloom: { feet: 128, /** its hole's bed lies so far under the road (px) */ bed: 170, near: [92, 190], again: 1, swing: { past: 62, long: 0.6, high: 96, not: 0.45 }, /** a push swings him so far that way (px), at the most so far; how strongly, and how soon it is calm */ sway: { far: 26, most: 44, pull: 46, calm: 3.4 }, /** nobody calls: they come over him by themselves after so long (s), so one thumb is enough; and back over her, who sleeps on him, after so long more if he has called at all before (he is thinking, let him) */ alone: 2.5, thinks: 6 },
  /** a little one: how fast it runs, climbs and slides down (px/s), how high a step it climbs (px: no branch), and side by side so far apart */
  kid: { run: 215, climb: 200, slide: 420, step: 62, /** beside each other they sit so far from the middle: the first, and each one further out (px); the hindmost still hears him from his next place */ seat: [6, 27] },
  /** a moth: it lifts its feelers this long (s), flies so fast (px/s) but never quicker than this (s), looks this long (Easy shorter); its reach to each side, up and down (px) */
  moth: { feelers: 0.45, fly: 520, least: 0.85, looks: 2.2, easy: 1.7, reach: 86, tall: 70, carry: 400, beside: 84, /** the first one: its feelers go up so much later (s), and it flies so many times longer */ slow: { feelers: 0.35, long: 1.85 }, /** home again it turns round and folds its wings first, so long (s): who is just running by gets by */ settles: 0.8, /** a restless one: looks and settles only so long (s) */ quick: { looks: 0.5, settles: 0.2 }, /** three have been taken by this one: it lifts its feelers so much longer (s), and looks away so many times longer */ kind: { misses: 3, feelers: 0.45, looks: 1.7 }, /** asleep on the ground and pushed against twice within so long (s): it turns over in its sleep and he walks by, till he is so far off (px) */ turns: { within: 2.5, gone: 118 }, /** awake it shoves him once, and then none of them does for so long (s): between two of them he was thrown from one to the other */ calm: 1.8, /** whom it takes it sets down on the last leaf behind that place, and never further back than this (px; READ-1 went back a whole room for one, 12 and 17 s) */ back: 560, /** never so near a moth's bed (px) */ off: 140 },
  /** a whisper from the dip: he is so near (px); it counts when he was so near as the moth looked (px); else once more, so long after (s) */
  whisper: { near: 325, saw: 420, again: 2, /** then he steps out of the dip to him, so far (px), whispers again, and now she takes him up and puts him back: seen once, before it has cost anything (the lead, 12-25); she looks at him so long first (s) */ out: 92, looks: 0.7 },
  /** the first of his own that a moth finds she only lifts, so long (s), and sets down where it was; and for so long after no moth takes it (s) */
  first: { lifts: 1.3, spared: 3, aside: 66 },
  /** a pillow: she curls up so near its middle (px), and who runs by her so near wakes her, when she has slept so long (s) */
  pillow: { near: 8, bump: 34, /** he calls so near her (px) that he stands beside her */ beside: 110, least: 0.3, /** she says it first, so long that it is read (s); then "oof!", flat, so long; then she is up */ says: 0.75, oof: 0.85, /** he has stepped on her himself: "oof!", and then so long what she wants (s) */ soft: 3 },
  /** the quiet place: he stands still so long (s), then one after another leans on him; and then she says something, twice */
  rest: { still: 0.8, each: 0.7, says: [3.4, 7.5], stays: 3 },
  /** the old one: down his trunk, along the road, and when they are all home (px/s); her second word no sooner than this after the first (s) */
  elder: { climbs: 130, walks: 70, last: 120, hears: 700, answers: 2.6, /** he lets her finish first (s) */ waits: 1.1 },
  /** she has stirred on his back: so long he stands till she sleeps again (s) */
  stirs: 1.4,
  /** THE MOTH'S BACK: standing he is so high over her feet, and in the air (px); she gives under his first paw, so deep, so long (px, s), and only then flies home with him, so fast and no quicker (px/s, s); from so near he lands on her (px to each side; over her feet); up there he steps off so far beyond her (px) */
  back: { sits: 68, flies: 88, dip: 11, gives: 0.45, speed: 270, least: 1.2, near: [50, 34, 104], off: 72, /** she sits by him so much longer than the others look (times) */ stays: 1.6 },
  /** the next word no sooner than this (s), and how long it stands in the air */
  word: { again: 0.3, /** he stands where she will say it by herself: so long she waits (s), so he can call first */ dozes: 1.7, stands: 1.25, /** called so near over a hollow, they gather in it (px); and called from so near over a moth's bed, in the nearest hollow no further off than this: "call from up on a branch" is always true (DIRECT-58, 12-25) */ hollow: 130, bed: [185, 420], /** side by side in it, so far apart (px) */ side: 40, /** seen, but too far off to hear him: it comes so near by itself (px), and never so near a moth's bed, nor to a hole's edge, a pillow */ nearer: 440, shy: [150, 50], /** the hollow itself, from its middle to each side (px): who sits there is not found */ dip: [78, 50], /** who is further off (up to so many times the hearing) has heard something, and asks */ hm: 9, /** and who is on its feet already hears him this much further: nobody is lost for being the slowest */ running: 1.6, /** whom he has not seen for so long (s) does not come to him yet */ meets: 0.4, /** he goes on, and somebody sits so far behind (px): she says so once, till they are so near again */ left: 640, near: 400 },
} as const;
/** what she says goes with what he has just done: over something with a second hop, down off something, or nothing at all (W8-PITCH-2, 12-24) */
export const MUMBLES = { hop: ['...two hops, Pokey...', '...left. No. Left...', '...mind the gap...'] /* (the first one says what has thrown her up: READ-2) */, /** up on the far branch by herself, for no hop of his */ far: ['...mind the gap...'], drop: ['...next branch...', '...that one\u2019s a leaf...', '...hold on tight...'], dream: ['...next branch...'], ground: ['...mm...', '...ow...', '...mmh...'] } as const;
const WAIT = '...wait...';
/** the little one in the first dip, to him (a draft) */
export const PSST = 'Psst!';
/** and she, asleep, when a moth has lifted the first of them: where to call from (a draft) */
export const HIGH = '...call from up on a branch...';
/** and when a moth that lies across his way has pushed him back three times (a draft) */
export const AWAY = '...who comes when you call?...';
/** the littlest, asleep on his back, when the paw that would call strokes her */
export const SIGH = '...mmh...';
/** when he has come down hard with her on his back; and Dot, once, as he takes her up (a draft) */
export const STIRS = '...mmh?...', /** she who could carry him has flown home without him, twice */ BACK = '...hop on her back, Pokey...', /** the littlest on her last bed, called twice */ CARRY = '...go to her, Pokey. Carry her...', SOFTLY = '...softly, Pokey. She sleeps...';
/** the first thing she says, in her sleep, till he has called once (a draft; nothing is drawn that shows the gesture: Matt, 10-26 and 10-29) */
export const FIRST = '...tap... and they come...';
/** THE WATCH HANDED OVER (level page, part 1; no word): Dot on the hollow's rim holds one eye open with a wing till `holds` (s), sees that he is awake till `sees`, walks up his arm till `walks`, turns round once on his head till `turns`,
 *  is asleep, and only then sits down, by `sits`. Who runs, hops or calls before that waits for nobody: she is on his head asleep within `hurry` */
export const WATCH = { holds: 1.9, sees: 2.5, walks: 3.7, turns: 4.2, sits: 4.6, hurry: 0.3, moves: 12 } as const;
/** what she says in the quiet place (drafts): the second is for the child who remembers the leaves of 8-1; she never says who */
const TRUE = ["...I'm not asleep...", '...held it open... all the way...'] as const;

/** what the littlest says when she is called in her sleep: the third time she says how */
export const SNORES = ['...five more minutes...', '...not now...', '...little ones, step on me...'] as const;

/** a night bloom over a hole; `pillow`: he hangs there so soft and warm that the littlest curls up on him, once */
export interface Bloom { x: number; y: number; hole: readonly [number, number]; floor: number; pillow?: true }
export interface WoodRow {
  /** the little ones: where each sits */
  kids: ReadonlyArray<{ x: number; floor: number; /** its legs: this much of `run` (1) */ legs?: number; /** the smallest: the night light he carries is hers */ light?: true; /** fast asleep from the start */ asleep?: true; /** waiting further on: comes to nobody it has not seen (`met`) */ later?: true; /** sits in a dip and whispers to him, once: a moth comes down on that and does not find it */ whispers?: true }>;
  /** the night blooms, each over a hole in their road */
  blooms?: readonly Bloom[];
  /** the leaves they are carried back to (the last one they came by) */
  leaves: ReadonlyArray<{ x: number; floor: number }>;
  /** each moth's own place: asleep on their road, nobody gets by it */
  moths: ReadonlyArray<{ x: number; floor: number; /** the first one: it takes its time */ slow?: true; /** it lies right across his way up on something, and does not turn over for him however he pushes: there he has to call it away first */ deep?: true; /** a restless one: it hardly looks and is home again before the last of them is by, unless he calls once more (Easy: like the others; and so when it has taken three) */ quick?: true; /** she sleeps up where he cannot get: called, she sits down beside him, and home she carries him on her back */ lift?: true }>;
  /** the first time he stands up on something from x0 to x1 she says a word in her sleep, all by herself: a mumble, as far as his own voice goes, or `loud`, as far as hers */
  dreams?: ReadonlyArray<{ x0: number; x1: number; loud?: true }>;
  /** soft hollows in their road, out of every sleeping moth's reach: called near one they gather in it, and who sits there is not taken */
  hollows?: readonly number[];
  /** the quiet place: a hollow tree from x0 to x1, no moth in it. There they come to him and sit in a row by themselves; and when he stands still they lean on him, one after another */
  rest?: { x0: number; x1: number; x: number };
  /** somebody old, asleep far up over the road: only her voice reaches him. The first word he answers, the second he comes for, and then he goes home by himself, slowly, and is in nobody's way */
  elder?: { x: number; y: number };
  /** low ways through something solid on the road: the little ones fit through, he does not */
  burrows?: ReadonlyArray<{ x0: number; x1: number; floor: number; high: number; /** its picture, if it is not the stump's (slatePaint.ts) */ look?: 'trunk' | 'log' | 'root'; /** the hole under a root: its bed, so far under the road (px) */ deep?: number }>;
  /** he opens his eyes here, in a hollow, and Dot hands the watch over */
  wakes?: { x: number; floor: number };
  /** pillows of moss on the road: the littlest curls up on each, once */
  pillows?: readonly number[];
  /** the last of the pillows: there the littlest sleeps so fast that nobody wakes her. When the others are home he takes her on his back and carries her, and while she sleeps there he does not call (the lead, 12-25) */
  nap?: number;
  /** the little door they go in at */
  door: { x: number; floor: number; /** they smell home from so far (px; 200) */ near?: number };
  /** the big door: so far he goes while one of them is still out */
  out?: number;
}
export type KidMode = 'sits' | 'comes' | 'carried' | 'home';
/** the old one: asleep, on his way, home */
export interface Elder { x: number; y: number; mode: 'sleeps' | 'comes' | 'home'; heard: number; /** he answers, so much longer (s) */ hm: number; gone: number; /** over a hole, on his wings (0..1) */ wings: number }
export interface Kid { /** he stands still in the quiet place, and it leans on him */ lean: boolean; legs: number; light: boolean; x: number; y: number; face: 1 | -1; mode: KidMode; /** the word it runs to */ to: number; gone: number; t: number; /** a word too far off: it cups its ear, so much longer (s) */ hm: number; /** curled up: hears nobody */ asleep: boolean; /** somebody called her and she only turned over; or she has just been run over: so much longer (s) */ turns: number; starts: number; /** so often she has been called in her sleep; since the first of them (s, -1 never); and somebody has run over her */ asked: number; since: number; trod: boolean; /** flat under them so long (s) */ flat: number; /** HE stands on her: too soft; so long she says so (s), and he has stood off her since */ soft: number; off: boolean; /** no moth takes it, so much longer (s) */ spared: number; /** seen so long in the picture (s): from WOOD.word.meets on it comes when it is called */ seen: number }
export interface Moth { row: WoodRow['moths'][number]; x: number; y: number; /** where she has been called there is nothing to sit on: she looks from the wing */ air?: boolean; face: 1 | -1; at: 'home' | 'feelers' | 'flies' | 'looks' | 'carries' | 'back'; t: number; long: number; from: [number, number]; to: [number, number]; kid: number; /** he has pushed against it asleep: so often in a row, last at (s); and it has turned over in its sleep, and lies with its head that way */ shoves: number; hit: number; over: boolean; lay: 1 | -1; /** `deep`: so often it has pushed him back since he last called */ kept: number; /** it has come down on a whisper, and takes nobody */ visit: boolean }
export interface Word { x: number; y: number; t: number; text: string; dot: boolean; far: number; /** goes along with him */ along?: true; /** said by a little one: right over it */ low?: true; /** stands so long (s) */ stays?: number; /** … or till he calls */ first?: true }
export interface WoodEvent { what: 'call' | 'word' | 'feelers' | 'lands' | 'caught' | 'set down' | 'shoved' | 'home' | 'hangs' | 'slips' | 'swings' | 'dropped' | 'nods off' | 'trodden' | 'wakes' | 'mumbles' | 'waits' | 'gathers' | 'lifts' | 'whispers' | 'answers' | 'sets out' | 'turns back' | 'picks up' | 'strokes' | 'lets by' | 'mounts' | 'set off' | 'stirs'; who: number; x: number; y: number }
export interface Him { x: number; y: number; vy: number; grounded: boolean; /** he pushes this way */ steer?: -1 | 0 | 1; /** he has flicked, this way */ flick?: -1 | 0 | 1; /** he pulls down */ pull?: boolean; /** he has hopped a second time in the air */ twice?: boolean }

/** the floor a little one at (x, y) stands on or comes down on at x; `wall`: something too high for it stands there; null: a drop too deep */
export function footing(platforms: readonly Platform[], x: number, y: number): { y: number; wall: boolean } | null {
  let up = Infinity, down = Infinity, wall = false;
  for (const p of platforms) {
    if (p.broken || x < p.x || x > p.x + p.width) continue;
    if (p.y < y - 3 && p.y + p.height > y - 6) { if (y - p.y <= WOOD.kid.step) up = Math.min(up, p.y); else wall = true; } else if (p.y >= y - 3) down = Math.min(down, p.y);
  }
  if (wall) return { y, wall: true };
  if (up < Infinity) return { y: up, wall: false };
  return down < y + 320 ? { y: down, wall: false } : null;
}

/** the n-th seat from the middle, to the left if n is below 0 (px) */
const spot = (n: number) => Math.sign(n) * (WOOD.kid.seat[0] + WOOD.kid.seat[1] * Math.abs(n));

export class Wood {
  elder: Elder | null; /** he has been in the quiet place; stands still there so long (s), at x; and what she has said there */ private rested = { been: false, /** he is in it now */ here: false, still: 0, x: 0, said: 0 };
  kids: Kid[]; moths: Moth[]; words: Word[] = [];
  /** he hangs from the bloom, for so long (s) */
hang: { t: number; /** the push he came with */ way: -1 | 0 | 1; /** since anybody was called, or ran */ quiet: number; /** he has called from here */ called: boolean; at: Bloom } | null = null; private slipped = -9;
  private readonly dreamt = new Set<object>(); private dozed = 0; private dozeAt: object | null = null; private readonly lain = new Set<number>(); private readonly behind = new Set<Kid>(); private nest = 0; private floors: readonly Platform[] = [];
  /** taken so often, by each moth; and fallen off him under the bloom */
  readonly misses: number[]; fallen = 0; private readonly uttered = { hop: 0, far: 0, drop: 0, dream: 0, ground: 0 };
  /** the watch is being handed over: so long (s); and he would not wait, so long ago (s, -1 he does) */
  watch: { t: number; hurry: number; x: number } | null = null; private slept = 0; private begun = false; private sunk = false; private leapt = false; said = 0; calls = 0; caught = 0; /** so often he has jolted her in her sleep: come down hard, or from a second hop ("Don't wake Dot": the level's goal, and its third star) */ jolts = 0; private t = 0; private last = { him: -9, dot: -9 }; private calm = -9; private fell = 0; private stood = 0; private twice = false; /** a moth has just pushed him off: she sleeps through that fall */ private pushed = false;
  constructor(readonly row: WoodRow, readonly easy: boolean) {
    if (row.wakes) this.watch = { t: 0, hurry: -1, x: row.wakes.x };
    this.elder = row.elder ? { ...row.elder, mode: 'sleeps', heard: 0, hm: 0, gone: 0, wings: 0 } : null; this.kids = row.kids.map((k) => ({ lean: false, legs: k.legs ?? 1, light: !!k.light, x: k.x, y: k.floor, face: -1, mode: 'sits', to: k.x, gone: 0, t: 0, hm: 0, asleep: !!k.asleep, turns: 0, starts: 0, asked: 0, since: -1, trod: false, flat: 0, soft: 0, off: true, spared: 0, seen: k.later ? 0 : 9 }));
    this.moths = row.moths.map((m) => ({ row: m, x: m.x, y: m.floor, face: -1, at: 'home', t: 9, long: 0, from: [m.x, m.floor], to: [m.x, m.floor], kid: -1, shoves: 0, hit: -9, over: false, lay: 1, kept: 0, visit: false })); this.misses = this.moths.map(() => 0);
  }
  /** how near she is to saying something, as he falls (0..1: at 1 she does when he lands): she stirs, so it is seen coming */
  get stirs(): number { return this.pushed ? 0 : this.twice ? 1 : Math.min(1, this.fell / WOOD.loud); }
  /** he is going to come down on a bough so hard, or from a second hop, that she will call: seen from the moment he is up there, so he knows before she does it */
  warns(him: Him): boolean {
    if (him.grounded || this.hang || this.pushed) return false; const at = this.floors.reduce((y, f) => (!f.broken && him.x > f.x && him.x < f.x + f.width && f.y >= him.y - 2 ? Math.min(y, f.y) : y), Infinity);
    if (!this.up(at)) return false; if (this.twice) return true; /* (his fall as the engine steps it: how fast he is in the step before he touches down) */ let v = him.vy, y = him.y, last = 0; for (let i = 0; i < 90; i++) { v += (v < 0 ? PHYS.gravUp : PHYS.gravDown) / 30; y += v / 30; if (y >= at) break; last = v; } return last > WOOD.loud;
  }
  get looks(): number { return this.easy ? WOOD.moth.easy : WOOD.moth.looks; }
  private quick(i: number) { return !!this.row.moths[i].quick && !this.easy && !this.kind(i); }
  /** three taken by the same moth: it is kinder from then on */
  kind(i: number): boolean { return this.misses[i] >= WOOD.moth.kind.misses; }
  /** pushed off by a moth: a joke, and no second one after it. She does not wake as he comes down, so it costs nobody anything he did not do himself */
  push(i = -1, x = 0) {
    this.pushed = true; const m = this.moths[i], T = WOOD.moth.turns; if (m && m.at !== 'home') this.calm = this.t + WOOD.moth.calm; if (!m || m.at !== 'home') return;
    // (a thumb held against a sleeping moth: twice it shoves him, then it turns over in its sleep, wakes nobody, and he walks by)
    m.shoves = this.t - m.hit < T.within ? m.shoves + 1 : 1; m.hit = this.t; if (m.row.deep) { if (++m.kept % 3 === 0 && !this.words.some((w) => w.text === AWAY)) this.words.push({ x, y: m.y, t: 0, dot: true, far: 0, text: AWAY, along: true, stays: 3 }); return; } if (m.shoves > 1) { m.over = true; m.lay = x < m.x ? 1 : -1; m.shoves = 0; }
  }
  /** where a little one is set down that was taken at x: the last leaf behind it; or, if that is too far, nearer, on the ground, out of every sleeping moth's reach and in no hole */
  behindOf(x: number): { x: number; floor: number } {
    const M = WOOD.moth, l = [...this.row.leaves].filter((q) => q.x <= x + 60).sort((a, b) => b.x - a.x)[0] ?? this.row.leaves[0]; if (x - l.x <= (this.easy ? M.beside : M.back)) return l;
    let to = this.easy ? x - Math.min(M.back, x - l.x) / 2 /* (Easy: half as far; the lead, 12-25) */ : x - M.back; for (let i = 0; i < 4; i++) for (const [a, b] of [...this.row.moths.filter((m) => Math.abs(m.floor - l.floor) < 60).map((m) => [m.x - M.off, m.x + M.off]), ...(this.row.blooms ?? []).map((q) => [q.hole[0] - 40, q.hole[1] + 40])]) if (to > a && to < b) to = a; return { x: Math.max(l.x, to), floor: l.floor };
  }
  /** nobody sits on somebody: the nearest free place to x, further from the door first */
  private free(k: Kid, x: number, floor: number): number {
    const W = WOOD.kid.seat[1]; for (const n of [0, -1, 1, -2, 2, -3]) { const at = x + n * W; if (this.kids.some((q) => q !== k && (q.mode === 'sits' || q.mode === 'comes') && Math.abs((q.mode === 'sits' ? q.x : q.to) - at) < W - 3 && Math.abs(q.y - floor) < 40)) continue; if (!n || this.floors.some((f) => !f.broken && Math.abs(f.y - floor) < 8 && at > f.x + 10 && at < f.x + f.width - 10)) return at; } return x;
  }
  /** it cannot go on: it sits down there, or, if somebody sits there already, beside them */
  private stops(k: Kid) { const at = this.free(k, k.x, k.y); k.t = 0; if (Math.abs(at - k.x) < 2) { k.mode = 'sits'; k.to = k.x; } else { k.to = at; k.mode = 'comes'; } }
  /** he goes on without somebody: a word in her sleep, no call, once for each he leaves */
  private leaves(him: Him, out: WoodEvent[]) {
    const W = WOOD.word; let who = -1; this.kids.forEach((k, i) => { const off = Math.abs(k.x - him.x); if (off < W.near || k.mode === 'home') this.behind.delete(k); else if (k.x < him.x /* (who waits nearer the door is not left behind: he is fetching somebody) */ && off > W.left && him.grounded && k.mode === 'sits' && k.seen >= W.meets && !this.behind.has(k)) who = i; });
    if (who >= 0) { for (const k of this.kids) if (k.mode === 'sits' && k.seen >= W.meets && him.x - k.x > W.near) this.behind.add(k); /* (one word for them all; and while it still stands, no second one) */ const still = this.words.find((w) => w.text === WAIT); if (still) still.t = 0; else this.words.push({ x: him.x, y: him.y, t: 0, dot: true, far: 0, text: WAIT, along: true }); out.push({ what: 'waits', who, x: him.x, y: him.y }); }
  }
  /** the quiet place: they come by themselves, sit in a row, and lean on him when he stands still */
  private quiet(dt: number, him: Him, out: WoodEvent[]) {
    const R = this.row.rest, Q = this.rested, W = WOOD.rest; if (!R) return; const here = him.grounded && him.x > R.x0 && him.x < R.x1 && !this.up(him.y);
    if (here && this.kids.some((k) => k.lean)) Q.been = true; /* (they have sat with him: from now on they come only when he calls. Till then, every time he walks in: he may have gone back for somebody) */ const enters = here && !Q.here; Q.here = here; if (enters && !Q.been) { this.nest = R.x; const seats: number[] = []; for (const k of [...this.kids].sort((a, b) => +a.light - +b.light)) if ((k.mode === 'sits' || k.mode === 'comes') && !k.asleep && k.seen >= WOOD.word.meets && Math.abs(k.x - R.x) < 1200 && !this.row.moths.some((m) => m.floor > this.row.door.floor - 40 && (m.x - k.x) * (m.x - R.x) < 0) /* (nobody past a moth's bed: he has not called her away) */) { k.to = R.x + spot(this.side(k.x < R.x ? -1 : 1, seats)); k.mode = 'comes'; k.t = 0; } out.push({ what: 'gathers', who: -1, x: R.x, y: him.y }); }
    if (!here || Math.abs(him.x - Q.x) > 1) { Q.still = 0; for (const k of this.kids) k.lean = false; } else Q.still += dt; Q.x = him.x; if (Q.still < W.still) return;
    const row = this.kids.filter((k) => !k.asleep /* (who sleeps on the pillow behind it stays there) */ && (k.mode === 'sits' || k.mode === 'comes') && Math.abs(k.x - him.x) < 260).sort((a, b) => Math.abs(a.x - him.x) - Math.abs(b.x - him.x)), on = { left: 0, right: 0 };
    row.forEach((k, n) => { const s = k.x < him.x ? 'left' : 'right', to = him.x + (s === 'left' ? -1 : 1) * (31 + 32 * on[s]++); if (k.lean || Q.still < W.still + W.each * n) return; if (Math.abs(k.x - to) < 4) { k.lean = true; k.face = s === 'left' ? 1 : -1; } else { k.to = to; k.mode = 'comes'; } });
    if (Q.said < TRUE.length && Q.still > W.says[Q.said]) { this.words.push({ x: him.x, y: him.y, t: 0, dot: true, far: 0, text: TRUE[Q.said++], along: true, stays: W.stays }); out.push({ what: 'mumbles', who: -1, x: him.x, y: him.y }); }
  }
  /** the old one goes home: down, along the road, over a hole on his wings; he wakes nobody and holds nobody up */
  private old(dt: number, out: WoodEvent[]) {
    const e = this.elder, W = WOOD.elder, D = this.row.door; if (!e) return; e.hm = Math.max(0, e.hm - dt); if (e.mode !== 'comes' || e.hm > 0) return;
    if (e.y < D.floor) { e.y = Math.min(D.floor, e.y + W.climbs * dt); e.gone += W.climbs * dt; return; }
    const v = (this.kids.every((k) => k.mode === 'home') ? W.last : W.walks) * dt; e.x = Math.min(D.x, e.x + v); e.gone += v; const over = this.row.blooms?.some((b) => e.x > b.hole[0] - 30 && e.x < b.hole[1] + 10); e.wings = Math.max(0, Math.min(1, e.wings + (over ? 3 : -3) * dt));
    if (e.x >= D.x) { e.mode = 'home'; out.push({ what: 'home', who: this.kids.length, x: e.x, y: e.y }); }
  }
  /** he sits in a dip: no moth finds him there */
  hid(k: Kid): boolean { const [l, r] = WOOD.word.dip; return k.mode === 'sits' && !!this.row.hollows?.some((h) => k.x > h - l && k.x < h + r); }
  private told = { heard: false, at: -9, calls: 0, out: false, said: false, done: false }; /** a moth has lifted one of his before: from now on she carries them off */ warned = false; /** and Dot says it when it sits there again: the lifting is seen first, nothing before it */ private shown = false;
  /** the one in the first dip whispers to him; the moth comes down on it, looks over him, and is gone: seen before he has called anybody there himself. He has run on before it looked: once more, when he is near again */
  private whisper(him: Him, out: WoodEvent[]) {
    const S = WOOD.whisper, T = this.told, i = this.row.kids.findIndex((k) => k.whispers), k = this.kids[i]; if (!k || T.done) return; if (!T.out && Math.abs(k.x - this.row.kids[i].x) > 4) { T.done = true; return; } /* (only where he first sits: he has gone along with the others) */ if (T.heard) { this.shows(k, i, him, out); return; } const near = Math.abs(him.x - k.x), m = this.moths.reduce((a, b) => (Math.abs(b.row.x - k.x) < Math.abs(a.row.x - k.x) ? b : a));
    if (m.visit) { if (m.at === 'looks' && m.t > 0.6 && near < S.saw) { T.heard = true; T.calls = this.calls; } return; }
    if (k.mode !== 'sits' || !this.hid(k)) { T.heard = k.mode !== 'sits'; return; } if (near > S.near || m.at !== 'home' || this.t - T.at < S.again || this.t - this.last.him < WOOD.word.stands) return;
    T.at = this.t; k.seen = Math.max(k.seen, WOOD.word.meets); m.visit = true; m.at = 'feelers'; m.t = 0; m.to = [k.x + 34, k.y]; this.words.push({ x: k.x, y: k.y, t: 0, dot: false, far: WOOD.hears.him, text: PSST, low: true }); out.push({ what: 'whispers', who: i, x: k.x, y: k.y });
  }
  /** … and once more, out of the dip: now she finds him, takes him up and puts him back into it. He calls: then it is his turn, and nothing of this */
  private shows(k: Kid, i: number, him: Him, out: WoodEvent[]) {
    const S = WOOD.whisper, T = this.told; if (this.calls !== T.calls || k.asleep || k.mode === 'home') { T.done = true; return; } const m = this.moths.reduce((a, b) => (Math.abs(b.row.x - k.x) < Math.abs(a.row.x - k.x) ? b : a));
    if (!T.out) { if (m.at === 'home' && m.t > 0.4 && this.hid(k) && Math.abs(him.x - k.x) < S.saw) { T.out = true; k.to = k.x + (him.x < k.x ? -1 : 1) * S.out; k.mode = 'comes'; k.t = 0; } return; }
    if (!T.said) { if (k.mode === 'sits') { T.said = true; m.visit = true; m.at = 'feelers'; m.t = 0; m.to = [k.x + 34, k.y]; this.words.push({ x: k.x, y: k.y, t: 0, dot: false, far: WOOD.hears.him, text: PSST, low: true }); out.push({ what: 'whispers', who: i, x: k.x, y: k.y }); } return; }
    if (m.at === 'looks' && m.t > S.looks) { T.done = true; if (k.mode !== 'sits') return; const h = [...(this.row.hollows ?? [])].sort((a, b) => Math.abs(a - k.x) - Math.abs(b - k.x))[0]; k.mode = 'carried'; k.t = 0; m.kid = i; out.push({ what: 'lifts', who: i, x: k.x, y: k.y }); this.send(m, h - 14, k.y, 'carries', WOOD.moth.carry); }
  }
  /** whom he has left behind */
  left(): Kid[] { return [...this.behind]; }
  /** up on something, off the ground they walk on */
  up(y: number) { return y < this.row.door.floor - 40; }
  /** down on the ground: a word that goes no further than her beak */
  private mumble(him: Him): WoodEvent[] { this.words.push({ x: him.x, y: him.y, t: 0, dot: true, far: 0, text: MUMBLES.ground[this.uttered.ground++ % MUMBLES.ground.length] }); return [{ what: 'mumbles', who: -1, x: him.x, y: him.y }]; }
  /** what stands in the picture, from x0 to x1: whom he sees he has met */
  meet(x0: number, x1: number, dt: number) { this.sight = [x0, x1]; for (const k of this.kids) if (this.sees(k)) k.seen += dt; } private sight: [number, number] = [-Infinity, -Infinity];
  private sees(k: Kid) { return k.x > this.sight[0] + 12 && k.x < this.sight[1] - 12; }
  /** where they gather who are called to x */
  private gather(x: number): number {
    const W = WOOD.word, by = [...(this.row.hollows ?? [])].sort((a, c) => Math.abs(a - x) - Math.abs(c - x)), beds = this.row.moths.some((m) => m.floor > this.row.door.floor - 40 && Math.abs(m.x - x) < W.bed[0]); return by.find((h) => Math.abs(h - x) < (beds ? W.bed[1] : W.hollow)) ?? x;
  }
  /** they sit in a hollow side by side, as they come: nobody crosses anybody (so many, the n-th from the left) */
  private row3(h: number, n: number, of: number, him?: number): number {
    // (he stands in it himself: beside him, never behind him, as far as the grass goes)
    const [l, r] = WOOD.word.dip, S = WOOD.word.side - 5, a = h - l + 6, b = h + r - 6; if (him !== undefined && him > a - 20 && him < b + 20) { const fit = (w: number) => (w < 0 ? 0 : Math.floor(w / S) + 1), L = fit(him - 30 - a), R = fit(b - him - 30), left = Math.min(L, Math.max(of - R, Math.min(of, Math.round((of * L) / Math.max(1, L + R))))); if (L + R >= of) return n < left ? him - 30 - (left - 1 - n) * S : him + 30 + (n - left) * S; }
    return h + (WOOD.word.dip[1] - WOOD.word.dip[0]) / 2 + (n - (of - 1) / 2) * WOOD.word.side;
  }
  /** he sees it and it does not hear him: it asks, gets up and comes a bit nearer by itself, to the last grass before he hears it, past no moth, hole or pillow; so nobody walks back for it (DIRECT-58 and the lead, 12-25) */
  private nears(who: Kid[], x: number) {
    const W = WOOD.word, at = new Map<number, Kid[]>(); for (const k of who) { const d = x > k.x ? 1 : -1; let end = x - d * W.hollow;
      for (const [a, off] of [...this.row.moths.filter((m) => m.floor > this.row.door.floor - 40).map((m) => [m.x, W.shy[0]]), ...[...(this.row.blooms ?? []).map((b) => b.hole), ...(this.row.burrows ?? []).filter((b) => b.look === 'root').map((b) => [b.x0, b.x1] as const)].map((h) => [d > 0 ? h[0] : h[1], W.shy[1] + W.side]), ...(this.row.pillows ?? []).filter((q) => !this.lain.has(q)).map((q) => [q, W.shy[1] + W.side])]) if ((a - k.x) * d > 0 && (end - (a - d * off)) * d > 0) end = a - d * off;
      const h = (this.row.hollows ?? []).filter((q) => (q - k.x) * d > 60 && (end - q) * d > -20).sort((a, b) => (b - a) * d)[0], to = h ?? ((x - d * W.nearer - end) * d < 0 ? x - d * W.nearer : end); if ((to - k.x) * d > 60) at.set(to, [...(at.get(to) ?? []), k]); }
    for (const [to, all] of at) all.sort((a, b) => a.x - b.x).forEach((k, n) => { k.to = this.row.hollows?.includes(to) ? this.row3(to, n, all.length) : to + (n - (to < x ? all.length - 1 : 0)) * W.side; k.mode = 'comes'; k.t = 0; });
  }
  /** his voice */
  tap(him: Him): WoodEvent[] { return this.speak(him.x, him.y, false); }
  /** a word at (x, y): who hears it comes */
  speak(x: number, y: number, dot: boolean, far: number = dot ? WOOD.hears.dot : WOOD.hears.him, why: keyof typeof MUMBLES = 'hop'): WoodEvent[] {
    if (this.t - (dot ? this.last.dot : this.last.him) < WOOD.word.again) return []; /* (his tap always counts, whatever she has just said) */
    if (this.lap && !dot) { this.last.him = this.t; this.lap.turns = 1; this.words.push({ x, y, t: 0, dot: false, far: 0, text: SIGH, low: true, along: true }); return [{ what: 'strokes', who: this.kids.indexOf(this.lap), x, y }]; } /* (the paw that would call strokes her) */
    this.last[dot ? 'dot' : 'him'] = this.t; const n = dot ? this.said++ : this.calls++, out: WoodEvent[] = [{ what: dot ? 'word' : 'call', who: n, x, y }], hears = (q: { x: number; y: number }) => Math.hypot(q.x - x, q.y - y) <= far;
    this.words.push({ x, y, t: 0, dot, far, text: dot ? MUMBLES[why][this.uttered[why]++ % MUMBLES[why].length] : 'Come!' });
    // (they gather in the hollow, if there is one right there)
    const nest = this.nest = this.gather(x), grass = !!this.row.hollows?.includes(nest), come: Kid[] = [], wait: Kid[] = [], B = this.hang && !dot ? this.hang.at : undefined; let i = 0; const bed = B || dot ? undefined : this.kids.find((k) => k.asleep && Math.abs(k.x - x) < WOOD.pillow.beside && Math.abs(k.y - y) < 60); const first = !dot && this.calls === 1, seats: number[] = []; if (B) { this.hang!.quiet = 0; this.hang!.called = true; }
    for (const k of [...this.kids].sort((a, b) => +a.light - +b.light || Math.abs(a.x - x) - Math.abs(b.x - x))) { // (the littlest always sits hindmost)
      const off = Math.hypot(k.x - x, k.y - y) - (dot ? 0 : WOOD.hears.more); if (k.mode !== 'sits' && k.mode !== 'comes') continue; if (k.seen < WOOD.word.meets) { if (!k.asleep && off < far * WOOD.word.hm) k.hm = 1.9; continue; } if (k.asleep) { if (off <= far) this.ask(k); continue; }
      if (off > (k.mode === 'comes' ? far * WOOD.word.running : far)) { if (off < far * WOOD.word.hm) k.hm = 1.9; if (!dot && k.mode === 'sits' && this.sees(k)) wait.push(k); continue; }
      // (he stands beside her who sleeps, and somebody awake sits by: over her, to her other side, wherever he stands and whichever side they are on; her own line asks for just that. DIRECT-56, 12-25)
      if (bed && !(k.mode === 'comes' && (k.to - bed.x) * (k.x - bed.x) < 0) && Math.abs(k.x - bed.x) < WOOD.pillow.beside * 2) { const side = k.x < bed.x ? 1 : -1; k.to = bed.x + side * (52 + 27 * i++); k.mode = 'comes'; k.t = 0; k.hm = 0; continue; }
      // (over him, from the bloom; else beside him, never behind him: on the side it came from, the next on the other)
      k.to = B ? this.over(k, B, i) : nest + spot(this.side(k.x < nest - 40 && !first ? -1 : 1, seats)) + (first ? 26 : 0) /* (his very first call: it runs right past him and sits where all of it is seen) */ /* (who sat right by him already goes round him, on the door's side: no call ever leads back) */; i++; k.mode = 'comes'; k.t = 0; k.hm = 0; if (!B) come.push(k);
    }
    const side = come.length && come.reduce((n, k) => n + k.x, 0) / come.length > nest ? 1 : -1; if (grass && !B) come.sort((a, b) => (+b.light - +a.light) * -side || a.x - b.x) /* (the littlest hindmost) */.forEach((k, n) => { k.to = this.row3(nest, n, come.length, y > this.row.door.floor - 40 ? x : undefined); }); if (wait.length) this.nears(wait, x);
    // (one of the moths right there; the next beside it on the same bough, like birds on a wire)
    const near = (m: Moth) => Math.hypot(m.row.x - x, m.row.floor - y) <= WOOD.hears.him, carry = this.moths.some((m) => m.row.lift && near(m));
    const top = this.hang ? this.hang.at.y - 6 : y, taken: number[] = [];
    for (const [j, m] of [...this.moths.entries()].sort((a, b) => Math.abs(a[1].x - x) - Math.abs(b[1].x - x))) {
      if (m.at === 'carries' || m === this.ride?.m || m.visit /* (it is busy with the whisper) */ || !hears(m) || !hears({ x: m.row.x, y: m.row.floor }) /* (up and about she comes no further from her bed than she would hear him from it: those of the last place followed him to the trunk, looked just like her who carries him, and he fell through them; DIRECT-58, 12-26) */ || (m.row.lift && Math.hypot(m.row.x - x, m.row.floor - y) > WOOD.hears.him) /* (and she who carries him not for Dot's word either: she is there for this one place) */ || (dot && !m.row.lift && carry && !near(m)) /* (nor does anybody from another place come for it to hers: nothing that looks like her may let him fall through; the lead, 12-26) */) continue; const side = (m.row.lift ? m.row.x : m.x) < x ? -1 : 1, n = WOOD.moth.beside, all = (m.row.lift ? [side, 2 * side, 3 * side] /* (she who carries him sits down beside him, never on him, and always on the side her bed is on: there she flies; 12-26) */ : [0, side, -side, 2 * side, -2 * side, 3 * side, -3 * side]).filter((q) => !taken.includes(q)), sits = (q: number) => !q || this.floors.some((f) => !f.broken && Math.abs(f.y - y) < 8 && x + q * n > f.x - 6 && x + q * n < f.x + f.width + 6), free = (q: number) => !this.floors.some((f) => !f.broken && f.y < y - 8 && f.y + f.height > y - 60 && Math.max(x, x + q * n) > f.x - 40 && Math.min(x, x + q * n) < f.x + f.width + 40); /* (nor behind a wall: ENG-BOTS2, 12-26) */
      const seat = this.hang ? all[0] : all.find(sits), hover = seat === undefined && m.row.lift ? all.find(free) : undefined /* (no room on her side, as at a bough's end: she stays on the wing there, and does not go and sit behind the other; 12-26) */, at = seat ?? hover ?? (m.row.lift ? [-side, -2 * side].find((q) => !taken.includes(q) && sits(q)) : undefined) ?? all[0]; m.air = hover !== undefined; taken.push(at);
      m.to = [x + at * n, top - (this.hang ? Math.abs(at) * 42 : 0)]; m.kept = 0; if (m.at === 'flies' || m.at === 'back') this.send(m, m.to[0], m.to[1], 'flies'); else { m.at = 'feelers'; m.t = 0; } out.push({ what: 'feelers', who: j, x: m.x, y: m.y });
    }
    const e = this.elder; if (e && dot && far >= WOOD.hears.dot && e.mode === 'sleeps' && Math.abs(e.x - x) < WOOD.elder.hears) { e.heard++; e.hm = WOOD.elder.answers + WOOD.elder.waits; out.push({ what: 'answers', who: -1, x: e.x, y: e.y }); if (e.heard > 1) { e.mode = 'comes'; out.push({ what: 'sets out', who: -1, x: e.x, y: e.y }); } }
    return out;
  }
  /** where one goes who is called from a bloom: over him to the far side, and who is over stays; but while the littlest sleeps on him, over him and her, whichever side it is on */
  private over(k: Kid, B: Bloom, i: number): number { const far = B.hole[1] + 68 + spot(this.kids.length - i), near = B.hole[0] - 46 - spot(i + 1); return k.x < B.x ? far : this.kids.some((q) => q !== k && this.onHim(q)) ? near : k.x < B.hole[1] + 20 ? far : k.x; /* (nobody sits down on his arm) */ }
  /** a seat beside the place he called from, never right behind him: first the near one on the side it comes from, then the near one across, then further out; nobody sits on somebody */
  private side(side: 1 | -1, taken: number[]): number { const n = [side, -side, 2 * side, -2 * side, 3 * side].find((q) => !taken.includes(q)) ?? 3 * side; taken.push(n); return n; }
  /** the littlest, asleep on his back */
  lap: Kid | null = null;
  /** he has come down hard, and she has stirred on his back: he stands, so much longer (s) */
  stirred = 0;
  /** he stands on a moth's back, so long (s) */
  ride: { m: Moth; t: number } | null = null;
  /** so often in a row she has sat by him and he did not get on */
  private missed = 0;
  /** curled up on him, as he hangs */
  onHim(k: Kid): boolean { const B = this.hang?.at; return !!B?.pillow && k.asleep && Math.abs(k.x - B.x) < 30; }
  /** so often he has called her on her last bed */
  private vain = 0;
  /** called in her sleep: she only turns over, and says so */
  private ask(k: Kid) { k.turns = 1; if (this.row.nap !== undefined && Math.abs(k.x - this.row.nap) < 4) { if (++this.vain % 2 === 0) this.words.push({ x: k.x, y: k.y, t: 0, dot: true, far: 0, text: CARRY, along: true, stays: 3.6 }); return; } /* (nobody is left to run over her, and no call wakes her: both cold readers called on; the lead, 12-26) */ k.asked++; if (k.since < 0) k.since = 0; }
  private send(m: Moth, x: number, y: number, at: Moth['at'], speed: number = WOOD.moth.fly) { m.from = [m.x, m.y]; m.to = [x, y]; m.long = Math.max(WOOD.moth.least, Math.hypot(x - m.x, y - m.y) / speed) * (m.row.slow ? WOOD.moth.slow.long : 1); m.t = 0; m.at = at; m.face = x < m.x ? -1 : 1; }
  step(dt: number, him: Him, platforms: readonly Platform[]): WoodEvent[] {
    this.t += dt; this.floors = platforms; this.stirred = Math.max(0, this.stirred - dt); const out: WoodEvent[] = [];
    this.twice ||= !him.grounded && !!him.twice; if (him.grounded && !this.pushed && (this.fell > WOOD.loud || this.twice)) { this.jolts++; if (this.lap) { this.stirred = WOOD.stirs; this.lap.turns = 1; this.words.push({ x: him.x, y: him.y, t: 0, dot: false, far: 0, text: STIRS, low: true, along: true, stays: WOOD.stirs }); out.push({ what: 'stirs', who: this.kids.indexOf(this.lap), x: him.x, y: him.y }); } else out.push(...(this.up(him.y) ? this.speak(him.x, him.y, true, WOOD.hears.dot, him.y - this.stood > 90 ? 'drop' : 'hop') : this.mumble(him))); } if (him.grounded) { this.stood = him.y; this.twice = this.pushed = false; } if (this.hang) this.twice = false;
    this.fell = him.grounded ? 0 : Math.max(him.vy, 0);
    // (up on such a place for the first time: a word in her sleep, unless she has just said one there)
    for (const d of this.row.dreams ?? []) { if (this.dreamt.has(d)) continue; const on = him.grounded && him.x > d.x0 && him.x < d.x1 && him.y < this.row.door.floor - 40, spoke = this.words.some((w) => (w.dot || !d.loud) /* (he has done it himself: she need not) */ && w.far > 0 && w.x > d.x0 && w.x < d.x1 && w.y < this.row.door.floor - 40); this.dozed = on ? this.dozed + dt : this.dozeAt === d ? 0 : this.dozed; if (on) this.dozeAt = d; if (spoke) { this.dreamt.add(d); this.dozed = 0; } else if (on && this.dozed > WOOD.word.dozes) { const said = this.speak(him.x, him.y, true, d.loud ? WOOD.hears.dot : WOOD.hears.him, d.loud ? 'far' : 'dream'); if (said.length) { this.dreamt.add(d); this.dozed = 0; out.push(...said); } /* (he is just calling: then right after) */ } }
    for (const w of this.words) { w.t += dt; if (w.along) { w.x = him.x; w.y = him.y; } } { const V = this.watch; if (V) { V.t += dt; if (V.hurry >= 0) V.hurry += dt; else if (this.calls || !him.grounded || Math.abs(him.x - V.x) > WATCH.moves) V.hurry = 0; if (V.t >= WATCH.sits || V.hurry >= WATCH.hurry) { this.watch = null; this.slept = this.t; } } }
    if (!this.calls && !this.begun && !this.watch && this.t > this.slept + 0.6) { this.begun = true; this.words.push({ x: him.x, y: him.y, t: 0, dot: true, far: 0, text: FIRST, along: true, stays: 1e6, first: true }); } this.words = this.words.filter((w) => !(w.first && this.calls) && w.t < (w.stays ?? WOOD.word.stands));
    { const k = this.lap, D = this.row.door; if (k) { k.x = him.x; k.y = him.y; k.t += dt; if (him.grounded && Math.abs(him.x - D.x) < 34 && Math.abs(him.y - D.floor) < 30) { this.lap = null; k.asleep = false; k.mode = 'home'; k.t = 0; out.push({ what: 'home', who: this.kids.indexOf(k), x: k.x, y: k.y }); } } }
    this.rides(dt, him, out); this.bloom(dt, him, out); this.leaves(him, out); this.quiet(dt, him, out); this.old(dt, out); this.whisper(him, out);
    this.kids.forEach((k, i) => this.sleep(k, i, dt, him, out)); this.kids.forEach((k, i) => this.walk(k, i, dt, platforms, out)); this.moths.forEach((m, i) => this.fly(m, i, dt, him, out));
    return out;
  }
  /** he comes down on her back: she gives a little under him, and then flies home, as they all do; up there he steps off. Nobody is lost if he misses her, she flies without him */
  private rides(dt: number, him: Him, out: WoodEvent[]) {
    const B = WOOD.back, R = this.ride; if (!R) { const m = this.lap || him.grounded || him.vy < 0 ? undefined : this.moths.filter((q) => q.row.lift && q.at === 'looks' && Math.abs(him.x - q.x) < B.near[0] && him.y > q.y - B.near[2] && him.y < q.y - B.near[1]).sort((a, b) => Math.abs(him.x - a.x) - Math.abs(him.x - b.x))[0]; if (m) { this.ride = { m, t: 0 }; m.t = 0; this.missed = 0; this.twice = false; this.fell = 0; out.push({ what: 'mounts', who: this.moths.indexOf(m), x: m.x, y: m.y }); } return; }
    R.t += dt; this.twice = false; this.fell = 0; if (R.m.at === 'looks') { R.m.t = 0; if (R.t >= B.gives) { this.send(R.m, R.m.row.x, R.m.row.floor, 'back'); R.m.long = Math.max(B.least, Math.hypot(R.m.row.x - R.m.x, R.m.row.floor - R.m.y) / B.speed); } }
    else if (R.m.at === 'home') { this.ride = null; this.pushed = true; const D = Math.sign(this.row.door.x - R.m.x) || 1; out.push({ what: 'set off', who: this.moths.indexOf(R.m), x: R.m.x + D * B.off, y: R.m.row.floor }); }
  }
  /** where he stands on her */
  get seat(): { x: number; y: number } | null { const R = this.ride, B = WOOD.back; if (!R) return null; const air = R.m.at === 'back' ? Math.min(1, R.m.t / 0.2) : 0; return { x: R.m.x, y: R.m.y - B.sits - (B.flies - B.sits) * air + (air ? 0 : B.dip * Math.sin(Math.PI * Math.min(1, R.t / B.gives))) }; }
  private bloom(dt: number, him: Him, out: WoodEvent[]) {
    const W = WOOD.bloom; this.leapt = him.grounded ? false : this.leapt || him.vy < -60; if (!this.hang) { const B = this.row.blooms?.find((q) => Math.abs(him.x - q.x) < W.near[0]); if (B && him.y > B.floor + 60) this.sunk = true; /* (down in the hole: it takes nobody from below; he climbs out first) */ if (him.grounded && (!B || him.y < B.floor + 10)) this.sunk = false; if (B && this.leapt /* (who only walks off the edge falls in) */ && !this.sunk && !him.grounded && this.t - this.slipped > W.again && Math.abs(him.x - B.x) < W.near[0] && Math.abs(him.y - B.y - W.feet) < W.near[1]) { this.hang = { t: 0, way: 0, quiet: 0, called: false, at: B }; const near = this.kids.filter((k) => k.mode === 'sits' && !k.asleep && k.x < B.x).sort((p, q) => q.x - p.x)[0]; if (near) near.hm = 1.9; /* (one of them peeps at once: they are there) */ this.hang.way = him.steer ?? 0; out.push({ what: 'hangs', who: -1, x: B.x, y: B.y }); } return; }
    const B = this.hang.at; this.hang.t += dt; this.hang.quiet = this.kids.some((k) => k.mode === 'comes') ? 0 : this.hang.quiet + dt;
    // (nobody calls: they come over him by themselves, and the littlest wakes when there is nobody to run over her)
    if (this.hang.quiet > (this.hang.called ? W.thinks : W.alone)) { this.hang.quiet = 0; const s = this.kids.find((k) => this.onHim(k)); let i = 0, any = false; for (const k of this.kids) { if (k.asleep || (k.mode !== 'sits' && k.mode !== 'comes') || Math.hypot(k.x - B.x, k.y - him.y) > WOOD.hears.him) continue; any = true; k.to = this.over(k, B, i++); k.mode = 'comes'; k.t = 0; } if (s) { if (s.since < 0) this.ask(s); if (!any) s.trod = true; } }
    // (they are all over: a push is enough, he swings himself across after them)
    const all = this.kids.every((k) => k.mode === 'home' || k.x > B.hole[1] - 4), push = him.steer ?? 0; if (push !== this.hang.way) this.hang.way = 0; const ready = this.hang.t > W.swing.not, way = !ready ? 0 : him.flick || (all && push > 0 && this.hang.way === 0 ? 1 : 0); if (!way && !(ready && him.pull)) return;
    if (!all) this.lain.delete(B.x); /* (he has jumped off before they were over: she lies down on him the next time too) */
    // (he lets go: whoever is on him goes down with him, and the fireflies carry them back to their leaf)
    this.hang = null; this.slipped = this.t; if (way) this.pushed = true; /* (the flower sets him down softly: the flick that let go was no second hop) */ out.push(way ? { what: 'swings', who: way, x: way > 0 ? B.hole[1] + W.swing.past : B.hole[0] - W.swing.past, y: B.floor } : { what: 'slips', who: -1, x: B.x, y: B.y });
    this.kids.forEach((k, i) => { if (k.x < B.hole[0] || k.x > B.hole[1] || k.mode === 'home' || k.mode === 'carried') return; out.push({ what: 'dropped', who: i, x: k.x, y: k.y }); this.caught++; const l = this.easy ? { x: B.hole[0] - 46, floor: B.floor } /* (Easy: they wait right at the edge) */ : this.behindOf(B.hole[0]); k.x = k.to = this.free(k, l.x, l.floor); k.y = l.floor; k.mode = 'sits'; k.t = 0; k.asleep = false; });
  }
  /** what they stand on: the floors, and he himself while he hangs over the hole */
  private under(platforms: readonly Platform[], x: number, y: number) { const B = this.hang?.at; return B && x > B.hole[0] - 2 && x < B.hole[1] + 2 && Math.abs(y - B.floor) < 8 ? { y: B.floor, wall: false } : this.row.burrows?.some((b) => x > b.x0 - 12 && x < b.x1 + 12 && Math.abs(y - b.floor) < 8) ? { y, wall: false } : footing(platforms, x, y); }
  /** the littlest and her pillows: curled up, she hears nobody; who runs over her wakes her, and she runs along. When there is nobody left on her side of the hole to do it, his own steps do */
  private sleep(k: Kid, i: number, dt: number, him: Him, out: WoodEvent[]) {
    const P = WOOD.pillow, B = this.hang?.at; k.turns = Math.max(0, k.turns - dt); k.starts = Math.max(0, k.starts - dt); if (k.since >= 0) k.since += dt; k.soft = Math.max(0, k.soft - dt);
    if (!k.asleep) { const p = k.light && k.mode === 'comes' ? [...(this.row.pillows ?? []), ...(B?.pillow ? [B.x] : [])].find((q) => !this.lain.has(q) && Math.abs(q - k.x) < P.near) : undefined; if (p !== undefined) { this.lain.add(p); k.asleep = true; k.asked = 0; k.since = -1; k.trod = false; k.flat = 0; k.x = k.to = p; k.mode = 'sits'; k.t = 0; out.push({ what: 'nods off', who: i, x: k.x, y: k.y }); } return; }
    if (k === this.lap) return; if (this.row.nap !== undefined && Math.abs(k.x - this.row.nap) < 4) { if (him.grounded && !this.lap && k.t > P.least && Math.abs(him.x - k.x) < 44 && Math.abs(him.y - k.y) < 40 && this.kids.every((q) => q === k || q.mode === 'home' || q.x > this.row.nap! + 200 /* (well on their way) */)) { this.lap = k; k.mode = 'carried'; k.t = 0; this.words.push({ x: him.x, y: him.y, t: 0, dot: true, far: 0, text: SOFTLY, along: true, stays: 3 }); out.push({ what: 'picks up', who: i, x: k.x, y: k.y }); } return; }
    if (k.t < P.least) return; const o = this.kids.find((q) => q !== k && q.mode === 'comes' && Math.abs(q.x - k.x) < P.bump && Math.abs(q.y - k.y) < 40), far = (q: Kid) => q.mode === 'home' || !!this.row.blooms?.some((b) => q.x > b.hole[1] - 4 && k.x < b.hole[0]);
    if (o || (him.grounded && Math.abs(him.x - k.x) < P.bump && Math.abs(him.y - k.y) < 40 && this.kids.every((q) => q === k || far(q)))) { if (k.since < 0) this.ask(k); if (!k.trod) { k.trod = true; out.push({ what: 'trodden', who: i, x: k.x, y: k.y }); } }
    // (his own step is too soft: she goes flat, and says whose it must be; every time he steps on her)
    const on = him.grounded && Math.abs(him.x - k.x) < P.bump && Math.abs(him.y - k.y) < 40; if (!k.trod && on && k.off) { k.soft = P.soft; out.push({ what: 'trodden', who: i, x: k.x, y: k.y }); } k.off = !on;
    if (!k.trod || k.since < P.says) return; k.flat += dt; if (k.flat < P.oof) return;
    const ran = this.kids.some((q) => q !== k && !far(q)); k.asleep = false; k.starts = 0.7; k.soft = 0; k.t = 0; out.push({ what: 'wakes', who: i, x: k.x, y: k.y });
    if (ran) { k.mode = 'comes'; k.to = B && k.x < B.hole[1] ? B.hole[1] + 68 + spot(1) : this.free(k, this.nest + spot(k.x < this.nest ? -2 : 2), k.y); }
  }
  private walk(k: Kid, i: number, dt: number, platforms: readonly Platform[], out: WoodEvent[]) {
    const K = WOOD.kid; k.t += dt; k.hm = Math.max(0, k.hm - dt); k.spared = Math.max(0, k.spared - dt); if (k.mode === 'home' || k.mode === 'carried') return;
    const D = this.row.door; if (Math.abs(k.x - D.x) < 20 && Math.abs(k.y - D.floor) < 30) { k.mode = 'home'; k.t = 0; out.push({ what: 'home', who: i, x: k.x, y: k.y }); return; }
    // (near the little door it goes in by itself)
    if (Math.abs(k.x - D.x) < (D.near ?? 200) && Math.abs(k.y - D.floor) < 60) { k.mode = 'comes'; k.to = D.x; }
    const here = this.under(platforms, k.x, k.y); if (here && !here.wall && here.y > k.y + 1) { k.y = Math.min(here.y, k.y + K.slide * dt); return; } if (here && here.y < k.y - 1) { k.y = Math.max(here.y, k.y - K.climb * dt); return; }
    if (k.mode !== 'comes') return;
    const dx = k.to - k.x; if (Math.abs(dx) < 2) { if (this.kids.some((q) => q !== k && q.mode === 'sits' && !q.asleep && Math.abs(q.x - k.x) < 16 && Math.abs(q.y - k.y) < 40)) { this.stops(k); return; } /* (two from two sides: nobody sits down on somebody; DIRECT-58, 12-26) */ k.mode = 'sits'; k.t = 0; return; }
    const d = Math.sign(dx) as 1 | -1, n = k.x + d * Math.min(K.run * k.legs * dt, Math.abs(dx)), next = this.under(platforms, n + d * 8, k.y); k.face = d;
    if (next && next.y > k.y + 40 && this.row.blooms?.some((b) => b !== this.hang?.at && n + d * 8 > b.hole[0] && n + d * 8 < b.hole[1])) { this.stops(k); return; } // (never down into the hole)
    if (!next || next.wall) { this.stops(k); return; } // (as near as it can come)
    if (next.y < k.y - 4) { k.y = Math.max(next.y, k.y - K.climb * dt); if (k.y <= next.y + 1) k.x = n + d * 8; k.gone += K.climb * dt; return; }
    k.gone += Math.abs(n - k.x); k.x = n;
  }
  /** a restless moth is on its way home and somebody still runs toward its bed: who will not be by in time turns back into the last grass by itself; who is in its reach already gets by. Nobody is taken, he has only lost the time (the lead, 12-25, 5:08 PM). Three times, and it looks as long as the others */
  private turnBack(m: Moth, i: number, out: WoodEvent[]) {
    const M = WOOD.moth, due = m.long - m.t + M.quick.settles; let any = false; for (const [n, k] of this.kids.entries()) { if (k.mode !== 'comes' || k.spared > 0) continue; const d = Math.sign(k.to - k.x), bed = (m.row.x - k.x) * d; if (bed < -M.reach || (k.to - m.row.x) * d < -M.reach || (bed + M.reach) / (WOOD.kid.run * k.legs) < due) continue; k.spared = 3;
      const h = [...(this.row.hollows ?? [])].filter((q) => (k.x - q) * d > 20).sort((a, b) => (b - a) * d)[0]; if (bed < M.reach + 10 || h === undefined) continue; k.to = this.free(k, h + (WOOD.word.dip[1] - WOOD.word.dip[0]) / 2, k.y); k.t = 0; k.hm = 3; any = true; out.push({ what: 'turns back', who: n, x: k.x, y: k.y }); }
    if (any) this.misses[i]++;
  }
  private fly(m: Moth, i: number, dt: number, him: Him, out: WoodEvent[]) {
    const M = WOOD.moth, shove = () => { if (m.row.lift || (m.at !== 'home' && this.t < this.calm)) return; if (Math.abs(him.x - m.x) < 72 && him.y > m.y - 110 && him.y < m.y + 30) if (this.lap && m.at === 'home') { m.over = true; m.lay = him.x < m.x ? 1 : -1; out.push({ what: 'lets by', who: i, x: m.x, y: m.y }); } /* (he carries somebody who sleeps: she would rather sleep too, and moves over) */ else out.push({ what: 'shoved', who: i, x: m.x, y: m.y }); }; m.t += dt;
    if (m.at === 'feelers' && m.t >= M.feelers + (this.kind(i) ? M.kind.feelers : 0) + (m.row.slow ? M.slow.feelers : 0)) this.send(m, m.to[0], m.to[1], 'flies');
    else if (m.at === 'flies' || m.at === 'back' || m.at === 'carries') {
      if (m.at === 'back' && this.quick(i)) this.turnBack(m, i, out);
      const u = Math.min(1, m.t / m.long), e = u * u * (3 - 2 * u), high = 80 + 0.1 * Math.abs(m.to[0] - m.from[0]);
      m.x = m.from[0] + (m.to[0] - m.from[0]) * e; m.y = m.from[1] + (m.to[1] - m.from[1]) * e - Math.sin(Math.PI * u) * high;
      const k = this.kids[m.kid]; if (m.at === 'carries' && k) { k.x = m.x; k.y = m.y + 26; k.t = 0; }
      if (u >= 1) {
        if (m.at === 'carries' && k) { k.x = k.to = m.to[0]; k.y = m.to[1]; k.mode = 'sits'; this.stops(k); m.kid = -1; out.push({ what: 'set down', who: i, x: k.x, y: k.y }); if (this.shown) { this.shown = false; this.words.push({ x: him.x, y: him.y, t: 0, dot: true, far: 0, text: HIGH, along: true, stays: 3.4 }); } this.send(m, m.row.x, m.row.floor, 'back'); return; }
        m.at = m.at === 'flies' ? 'looks' : 'home'; m.t = 0; if (m.at === 'home') m.visit = false; if (m.at === 'looks') out.push({ what: 'lands', who: i, x: m.x, y: m.y });
      }
    } else if (m.at === 'looks' && m.t >= (this.quick(i) ? M.quick.looks : this.looks * (m.row.lift ? WOOD.back.stays : this.kind(i) ? M.kind.looks : 1))) { if (m.row.lift && !this.ride && this.up(him.y) && Math.abs(m.x - him.x) < 200 && ++this.missed % 2 === 0) this.words.push({ x: him.x, y: him.y, t: 0, dot: true, far: 0, text: BACK, along: true, stays: 3.4 }); this.send(m, m.row.x, m.row.floor, 'back'); }
    // (in the air, and with its feelers up for the next word, it takes nobody; where it sits, nobody gets by it)
    if (m.at !== 'home') m.over = false; else if (m.over) { if (Math.abs(him.x - m.x) < M.turns.gone || this.kids.some((k) => k.mode !== 'carried' && Math.abs(k.x - m.x) < M.reach && Math.abs(k.y - m.y) < M.tall)) return; m.over = false; }
    if (m.at !== 'looks' && m.at !== 'home') { if (m.at === 'feelers') shove(); return; }
    const D = this.row.door, j = m.visit ? -1 : this.kids.findIndex((k) => (k.mode === 'comes' || k.mode === 'sits') && !k.asleep && !this.hid(k) && !(k.spared > 0) && !(m.at === 'home' && m.t < (this.quick(i) ? M.quick.settles : M.settles)) && Math.abs(k.x - m.x) < M.reach && Math.abs(k.y - m.y) < M.tall && Math.abs(k.x - D.x) > 60); // (on its mother's step nobody is taken)
    if (j >= 0 && !this.warned) { const k = this.kids[j]; this.warned = true; k.mode = 'carried'; k.t = 0; m.kid = j; out.push({ what: 'lifts', who: j, x: k.x, y: k.y }); const by = k.x < him.x ? -1 : 1, off = him.x + by * WOOD.first.aside, x = Math.abs(k.x - him.x) < WOOD.first.aside && Math.abs(k.y - him.y) < 60 && [off - 24, off + 24].every((q) => this.floors.some((f) => !f.broken && Math.abs(f.y - k.y) < 8 && q > f.x && q < f.x + f.width)) ? off : k.x; /* (right at his feet: a step to the side, that it is seen) */ this.send(m, x, k.y, 'carries', WOOD.moth.carry); m.long = WOOD.first.lifts; for (const z of this.kids) z.spared = WOOD.first.lifts + WOOD.first.spared; this.shown = true; return; }
    if (j >= 0) { const k = this.kids[j], l = this.behindOf(k.x); k.mode = 'carried'; k.t = 0; m.kid = j; this.caught++; this.misses[i]++; out.push({ what: 'caught', who: j, x: k.x, y: k.y }); this.send(m, l.x, l.floor, 'carries', M.carry); return; }
    shove();
  }
}
export function woodFaults(r: WoodRow): string[] {
  const bad: string[] = []; if (!r.kids.length) bad.push('nobody to call'); if (!r.leaves.length) bad.push('no leaf to be carried back to');
  for (const m of r.moths) for (const l of r.leaves) if (Math.abs(m.x - l.x) < WOOD.moth.reach + 40 && Math.abs(m.floor - l.floor) < 120) bad.push(`the leaf at x ${l.x} lies under the moth at x ${m.x}`);
  return bad;
}
