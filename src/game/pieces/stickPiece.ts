/**
 * pieces/stickPiece — THE STICK HE BOUNCES ON, AND THE TREES IT BECOMES (World 9; stick.ts has the rule, stickArt.ts the look; laid by direct/lay.ts DirectLayout.stick; ENG-W6LEAF).
 * It reads his hands (PieceHost.hands), throws him (PieceHost.toss), and while he has the stick there is no leaf and no big punch (inHands). A stick pushed into soft earth
 * stays and grows a crown: shade under it, a step on top of it, as tall as the stick was long, and he snaps a whole new one off it. `log`: what happened and when, for the tests.
 */
import { inW9, wearW9 } from '../w9Paint.ts';
import { sound } from '../audio.ts';
import { PHYS } from '../physics.ts';
import { speedFor } from '../sneeze.ts';
import { BELLY, ENOUGH, ENOUGH2, TREE, JOINS, NESTLE, gaspOf, FRIEND, FULL, HEAD, SHADE, ROLLS, STICK, airOf, riseOf, bellyRise, bodyOf, friendAt, newStick, shareOf, stepStick, LOW, SAYS, HOME, homeAt, homeLong, wayHome, type HomeHop, type StickLaid, type StickRun } from '../stick.ts';
import { drawBasin, drawBasinFront, drawBellyTurned, drawCarried, drawEarth, drawLowShade, drawOnStick, drawShade, drawSprout, drawStanding, drawTree, pegUp, stampChip, stampPuff, warmStick } from '../stickArt.ts';
import { askLookback, drawSits } from '../heatArt.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';

/** she sees him so far off (px); a breath each so many seconds; shifts about so far (px), so often */
const SEEK = { sees: 430, pants: 0.9, shifts: 3, often: 1.7 };
/** pushing at a wall, a stick in his hands, so long (s) */
const SHOWS = 2.5;
/** from his splash on, so long (s): he looks, rolls, falls in (1.4 s), the picture goes back to them, and they lie there */
const BATH = 4.4;
/** the little one: her first roll so soon after he is under the rock (s), a rest between two, how far each goes (px), and how long one takes: she rolls nearly all the while he waits */
const COMES = { first: 0.3, rests: 0.55, rolls: 122, takes: 0.8 } as const;
/** she who rolls along under him: she wakes as he is so near (px: as she comes into the picture, upright too), her waking is seen so long before she rolls (s; the lead, 12-28); then she sees him so far off (px), and is there so long before him (s) */
const RIDES = { wakes: 340, seen: 0.9, sees: 460, first: 0.1 } as const;
/** he who will fling him sees him so far off (px), and his deep breath takes so long (s) */
const DEEP = { sees: 420, takes: 0.9 } as const;
/** she rocks on her back: for so long (s), so far (radians) */
const STIRS = { s: 1.1, by: 0.2 } as const;
/** he sits so long after he knocked his head (s): before he goes back; and where he only learns it */
const KNOCK = { sits: 1.15, mild: 0.7 } as const;
/** how fast he goes in the pool (px a second) */
const WADES = 95;
export { TREE } from '../stick.ts';
/** the basin is wider than a bounce is long: nobody bounces over it, and the last belly's throw ends in it */
/** his own hop, thumb left there (px) */
const HOP = 104;
/** the one word: it stays so long (s), comes again there no sooner than this (at the step where he learns it: `lesson`), and no more than so often within so many px (the lead, 12-28: it stood in eight of a child's 45 pictures) */
const WORD = { stays: 5, waits: 14, /** she is in the picture so near (px) */ sees: 460, apart: 20, lesson: 9, often: 3, place: 400 } as const;
/** so much of a rock's top at its broken-off side (px) bears nothing: no earth, no shade, no root stands out over the air; and a trunk stands so much further in */
const EDGE = 20, ROOTS = 14;
const BASIN = 330, BOX = { x0: 0, x1: 0, y0: 0, y1: 0, /** (no further than he is 45 px high on a phone: the lead, 12-25) */ wide: 1.55 };
export interface Tree { x: number; y: number; share: number; t: number; h: number; w: number; plat: number | null; /** whoever lies near has been asked into its shade */ asked?: boolean; /** how far the ground goes it stands on */ on?: readonly [number, number] }
/**
 * BARE FEET ON THIS LEVEL'S HOT GROUND. The heat itself is heatGround.ts's: he goes red, sits, fans himself. Here two things more, or the stick would be for nothing (hopping barefoot is as quick): it
 * burns more, each landing (`lands`, a share of all he can bear) and each second he stands on it; and who has no stick any more and had to sit is back where he took his last one. A heart never
 */
export const FEET = { lands: 0.26, stands: 0.75, helpAfter: 2, /** (px) red again no further than this from the last time: the same place; and his last sticks further back than `far`: too far to send him */ place: 500, far: 900 } as const;
interface Puff { x: number; y: number; vx: number; vy: number; r: number; t: number; for: number; dark: boolean }

export class StickPiece implements StagePiece {
  readonly kind = 'stick';
  /** no leaf strands before the picture: here they hung out of the open sky, from nothing (the lead, 12-28) */
  readonly noStrands = true;
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  run: StickRun;
  trees: Tree[] = [];
  readonly log: Array<{ t: number; what: string; x: number; y: number; n?: number }> = [];
  private readonly hots: number;
  /** which way each big one's head lies: this way and that, and never against a rock */
  private readonly heads: ReadonlyArray<1 | -1>;
  /** where each lies now; `t`: how long he has been rolling into a tree's shade (s; -1: he lies as he was laid), from where, to where; snug: he sleeps in it; `eye`: he has opened one, this long still (s) */
  readonly big: Array<{ x: number; from: number; to: number; t: number; snug: boolean; eye: number; /** (this roll takes so long, s: she comes unhurried, COMES, or is there before he is, RIDES) */ for?: number; /** (she has begun to rock on her back: STIRS) */ stir?: number; /** (awake since: RIDES) */ woke?: number; /** (she who looks for shade) 0: not yet; 1: on her way there; from 2 on: there, the seconds */ seek: number }>;
  /** a thumb was on the glass as this was last asked */
  private held = false;
  /** he is just up from fanning himself (s) */
  private up = 0;
  private readonly puffs: Puff[] = [];
  /** what hot ground breaks off the stick, falling */
  private readonly chips: Array<{ x: number; y: number; vx: number; vy: number; t: number; /** which of the three it looks like */ n: number }> = [];
  private was = false;
  private near = 0;
  private top = Infinity;
  private aloft = false;
  private lean = 0;
  /** the last place he took a stick (the start, till then): that is where he comes back to; and how often he did */
  private sits = false;
  private looked = false;
  /** the look ahead comes in so long (s; 0: none waits): never over a jaguar on his way into the shade */
  private lookIn = 0;
  private stood = true;
  cool: { x: number; y: number } | null = null;
  misses = 0;
  private redX = NaN;
  /** when each belly was last landed on; when he got into the basin; a leaf that shows on the stick as it stands in soft earth */
  private readonly oof: number[] = [];
  splash = -1;
  /** the last of the big ones: where he is now, once Pokey is in the basin; when he went in (-1: not yet); how far he has drifted */
  friend: ReturnType<typeof friendAt> | null = null;
  hiss2 = -1;
  private drift = 0;
  private bud = 0;
  /** he pushes on and comes down on the same spot: where, and how often */
  private spotX = NaN;
  private spotY = 0;
  private spotWay = 1;
  private spots = 0;
  /** the push he is in was his own thumb's, not shown to him (Easy) */
  private own = false;
  /** he took the last pull, then */
  private gathers = -9;
  /** "Pull down. Higher!": when it was said and where (WORD): at the high step till he is over it, and to who knows how and only holds on */
  readonly said: Array<{ t: number; x: number }> = [];
  /** what he is told just now (stick.ts SAYS): at the high step the pull, till he is over it; at the first low rock to stay low; to who has knocked his head where she lies to wait for her, she rolls just then (under a rock with nobody there, the second time: to stay low, again); and who has a stick and does not bounce what a thumb does */
  line: string | null = null;
  private lowAt = -99;
  /** ... and since when to wait for her: she is on her way to the wall */
  private waitAt = -99;
  private waitFor = -1;
  private tells(host: PieceHost) {
    const T = this.row.teach, x = host.player.x, was = this.line; this.line = null; if (!T) return;
    if (x > T.x0 && x < T.x1 && !this.log.some((l) => l.x > T.x1)) this.asked(x, true);
    const first = this.row.roofs?.find((q) => q.mild), sent = this.bumps.filter((b) => b.sends), last = sent[sent.length - 1];
    if (this.lowAt < 0 && first && x > first.x0 - 190 && x < first.x1) this.lowAt = this.now;
    if (last && last.t > this.lowAt + WORD.stays && sent.filter((b) => Math.abs(b.x - last.x) < 700).length === 2 && this.waitAt < last.t) this.lowAt = this.now;
    // (once, for six seconds, on the first ground only: never on the walls behind it and never at the door; the lead, 12-25)
    const took = this.log.find((l) => l.what === 'takes'), since = took ? this.now - took.t : 0;
    // (it goes with the rock: past it nobody has to stay low)
    const by = !!this.row.roofs?.some((q) => q.x1 > x - 90 && q.x0 < x + 700);
    // (only where she is, and while she is on her way: it stood by the soft earth far behind the rock, where nobody comes; READ-1, 12-28)
    const her = this.waitFor < 0 ? undefined : this.big[this.waitFor], comes = !!her && !this.home && Math.abs(her.x - x) < WORD.sees && this.now - this.waitAt < WORD.waits && (!her.snug || this.now - this.waitAt < 2.5);
    this.line = comes ? SAYS.wait : this.now - this.lowAt < WORD.stays && by ? SAYS.low : this.asks && Math.abs(x - this.said[this.said.length - 1].x) < WORD.place ? SAYS.pull : took && x < T.x1 && since > 6 && since < 12 && !this.log.some((l) => l.what === 'throws' || l.what === 'deep') ? SAYS.thumb : null;
    // (its moment is over: gone, on the screen or still waiting its turn. Late, "Pull down. Higher!" stood under the low rock)
    if (was && this.line !== was) host.passTip?.(was);
    if (this.line && this.line !== was) host.say?.(this.line);
  }
  /** he last went up out of a push of his own */
  private well = -99;
  get asks(): boolean { return !!this.said.length && this.now - this.said[this.said.length - 1].t < WORD.stays && this.well < this.said[this.said.length - 1].t; }
  /** it is wanted here: said, unless he has just done it by himself, or it was said here just now or often enough; never without a stick worth it. `lesson`: at the step where he learns it, till he does */
  asked(x: number, lesson = false) {
    const near = this.said.filter((q) => Math.abs(q.x - x) < WORD.place), last = near[near.length - 1];
    if (!this.run.has || this.run.left <= 2 || this.now - this.well < WORD.apart || (last && this.now - last.t < (lesson ? WORD.lesson : WORD.apart)) || (!lesson && near.length >= WORD.often)) return;
    this.said.push({ t: this.now, x });
  }
  /** a step right before him that a push gets him up on and a plain bounce does not; and no soft earth under him, where a push plants */
  private pushHelps(host: PieceHost): boolean {
    const p = host.player, way = p.facing; if (this.row.soft.some((q) => p.x > q.x0 - 30 && p.x < q.x1 + 30 && Math.abs(p.y - q.y) < 40)) return false;
    return host.platforms.some((o) => { const up = p.y - o.y, edge = way > 0 ? o.x : o.x + o.width; return o.height > 100 && up > STICK.high && up < riseOf(shareOf(this.run, this.hots), true) - 8 && (edge - p.x) * way > 0 && (edge - p.x) * way < 60; });
  }
  /** (who goes back a little and comes again is still stuck there; on past it, far from it, or up on something, he is not) */
  private count(steer: number, deep: boolean, x: number, y: number) {
    const d = (x - this.spotX) * this.spotWay, anew = deep || !(Math.abs(d) < 400) || d > STICK.spot || Math.abs(y - this.spotY) > 30;
    if (anew) { this.spots = 0; this.spotX = x; this.spotY = y; this.spotWay = steer || this.spotWay; } else if (steer === this.spotWay && Math.abs(d) < STICK.spot) this.spots++;
  }
  /** under a low roof: the last time he knocked his head (s) */
  private bonk = -9;
  private wasX = NaN;
  /** how full each breathing one is */
  readonly air: number[];
  private chipped = 0;
  /** a bit flies off it */
  private chip(x: number, y: number, vx: number, vy: number) { this.chips.push({ x, y, vx, vy, t: 0, n: this.chipped++ }); }
  /** the last stick, beside the pool: it stays as it is, small and burnt, with one green leaf */
  last: { x: number; y: number } | null = null;
  private sat = 0;
  /** the ground each bed of soft earth lies on */
  private readonly beds: Array<readonly [number, number]> = [];
  constructor(readonly row: StickLaid, readonly easy: boolean, private readonly hot: ReadonlyArray<{ x0: number; x1: number; y: number }> = []) {
    this.hots = easy ? STICK.easyHots : STICK.hots;
    this.run = newStick(this.hots, !row.stands?.length);
    this.big = (row.bellies ?? []).map((q) => ({ x: q.x, from: q.x, to: q.x, t: -1, snug: false, eye: 0, seek: 0 }));
    this.air = (row.bellies ?? []).map((q) => (q.breath ? airOf(q.breath, 0) : 1));
    this.heads = (row.bellies ?? []).map((q, i) => { if (q.seeks !== undefined) return q.seeks < q.x ? -1 : 1; const h = hot.find((o) => q.x > o.x0 && q.x < o.x1 && Math.abs(o.y - q.y) < 12); return h && h.x1 - q.x < 125 ? -1 : h && q.x - h.x0 < 125 ? 1 : i % 2 ? -1 : 1; });
  }
  settle() { warmStick(); askLookback(); }
  inHands() { return this.run.has || this.thrown; }
  offGround() { return this.run.on; }
  get share() { return shareOf(this.run, this.hots); }
  /** (under a crown the earth is full of roots: a stick pushed in there springs, and that is how he gets up on it) */
  /** how far its shade lies on the ground now: as wide as its crown is, and no further than the ground it stands on is hot */
  shadeOf(q: Tree): readonly [number, number] { const u = Math.min(1, q.t / TREE.grows), s = 1 - (1 - u) ** 3, h = this.hot.find((o) => q.x > o.x0 && q.x < o.x1 && Math.abs(o.y - q.y) < 12); return [Math.max(h?.x0 ?? -Infinity, q.on?.[0] ?? -Infinity, q.x - (q.w / 2) * s), Math.min(h?.x1 ?? Infinity, q.on?.[1] ?? Infinity, q.x + (q.w / 2) * s)]; }
  /** the ground at one height round x, on over whatever floors meet at it; where it breaks off over the air or lower ground its last `EDGE` px count no more: what grows or lies there would stand out over nothing */
  private groundAt(x: number, y: number, host: PieceHost): readonly [number, number] {
    const on = host.platforms.filter((o) => o.height > 200 && Math.abs(o.y - y) < 4); let a = x, b = x;
    for (let more = true; more; ) { more = false; for (const o of on) if (o.x <= b + 3 && o.x + o.width >= a - 3 && (o.x < a || o.x + o.width > b)) { a = Math.min(a, o.x); b = Math.max(b, o.x + o.width); more = true; } }
    const walled = (at: number) => host.platforms.some((o) => o.height > 200 && o.y < y - 4 && o.x <= at + 3 && o.x + o.width >= at - 3 && o.y + o.height > y);
    return [walled(a) ? a : a + EDGE, walled(b) ? b : b - EDGE];
  }
  /** shade: under a crown that is open */
  shadeAt(x: number, y: number): boolean { return this.trees.some((q) => q.t >= TREE.grows * 0.6 && Math.abs(x - q.x) < q.w / 2 && Math.abs(y - q.y) < 30); }
  private hotAt(host: PieceHost, x: number, y: number): boolean { return !!host.heat?.()?.isHot(x, y); }
  softAt(x: number, y: number): boolean { return this.row.soft.some((q) => x > q.x0 - 10 && x < q.x1 + 10 && Math.abs(y - q.y) < 12) && !this.trees.some((q) => Math.abs(q.x - x) < q.w / 2 + 8 && Math.abs(y - q.y) < 30); }

  /** no sand comes up from fur, from leaves or from water (the painted page showed three clods of dust on her belly and in the middle of the pool, 12-28) */
  dustless(x: number, y: number): boolean {
    const w = this.row.basin;
    return (!!w && Math.abs(x - w.x) < 205 && Math.abs(y - w.y) < 70) || this.trees.some((q) => Math.abs(x - q.x) < q.w / 2 + 12 && Math.abs(y - (q.y - q.h)) < 16)
      || !!this.row.bellies?.some((q, i) => Math.abs(x - this.big[i].x) < (BELLY.body / 2) * (q.size ?? 1) + 14 && y < q.y - 8 && y > q.y - 110);
  }

  /** the level's time as it last stepped */
  now = 0;
  step(dt: number, host: PieceHost) {
    this.now = host.t;
    this.breathe(dt, host);
    this.belly(dt, host);
    this.dazed(dt, host);
    this.sheComes(dt, host);
    this.tells(host);
    this.feet(dt, host);
    this.comes(dt, host);
    this.intoShade(dt, host);
    this.roof(host);
    const p = host.player, r = this.run, held = p.climbing || p.hanging || p.isVineSwinging, rises = this.was && !p.grounded && p.vy < -120 && !held;
    if (held && r.on) r.on = false;
    const hands = host.hands?.(r.on || (rises && r.has)) ?? { held: false, pull: false };
    // (set back, the thumb still down: it is the old one, and a pull of it is no more than its push. It got him up on his stick, and he hopped on the spot at the canes for good, for it steered nothing; 12-28)
    if (host.oldPush?.()) hands.held = hands.pull = hands.sank = false;
    this.was = p.grounded; this.held = hands.held; if (p.grounded) this.floorY = p.y;
    // (under a low roof there is no higher: a pull there only knocks his head, and burns two; ENG-BOTS2)
    // (... in the heat. Where a pull knocks him off for good, on Normal, it is his own: he has seen it, and looks up before he pulls; the lead, 12-28)
    const rock = this.rockOver(p.x, p.y);
    if (hands.pull && rock && !this.softAt(p.x, p.y) && this.easy && !rock.mild) hands.pull = false;
    // (stuck: he shows himself, coming down)
    let shows = false;
    if (r.on && this.spots >= STICK.stuck && Math.abs(p.x - this.spotX) < 40 && r.touch <= 0 && p.vy > 0 && !r.pull) { this.spots = 0; if (this.easy && !rock) hands.pull = shows = true; }
    for (const ev of stepStick(r, dt, hands, { grounded: p.grounded, rises, hot: this.hotAt(host, p.x, p.y), soft: this.softAt(p.x, p.y) }, p.vx, this.hots)) {
      this.log.push({ t: host.t, what: ev.what === 'throws' && ev.deep ? 'deep' : ev.what, x: p.x, y: p.y, n: r.left });
      // (up on it under a low rock: a low hop, as every one there. His whole jump took him over the wall, and nobody needed the little one)
      if (ev.what === 'on' && rock?.low) p.vy = Math.max(p.vy, -speedFor(Math.max(8, LOW.hop - (this.floorY - p.y)), PHYS.gravUp, dt));
      if (ev.what === 'pull') { sound.playWhoosh(); this.gathers = host.t; this.own = !shows; }
      else if (ev.what === 'lands') { this.count(host.steer ?? 0, !!ev.deep, p.x, p.y); if (this.spots >= 1 && this.pushHelps(host)) this.asked(p.x); this.waits(host); this.between(p.x, p.y); if (ev.deep) this.shoots(host); if (ev.hot && !ev.soft) { this.burst(p.x + p.facing * 13, p.y, ev.deep ? 5 : 3, true); this.chip(p.x + p.facing * 13, p.y - 8, p.facing * -70, -190); if (ev.deep) this.chip(p.x + p.facing * 13, p.y - 8, p.facing * 55, -150); if (r.left === 1) { sound.playLog(); this.burst(p.x + p.facing * 13, p.y - 20, 6, true); } } if (ev.soft) { this.bud = 0.55; sound.playLeafPickup(); } }
      else if (ev.what === 'throws') {
        // (at the foot of a tree the roots spring too: up through its leaves in one)
        const foot = ev.deep ? undefined : this.trees.find((q) => q.plat !== null && Math.abs(q.y - p.y) < 14 && Math.abs(q.x - p.x) < q.w * 0.5 + TREE.beside);
        const crown = ev.deep && this.trees.some((q) => q.plat !== null && Math.abs(q.y - q.h - p.y) < 14 && Math.abs(q.x - p.x) < q.w / 2 + 12);
        host.toss?.(speedFor(foot ? Math.max(ev.rise, foot.h + TREE.roots) : ev.deep && !this.easy && rock ? /* (a push ends at the rock, of a stump as well) */ Math.max(ev.rise, p.y - rock.y - HEAD - pegUp(this.share) + 20) : Math.min(!ev.deep && rock?.low ? LOW.hop : Infinity, ev.rise + (crown ? TREE.springs : 0)), PHYS.gravUp, dt), r.vx);
        if (rock?.low && !ev.deep) this.rides(host, p.y, LOW.hop);
        this.pushedUp = !!ev.deep; this.was = false; if (ev.deep && this.own) this.well = host.t;
        sound.playBounce();
        this.burst(p.x + p.facing * 13, p.y, ev.deep ? 4 : 2, false);
        if (ev.deep) host.shake(0.1);
      } else if (ev.what === 'plants') this.plant(p.x + p.facing * 13, p.y, host);
      else if (ev.what === 'gone') { this.burst(p.x, p.y - 10, 7, true); for (const k of [-1, 0, 1]) this.chip(p.x + p.facing * 13 + 5 * k, p.y - 14, 85 * k + 12, -200 - 45 * (1 - Math.abs(k))); sound.playLog(); }
    }
    if (r.on) {
      // (no second jump on a stick; the touch layer is told there is one, so that a sink and a flick is heard: it is a pull)
      p.jumpsLeft = 1; p.isDoubleJumping = false;
      if (r.touch > 0) p.vx = r.vx;
      // (let go of, his drift stops: where the foot comes down is what he plays for)
      else if (!host.steer) p.vx = Math.sign(p.vx) * Math.max(0, Math.abs(p.vx) - PHYS.airStop * dt);
    }
    this.lean += ((r.on ? Math.max(-0.17, Math.min(0.17, p.vx / 1700)) : 0) - this.lean) * Math.min(1, dt * 10);
    this.bud = Math.max(0, this.bud - dt);
    this.stepTrees(dt, host);
    this.frame(host);
    for (let i = this.puffs.length - 1; i >= 0; i--) { const q = this.puffs[i]; q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.t >= q.for) this.puffs.splice(i, 1); }
    for (let i = this.chips.length - 1; i >= 0; i--) { const q = this.chips[i]; q.t += dt; q.vy += 900 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.t > 0.7) this.chips.splice(i, 1); }
    // (a stick worn at all smokes at its foot, the more the shorter it is)
    if (r.on && this.share < 0.95 && Math.floor(host.t * 9) !== Math.floor((host.t - dt) * 9)) this.puffs.push({ x: p.x + p.facing * 13, y: p.y - 6, vx: 0, vy: -46, r: 4 + 5 * (1 - this.share), t: 0, for: 0.7, dark: true });
  }
  private burst(x: number, y: number, n: number, dark: boolean) { for (let i = 0; i < n; i++) { const a = (i + 0.5) / n; this.puffs.push({ x: x + (a - 0.5) * 26, y: y - 4, vx: (a - 0.5) * 150, vy: -30 - 40 * a * (1 - a) * 4, r: 6 + (i % 3) * 2, t: 0, for: 0.34 + (i % 3) * 0.07, dark }); } }
  private plant(x: number, y: number, host: PieceHost) {
    this.grow(x, y, shareOf(this.run, this.hots), this.groundAt(x, y, host));
    host.player.vx = 0;
    this.near = 0;
    sound.playLog(); host.shake(0.16);
    this.burst(x, y, 6, true);
  }
  private grow(x: number, y: number, share: number, on?: readonly [number, number]) {
    const w = TREE.narrow + (TREE.wide - TREE.narrow) * share, h = this.hot.find((o) => x > o.x0 - 40 && x < o.x1 + 40 && Math.abs(o.y - y) < 12);
    // (clear of a wall the hot ground ends at: its whole crown)
    const at = h ? Math.max(h.x0 + w * 0.52, Math.min(h.x1 - w * 0.52, x)) : on ? Math.max(on[0] + ROOTS, Math.min(on[1] - ROOTS, x)) : x;
    const t: Tree = { x: at, y, share, t: 0, h: TREE.low + (TREE.high - TREE.low) * share, w, plat: null, on };
    this.trees.push(t);
  }
  /** deep on a crown: the tree shoots up a bit under him */
  private shoots(host: PieceHost) {
    const q = this.trees.find((o) => o.plat !== null && o.plat === host.standingOnId), pl = q && host.platforms.find((o) => o.id === q.plat);
    if (!q || !pl || q.h >= TREE.high) return;
    q.h = Math.min(TREE.high, q.h + TREE.shoots); pl.y = q.y - q.h;
    this.burst(host.player.x, pl.y, 3, false);
  }
  /** no ledge is left: the tree furthest behind lends its own */
  private farOff(q: Tree): number | undefined {
    const o = this.trees.filter((t) => t !== q && t.plat !== null).sort((a, b) => Math.abs(b.x - q.x) - Math.abs(a.x - q.x))[0], id = o?.plat;
    if (o) o.plat = null;
    return id ?? undefined;
  }
  private stepTrees(dt: number, host: PieceHost) {
    const p = host.player, r = this.run;
    for (const q of this.trees) {
      const was = q.t;
      q.t += dt;
      // (its shade is as wide as its crown is by now, and the shade is the hot ground's own: heatPiece.ts)
      { const [x0, x1] = this.shadeOf(q); host.heat?.()?.coolNow(x0, x1, q.y); }
      if (was < TREE.grows && q.t >= TREE.grows) {
        sound.playStoneHears();
        // (its crown is a step: one of the stage's spare ledges goes there)
        const spare = this.row.spares.find((id) => !this.trees.some((o) => o.plat === id)) ?? this.farOff(q), pl = host.platforms.find((o) => o.id === spare);
        if (pl) { q.plat = pl.id; pl.x = q.x - q.w * 0.5; pl.width = q.w; /* (all of it: beside a wall a gap at its end was a hole he bounced in for good) */ pl.y = q.y - q.h; pl.broken = false; }
      }
    }
    // a whole stick off a tree he stands under, or off the stand
    // (on foot he takes a breath over it; bouncing by, or flying past with none, he has it in passing, and comes down on it)
    const flies = !p.grounded && !r.has && !p.climbing && !p.hanging && !p.isVineSwinging, by = r.on || flies ? 140 : 12, at = (x: number, y: number, reach: number = TREE.reach) => Math.abs(x - p.x) < reach && y - p.y < by && y - p.y > -12;
    const src = this.splash < 0 && (p.grounded || r.on || flies) ? (this.trees.find((q) => (q.t >= TREE.grows || !r.has) && (at(q.x, q.y, q.w * 0.52 + 14) || (p.grounded && host.standingOnId === q.plat))) ?? this.row.stands?.find((q) => at(q.x, q.y))) : undefined;
    // (a stand or a tree he passes is the place he comes back to, whole stick or not: he was sent back over two rocks to the last one he had needed; ENG-BOTS2)
    if (src && !('t' in src && (src as Tree).t < TREE.grows)) this.cool = { x: src.x, y: src.y };
    this.near = src && (!r.has || r.left < this.hots) ? this.near + dt : 0;
    // (who jumps or walks off as he plants one never goes without: he snaps it off the tree as it shoots up)
    if (!src || this.near < (r.on || flies ? dt : (src as Partial<Tree>).t! < TREE.grows ? TREE.snapsNew : TREE.snaps)) return;
    this.near = 0; r.has = true; r.left = this.hots; if (!r.on) r.pull = false;
    if (flies) { r.on = true; r.touch = 0; r.air = 0; }
    this.cool = { x: src.x, y: src.y };
    const l = this.row.look;
    if (l && !this.looked && !r.on && src.x > l.x0 && src.x < l.x1) this.lookIn = 1.1;
    sound.playVineGrab();
    this.log.push({ t: host.t, what: 'takes', x: p.x, y: p.y, n: r.left });
  }
  /** a long way up, and down: the picture holds him and the belly he can come down on next (or the basin), so he can choose where */
  private frame(host: PieceHost) {
    const p = host.player;
    // (before a low rock, while he still decides: the rock over her, and that it goes on, are in the picture. Upright only its edge was; the lead, 12-28)
    const low = this.row.roofs?.find((q) => q.low && p.x > q.x0 - 340 && p.x < q.x0 + 60 && p.y > q.y && p.y < q.y + 500);
    if (low && (p.grounded || this.run.on)) { BOX.x0 = p.x - 60; BOX.x1 = Math.max(p.x + 60, Math.min(low.x0 + 190, p.x + 390)); BOX.y0 = Math.min(p.y - 110, low.y - 30); BOX.y1 = Math.max(p.y, low.y + 240) + 24; host.frame(BOX); }
    // (under it, at the wall: she who is on her way to him is in the picture)
    if (this.run.on || p.grounded) this.row.bellies?.forEach((q, i) => { const o = this.big[i], w = q.rolls; if (!w || (q.size ?? 1) >= 1 || o.snug || p.x < w[0] || p.x > w[1] + 90 || Math.abs(p.y - q.y) > 260 || o.x > p.x) return; BOX.x0 = Math.max(o.x - 70, p.x - 330); BOX.x1 = p.x + 46; BOX.y0 = p.y - 150; BOX.y1 = q.y + 20; host.frame(BOX); });
    // (and from a high edge: who lies down there is in the picture before he goes)
    const deep = !this.aloft && this.splash < 0 && this.row.bellies?.find((o) => !o.size && o.x > p.x && o.x < p.x + 460 && o.y > p.y + 230 && o.y < p.y + 700);
    if (deep) { BOX.x0 = p.x - 60; BOX.x1 = deep.x + 70; BOX.y0 = p.y - 90; BOX.y1 = deep.y + 20; host.frame(BOX); host.focus(BOX); }
    if (p.grounded || !(p.vy < -760 || this.aloft)) { this.aloft = this.aloft && !p.grounded; return; }
    this.aloft = true;
    const w = this.row.basin, q = this.row.bellies?.find((o) => !o.size && o.x > p.x - 50 && o.x < p.x + 480 && o.y > p.y) ?? (w && w.x > p.x - 100 && w.x < p.x + 620 && w.y > p.y ? w : undefined);
    if (!q) return;
    BOX.x0 = p.x - 60; BOX.x1 = Math.max(p.x + 60, q.x + 70); BOX.y0 = p.y - 90; BOX.y1 = q.y + 20;
    host.frame(BOX);
    host.focus(BOX);
  }
  /** a belly throws him, on the stick or off it: oof */
  /** who has a tree beside him rolls into its shade (stick.ts SHADE); and one who is walked past opens an eye */
  private intoShade(dt: number, host: PieceHost) {
    const rows = this.row.bellies, p = host.player;
    const l = this.row.look;
    if (this.lookIn > 0 && l) {
      const rolls = this.big.some((o) => o.t >= 0 && !o.snug);
      this.lookIn = rolls ? 1 : this.lookIn - dt;
      if (this.run.on || p.x < l.x0 - 60 || p.x > l.x1) this.lookIn = 0;
      else if (this.lookIn <= 0 && p.grounded) { this.looked = true; host.travel?.({ path: [l.to], go: 0.7, hold: 0.7, back: 0.6 }); }
    }
    if (!rows) return;
    for (const q of this.trees) if (q.t >= TREE.grows + SHADE.waits && !q.asked) {
      q.asked = true;
      let i = -1;
      this.big.forEach((o, k) => { const d = Math.abs(o.x - q.x); if (rows[k].helped === undefined && !rows[k].breath && o.t < 0 && !(this.friend && k === rows.length - 1) && Math.abs(rows[k].y - q.y) < 12 && d < SHADE.near && (i < 0 || d < Math.abs(this.big[i].x - q.x))) i = k; });
      if (i < 0) continue;
      const o = this.big[i], h = this.hot.find((z) => o.x > z.x0 && o.x < z.x1 && Math.abs(z.y - rows[i].y) < 12), half = (BELLY.body / 2) * (rows[i].size ?? 1), to = q.x + Math.sign(o.x - q.x) * SHADE.off;
      o.from = o.x; o.to = h ? Math.max(h.x0 + half, Math.min(h.x1 - half, to)) : to; o.t = 0; o.eye = 0;
      this.log.push({ t: host.t, what: 'shade', x: o.x, y: rows[i].y, n: i });
      sound.playLog();
    }
    this.big.forEach((o, i) => {
      o.eye = Math.max(0, o.eye - dt);
      this.seeks(o, i, dt, host);
      if (p.grounded && !this.run.on && !o.snug && o.t < 0 && Math.abs(p.x - o.x) < 130 * (rows[i].size ?? 1) && Math.abs(p.y - rows[i].y) < 12) o.eye = 0.5;
      if (o.t < 0 || o.snug) return;
      const pl = host.platforms.find((z) => z.id === this.row.bellyIds[i]), over = o.for ?? Math.max(0.45, Math.abs(o.to - o.from) / SHADE.pace);
      o.t += dt;
      const u = Math.min(1, o.t / over), s = u * u * (3 - 2 * u);
      o.x = o.from + (o.to - o.from) * s;
      // (he who planted it sees who it was for)
      if (Math.abs(p.x - o.x) < 460) { BOX.x0 = Math.min(p.x, o.x) - 100; BOX.x1 = Math.max(p.x, o.x) + 100; BOX.y0 = p.y - 120; BOX.y1 = rows[i].y + 20; host.frame(BOX); }
      if (pl) { pl.broken = u < 1; if (u >= 1) { const b = bodyOf({ ...rows[i], x: o.x }, this.hot); pl.x = b.x; pl.width = b.width; } }
      if (u >= 1 && o.seek === 1) { o.seek = 2; o.t = -1; o.from = o.to = o.x; const w = rows[i].rolls; if (w && o.x >= w[1] - 1) { o.snug = true; sound.playGlide(1); } return; }
      if (u >= 1) { o.snug = true; this.burst(o.x, rows[i].y, 4, false); sound.playGlide(1); }
    });
  }
  /** she who looks for shade (stick.ts BellyRow.seeks): there she lies at the edge of the bare earth, one eye on it, pants, and now and then shifts about */
  private seeks(o: StickPiece['big'][number], i: number, dt: number, host: PieceHost) {
    const q = this.row.bellies![i], p = host.player;
    if (q.seeks === undefined || o.snug || o.t >= 0) return;
    if (!o.seek) { if (Math.abs(p.x - q.seeks) < SEEK.sees) { o.seek = 1; o.from = o.x; o.to = q.seeks; o.t = 0; sound.playLog(); } return; }
    const was = o.seek; o.seek += dt; o.eye = 0.2;
    if (Math.floor(o.seek / SEEK.pants) !== Math.floor(was / SEEK.pants)) for (let k = 0; k < 2; k++) this.puffs.push({ x: o.x + this.heads[i] * 58, y: q.y - 34 - k * 6, vx: this.heads[i] * 22, vy: -30 - 10 * k, r: 4 + k, t: 0, for: 0.7, dark: false });
    o.x = o.to + SEEK.shifts * Math.max(0, Math.sin((o.seek - 2) * SEEK.often)) * Math.sin((o.seek - 2) * 17);
  }
  /** how far round he is as he rolls: once over, the way he goes */
  private turnOf(o: { from: number; to: number; x: number; t: number; snug: boolean; stir?: number }): number { const s = this.now - (o.stir ?? -9); return !o.snug && o.t < 0 && s < STIRS.s ? STIRS.by * Math.sin((s / STIRS.s) * Math.PI * 4) * Math.sin((s / STIRS.s) * Math.PI) : o.t < 0 || o.snug || o.to === o.from ? 0 : Math.sign(o.to - o.from) * Math.PI * 2 * ((o.x - o.from) / (o.to - o.from)); }
  /** those who sleep breathe: their ledge goes up and down with them; and whoever is only there when he was helped is there now or not */
  private breathe(dt: number, host: PieceHost) {
    this.row.bellies?.forEach((q, i) => {
      if (q.helped !== undefined) { const pl = host.platforms.find((o) => o.id === this.row.bellyIds[i]); if (pl) pl.broken = !this.big[q.helped].snug; return; }
      if (q.flings) {
        // (a deep breath as he comes; it is out as he is thrown)
        const o = this.big[i], near = Math.abs(host.player.x - o.x) < DEEP.sees && host.player.y < q.y + 20 && host.player.y > q.y - 1500, out = host.t - (this.blown[i] ?? -9) < 0.5, a = this.air[i] ?? 0;
        this.air[i] = out ? Math.max(0, a - dt / 0.2) : Math.max(0, Math.min(1, a + (near ? dt / DEEP.takes : -dt / 1.5)));
        if (near && o.t < 0 && !o.snug) { o.eye = Math.max(o.eye, 0.3); if (q.kicks && this.now - (o.stir ?? -9) > STIRS.s) o.stir = this.now; }
        return;
      }
      if (!q.breath) return;
      const a = Math.max(airOf(q.breath, host.t), host.t - (this.step2[i] ?? -9) < 0.35 ? 1 : 0, gaspOf(host.t - (this.gasp[i] ?? -9))), was = this.air[i], pl = host.platforms.find((o) => o.id === this.row.bellyIds[i]);
      this.air[i] = a;
      if (pl) pl.y = q.y - BELLY.h * (q.size ?? 1) * (FULL.low + (FULL.high - FULL.low) * a);
      // (what he lets go of is seen at his nose)
      if (was >= 1 && a < 1) for (let k = 0; k < 3; k++) this.puffs.push({ x: q.x + this.heads[i] * 112, y: q.y - 58 - k * 7, vx: this.heads[i] * 26, vy: -34 - 12 * k, r: 6 + 2 * k, t: 0, for: 0.9, dark: false });
    });
  }
  /** a low roof (StickRow.roofs): who sits too high knocks his head, is thrown back a little, and comes down on his stick again: so it wears, and in the end he fits */
  private bonkV = 0;
  /** the low rock over him here */
  private rockOver(x: number, y: number) { return this.row.roofs?.find((q) => x + 19 > q.x0 && x - 19 < q.x1 && y > q.y && y < q.y + 700); }
  /** the ground he stood on last */
  private floorY = 0;
  /** how small he makes himself under a low rock (0..1) */
  private small = 0;
  /** he pushed himself up, and has not been down since */
  private pushedUp = false;
  /**
   * A PUSH UNDER A LOW ROCK (the lead, 12-28: the second answer, "don't pull"): his head hits the stone, he is off his stick, comes down, sits there and looks round; on Normal the stick is broken and he goes back for another by himself
   * (HOME). No heart. `sends`: he does; on the first rock (StickRow.roofs mild) he only sits and gets up again
   */
  private daze: { t: number; sends: boolean } | null = null;
  readonly bumps: Array<{ t: number; x: number; sends: boolean }> = [];
  private knocked(host: PieceHost, sends: boolean) {
    const p = host.player, r = this.run;
    this.bumps.push({ t: host.t, x: p.x, sends }); this.log.push({ t: host.t, what: 'knocked', x: p.x, y: p.y, n: this.bumps.length });
    r.on = r.pull = false; r.touch = 0; this.was = false; this.daze = { t: 0, sends };
    if (sends) { r.has = false; for (const k of [-1, 0, 1]) this.chip(p.x + 12 * k, p.y - 30, 95 * k + 10, -60 - 40 * Math.abs(k)); sound.playLog(); }
    host.shake(0.3);
  }
  private dazed(dt: number, host: PieceHost) {
    const d = this.daze, p = host.player; if (!d) return;
    host.heat?.()?.coolHim(); p.vx = 0;
    // (off the stone he comes down a little way back, never up on the ledge he was after)
    if (!p.grounded) { const back = this.rockOver(p.x + 30, p.y); if (host.t - this.bonk < 0.3 && back) p.x = Math.min(p.x, Math.max(p.x - 130 * dt, back.x1 - 16)); return; }
    if (!d.t) { sound.playLand(0.5); if (d.sends) this.calls(p.x); }
    // (his back to the way he will go: he looks over his shoulder)
    if (d.sends && this.cool) p.facing = this.cool.x < p.x ? 1 : -1;
    d.t += dt;
    if (d.t < (d.sends ? KNOCK.sits : KNOCK.mild)) return;
    this.daze = null; if (d.sends && this.cool) this.goesHome((this.cool = this.passed(p, this.cool)), host);
  }
  /** how long the little one under each low rock has lain still since he is there (s) */
  private readonly nap: number[] = [];
  /**
   * SHE SETS OUT AS HE COMES UNDER THE ROCK (the lead, 12-28: an ordinary hand stood at the wall a second, pulled, and was knocked for good; nothing told it to wait), in short rolls, so that he sees her on her way all the time, and is at the wall
   * about two seconds after him. What she has rolled she keeps. Each landing on her is one roll more (`enough`)
   */
  private sheComes(dt: number, host: PieceHost) {
    const p = host.player;
    this.row.bellies?.forEach((q, i) => {
      const o = this.big[i], w = q.rolls;
      if (q.rides && o.t < 0 && this.rockOver(p.x, p.y) && Math.abs(p.x - o.x) < RIDES.wakes && Math.abs(p.y - q.y) < 260) { o.woke ??= this.now; o.eye = Math.max(o.eye, 0.3); if (this.now - (o.stir ?? -9) > STIRS.s) o.stir = this.now; }
      if (!w || (q.size ?? 1) >= 1) return;
      const under = !this.daze && !this.home && !!this.rockOver(p.x, p.y) && p.x > w[0] - 700 && p.x < w[1] + 90 && Math.abs(p.y - q.y) < 260;
      // (from the moment he is under it something moves there: she rocks on her back, an eye open, till she sets out, and after each roll)
      if (under && o.t < 0 && o.x < w[1] - 2) { o.eye = Math.max(o.eye, 0.3); if (this.now - (o.stir ?? -9) > STIRS.s) o.stir = this.now; }
      const here = !this.daze && !this.home && !!this.rockOver(p.x, p.y) && p.x > w[0] - 130 && p.x < w[1] + 90 && Math.abs(p.y - q.y) < 260;
      if (!here || o.t >= 0) { this.nap[i] = here ? 0 : COMES.rests - COMES.first; return; }
      if (o.x < w[1] - 2 && (this.nap[i] = (this.nap[i] ?? COMES.rests - COMES.first) + dt) >= COMES.rests) { this.go(o, Math.min(w[1], o.x + COMES.rolls)); o.for = COMES.takes; }
    });
  }
  /** the cool parts of the ground under a low rock, once for each */
  private readonly coolOf = new Map<object, ReadonlyArray<readonly [number, number]>>();
  private coolUnder(q: { x0: number; x1: number; y: number }): ReadonlyArray<readonly [number, number]> {
    let out = this.coolOf.get(q); if (out) return out;
    const cool: Array<readonly [number, number]> = []; let x = q.x0;
    for (const h of this.hot.filter((o) => o.x1 > q.x0 && o.x0 < q.x1 && o.y > q.y && o.y < q.y + 400).sort((a, b) => a.x0 - b.x0)) { if (h.x0 - x > 30) cool.push([x, h.x0]); x = Math.max(x, h.x1); }
    if (q.x1 - x > 30) cool.push([x, q.x1]);
    this.coolOf.set(q, (out = cool)); return out;
  }
  /** the one who is awake (stick.ts BellyRow.rides) goes where he will come down, and is there just before him. `rise`: he was thrown this high from `y` */
  private rides(host: PieceHost, y: number, rise: number) {
    const p = host.player;
    this.row.bellies?.forEach((q, i) => {
      const w = q.rides, o = this.big[i]; if (!w || o.t >= 0 || !(this.now - (o.woke ?? Infinity) >= RIDES.seen) || Math.abs(p.x - o.x) > RIDES.sees || y > q.y + 12 || y < q.y - 90) return;
      const s = Math.sqrt((2 * rise) / PHYS.gravUp) + Math.sqrt((2 * Math.max(0, rise + q.y - BELLY.h * (q.size ?? 1) - y)) / PHYS.gravDown), at = p.x + p.vx * s, to = Math.max(w[0], Math.min(w[1], at));
      if (Math.abs(to - o.x) < 20 || at < w[0] - 40) return;
      this.go(o, to); o.for = Math.max(0.3, s - RIDES.first);
    });
  }
  /** knocked under her rock: she rolls on while he sits there, and he is told so; the second time she goes to the wall at once and waits there for him. Nobody is asked for the same wait twice */
  private calls(x: number) {
    this.row.bellies?.forEach((q, i) => {
      const o = this.big[i], w = q.rolls; if (!w || (q.size ?? 1) >= 1 || x < w[0] - 260 || x > w[1] + 260 || o.x > w[1] - 2) return;
      const again = this.bumps.filter((b) => b.sends && b.x > w[0] - 260 && b.x < w[1] + 260).length > 1;
      this.waitAt = this.now; this.waitFor = i; if (o.t >= 0 && !again) return;
      o.snug = false; this.go(o, again ? w[1] : Math.min(w[1], o.x + COMES.rolls)); o.for = again ? undefined : COMES.takes;
    });
  }
  /** laughed off sideways: so fast (px/s), till he is down again */
  private kick: { v: number; y: number } | null = null;
  /** those who fling him (stick.ts BellyRow.flings): when last */
  private readonly blown: number[] = [];
  private roof(host: PieceHost) {
    if (this.kick) { if (host.player.grounded || this.splash >= 0) this.kick = null; else host.player.vx = this.kick.v; }
    const p = host.player, was = this.wasX; this.wasX = p.x;
    // (from a little before it on: he sees it)
    const low = !this.pushedUp && !!this.row.roofs?.some((q) => q.low && p.x > q.x0 - 90 && p.x < q.x1 + 40 && p.y > q.y && p.y < q.y + 700);
    this.small += ((low ? 1 : 0) - this.small) * 0.35;
    if (p.grounded && !this.run.on) this.pushedUp = false;
    if (!this.run.on || p.grounded) return;
    // (thrown back: for a moment his thumb does not count)
    if (host.t - this.bonk < 0.3) p.vx = this.bonkV;
    const top = p.y - pegUp(this.share) - HEAD + LOW.duck * this.small;
    for (const q of this.row.roofs ?? []) {
      if (p.x + 19 <= q.x0 || p.x - 19 >= q.x1 || top >= q.y || p.y < q.y) continue;
      const out = !(was + 19 > q.x0 && was - 19 < q.x1), hit = host.t - this.bonk > 0.3;
      if (out) { p.x = was + 19 <= q.x0 ? q.x0 - 19 : q.x1 + 19; this.bonkV = p.vx = was + 19 <= q.x0 ? -150 : 150; if (p.vy < 0) p.vy = 0; }
      else if (p.vy < 0) { p.vy = 140; this.bonkV = -170 * (Math.sign(p.x - was) || p.facing); }
      else continue;
      this.wasX = p.x;
      if (this.pushedUp && !out && !this.easy) { this.bonk = host.t; sound.playKnock(); this.burst(p.x, q.y + 4, 7, false); p.vx = 0; p.vy = 170; p.x = this.wasX = Math.min(p.x, q.x1 - 4); /* (clear of the ledge beside it: its edge caught him) */ this.bonkV = 0; this.pushedUp = false; this.knocked(host, !q.mild); return; }
      if (hit) { this.bonk = host.t; sound.playKnock(); host.shake(0.12); this.burst(p.x, q.y + 4, 4, false); this.log.push({ t: host.t, what: 'bonk', x: p.x, y: p.y, n: this.run.left }); }
    }
  }
  private belly(dt: number, host: PieceHost) {
    const p = host.player, r = this.run;
    // (how far he falls: from the highest he was since he left the ground)
    if (!p.grounded) this.top = Math.min(this.top, p.y);
    const fall = p.y - this.top, i = p.grounded ? this.row.bellyIds.indexOf(host.standingOnId ?? -1) : -1;
    if (p.grounded) { this.top = p.y; if (i < 0) this.thrown = false; }
    if (i < 0 || this.daze || this.home || (this.friend && i === this.row.bellyIds.length - 1)) return; // (who has knocked his head comes down on her and sits there)
    this.oof[i] = host.t; if (this.big[i].t < 0 && !this.big[i].snug) this.big[i].eye = 0.6;
    const size = this.row.bellies?.[i]?.size ?? 1, joins = !!this.row.bellies?.[i]?.breath?.joins && ((this.same.i === i && this.same.n >= JOINS) || (Math.abs(this.stay.x - this.big[i].x) < NESTLE.pair && this.stay.n >= ENOUGH2)), tight = !!this.row.bellies?.[i]?.rolls && this.big[i].snug && size >= 1, mid = joins || tight || /* (after the deep breath all of her throws) */ gaspOf(host.t - (this.gasp[i] ?? -9)) >= FULL.throws || Math.abs(p.x - this.big[i].x) <= (BELLY.w / 2) * size + 12;
    if (joins) { this.air[i] = 1; this.step2[i] = host.t; }
    const own = this.row.bellies?.[i], full = !!own?.flings || (mid && this.air[i] >= FULL.throws), pushed = r.on && r.pull ? BELLY.pulled : 0, under = this.rockOver(p.x, p.y), rock = pushed && !this.easy ? under : undefined, rise = own?.flings ?? (!pushed && under?.low && size < 1 ? LOW.off : Math.max(rock ? p.y - rock.y - HEAD - pegUp(this.share) + 20 : 0, pushed + (tight ? BELLY.tight : full ? bellyRise(fall, size, own?.breath ? own.breath.gives ?? BELLY.breathes :  BELLY.gives) : BELLY.small * size)));
    if (pushed && this.own) this.well = host.t;
    this.pushedUp = pushed > 0;
    this.enough(i, full, host);
    if (own?.breath?.again && (!full || host.t - (this.gasp[i] ?? -9) < 3)) /* (and they keep to it as long as he bounces) */ this.row.bellies!.forEach((q, k) => { if (q.breath?.again && q.y === own.y && Math.abs(this.big[k].x - this.big[i].x) < NESTLE.pair) this.gasp[k] = host.t; });
    host.toss?.(speedFor(rise, PHYS.gravUp, dt));
    this.kick = null; // (he has come down)
    if (own?.flings) { this.blown[i] = host.t; this.burst(this.big[i].x, own.y, 9, false); if (own.kicks) { this.kick = { v: own.kicks, y: p.y }; const o = this.big[i]; this.go(o, o.x < own.x - 10 ? own.x : own.x - 60); o.for = 0.7; } }
    if (under?.low) this.rides(host, p.y, rise);
    r.touch = 0; r.pull = false; r.air = 0;
    sound.playBounce(); host.shake(0.16 + 0.2 * Math.max(0, rise - BELLY.rise) / (BELLY.most - BELLY.rise));
    this.log.push({ t: host.t, what: full ? 'belly' : 'paws', x: p.x, y: p.y, n: Math.round(rise) });
  }
  /** how often he has come down on the same one, and nowhere else between */
  private same = { i: -1, n: 0 };
  private stay = { x: 0, n: 0 };
  /** a belly threw him: till he is down again somewhere else no leaf opens (a thumb left on the glass made each flight twice as long, and he was never in step) */
  private thrown = false;
  /** ... who breathes with him since then */
  private readonly step2: number[] = [];
  /** (each wall for itself: added up over the level, the one on the stairs rolled off at his first touch, and he fell between the two for 50 s; 12-28) */
  private atWall = { i: -1, n: 0 };
  private fellBetween = 0;
  /** somebody came down on him empty (stick.ts GASP): when */
  private readonly gasp: number[] = [];
  /** in the gap between two who breathe, for the second time: the first rolls up to the second (stick.ts NESTLE; the late hand stood half a minute at the pair on the stairs, 12-27) */
  private between(x: number, y: number) {
    const rows = this.row.bellies ?? [], i = rows.findIndex((q, k) => q.breath?.joins && rows[k + 1]?.breath?.joins && Math.abs(q.y - y) < 12 && rows[k + 1].y === q.y && x > this.big[k].x && x < this.big[k + 1].x && this.big[k + 1].x - this.big[k].x < NESTLE.pair);
    if (i < 0 || this.big[i].t >= 0 || this.big[i + 1].x - this.big[i].x <= NESTLE.near + 4 || ++this.fellBetween < NESTLE.misses) return;
    this.fellBetween = 0; this.go(this.big[i], this.big[i + 1].x - NESTLE.near);
  }
  private go(o: StickPiece['big'][number], to: number) { o.seek = 1; o.for = undefined; o.from = o.x; o.to = to; o.t = 0; o.eye = 0.9; sound.playLog(); }
  /** he comes down on the ground there: is he waiting at the wall for somebody? */
  private waits(host: PieceHost) {
    const p = host.player, to = (q: StickLaid['bellies'] extends ReadonlyArray<infer B> | undefined ? B : never) => q.rolls?.[1] ?? q.comes, i = this.row.bellies?.findIndex((q) => { const x = to(q); return x !== undefined && (q.size ?? 1) >= 1 && Math.abs(q.y - p.y) < 60 && p.x > x - 100 && p.x < x + 140; }) ?? -1, o = this.big[i], x = i < 0 ? 0 : to(this.row.bellies![i])!;
    if (!o || o.snug || o.t >= 0 || Math.abs(o.x - x) < 2 || p.x < o.x + 72) return;
    if (this.atWall.i !== i) this.atWall = { i, n: 0 };
    if (++this.atWall.n >= ROLLS.comes) { this.atWall.n = 0; this.go(o, x); }
  }
  private enough(i: number, full: boolean, host: PieceHost) {
    this.waits(host);
    const way = this.row.bellies![i].rolls, him = this.big[i];
    if (way) { if (full && him.t < 0 && !him.snug) this.go(him, Math.min(way[1], him.x + ROLLS.step)); return; }
    this.same = this.same.i === i ? { i, n: this.same.n + 1 } : { i, n: 1 };
    this.stay = Math.abs(this.stay.x - this.big[i].x) < NESTLE.pair ? { x: this.stay.x, n: this.stay.n + 1 } : { x: this.big[i].x, n: 1 };
    this.thrown = true;
    const q = this.row.bellies![i], o = this.big[i];
    if (q.yields === undefined || this.same.n < ENOUGH || (o.t >= 0 && !o.snug)) return;
    // (she sleeps in the shade of a tree on the very earth he needs, and he only bounces on her: half her length back from the wall; the lead, 12-27: a hand stood there 165 s)
    if (o.snug && o.x > q.yields) { this.same.n = 0; o.snug = false; this.go(o, Math.max(q.yields, o.x - BELLY.body / 2)); return; }
    if (o.snug || o.seek) return;
    this.go(o, q.yields);
  }
  /** the last one comes in too (stick.ts FRIEND) */
  private comes(dt: number, host: PieceHost) {
    const b = this.row.basin, n = (this.row.bellies?.length ?? 0) - 1, p = host.player;
    if (!b || n < 0 || this.splash < 0) return;
    const home = this.row.bellies![n], id = this.row.bellyIds[n], pl = host.platforms.find((q) => q.id === id), edge = this.hot.find((o) => home.x > o.x0 && home.x < o.x1 && Math.abs(o.y - home.y) < 12)?.x1 ?? home.x;
    if (!pl || b.x - home.x > 700) return;
    const was = this.friend, f = (this.friend = friendAt(host.t - this.splash, home, edge, b)), on = f.in && p.grounded && host.standingOnId === id;
    // (both of them whole in the picture from the moment he lets himself go, his face too)
    if ((f.in || f.turn > 0) && (this.exitHolds() || Math.abs(p.x - b.x) < 230)) { BOX.x0 = Math.min(p.x, f.x + this.drift) - 130; BOX.x1 = Math.max(p.x + 40, f.x + this.drift + 150); BOX.y0 = Math.min(p.y - 110, f.y - 90); BOX.y1 = b.y + 30; host.frame(BOX); host.focus(BOX); }
    if (!f.in) { if (f.turn > 0) pl.broken = true; if (was && !was.turn && f.turn > 0) sound.playLog(); return; }
    if (this.hiss2 < 0) { this.hiss2 = host.t; pl.broken = false; pl.y = b.y - FRIEND.belly; sound.playSplash(2); host.shake(0.2); this.burst(f.x, b.y - 8, 9, false); this.log.push({ t: host.t, what: 'friend', x: f.x, y: b.y }); }
    const go = on ? Math.min(FRIEND.drift * dt, FRIEND.to - FRIEND.at - this.drift) : 0;
    this.drift += go; f.x += this.drift;
    if (on) p.x += go;
    pl.x = f.x - BELLY.w / 2; pl.width = BELLY.w;
  }
  /** on foot he does not walk through who lies there: big paws lift him up on that belly (off the hot ground, too) */
  private pawed(host: PieceHost) {
    const p = host.player;
    if (!p.grounded || this.run.on || this.splash >= 0 || this.row.bellyIds.includes(host.standingOnId ?? -1)) return;
    const i = this.big.findIndex((o, k) => { const q = this.row.bellies![k]; return !o.snug && o.t < 0 && q.helped === undefined && Math.abs(o.x - p.x) < (BELLY.body / 2 - 14) * (q.size ?? 1) && Math.abs(q.y - p.y) < 8; });
    if (i < 0) return;
    this.oof[i] = host.t;
    host.toss?.(speedFor(BELLY.small, PHYS.gravUp, 1 / 30));
    sound.playBounce();
    this.log.push({ t: host.t, what: 'paws', x: p.x, y: p.y, n: BELLY.small });
  }
  /** a stick in his hands and he only pushes against a wall: after a while he hops onto it by himself, and so sees how */
  private pushed = 0;
  /** nothing in his hands, and he pushes against a wall (sticks up there, none down here): so long (s), and he goes back for one himself. On cool stone nothing else ever took him from there */
  private bare = 0;
  private bareX = NaN;
  private shows(dt: number, host: PieceHost) {
    const q = host.player;
    if (this.run.has || this.sits || this.home || this.splash >= 0 || !this.cool || !(Math.abs(q.x - this.bareX) <= 40)) { this.bare = 0; this.bareX = q.x; } else if (host.steer) this.bare += dt; // (hops on the spot in between count on)
    if (this.bare > HOME.bare && this.cool && q.grounded && Math.abs(q.x - this.cool.x) > 200) { this.bare = 0; this.goesHome((this.cool = this.passed(q, this.cool)), host); return; }
    const p = host.player, pushes = p.grounded && this.run.has && !this.run.on && !this.sits && !host.oldPush?.() && !!host.steer && Math.abs(p.vx) < 20;
    this.pushed = pushes ? this.pushed + dt : 0;
    if (this.pushed > SHOWS) { this.pushed = 0; host.toss?.(speedFor(HOP, PHYS.gravUp, dt)); this.was = true; }
  }
  /** at the pool's end the card waits till who comes in after him is in, and the two of them have had a moment of it; a tap ends it */
  private door = false;
  exit() { this.door = true; }
  skip() { this.door = false; }
  exitHolds(): boolean { return this.door && this.splash >= 0 && !!this.row.basin && this.now - this.splash < BATH; }
  private feet(dt: number, host: PieceHost) {
    const p = host.player, b = this.row.basin, door = host.heat?.();
    if (b && this.splash < 0 && p.grounded && Math.abs(p.x - b.x) < BASIN / 2 && Math.abs(p.y - b.y) < 14) { this.splash = host.t; sound.playSplash(2); this.burst(b.x, b.y - 8, 9, false); this.log.push({ t: host.t, what: 'hiss', x: p.x, y: p.y }); if (this.run.has) { p.vx = 0; this.run.on = this.run.has = false; this.last = { x: b.x + 236, y: b.y }; sound.playLog(); } }
    // (in the water he wades: so he is still there when somebody comes in after him)
    if (b && this.splash >= 0 && p.grounded && Math.abs(p.x - b.x) < BASIN / 2 + 10 && Math.abs(p.y - b.y) < 20) p.vx = Math.max(-WADES, Math.min(WADES, p.vx));
    if (this.run.on || this.home) door?.coolHim();
    if ((!this.run.has || this.sat > 0) && this.cool) door?.turns(this.cool.x < p.x ? -1 : 1);
    if (this.home || this.daze) { this.sits = false; return; }
    this.pawed(host);
    const hot = p.grounded && !this.run.on && this.hotAt(host, p.x, p.y), lands = hot && !this.stood;
    this.stood = p.grounded;
    // (who comes back to a flag where no sticks stand before the next hot ground has one in his hands: the game shut and opened again, on this phone or the next)
    if (!this.cool && p.grounded && !this.run.has && this.row.stands?.some((q) => q.x < p.x - 200)) { const h = this.hot.reduce((n, q) => (q.x1 > p.x ? Math.min(n, q.x0) : n), Infinity); if (!this.row.stands.some((q) => q.x > p.x - 200 && q.x < Math.max(h, p.x) && Math.abs(q.y - p.y) < 20)) { this.run.has = true; this.run.left = this.hots; } }
    this.cool ??= p.grounded ? { x: p.x, y: p.y } : null;
    if (hot) door?.warmHim((lands ? FEET.lands : 0) + dt * FEET.stands);
    const sat = this.sits; this.sits = !!door?.sits;
    // (a thumb that stayed on the glass while he fanned himself counts as soon as he is up: he hops onto his stick)
    this.shows(dt, host);
    this.up = sat && !this.sits ? 0.12 : this.sits ? 0 : this.up - dt;
    // (put back, with the old thumb still down: he stands, and is told to lift it. He hopped on the spot at the canes for 51 s, for no push counted, and as he moved the word never came; READ-1)
    if (host.oldPush?.()) this.up = 0;
    if (this.up > 0 && this.run.has && !this.run.on && this.held && p.grounded) { this.up = 0; host.toss?.(speedFor(HOP, PHYS.gravUp, dt)); this.was = true; return; }
    // (with a stick in his hands he gets up and goes on; but who sits down a second time and nothing cooled him between is put back as well)
    if (p.grounded && !hot) this.sat = 0;
    if (sat && !this.sits) this.sat++;
    if (!sat || this.sits || (this.run.has && this.sat < 2) || !this.cool || !hot || this.shadeAt(p.x, p.y) || !p.grounded) return; // (whoever sits on one of them, or has come to cool ground, is safe: he was put back 0.16 s after he had his own color again; READ-1)
    this.sat = 0;
    this.misses = Math.abs(p.x - this.redX) < FEET.place ? this.misses + 1 : 1; this.redX = p.x;
    this.log.push({ t: host.t, what: 'red', x: p.x, y: p.y, n: this.misses });
    // (twice at one place: an old root in the next soft earth sprouts by itself. And who ran by soft earth with a stump in his hands, his last sticks far behind: the root is in the earth he passed, and he
    //  goes back no further than there. So he learns what it was for; the lead, 12-28)
    let c = (this.cool = this.passed(p, this.cool));
    const bare = (q: { x0: number; x1: number }) => !this.trees.some((t) => t.x > q.x0 - 10 && t.x < q.x1 + 10), passed = Math.abs(p.x - c.x) > FEET.far ? this.row.soft.filter((q) => q.x0 > c.x && q.x0 < p.x && bare(q)).sort((q, w) => w.x0 - q.x0)[0] : undefined;
    const bed = passed ?? (this.misses >= FEET.helpAfter ? this.row.soft.find((q) => q.x1 > c.x && q.x0 < p.x + FEET.far && bare(q)) : undefined);
    if (bed) { this.misses = 0; this.redX = NaN; this.grow((bed.x0 + bed.x1) / 2, bed.y, 0.5); }
    if (passed) c = { x: (passed.x0 + passed.x1) / 2, y: passed.y };
    this.run.on = false; this.up = 0;
    this.goesHome(c, host);
  }
  /** without a stick he goes back for one himself (stick.ts HOME) */
  private home: { path: HomeHop[]; pace: number; t: number; /** something stands in the way: the picture closes on him then (s) */ cut: number; y: number; to: { x: number; y: number } } | null = null;
  /** the last canes he came by, taken or not: there he goes back to, never past them (READ-1, 12-28: over the near ones and their flag to those before) */
  private passed(p: { x: number; y: number }, c: { x: number; y: number }): { x: number; y: number } {
    for (const q of this.row.stands ?? []) if (c.x < p.x && q.x > c.x && q.x < p.x - HOME.least) c = q;
    return c;
  }
  private goesHome(c: { x: number; y: number }, host: PieceHost) {
    const p = host.player, floors = host.platforms.filter((o) => o.height > 100 && !o.broken).map((o) => ({ x0: o.x, x1: o.x + o.width, y: o.y })), all = wayHome(p.x, p.y, c.x, c.y, floors);
    if (Math.abs(c.x - p.x) < HOME.least && all) return;
    // (as far as the wall in his way, or a short run toward it)
    let to = p.x; const way = Math.sign(c.x - p.x) || 1; if (!all) for (let d = 20; d <= HOME.pace * HOME.cut; d += 20) if (!wayHome(p.x, p.y, p.x + d * way, p.y, floors)) break; else to = p.x + d * way;
    if (!all && to === p.x) { host.setBack(c.x, c.y, 'way'); this.arrives(c.x, c.y); return; }
    const path = all ?? [{ x0: p.x, y0: p.y, x1: to, y1: p.y, up: 0 }];
    this.home = { path, pace: all ? Math.max(HOME.pace, homeLong(path) / HOME.most) : HOME.pace, t: host.t, cut: all ? Infinity : homeLong(path) / HOME.pace, y: p.y, to: c };
    if (all) host.fell?.();
  }
  holdsHim(): boolean { return !!this.home || !!this.daze; }
  /** back at the canes: he has one in his hands, and the thumb that is down counts at once, old or new: he hops onto it (`up`). A knock and hot feet cost him no life; he stood there for good, 4 of 4 (READ-1, 12-28) */
  private arrives(x: number, y: number) {
    const src = [...(this.row.stands ?? []), ...this.trees].find((q) => Math.abs(q.x - x) < TREE.reach && Math.abs(q.y - y) < 20);
    if (src && this.splash < 0) { this.run.has = true; this.run.left = this.hots; this.run.on = this.run.pull = false; this.near = 0; sound.playVineGrab(); this.log.push({ t: this.now, what: 'takes', x, y, n: this.hots }); this.up = 0.12; }
  }
  /** where he comes down counts here: hot ground under him or right before him, a low rock over him, one of them who lies near (the pace meter asks: wayMovers.ts) */
  asksOf(x: number, y: number): boolean {
    return this.hot.some((h) => x > h.x0 - 160 && x < h.x1 && h.y > y - 60 && h.y < y + 700) || !!this.rockOver(x, y) || !!this.row.bellies?.some((q, i) => Math.abs(this.big[i].x - x) < 260 && q.y > y - 20 && q.y < y + 700);
  }
  /** he is on his way there: it places him, step by step */
  places(host: PieceHost): boolean {
    const h = this.home; if (!h) return false;
    const p = host.player, t = host.t - h.t, q = homeAt(h.path, h.pace * Math.max(0, t - 0.12 * (1 - Math.exp(-t / 0.12))));
    if (t >= h.cut) { this.home = null; host.setBack(h.to.x, h.to.y, 'way'); this.arrives(h.to.x, h.to.y); return false; }
    const way: 1 | -1 = h.to.x < p.x ? -1 : 1;
    if (!q.done) p.facing = way;
    if (p.grounded && q.air) sound.playJump();
    // (his legs go as fast as he does, and in a hop he looks where he goes: up, then down)
    if (!q.air) p.walkCycle += Math.abs(q.x - p.x) * 0.08;
    p.vx = q.done ? 0 : h.pace * way; p.vy = q.air ? (q.y - h.y) * 30 : 0; h.y = q.y; p.x = q.x; p.y = q.y; p.grounded = !q.air;
    if (q.done) { this.home = null; this.stood = true; this.arrives(p.x, p.y); this.log.push({ t: host.t, what: 'back', x: p.x, y: p.y }); }
    return !q.done;
  }
  respawn() { this.home = this.daze = null; this.pushedUp = false; this.run.on = false; this.run.touch = 0; this.run.pull = false; this.was = false; }
  /** who stands or lies in the pool, and how wide each is at the water's line */
  private wet(host: PieceHost): Array<readonly [number, number]> { const b = this.row.basin!, p = host.player, f = this.friend, out: Array<readonly [number, number]> = []; if (f?.in) out.push([f.x + 4, 250]); if (Math.abs(p.x - b.x) < BASIN / 2 && Math.abs(p.y - b.y) < 8) out.push([p.x, 52]); return out; }
  /** him, on it: */
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    const r = this.run, d = this.daze;
    if (d && host.player.grounded && d.t > 0) return drawSits(ctx, host.player, d.t, d.sends && d.t > KNOCK.sits * 0.4);
    if (!r.on) return false;
    const full = r.pull ? STICK.deep : STICK.touch, down = r.touch > 0 ? (r.pull ? Math.sin(Math.min(1, (full - r.touch) / full + 0.25) * Math.PI * 0.5) : 0.35) : 0;
    // (the answer to a pull, at once: he drops his weight, a little too far, and stays gathered till it is spent)
    const g = r.pull ? Math.max(0, host.t - this.gathers) : 0;
    return drawOnStick(ctx, host.player, this.share, down, this.lean, r.pull ? Math.min(1, g / 0.05) * (1 + 0.45 * Math.exp(-g * 11) * Math.sin(Math.min(Math.PI, g * 26))) : 0, this.bud, r.left <= 1, this.small);
  }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, a = v.x - 40, b = v.x + v.w + 40, p = host.player;
    if (layer === 'front') { const w = this.row.basin; if (w && w.x + 200 > a && w.x - 200 < b) drawBasinFront(ctx, w.x, w.y, this.splash < 0 ? 1 : Math.min(1, (host.t - this.splash) / 1.3), this.hiss2 < 0 ? 1 : Math.min(1, (host.t - this.hiss2) / 1.3), this.wet(host)); return; }
    for (const [n, q] of this.row.soft.entries()) if (q.x1 > a && q.x0 < b) { const [e0, e1] = (this.beds[n] ??= this.hot.some((o) => o.x0 < q.x1 && o.x1 > q.x0 && Math.abs(o.y - q.y) < 12) ? [q.x0, q.x1] : this.groundAt((q.x0 + q.x1) / 2, q.y, host)); /* (in hot ground its plates have an end of their own there) */ drawEarth(ctx, Math.max(q.x0, e0), Math.min(q.x1, e1), q.y); for (const [k, x] of [q.x0 + (q.x1 - q.x0) * 0.24, q.x0 + (q.x1 - q.x0) * 0.72].entries()) if (!this.trees.some((t) => Math.abs(t.x - x) < t.w / 2)) drawSprout(ctx, x, q.y, k); }
    for (const q of this.row.roofs ?? []) if (q.low && q.x1 > a && q.x0 < b) drawLowShade(ctx, q.x0, q.x1, q.y, this.coolUnder(q));
    for (const q of this.trees) if (q.x + q.w > a && q.x - q.w < b) { const u = Math.min(1, q.t / TREE.grows), s = 1 - (1 - u) * (1 - u) * (1 - u); const [x0, x1] = this.shadeOf(q); drawShade(ctx, x0, x1, q.y); drawTree(ctx, q.x, q.y, q.h, q.w, s); }
    const fr = this.friend, last = (this.row.bellies?.length ?? 0) - 1;
    this.row.bellies?.forEach((q, i) => { if (!(fr && i === last) && (q.helped === undefined || this.big[q.helped].snug)) { const o = this.big[i]; if (o.x + 140 > a && o.x - 140 < b) { drawBellyTurned(ctx, o.x, q.y, this.turnOf(o), host.t, this.heads[i], this.oof[i] ?? -9, q.size, o.snug || q.helped !== undefined, q.breath || q.flings ? this.air[i] : undefined, o.eye > 0); } } });
    if (this.row.basin) drawBasin(ctx, this.row.basin.x, this.row.basin.y, this.splash < 0);
    if (fr && fr.x + 200 > a && fr.x - 200 < b) drawBellyTurned(ctx, fr.x, fr.y + (fr.in ? 1.6 * Math.sin(host.t * 2.4) : 0), fr.turn, host.t, this.heads[last], -9, 1, fr.in);
    for (const s of this.row.stands ?? []) if (s.x > a - 40 && s.x < b + 40) for (const [i, d] of [-22, 0, 20].entries()) drawStanding(ctx, s.x + d, s.y, 1, (i - 1) * 0.12);
    if (this.last) drawStanding(ctx, this.last.x, this.last.y, 0.1, 0.1);
    if (this.run.has && !this.run.on && !this.daze) drawCarried(ctx, p, this.share);
    for (const q of this.chips) stampChip(ctx, q.x, q.y, 1 - q.t / 0.7, q.n);
    for (const q of this.puffs) { const u = q.t / q.for; stampPuff(ctx, q.x, q.y, q.r * (0.7 + 0.8 * u), 1 - u, q.dark); }
  }
}
export const STICK_PIECE: PieceKind = { id: 'stick', start: (stage, host) => { if (!stage.stick) return null; wearW9(!stage.gray); inW9('pepper'); inW9('sleeper'); if (stage.stick.basin) inW9('pool'); return new StickPiece(stage.stick, !!host.easy, stage.hotGround); } };
