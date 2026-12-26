/**
 * pieces/swoopPiece — LET GO TO FALL, HOLD TO FLY on the piece hook (swoop.ts has the rules; direct/lay.ts Beat.swoop lays it; 8-6, ENG-SWIM). GRAY: the treetops are baked stand-ins.
 * From the first tree to the last he is wholly its own: any finger on the glass is the one question (thumbs.ts), it moves him, draws him and lays the picture; on the last tree his
 * thumbs and his legs are his again. A thump, or leaves too steep to hold him, and the boughs throw him back to the last crest he came over. It names no stage.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { KEY_THUMB, type ThumbReader } from '../thumbs.ts';
import { sound } from '../audio.ts';
import { stayAwake } from '../heroClips.ts';
import { drawLeafBit } from '../leafSprites.ts';
import { warmHeroRope } from '../heroRope.ts';
import { drawBreath, drawMast, Lungs } from '../swoopBreath.ts';
import { drawCanopy, RIG_OVER, SwoopRig } from '../swoopRig.ts';
import { drawTurner, TURN, Turner } from '../swoopTurns.ts';
import { drawNearWindow, QUIET, type Watcher } from '../swoopQuiet.ts';
import { darkAt, drawCover, drawFoot, drawGrowingLeaf, drawLaidLeaf, ENDS } from '../swoopEnds.ts';
import { airOut, bedsOn, crestsOf, dipOf, leapFrom, newFlight, SLEEPER, SWOOP, swoopStep, treetopsOf, type Crest, type Flight, type SwoopEvent, type SwoopRow, type Treetops , onMast } from '../swoop.ts';
import { shadowAt, shadowWay, type WayPoint } from '../swoopShadow.ts';
import { footReady } from '../swoopFoot.ts';
import { heartRow } from '../heartRow.ts';
import { skyReady } from '../swoopSky.ts';
import { dozerReady } from '../swoopDozer.ts';
import { dotReady, drawDotOnHead } from '../swoopDot.ts';
import { headTop } from '../heroSprite.ts';
import { mastReady } from '../swoopMast.ts';
import { canopyReady } from '../swoopLeafArt.ts';
import { breathReady } from '../swoopBreathArt.ts';
import { farReady, paintBough } from '../swoopFar.ts';
import { greatReady } from '../swoopGreat.ts';
import { hemReady, layRim } from '../swoopTops.ts';
import { drawSky } from '../swoopSky.ts';
import { HerThree } from '../swoopHer.ts';
import { PetalsInTheAir } from '../swoopPetals.ts';
import type { Collectible } from '../types.ts';
import { LIFT_LINE, LiftAgain } from '../liftAgain.ts';
import { kinOf, peekAt, sleepersReady } from '../swoopSleepers.ts';
import { BEATS, drawBedLight, drawBigShadow, drawGap, drawHanging, drawOwnShadow, paintOwnShadow, HANG, HANGS_SHORT, drawMoonStone, drawSleeper, drawTreetops, drawWindow, sketchHills, sketchMoon, warmTreetops } from '../swoopArt.ts';

/** any finger, anywhere: down or not. `running`: he came here on his own feet, and a thumb that lay there already is the one he ran with: it is no hold yet (`counts`). One that comes down now always is */
export class AnyFinger implements ThumbReader {
  private readonly on = new Set<number>();
  private readonly ran = new Set<number>();
  running = false;
  readonly wantsOld = true as const;
  touched(): boolean { for (const id of this.on) if (id !== KEY_THUMB) return true; return false; }
  get held(): boolean { return this.on.size > 0; }
  /** is a thumb there that has lain there since before */
  get lies(): boolean { return this.ran.size > 0; }
  down(id: number, _x?: number, _y?: number, _t?: number, old?: true) { if (old && this.running) this.ran.add(id); else { this.ran.delete(id); this.on.add(id); } }
  move(id: number) { if (!this.ran.has(id)) this.on.add(id); }
  up(id: number) { this.on.delete(id); this.ran.delete(id); }
  /** it has lain there long enough: he means it, it holds */
  counts() { for (const id of this.ran) this.on.add(id); this.ran.clear(); this.running = false; }
  reset() { this.on.clear(); this.ran.clear(); }
}
/** caught by the leaves he lies in them this long, then the boughs throw him back in this long, this high over the straight line (s, s, px); from this share on his leaf is open: he comes down softly, and wakes nobody */
const BACK = { lies: 0.42, flies: 0.75, over: 150, opens: 0.5 } as const;
/** missed the last bed he is up again at once, under 3 s from leap to leap: eyes on him, lying there and thrown back in no more than this (s); and sailing on this near the gap's far edge or beyond (px)
 *  he can no longer come down in it: a gust has him back */
const AGAIN = { stare: 0.15, lies: 0.1, flies: 0.35, past: -8, enough: 3 } as const;
/** woken: their eyes are on him this long before they shove him off, and shut again after this long more (s) */
const AWAKE = { stare: 0.7, shut: 1.5 } as const;
/** this far over a crown's edge he still has hold of it (px); down gently within this of it, the leaves give and he rolls onto it (px, and so far in, px) */
const EDGE = 26, ROLL = { from: 130, in: 24 } as const;
/** missed the same crown this often, the leaf is kinder over its bed: with each miss more he may open so much sooner, and later (share), at most so many times. On Easy so over the last bed from the first try: who lets go there opens too late (W8-PITCH-2, 12-25) */
const KIND = { after: 2, more: 0.18, most: 3 } as const;
/** where he is in the picture: so far in from its left; and upright and sideways the crests lie this far down it, and he never nearer its top or further down than this (shares) */
const VIEW = { /** what stands over his middle head first: his feet (px) */ head: 78, /** so much of the picture's top is the garland's: his leaf keeps under it (share) */ top: 0.04, beside: 0.4, before: 0.06, in: { up: 0.15, side: 0.24 }, crest: { up: 0.4, side: 0.4 }, home: { up: 0.62, side: 0.84 }, least: { up: 0.13, side: 0.05 }, most: { up: 0.66, side: 0.68 }, ease: 7, dive: 15, /** the next wave is laid in the picture so far before its crest, and so much is seen under its lowest leaves (px) */ soon: 150, under: 34, /** so much of the picture's top the bar takes (px); and carried up by a breath, upright, he stands so far in, to see further on */ bar: 112, ahead: 0.12 } as const;
/** the light on the last bed calls after so many tries lost there: to let go while he is so far past the crest's edge (px, from and to), to open so low over the bed (px); dim before, and it swells
 *  in so long (s) */
const CALL = { after: 2, at: [95, 200], low: 330, dim: -0.6, swells: 0.1 } as const;
/** after so many tries that did not get him on they breathe out as he sets off: at the first tree, where a miss costs nothing, and at the others */
const HELPS = { first: 3, others: 1, /** and after so many the high crown's bare side has leaves all the way down, for who was carried up */ leaves: 2 } as const;
/** she turns over and he has not held: she tips him up only so high (px), and he comes down on her no harder than a bump: nobody is thrown up to fall on her, and wake her, for doing nothing */
const TIPS = 62;
/** the find, in notes (half tones of World 8's scale, as homeFlowersPiece.ts): two, high and small. The wind chime's recording is a wooden clatter */
const FOUND = [12, 19] as const;
/** ... he is down on the last bed; he is at the door; and they are awake: two notes too near each other, low */
/** a petal: one of these, small and high, one after the other */
const PETAL_NOTES = [7, 9, 12, 14, 16, 14, 12, 9] as const;
const HOME = [0, 7, 12] as const, DOOR = [7, 12, 16] as const, WOKE = [-5, -4] as const;
const notes = (all: readonly number[]): void => { for (const n of all) sound.playRoadStep(n); };
/** LOST IN THE SAME VALLEY so often, air rises out of it, so much; and after so many more, all of it (swoop.ts SWOOP.air; W8-PITCH-2 lost 25 in one valley, the lead: "quietly") */
const AIR = { after: 3, some: 0.65, all: 5, /** on Easy, where some rises from the first, all of it after so many (the lead, 12-25: "after two equal misses") */ easy: 2, /** once it has had to come in so many valleys it stays, for the rest of the flight (the lead, 12-24) */ stays: 3 } as const;
/** how deep into the leaves he is still seen (px) */
const INTO = 30;
/** WHAT IS HEARD (the lead, 12-25): on the ground the night's tune at half; in the air no tune and no crickets, the wind and her wings; and the tune again as he comes down on the last bed */
const NIGHT_TUNE = { tune: 0.5 } as const, ONLY_WIND = { tune: 0, air: 'wind_only' } as const;
/** Dot is on his head this long after he has the leaf (s); and she sits so deep in his fur (px) */
const HOPS = 0.45, SITS = 3;
/** and so long after it her one line goes, if he has not leapt before: it has been up since he walked in, 6 s and more; and then the words (the lead, 12-24) */
const HUSHES = 2.2, HOW = 'Hold to fly. Let go to fall.';
/** and from the first valley on, till he has been swung up twice, the whole of it; and THE ONE LAW OF WAKING (the lead, 12-25), said as it happens: after a hard fall on somebody, so long (s) and so often, and at
 *  the last bed from the first miss till he is down */
const DIVE = 'Fall long, then hold: up you go!', SOFT = 'Land softly: leaf open!', SAYS = { long: 4, times: 3 } as const;
/** somebody asleep: where, on which crown (or in which wave's dip), and when he woke */
interface Asleep { x: number; y: number; crown: number; dip: number; woke: number; /** one eye, since when */ peeks: number; /** him on his belly, since when */ sat: number; /** rolling over to there, from when (game time) */ roll?: { from: number; to: number; at: number } }
interface Bit { x: number; y: number; vx: number; vy: number; at: number; c: number; r: number }

export class SwoopPiece implements StagePiece {
  readonly kind = 'swoop';
  /** everybody sleeps: nothing he does here is loud */
  readonly softly = true as const;
  readonly layers: readonly PieceLayer[];
  readonly thumb = new AnyFinger();
  tops: Treetops;
  readonly crests: Crest[];
  readonly asleep: Asleep[] = [];
  /** who turns over; her flop on its way through the leaves to the crown after hers; and he is up in the air by her doing, and has not let go since: 'shut' his thumb was up as she threw him */
  readonly turners: readonly Turner[];
  private runs: { x: number; to: number } | null = null;
  private byHer: 'shut' | 'open' | null = null;
  private flops = false;
  /** the valleys in which the air has had to help him */
  private readonly helped = new Set<number>();
  /** how far the leaf is open in his paw as he stands beside her, his thumb down */
  private ready = 0;
  /** the trees that breathe */
  readonly lungs: readonly Lungs[];
  /** the dead tops, and when he came up there (game time) */
  readonly masts: Array<{ holds?: string; x: number; y: number; foot: number; found: number }>;
  /** how often somebody woke */
  woken = 0;
  bumps = 0;
  /** and of those, brushed through a nest with the leaf open */
  stirred = 0;
  /** the second shadow's way, from the crest it comes in over */
  readonly way: readonly WayPoint[] | null;
  /** his landing on the last bed (game time) */
  private home = NaN;
  private stareTill = 0;
  /** hard falls on somebody, and since when he is told how to land; and he has missed the last bed with his leaf shut */
  private falls = 0;
  private told = NaN;
  private shutOver = false;
  /** the highest crown of the flight: the lit window is by it, seen from a high swoop on the wave before */
  private peak = 0;
  /** sailing on past here he can no longer come down in the last gap (x) */
  private past = Infinity;
  private slide: { from: number; to: number; t: number; /** his thumb has been up since: pressed again it is a hold */ up?: true } | null = null;
  /** how far the second shadow's wings are open, as drawn */
  private wings = 1;
  /** since when it has been up on the great trunk (game time): it leaves the leaves as he comes to the last crest, and never lies over the last bed */
  private up = NaN;
  readonly f: Flight;
  /** what happened, and when (game time): for the tests and the toy's play log */
  readonly log: Array<{ what: SwoopEvent['what'] | 'woke' | 'gust' | 'mast' | 'float' | 'boing'; v: number; t: number; x: number; y: number }> = [];
  /** the crest he has come to, tries lost, and is he done (his thumbs his own again) */
  crest = 0;
  lost = 0;
  /** THE LIGHT ON THE LAST BED CALLS HIM (W8-PITCH-2: "nothing tells him why he lost"): after two tries lost there it is dim till it is time for his thumb to change, and
   *  swells once: to let go; and low over the bed, still folded, to open. 1: swelled, 0 as ever, under 0 dim */
  call = 0;
  /** tries lost, and with them those that cost nothing */
  sentBack = 0;
  /** misses since the last crown he came to */
  private missed = 0;
  done = false;
  /** when a bough threw him last (game time), off which crown, and how far his weight bends the one he is on */
  private threw = NaN;
  private threwFrom = -1;
  private bent = 0;
  private took = false;
  /** where he is in it: on his own feet, taking the leaf, in the air, laying it over the smallest one and through the trunk, at the foot of the wood; and since when (game time) */
  part: 'walks' | 'takes' | 'flies' | 'lays' | 'foot' = 'flies';
  private since = 0;
  /** the quiet place: how long he has stood there still, his thumb off, and since when the one in the window has noticed (game time) */
  readonly watcher: Watcher = { still: 0, seen: NaN };
  /** how far the second shadow has come in (0 to 1): it is not there while he stands in the quiet place */
  private comes = 0;
  private back: { t: number; x: number; y: number; stays: boolean; lies: number; flies: number; /** a gust has him, the leaf open */ gust: boolean; up: boolean; /** thrown back: his leaf is open again */ open?: boolean } | null = null;
  private readonly rig = new SwoopRig();
  /** what she does over three valleys, and he after her */
  readonly her: HerThree;
  private t = 0;
  private camY = NaN;
  private camIn = -1;
  /** so much of him and his leaf stands over his middle, as the picture reckons it (px) */
  private over = RIG_OVER;
  private bits: Bit[] = [];
  private readonly out: SwoopEvent[] = [];
  private brushed = 0;
  /** the petals in the air of the valleys */
  readonly petals: PetalsInTheAir;
  constructor(readonly row: SwoopRow, /** a plain gray sketch, over the gray toy's flat night (grayPiece.ts) */ private readonly gray = false, /** the stage's own petals the flight has hold of */ petals: Collectible[] = []) {
    this.petals = new PetalsInTheAir(petals); if (!gray) this.petals.ready();
    if (!gray) this.pictures();
    this.layers = [...(gray ? ['world', 'front'] : ['under', 'back', 'front']) as PieceLayer[], ...(row.foot ? ['screen' as const] : [])]; if (row.walk) this.part = 'walks';
    this.tops = treetopsOf(row); this.crests = crestsOf(row); this.f = newFlight(row.x - 30, row.y);
    this.crests.forEach((c, i) => { for (const x of c.sleepers ?? []) this.asleep.push({ x: c.x + x, y: c.y, crown: i, dip: -1, woke: NaN, peeks: NaN, sat: NaN }); });
    row.waves.forEach((w, i) => { const d = dipOf(row, this.crests, i); for (const x of w.nest ?? []) this.asleep.push({ x: d.x + x, y: d.y, crown: -1, dip: i, woke: NaN, peeks: NaN, sat: NaN }); });
    this.peak = row.window ?? this.crests.reduce((a, c, i) => (c.y < this.crests[a].y ? i : a), 0);
    const z = this.crests[this.crests.length - 1]; this.past = z.x + Math.max(...bedsOn(z).filter(([a, b]) => b - a >= 60).map(([, b]) => (b < z.flat[1] ? b : -Infinity)), z.sleepers ? -Infinity : z.flat[1]) + AGAIN.past;
    this.way = shadowWay(row); this.her = new HerThree(row, this.crests, this.tops); if (!gray) this.her.ready();
    this.lungs = this.crests.flatMap((c, i) => (c.breath ? [new Lungs(c, i)] : []));
    const bare = this.tops.bare; // (sent back so often, and carried up by the breath: he may slide up all of that side)
    if (this.lungs.length) this.tops = { ...this.tops, lift: (x, y) => this.lungs.reduce((a, q) => Math.max(a, q.lift(x, y)), 0), drift: (x) => this.lungs.find((q) => q.over(x))?.drift ?? SWOOP.cruise, bare: (x, y) => !!bare?.(x, y) && !(this.f.lifted && this.backs >= HELPS.leaves) };
    this.turners = this.crests.flatMap((c, i) => (c.turns ? [new Turner(c, i)] : []));
    this.masts = this.crests.flatMap((c) => (c.mast ? [{ holds: c.holds, x: c.x + c.mast[0], y: c.y - c.mast[1], foot: this.tops.at(c.x + c.mast[0]), found: NaN }] : []));
  }
  exit() { notes(DOOR); }
  /** the night's tune, half as loud as elsewhere, on his feet and again on the last bed; between them only the wind, and somebody's wings (the lead, 12-25) */
  /** THE THIRD STAR is the goal: he woke nobody, all the way (no clock here, stagePlan.ts `untimed`) */
  get star(): boolean { return this.woken === 0; }
  /** THE CARD SAYS WHAT IS TRUE, ONCE (the lead, 12-25 and 12-26): "without a single bump" only if there was none; and "nobody woke up, not one" only if nobody so much as opened an eye: else his journal line says so,
   *  and nothing else does */
  private rough = false;
  private eyes = false;
  private get stirredOne(): boolean { return this.eyes || this.bumps + this.woken > 0; }
  stats(): { praise: { title: string; sub: string }; less?: true } | undefined {
    if (!this.rough && !this.sentBack && !this.stirredOne) return undefined;
    return { praise: { title: 'Slow and steady!', sub: 'The sloth way, and it works.' }, ...(this.stirredOne ? { less: true as const } : {}) };
  }
  /** what a phone that cuts him off keeps: the crown, how many woke, was there a bump (1) or an eye open (2), the valleys that help */
  private keeps(i = this.crest): number[] { return [i, this.woken, +(this.rough || this.sentBack > 0) + 2 * +this.stirredOne, ...this.helped]; }
  /** (Dot keeps her word: from his first leap, or a moment after he has the leaf, to the ground not one line, hers or anybody's; the lead, 12-25) */
  hushes(): boolean { return this.dotOut() && (this.log.length > 0 || this.crest > 0 || this.sat > HUSHES); }
  /** (from the leaf in his paws till he has been swung up out of a drop twice, never on his own feet; and never over Dot's one line: when that is gone. How to land goes before how to fly) */
  words(): string | null {
    if (this.part !== 'flies' || !this.hushes() || !Number.isNaN(this.home)) return null;
    if (this.lift.on) return LIFT_LINE;
    if (this.t - this.told < SAYS.long || (this.shutOver && this.nearBy())) return SOFT;
    return this.log.filter((e) => e.what === 'open').length < 2 ? (this.crest ? DIVE : HOW) : null;
  }
  /** from the moment he takes the leaf she sits on his head, till the picture goes dark at the last bed: how long (s) */
  dotOut(): boolean { return !this.gray && this.part !== 'walks' && this.part !== 'foot' && !this.done; }
  private sat = 0;
  /** he holds an old push for nothing: the house's own rule, begun anew at every landing */
  private lift = new LiftAgain();
  private opened = false; private beat = -9;
  soundsLike(): { tune: number; air?: 'wind_only' } { return this.part === 'flies' && Number.isNaN(this.home) ? ONLY_WIND : NIGHT_TUNE; }
  settle() { if (!this.gray) { this.pictures(); warmTreetops(this.row); } warmHeroRope(); }
  /** every picture of the flight is asked for as it is made, so that whoever starts the level can wait for them all (stageReady.ts, ToyPage.tsx): asked for as each is first drawn, gray stand-ins stood in the paint till it came */
  private pictures() { hemReady(); skyReady(); sleepersReady(); dozerReady(); greatReady(); farReady(); breathReady(); canopyReady(); dotReady(); mastReady(); if (this.row.foot) footReady(); }
  step(dt: number, host: PieceHost) {
    // (nobody can lose a heart up here: the row is away, the bar stays; the lead, 12-25)
    heartRow.keepAway(true);
    // (he is wide awake, and quiet: no great yawn, arms up and mouth open, among a hundred who sleep)
    stayAwake(host.t);
    if (this.done) return;
    this.t = host.t; if (this.dotOut()) this.sat += dt;
    if (this.part !== 'flies' && this.onFoot(host)) return;
    if (!this.took) { this.took = true; host.thumbs?.(this.thumb); }
    // (and the one he ran in with, still lying there a good while after: "hold to fly", it says, and he holds)
    if (this.thumb.lies && !this.log.length && !this.thumb.held && host.t - this.since > ENDS.means) { this.thumb.counts(); this.f.stale = false; }
    const f = this.f; this.turnsOver(dt, host);
    // (down on a crown with his thumb still down since he flew, that push is an old one and does nothing, as in every level: and as in every level he is told so, liftAgain.ts, each time anew. Dot has given her word, so the
    //  plain words say it: words())
    if (f.mode === 'perch' && f.stale && this.thumb.held && !this.back && !this.slide && Number.isNaN(this.home)) this.lift.step(dt, true, f); else this.lift = new LiftAgain();
    // (the second shadow is heard as she is seen: as her wings open, and at every beat of them, swoopArt.ts drawBigShadow)
    const open = !!this.other()?.held; if (open && (!this.opened || Math.floor(host.t / BEATS) !== Math.floor((host.t - dt) / BEATS)) && host.t - this.beat > 0.7) { sound.playSheBeats(); this.beat = host.t; } this.opened = open;
    // (beside her a thumb down is "ready", and tips her over: it is she who throws him)
    const waits = !this.flops && f.mode === 'perch' && !!this.turners.find((q) => q.i === this.crest), held = this.thumb.held && !(waits && !f.stale); this.flops = false; // (one that is stale stays so till it lifts)
    // (seen at once: his leaf opens over him as he presses, and he waits for her with it)
    this.ready += ((waits && this.thumb.held && !f.stale ? 0.75 : 0) - this.ready) * 0.4;
    this.bits = this.bits.filter((b) => host.t - b.at < 1.1);
    if (this.back) { for (const q of this.lungs) q.step(dt, null, false); this.comeBack(dt, host); if (!this.back) this.lungs.find((q) => q.over(f.x))?.set(); return; }
    if (this.slide) {
      const s = this.slide; s.t += dt;
      const u = Math.min(1, s.t / 0.55), k = u * u * (3 - 2 * u);
      f.x = s.from + (s.to - s.from) * k; f.y = this.tops.at(f.x) - 34 * Math.max(0, 1 - u * 1.3); if (!this.thumb.held) s.up = true; f.stale = !s.up;
      if (u >= 1) { this.slide = null; f.y = this.tops.at(f.x); f.stale = this.thumb.held && !s.up; }
      // (down on the last bed he is home, off a belly too: a thumb set down as he slid was a hop, and he fell on all of them, 12-25)
      if (!Number.isNaN(this.home)) f.stale = true;
      return;
    }
    for (const q of this.lungs) { const was = q.out; q.step(dt, f.mode !== 'perch' && q.i === this.crest + 1 ? q.c.x - q.c.flat[0] - f.x : null, q.over(f.x)); if (q.out && (!was || q.t === 0) && q.over(f.x)) sound.playSleepersBreathe(); }
    // (what is seen of it: now and then a leaf that goes up)
    { const a = this.tops.air = this.airOver(); if (a && f.x > a.x0 - 60 && f.x < a.x1 && Math.floor(host.t * 30) % Math.round(7 / a.k) === 0 && this.bits.length < 30) { const n = Math.floor(host.t * 30), x = Math.max(a.x0, Math.min(a.x1, f.x + 40 + ((n * 37) % 130) - 50)); this.bits.push({ x, y: this.tops.at(x) - 8, vx: 8 - (n % 5) * 5, vy: -150 - 130 * a.k, at: host.t, c: n, r: n }); } }
    // (thrown by her the leaf spills till he lets go, as after the trees' breath: who only holds comes down short of the next crown)
    if (this.byHer === 'open' && f.mode === 'glide' && !f.dropped) f.spill = 1;
    const wasY = f.y;
    this.out.length = 0;
    const under = f.y > this.tops.at(f.x) - 6;
    swoopStep(f, held, this.tops, dt, this.out, leapFrom(this.crests[this.crest]), 1 + KIND.more * (this.row.warm && this.nearBy() ? KIND.most : Math.max(0, Math.min(KIND.most, this.missed - KIND.after + 1))));
    // (his feet in the leaves as he goes: they fly up behind him)
    if (f.mode !== 'perch' && f.mode !== 'down' && f.y > this.tops.at(f.x) - 6) { this.brushed += dt; if (!under) sound.playLeafPickup(); if (Math.floor(this.brushed * 30) % 2 === 0) this.throwLeaves(host.t, 2, 0.5); }
    for (const e of this.out) this.tell(e, host);
    // (thrown up with his leaf shut he comes down where he was: on her)
    if (this.byHer === 'shut') { if (f.mode === 'dive') f.vx = Math.max(-90, Math.min(90, ((this.turners.find((q) => q.i === this.crest)?.x ?? f.x) - f.x) * 2)); else if (f.mode !== 'perch') this.byHer = 'open'; }
    if (f.mode === 'perch' || (this.byHer === 'open' && f.dropped)) this.byHer = null;
    // (up on a dead top, from above or just short of it: he stands there)
    for (const m of this.masts) if (Number.isNaN(m.found) && !this.back && onMast(f, wasY, m)) { Object.assign(f, { mode: 'perch', x: m.x, y: m.y, vx: 0, vy: 0, t: 0, stale: held }); m.found = host.t; if (m.holds) host.take?.(m.holds); this.log.push({ what: 'mast', v: 0, t: host.t, x: f.x, y: f.y }); sound.playLand(0.12); notes(FOUND); }
    // (the leaves stir beside a nest, his leaf open: one of them opens one eye)
    if (!this.back && f.mode !== 'perch' && f.mode !== 'dive' && f.y > this.tops.at(f.x) - 4) if (this.stirs(this.nestAt(f.x), host)) this.stirred++;
    // (a crown he must come down on counts once he has; the others as he goes over)
    if (!this.back) for (let i = this.crest + 1; i < this.crests.length; i++) {
      const c = this.crests[i], must = c.land || i === this.crests.length - 1;
      if (f.x < c.x - (must || f.mode === 'perch' ? c.flat[0] + EDGE : 20) || (must && f.mode !== 'perch')) break;
      this.comeTo(i, host);
    }
    if (!this.back && this.nearBy() && f.mode !== 'dive' && f.mode !== 'settle' && f.mode !== 'perch' && !f.dropped && f.x > this.past) { this.log.push({ what: 'gust', v: 0, t: host.t, x: f.x, y: f.y }); this.fall(host, true); }
    // (nobody hangs there for ever: missed the last gap this often, or on Easy from the first, and he need not even let go: over the middle of it the leaf sets him down)
    if (!this.back && this.nearBy() && (this.missed >= AGAIN.enough || !!this.row.warm) && (f.mode === 'glide' || f.mode === 'rise') && f.x > this.past - 70) f.mode = 'settle';
    // (dim till it is time; one swell to let go, as he comes to where he should; dim; one swell to open. "Here" is not "now": W8-PITCH-2)
    if (this.crests[this.crest].quiet && Number.isNaN(this.watcher.seen)) { const w = this.watcher; w.still = f.mode === 'perch' && !held && !this.back ? w.still + dt : 0; if (w.still >= QUIET.still) w.seen = host.t; }
    { const c = this.crests[this.crest], on = f.x - c.x - c.flat[1], calls = !this.back && this.nearBy() && this.missed >= CALL.after && f.mode !== 'settle' && (f.mode === 'dive' || !f.dropped), now = f.mode === 'dive' ? on > 0 && this.tops.at(f.x) - f.y < CALL.low : f.mode !== 'perch' && on > CALL.at[0] && on < CALL.at[1]; this.call += ((calls ? (now ? 1 : CALL.dim) : 0) - this.call) * Math.min(1, dt / CALL.swells); }
    if (!this.back && f.mode !== 'down') for (const c of this.petals.step(host.t, f.x, f.y)) { host.picks?.(c); notes([PETAL_NOTES[this.petals.got % PETAL_NOTES.length]]); }
    if (this.her.step(host.t, f, this.crest, this.other(), this.out.some((e) => e.what === 'open'), !!this.back, this.tops)) sound.playSheBeats();
    // ── how he lies in the air, and how far the leaf is open
    if (!this.back) this.rig.step(dt, f, null);
    { const c = this.crests[this.crests.length - 2]; if (this.way && Number.isNaN(this.up) && this.crest >= this.crests.length - 3 && f.x > c.x - c.flat[0] - 110) this.up = host.t; }
    // down on the last tree: his own legs again
    if (f.mode === 'perch' && this.crest === this.crests.length - 1 && Number.isNaN(this.home)) { this.home = host.t; if (this.way) notes(HOME); }
    if (host.t - this.home >= (this.way ? this.hangs.ends : 0)) { if (this.row.foot) { this.part = 'lays'; this.since = host.t; } else { this.done = true; if (!this.row.hill) host.thumbs?.(null); } }
    else if (!Number.isNaN(this.home)) f.stale = true;
  }
  /** where the leaf grows (x): at the brink, he cannot walk past it */
  private get grows(): number { return this.crests[0].x + 12; }
  /** the other shadow's farewell: with the leaf still to be given it is short */
  private get hangs() { return this.row.foot ? HANGS_SHORT : HANG; }
  private smallest(): { x: number; y: number } { const c = this.crests[this.crests.length - 1]; return { x: c.x + (c.small ?? 0), y: c.y }; }
  /** before the flight and after it: true while the flight itself has nothing to do */
  private onFoot(host: PieceHost): boolean {
    const f = this.f, p = host.player, c = this.crests[0], t = host.t - this.since;
    if (this.part === 'walks') {
      if (p.x < this.grows - ENDS.under || (!p.grounded && p.x < c.x + c.flat[1] - 20)) return true;
      Object.assign(f, { x: Math.min(p.x, c.x + c.flat[1] - 22), y: c.y, vx: 0, vy: 0, mode: 'perch', stale: true }); this.part = 'takes'; this.since = host.t; sound.playVineGrab(); this.throwLeaves(host.t, 5, 0.5);
      this.took = true; this.thumb.running = true; host.thumbs?.(this.thumb); return true;
    }
    if (this.part === 'takes') {
      // (whatever thumb comes down from now on is a hold, and he is off as soon as the leaf is his: the one he ran in with may lie there, or lift, or be another one. Nobody waits for it)
      f.stale = false; f.x += Math.max(0, Math.min(this.grows - 24 - f.x, 150 / 30));
      if (t < ENDS.takes) return true;
      this.part = 'flies'; return false;
    }
    if (this.part === 'lays') {
      const lies = ENDS.over + ENDS.settles + ENDS.looks; f.stale = true;
      if (t - 1 / 30 < ENDS.over * ENDS.sinks && t >= ENDS.over * ENDS.sinks) sound.playLeafPickup();
      if (t >= lies + ENDS.dark + ENDS.still / 2) { const q = this.row.foot!; this.part = 'foot'; this.since = host.t; host.thumbs?.(null); host.setDown?.(q.x, q.y, 1); host.keep?.(q.x, q.y, this.keeps(this.crests.length)); }
      return true;
    }
    if (t > ENDS.still / 2 + ENDS.light) this.done = true;
    return true;
  }
  /** how dark it is on the way through the trunk (0 to 1) */
  private dark(): number { const t = this.t - this.since; return this.part === 'lays' ? darkAt(Math.max(0, t - ENDS.over - ENDS.settles - ENDS.looks)) : this.part === 'foot' ? darkAt(t + ENDS.dark + ENDS.still / 2) : 0; }
  allDark(): boolean { return this.dark() >= 1; }
  /** wide for the flight, near for the leaf: as he takes it the picture opens, and as he lays it down over the smallest one it comes in close again */
  comesIn(): number { const u = Math.min(1, (this.t - this.since) / (this.part === 'lays' ? ENDS.near : ENDS.takes)), k = u * u * (3 - 2 * u); return this.part === 'walks' || this.part === 'foot' ? 1 : this.part === 'takes' ? 1 - k : this.part === 'lays' ? k : 0; }
  private tell(e: SwoopEvent, host: PieceHost) {
    const f = this.f;
    this.log.push({ ...e, t: host.t, x: f.x, y: f.y });
    if (e.what === 'fold') sound.playGlide(2);
    else if (e.what === 'open') { sound.playGlide(0); sound.playWhoosh(); this.rig.yank(Math.min(1, e.v / SWOOP.most)); }
    else if (e.what === 'catch') sound.playGlide(0);
    else if (e.what === 'climb') { sound.playLand(0.25); this.throwLeaves(host.t, 6, 0.5); }
    else if (e.what === 'leap') { sound.playJump(); this.threw = host.t; this.threwFrom = this.crest; const q = this.lungs.find((k) => k.i === this.crest && k.over(f.x)); q?.go(this.backs >= (q.c.rest ? HELPS.first : HELPS.others)); }
    else if (e.what === 'soft') {
      sound.playLand(0.12); this.throwLeaves(host.t, 3, 0.3);
      const her = this.turners.find((q) => q.i === this.crownAt(f.x));
      if (her) { if (e.v > SWOOP.soft) { sound.playLand(0.4); her.peeks = host.t; this.bumps++; } if (her.under(f.x)) this.offHer(her, host); return; }
      const on = this.asleep.find((q) => q.crown >= 0 && Math.abs(q.x - f.x) < SLEEPER.half + 8);
      // (ONE LAW, the lead's: he lands softly on somebody and nobody is frightened. A belly gives, a sigh, and he slides down off it into the nearest free place)
      if (on) { on.sat = host.t; const c = this.crests[on.crown], at = f.x - c.x, bed = this.freeOn(on.crown).filter(([a, b]) => b - a >= 60).map(([a, b]) => Math.max(a + 30, Math.min(b - 30, at))).sort((a, b) => Math.abs(a - at) - Math.abs(b - at))[0]; this.slide = { from: f.x, to: c.x + (bed ?? at), t: 0 }; }
      // (a bump: the nearest opens one eye, and shuts it)
      if (e.v > SWOOP.soft) { const i = this.crownAt(f.x); sound.playLand(0.4); this.stirs(this.asleep.filter((q) => q.crown === i && i >= 0), host); const l = this.lungs.find((q) => q.i === i); if (l) { l.peeks = host.t; l.near = f.x; this.bumps++; } }
      // (gently down on a crown's very edge is on it: the leaves give and he rolls in)
      const c = this.crests.find((q, i) => i >= this.crest && f.x > q.x - q.flat[0] - ROLL.from && f.x < q.x + q.flat[1] + ROLL.from), a = c ? c.x - c.flat[0] : 0, b = c ? c.x + c.flat[1] : 0;
      if (!c) this.fall(host);
      else if (!this.slide && (f.x < a || f.x > b)) this.slide = { from: f.x, to: f.x < a ? a + ROLL.in : b - ROLL.in, t: 0 };
    } else if (e.what === 'thump' || e.what === 'flank') {
      { const her = this.turners.find((q) => q.i === this.crest); // (she threw him, and he falls on her belly: she gives, and nobody is hurt; or he has flown off and comes short: the wind has him back beside her)
        if (this.byHer === 'shut' && her && e.what === 'thump' && e.v <= SWOOP.bump) { sound.playLand(0.35); this.throwLeaves(host.t, 8, 0.8); if (++her.throws >= 3) her.smiles = host.t; this.log.push({ what: 'boing', v: e.v, t: host.t, x: f.x, y: f.y }); Object.assign(f, { mode: 'perch', y: her.c.y, vx: 0, vy: 0, t: 0 }); this.offHer(her, host); return; }
        if (this.byHer && her && e.what === 'flank') { sound.playLand(0.4); this.log.push({ what: 'float', v: 0, t: host.t, x: f.x, y: f.y }); this.fall(host, true, true); return; } }
      sound.playLand(e.what === 'thump' ? 1 : 0.5); host.shake(e.what === 'thump' ? 0.3 : 0.1); this.throwLeaves(host.t, 12, 1);
      if (e.what === 'thump' && this.hits(host)) return;
      // (carried up by a breath he only floated on, and came down short: nobody lost anything, the wind takes him back to the tree. And at the first tree of all, where he learns to wait for the breath,
      //  nothing is ever lost)
      if ((e.what === 'flank' && f.lifted && !f.dropped) || (!!this.crests[this.crest].breath && !!this.crests[this.crest].rest)) { this.log.push({ what: 'float', v: 0, t: host.t, x: f.x, y: f.y }); this.fall(host, true, true); return; }
      this.fall(host);
    }
  }
  /** THE FREE PLACES ON CROWN i as they are now, or will be in a moment: x from its middle, from and to (px) */
  freeOn(i: number): Array<[number, number]> {
    const c = this.crests[i], her = this.turners.find((q) => q.i === i);
    if (her) { const [a, b] = her.free(); return [[a - c.x, b - c.x]]; }
    return c.rolls ? bedsOn({ ...c, sleepers: this.asleep.filter((q) => q.crown === i).map((q) => (q.roll?.to ?? q.x) - c.x) }) : bedsOn(c);
  }
  /** the middle of the widest of them */
  private middleOf(i: number): number { const [a, b] = this.freeOn(i).reduce((p, q) => (q[1] - q[0] > p[1] - p[0] ? q : p)); return (a + b) / 2; }
  /** down on her: her belly gives, and he slides off to the free side */
  private offHer(her: Turner, host: PieceHost) { her.sat = host.t; this.slide = { from: this.f.x, to: her.c.x + this.middleOf(her.i), t: 0 }; }
  /** SHE TURNS OVER, when she likes or because he has come down beside her; it throws him, and it runs on through the leaves to the small ones on the next crown */
  private turnsOver(dt: number, host: PieceHost) {
    const f = this.f;
    for (const q of this.turners) {
      const here = this.crest === q.i && f.mode === 'perch' && !this.back, e = q.step(dt, here, this.thumb.held && !f.stale), near = q.i === this.crest || q.i === this.crest + 1;
      if (e === 'sighs' && near) sound.playSheSighs();
      if (e !== 'flops') continue;
      if (near) sound.playSheFlops();
      for (let i = 0; i < 9 && this.bits.length < 40; i++) this.bits.push({ x: q.x - TURN.half + i * 18, y: q.c.y - 6, vx: (i - 4) * 26, vy: -170 - (i % 3) * 45, at: host.t, c: i * 7, r: i });
      if (this.crests[q.i + 1]?.rolls && near) this.runs = { x: q.c.x, to: q.i + 1 };
      if (!here) continue;
      this.slide = null;
      // (a thumb still down since he came down is no hold, as everywhere: he has to lift it once. Or who does nothing at all is carried on for nothing: W8-PITCH-2, 12-24)
      if (this.thumb.held && !f.stale) { this.flops = true; this.byHer = 'open'; }
      else { this.byHer = 'shut'; Object.assign(f, { mode: 'dive', vx: 0, vy: -Math.sqrt(3 * SWOOP.fall * TIPS), t: 0, foldY: f.y, dove: 0, dropped: false, rested: true, stale: this.thumb.held }); sound.playJump(); this.log.push({ what: 'leap', v: 0, t: host.t, x: f.x, y: f.y }); }
    }
    if (this.runs) {
      const r = this.runs, c = this.crests[r.to]; r.x += TURN.runs * dt;
      if (this.bits.length < 40) { const n = Math.floor(r.x / 9); this.bits.push({ x: r.x, y: this.tops.at(r.x) - 6, vx: 30, vy: -120 - (n % 4) * 30, at: host.t, c: n, r: n }); }
      if (r.x >= c.x - c.flat[0]) {
        const [a, b] = this.freeOn(r.to).reduce((p, q) => (q[1] - q[0] > p[1] - p[0] ? q : p)), left = a <= -c.flat[0] + 1, all = this.asleep.filter((q) => q.crown === r.to).sort((p, q) => (left ? p.x - q.x : q.x - p.x));
        if (this.crest < r.to) all.forEach((q, i) => { q.roll = { from: q.x, to: q.x + (left ? a - b : b - a), at: host.t + i * TURN.each }; });
        this.runs = null;
      }
    }
    for (const q of this.asleep) if (q.roll) { const u = Math.max(0, Math.min(1, (host.t - q.roll.at) / TURN.over)); q.x = q.roll.from + (q.roll.to - q.roll.from) * u * u * (3 - 2 * u); if (u >= 1) { q.x = q.roll.to; delete q.roll; if (this.crest === q.crown - 1) sound.playLand(0.12); } }
  }
  /** THE ONE LAW OF WAKING (the lead, 12-25): WITH THE LEAF OPEN NOBODY WAKES; A HARD FALL WAKES WHOEVER HE HITS: on a crown, in a nest, in a tree that breathes, her who turns over, and at the last bed. All
   *  who lie there look at him, and out he goes. Only where it is learned one eye opens and he stays. True: all is done, no fall comes after it */
  private hits(host: PieceHost): boolean {
    const f = this.f, i = this.crownAt(f.x), nest = i < 0 ? this.nestAt(f.x) : [], all = i < 0 ? nest : this.asleep.filter((q) => q.crown === i), lungs = this.lungs.find((q) => q.i === i), her = this.turners.find((q) => q.i === i);
    if (i === this.crests.length - 1) this.shutOver = true;
    if (!all.length && !lungs && !her) return false;
    if (this.falls++ < SAYS.times) this.told = host.t;
    if (i >= 0 && this.crests[i].learns) {
      this.stirs(all, host); if (this.crest < i) this.comeTo(i, host);
      // (off them, if he lies on them; else he lies a moment where he is)
      const c = this.crests[i], at = f.x - c.x, bed = bedsOn(c).filter(([a, b]) => b - a >= 60).map(([a, b]) => Math.max(a + 30, Math.min(b - 30, at))).sort((a, b) => Math.abs(a - at) - Math.abs(b - at))[0] ?? at;
      if (all.some((q) => Math.abs(q.x - f.x) < SLEEPER.half + 8)) { Object.assign(f, { mode: 'perch', y: c.y, vx: 0, vy: 0, t: 0 }); this.slide = { from: f.x, to: c.x + bed, t: 0 }; } else this.fall(host);
      return true;
    }
    this.woken++; this.stareTill = host.t + AWAKE.stare;
    for (const q of [...all, ...(lungs ? [lungs] : []), ...(her ? [her] : [])]) q.woke = host.t;
    this.log.push({ what: 'woke', v: 0, t: host.t, x: f.x, y: f.y }); notes(WOKE);
    return false;
  }
  /** who sleeps in the dip he brushes through at x */
  private nestAt(x: number): Asleep[] { const n = this.asleep.find((q) => q.dip >= 0 && Math.abs(q.x - x) < SLEEPER.near); return n ? this.asleep.filter((q) => q.dip === n.dip) : []; }
  /** the nearest of these opens one eye, and shuts it */
  private stirs(all: readonly Asleep[], host: PieceHost): boolean {
    if (!all.length || all.some((q) => host.t - q.peeks < 1.5)) return false;
    all.reduce((a, b) => (Math.abs(b.x - this.f.x) < Math.abs(a.x - this.f.x) ? b : a)).peeks = host.t; this.bumps++; return true;
  }
  /** crown `i` counts: it is where he comes back to */
  private comeTo(i: number, host: PieceHost) { const c = this.crests[i]; this.crest = i; this.missed = 0; this.backs = 0; host.respawnAt(c.x, c.y); host.keep?.(c.x, c.y, this.keeps()); }
  private crownAt(x: number): number { return this.crests.findIndex((c) => x > c.x - c.flat[0] - EDGE && x < c.x + c.flat[1] + EDGE); }
  /** is he on a crest he may stay on: the one he left, or one further on */
  private near(): boolean { return this.crownAt(this.f.x) >= this.crest; }
  /** how often he has come back to this crest without getting on */
  private backs = 0;
  private fall(host: PieceHost, gust = false, /** and it counts for nothing */ free = false) {
    const awake = host.t < this.stareTill;
    const again = this.nearBy();
    this.back = { t: 0, x: this.f.x, y: this.f.y, gust, up: false, lies: gust ? 0 : again ? (awake ? AGAIN.stare : AGAIN.lies) : awake ? AWAKE.stare : BACK.lies, flies: again ? AGAIN.flies : BACK.flies, stays: (!!this.row.walk && !this.crest) || (!gust && this.crownAt(this.f.x) === this.crest && !!this.crests[this.crest].learns) || (!gust && !awake && this.near() && !this.crests[this.crownAt(this.f.x)]?.sleepers && !this.crests[this.crownAt(this.f.x)]?.turns) };
    this.f.mode = 'down'; this.f.vx = this.f.vy = 0; this.backs++;
    // (on the leaves of an empty crest he only lies a moment, and is where he is; and so on the first step of all, over solid ground)
    if (this.back.stays) return;
    this.sentBack++; { const c = this.crests[this.crest]; if (this.crest) host.keep?.(c.x, c.y, this.keeps()); }
    if (free) return;
    this.lost++; this.missed++; host.fell?.();
  }
  /** the air that rises out of the valley he is over: over who sleeps there always a little; and after so many falls in the same one, out of any */
  private airOver(): Treetops['air'] {
    const w = this.row.waves[this.crest], a = this.crests[this.crest]; if (!w || this.nearBy()) return undefined;
    // (behind a tree that breathes a miss may have cost nothing: so counted by how often he came back)
    const n = a.breath ? this.backs : this.missed; if (n >= AIR.after) this.helped.add(this.crest);
    const k = Math.max(w.warm ?? 0, this.row.warm ?? 0, n >= (this.row.warm ? AIR.easy : AIR.all) ? 1 : n >= AIR.after || this.helped.size >= AIR.stays ? AIR.some : 0);
    return airOut(this.row, this.crests, this.crest, k);
  }
  /** the next bed lies straight under this crest: he is thrown back to its very edge, so that he may let go again at once */
  private nearBy(): boolean { const w = this.row.waves[this.crest]; return !!w && w.air < 360; }
  /** where on crown `i` he is put down when he comes back to it (x) */
  private placeOn(i: number): number { const c = this.crests[i], w = this.row.waves[i]; return w && w.air < 360 ? c.x + c.flat[1] - 14 : c.breath ? c.x - c.flat[0] + 36 : c.turns || c.rolls || c.learns ? c.x + this.middleOf(i) : c.x - (c.sleepers ? 0 : 24); }
  /** the phone cut his flight off: he stands on the last crown he had come to; on the last bed, with the leaf still to be given; or already at the foot of the wood */
  resume(host: PieceHost, held: readonly number[]): boolean {
    const [i, woken = 0, rough = 0, ...helped] = held, last = this.crests.length - 1, c = this.crests[i], foot = this.row.foot; if (!(i > 0) || i > last + 1 || (i > last && !foot)) return false;
    this.took = true; this.back = null; this.slide = null; this.since = host.t; this.t = host.t; this.camY = NaN; this.camIn = -1; this.woken = woken; this.rough = rough % 2 > 0; this.eyes = rough >= 2;
    if (!c) { this.crest = last; this.part = 'foot'; this.home = host.t; host.setDown?.(foot!.x, foot!.y, 1); return true; }
    this.part = 'flies'; this.crest = i; this.her.resume(i); for (const h of helped) this.helped.add(h);
    const b = i === last ? bedsOn(c).reduce((p, q) => (q[1] - q[0] > p[1] - p[0] ? q : p)) : null, x = b ? c.x + (b[0] + b[1]) / 2 : this.placeOn(i);
    Object.assign(this.f, newFlight(x, this.tops.at(x)), { rested: true }); host.thumbs?.(this.thumb); host.respawnAt(c.x, c.y); return true;
  }
  private comeBack(dt: number, host: PieceHost) {
    const b = this.back!, f = this.f, c = this.crests[this.crest], stays = b.stays;
    b.t += dt;
    const u = Math.max(0, Math.min(1, (b.t - b.lies) / b.flies)), x = stays ? b.x : this.placeOn(this.crest), y = this.tops.at(x);
    if (b.t >= b.lies && !b.up && !stays) { b.up = true; sound.playWhoosh(); this.throwLeaves(host.t, 8, 1); }
    // (quick up, and gently down under the open leaf)
    const k = u * (1.5 - 0.5 * u), opens = !stays && !b.gust && u >= BACK.opens; if (opens && !b.open) { b.open = true; sound.playGlide(0); this.rig.yank(0.3); }
    f.x = b.x + (x - b.x) * k; f.y = b.y + (y - b.y) * k - (stays ? 0 : 4 * BACK.over * k * (1 - k));
    this.rig.step(dt, f, b.gust || opens ? null : stays ? 0.5 * (1 - u) : u > 0 ? (-u / BACK.opens) * Math.PI * 1.5 : 1.75);
    if (u >= 1) { Object.assign(f, { x, y, vx: 0, vy: 0, mode: 'perch', t: 0, stale: this.thumb.held }); this.back = null; }
  }
  private throwLeaves(t: number, n: number, hard: number) {
    for (let i = 0; i < n && this.bits.length < 40; i++) { const k = this.bits.length * 7 + i * 13 + Math.floor(this.f.x); this.bits.push({ x: this.f.x - 20 + (k % 40), y: this.f.y - 6, vx: -60 + (k % 9) * 18 + this.f.vx * 0.25, vy: -hard * (120 + (k % 7) * 30), at: t, c: k, r: k }); }
  }
  /** with a hill behind the last bed there is no door: it is over when the other shadow has gone */
  ends(): boolean { return this.done && !!this.row.hill && !this.row.foot; }
  places(host: PieceHost): boolean {
    if (this.part === 'walks' || this.part === 'foot' || (this.done && !this.row.hill)) return false;
    const p = host.player, f = this.f, still = f.mode === 'perch' && !this.back;
    Object.assign(p, { x: f.x, y: f.y, vx: 0, vy: 0, facing: 1, grounded: still, ducking: false, climbing: false, hanging: false });
    return true;
  }
  /** the wave he is over, or comes to in a moment */
  private soonOver(): number { return Math.min(this.crests.length - 2, Math.max(0, this.crests.findIndex((c, k) => this.f.x + VIEW.soon < (this.crests[k + 1]?.x ?? Infinity)))); }
  /** the picture: the crests at one height in it, he a quarter in, so the whole of the next wave is seen before he has to choose */
  layView(host: PieceHost, cam: { x: number; y: number }) {
    const v = host.view, f = this.f, up = v.h > v.w ? 'up' : 'side', i = Math.min(this.crests.length - 2, Math.max(0, this.crests.findIndex((c, k) => f.x < (this.crests[k + 1]?.x ?? Infinity))));
    const a = this.crests[i], b = this.crests[i + 1], x0 = a.x + a.flat[1], x1 = b.x - b.flat[0], u = Math.max(0, Math.min(1, (f.x - x0) / (x1 - x0))), line = a.y + (b.y - a.y) * u * u * (3 - 2 * u);
    // (down on the last bed the picture goes up over him: that is where the shadows are)
    const home = !Number.isNaN(this.home);
    let y = line - (home ? VIEW.home : VIEW.crest)[up] * v.h;
    if (!home) { y = Math.min(y, f.y - RIG_OVER - VIEW.least[up] * v.h); y = Math.max(y, f.y - VIEW.most[up] * v.h); }
    // (head first his leaf points down: nothing of him stands so high over him any more, and the picture may go down that much sooner to the floor he falls to)
    this.over += ((this.rig.headDown ? VIEW.head : RIG_OVER) - this.over) * (this.rig.headDown ? 0.3 : 0.5);
    // (NEVER BLIND, sideways above all: as soon as he comes to a crest the picture goes down till the bottom of the next dip, and the bed after it, are whole in it, with him and his leaf still
    //  under its top: tools/inspect/swoopSeen.ts measures it)
    if (!home) { const n = this.soonOver(), next = this.crests[n + 1], low = Math.max(dipOf(this.row, this.crests, n).y, next.land ? next.y : -Infinity) + VIEW.under; y = Math.max(y, Math.min(low - v.h, f.y - this.over - VIEW.top * v.h)); }
    // (a crown that stands high over this one stays in it, under the bar, while he falls and swings up to it; the bare bottom of the dip may go. And going up on a breath he sees the dead top there is to reach)
    if (!home && b.y < a.y - 100 && f.mode !== 'perch') y = Math.min(y, b.y - VIEW.bar);
    const m = (f.lifted && !f.dropped) || (f.mode !== 'dive' && this.lungs.some((q) => f.x > q.c.x - q.c.flat[0] - 300 && f.x < q.c.x + q.c.flat[1])) ? this.masts.find((q) => Number.isNaN(q.found) && q.x > f.x && q.x < f.x + v.w) : undefined, carried = !home && f.lifted && !f.dropped && f.mode === 'glide';
    if (m) y = Math.min(y, m.y - VIEW.bar);
    if (!home) y = Math.max(y, f.y + 30 - v.h);
    this.camY = Number.isNaN(this.camY) ? y : this.camY + (y - this.camY) * Math.min(1, (home ? (this.part === 'lays' ? 14 : 2.6) : f.mode === 'dive' ? VIEW.dive : VIEW.ease) / 30);
    // (never his leaf out of the top, however quick he goes up)
    if (!home) this.camY = Math.min(this.camY, f.y - this.over - VIEW.top * v.h);
    // (upright: beside her he stands further in, or she is cut off behind him; and on the crest before her nearer the edge, so that the whole of her turning over is seen)
    const by = up === 'up' && f.mode === 'perch' && !this.back ? (this.crests[this.crest].turns ? VIEW.beside : this.crests[this.crest + 1]?.turns ? VIEW.before : undefined) : undefined;
    this.camIn += ((home ? 0.42 : by ?? (carried && up === 'up' ? VIEW.ahead : VIEW.in[up])) - this.camIn) * (this.camIn < 0 ? 1 : 2.6 / 30);
    cam.x = Math.max(0, f.x - this.camIn * v.w); cam.y = this.camY;
  }
  backdropLow(): number { return 1; }
  drawHero(ctx: CanvasRenderingContext2D): boolean {
    if (this.done || this.part === 'walks' || this.part === 'foot' || (this.f.mode === 'perch' && !this.back)) return false;
    const f = this.f, low = f.y + 110, over = this.her.turned;
    // (his leaf turns him over once, as she has turned: swoopHer.ts)
    if (over) { ctx.save(); ctx.translate(f.x, f.y - 74); ctx.rotate(over); ctx.translate(-f.x, 74 - f.y); const drawn = this.rig.draw(ctx, f.x, f.y, this.t); ctx.restore(); return drawn; }
    if (!this.rig.headDown || low < this.tops.at(f.x) || low < this.tops.at(f.x + 90)) return this.rig.draw(ctx, f.x, f.y, this.t);
    // (head first INTO the leaves, not over them: what is deeper than his feet go is out of sight)
    ctx.save(); ctx.beginPath(); ctx.moveTo(f.x - 200, f.y - 400); for (let x = f.x - 200; x <= f.x + 200; x += 20) ctx.lineTo(x, Math.max(f.y - 400, this.tops.at(x) + INTO)); ctx.lineTo(f.x + 200, f.y - 400); ctx.closePath(); ctx.clip();
    const drawn = this.rig.draw(ctx, f.x, f.y, this.t); ctx.restore(); return drawn;
  }
  /** the second shadow as he is now, or null: it is not here yet, or gone. From a quiet place on only once he is in the air again: the window first, then the shadow */
  other(): WayPoint | null { return this.way && !this.her.leaves && Number.isNaN(this.up) && this.crest >= this.row.shadow! - (this.crests[this.row.shadow!].quiet ? 0 : 1) && this.f.x > this.way[0].x - 260 && Number.isNaN(this.home) && !this.back && !(this.crests[this.crest].quiet && this.f.mode === 'perch') ? shadowAt(this.way, this.f.x) : null; }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, f = this.f, last = this.crests[this.crests.length - 1];
    if (layer === 'screen') { const a = this.dark(); if (a > 0) { ctx.fillStyle = `rgba(13, 15, 20, ${a.toFixed(3)})`; ctx.fillRect(0, 0, v.w, v.h); } return; }
    if (this.part === 'foot') { if (layer === 'world' || layer === 'back') drawFoot(ctx, this.row.foot!.x, this.row.foot!.y, v, host.t - this.since, this.gray); return; }
    if (layer === 'world') sketchMoon(ctx, v, Math.max(0, Math.min(1, (f.x - this.crests[0].x) / (last.x - this.crests[0].x))));
    if (layer === 'under' || layer === 'world') {
      if (!this.gray) drawSky(ctx, v, (f.x - this.crests[0].x) / (last.x - this.crests[0].x));
      // (seen only from up here: the higher he swoops the more of it)
      if (this.way && this.crests[this.peak - 1]) drawWindow(ctx, this.crests[this.peak], f.x - this.crests[this.peak - 1].x, this.crests[this.peak - 1].y - f.y, host.t, this.gray);
      if (this.way) { drawMoonStone(ctx, last.x + 40, last.y, v, this.gray, last, this.call); drawHanging(ctx, last.x + 62, last.y, host.t - this.up, host.t - this.home, Number.isNaN(this.home) ? NaN : f.x, this.hangs, this.row.foot ? this.hangs.ends + ENDS.over - 0.1 : undefined); drawGap(ctx, last, v, this.call, this.gray); }
      for (const c of this.crests) if (c.quiet && c.x + 700 > v.x && c.x < v.x + v.w + 200) drawNearWindow(ctx, c, host.t, this.watcher, this.gray);
      for (const m of this.masts) if (m.x > v.x - 90 && m.x < v.x + v.w + 90) drawMast(ctx, m.x, m.y, m.foot, host.t - m.found, this.gray);
      if (layer === 'under') return;
    }
    if (layer === 'back' || layer === 'world') {
      if (this.gray) sketchHills(ctx, this.tops, v, this.row.walk ? this.row.x - 260 : undefined); else drawTreetops(ctx, this.row, v);
      // his shadow on the leaves, right under him: how high he is (before whatever lies on them: the leaves are laid again round it, and cut the bough and the sleepers off in a step)
      if (Number.isNaN(this.home) && this.part !== 'walks' && (this.gray || !paintOwnShadow(ctx, this.row, this.tops, f.x, Math.max(0, this.tops.at(f.x) - f.y), this.rig.open))) drawOwnShadow(ctx, this.tops, f.x, Math.max(0, this.tops.at(f.x) - f.y), this.rig.open);
      if (this.way) drawBedLight(ctx, last, this.call, this.gray);
      for (const q of this.lungs) if (q.c.x > v.x - 300 && q.c.x < v.x + v.w + 300) drawBreath(ctx, q, host.t, this.gray, this.tops.wood?.(q.c.x));
      // the boughs that throw him, each along the free place on its crown: down a little under him, and up it whips
      if (!this.gray && farReady()) {
        const on = f.mode === 'perch' && !this.back ? this.crest : -1; this.bent += ((on >= 0 ? 1 : 0) - this.bent) * 0.2;
        this.crests.forEach((c, i) => { if (!c.spring || c.spring < 100 || !c.land || c.x + c.flat[1] < v.x - 60 || c.x - c.flat[0] > v.x + v.w + 60) return; const [a, b] = bedsOn(c).reduce((p, q) => (q[1] - q[0] > p[1] - p[0] ? q : p)), wide = Math.min(b - a, 250), mid = c.x + (a + b) / 2; paintBough(ctx, mid - wide / 2, mid + wide / 2, c.y, i === on ? this.bent : 0, i === this.threwFrom ? host.t - this.threw : -1); });
      }
      for (const q of this.turners) if (q.c.x > v.x - 260 && q.c.x < v.x + v.w + 260) drawTurner(ctx, q, host.t, Math.max(0, 1 - (host.t - q.sat) / 0.6) || 0, this.gray);
      for (const q of this.asleep) if (q.x > v.x - 60 && q.x < v.x + v.w + 60) { const w = host.t - q.woke, turned = q.roll ? Math.max(0, Math.min(1, (host.t - q.roll.at) / TURN.over)) : 0; if (turned) { ctx.save(); ctx.translate(q.x, q.y - 18 - 14 * Math.sin(turned * Math.PI)); ctx.rotate(Math.sign(q.roll!.to - q.roll!.from) * turned * Math.PI * 2); ctx.translate(-q.x, 18 - q.y); } const small = q.crown === this.crests.length - 1 && last.small !== undefined && Math.abs(q.x - last.x - last.small) < 1; const less = this.gray ? 0.7 : 0.86; if (small) { ctx.save(); ctx.translate(q.x, q.y); ctx.scale(less, less); ctx.translate(-q.x, -q.y); } drawSleeper(ctx, q.x, q.y, host.t - q.sat < 0.6 ? 0 : host.t, !(w >= 0 && w < AWAKE.stare + AWAKE.shut) ? -1 : w, w - AWAKE.stare, f.x, peekAt(host.t - q.peeks), Math.max(0, 1 - (host.t - q.sat) / 0.6) || 0, this.gray ? undefined : kinOf(q, this.asleep, last.x + (last.small ?? NaN))); if (this.gray && !small) drawCover(ctx, q.x, q.y, host.t, w >= 0 && w < AWAKE.stare + AWAKE.shut); if (small) ctx.restore(); if (turned) ctx.restore(); }
      if (this.part === 'walks') drawGrowingLeaf(ctx, this.grows, this.crests[0].y, host.t);
      if (this.part === 'lays') { const q = this.smallest(); drawLaidLeaf(ctx, f.x + 17, f.y - 26, q.x, q.y, Math.min(1, (host.t - this.since) / ENDS.over), host.t, this.gray ? 0.7 : 0.86); }
      this.her.draw(ctx, false, v.x, v.x + v.w); if (!this.gray) this.petals.draw(ctx, host.t, v.x, v.x + v.w, f);
      const o = this.other(), way = this.her.leaves && this.way && !this.back && f.mode !== 'perch' ? shadowAt(this.way, f.x) : o, how = way && this.her.look(way.x, f.x, this.crest); // (on her way up and away she is still to be seen)
      this.comes = way ? Math.min(1, this.comes + 1 / 18) : 0;
      this.rig.dot = this.gray ? null : o ? 'side' : 'sits'; // (Dot sees the second shadow, and says nothing)
      if (way && how) { this.wings += ((way.held || this.her.glides ? 1 : 0) - this.wings) * 0.35; const g = ctx.globalAlpha; ctx.globalAlpha = g * this.comes * how.there; drawBigShadow(ctx, this.tops, how.x, this.tops.at(way.x) - way.y, this.wings, host.t, v, this.gray ? undefined : this.row, how); ctx.globalAlpha = g; }
      if (this.done && !this.way) return;
      // (standing he holds it furled by its stalk, like an umbrella)
      if (f.mode === 'perch' && !this.back && this.part !== 'walks' && this.part !== 'lays') { ctx.save(); ctx.translate(f.x + 17, f.y - 26); ctx.rotate(0.12); ctx.scale(0.86, 0.86); drawCanopy(ctx, Math.max(this.rig.open, this.ready), 1.5); ctx.restore(); }
      return;
    }
    // (she on his head as he stands; in the air she is the rig's. She comes to it from beside him, where she spoke)
    if (layer === 'front' && this.dotOut() && (this.part !== 'flies' || (f.mode === 'perch' && !this.back))) {
      const h = headTop(host.player, host.t), u = Math.max(0, 1 - this.sat / HOPS) ** 2;
      ctx.save(); ctx.globalAlpha *= 1 - u * u; drawDotOnHead(ctx, h.x - 44 * u, h.y + SITS - 22 * Math.sin(Math.PI * Math.sqrt(u)), 0, this.rig.dot ?? 'sits', host.t); ctx.restore();
    }
    // (head first in the leaves: they close round him)
    if (this.back && !this.back.up && this.rig.headDown) {
      if (!this.gray && hemReady()) layRim(ctx, f.x - 62, f.x + 122, (x) => this.tops.at(x) + INTO - 12, this.tops.wood?.(f.x), true);
      else for (let i = 0; i < 7; i++) { const x = f.x - 26 + i * 13, y = this.tops.at(x) + INTO - 2 + ((i * 5) % 7); drawLeafBit(ctx, 'green', i * 5 + 2, x, y, 19, i * 2.1, 0.8, 1); }
    }
    this.her.draw(ctx, true, v.x, v.x + v.w);
    for (const b of this.bits) { const q = host.t - b.at; drawLeafBit(ctx, 'green', b.c, b.x + b.vx * q, b.y + b.vy * q + 260 * q * q, 17, b.r + q * 6, Math.abs(Math.cos(b.r + q * 7)), Math.max(0, 1 - q / 1.1)); }
    // (the air past him as he drops and as he is swung round)
    const sp = Math.hypot(f.vx, f.vy);
    if (!this.back && sp > 520) {
      const a = Math.atan2(f.vy, f.vx), k = Math.min(1, (sp - 520) / 500);
      ctx.save(); ctx.globalAlpha *= 0.35 * k; ctx.strokeStyle = '#dfe9f2'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.translate(f.x, f.y - 34); ctx.rotate(a); ctx.beginPath();
      for (const [o, l] of [[-26, 90], [0, 130], [24, 80]]) { ctx.moveTo(-56, o); ctx.lineTo(-56 - l * k, o); }
      ctx.stroke(); ctx.restore();
    }
  }
}
export const SWOOP_PIECE: PieceKind = { id: 'swoop', start: (stage: GeneratedStage) => (stage.swoop ? new SwoopPiece(stage.swoop, !!stage.gray, stage.collectibles.filter((c) => c.type === 'flower' && c.held && c.own)) : null) };
