/**
 * climbStones — THE STONES THAT CLIMB WITH HIM (7-2; ENG-W6LEAF; DIRECT-52's rule, climbed on their page DIRECT-72/water). A thin ledge with a face stands
 * out of the wall behind him. He lands on it: its eyes open, and in the same frame two eyes open in the wall where it will come out next. A breath later
 * (faceStone.ts breathNow) it is quick: into the wall and out at its next place. Hopped off sooner, it goes in at once, and still comes out only when its breath
 * is over: he sees it breathe there, in the wall. The WALL never moves, so nothing can close on
 * him, and the stone never pushes him: he stands on it or he drops. Its places are a list the level writes, in the order it takes them: one stone or three.
 * Pure: no canvas, no engine. Run by pieces/climbStonesPiece.ts, drawn by climbStonesArt.ts, laid by direct/lay.ts Beat.climbStones.
 *
 * ONE RULE FOR ALL THE REST (`own`): a stone he does not stand on waits at its own first place over his head, the lowest of its places over his feet.
 *   he has fallen, and it is further up than that      it comes back at once
 *   he is past it, on whichever side, untrodden        it has heard him, takes its breath, and comes
 *   he stands on a nose (sneeze.ts)                    one that is anywhere in this storey stays where it is; one that has left it comes back
 * It goes by height, never by a storey, so nothing he does can leave him without a way. Any ground that is no stone counts as ground: a floor, a plain ledge.
 *
 * ONE THAT STAYS HOME (`home`, for a fork; the lead, 12-23): one place, no teeth, and cross at being woken. It goes in when he hops off, or a breath after his tread, and comes out
 *   again where it was. It is ground to him and to nobody else: while he stands on it no other stone stirs, for him or after him.
 *   ITS `rival` is the right one, as high as it: a place of one of the others. When he has trodden wrong there twice (on easy once) and stands below again, the right one
 *   opens its eyes for a moment and shivers, without a sound, and again while he stands there, until he has trodden on it.
 *
 *   A SLY one (`sly`; the lead, 12-23: "is the fork a choice at all for a grown player?") does not frown in its sleep. As he comes near under it it opens ONE eye, politely; as he steps back it
 *   frowns, and goes on frowning. So who tries it by walking up and away again is told for nothing. Trodden on, it is cross like any other.
 *
 *   rest    out, its eyes shut
 *   breath  its eyes and the eyes of its next place are open. THE GUARD: under his feet the breath begins only once that place is in his view (`seen`)
 *   in      going into the wall, STONE.slide s, and in it till STONE.gone s (a sleepy one: its own time, and it yawns first)
 *   out     coming out, STONE.slide s
 */
import { FACE } from './faceStone.ts';

export const STONE = {
  /** its ledge (px): how wide it is, and how deep (a thin floor: he comes up through it) */
  w: 84, thin: 26,
  /** in or out (s); how long it is in the wall, its going in counted; and that when it is called back because he fell */
  slide: 0.16, gone: 0.25, back: 0.35,
  /** a sleepy one yawns for this share of its time in the wall */
  yawn: 0.8,
  /** out this far (a share) it can be stood on */
  solid: 0.3,
  /** it shivers this long before it goes (s) */
  shiver: 0.4,
  /** EASY: it stays under his feet this long after his tread (s), and not only a breath: who thinks 3.5 s before every hop gets to the top (ENG-BOTS2, 12-24: over 2.4 s nobody did). Hopped off sooner,
   *  it goes on as quickly as ever, so who is quick waits for nothing. Normal: a breath, to the frame */
  stayEasy: 7,
  /** a place is over his head from this far over his feet (px); no other ground lies within this height of a place it would reach (he would be caught between) */
  over: 8, clear: 40,
  /** THE RIGHT ONE OF A FORK STIRS: this long after he stands (s), for so long, and again after so long; after so many wrong tries (on easy, else) */
  stirAt: 0.35, stir: 0.9, stirAgain: 3, tries: [1, 2],
  /** A SLY ONE: he is near within this much to either side of its middle and no further under it than that; and has stepped back past so much (px) */
  near: 105, under: 150, away: 140,
} as const;

/** one place: the ledge's middle and its top */
export interface StonePlace { x: number; y: number }
export interface Stone { places: readonly StonePlace[]; w?: number; /** SLEEPY: it is this long in the wall instead of STONE.gone (s), and yawns first */ sleepy?: number; /** it stays at its one place, and stirs none of the others */ home?: true; /** with `home`: the right one of this fork, a place of another stone as high as this one (both counted from 0) */ rival?: { stone: number; place: number }; /** with `home`: it hides what it is till he has come near and stepped back */ sly?: true }
/** ONE SHAFT: its two walls, and its stones, each with its own look by where it stands in the list */
export interface ClimbRow { x0: number; x1: number; stones: readonly Stone[] }
export interface ClimbLaid extends ClimbRow { ids: number[] }

export type StonePhase = 'rest' | 'breath' | 'in' | 'out';
export interface StoneRun { phase: StonePhase; /** seconds in this phase */ t: number; /** the place it stands at, and the one it goes to */ at: number; to: number; /** this breath's length; how long it stays under his feet (unset: that long); its time in the wall (s) */ hold: number; stay?: number; wait: number; /** he trod on it this breath */ trod: boolean; on: boolean; /** seconds since it began to stir for him (0: it does not) */ stir: number; /** a sly one: it looks at him politely, or he has found it out; unset: it sleeps like any other */ mood?: 'polite' | 'cross' }
export const newStoneRun = (): StoneRun => ({ phase: 'rest', t: 0, at: 0, to: 0, hold: 0, wait: 0, trod: false, on: false, stir: 0 });
export type StoneEvent = 'heard' | 'in' | 'out' | null;

/** it goes this long after it heard him (s) */
const goes = (r: StoneRun): number => (r.trod ? r.stay ?? r.hold : r.hold);

/** ITS OWN PLACE for feet at y: the lowest of its places over them, or where it is when he is over them all */
export function own(places: readonly StonePlace[], y: number, at: number): number {
  let best = -1;
  places.forEach((q, i) => { if (q.y < y - STONE.over && (best < 0 || q.y > places[best].y)) best = i; });
  return best < 0 ? at : best;
}

/** what the step is told: his feet's height, and the last ground he stood on; he stands on this stone; on ground that is no stone; on another of them; its
 *  next place is in his view; the breath's length now (s) */
export interface StoneNow { y: number; on: boolean; ground: boolean; other: boolean; seen: boolean; breath: number; /** how long it stays under his feet, if longer than the breath (s) */ stay?: number;
  /** he stands on a nose: the top of its storey (y). A stone no higher than that is left alone (unset: he does not) */ storey?: number }
export function stepStone(l: Pick<Stone, 'places' | 'sleepy'>, r: StoneRun, dt: number, now: StoneNow): StoneEvent {
  const P = l.places, eps = dt * 0.01, trod = now.on && !r.on, gap = l.sleepy ?? STONE.gone;
  const send = (to: number, wait: number): StoneEvent => { r.phase = 'in'; r.t = 0; r.to = to; r.wait = Math.max(STONE.slide, wait); return 'in'; };
  const hears = (his: boolean): StoneEvent => { r.phase = 'breath'; r.t = 0; r.hold = now.breath; r.stay = Math.max(now.breath, now.stay ?? 0); r.trod = his; r.to = his ? Math.min(r.at + 1, P.length - 1) : own(P, now.y, r.at); return 'heard'; };
  const left = r.on && !now.on, stays = now.storey !== undefined && P[r.phase === 'in' ? r.to : r.at].y > now.storey;
  r.on = now.on;
  if (r.phase === 'rest') {
    if (trod) return hears(true);
    if (now.ground) { const n = stays ? r.at : own(P, now.y, r.at); if (n !== r.at) return P[r.at].y < P[n].y ? send(n, STONE.back) : hears(false); }
    // (hopped past, from one stone to another: it has heard him too, if there is anywhere up there for it to go)
    else if (now.other && P[r.at].y > now.y + STONE.over && own(P, now.y, r.at) !== r.at) return hears(false);
    return null;
  }
  if (r.phase === 'breath') {
    // (hopped on after all, while it was coming after him: now it is his)
    if (trod && !r.trod) { r.trod = true; r.to = Math.min(r.at + 1, P.length - 1); }
    // (the moment he hops off, it goes; it comes out when its breath is over, counted from his tread, and then its time in the wall: a face answers late.
    //  The lead, 12-23 4:29 PM)
    if (left && r.trod) return send(r.to, Math.max(0, r.hold - r.t) + gap);
    // (he has come back down under one that was coming after him: it is where he needs it, and shuts its eyes again)
    if (!r.trod && !stays && (r.to = own(P, now.y, r.at)) === r.at) { r.phase = 'rest'; r.t = 0; return null; }
    if (r.t > 0 || !r.trod || now.seen) r.t += dt;
    return r.t >= goes(r) - eps ? send(r.to, gap) : null;
  }
  r.t += dt;
  if (r.phase === 'in') {
    if (now.ground && !stays) { const n = own(P, now.y, r.to); if (n !== r.to && P[r.to].y < P[n].y) { r.to = n; r.wait = Math.min(r.wait, r.t + STONE.back); } } // (fallen: at once, whatever breath it still had)
    if (r.t >= r.wait - eps) { r.at = r.to; r.phase = 'out'; r.t = 0; return 'out'; }
  } else if (r.t >= STONE.slide - eps) { r.phase = 'rest'; r.t = 0; r.on = false; r.trod = false; }
  return null;
}
/** the right one of a fork stirs, while `want`; what it has begun it ends */
export function stirStone(r: StoneRun, dt: number, want: boolean): void {
  const eyes = r.stir > STONE.stirAt && r.stir < STONE.stirAt + STONE.stir;
  r.stir = r.phase !== 'rest' || (!want && !eyes) || r.stir > STONE.stirAgain ? 0 : r.stir + dt;
}
/** a sly one's mood, `p` its place, he with his feet at (x, y) */
export function slyStone(r: StoneRun, p: StonePlace, x: number, y: number): void {
  const d = Math.abs(x - p.x), under = y - p.y;
  if (r.phase !== 'rest' || r.on) { r.mood = 'cross'; return; }
  // (found out once, it is found out: polite again as he came back, it fooled one who had stood on it already; played by touch, 12-23)
  if (r.mood === 'cross') return;
  if (under > STONE.over && under <= STONE.under && d <= STONE.near) r.mood = 'polite';
  else if (r.mood === 'polite' && (d > STONE.away || under > STONE.under)) r.mood = 'cross';
}
/** how far out it is (0 in the wall .. 1) */
export const outNow = (r: StoneRun): number => (r.phase === 'in' ? Math.max(0, 1 - r.t / STONE.slide) : r.phase === 'out' ? Math.min(1, r.t / STONE.slide) : 1);
export const ledgeAt = (l: Pick<Stone, 'w'>, p: StonePlace): { x: number; w: number } => { const w = l.w ?? STONE.w; return { x: p.x - w / 2, w }; };
/** the place whose eyes are open in the wall now, or null (one that goes in where it stands and comes out there again shows none) */
export const nextShown = (l: Pick<Stone, 'places'>, r: StoneRun): StonePlace | null => ((r.phase === 'breath' && r.to !== r.at) || r.phase === 'in' ? l.places[r.to] : null);

/** how near it is to coming out, while it is in the wall (0..1), and how it breathes there (0..1, in and out): what he sees while he waits for it */
export const wallBreath = (r: StoneRun): { near: number; chest: number } => (r.phase === 'in' ? { near: Math.min(1, r.t / r.wait), chest: 0.5 - 0.5 * Math.cos((r.t / Math.max(0.5, r.wait / Math.max(1, Math.round(r.wait / 0.9)))) * Math.PI * 2) } : { near: 0, chest: 0 });

/** its face: eyes 0 shut .. 1 wide; how hard it is about to go (0..1); a yawn (0..1); how much it starts at hearing him (0..1) */
export interface StoneLook { open: number; shiver: number; yawn: number; start: number }
export function stoneFace(l: Pick<Stone, 'sleepy' | 'home'>, r: StoneRun): StoneLook {
  const o: StoneLook = { open: 0, shiver: 0, yawn: 0, start: 0 };
  const u = r.phase === 'rest' ? (r.stir - STONE.stirAt) / STONE.stir : 0;
  if (r.mood === 'polite' && r.phase === 'rest') o.open = 0.5;
  else if (u > 0 && u < 1) { o.open = 1; o.start = Math.max(0, 1 - (u * STONE.stir) / FACE.start); o.shiver = Math.sin(u * Math.PI); }
  else if (r.phase === 'breath') { o.open = l.sleepy || l.home ? 0.5 : 1; o.start = Math.max(0, 1 - r.t / FACE.start); o.shiver = Math.max(0, Math.min(1, (r.t - (goes(r) - STONE.shiver)) / STONE.shiver)); }
  else if (r.phase !== 'rest') { o.open = 1; if (l.sleepy && r.phase === 'in') { const y = r.wait * STONE.yawn; o.yawn = r.t < y ? Math.sin((r.t / y) * Math.PI) : 0; o.open = r.t < y ? 0 : 1; } }
  return o;
}

/** the moment the very stone he came to the floor at `y` (its top) from comes out again over his head, he being on that floor or on his way up from it: a line may wait on it (direct/lay.ts Say.on). Each once */
export const stoneAgain = (y: number): string => `stones:again:${y}`;
/** the whole floors of a shaft: from wall to wall */
export const wholeFloor = (c: Pick<ClimbRow, 'x0' | 'x1'>, x0: number, x1: number): boolean => x0 <= c.x0 + 4 && x1 >= c.x1 - 4;
/** every such moment some beats can bring (direct/lay.ts MOMENT_NAMERS) */
export const stoneMoments = (beats: ReadonlyArray<{ climbStones?: readonly ClimbRow[]; floors?: ReadonlyArray<{ x0: number; x1: number; y: number }> }>): string[] =>
  beats.flatMap((b) => (b.climbStones ?? []).flatMap((c) => (b.floors ?? []).filter((f) => wholeFloor(c, f.x0, f.x1)).map((f) => stoneAgain(f.y))));

/** what is wrong with a shaft, in words (none: it may be laid) */
export function climbFaults(c: ClimbRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number; thin?: number }>, world: { width: number; height: number }): string[] {
  const out: string[] = [], at = `the climbing stones between x ${c.x0} and ${c.x1}`;
  if (!c.stones.length) out.push(`${at}: no stone`);
  if (c.x0 < 0 || c.x1 > world.width || c.x1 - c.x0 < 200) out.push(`${at}: no shaft of this world`);
  const spans: Array<{ k: number; x0: number; x1: number; y: number }> = [];
  c.stones.forEach((s, k) => {
    if (!s.places.length) out.push(`${at}: stone ${k + 1} has no place`);
    if (s.home && s.places.length > 1) out.push(`${at}: stone ${k + 1} stays home, yet it has ${s.places.length} places`);
    if (s.rival) {
      const q = c.stones[s.rival.stone], at2 = q?.home ? undefined : q?.places[s.rival.place];
      if (!s.home) out.push(`${at}: stone ${k + 1} has a rival, yet does not stay home`);
      if (!at2) out.push(`${at}: stone ${k + 1}'s rival is no place of a stone that climbs`);
      else if (s.places[0] && Math.abs(at2.y - s.places[0].y) >= STONE.clear) out.push(`${at}: stone ${k + 1}'s rival lies ${Math.abs(at2.y - s.places[0].y)} px higher or lower than it`);
    }
    if (s.sly && !s.home) out.push(`${at}: stone ${k + 1} is sly, yet does not stay home`);
    if (s.sleepy !== undefined && !(s.sleepy > STONE.gone)) out.push(`${at}: stone ${k + 1} is sleepy, yet no longer in the wall than the others`);
    s.places.forEach((p, i) => {
      const me = `${at}: stone ${k + 1}'s place ${i + 1} (x ${p.x}, y ${p.y})`, { x, w } = ledgeAt(s, p);
      if (x < c.x0 - 1 || x + w > c.x1 + 1 || p.y < STONE.clear || p.y > world.height) out.push(`${me}: not in the shaft`);
      for (const q of floors) {
        if (!(q.x0 < x + w - 1 && q.x1 > x + 1)) continue;
        if (Math.abs(q.y - p.y) < STONE.clear || (q.y < p.y && (q.thin === undefined ? world.height : q.y + q.thin) > p.y)) out.push(`${me}: ground at y ${q.y} lies within ${STONE.clear} px of it`);
      }
      for (const o of spans) if (o.k !== k && Math.abs(o.y - p.y) < STONE.clear && o.x0 < x + w - 1 && o.x1 > x + 1) out.push(`${me}: stone ${o.k + 1} comes out there too`);
      spans.push({ k, x0: x, x1: x + w, y: p.y });
    });
  });
  return out;
}
