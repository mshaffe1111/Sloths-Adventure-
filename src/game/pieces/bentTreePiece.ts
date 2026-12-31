/**
 * pieces/bentTreePiece — THE BENT TREES running on a stage (bentTree.ts, ENG-STEPFOOT; direct/lay.ts Beat.bentTrees), and the breath that bends them: he comes to a
 * tree and is up on its tip; his thumb is the tree's till he is thrown and down again. A throw into nothing is looked at where it falls, and puts him back on the same
 * tree for nothing. Thrown onto a tree's own ledge he hops to that tree by himself. After three misses somebody made of smoke flies the throw first. Gray only so far.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Collectible } from '../types.ts';
import { drawCollectible } from '../vectorArt.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { PHYS } from '../physics.ts';
import { sound } from '../audio.ts';
import { vibrate } from '../haptics.ts';
import { drawSleeper } from '../bentSleepers.ts';
import { bentPainted, paintBit, paintMountain, paintShed, paintSpurs, paintSteps, paintTree, paintDrift, paintDuskAir, paintEyes, paintLedge, paintLight, paintLit, paintMist, paintPaw, paintPuff, paintSmoke, paintSmokeTree, paintSooty, paintSpark } from '../bentPaint.ts'; // (ART-W6: in paint)
import { farAt } from '../scenery.ts';
import { wearW9 } from '../w9Paint.ts';
import { drawHeroSits, loadHeroSits } from '../heroSits.ts';
import { drawSmokeTable, drawSmokeWalker, TEA, SEAT } from '../smokeTable.ts';
import { WORLD_VIEW_H } from '../cameraFollow.ts';
import { FreshThumb, setBackX } from '../freshThumb.ts';
import { LIFT_LINE } from '../liftAgain.ts';
import { drawDotFrame, flyFrame } from '../dotSprite.ts';
import { heroStill } from '../heroSprite.ts';
import { dayBox, drawDay } from '../bentDayLook.ts';
import { AGAIN, helpsFrom, roundOf, BENT, HELP, addsTo, BREATH, COUGH, CROWN, OLD, PINNED, ROUGH, ROUGH_ROUND, ROW, ROW_ROUND, BREATH_ROUND, SOFT, bendFor, breathAt, kindAt, roughAt, rowAt, landsAt, pullOf, PullThumb, throwOf, tipAt, withBreath, type Bend, type BentTreeRow } from '../bentTree.ts';

/** while he is inside the rock, in the dark and in the light, his place is so far beside it (px): he is drawn where he is, and Flicker does not float before his face */
const ASIDE = 92;
const NEAR = 26, /** a miss is looked at this long (s) */ LOOK = 0.45, /** and he is gone in the mist after this */ SUNK = 0.12, /** he is lost this far under his tree (px) */ UNDER = 250;
/** the hop to the tree (s, px); the one of smoke: after so many misses, its flight again every so often (s) */
const HOP = { s: 0.32, up: 46 } as const, SMOKE = { after: 3, every: 2.2, /** his pull goes back this long, and is held at the least so long (s) */ pulls: 0.7, holds: 0.5 } as const;
/** the look over the day: this long, and how fast it comes and goes (s, 1/s) */
/** a line of Dot's here (s): how long it stays, how long till the same one again, and how often at one tree */
/** let go with next to nothing left of it: this much of a bend is no throw; up so far (px), and back, in so long (s) */
const HOPS = { under: 0.3, up: 42, s: 0.5 } as const;
const SAYS = { stays: 6, apart: 20, times: 3 } as const;
/** the pull; and every second time in other words: who did not understand it does not by hearing the same again */
const PULL = 'Pull back... and let go!';
export const SLIDE = 'Slide your thumb back. Then lift it.';
/** the last mouth (s): dark; a light, and he is in it, his arms up; and it is over, and stays so */
const WIN = { light: 0.7, up: 1.1, done: 3 } as const;
const GAZE = { s: 3.4, rate: 2.6 } as const;
/** sideways: the picture never opens wider than this for a throw (times the usual) */
const NEAR_VIEW = 1.345;
/** a throw takes him up 300 to 500 px in under a second: the picture may go this far with him in a frame (px; half his own speed as he leaves the tree) */
const RISE = 20, /** and back up to his tree after a fall */ BACK = 38;
const UPRIGHT: Bend = { k: 0, side: 1 };
export interface Shot extends Bend { tree: number; /** where he came down, off the tree's foot */ x: number; y: number; fell: boolean; /** a tree's leaves took him: the fine shot */ caught?: true; t: number }
export class BentTreePiece implements StagePiece {
  readonly kind = 'bentTree';
  readonly layers: readonly PieceLayer[] = ['far', 'world', 'front'];
  readonly thumb = new PullThumb();
  /** every throw so far: how far bent, and where he came down */
  readonly shots: Shot[] = [];
  /** the tree he is on, or was thrown by */
  at: BentTreeRow | null = null;
  state: 'off' | 'hops' | 'on' | 'whips' | 'flies' | 'lost' | 'gulp' | 'spat' | 'cough' | 'rests' | 'landed' | 'pinned' | 'inside' | 'sits' | 'hopped' | 'done' = 'off';
  /** the tree's bend now, his pull and the breath in it; and his pull alone (null: he does not pull) */
  bend: Bend = UPRIGHT;
  pull: Bend | null = null;
  private t = 0;
  private gone: Bend = UPRIGHT;
  private v = { vx: 0, up: 0 };
  private hop = { x: 0, y: 0 };
  private home = 0;
  /** misses on this tree, one after the other; and has he ever made one */
  private readonly missed = new Map<BentTreeRow, number>();
  private get misses() { return (this.at && this.missed.get(this.at)) || 0; }
  private set misses(n: number) { if (this.at) this.missed.set(this.at, n); }
  /** all the misses on each tree, for good: what is kind to him counts these (what he says and is shown counts those in a row) */
  private readonly ever = new Map<BentTreeRow, number>();
  private get worn() { return (this.at && this.ever.get(this.at)) || 0; }
  /** what the last miss on each tree was: let go at the wrong moment, thrown too far, or not far enough (kept while a miss has him on the tree before) */
  private readonly why = new Map<BentTreeRow, 'moment' | 'far' | 'short' | 'soft'>();
  private miss() { const a = this.asks; this.why.set(this.at!, this.at!.mouth ? 'moment' : a && this.gone.k > a.k + 0.03 ? 'far' : this.badly ? 'moment' : 'short'); this.misses++; if (!a || this.gaveTo === a.side) this.ever.set(this.at!, this.worn + 1); }
  /** when he first came to each tree (the game's time, s); those he has been past; and how far the one of smoke has taken hold with him, 0..1 */
  private readonly since = new Map<BentTreeRow, number>();
  private readonly past = new Set<BentTreeRow>();
  private lent = 0;
  private helped(r: BentTreeRow, t: number) { return !r.rest && !r.pinned && (this.past.has(r) || this.worn >= HELP.after || (this.worn >= HELP.few && t - (this.since.get(r) ?? t) > HELP.long)); }
  /** the tree a miss has set him back to: from there he falls no further back */
  private setTo: BentTreeRow | null = null;
  /** the last ground he stood on, on foot: off its edge he is set down there again, for nothing */
  private safe: { x: number; y: number; on: { x: number; width: number } } | null = null;
  /** the one of smoke on foot: where it is, how fast it goes, in the air since (s, minus: not), how much of it there is */
  private walker: { x: number; y: number; to: number; run: number; air: number; from: number; a: number; look?: number } | null = null;
  /** the pinned trees whose sleeper has rolled off, since when (s) */
  private readonly rolled = new Map<BentTreeRow, number>();
  /** in the cough: how far his way out has got (s, minus: not out yet); soot on him, 1..0; how many times it has gone "hck" */
  private out = -1;
  private soot = 0;
  private hcks = 0;
  private made = false;
  private pressed = false;
  /** the breath as it was, and has it hold of the old tree he holds */
  private wind = 0;
  private took = false;
  /** he is caught: where he was, off the tip, easing in; the leaves that fly up */
  private off = { x: 0, y: 0 };
  private burst: { x: number; y: number; t: number } | null = null;
  /** the way those leaves are blown (0: they fly up) */
  private blows = 0;
  /** the one of smoke: the bend he wants, the one he has; then his flight, since when (s) and how long */
  private smoke: { t: number; vx: number; up: number; for: number; flies: boolean; bend: Bend; want: Bend; took?: boolean; /** drawn into the mouth: from here, off the foot, to this height */ x?: number; y?: number; to?: number } | null = null;
  private waits = 0;
  private readonly sway = new Map<BentTreeRow, { t: number } & Bend>();
  /** where he let go last, under each tree */
  private readonly leaf = new Map<BentTreeRow, { x: number; t: number }>();
  private puff: { x: number; y: number; t: number } | null = null;
  /** the look over the day: how long it has lasted (over: Infinity), and how much of it shows */
  private gaze = 0;
  private far_ = 0;
  /** coughed out over it: the day lies under the tree he flies to */
  private over: BentTreeRow | null = null;
  private drift = 0;
  /** was the throw pulled far enough, and only let go of at the wrong moment? */
  private get badly() { const r = this.at!, a = this.asks; return !!r.breath && !r.still && (r.mouth ? true : !!a && a.k - (r.lean ?? 0) * a.side > 1 && this.gave >= 0.8); }
  private gave = 0;
  /** the side his thumb pulled to (the wind may have bent it to the other) */
  private gaveTo: -1 | 1 = -1;
  /** WHAT IS UP NOW of it: never the same words over and over. Six seconds; again when twenty have gone by; three times at one tree, and no more, for who throws and misses (the lead, 12-29: the tree is kinder to
   *  him by then). WHO ONLY SITS THERE is told again every twenty seconds, as long as he sits: after three he heard nothing for four minutes, and nothing else could help him off that tree (the lead, 12-31) */
  says: string | false = false;
  private up: { text: string; base: string; at: BentTreeRow | null; since: number } | null = null;
  /** so long he has sat on this tree and let nothing go (s) */
  private sat = 0;
  private get sits() { return this.sat >= SAYS.apart; }
  private readonly told = new Map<string, { n: number; since: number }>();
  private speaks(dt: number, t: number, host: PieceHost) {
    this.sat = this.state === 'on' ? this.sat + dt : 0;
    const want = this.line;
    // (in the game her own bubble says it, not the toy page's line: what he has to know, till his first good throw and at the bed that wants the wind, on every setting; the cures as help. And it goes as he has done it)
    if (!want && this.spoke) { host.passTip?.(this.spoke); this.spoke = ''; }
    if (this.up && t - this.up.since > SAYS.stays) this.up = null;
    if (want && (!this.up || this.up.base !== want || this.up.at !== this.at)) {
      const key = `${this.at ? this.rows.indexOf(this.at) : -1} ${want}`, was = this.told.get(key), n = was?.n ?? 0, text = want === PULL && n % 2 ? SLIDE : want;
      if (!was || ((n < SAYS.times || this.sits) && t - was.since >= SAYS.apart)) { this.told.set(key, { n: n + 1, since: t }); this.up = { text, base: want, at: this.at, since: t }; if (this.spoke && this.spoke !== text) host.passTip?.(this.spoke); this.spoke = text; const again = this.sits || n > 0; /* (from its second time on it goes by itself: the lead, 12-31) */ if ((!this.made || this.firstBed) && !again) host.say?.(text); else host.help?.(text, { key: `trees:${key}:${n}`, about: 'trees', now: true, ...(again ? { sits: true as const } : {}) }); }
    }
    this.says = !!want && this.up?.base === want && this.up.at === this.at && this.up.text;
  }
  /** what Dot says of it, or nothing: the pull; the breath, once two misses in a row were its; an old tree's, its own way round (words are drafts) */
  /** no thumb alone bends this one far enough */
  private get windy() { const r = this.at, a = this.asks; return !!r && !!a && (!!r.old || a.k - (r.lean ?? 0) * a.side > 1); }
  /** a bed that wants the wind as well: two things at once, so she says it with his first look at it, before he has pulled */
  private get firstBed() { const r = this.at; return !!r?.bed && this.state === 'on' && this.windy && !this.worn && !this.lent; }
  get line(): string | false {
    if (!this.tells) return false;
    // (never the opposite of the cure: who let go too soon hears of the breath, who flew over it that it is near)
    const r = this.at, why = r && !r.still ? this.why.get(r) : undefined;
    if (this.firstBed || (why === 'soft' && r!.bed && this.windy)) return 'Softly... and wait for the wind.';
    return why === 'moment' ? (r!.bed ? 'Hold it softly... then it breathes.' : r!.old || r!.breath === 'rough' || r!.breath === 'row' ? 'Hold on tight... then it breathes.' : 'Wait... it breathes.') : why === 'short' && this.made ? (this.windy ? (r!.bed ? 'Softly... and wait for the wind.' : 'Further back... and wait for it.') : 'A little further back...') : why === 'far' ? 'Not so far...' : why === 'soft' ? 'Softly... somebody is asleep.'
      // (he has flown before, and sits here and does nothing: what this tree wants, never the plain pull where that would fail him)
      : this.made && r?.bed ? (this.windy ? 'Softly... and wait for the wind.' : 'Softly... somebody is asleep.') : this.made && r?.old ? 'Hold on tight... then it breathes.' : this.made && this.windy ? 'Further back... and wait for it.' : PULL;
  }
  /** Dot's line is wanted: till his first good throw, and again once he has missed twice in a row; never over the one of smoke or the look over the day */
  get tells() {
    // (nothing comes, on the still tree, and he holds it bent and waits as he has learned to: the line, once the table is done. Who holds nothing is asked to sit, without a word)
    if (this.at?.still && (this.state === 'on' || this.state === 'sits')) return this.state === 'on' && !!this.pull && this.waits > TEA.done + TEA.asks;
    if (this.at?.rest) return false;
    if (this.firstBed) return true;
    // (on foot, and the tree not near: nothing to pull yet)
    if (this.state === 'off' && this.afar) return false;
    return !this.smoke && !(this.at?.day && this.gaze < GAZE.s) && (this.made ? this.misses >= 2 || this.sits : true) && this.state !== 'gulp' && this.state !== 'cough' && this.state !== 'pinned' && this.state !== 'inside' && this.state !== 'done';
  }
  private afar = true;
  /** off an edge with the thumb still down: set back, he stands till it is lifted (freshThumb.ts) */
  private readonly oldThumb: FreshThumb;
  private held = 0;
  /** the line that is up in her own bubble (the game's); and whether the one about his thumb is */
  private spoke = '';
  private lifting = false;
  holdsHim(): boolean { return this.oldThumb.holds(); }
  constructor(readonly rows: readonly BentTreeRow[], host: PieceHost, /** the petals at the trees' leaves: drawn here */ private readonly mine: readonly Collectible[] = [], private readonly mini = 1) { this.oldThumb = new FreshThumb(host); }

  private breath(host: PieceHost, r: BentTreeRow | null) {
    // (the cough: all of it drawn in, and out)
    if (r?.breath && this.state === 'cough') { const u = this.t - COUGH.dark - COUGH.tickle; return u < 0 ? 0 : u < COUGH.draw ? -Math.sin((Math.PI / 2) * (u / COUGH.draw)) : Math.max(0, 1.5 - (u - COUGH.draw) * 1.2); }
    // (ONE mountain, one breath: every tree in the picture bows to that of the tree he is on)
    return r?.breath && !this.hush ? this.clock(this.at?.breath ? this.at : r)(host.t - this.zero) * (this.turns ? Math.max(0, 1 - this.turns.t / AGAIN.fades) : Math.max(0, this.fresh)) : 0;
  }
  /** the mountain holds its breath: from his coming onto the still tree till he is thrown off it and down */
  private get hush() { return !!this.at?.still && this.state !== 'off' && this.state !== 'done'; }
  /** when the breath began (again, after the still tree); since when he is on the still tree, and since when the table is blown away (s; minus: not) */
  private zero = 0;
  private tea = -1;
  private blownT = -1;
  /** since he first sat down at the table (s, minus: never); he comes from there: the thumb that called him keeps its pull */
  private seat = -1;
  private seated = false;
  /** the trees he has thrown himself off the wrong way, down to where he walks: that costs him the way back once; the second time he springs up into it again */
  private readonly astray = new Set<BentTreeRow>();
  /** up from the chair again; and what he let go of before he was there */
  private up_ = false;
  private kept: PullThumb['let'] = null;
  /** he has only just come to the table: it gives him its chair, and till he has it no pull throws him (a tap, and he is free) */
  private offer = false;
  /** the beds: how far the one asleep has been stirred, how often, and since when it lies beside it (s) */
  private stir = 0;
  private felt = 0;
  private readonly stirred = new Map<BentTreeRow, number>();
  private readonly moved = new Map<BentTreeRow, number>();
  private woke = 0;
  /** no finger on the glass since (s) */
  private idle = 0;
  /** two long ones in a row: only ever from the start of a round on */
  private kindly = false;
  /** how he breathed on the last tree; and, his way of breathing changed, how far the new one has set in (0..1) */
  private ways: BentTreeRow['breath'];
  private fresh = 1;
  /** a miss: it holds its breath (s since), and then begins its round so that it helps him at `at` (host.t) */
  private turns: { t: number; zero: number; at: number } | null = null;
  /** every breath out is seen far off too, for a phone without sound: when the last three began (host.t). A little smoke out of the mountain behind it all, and nothing near him moves with it */
  private readonly puffs: number[] = [];
  private smokes(t: number) { this.puffs.push(t); if (this.puffs.length > 3) this.puffs.shift(); }
  private farSmoke(ctx: CanvasRenderingContext2D, host: PieceHost) {
    if (!farAt.dh) return;
    const k = farAt.dh / 651; // (the strip's crater: 0.767 along, 0.245 down)
    ctx.save();
    for (let x = farAt.x + 0.767 * farAt.pitch; x < host.view.w * 1.0 + 80; x += farAt.pitch) if (x > -80) for (const t0 of this.puffs) for (let i = 0; i < 4; i++) {
      const u = (host.t - t0 - i * 0.24) / 2.7; if (u <= 0 || u >= 1) continue;
      ctx.globalAlpha = 0.62 * Math.min(1, u * 6) * (1 - u) ** 0.8; paintPuff(ctx, false, i, x + ((i % 2 ? 12 : -9) + 34 * u * u + 5 * Math.sin(i * 2.1 + u * 5)) * k, farAt.top + 0.245 * farAt.dh - 118 * u ** 0.75 * k, (9 + 17 * u) * k);
    }
    ctx.restore();
  }
  private clock(r: BentTreeRow) { return r.breath === 'rough' ? (this.kindly ? kindAt : roughAt) : r.breath === 'row' ? rowAt : breathAt; }
  private next(r: BentTreeRow = this.at!): { x: number; y: number } | null { const n = this.rows[this.rows.indexOf(r) + 1]; return r.mouth ? { x: r.mouth.x, y: r.mouth.y + 90 } : r.land ? { x: r.land.x, y: r.land.floor } : n ? { x: n.x, y: n.floor } : r.goal ? { x: (r.goal.x0 + r.goal.x1) / 2, y: r.goal.floor } : null; }
  /** the shiver of a tree let go of, tapped, or landed in, as a bend to the right (to the left: minus) */
  private shiver(r: BentTreeRow) { const s = this.sway.get(r); return s && s.t < 1.6 ? s.side * -Math.sin(s.t * 15) * Math.exp(-s.t * 3) * s.k * 0.5 : 0; }
  /** a tree nobody pulls: the breath presses it, and it shivers */
  private free(host: PieceHost, r: BentTreeRow): Bend { const k = (r.lean ?? 0) + (r.old ? 0 : -addsTo(r) * this.breath(host, r)) + this.shiver(r) * (r.old ? 0.5 : 1); return { k: Math.abs(k), side: k < 0 ? -1 : 1 }; }
  private sit(host: PieceHost, b: Bend) { const r = this.at!, q = tipAt(b); this.bend = b; Object.assign(host.player, { x: r.x + q.x + this.off.x, y: r.floor + q.y + this.off.y, vx: 0, vy: 0, grounded: true }); }
  private open(r: BentTreeRow, host: PieceHost) { this.at = r; this.state = 'on'; this.pull = null; this.t = this.waits = 0; this.smoke = null; this.took = false; if (r.still && this.tea < 0) { this.tea = 0; this.offer = true; this.idle = 0; } this.stir = this.felt = this.lent = 0; if (!this.since.has(r)) { this.since.set(r, host.t); for (const q of this.rows) { if (q === r) break; this.past.add(q); } } this.thumb.let = null; this.thumb.tapped = false; host.thumbs?.(this.thumb); const n = this.next(); if (n) host.player.facing = n.x < r.x ? -1 : 1; this.again(r, host); }
  /** he sits there again after a miss: the breath this tree wants is on its way, unless it would come as soon by itself */
  private again(r: BentTreeRow, host: PieceHost) {
    const n = this.next(r); if (!r.breath || r.still || !n || !this.misses) return;
    const lead = r.old ? AGAIN.old : AGAIN.comes, way = r.breath, round = roundOf(way), from = helpsFrom(way, n.x > r.x ? 1 : -1), wait = (((from - (host.t - this.zero)) % round) + round) % round;
    if (wait > lead + 0.3) this.turns = { t: 0, at: host.t + lead, zero: host.t + lead - from };
  }
  private climb(r: BentTreeRow, host: PieceHost) { this.at = r; this.state = 'hops'; this.t = 0; this.hop = { x: host.player.x, y: host.player.y }; host.thumbs?.(this.thumb); }
  private shut(host: PieceHost) { this.state = 'off'; this.pull = null; this.thumb.reset(); host.thumbs?.(null); }
  /** he flies, and the next ledge has him for certain: that tree. The picture goes on to it now, so what he aims at from there is in it before he pulls */
  private sure(host: PieceHost): BentTreeRow | null {
    const r = this.at!, n = this.rows[this.rows.indexOf(r) + 1], p = host.player;
    if (this.state !== 'flies' || !n?.ledge || r.mouth || r.land || n.day || p.y > n.floor + 150) return null;
    // (under a second ahead: into its leaves, or down on its ledge)
    const tip = tipAt(this.free(host, n)), far = CROWN.r + (n.old ? CROWN.old : 0) - 6;
    for (let x = p.x, y = p.y, vy = p.vy, t = 0; t < 0.8; t += 1 / 60) {
      vy += (vy < 0 ? PHYS.gravUp : PHYS.gravDown) / 60; x += p.vx / 60; y += vy / 60;
      if (Math.hypot(x - n.x - tip.x, y - CROWN.mid - n.floor - tip.y + CROWN.over) < far) return n;
      if (vy > 0 && y >= n.floor) return x > n.ledge.x0 && x < n.ledge.x1 ? n : null;
    }
    return null;
  }
  /** the tree as far as it bends, and the ledge he is to be thrown to, are both in the picture from the first pull till he is down: upright he is never under 48 px for it */
  private look(host: PieceHost) {
    const r = this.sure(host) ?? this.at!, n = this.next(r), p = host.player;
    if (!n) return;
    if (r.day && this.state === 'on' && this.gaze < GAZE.s) { const d = dayBox(host.view.h > host.view.w); host.frame({ x0: r.x + d.x0, x1: r.x + d.x1, y0: r.floor + d.y0, y1: r.floor + d.y1, wide: 2.1, rate: 3 }); return; }
    const near = { step: this.state === 'flies' || this.state === 'whips' ? RISE : BACK, ...(r.day ? { rate: 4 } : {}) }; // (back from the look over the day before he can have pulled)
    // (the leaves he aims at are in it too, whole: of the farthest ones, sideways, as much as leaves him his 45 px)
    const q = r.mouth || r.land || r.goal ? null : this.rows[this.rows.indexOf(r) + 1], y0 = Math.min(r.floor - 270, n.y - (q ? BENT.tall + (q.old ? 92 : 50) : r.mouth ? 170 : 110));
    const on = n.x > r.x, end = 62;
    const x0 = on ? r.x - 150 : n.x - end, x1 = r.still ? Math.max(n.x + end, r.x + r.still.table + 215) : on ? n.x + (r.mouth ? 110 : end) : r.x + 150;
    // (sideways the picture stands close, and still: his tree's foot at its very edge, the next one's leaves at the other: he is 45 px there, never less)
    // (no wider than that takes: frame() would leave room for the hearts' band over it as well)
    const wide = Math.max(1, Math.min(NEAR_VIEW, Math.max((r.floor + 2 - y0) / (WORLD_VIEW_H * 0.995), ((x1 - x0 + 40) * host.view.h) / host.view.w / WORLD_VIEW_H)));
    if (host.view.w > host.view.h) { host.frame({ x0, x1, y0, y1: Math.max(r.floor + 2, this.state === 'flies' || (this.state === 'lost' && this.t < SUNK) ? Math.min(p.y, r.floor + UNDER - 30) + 40 : -Infinity), foot: 0.995, still: 'both', low: true, wide, ...near }); return; }
    host.frame({ x0, x1, y0: Math.min(y0, this.state === 'flies' ? p.y - 110 : Infinity), y1: r.floor + 2, ...near });
  }

  step(dt: number, host: PieceHost) {
    const p = host.player;
    this.t += dt;
    for (const k of ['x', 'y'] as const) this.off[k] *= Math.max(0, 1 - dt * 16);
    if (this.burst) this.burst.t += dt;
    // (the snore is the clock: heard as each half of the breath begins, loudest with the wind it makes, wherever he is once he has met it)
    this.fresh = Math.min(1, this.fresh + dt * 3);
    if (this.turns && (this.turns.t += dt) >= AGAIN.fades) { this.zero = this.turns.zero; this.fresh = 1 - 3 * (this.turns.at - host.t); this.turns = null; }
    this.leads(dt, host);
    this.speaks(dt, host.t, host);
    this.held = this.oldThumb.holds() ? this.held + dt : 0; if (this.held > 1.2) { if (!this.lifting) host.say?.(LIFT_LINE); this.lifting = true; this.says = LIFT_LINE; } else if (this.lifting) { this.lifting = false; host.passTip?.(LIFT_LINE); }
    if (this.at?.breath && this.at.breath !== this.ways) {
      // (another way of breathing: it sets in with a breath in, so there is time to pull before the first one out)
      const w = this.at.breath, was = this.ways; this.ways = w;
      if (was && !(this.blownT >= 0 && this.blownT < 0.5)) { this.fresh = 0; this.zero = host.t - (w === 'row' ? ROW_ROUND - ROW.in - ROW.rest : w === 'rough' ? ROUGH_ROUND - ROUGH.in - ROUGH.rest : BREATH_ROUND - BREATH.in - BREATH.hold); }
    }
    const T = host.t - this.zero;
    if (this.at?.breath === 'rough' && T % ROUGH_ROUND < dt) this.kindly = this.worn >= SMOKE.after;
    if (this.at?.breath && !this.hush && !this.turns && this.fresh > 0 && this.state !== 'done' && this.state !== 'cough') { const at = this.clock(this.at), now = at(T), was = at(T - dt); if (now && !was) { sound.playMountainSnore(now < 0 ? 1 : at(T + ROUGH.short) <= 0 ? 2 : 0); if (now > 0) this.smokes(host.t); } }
    // (at the foot, and on the trees it does not reach yet: far off, and slow)
    if (!this.at?.breath && this.state !== 'done' && this.rows.some((q) => q.breath === true)) { const now = breathAt(T), was = breathAt(T - dt); if (now && !was) { sound.playMountainSnore(now < 0 ? 4 : 3); if (now > 0) this.smokes(host.t); } }
    if (this.tea >= 0 && !(this.walker && this.walker.x < this.walker.to)) this.tea += dt; // (nobody is given a chair by one who is still on the way)
    if (this.blownT >= 0) this.blownT += dt;
    if (this.seat >= 0) this.seat += dt;
    // (thrown off the still tree and down: it breathes again, out, and the smoke goes with it)
    if (this.tea >= 0 && this.blownT < 0 && !this.hush) { this.blownT = 0; this.zero = host.t; sound.playMountainSnore(0); }
    if (this.state !== 'cough') this.soot = Math.max(0, this.soot - dt * 1.5);
    for (const m of [this.rolled, this.moved]) for (const [q, t] of m) m.set(q, t + dt);
    this.woke = Math.max(0, this.woke - dt / 1.6);
    for (const s of this.sway.values()) s.t += dt;
    for (const l of this.leaf.values()) l.t += dt;
    if (this.puff) this.puff.t += dt;
    // (he looks down on it till he pulls; then it lies there, paler, while he is on this tree)
    const day = ((!!this.at?.day || (!!this.at?.rest && this.t < 1.5)) && this.state !== 'hops') || (this.state === 'cough' && this.out >= 0);
    if (day && this.state === 'on') this.gaze = this.pull ? Infinity : this.gaze + dt;
    this.far_ += ((day ? (this.gaze < GAZE.s || this.state === 'cough' ? 1 : 0) : 0) - this.far_) * Math.min(1, dt * GAZE.rate);
    if (this.state === 'done') {
      // (in the dark he stays: he is gone in, he does not fall)
      this.look(host); // (the picture stays as it is)
      if (this.at?.mouth) Object.assign(p, { x: this.at.mouth.x + 14, y: this.at.mouth.y + 34, vx: 0, vy: 0, grounded: true });
      return;
    }
    if (this.state === 'rests') {
      const r = this.at!, u = Math.min(1, this.t / 0.4), x = r.x + Math.min(62, (r.ledge?.x1 ?? r.x + 90) - r.x - 24);
      Object.assign(p, { x: this.hop.x + (x - this.hop.x) * u, y: this.hop.y + (r.floor - this.hop.y) * u - 70 * 4 * u * (1 - u), vx: 0, vy: 0, grounded: u >= 1, facing: 1 });
      if (u < 1) return;
      sound.playLand(1); this.puff = { x, y: r.floor, t: 0 }; this.home = 0; this.state = 'landed'; host.thumbs?.(null);
      return;
    }
    if (this.state === 'landed') { if (this.t > 1.5) this.state = 'done'; return; }
    if (this.state === 'off') {
      if (p.grounded && host.standingOnId >= 0) { const on = host.platforms.find((q) => q.id === host.standingOnId); if (on) this.safe = { x: p.x, y: p.y, on: { x: on.x, width: on.width } }; }
      else if (this.safe && p.y > this.safe.y + UNDER && !host.platforms.some((q) => p.x > q.x - 20 && p.x < q.x + q.width + 20 && q.y > p.y - 12 && q.y < p.y + 700)) { p.vx = p.vy = 0; host.setDown?.(setBackX(this.safe.on, this.safe.x), this.safe.y, p.facing); this.oldThumb.setBack(); return; }
      this.afar = !this.rows.some((q) => Math.abs(q.x - p.x) < 420 && Math.abs(q.floor - p.y) < 200);
      const held = p.grounded ? this.rows.find((q) => q.pinned && !this.rolled.has(q) && Math.abs(p.y - q.floor) < 6 && Math.abs(p.x - q.x - tipAt({ k: PINNED.k, side: -1 }).x) < PINNED.near) : undefined;
      if (held) { this.at = held; this.state = 'pinned'; this.t = 0; this.hop = { x: p.x, y: p.y }; host.thumbs?.(this.thumb); return; }
      const r = p.grounded ? this.rows.find((q) => (!q.pinned || this.rolled.has(q)) && Math.abs(p.x - q.x) < NEAR && Math.abs(p.y - q.floor) < 6) : undefined;
      if (r) { this.open(r, host); sound.playLand(1); return; }
      const g = this.at?.goal;
      this.home = g && p.grounded && Math.abs(p.y - g.floor) < 6 && p.x > g.x0 && p.x < g.x1 ? this.home + dt : 0;
      if (this.home > 0.5) this.state = 'done';
      return;
    }
    this.look(host);
    const r = this.at!;
    if (this.state === 'pinned') {
      // (he climbs on beside it; it stirs; it turns over and rolls off; and the tree has him)
      const b: Bend = { k: PINNED.k + 0.02 * Math.sin(this.t * 30) * (this.t > PINNED.stirs ? 1 : 0), side: -1 }, u = Math.min(1, this.t / 0.25), q = tipAt(b);
      this.bend = b; Object.assign(p, { x: this.hop.x + (r.x + q.x - this.hop.x) * u, y: this.hop.y + (r.floor + q.y - this.hop.y) * u - 40 * 4 * u * (1 - u), vx: 0, vy: 0, grounded: true, facing: 1 });
      if (this.t > PINNED.stirs && this.t - dt <= PINNED.stirs) { sound.playGiantSleeps(); vibrate(15); }
      if (this.t < PINNED.rolls) return;
      this.rolled.set(r, 0); this.gone = { k: PINNED.k, side: -1 }; this.state = 'whips'; this.t = 0; sound.playWhoosh(); vibrate([30, 20, 60]); host.shake(0.12);
      return;
    }
    if (this.state === 'inside') {
      // (dark; and further in, a light)
      Object.assign(p, { x: r.mouth!.x + 14 - ASIDE, y: r.mouth!.y + 34, vx: 0, vy: 0, grounded: true, facing: 1 });
      if (this.t > WIN.light && this.t - dt <= WIN.light) { sound.playVictory(); vibrate([20, 60, 20, 60, 60]); }
      if (this.t > WIN.done) this.state = 'done';
      return;
    }
    if (this.state === 'gulp') {
      // (in: he is drawn along, faster and faster, and in)
      const u = Math.min(1, this.t / 0.9), m = r.mouth!;
      Object.assign(p, { x: this.hop.x + (m.x - this.hop.x) * u * u, y: this.hop.y + (m.y + 34 - this.hop.y) * u * u - 40 * Math.sin(Math.PI * u), vx: 0, vy: 0, grounded: false, facing: 1 });
      if (u >= 1) { this.state = m.cough ? 'cough' : m.light ? 'inside' : 'done'; this.t = 0; this.out = -1; this.hcks = 0; }
      return;
    }
    if (this.state === 'cough') { this.cough(dt, host); return; }
    if (this.state === 'spat') {
      // (out: puh! back through the air, and he hangs in the leaves he came from)
      const u = Math.min(1, this.t / 0.75), to = tipAt(this.free(host, r));
      Object.assign(p, { x: this.hop.x + (r.x + to.x - this.hop.x) * u, y: this.hop.y + (r.floor + to.y - this.hop.y) * u - 150 * 4 * u * (1 - u) * 0.6, vx: 0, vy: 0, grounded: false });
      if (u >= 1) { this.miss(); this.sway.set(r, { t: 0, k: 0.6, side: -1 }); this.open(r, host); sound.playLand(1); }
      return;
    }
    if (this.state === 'hops') {
      const u = Math.min(1, this.t / (HOP.s + Math.abs(this.hop.x - r.x) / 900)), to = tipAt(this.free(host, r));
      Object.assign(p, { x: this.hop.x + (r.x + to.x - this.hop.x) * u, y: this.hop.y + (r.floor + to.y - this.hop.y) * u - (HOP.up + Math.abs(this.hop.x - r.x) * 0.25) * 4 * u * (1 - u), vx: 0, vy: 0, grounded: false });
      if (this.up_ && this.thumb.let) { this.kept = this.thumb.let; this.thumb.let = null; }
      if (u >= 1) { this.open(r, host); sound.playStep(); if (this.up_ && this.kept) this.thumb.let = this.kept; this.up_ = false; this.kept = null; }
      return;
    }
    if (this.state === 'sits') {
      // (nobody is in a hurry up here: he sits on the small chair, it on the big one, as long as he likes. Any touch, and he is on his tree again; the table stands)
      const u = Math.min(1, this.t / 0.5), x = r.x + r.still!.table + SEAT.x;
      Object.assign(p, { x: this.hop.x + (x - this.hop.x) * u, y: this.hop.y + (r.floor - SEAT.up - this.hop.y) * u - 40 * 4 * u * (1 - u), vx: 0, vy: 0, grounded: true, facing: 1 });
      if (u >= 1 && this.seat < 0) { this.seat = 0; sound.playLand(1); }
      // (no pull is ever lost here: whoever pulls, even as he sits down, is on his way up at once, and what he let go of on the way throws him as he is there)
      const T = this.thumb, pulls = (T.on && pullOf(T.dx, T.dy, 1, T.full(T.dx, T.dy))) || (T.let && pullOf(T.let.dx, T.let.dy, 1, T.let.full));
      if (T.tapped || (pulls && (T.on || pulls.k >= BENT.creep)) || (u >= 1 && this.t > 0.5 + TEA.stays && (T.on || T.let))) { this.climb(r, host); this.up_ = true; }
      return;
    }
    if (this.state === 'on') {
      this.idle = this.thumb.on || this.thumb.let ? 0 : this.idle + dt;
      if (r.still && this.idle > TEA.asks + 0.7 && !this.smoke && this.misses < SMOKE.after && this.waits > TEA.done + TEA.asks || r.still && this.offer && this.tea > TEA.sits && this.idle > TEA.free /* (a thumb on the glass, or only just off it, wins: he flies) */) {
        this.offer = false; this.state = 'sits'; this.t = 0; this.hop = { x: p.x, y: p.y }; sound.playStep(); return; }
      const T = this.thumb, b = this.breath(host, r);
      T.glass = { w: host.view.w * host.view.zoom, h: host.view.h * host.view.zoom };
      if (r.rest) { this.sit(host, this.free(host, r)); T.let = null; if (this.t > 2.1) { this.state = 'rests'; this.t = 0; this.hop = { x: p.x, y: p.y }; } return; }
      // (a tap is no pull: the tree only shivers. Off it he is thrown, to either side, never dropped)
      if (T.tapped) { T.tapped = false; this.offer = false; this.sway.set(r, { t: 0, k: 0.12, side: 1 }); sound.playStep(); }
      // (an old tree: the breath takes hold of it only as it begins, and only if he holds it bent already)
      const begins = b !== 0 && this.wind === 0;
      if (!b) this.took = false; else if (begins) this.took = !!this.pull && this.pull.k >= OLD.held;
      if (!this.pull && !T.let) this.took = false;
      this.wind = b;
      let said = T.let ? pullOf(T.let.dx, T.let.dy, p.facing, T.let.full) : null;
      T.let = null;
      if (said && said.k < BENT.creep) { this.sway.set(r, { t: 0, k: said.k, side: said.side }); said = null; } // (a thumb that only rested, and crept)
      if (said) { this.gave = said.k; this.gaveTo = said.side; }
      const want = this.helped(r, host.t) ? this.asks : null;
      if (said && want && said.side === want.side) { if (r.mouth) { this.take(host, want); return; } this.throws(r, want); return; }
      // (the mouth draws in, and he lets go: it has him)
      if (said && r.mouth && b < -0.1) { this.take(host, withBreath(said, b, r.old, this.took, r.lean, addsTo(r))); return; }
      if (said) {
        const to = withBreath(said, b, r.old, this.took, r.lean, addsTo(r));
        // (the wind has taken it all, or nearly: a hand's breadth up, and back into his leaves, that blow against him. Never nothing)
        if (to.side !== said.side || to.k < HOPS.under) { this.gone = to; this.state = 'hopped'; this.t = 0; this.smoke = null; this.hop = { x: p.x, y: p.y }; this.burst = { x: p.x, y: p.y - 20, t: 0 }; this.blows = -said.side; sound.playLeafPickup(); vibrate(10); return; }
        this.throws(r, to); return;
      }
      const was = this.pull ? this.bend.k : 0;
      this.pull = pullOf(T.dx, T.dy, p.facing, T.full(T.dx, T.dy));
      // (a thumb that was down before he sat counts from now: the tree goes to it, it does not jump)
      if (this.pull && this.t < 0.2) this.pull.k *= this.t / 0.2;
      if (r.bed && !want && !this.moved.has(r) && this.jerked(dt, host, r, this.pull?.k ?? 0)) return;
      let bent = this.pull ? withBreath(this.pull, b, r.old, this.took, r.lean, addsTo(r)) : this.free(host, r);
      this.lent = want && this.pull && this.pull.k >= BENT.creep && this.pull.side === want.side ? Math.min(1, this.lent + dt / HELP.comes) : 0;
      if (this.lent) { const from = bent.k * bent.side, at = from + (want!.k * want!.side - from) * this.lent; bent = { k: Math.abs(at), side: at < 0 ? -1 : 1 }; }
      this.sit(host, bent);
      // (it presses his tree: the wood is heard)
      const press = Math.abs(b) > 0.4 && (!r.old || this.took);
      if (press && !this.pressed) sound.playTreeCreak();
      this.pressed = press;
      if (this.pull) { p.facing = -this.pull.side as 1 | -1; if (Math.floor(this.bend.k * 6) !== Math.floor(was * 6)) { sound.playStep(); vibrate(5); } }
      this.dream(dt, host, b, begins);
      return;
    }
    if (this.state === 'hopped') {
      const u = Math.min(1, this.t / HOPS.s), to = tipAt(this.free(host, r));
      Object.assign(p, { x: this.hop.x + (r.x + to.x - this.hop.x) * u, y: this.hop.y + (r.floor + to.y - this.hop.y) * u - HOPS.up * 4 * u * (1 - u), vx: 0, vy: 0, grounded: false });
      if (u >= 1) { this.wrote(host, r.x, r.floor, { fell: true }); this.miss(); this.open(r, host); sound.playLand(1); }
      return;
    }
    if (this.state === 'whips') {
      const u = Math.min(1, this.t / BENT.whip);
      this.sit(host, { k: this.gone.k * (1 - u), side: this.gone.side });
      if (u < 1) return;
      this.v = throwOf(r, this.gone);
      this.sway.set(r, { t: 0, ...this.gone });
      p.facing = this.v.vx < 0 ? -1 : 1;
      host.toss?.(this.v.up, this.v.vx);
      this.state = 'flies'; this.t = 0;
      return;
    }
    // (he fell: nothing goes dark. The place he went down in is looked at for a moment, and he is on the tree again)
    if (this.state === 'lost') { // (the mist has him; and while the place is still looked at the picture starts back up, so the next leaves are in it when he may pull again)
      const u = Math.max(0, Math.min(1, (this.t - SUNK) / (LOOK - SUNK)));
      Object.assign(p, { vx: 0, vy: 0, y: r.floor + (UNDER + 60) * (1 - u) - (BENT.tall - 60) * u }); if (this.t >= LOOK) { this.miss(); this.fallen(host); } return; }
    // (he flies: the throw is the tree's to the end, nobody steers it and no breath moves it)
    if (this.t > 2 * dt && p.grounded) { this.down(host, false); return; }
    if (p.y > r.floor + UNDER) { this.down(host, true); return; }
    const c = this.crown(p.x, p.y - CROWN.mid, host);
    if (c) { this.caught(c, host); return; }
    // (he let go against the breath, or in the still: he bounces off the rock, whatever it does by the time he is there. After three misses it is kinder: he gets in if it draws just then)
    if (r.mouth && p.x > r.mouth.x - 120) { if (this.worn >= SMOKE.after && this.breath(host, r) < -0.1) this.take(host, this.gone); else this.spit(host); return; }
    p.vx = this.v.vx + Math.sign(this.v.vx) * PHYS.airStop * dt;
  }
  /** the one asleep round its foot: is it bent too fast? Then it stirs, and the tree slips out of his hand (true) */
  private jerked(dt: number, host: PieceHost, r: BentTreeRow, k: number): boolean {
    // (smoothed: a glass tells of a slow finger in little jumps)
    const more = (k - this.felt) * Math.min(1, dt * 8); this.felt += more;
    this.stir = Math.max(0, this.stir + (this.t < 0.3 ? 0 : Math.max(0, more - SOFT.rate * dt)) - (more > SOFT.rate * dt ? 0 : SOFT.calms * dt));
    if (this.stir < SOFT.wakes * (host.easy ? 1.5 : 1)) return false;
    const n = (this.stirred.get(r) ?? 0) + 1; this.stirred.set(r, n); this.stir = this.felt = 0; this.woke = 1; this.why.set(r, 'soft'); this.misses++; this.ever.set(r, this.worn + 1);
    if (n >= SOFT.moves) this.moved.set(r, 0);
    this.sway.set(r, { t: 0, ...this.bend, k: Math.min(1, this.bend.k) }); this.pull = null; this.thumb.reset(); this.waits = 0; sound.playGiantSleeps(); vibrate([20, 30, 20]);
    this.sit(host, this.free(host, r));
    return true;
  }
  private throws(r: BentTreeRow, b: Bend) {
    this.gone = b; this.state = 'whips'; this.t = 0; this.smoke = null; this.leaf.set(r, { x: Math.max((r.ledge?.x0 ?? -Infinity) + 16, Math.min((r.ledge?.x1 ?? Infinity) - 16, r.x + tipAt(b).x)), t: 0 }); vibrate(12); sound.playWhoosh();
  }
  /** the floor under (or up to 150 over) this place */
  private floorAt(host: PieceHost, x: number, y: number) { let top = Infinity; for (const q of host.platforms) if (x > q.x && x < q.x + q.width && q.y > y - 150 && q.y < top && q.y < y + 320) top = q.y; return top; }
  /** ON FOOT BEHIND THE ONE OF SMOKE: it keeps a little ahead, up and down the same steps, and waits round the next one when he hangs back; it never looks round. At its table it sits down */
  private leads(dt: number, host: PieceHost) {
    const w = this.walker, p = host.player;
    if (!w || w.x >= w.to) return;
    w.a = Math.min(1, w.a + dt * 1.6);
    const lead = Math.min(250, host.view.w * 0.36), gap = w.x - p.x, looks = w.look !== undefined && w.x >= w.look, /* (the crest: it stands and looks out till he is beside it) */ go = looks && gap > 90 ? 0 : gap < -60 ? 660 /* (left behind: it hurries, he shall not wait for it at the table) */ : gap < lead ? 330 : gap < lead + 60 ? (330 * (lead + 60 - gap)) / 60 : 0; // (upright the picture is narrow: it stays in it)
    if (looks && gap <= 90) w.look = undefined;
    w.run += (Math.min(1, go / 330) - w.run) * Math.min(1, dt * 8);
    w.x = Math.min(w.to, w.x + go * dt);
    const f = this.floorAt(host, w.x, w.y), ahead = this.floorAt(host, w.x + 46, w.y);
    if (w.air >= 0) { w.air += dt; const u = Math.min(1, w.air / 0.42); const to = Number.isFinite(ahead) && ahead < f ? ahead : f; w.y = w.from + (to - w.from) * u - 46 * 4 * u * (1 - u); if (u >= 1) { w.air = -1; w.y = f; } }
    else if (go > 60 && Number.isFinite(ahead) && Math.abs(ahead - w.y) > 12) { w.air = 0; w.from = w.y; } else if (Number.isFinite(f)) w.y = f;
  }
  /** after a miss: on the same tree again; where something is at stake, on the one before it, and from there no further back. After three misses on a tree he is left on it: now he is shown */
  private fallen(host: PieceHost) {
    const r = this.at!, was = this.rows[this.rows.indexOf(r) - 1];
    if (r.risk && !r.flag && !host.easy && was && !was.mouth && this.setTo !== r && this.misses < 2 && !this.past.has(r)) { this.setTo = was; this.open(was, host); this.sway.set(was, { t: 0, k: 0.7, side: 1 }); return; }
    this.open(r, host);
  }
  /**
   * HE IS IN THE MOUNTAIN'S THROAT, and it tickles. Dark, two eyes. "Hck": a lump jumps up inside the rock, and again. It draws breath, every tree bows to it. Then it coughs him out of
   * the smaller hole, black with soot, head over heels, over the whole day, into the leaves of the next tree. His thumb has nothing to do with it
   */
  private cough(dt: number, host: PieceHost) {
    const p = host.player, r = this.at!, m = r.mouth!, c = m.cough!, n = this.rows[this.rows.indexOf(r) + 1], tall = host.view.h > host.view.w;
    this.soot = 1;
    const t = this.t - COUGH.dark, k = this.lump();
    if (this.out < 0) {
      const x = m.x + 14 + (c.x - m.x - 14) * k, y = m.y + 30 + (c.y + 20 - m.y) * k;
      Object.assign(p, { x: x - ASIDE, y, vx: 0, vy: 0, grounded: true, facing: 1 }); // (his place, not his eyes: Flicker, who floats by him, waits outside)
      host.frame({ x0: x - (tall ? 330 : 600), x1: x + 150, y0: y - 330, y1: y + 210 });
      const h = Math.min(COUGH.hcks, Math.floor(t / (COUGH.tickle / COUGH.hcks)) + 1);
      if (t >= 0 && h > this.hcks) { this.hcks = h; sound.playMountainCough(0); host.shake(0.16); vibrate(30); }
      if (this.hcks === COUGH.hcks && t >= COUGH.tickle) { this.hcks++; sound.playMountainSnore(1); }
      if (t < COUGH.tickle + COUGH.draw) return;
      this.out = 0; this.far_ = 1; this.over = n; sound.playMountainCough(1); host.shake(0.8); vibrate([60, 30, 120]);
      this.puff = { x: c.x - 40, y: c.y, t: 0 };
    }
    // (out: the breath does carry him, this once; he aims at nothing)
    this.out += dt;
    const u = Math.min(1, this.out / COUGH.flies), e = 1 - (1 - u) ** 1.5, to = tipAt(this.free(host, n)), x = c.x + (n.x + to.x - c.x) * e, y = c.y + 20 + (n.floor + to.y - c.y - 20) * u - (tall ? COUGH.high : COUGH.high * 0.55) * 4 * u * (1 - u);
    Object.assign(p, { x, y, vx: 0, vy: 0, grounded: false, facing: -1 });
    const d = dayBox(tall);
    // (first close on him, eyes and all; then the picture opens on the day under him)
    if (this.out < 0.9) host.frame({ x0: x - (tall ? 250 : 520), x1: x + 180, y0: y - 200, y1: y + 260 });
    else host.frame({ x0: Math.min(n.x + d.x0, x - 200), x1: Math.max(n.x + (tall ? 0 : d.x1), x + 150), y0: Math.min(n.floor + d.y0, y - 130), y1: n.floor + d.y1 * (tall ? 0.9 : 1), wide: 2.1, rate: 3 });
    if (u < 1) return;
    // (he sits there and looks down on it a moment longer, till he pulls)
    this.gaze = GAZE.s - 1.7; this.made = true; this.setTo = null;
    this.sway.set(n, { t: 0, k: 1.2, side: -1 });
    this.burst = { x: n.x + to.x, y: n.floor + to.y - CROWN.over, t: 0 };
    sound.playLeafPickup(); vibrate(20);
    this.open(n, host);
  }
  /** how far up inside the rock the lump is, 0..1: it jumps with each "hck" */
  private lump(): number { const t = this.t - COUGH.dark; if (t <= 0) return 0; const each = COUGH.tickle / COUGH.hcks, i = Math.floor(t / each), v = Math.min(1, (t - i * each) / 0.22); return Math.min(1, (i + 1 - (1 - v) ** 2) / COUGH.hcks); }
  /** he is black with soot, two eyes in it: in the throat only the eyes, in the air head over heels, in the leaves it falls off him */
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    // (in the mouth and in the dark: nothing of him to be seen)
    if ((this.state === 'done' || this.state === 'inside') && this.at?.mouth) return true; // (and in the light he is part of what draw() shows there)
    if (this.state === 'done' && this.at?.rest) { ctx.save(); ctx.translate(host.player.x, host.player.y); const up = heroStill(ctx, Math.floor(host.t * 3) % 2 ? 'cheer_a' : 'cheer_b'); ctx.restore(); return up; }
    // (on the chair: crouched, the nearest of his painted poses to sitting; his own picture comes with the paint)
    if (this.state === 'sits' && this.t >= 0.5) { const t = this.t; if (drawHeroSits(ctx, host.player.x, host.player.y, 1, t > 3 && t % 4.6 > 3.1, Math.sin(t * 1.9))) return true; ctx.save(); ctx.translate(host.player.x, host.player.y); const drawn = heroStill(ctx, 'duck', false); ctx.restore(); return drawn; }
    if (this.state === 'lost' && this.t > SUNK) return true;
    if (this.state !== 'cough') return false;
    const p = host.player, t = this.t, blink = (t * 1.7) % 1 < 0.12 ? 0.12 : 1, eyes = (big: number) => { ctx.fillStyle = '#ffffff'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * 9, 0, 6 * big, 7 * big * blink, 0, 0, 7); ctx.fill(); } ctx.fillStyle = '#26262b'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(d * 9 - 1, 0, 2.6 * blink, 0, 7); ctx.fill(); } };
    ctx.save(); ctx.translate(p.x + (this.out < 0 ? ASIDE : 0), p.y - 44);
    if (this.out < 0) { if (this.lump() < 0.05) { if (bentPainted()) paintEyes(ctx, blink < 1, 1.1); else eyes(1.15); } ctx.restore(); return true; }
    // (he comes by quite near to whoever is looking)
    const near = 1 + 1.1 * Math.sin(Math.PI * Math.min(1, this.out / COUGH.flies)); ctx.scale(near, near);
    ctx.rotate(-this.out * 6.2 * Math.max(0.25, 1 - this.out / 4));
    if (bentPainted()) { paintSooty(ctx, blink < 1); ctx.restore(); return true; }
    ctx.fillStyle = ctx.strokeStyle = '#2c2c31'; ctx.lineCap = 'round'; ctx.lineWidth = 11;
    const w = Math.sin(this.out * 21) * 12;
    for (const [x, y, a, b] of [[-14, 0, -44, -18 + w], [14, 0, 44, -18 - w], [-9, 26, -20, 50 - w], [9, 26, 20, 50 + w]] as const) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(a, b); ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(0, 10, 21, 27, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(0, -24, 20, 0, 7); ctx.fill();
    ctx.translate(0, -25); eyes(1.2); ctx.restore();
    return true;
  }
  /** the tree whose leaves he comes through now, one further on than the one that threw him (those he has done let him through: what was done stays done) */
  private crown(x: number, y: number, host: PieceHost) { const from = this.rows.indexOf(this.at!); return this.rows.find((q, i) => { if (i <= from) return false; const t = tipAt(this.free(host, q)); return Math.hypot(x - q.x - t.x, y - q.floor - t.y + CROWN.over) < CROWN.r + (q.old ? CROWN.old : 0); }); }
  private wrote(host: PieceHost, x: number, y: number, more: { fell: boolean; caught?: true }) { this.shots.push({ ...this.gone, tree: this.rows.indexOf(this.at!), x: Math.round(x - this.at!.x), y: Math.round(y - this.at!.floor), t: host.t, ...more }); }
  /** the fine shot: he is in the next tree's leaves, and it swings with him */
  private caught(q: BentTreeRow, host: PieceHost) {
    const p = host.player, t = tipAt(this.free(host, q)), side = this.v.vx < 0 ? 1 : -1;
    this.wrote(host, q.x, q.floor, { fell: false, caught: true });
    this.off = { x: p.x - q.x - t.x, y: p.y - q.floor - t.y };
    this.sway.set(q, { t: 0, k: 1, side });
    this.burst = { x: q.x + t.x, y: q.floor + t.y - CROWN.over, t: 0 }; this.blows = 0;
    this.made = true; this.misses = 0; if (q !== this.setTo) this.setTo = null;
    sound.playLeafPickup(); vibrate(20);
    this.open(q, host);
  }
  private take(host: PieceHost, b: Bend) {
    const p = host.player, r = this.at!;
    this.gone = b; this.smoke = null;
    this.wrote(host, r.mouth!.x, r.mouth!.y, { fell: false, caught: true });
    this.sway.set(r, { t: 0, ...b }); this.hop = { x: p.x, y: p.y }; this.state = 'gulp'; this.t = 0; this.pull = null; this.made = true;
    host.thumbs?.(this.thumb); sound.playWhoosh();
  }
  private spit(host: PieceHost) {
    const p = host.player;
    this.wrote(host, p.x, p.y, { fell: true });
    this.puff = { x: p.x, y: p.y, t: 0 }; this.hop = { x: p.x, y: p.y }; this.state = 'spat'; this.t = 0; p.facing = 1;
    sound.playWhoosh(); vibrate(20);
  }
  private down(host: PieceHost, fell: boolean) {
    const p = host.player, r = this.at!;
    this.wrote(host, p.x, p.y, { fell });
    this.puff = { x: p.x, y: fell ? r.floor + UNDER - 90 : p.y, t: 0 };
    p.vx = 0;
    if (fell) { this.state = 'lost'; this.t = 0; sound.playSplash(1); return; }
    sound.playLand(1);
    const to = this.rows.find((q) => q.ledge && Math.abs(p.y - q.floor) < 6 && p.x > q.ledge.x0 - 20 && p.x < q.ledge.x1 + 20);
    if (to && to !== r && this.rows.indexOf(to) > this.rows.indexOf(r)) { this.made = true; this.misses = 0; this.setTo = null; }
    if (to) { const back = this.rows.indexOf(to) <= this.rows.indexOf(r); if (back) this.miss(); this.climb(back ? r : to, host); } else if (this.astray.has(r)) { this.miss(); this.climb(r, host); } else { if (!r.land || Math.abs(p.y - r.land.floor) >= 200) this.astray.add(r); this.made = true; if (r.land && Math.abs(p.y - r.land.floor) < 200) { this.misses = 0; this.setTo = null; if (r.land.guide && !this.walker) { const n = this.rows[this.rows.indexOf(r) + 1]; this.walker = { x: p.x + Math.min(230, host.view.w * 0.33), y: p.y, to: n.x + n.still!.table - 104, run: 0, air: -1, from: p.y, a: 0, ...(r.land.look ? { look: r.land.look } : {}) }; } } this.shut(host); }
  }
  /**
   * three misses: somebody made of smoke, his arms too long, does it first. His tree of smoke goes back with his pull, HOLDS there while the breath bends it on, and lets go as it is
   * bent far enough. The moment he pulls himself it is gone, unless it flies already
   */
  private dream(dt: number, host: PieceHost, b: number, begins: boolean) {
    const r = this.at!, n = this.next(), s = this.smoke;
    this.waits += dt;
    if (s) {
      s.t += dt;
      if (s.flies) { if (s.t > s.for) { this.smoke = null; this.waits = 0; } return; }
      if (this.pull) { this.smoke = null; this.waits = 0; return; }
      if (r.mouth) {
        // (at the mouth: he pulls, HOLDS while it blows, and lets go with it as it draws)
        s.bend = withBreath({ k: 0.85 * Math.min(1, s.t / SMOKE.pulls) ** 0.7, side: s.want.side }, b, false, false, 0, addsTo(r));
        if (s.t < SMOKE.pulls + SMOKE.holds || b > -0.6) return;
        const q = tipAt(s.bend), secs = 0.8;
        Object.assign(s, { flies: true, t: 0, for: secs, x: q.x, y: q.y, vx: (r.mouth.x - r.x - q.x) / secs, up: 0, to: r.mouth.y - r.floor });
        return;
      }
      // (what his thumb has to give, the breath giving the rest; all of it when the breath has to do more than a thumb can)
      if (r.old) {
        // (an old tree: he pulls all he can and holds, till the breath begins, has hold of it, and bends it far enough)
        const k = Math.min(1, s.t / SMOKE.pulls) ** 0.7;
        if (!b) s.took = false; else if (begins) s.took = k >= OLD.held;
        s.bend = withBreath({ k, side: s.want.side }, b, true, s.took);
      }
      const wind = -s.want.side * addsTo(r) * b, give = Math.max(0, Math.min(1, s.want.k + wind)), k = give * Math.min(1, s.t / SMOKE.pulls) ** 0.7;
      if (!r.old) s.bend = withBreath({ k, side: s.want.side }, b, false, false, 0, addsTo(r));
      if (s.t < SMOKE.pulls + SMOKE.holds || s.bend.side !== s.want.side || s.bend.k < s.want.k - 0.03) return;
      const v = throwOf(r, s.want), dx = Math.abs(landsAt(v.vx, v.up, BENT.tall - (r.floor - n!.y)) ?? 0);
      Object.assign(s, { ...v, flies: true, t: 0, for: dx / Math.max(1, Math.abs(v.vx)) });
      return;
    }
    if (r.day && this.gaze < GAZE.s) return;
    // (it has said goodbye at its table: nobody of smoke comes any more)
    if (this.misses < SMOKE.after || this.blownT >= 0 || !n || this.pull || this.waits < (this.misses === SMOKE.after ? 0.3 : SMOKE.every)) return;
    if (this.soot > 0 || (r.still && this.waits < TEA.done + 0.6)) return;
    const want = this.asks;
    if (want) this.smoke = { t: 0, vx: 0, up: 0, for: 0, flies: false, bend: UPRIGHT, want };
  }
  /** the bend this tree asks for, to the next one: what the one of smoke does, and a sure hand (tools/testlink/bentplay.mjs) */
  get asks(): Bend | null {
    const r = this.at, n = r && this.next();
    if (!r || !n) return null;
    if (r.mouth) return { k: 0.85, side: -1 };
    const mid = bendFor(r, n.x - r.x, r.floor - n.y) ?? bendFor(r, (n.x - r.x) * 0.8, r.floor - n.y);
    return mid && { ...mid, k: r.old ? Math.min(mid.k, OLD.gives + OLD.adds * 0.94) : r.breath ? Math.min(mid.k, 0.94 + addsTo(r)) : Math.min(mid.k, 1) };
  }
  ends() { return this.state === 'done'; }
  /** the look back over the day is his alone: the flag's CHECKPOINT! waits till the view is back, and is dropped if he has flown on by then */
  /** no card of hers on the leaves he aims at (upright "Slide your thumb back..." lay over a part of them: the lead, 12-31) */
  guideDangers(out: Array<{ x0: number; y0: number; x1: number; y1: number }>): void {
    const r = this.at, n = r && this.state === 'on' && !r.mouth && !r.land && !r.goal ? this.rows[this.rows.indexOf(r) + 1] : undefined; if (!n) return;
    const y = n.floor - BENT.tall - CROWN.over, w = CROWN.r; out.push({ x0: n.x - w, y0: y - w, x1: n.x + w, y1: y + w });
  }
  hasTheWord() { return this.state === 'cough' || this.far_ > 0.02 || (!!this.at?.day && this.state === 'on' && this.gaze < GAZE.s); }
  /** the game's general words are not true here ("Fall, and you start again here": a fall costs one throw): what is said in it are its own (ownWords.ts, ENG-W6MUD; the lead, 12-30) */
  readonly ownWords = true;
  respawn(host: PieceHost) { if (this.state !== 'off') this.shut(host); }

  /** the tree; `wind`: the breath on it: its leaves stream the way it goes, and past the thumb's own bend the trunk strains */
  private tree(ctx: CanvasRenderingContext2D, r: BentTreeRow, b: Bend, wind = 0, t = 0, /** the breath has hold of it (an old one) */ took = false) {
    const q = tipAt(b), x = r.x, y = r.floor;
    if (b.k > 1) { q.x += Math.sin(t * 70) * 2.5 * (b.k - 1) * 3; q.y += Math.cos(t * 61) * 2 * (b.k - 1) * 3; }
    // (AN OLD ONE IS PATIENT, and looks it: while it blows, its leaves hang folded: not now. In the still before the next breath they open wide, and stretch: hold on NOW. Held then, they stream with it)
    const shut = r.old && !took ? Math.min(1, Math.abs(wind) * 3) : 0;
    if (bentPainted()) { paintTree(ctx, r, q, b, wind, t, shut); return; }
    ctx.lineCap = 'round';
    for (const [w, c] of [[20, '#55555e'], [13, '#7d7d88']] as const) { ctx.strokeStyle = c; ctx.lineWidth = r.old ? w + 20 : w; ctx.beginPath(); ctx.moveTo(x, y); if (r.lean) { const l = Math.sign(r.lean); ctx.bezierCurveTo(x - l * 46, y - BENT.tall * 0.3, x + l * 44, y - BENT.tall * 0.42, x + q.x * 0.5 + l * 6, y - BENT.tall * 0.62 + (q.y + BENT.tall) * 0.3); ctx.quadraticCurveTo(x + q.x * 0.75, y + q.y - 26 + 18 * Math.min(1, b.k), x + q.x, y + q.y); } else ctx.quadraticCurveTo(x, y - BENT.tall * 0.7, x + q.x, y + q.y); ctx.stroke(); }
    // (a crooked one: a knee in its trunk, there whether he pulls or not)
    if (r.lean) { ctx.strokeStyle = '#55555e'; ctx.lineWidth = 4; for (const [d, h] of [[-13, 0.2], [2, 0.36]] as const) { ctx.beginPath(); ctx.arc(x + Math.sign(r.lean) * d, y - BENT.tall * h, 5, 0, 7); ctx.stroke(); } }
    // (its crown: three leaves that stand on past the tip)
    const a = Math.atan2(q.y + BENT.tall * 0.7, q.x);
    ctx.fillStyle = '#6a6a74';
    // (an old one: rings in its bark, and roots)
    if (r.old) { ctx.strokeStyle = '#55555e'; ctx.lineWidth = 9; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + d * 10, y - 26); ctx.quadraticCurveTo(x + d * 16, y - 4, x + d * 40, y - 3); ctx.stroke(); } }
    const w = Math.min(1, Math.abs(wind) * 1.3), to = wind > 0 ? -Math.PI : 0;
    const big = r.old ? 1.45 : 1;
    for (const d of r.old ? [-1.2, -0.6, 0, 0.6, 1.2] : [-0.75, 0, 0.75]) {
      // (each leaf turns to where the breath goes, the short way round, and flutters in it)
      const own = shut ? a + d * (1 - 0.55 * shut) + (Math.PI - 0.25) * shut * (d < 0 ? -1 : 1) * (0.86 + 0.05 * Math.abs(d)) : a + d, turn = Math.atan2(Math.sin(to + d * 0.5 - own), Math.cos(to + d * 0.5 - own));
      ctx.save(); ctx.translate(x + q.x, y + q.y); ctx.rotate(shut ? own : own + turn * w + Math.sin(t * 23 + d * 5) * 0.16 * w); ctx.scale(big, big); ctx.beginPath(); ctx.ellipse(24 + 6 * w, 0, 24 + 6 * w, 9 - 2 * w, 0, 0, 7); ctx.fill(); ctx.restore();
    }
  }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    if (layer === 'far') { if (bentPainted()) { this.farSmoke(ctx, host); if (this.misty) { ctx.save(); ctx.translate(-host.view.x, -host.view.y); this.mist(ctx, host, this.breath(host, this.at)); ctx.restore(); } /* (behind the pillars: before them it was taken for something that rises) */ paintSpurs(ctx, host.view, host.platforms, host.t); } return; }
    ctx.save();
    // (the look over the day: his own ledges below him are out of the way while it lasts)
    const day = this.far_ > 0.02 ? (this.over ?? this.rows.find((q) => q.day)!) : null, clear = day ? this.far_ : 0;
    if (layer === 'world' && day) { this.sky(ctx, host, clear); ctx.save(); ctx.translate(day.x, day.floor); drawDay(ctx, host.t, clear, host.view.h > host.view.w); ctx.restore(); this.ledge(ctx, host, day); }
    if (layer === 'world') for (const { mouth: m } of this.rows) if (m) {
      // (the mountain's own face, and the mouth: it opens as it blows, and purses as it draws)
      const b = this.breath(host, this.rows.find((q) => q.mouth === m)!), c = m.cough, cg = !!c && this.state === 'cough' && this.at!.mouth === m;
      if (bentPainted()) {
        const o = cg ? (this.out >= 0 ? Math.max(0.35, 1.5 - this.out) : 0.35 + 0.65 * Math.max(0, -b)) : 0.35, k = this.lump(), shut = cg && this.out < 0;
        paintMountain(ctx, m, host.view, { rx: (shut ? 50 : 58) + 9 * b, ry: (shut && this.t > COUGH.dark ? 22 : 80) + 12 * b, ...(c ? { small: { ...c, open: o } } : {}), ...(c && shut && k > 0.05 ? { lump: { x: m.x + 14 + (c.x - m.x - 14) * k, y: m.y + (c.y - m.y) * k, q: 1 + 0.1 * Math.sin(this.t * 40) } } : {}) }); continue;
      }
      ctx.fillStyle = '#8a8a94'; ctx.beginPath(); ctx.moveTo(m.x + 5900, m.y - 4700); ctx.quadraticCurveTo(m.x + 60, m.y - 1700, m.x + 24, m.y - 900); ctx.quadraticCurveTo(m.x - 6, m.y - 560, m.x - 34, m.y - 330); ctx.quadraticCurveTo(m.x - 92, m.y - 60, m.x - 52, m.y + 150); ctx.quadraticCurveTo(m.x - 34, m.y + 270, m.x + 30, m.y + 380); ctx.quadraticCurveTo(m.x + 130, m.y + 900, m.x + 330, m.y + 2600); ctx.lineTo(m.x + 2400, m.y + 2600); ctx.lineTo(m.x + 6100, m.y + 2600); ctx.lineTo(m.x + 6100, m.y - 4700); ctx.fill();
      ctx.fillStyle = '#26262b'; ctx.beginPath(); ctx.ellipse(m.x + 14, m.y, (cg && this.out < 0 ? 50 : 58) + 9 * b, (cg && this.out < 0 && this.t > COUGH.dark ? 22 : 80) + 12 * b, 0, 0, 7); ctx.fill();
      if (c) {
        // (the smaller hole: shut to a slit till it draws breath; and the lump under the rock that jumps up to it)
        const o = cg ? (this.out >= 0 ? Math.max(0.35, 1.5 - this.out) : 0.35 + 0.65 * Math.max(0, -b)) : 0.35;
        ctx.beginPath(); ctx.ellipse(c.x, c.y, 40 * Math.max(0.6, o), 50 * o, 0, 0, 7); ctx.fill();
        const k = this.lump();
        if (cg && this.out < 0 && k > 0.05) { const x = m.x + 14 + (c.x - m.x - 14) * k, y = m.y + (c.y - m.y) * k, q = 1 + 0.1 * Math.sin(this.t * 40); ctx.fillStyle = '#9a9aa5'; ctx.beginPath(); ctx.ellipse(x, y, 62 * q, 54 / q, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#6f6f7a'; ctx.lineWidth = 6; for (const [a0, a1, g] of [[2.6, 3.7, 1.18], [-0.55, 0.55, 1.18]] as const) { ctx.beginPath(); ctx.ellipse(x, y, 62 * g, 54 * g, 0, a0, a1); ctx.stroke(); } }
      }
    }
    if (layer === 'world') {
      if (this.state === 'cough' && this.out >= 0) {
        // (the soot that comes with him: a cloud that rolls out and thins)
        const c = this.at!.mouth!.cough!, u = this.out; ctx.fillStyle = '#4a4a52';
        for (let i = 0; i < 14; i++) { const h = (Math.sin(i * 91.7 + 2) * 9301.7) % 1, g = (Math.sin(i * 47.3 + 5) * 7177.3) % 1, v = 0.35 + 0.65 * Math.abs(h), go = 1 - Math.exp(-u * (1.5 + Math.abs(g))); ctx.globalAlpha = Math.max(0, 0.7 - u * (0.45 + 0.3 * Math.abs(g))); const x = c.x - 40 - 430 * v * go, y = c.y + 190 * g * go - 46 * u, r = 16 + (34 + 30 * Math.abs(h)) * go; if (bentPainted()) { ctx.globalAlpha *= 1.3; paintPuff(ctx, true, i, x, y, r * 1.2); continue; } ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
        ctx.globalAlpha = 1;
      }
    }
    if (layer === 'world' && bentPainted() && clear < 0.98) { ctx.globalAlpha = 1 - clear; paintSteps(ctx, host.view, host.platforms, this.rows.flatMap((r) => r.sleepers ?? [])); ctx.globalAlpha = 1; }
    // (nothing is drawn that the view does not touch: a level has thirty of them)
    const V = host.view, seen = (x0: number, x1: number, y0: number, y1: number) => x1 > V.x && x0 < V.x + V.w && y1 > V.y && y0 < V.y + V.h;
    if (layer === 'world') for (const r of this.rows) {
      for (const q of r.sleepers ?? []) if (seen(q.x0 - 60, q.x1 + 50, q.floor - q.h - 30, q.floor + 10)) drawSleeper(ctx, q.x0, q.x1, q.floor, q.h, host.t, host.player.grounded && host.player.x > q.x0 && host.player.x < q.x1 && Math.abs(host.player.y - q.floor + q.h) < 6 ? 1 : 0);
      if (r !== this.at && !seen(r.x - 420, r.x + 420, r.floor - 420, r.floor + 60)) continue;
      if (clear > 0.02 && r !== day) { if (clear > 0.98) continue; ctx.globalAlpha = 1 - clear; } else ctx.globalAlpha = 1;
      const on = this.at === r && (this.state === 'on' || this.state === 'whips' || this.state === 'pinned'), held = r.pinned && !this.rolled.has(r);
      this.tree(ctx, r, on ? this.bend : held ? { k: PINNED.k, side: -1 } : this.free(host, r), this.breath(host, r), host.t, on && this.took);
      if (r.pinned) this.sleeperOn(ctx, r, host.t);
      // (round its foot, the head on its paws at the right; it lifts it as the tree is jerked)
      if (r.bed) {
        const m = Math.min(1, (this.moved.get(r) ?? 0) / 0.8), u = this.at === r ? Math.min(1, Math.max(this.woke * 1.6, this.stir / SOFT.wakes)) : 0, x = r.x - 34 * m, k = this.at === r ? Math.min(1, this.woke * 2.2) : 0;
        // (a paw comes up from behind it and holds on to the trunk: leave it; and a grunt)
        if (k && bentPainted()) paintPaw(ctx, x - 34, r.floor - 22, r.x - 2, r.floor - 40 - 34 * k);
        else if (k) { ctx.strokeStyle = '#a9a9b4'; ctx.lineWidth = 15; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 30, r.floor - 30); ctx.quadraticCurveTo(x - 44, r.floor - 40 - 40 * k, r.x - 2, r.floor - 40 - 34 * k); ctx.stroke(); }
        drawSleeper(ctx, x - 62 + Math.sin(host.t * 34) * 2.5 * k, x + 34 + Math.sin(host.t * 34) * 2.5 * k, r.floor, 44, host.t + u * Math.sin(host.t * 20) * 0.4, -4.5 * u);
        if (k) { ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = bentPainted() ? '#f3dfe0' : '#7f7f8b'; ctx.lineWidth = 4; for (const d of [-0.5, 0, 0.5]) { const a = -0.7 + d, q = 34 + 10 * (1 - this.woke); ctx.globalAlpha = k; ctx.beginPath(); ctx.moveTo(x + 48 + Math.cos(a) * q, r.floor - 34 + Math.sin(a) * q); ctx.lineTo(x + 48 + Math.cos(a) * (q + 14), r.floor - 34 + Math.sin(a) * (q + 14)); ctx.stroke(); } ctx.restore(); }
      }
      const l = this.leaf.get(r);
      if (l) { const u = Math.min(1, l.t / 0.5), y0 = r.floor - BENT.tall * 0.5; ctx.save(); ctx.translate(l.x + Math.sin(u * 9) * 8 * (1 - u), y0 + (r.floor - 5 - y0) * u); if (bentPainted()) paintShed(ctx); else { ctx.fillStyle = '#26262b'; ctx.beginPath(); ctx.ellipse(0, 0, 17, 6, 0.1, 0, 7); ctx.fill(); } ctx.restore(); }
      ctx.globalAlpha = 1;
    } else {
      // (the petals at the trees' leaves: before the leaves, never behind them)
      if (layer === 'front' && clear < 0.02) for (const c of this.mine) if (!c.collected && seen(c.x - 40, c.x + 40, c.y - 40, c.y + 40)) drawCollectible(ctx, c, host.t, 9, this.mini);
      if (this.puff && this.puff.t < 0.6) { const u = this.puff.t / 0.6; ctx.globalAlpha = 1 - u; ctx.fillStyle = '#f4f4f6'; for (const d of [-1, -0.4, 0.4, 1]) { const x = this.puff.x + d * (14 + 46 * u), y = this.puff.y - 8 - 18 * u * (1 - Math.abs(d) * 0.5); if (bentPainted()) { paintPuff(ctx, false, Math.round(d * 5 + 5), x, y, 10 + 8 * u); continue; } ctx.beginPath(); ctx.arc(x, y, 12 * (1 - u * 0.5), 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
      if (this.burst && this.burst.t < 0.9) { const t = this.burst.t; ctx.fillStyle = '#6a6a74'; ctx.globalAlpha = Math.min(1, (0.9 - t) * 3); for (let i = 0; i < 9; i++) { const a = -0.3 - i * 0.32, v = 150 + (i % 3) * 60; ctx.save(); ctx.translate(this.burst.x + (this.blows ? -this.blows * v * 1.5 * t : Math.cos(a) * v * t), this.burst.y + Math.sin(a) * v * t + 330 * t * t); ctx.rotate(i + t * 9); if (bentPainted()) paintBit(ctx, i); else { ctx.beginPath(); ctx.ellipse(0, 0, 10, 4, 0, 0, 7); ctx.fill(); } ctx.restore(); } ctx.globalAlpha = 1; }
      if (this.soot > 0 && this.state !== 'cough') { const u = 1 - this.soot, p = host.player; ctx.fillStyle = '#2c2c31'; for (let i = 0; i < 16; i++) { const a = i * 2.4, d = 12 + (i % 4) * 8 + u * (30 + (i % 5) * 16); ctx.globalAlpha = 1 - u; const x = p.x + Math.cos(a) * d, y = p.y - 44 + Math.sin(a) * d * 1.2 + 70 * u * u; if (bentPainted()) { paintPuff(ctx, true, i, x, y, 17 * (1 - u * 0.4)); continue; } ctx.beginPath(); ctx.arc(x, y, 15 * (1 - u * 0.7), 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
      if (bentPainted() && this.state === 'cough' && this.out >= 0) paintDrift(ctx, V, host.t, Math.min(1, this.out * 1.6));
      const w = this.walker, table = this.rows.find((z) => z.still);
      if (table && (this.tea >= 0 || w)) drawSmokeTable(ctx, table.x + table.still!.table, table.floor, this.tea >= 0 ? (w ? this.tea + TEA.comes : this.tea) : TEA.comes, this.blownT, !!w && w.x < w.to, this.seat);
      if (w && w.x < w.to) drawSmokeWalker(ctx, w.x, w.y, host.t, w.run, w.air >= 0, w.a);
      if ((this.state === 'inside' || this.state === 'done') && this.at?.mouth?.light) this.won(ctx, host, this.at.mouth);
      if (this.smoke) this.ghost(ctx);
      if (this.lent && this.at && this.state === 'on') this.hands(ctx, this.at, host.t);
      const b = this.breath(host, this.at);
      this.drift += b * 5;
      if (this.misty && !bentPainted()) this.mist(ctx, host, b);
      if (b && this.state === 'on') { this.gust(ctx, host, b); this.fur(ctx, host, b); }
    }
    ctx.restore();
  }
  /** HE HAS WON, and it looks like it: a lantern's light comes up in there, he stands in it with his arms up, and the mountain's next breath out carries sparks of it past whoever is looking */
  private won(ctx: CanvasRenderingContext2D, host: PieceHost, m: { x: number; y: number }) {
    const t = this.state === 'done' ? WIN.done + 1 + this.t : this.t, u = Math.max(0, Math.min(1, (t - WIN.light) / 0.7)), glow = u * (1 + 0.03 * Math.sin(host.t * 5)), x = m.x + 14;
    if (!u) return;
    const paint = bentPainted(), b = this.breath(host, this.at!);
    ctx.save(); if (paint) { ctx.globalAlpha = u; paintLit(ctx, x, m.y, 58 + 9 * b, 80 + 12 * b); ctx.globalAlpha = 0.45 * u; paintLight(ctx, x, m.y + 30, 62 * glow); ctx.globalAlpha = 1; } else { ctx.beginPath(); ctx.ellipse(x, m.y, 58, 80, 0, 0, 7); ctx.clip(); }
    if (!paint) for (const [q, c] of [[96, '#6b5a3a'], [74, '#b9965a'], [50, '#f0d79a'], [28, '#fff6d8']] as const) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, m.y + 14, q * glow, q * 1.12 * glow, 0, 0, 7); ctx.fill(); }
    const up = Math.max(0, Math.min(1, (t - WIN.up) / 0.25)), hop = Math.abs(Math.sin((t - WIN.up) * 7)) * 7;
    if (up) { ctx.globalAlpha = up; ctx.translate(x, m.y + 62 - hop); heroStill(ctx, Math.floor(host.t * 3) % 2 ? 'cheer_a' : 'cheer_b', false); ctx.globalAlpha = 1; }
    ctx.restore();
    // (the light falls out over the rock, and the sparks)
    ctx.save(); if (bentPainted()) { ctx.globalAlpha = 0.17 * u; paintLight(ctx, x - 24, m.y, 215 + 26 * glow); } else { ctx.globalAlpha = 0.22 * u; ctx.fillStyle = '#ffe9b0'; ctx.beginPath(); ctx.ellipse(x - 14, m.y, 96 + 26 * glow, 122 + 26 * glow, 0, 0, 7); ctx.fill(); }
    for (let i = 0; i < 26; i++) { const go = (t - WIN.up - (i % 13) * 0.11) / 2.2; if (go <= 0) continue; const w = go % 1, a = Math.PI + ((i * 0.618) % 1 - 0.5) * 1.9, d = (90 + (i % 5) * 62) * w ** 0.6; ctx.globalAlpha = (1 - w) * u; if (bentPainted()) { paintSpark(ctx, x - 30 + Math.cos(a) * d, m.y + Math.sin(a) * d - 60 * w * w, 10 - 5 * w); continue; } ctx.fillStyle = i % 3 ? '#ffd979' : '#fff6d8'; ctx.beginPath(); ctx.arc(x - 30 + Math.cos(a) * d, m.y + Math.sin(a) * d - 60 * w * w, 5.5 - 3 * w, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  /** the one asleep on the tree's tip; and, rolled off, asleep again beside it */
  private sleeperOn(ctx: CanvasRenderingContext2D, r: BentTreeRow, t: number) {
    const q = tipAt({ k: PINNED.k, side: -1 }), off = this.rolled.get(r), stirs = this.at === r && this.state === 'pinned' && this.t > PINNED.stirs ? Math.sin(this.t * 24) * 3 : 0, u = off === undefined ? 0 : Math.min(1, off / 0.5);
    // (it lies on the ground across the leaves, its head this side of him; it rolls off to the left, away from the tree)
    ctx.save(); ctx.translate(r.x + q.x - 58 - 104 * u + stirs, r.floor - 30 - 46 * Math.sin(Math.PI * u)); ctx.rotate(-Math.PI * 2 * (u < 1 ? u : 0) + stirs * 0.01); drawSleeper(ctx, -78, 66, 30, Math.max(38, -q.y), t); ctx.restore();
  }
  /** (gray only: the toy's own flat backdrop once more, over the ledges the engine drew) */
  private sky(ctx: CanvasRenderingContext2D, host: PieceHost, a: number) {
    if (bentPainted()) { paintDuskAir(ctx, host.view, (this.over ?? this.rows.find((q) => q.day)!).floor, a, host.t); return; }
    const v = host.view, x0 = v.x - 40, y0 = v.y - 40, w = v.w + 80, h = v.h + 80;
    ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.02); ctx.fillStyle = '#d9d9de'; ctx.fillRect(x0, y0, w, h); ctx.fillStyle = '#cdcdd3'; for (let x = Math.floor(x0 / 240) * 240; x < x0 + w; x += 240) ctx.fillRect(x, y0, 60, h); ctx.restore();
  }
  private ledge(ctx: CanvasRenderingContext2D, host: PieceHost, r: BentTreeRow) { const q = host.platforms.find((z) => Math.abs(z.y - r.floor) < 2 && r.x > z.x && r.x < z.x + z.width); if (!q) return; if (bentPainted()) { ctx.globalAlpha = this.far_; paintLedge(ctx, q.x, q.x + q.width, q.y); ctx.globalAlpha = 1; return; } ctx.fillStyle = '#74747c'; ctx.fillRect(q.x, q.y, q.width, q.height); ctx.fillStyle = '#8e8e97'; ctx.fillRect(q.x, q.y, q.width, 8); }
  /** the one of smoke has hold of the tip with him, from the trunk's side where the picture always is, and leans on it */
  private hands(ctx: CanvasRenderingContext2D, r: BentTreeRow, t: number) {
    const q = tipAt(this.bend);
    // (after the goodbye: Dot, both hands on a leaf, flying backwards for all she is worth)
    if (this.blownT >= 0) { ctx.save(); ctx.globalAlpha = this.lent; const w = this.bend.side, x = r.x + q.x + w * 34, y = r.floor + q.y - 8; ctx.strokeStyle = bentPainted() ? '#4a6b48' : '#6a6a74'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(r.x + q.x, r.floor + q.y); ctx.lineTo(x, y + 6); ctx.stroke(); drawDotFrame(ctx, flyFrame(t * 1.6), x, y + Math.sin(t * 30) * 1.5, 0.5, w === 1 ? -1 : 1); ctx.restore(); return; }
    const s = -this.bend.side, x = r.x + q.x + s * 60, y = r.floor + q.y + 34, tip = { x: r.x + q.x + s * 6, y: r.floor + q.y - 4 };
    if (bentPainted()) { ctx.save(); ctx.globalAlpha = 0.85 * this.lent; paintSmoke(ctx, 'push', r.x + q.x + s * 58, r.floor + q.y + 44, s < 0 ? 1 : -1); ctx.restore(); return; }
    ctx.save(); ctx.globalAlpha = this.lent; ctx.lineCap = 'round';
    // (a rim round all of it, so that white on a light sky is somebody and not a patch)
    for (const [c, m] of [['#aeb0c0', 5], ['#ffffff', 0]] as const) {
      ctx.fillStyle = ctx.strokeStyle = c;
      ctx.beginPath(); ctx.ellipse(x, y - 34, 18 + m / 2, 26 + m / 2, s * 0.42, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x + s * 13, y - 68, 17 + m / 2, 0, 7); ctx.fill();
      ctx.lineWidth = 9 + m; for (const d of [-9, 9]) { ctx.beginPath(); ctx.moveTo(x - s * 6, y - 50 + d * 0.6); ctx.quadraticCurveTo(x - s * 34, y - 66 + d, tip.x, tip.y + d * 0.7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + s * 4 + d * 0.8, y - 14); ctx.quadraticCurveTo(x + s * 18 + d, y - 4, x + s * 10 + d, y + 10); ctx.stroke(); }
    }
    ctx.restore();
  }
  private ghost(ctx: CanvasRenderingContext2D) {
    const s = this.smoke!, r = this.at!;
    ctx.save();
    ctx.globalAlpha = 0.85 * (s.flies ? 1 : Math.min(1, s.t * 4)); ctx.fillStyle = ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round';
    let x = r.x, y = r.floor - BENT.tall, vy = -s.up;
    if (s.flies && s.to !== undefined) { const u = Math.min(1, s.t / s.for); x = r.x + s.x! + s.vx * s.for * u * u; y = r.floor + s.y! + (s.to + 34 - s.y!) * u * u; }
    else if (s.flies) for (let q = 0; q < s.t; q += 1 / 60) { vy += (vy < 0 ? PHYS.gravUp : PHYS.gravDown) / 60; x += s.vx / 60; y += vy / 60; }
    else {
      const q = tipAt(s.bend); x += q.x; y = r.floor + q.y;
      if (bentPainted()) paintSmokeTree(ctx, r, q, s.bend); else { ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(r.x, r.floor); ctx.quadraticCurveTo(r.x, r.floor - BENT.tall * 0.7, x, y); ctx.stroke(); }
    }
    if (bentPainted()) { ctx.globalAlpha *= 1.25; paintSmoke(ctx, s.flies ? 'fly' : 'duck', x, y + 6, (s.flies ? s.vx < 0 : s.bend.side > 0) ? -1 : 1); ctx.restore(); return; }
    const w = s.flies ? Math.sin(s.t * 14) * 14 : 26;
    for (const [c, m] of [['#aeb0c0', 5], ['#ffffff', 0]] as const) {
      ctx.fillStyle = ctx.strokeStyle = c; ctx.lineWidth = 9 + m; ctx.beginPath(); ctx.ellipse(x, y - 34, 20 + m / 2, 26 + m / 2, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x, y - 68, 18 + m / 2, 0, 7); ctx.fill();
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + d * 14, y - 46); ctx.quadraticCurveTo(x + d * 44, y - 40 + w * d * (s.flies ? 1 : d), x + d * 62, y - 62 - w * d * (s.flies ? 1 : -d)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + d * 8, y - 14); ctx.lineTo(x + d * 11, y + 4); ctx.stroke(); }
    }
    ctx.restore();
  }
  /** the mist far under him goes with the breath, too: a little and back, a little and back, and then all of it */
  private get misty() { return !!this.at?.breath && this.at.breath !== true && this.state !== 'cough' && this.far_ < 0.2; }
  private mist(ctx: CanvasRenderingContext2D, host: PieceHost, b: number) {
    const v = host.view, r = this.at!, y0 = r.floor + 90;
    ctx.save(); ctx.fillStyle = '#f0f0f4';
    for (let i = 0; i < 9; i++) { const w = 130 + (i % 4) * 46, span = v.w + 500, x = v.x - 250 + ((((i * 271 - this.drift * (1 + (i % 3) * 0.3)) % span) + span) % span); ctx.globalAlpha = 0.5; if (bentPainted()) { ctx.globalAlpha = 0.72; paintMist(ctx, i, x, y0 + (i % 3) * 52 + (i % 2) * 13, w * (1 + 0.3 * Math.abs(b)), 1.55 + (i % 4) * 0.16 - 0.4 * Math.abs(b)); continue; } ctx.beginPath(); ctx.ellipse(x, y0 + (i % 3) * 52, w * (1 + 0.35 * Math.abs(b)), 17 - 4 * Math.abs(b), 0, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  /** his fur blows with it */
  private fur(ctx: CanvasRenderingContext2D, host: PieceHost, b: number) {
    const p = host.player, d = b > 0 ? -1 : 1, w = Math.abs(b);
    if (w < 0.15) return;
    ctx.strokeStyle = '#b9713a'; ctx.lineCap = 'round'; ctx.lineWidth = 4;
    for (let i = 0; i < 5; i++) { const y = p.y - 22 - i * 13, x = p.x + d * (i < 3 ? 17 : 20), f = Math.sin(host.t * 26 + i * 1.7) * 5 * w; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + d * 12 * w, y - 2 + f, x + d * 24 * w, y + f * 1.6); ctx.stroke(); }
  }
  /** the breath is seen on the TREE it presses: short streaks in its leaves and on the side away from the next ledge, never in his way of flight */
  private gust(ctx: CanvasRenderingContext2D, host: PieceHost, b: number) {
    const r = this.at!, n = this.next(), q = tipAt(this.bend), away = n && n.x < r.x ? 1 : -1, dir = b > 0 ? -1 : 1, w = Math.abs(b);
    ctx.save(); ctx.strokeStyle = bentPainted() ? '#f3dfe0' : '#8a8a95'; ctx.lineCap = 'round'; ctx.lineWidth = bentPainted() ? 3 : 4;
    for (let i = 0; i < 6; i++) {
      const u = (host.t * 1.9 + i * 0.377) % 1, go = dir === away ? u : 1 - u, x = r.x + q.x + away * (34 + 76 * go), y = r.floor + q.y - 54 + i * 21 + Math.sin(i * 2.4) * 6;
      ctx.globalAlpha = 0.85 * w * Math.sin(Math.PI * u); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dir * 22 * w, y); ctx.stroke();
    }
    ctx.restore();
  }
}
export const BENT_TREE_PIECE: PieceKind = { id: 'bentTree', start: (stage: GeneratedStage, host: PieceHost) => { if (!stage.bentTrees?.length) return null; wearW9(!stage.gray); bentPainted(); if (stage.bentTrees.some((r) => r.still)) loadHeroSits(); return new BentTreePiece(stage.bentTrees, host, stage.collectibles.filter((c) => c.own && c.type === 'flower'), stage.config.miniIndex); } };
