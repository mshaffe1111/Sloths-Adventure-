/**
 * lampRoad — SOMEBODY IS LIGHTING HIS WAY, AND HE IS STANDING IN IT (ENG-W9FIRE; World 9). A dark road with tall lamps. Where the light ends he stops; out of the dark comes a coal (fireLine.ts), at the
 * height of the floor he stands on. Let by, it flies on to the lamp behind him, catches its wick and burns up into the bowl; the lamp shines forward over him, onto the next piece of road. A coal that
 * finds him in its way is out, and another comes. A wick that ends high up is reached only by a coal that flies high: so he chooses where to stand, and of two lamps side by side which one burns.
 * THEY DO WHAT HE DID (`copies`): nothing comes. A light rests in the dark. He hops, and it hops; he ducks, and it ducks, at once; and what he did hangs there as a small light, low or high. Then they
 * come, in his order and as far apart as he did it. It answers HIM: who does nothing is asked, again and again (it hops, it ducks), and nothing comes. Asked so often, any touch of his thumb will do.
 * IT IS BEHIND HIM (`behind`, `rounds`): the lamps he has lit go out, one after the other, up to his back, and he stands in the last of the light, dark on both sides. Now they come from either side, or from both at once;
 * one from behind him lights a lamp before him. All of them lit, and everything burns again. UNDER FIRE (`stream`): they do not wait for him, not but for the one step a lamp asks of him (ROAD.climbs).
 * Nobody is held for ever: hit twice at a stand, or two that lit nothing: the next one leaps over him, and his lamp is lit; who has been helped so at two stands is helped after one. But where it is behind him nothing plays itself (helpLights).
 * Pure rules (no canvas, no engine, no stage): run by pieces/lampRoadPiece.ts, laid by direct/lay.ts Beat.lampRoad.
 */
import { FIRE, fireY, type FireKind, type FireThrow } from './fireLine.ts';
import { type CoalWay, type RoadStone, stoneFaults } from './roadStones.ts';

export interface Lamp { x: number; /** its bowl, over the floor (px) */ up: number; /** its wick hangs down to here over the floor (px): 0, to the ground */ wick: number; /** this one opens nothing: a petal lies in its bowl, and is his when it burns */ petal?: true; /** it stands before him, past the light's end: only one that comes from behind him gets to it */ by?: 'behind' }
export interface LampStand {
  /** he is at it from here to `edge`, where the light ends until its lamps burn; its floor */
  x0: number; edge: number; floor: number;
  lamps: Lamp[];
  /** the light comes on a step at a time: where it ends at first, after the first thing done here (a lamp lit, a coal gone by under a wick that ends too high), after the second ... The last is `edge` */
  edges?: number[];
  /** the heights that come, in turn, round and round; one that hits him comes again */
  throws: FireKind[];
  /** from one to the next (s) */
  every: number;
  /** the first of its kind: a touch bumps him, and takes no heart */
  teach?: true;
  /** what comes here is what he did: as many as there are lamps */
  copies?: true;
  /** THE LIGHT GOES FIRST: a round for each lamp; what it does in it, a hop ('low') or a duck ('high'), one after the other. He does it after it, and it lights the lamp for him. Nothing flies at him */
  shows?: FireKind[][];
  /** THE DARK COMES UP BEHIND HIM, to here (world x), while he is at it */
  behind?: number;
  /** `behind`: what Dot says after every second one from behind that has had him here, three times at the most (eight words) */
  warns?: string;
  /** what comes, a round after the other, one for each lamp, in the lamps' order: the things of a round come together (or so much later, s: `after`), each from its lamp's other side. Which had him comes again */
  rounds?: Array<Array<{ kind: FireKind; after?: number }>>;
  /** under fire: one every so often (s), whatever he does and wherever the last one is */
  stream?: number;
  /** `copies`: his tune comes back quicker: after a high one the next is never nearer than this (s), instead of ROAD.apart; after a low one it is just as he made it: he has to land first */
  apart?: number;
  /** `copies`, the first place where they do what he did: till a lamp burns his first hop or duck is answered ALONE, big and at once, then a clear beat, and it comes from where the answer still hangs. Dot says this (eight words at most) if he stands there, or two came to nothing */
  tells?: string;
  /** THE PACE OF A FINALE: they come from near by, and one alone at once: 3 to 4 s from lamp to lamp, one thing at a time */
  brisk?: true;
  /** no lamp of its own: the light goes on once this moment has come (PieceHost.moment) */
  on?: string;
}
/** ON THE RUN: a coal that comes to meet him where nothing holds him. It sets off as he is at `at`; let by, it lights the lantern there, and the petal in its bowl flies after him */
export interface Meet { at: number; kind: FireKind; floor: number; lamp: Lamp }
export interface LampRoadRow { stands: LampStand[]; meets?: Meet[]; /** the light goes on to here at last */ end: number; /** past here, all of them lit, he looks back once */ back?: number; /** small lanterns by the way: they burn as soon as the light has come to them, and go out one by one as the dark comes up behind him */ wayside?: Array<{ x: number; floor: number }>; /** the doormat */ mat?: { x: number; floor: number }; /** the stones he hops on (roadStones.ts) */ stones?: RoadStone[] }

/** THE WAYS LOW COALS GO, along the road, from either side, wherever one may be thrown (a stand that copies him or shows it may throw any): from the dark to the furthest lamp that catches it (where one hangs too high for it: 200 px past that,
 *  pieces/lampRoadPiece.ts), as far as the light shows it */
export function coalWays(w: LampRoadRow): CoalWay[] {
  const past = 130;
  return [...w.stands.flatMap((s) => {
    if (!(s.copies || s.throws.includes('low') || s.shows?.flat().includes('low') || s.rounds?.flat().some((q) => q.kind === 'low'))) return [];
    const end = Math.max(s.edge, ...(s.edges ?? [])), goes = (l: Lamp) => (s.shows ? 360 /* (it may come where he has gone back before the lamps) */ : catches(l, s.floor, { kind: 'low', y: s.floor, side: 1 }) ? 40 : 200), first = Math.min(...s.lamps.filter((l) => !l.by).map((l) => l.x - goes(l))), back = s.lamps.filter((l) => l.by);
    return [{ x0: s.behind === undefined ? first : Math.max(first, s.behind - past), x1: end + past, floor: s.floor }, ...(s.behind !== undefined && back.length ? [{ x0: s.behind - past, x1: Math.max(...back.map((l) => l.x + goes(l))), floor: s.floor }] : [])];
  }), ...(w.meets ?? []).filter((m) => m.kind === 'low').map((m) => ({ x0: m.lamp.x - 40, x1: m.at + ROAD.ahead, floor: m.floor }))];
}

export const ROAD = {
  /** a coal's pace (px/s), and how far past the light's end it comes out (px) */
  speed: 280, far: 330,
  /** upright the picture is narrow: it comes out this near (px), and glows so much longer that it is as long in sight as sideways */
  near: 110,
  /** the first comes this soon after he is there (s) */
  first: 0.15,
  /** one has gone by under a wick, or lit the lamp that opens nothing: so long to get up on what stands there (s); and once he is up, a breath (s) */
  climb: 1.4, breath: 0.8,
  /** the last wick has caught: once it burns the light goes on, but the picture stays so much longer (s); more than two in a row: he sees them all together, so long, before the light goes on (s) */
  stays: 0.4, row: 1.2,
  /** the wick burns up into the bowl (s); the light runs on over the road (s) */
  burns: 0.4, opens: 0.7,
  /** WHO STOPS BEFORE IT, by its lamps or so far before the first of them (px), has begun it too, once he has stood so long (s): nobody waits by a cold lamp for nothing (READ-2, 12-28: 14 s at x 1259, and it began at 1260). Who runs on begins where he always did */
  before: 110, stood: 0.4,
  /** ONE MISTAKE COSTS ONE HEART: when one has cost him one, none touches him for so long and he blinks as long; and of a row of them the next sets off so much after it (s) */
  calm: 1.6, again: 1.3,
  /** a stand he has begun reaches so far back from where it begins (px): as far as every bump of it can push him, one after the other. He walks away: further than that, or up off its floor */
  reach: 460,
  /** he is held this far before the dark (px), and slowed over so many */
  hold: 22,
  /** so many hits at one stand, or so many that went by and lit nothing, and the next one leaps over him: nobody is held for ever */
  lets: 2, idle: 2, streams: 3, /** ... under fire after one: standing there cost him two hearts a lamp (READ-2 and the lead, 12-28) */ letsUnder: 1, /** UNDER FIRE NOTHING IS THROWN WHILE A STEP IS ASKED OF HIM (the lead, 12-28: a high one had him in the air as he did the right thing): not while one is on its way that will light the last lamp he can reach from where he stands, nor after that till he stands where the next can be lit, and so long after that (s). Has he not taken the step in so long (s), one comes, alone, and shows him that it goes by under the wick; then he has as long again */ stands: 0.25, climbs: 1.8, // (one hit more where a touch costs nothing: he learns it there himself)
  /** helped so at so many stands, one after the other: from then on after one less */
  tired: 2,
  /** FROM BEHIND, AND HE DOES NOT SEE IT (READ-1 and the lead, 12-29: who answered only what came from before him lost five hearts there without a word): so many from behind have had him in one room, and Dot says it, again after as many more, so often at the most; and from then on each of them flies on off him, and its lamp burns: what he does not see he need not know to get out. Those before him are still his own */
  backs: { hits: 2, says: 3, /** off him: so fast, times its pace */ on: 1.6 },
  /** rounds: the next begins so long after the last thing is gone (s) */
  rounds: 0.15, /** ... it has cost him more hearts there than this: from then on each glows so much longer before it comes (s) */ sore: 3, slower: 0.5,
  /** the dark comes up behind him this fast, and is gone again so fast (px/s) */
  dusk: 560, dawn: 1700,
  /** where they do what he did: so many in a row that lit nothing, and what comes is what a cold lamp there still needs */
  helps: 2,
  /** one that meets him on the run: out of the dark so far ahead (px), so fast (px/s) */
  ahead: 640, meets: 215,
  /** `copies`: two of them are never nearer to each other, nor further apart (s) */
  apart: 0.66, most: 1.3,
  /** ... the light answers him so soon, and what it does takes so long; they set off so long after the last thing there is room for, or so long after he has stopped; who does nothing is asked, so long after, and again (s); asked so often, and any touch of his thumb is a hop to it */
  echo: 0.12, hop: 0.42, /** the first of all (`tells`): so soon, so much bigger; and it sets off so long after he did it: the answer, then a clear beat (s) */ answer: 0.04, big: 1.75, answers: 1.0, /** Dot says it after so many times asked, or so many that came to nothing */ told: 2, sets: 0.6, stops: 1.25, asks: 1.5, any: 3,
} as const;

/** does a coal on this line catch this lamp's wick */
export const catches = (l: Lamp, floor: number, s: Pick<FireThrow, 'kind' | 'y' | 'side'>): boolean => { const h = floor - fireY(s); return h + FIRE.r >= l.wick && h - FIRE.r <= l.up; };

/** a thing he did: he hopped (a low one asks for that), or he ducked (a high one); when */
export interface Did { kind: FireKind; t: number; /** the lamp it is thrown for */ k?: number }
export interface StandRun {
  /** when each lamp was lit (s in the piece's own time), or -1 */ lit: number[]; done: boolean; /** when he first stood at it */ since: number; next: number; turn: number; hits: number;
  /** so many in a row have gone by him and lit nothing */ wasted: number;
  /** `rounds`: the last lamp here was lit by help */ byHelp: boolean; /** ... so many have had him there that cost a heart */ sore: number; /** ... the first of its kind has had him, and that was free */ taught: boolean; /** ... so many from behind him have had him here */ backs: number;
  /** a coal has gone by under a wick of this stand */ under: boolean;
  /** he stopped before it, and it has begun for him there; and: he has been in it since */ called: boolean; been: boolean;
  /** `copies`: what he did here, since they last came; and what is to come, and when */ acts: Did[]; queue: Did[]; /** ... how often he has been asked, and when last */ asked: number; askedAt: number;
  /** `shows`: how far they are */ play: Play;
}
/** the light goes first: this round, his next thing in it, and since when (s) it shows, waits for him, or is glad; how often it has shown it */
export interface Play { round: number; i: number; phase: 'shows' | 'waits' | 'glad'; t: number; tries: number; thrown: boolean }
export const newStand = (s: LampStand): StandRun => ({ lit: s.lamps.map(() => -1), done: false, since: -1, next: 0, turn: 0, hits: 0, wasted: 0, byHelp: false, sore: 0, taught: false, backs: 0, under: false, called: false, been: false, acts: [], queue: [], asked: 0, askedAt: -9, play: { round: 0, i: 0, phase: 'shows', t: -1, tries: 0, thrown: false } });
/** IS HE AT IT: from where it begins on; and once he has begun, as far back as its bumps can push him: it never leaves him standing there with nobody to answer him (READ-2, 12-27) */
export const isAt = (s: LampStand, r: StandRun, him: { x: number; y: number }): boolean => him.x >= s.x0 || ((r.since >= 0 || r.called) && him.x > s.x0 - ROAD.reach && him.y > s.floor - 150 && him.y < s.floor + 130);
/** how far before it who stops there has begun it (world x); and from where on it begins for everybody (the dark behind him comes a little later) */
export const startsAt = (s: LampStand): readonly [number, number] => [Math.min(s.x0, ...s.lamps.filter((l) => !l.by).map((l) => l.x)) - ROAD.before, s.behind === undefined ? s.x0 : Math.max(s.x0 + 30, s.behind + ROAD.hold + 20)];
/** WHERE THEY FIRST DO WHAT HE DID (`tells`): no lamp burns yet, so one thing at a time, and it is answered alone */
export const alone = (s: LampStand, r: StandRun): boolean => !!s.tells && r.lit.every((a) => a < 0);
/** WHERE IT IS BEHIND HIM NOTHING PLAYS ITSELF (the lead, 12-27): one leaps over him after so many hits, then they count again from none; and does the lamp it gets to stay lit? On Normal never: it flares, goes out, and he is asked again. On Easy it does, but never two in a row: the next is his own */
export const helpLights = (s: LampStand, r: StandRun, easy: boolean): boolean => !s.rounds || (easy && !r.byHelp);
/** he does not see what it wants: he stands there, or so many came to nothing: Dot says it (once: the piece) */
export const lostAt = (s: LampStand, r: StandRun): boolean => !!s.tells && !r.done && (r.asked >= ROAD.told || r.wasted + r.hits >= ROAD.told);
/** the lamps that open the way, all lit: when the last of them was (s), or -1 */
export const litAt = (s: LampStand, r: StandRun): number => (s.lamps.every((l, k) => l.petal || r.lit[k] >= 0) && s.lamps.length ? Math.max(...s.lamps.map((l, k) => (l.petal ? -1 : r.lit[k]))) : -1);
/** what a lamp's wick needs, thrown from the stand's own floor: a low one, a high one, either (null), or neither from down there (undefined) */
export const needs = (l: Lamp, floor: number): FireKind | null | undefined => { const [a, b] = (['low', 'high'] as const).map((kind) => catches(l, floor, { kind, y: floor, side: 1 })); return a && b ? null : a ? 'low' : b ? 'high' : undefined; };
/** WHERE HE HAS TO STAND for the next lamp that is still cold (a player's reading, and the bots': he sees how high its cord ends): the lowest footing something thrown there flies over into it; null: none, or nothing is cold */
export function footingFor<T extends { y: number }>(s: LampStand, r: StandRun, tops: readonly T[]): T | null {
  const l = s.lamps.find((q, k) => !q.petal && r.lit[k] < 0), kinds: readonly FireKind[] = s.copies ? ['low', 'high'] : s.throws;
  return l ? [...tops].sort((a, b) => b.y - a.y).find((q) => kinds.some((kind) => catches(l, s.floor, { kind, y: q.y, side: 1 }))) ?? null : null;
}
/** how long till the light goes on then (s) */
export const staysLit = (s: LampStand): number => ROAD.burns + (s.lamps.length > 2 ? ROAD.row : 0);

/** the stand he is held at now: the first that is not done, or -1 */
export const standNow = (runs: readonly StandRun[]): number => runs.findIndex((r) => !r.done);
/** where the light ends now */
export const lightEnd = (row: LampRoadRow, runs: readonly StandRun[]): number => { const i = standNow(runs); if (i < 0) return row.end; const s = row.stands[i], r = runs[i], e = s.edges; return e ? e[Math.min(e.length - 1, r.lit.filter((a) => a >= 0).length + (r.under ? 1 : 0))] : s.edge; };

/** WHAT COMES WHERE THEY DO WHAT HE DID: the last `n` of his things here, in his order, as far apart as he did them. `t`: the first comes now */
export function copyOf(acts: readonly Did[], n: number, t: number, apart: number = ROAD.apart): Did[] {
  const own = acts.slice(-n), out: Did[] = [];
  own.forEach((q, i) => out.push({ kind: q.kind, t: i ? out[i - 1].t + Math.max(own[i - 1].kind === 'low' ? ROAD.apart : apart, Math.min(ROAD.most, (q.t - own[i - 1].t) * (own[i - 1].kind === 'low' ? 1 : Math.min(1, apart / ROAD.apart)))) : t }));
  return out;
}

/** the rounds of a stand, and which lamp each thing in them is for: in the lamps' order */
export const roundsOf = (s: LampStand): Array<Array<{ kind: FireKind; after: number; k: number }>> => { let k = 0; return (s.rounds ?? []).map((q) => q.map((a) => ({ kind: a.kind, after: a.after ?? 0, k: k++ }))); };
/** what is thrown now: at which height, for which lamp (none: whichever it gets to), and how much later than the first of its round (s) */
export interface Throw { kind: FireKind; k?: number; after?: number }
/**
 * one step at the stand he is at: what is thrown now, or nothing. `t`: the piece's time; `flying`: how many are in the air; `act`: he has just hopped, or ducked
 */
export function stepStand(s: LampStand, r: StandRun, t: number, flying: number, act: FireKind | null, easy: boolean): Throw[] | null {
  const longer = easy ? 1.3 : 1;
  if (r.since < 0) { r.since = t; r.next = t + ROAD.first; }
  if (s.rounds) {
    if (flying) { r.next = t + ROAD.rounds * longer; return null; }
    if (t < r.next) return null;
    const now = roundsOf(s).map((q) => q.filter((a) => r.lit[a.k] < 0)).find((q) => q.length);
    r.next = t + ROAD.rounds * longer;
    return now ? now.map((a) => ({ ...a, after: now.length > 1 ? a.after * longer : 0 })) : null;
  }
  if (s.copies) {
    if (r.queue.length) { if (t < r.queue[0].t) return null; const q = r.queue.shift()!; return [{ kind: q.kind, k: q.k }]; }
    if (flying) { r.acts.length = 0; r.next = t; return null; }
    const left = s.lamps.flatMap((l, k) => (!l.petal && r.lit[k] < 0 ? [k] : [])), need = left.map((k) => needs(s.lamps[k], s.floor)).find((q) => q) ?? null;
    const only = alone(s, r), most = only ? 1 : left.length;
    if (act && r.acts.length < most) { r.acts.push({ kind: act, t }); r.asked = 0; }
    const n = r.acts.length;
    // (he does nothing: it asks him. What it does is seen, askedOf; nothing comes)
    if (!n) { if (t - Math.max(r.since, r.next, r.askedAt) >= ROAD.asks) { r.askedAt = t; r.asked++; } return null; }
    if (t - r.acts[n - 1].t < (only ? ROAD.answers : n >= most ? ROAD.sets : ROAD.stops)) return null;
    // (where the lamps are choosy, and he does the same thing over and over: what the first cold one needs)
    const own: Did[] = need && r.wasted >= ROAD.helps ? [{ kind: need, t }] : copyOf(r.acts, left.length, t, s.apart);
    r.queue = own.map((q, i) => ({ ...q, ...(s.lamps.some((l) => l.by) ? { k: left[i] } : {}) })); r.acts.length = 0;
    return null;
  }
  if (s.stream) { if (t < r.next) return null; r.next = t + s.stream; return [{ kind: s.throws[r.turn++ % s.throws.length] }]; }
  if (flying) { r.next = Math.max(r.next, t + s.every * longer); return null; }
  if (t < r.next || !s.throws.length) return null;
  r.next = t + s.every * longer;
  return [{ kind: s.throws[r.turn % s.throws.length] }];
}
/** where it asks him to begin: what the light does now, by itself (a hop, a duck, in turn), and how far it is (0..1); bigger each time; null: it rests */
export const askedOf = (r: StandRun, t: number): { kind: FireKind; u: number; big: number } | null => { const u = (t - r.askedAt - 0.05) / ROAD.hop; return r.asked && u >= 0 && u < 1 ? { kind: r.asked % 2 ? 'low' : 'high', u, big: Math.min(1.6, 1 + 0.2 * (r.asked - 1)) } : null; };

export const SHOW = {
  /** it begins so long after he is there, or after the last lamp burns (s); one thing takes so long with its rest (s) */
  before: 0.3, each: 0.66,
  /** he has so long for his next thing, then it shows him again (s); got wrong: so long, then again (s), and bigger; shown so often, and whatever he does then is right: but he does it, never the light */
  waits: 2.3, oh: 0.5, most: 2,
  /** it is glad so long, then it throws (s), and at this pace (px/s): a gift, no danger, and nobody waits for it */
  glad: 0.45, pace: 400,
  /** each round he has got it dares so much further out to him (px), never nearer to him than this; the last lamp burning, it is back in the dark so far */
  dares: 58, near: 64, off: 260,
} as const;
/** which of its things it does now in this round, and how far (0..1); null: it rests */
export const showing = (p: Play, seq: readonly FireKind[], t: number): { k: number; u: number } | null => { const at = t - p.t - SHOW.before, k = Math.floor(at / SHOW.each); return p.phase === 'shows' && p.t >= 0 && at >= 0 && k < seq.length ? { k, u: Math.min(1, (at - k * SHOW.each) / ROAD.hop) } : null; };
/** one step where the light goes first. `act`: what he has just done; `burns`: the lamp of this round is lit. He need keep no beat: he may do it along with the light, or after it, when he likes */
export function stepPlay(s: LampStand, p: Play, t: number, act: FireKind | null, burns: boolean): 'shows' | 'right' | 'glad' | 'oh' | 'throws' | null {
  const seq = s.shows![Math.min(p.round, s.shows!.length - 1)], again = (rest: number) => { p.tries++; p.i = 0; p.phase = 'shows'; p.t = t + rest; };
  if (p.t < 0) p.t = t;
  if (p.phase === 'glad') {
    if (!p.thrown && t - p.t >= SHOW.glad) { p.thrown = true; return 'throws'; }
    if (burns) Object.assign(p, { round: p.round + 1, i: 0, phase: 'shows', t, tries: 0, thrown: false });
    return null;
  }
  const at = t - p.t - SHOW.before;
  if (act && at >= p.i * SHOW.each) {
    if (p.tries >= SHOW.most) { p.phase = 'glad'; p.t = t; return 'glad'; }
    if (act !== seq[p.i]) { again(SHOW.oh); return 'oh'; }
    if (++p.i < seq.length) { if (p.phase === 'waits') p.t = t - SHOW.before - seq.length * SHOW.each; return 'right'; }
    p.phase = 'glad'; p.t = t; return 'glad';
  }
  if (p.phase === 'shows') { if (at >= seq.length * SHOW.each) { p.phase = 'waits'; return null; } const k = Math.floor(at / SHOW.each); return at >= 0 && at - k * SHOW.each < 1 / 29 && k < seq.length ? 'shows' : null; }
  if (at - seq.length * SHOW.each > SHOW.waits) { again(0); return null; }
  return null;
}

/** WHAT IT WANTS HIM TO DO NOW, a hop or a duck, of himself and with nothing coming (a player's reading, and the bots'): his next thing where the light went first; where they do what he does, what the next cold lamp needs, or any */
export function wantOf(s: LampStand, r: StandRun): FireKind | null {
  if (s.shows) return r.play.phase === 'waits' ? s.shows[Math.min(r.play.round, s.shows.length - 1)][r.play.i] ?? null : null;
  if (!s.copies || r.queue.length || (r.acts.length && alone(s, r))) return null;
  const cold = s.lamps.filter((l, k) => !l.petal && r.lit[k] < 0), l = cold[r.acts.length];
  return l ? needs(l, s.floor) ?? (r.acts.length % 3 === 1 ? 'high' : 'low') : null;
}

/** what is wrong with a road, in words */
export function roadFaults(w: LampRoadRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number; thin?: number }>): string[] {
  const out: string[] = [];
  w.stands.forEach((s, i) => {
    const say = (m: string) => out.push(`the lamp road, stand ${i + 1} at x ${Math.round(s.x0)}: ${m}`), on = floors.filter((q) => q.y === s.floor && q.x1 > s.x0 && q.x0 < s.edge + 1);
    if (!on.some((q) => q.x0 <= s.x0 - 20 && q.x1 >= s.edge + 20)) say('level floor under all of it, and past where the light ends');
    if (s.edge - s.x0 < 180) say(`${s.edge - s.x0} px to stand on: 180 or more`);
    if (i && s.x0 < w.stands[i - 1].edge) say('it begins before the last one ends');
    if (s.edges && (s.edges[s.edges.length - 1] !== s.edge || s.edges.some((e, k) => e - s.x0 < 120 || (k > 0 && e <= s.edges![k - 1])))) say('its light comes on step by step, further each time, and ends at its edge');
    if (s.on ? s.lamps.length : !s.lamps.length) say('lamps of its own, or a moment it waits on');
    if (s.lamps.length && s.lamps.every((l) => l.petal)) say('one of its lamps opens the way');
    if (s.shows && (s.shows.length !== s.lamps.length || s.shows.some((q) => !q.length || q.length > 3) || s.copies || s.throws.length)) say('where the light goes first: a round for each lamp, one to three things in it, and nothing else thrown');
    if (s.rounds && (s.rounds.flat().length !== s.lamps.length || s.copies || s.shows || s.throws.length || s.rounds.some((q) => !q.length || q.length > 2))) say('in rounds: one thing for each lamp, one or two in a round, and nothing else thrown');
    if (s.rounds?.some((q) => q.length > 1 && q.some((a) => a.kind !== q[0].kind) && Math.abs((q[1].after ?? 0) - (q[0].after ?? 0)) < 0.9)) say('a low one and a high one are never at him together: 0.9 s, or he is still in the air');
    if (s.lamps.some((l) => l.by) && s.behind === undefined) say('one from behind him comes out of the dark there: `behind`');
    if (s.behind !== undefined && s.behind + ROAD.hold < s.x0) say('held at the dark behind him he is out of the stand, and nothing comes: `behind` nearer to where it begins');
    if (s.behind !== undefined && (s.behind > s.x0 || s.edge - s.behind < 260 || s.edge - s.behind > 320 || s.lamps.some((l) => (l.by ? l.x < s.edge + 20 : l.x > s.behind! - 20)))) say('with the dark on both sides he has 260 to 320 px of light, and its lamps stand outside of it');
    if (s.tells !== undefined && (!s.copies || s.behind !== undefined || s.tells.trim().split(/\s+/).length > 8)) say('what Dot says where they first do what he did: there, and in eight words at most');
    if (s.warns !== undefined && (s.behind === undefined || s.warns.trim().split(/\s+/).length > 8)) say('what Dot says of those from behind him: where it is dark there, and in eight words at most');
    if (s.apart !== undefined && (s.apart < 0.5 || !s.copies)) say('his own tune, never quicker than 0.5 s from one to the next');
    if (s.stream !== undefined && (s.stream < 1.1 || s.copies || !s.throws.length)) say('under fire: one every 1.1 s at the most');
    if (!s.on && !s.copies && !s.shows && !s.rounds && !s.throws.length) say('nothing is thrown there');
    // (every wick can be caught by something thrown there: from the floor, or from something that stands on it)
    const tops = [s.floor, ...floors.filter((q) => q.y < s.floor && s.floor - q.y <= 130 && q.x0 >= s.x0 && q.x1 <= s.edge).map((q) => q.y)], kinds: FireKind[] = s.copies || s.shows || s.rounds ? ['low', 'high'] : s.throws;
    for (const l of s.lamps) {
      if (!l.by && l.x > s.x0 + 60) say(`its lamp at ${Math.round(l.x)} stands in front of him, not behind`);
      if (s.copies && needs(l, s.floor) === undefined) say('what he did there, a hop or a duck, lights each of its lamps');
      if (!tops.some((y) => kinds.some((kind) => catches(l, s.floor, { kind, y, side: 1 })))) say(`nothing thrown there reaches the wick at ${l.wick} over the floor`);
    }
  });
  for (const [i, m] of (w.meets ?? []).entries()) {
    const say = (t: string) => out.push(`the lamp road, on the run, ${i + 1} at x ${Math.round(m.at)}: ${t}`);
    if (!floors.some((q) => q.y === m.floor && q.x0 <= m.lamp.x - 60 && q.x1 >= m.at + ROAD.ahead)) say('level floor all the way it comes');
    if (!catches(m.lamp, m.floor, { kind: m.kind, y: m.floor, side: 1 })) say('it does not reach its lantern');
    if (w.stands.some((s) => m.at + ROAD.ahead / 2 > s.x0 - 60 && m.at < s.edge)) say('it meets him where a stand holds him');
    if (w.meets![i + 1] && w.meets![i + 1].at - m.at < 220) say('the next one is 220 px or more after it');
  }
  for (const q of w.wayside ?? []) if (!floors.some((f) => f.y === q.floor && f.x0 <= q.x - 20 && f.x1 >= q.x + 20)) out.push(`the lamp road: a lantern by the way at x ${Math.round(q.x)}: no floor under it`);
  const ways = coalWays(w); out.push(...stoneFaults(w.stones ?? [], floors, ways).map((q) => `the lamp road: ${q}`));
  // (the light that goes first stands in the open, wherever its rounds take it; and what answers him where they copy, clear of a table's near leg)
  for (const s of w.stands) for (const q of w.stones ?? []) { const [a, b] = s.shows ? [s.edge - 40, s.edge + 34 + 40] : s.copies ? [Math.max(...(s.edges ?? [s.edge])) + 14, Math.max(...(s.edges ?? [s.edge])) + 48] : [0, 0]; if (q.floor === s.floor && q.x < b && q.x + (s.shows ? q.w : 20) > a) out.push(`the lamp road: the light at x ${Math.round((a + b) / 2)} stands behind the stone at x ${q.x}`); }
  // (nor through any other rock that stands up out of the road; under a thin ledge it may)
  for (const k of ways) for (const f of floors) if (f.y < k.floor && f.y + (f.thin ?? 999) > fireY({ kind: 'low', y: k.floor, side: 1 }) - FIRE.r && f.x0 < k.x1 && f.x1 > k.x0 && !w.stones?.some((q) => q.x === f.x0 && q.x + q.w === f.x1)) out.push(`the lamp road: a low coal goes through the rock at x ${Math.round(f.x0)}`);
  if (w.stands.length && w.end < w.stands[w.stands.length - 1].edge) out.push('the lamp road: its light ends before its last stand');
  return out;
}
