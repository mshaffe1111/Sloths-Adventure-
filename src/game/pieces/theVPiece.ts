/**
 * pieces/theVPiece — THE V running on a stage (theV.ts, ENG-W6A; direct/lay.ts Beat.theV): he strolls under Pokey, stands still when Pokey does, rings
 * and pokes; goes to eat what falls in; keeps out of mud and light. It asks the engine for a hurt and nothing else. All of it from the stage's rows.
 */
import type { PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { OpenWaterRow } from '../openWater.ts';
import { drawRopeTuck } from '../heroRope.ts';
import { drawAfter, drawRiser, drawWarning, warmRings } from '../ringsArt.ts';
import { GONE, HIM, RINGS, RINGS_HELP, RISERS, ringsAt, ringsHit, SEE, type RingsPhase, type RingsTimes } from '../ringsUp.ts';
import { barkOf, BUMP, givenAt, hangOf, inMud, MUD_OFF, pokeTimes, standFor, TOES, V, V_HELP, V_MOMENTS, type VRow } from '../theV.ts';
import { drawBark, drawBelly, drawBurp, drawFruit, drawGiven, drawLurk, drawMeal, drawMudBank, drawPeep, drawWake, WAKE_LONG, warmV } from '../theVArt.ts';

export type VMode = 'away' | 'stroll' | 'poke' | 'hurry' | 'eat' | 'burp' | 'prod' | 'give' | 'gone';
export interface VFruit { x: number; y: number; vy: number; state: 'hang' | 'fall' | 'in' | 'eaten'; at: number; /** his body knocks it in too */ bump: boolean }
/** him now, on one row: where, how fast, which way he faces, what he is doing and for how long (s) */
export interface VNow {
  row: VRow; w: OpenWaterRow; x: number; v: number; dir: 1 | -1; mode: VMode; t: number;
  /** before he may poke again (s); how long he has been turning (s); how much of him is there to see (0..1) */
  rest: number; turning: number; there: number;
  /** a poke: where, s since its rings began (under 0: none), what it does, how far its top is out (px), how high it goes, how it was begun */
  px: number; since: number; phase: RingsPhase; u: number; top: number; high: number; at: 'root' | 'hang' | 'mud' | 'dry' | 'prod' | 'give'; second: boolean;
  fruit: VFruit[]; meal: number; prodded: number; prodX: number;
  /** how much of his wake's length there is room for (0..1): it ends LIT.wake short of the light behind him */
  tail: number;
  /** how far toward us he passes (px down the water): round the near side of a low root, whose wood hides the water's top */
  near: number;
  /** how long he has walked along with Pokey (s); the fruit given back: once */
  along: number; given: boolean;
  /** he caught nothing: this long he sulks yet (s, V.sulkFor) */
  sulkFor: number;
  /** the side of the spear his head is on: the one he came from */
  side: 1 | -1;
}
/** bark further over his reach than this says nothing of him (px): a marked root's top, a hand over where he hangs */
const BARK = 90;
/** how far under his place on the water his face goes (px): no card on it, it is half the joke */
const FACE = 74;
/** seconds between two small coughs as he stands there with nothing to do */
const COUGH = 4.2;
/** his wake lies this far down the water's face (px): in the open, and passing a low root */
const NEAR = { open: 6, root: 30 } as const;
/** the light (px outside the water that counts as lit): his wake ends this far short of it (30 px clear of where its edge has thinned out to the eye), he stops this far short, and moves off when one comes this near. And
 *  a night's edge: his eyes come out over this much of it */
const LIT = { wake: 64, stop: 22, flee: 16, dusk: 120 } as const;
/** at night: he starts to sink this far from a low root's wood, and is under it this far from it (px) */
const DIVE = { from: 48, to: 24 } as const;
/** how near he comes to a thing he goes to (px) */
const THERE = 8;

/** he hangs by his hands over the water: from a rope, or under a marked root (clawRoot.ts), going round it too */
const hangs = (p: PieceHost['player']): boolean => !!p.hanging;

export class TheVPiece implements StagePiece {
  readonly kind = 'theV';
  readonly layers: readonly PieceLayer[] = ['world', 'front', 'glow'];
  readonly now: VNow[];
  /** the dark there is on this stage (zones.ts 'dark'): in it he rests with his eyes over the water. None: he is drawn as by day, no eyes */
  private readonly nights: ReadonlyArray<{ x0: number; x1: number; top: number; bottom: number }>;
  private readonly t: RingsTimes;
  /** marked roots over his stretches: their undersides, and what those say */
  private readonly bellies: Array<{ x0: number; x1: number; y: number; is: 'wet' | 'dry' }> = [];
  /** the tops over his stretches, and what their bark says */
  private readonly bark: Array<{ x0: number; x1: number; y: number; is: 'wet' | 'dry' }> = [];
  /** how long Pokey has hung still (s), and how far his toes are up (0..1) */
  private still = 0;
  private tuck = 0;
  private px = NaN;
  private py = 0;
  private cough = 0;
  /** how long Pokey has stood or hung still, till he has been seen to stop with him (s) */
  private quiet = 0;
  /** he has once been seen to stop when Pokey did, or it is too late for that: he has poked */
  private noticed = false;
  /** the poke that had him last, till it has been asked about: whose, and did he hang there */
  private had: { q: VNow; hung: boolean } | null = null;

  /** HAD, AND PUT BACK: he leaves Pokey alone from there on till Pokey has moved. A child who has laid the phone down comes back on the same low root, and
   *  lost every heart there without a thumb on it (READ-2, 6-2; the lead: standing still at any put-back place costs nothing). Where he was put back; NaN: he has moved */
  private spared = NaN;

  constructor(stage: GeneratedStage, private readonly easy: boolean) {
    this.t = pokeTimes(easy);
    this.nights = (stage.zones ?? []).filter((z) => z.kind === 'dark');
    this.now = stage.theV!.map((row) => {
      const w = stage.openWater!.find((q) => q.kind === 'gray' && row.x0 >= q.x0 && row.x1 <= q.x1)!;
      for (const p of stage.platforms) if (p.type === 'solid' && !p.bed && p.y < w.y && w.y - p.y < row.reach + BARK && p.x < row.x1 && p.x + p.width > row.x0) this.bark.push({ x0: Math.max(p.x, row.x0), x1: Math.min(p.x + p.width, row.x1), y: p.y, is: barkOf(row, w.y - p.y) });
      for (const c of stage.clawRoots ?? []) if (c.x0 < row.x1 && c.x1 > row.x0 && c.y < w.y && w.y - c.y < 400) this.bellies.push({ x0: c.x0, x1: c.x1, y: c.y + c.thick, is: hangOf(row.reach, w.y - c.y - c.thick, 0) === 'clear' ? 'dry' : 'wet' });
      const q = { row, w, fruit: [], given: false } as unknown as VNow;
      this.reset(q);
      return q;
    });
    warmV();
    warmRings(['spear']);
  }
  private reset(q: VNow) {
    Object.assign(q, { x: (q.row.x0 + q.row.x1) / 2, v: 0, dir: 1, mode: 'away', t: 0, rest: V.first, turning: 0, there: 0, px: NaN, since: -1, phase: 'quiet', u: 0, top: 0, sulkFor: 0, high: q.row.reach, at: 'root', second: false, meal: -1, near: NEAR.open, tail: 1, side: -1, along: 0, prodded: 0, prodX: q.row.prods?.x ?? NaN } satisfies Partial<VNow>);
    q.fruit = (q.row.fruit ?? []).map((f) => ({ x: f.x, y: q.w.y - f.up, vy: 0, state: 'hang', at: 0, bump: !!f.bump }));
  }
  /** where somebody he prods is now, by its name (VRow.prods), for a piece that moves it */
  prodAt(name: string, x: number) { for (const q of this.now) if (q.row.prods?.name === name) q.prodX = Math.max(q.row.x0 + 12, Math.min(q.row.x1 - 12, x)); }

  step(dt: number, host: PieceHost) {
    const p = host.player;
    this.px = p.x; this.py = p.y;
    // (under a marked root the claw counts it; going round one he is as good as creeping)
    this.still = !hangs(p) || p.clawTurn !== undefined ? 0 : p.clawStill ?? (Math.abs(p.vx) < 5 ? this.still + dt : 0);
    if (Math.abs(p.x - this.spared) > V.moved || (!p.grounded && p.vy < 0)) this.spared = NaN;
    let under = false, here = Infinity;
    // (there is one of him: in the stretch Pokey is nearest to, and in no other till he has gone from there)
    for (const q of this.now) here = Math.min(here, this.off(q));
    const gone = this.now.every((q) => q.there <= 0 || this.off(q) === here);
    for (const q of this.now) {
      this.fruits(q, dt, host);
      if (this.off(q) === here) { if (gone || q.mode !== 'away') { this.live(q, dt, host); q.tail = Math.min(this.room(q, host), q.tail + dt / 0.4); } }
      else if (q.mode !== 'away' && q.mode !== 'gone') { q.since = -1; q.phase = 'quiet'; q.top = 0; if ((q.there -= dt / 0.4) <= 0) this.reset(q); }
      else if (q.mode === 'gone') q.there = Math.max(0, q.there - dt / 0.4);
      if (q.mode === 'poke' && Math.abs(q.px - p.x) < 60) under = true;
    }
    // (his toes come up only for a spear: hanging with nobody under him he hangs as ever)
    const want = under && this.still >= TOES.still ? 1 : 0;
    this.tuck += Math.max(-dt / 0.2, Math.min(dt / 0.1, want - this.tuck));
  }
  /** how far Pokey is from a stretch (px, 0: over it) */
  private off(q: VNow): number { return Math.max(0, q.row.x0 - this.px, this.px - q.row.x1); }
  private fruits(q: VNow, dt: number, host: PieceHost) {
    const p = host.player, hit = (p.punching && (p.attackU ?? 1) < 0.6) || p.kicking, flying = !p.grounded && !hangs(p) && !p.climbing;
    for (const f of q.fruit) {
      if (f.state === 'hang' && hit && Math.hypot(p.x + p.facing * 40 - f.x, p.y - 40 - f.y) < 70 || (f.state === 'hang' && f.bump && flying && Math.abs(p.x - f.x) < BUMP.side && p.y - f.y > BUMP.low && p.y - f.y < BUMP.top)) { f.state = 'fall'; f.vy = -60; sound.playHitImpact(false); }
      else if (f.state === 'fall') {
        f.vy += 1400 * dt;
        f.y += f.vy * dt;
        if (f.y >= q.w.y) { f.y = q.w.y; f.state = 'in'; f.at = host.t; sound.playSplash(0); }
      }
    }
  }
  /** may he be at x: never in the light */
  private lit(x: number, host: PieceHost): boolean { return !!host.waterHushed?.(x); }
  /** is a light over him, or so near on one side that he moves off */
  private crowded(q: VNow, host: PieceHost): boolean {
    return this.lit(q.x, host) || this.lit(q.x - LIT.flee, host) !== this.lit(q.x + LIT.flee, host);
  }
  /** how much of his wake's length there is room for behind him: it ends short of the light, and at night at the water's end too */
  private room(q: VNow, host: PieceHost): number {
    let d = 0;
    while (d < WAKE_LONG + LIT.wake && !this.lit(q.x - q.dir * d, host)) d += 4;
    const land = this.nightAt(q.x, q.w.y) > 0 ? (q.dir > 0 ? q.x - q.w.x0 : q.w.x1 - q.x) : WAKE_LONG;
    return Math.max(0, Math.min(d >= WAKE_LONG + LIT.wake ? WAKE_LONG : d - 4 - LIT.wake, land)) / WAKE_LONG;
  }
  /** how far he is under a low root's wood (0..1): at night he sinks as he comes to it, and passes below */
  private under(x: number): number {
    let n = 0;
    for (const b of this.bark) if (b.is === 'wet') n = Math.max(n, Math.min(1, (DIVE.from - Math.max(b.x0 - x, x - b.x1)) / (DIVE.from - DIVE.to)));
    return Math.max(0, n);
  }
  /** is it night at (x, y): 0 by day, 1 well inside a dark place */
  private nightAt(x: number, y: number): number {
    let n = 0;
    for (const z of this.nights) if (y > z.top && y < z.bottom) n = Math.max(n, Math.min(1, Math.min(x - z.x0, z.x1 - x) / LIT.dusk));
    return n;
  }
  /** toward `to`, at most `max` px/s, slow to turn, stopping there; the light's edge stops him */
  private walk(q: VNow, to: number, max: number, dt: number, host: PieceHost) {
    // (a light that has come over him, or up to him: out of it, by the nearest side)
    if (this.crowded(q, host)) {
      let d = 10;
      while (d < 700 && this.lit(q.x - d, host) && this.lit(q.x + d, host)) d += 10;
      const near = !this.lit(q.x, host), s = near ? (this.lit(q.x + LIT.flee, host) ? -1 : 1) : !this.lit(q.x - d, host) && (this.lit(q.x + d, host) || to < q.x) ? -1 : 1, was = q.x;
      q.x = Math.max(q.row.x0 + 12, Math.min(q.row.x1 - 12, q.x + s * V.hurry * dt));
      // (at the bank he is still, and has no wake)
      q.dir = s; q.v = q.x === was ? 0 : s * V.hurry;
      return;
    }
    const far = to - q.x, want = Math.abs(far) < THERE ? 0 : far > 0 ? 1 : -1;
    if (want && want !== q.dir) {
      q.v -= Math.sign(q.v) * Math.min(Math.abs(q.v), V.acc * 1.6 * dt);
      if ((q.turning += dt) >= V.turn) { q.dir = want as 1 | -1; q.turning = 0; }
    } else {
      q.turning = 0;
      // (as fast as still lets him stop there)
      const top = want ? Math.min(max, Math.sqrt(2 * V.acc * Math.max(0, Math.abs(far) - THERE / 2)) + 12) * want : 0;
      q.v += Math.max(-V.acc * 1.6 * dt, Math.min(V.acc * dt * (max > V.speed ? 2 : 1), top - q.v));
    }
    const x = q.x + q.v * dt;
    if (this.lit(x + Math.sign(q.v) * LIT.stop, host)) { q.v = 0; if (Math.abs(this.px - q.x) < 420) host.moment?.(V_MOMENTS.lit); return; }
    q.x = Math.max(q.row.x0 + 12, Math.min(q.row.x1 - 12, x));
  }
  private live(q: VNow, dt: number, host: PieceHost) {
    const p = host.player, r = q.row, off = this.off(q);
    if (q.mode === 'gone') { q.there = Math.max(0, q.there - dt / 0.8); return; }
    if (q.mode === 'away') {
      if (off > SEE || Math.abs(p.y - q.w.y) > 460) return;
      // (he draws himself on the water a little way off, and strolls up)
      const side = off ? (p.x < r.x0 ? 1 : -1) : p.x - r.x0 > 190 ? -1 : 1;
      q.x = standFor(r, p.x + side * 170, q.x); q.dir = -side as 1 | -1; q.mode = 'stroll'; q.rest = V.first; q.v = 0;
      return;
    }
    if (off > GONE) { this.reset(q); return; }
    // (a light over him and no way out of it, at a bank: he is gone under, and there again when it has passed; his wake: room)
    q.there = this.lit(q.x, host) ? Math.max(0, q.there - dt / 0.25) : Math.min(1, q.there + dt / 0.6);
    const by = this.bark.some((b) => b.is === 'wet' && q.x > b.x0 - 24 && q.x < b.x1 + 24) ? NEAR.root : NEAR.open;
    q.near += Math.max(-70 * dt, Math.min(70 * dt, by - q.near));
    q.t += dt;
    q.sulkFor = q.mode === 'stroll' ? Math.max(0, q.sulkFor - dt) : 0;
    if (q.there >= 1 && Math.abs(q.x - p.x) < 260) host.moment?.(V_MOMENTS.seen);
    if (q.mode === 'poke') { this.poke(q, dt, host); return; }
    if (q.mode === 'prod') { this.prod(q, dt, host); return; }
    if (q.mode === 'give') { this.give(q, dt, host); return; }
    if (r.gives && !q.given && p.grounded && givenAt(r, p.x) && Math.abs(p.y - r.gives.floor) < 8) { q.mode = 'give'; q.t = 0; q.since = -1; q.given = true; return; }
    // (Pokey nears the place he gives it back: he leaves whatever he is at and waits there)
    if (r.gives && !q.given && Math.abs(p.x - r.gives.x) < (r.gives.ahead ?? V.give.ahead)) {
      if (q.mode !== 'stroll') this.done(q, V.first);
      q.second = false;
      const x = Math.max(r.x0 + 14, Math.min(r.x1 - 14, r.gives.x));
      this.walk(q, x, V.hurry, dt, host);
      if (Math.abs(q.v) < 5 && Math.abs(q.x - x) < THERE + 2) q.dir = p.x > q.x ? 1 : -1;
      return;
    }
    if (q.mode === 'eat') {
      if (q.t < (r.eat ?? V.eat) * (this.easy ? V.easyEat : 1)) return;
      if (q.meal >= 0) q.fruit[q.meal].state = 'eaten';
      q.mode = 'burp'; q.t = 0;
      if (Math.abs(q.x - p.x) < 620) sound.playBounce();
      host.moment?.(V_MOMENTS.burp);
      return;
    }
    if (q.mode === 'burp') { if (q.t >= V.burp) { q.mode = 'stroll'; q.t = 0; q.rest = V.first; } return; }
    const meal = q.fruit.findIndex((f) => f.state === 'in');
    if (meal >= 0) {
      q.mode = 'hurry'; q.meal = meal;
      this.walk(q, q.fruit[meal].x, V.hurry, dt, host);
      if (Math.abs(q.x - q.fruit[meal].x) < THERE + 4) { q.mode = 'eat'; q.t = 0; q.v = 0; host.moment?.(V_MOMENTS.eats); }
      return;
    }
    // (a neighbour goes where she goes; nobody pokes her while she carries Pokey)
    const her = r.prods ? host.neighbourAt?.(r.prods.name) ?? null : null;
    if (her) this.prodAt(r.prods!.name, her.x);
    if (r.prods && !q.prodded && p.x > r.prods.from && !her?.carries) { q.mode = 'prod'; q.t = 0; q.since = -1; return; }
    const to = standFor(r, p.x, q.x), wait = !off && !q.second && q.rest > V.runIn ? this.behind(q, to, host) : NaN;
    this.walk(q, Number.isNaN(wait) ? to : wait, off || !Number.isNaN(wait) ? V.speed : V.hurry, dt, host);
    // (waiting there he turns to face him, so he is ready to go)
    if (!Number.isNaN(wait) && Math.abs(q.v) < 5 && Math.abs(q.x - wait) < THERE + 2) q.dir = to > q.x ? 1 : -1;
    q.rest = Number.isNaN(this.spared) ? q.rest - dt : Math.max(q.rest, V.first);
    // (he has walked along with him, and now they have both stopped: Pokey may notice that, before the first poke of all)
    if (!this.noticed && !off && !r.known) {
      if (Math.abs(p.vx) > 40 && Math.abs(q.v) > 40) q.along += dt;
      this.quiet = Math.abs(p.vx) < 5 && (p.grounded || hangs(p)) ? this.quiet + dt : 0;
      if (q.along >= V.along && this.quiet >= V.both) {
        if (Math.abs(q.v) < 10) { this.noticed = true; q.rest = Math.max(q.rest, V.after); host.moment?.(V_MOMENTS.stops); }
        else q.rest = Math.max(q.rest, 0.1);
      } else if (q.t < V.notice) q.rest = Math.max(q.rest, 0.1);
    }
    // a small cough, now and then, when he has stood a while
    if (Math.abs(q.v) < 10 && (this.cough += dt) > COUGH) { this.cough = 0; if (Math.abs(q.x - p.x) < 300) sound.playPot(0); }
    if (q.rest > 0 || off || q.there < 1 || p.invincibleTimer > 0 || !(p.grounded || hangs(p)) || p.y > q.w.y - 4) return;
    // (the second of two comes at once, from where he is)
    const near = q.second ? V.at * 3 : V.at;
    if (Math.abs(q.x - to) > near || (!hangs(p) && !q.second && Math.abs(q.v) > 40) || this.lit(q.x, host) || this.lit(p.x, host)) return;
    const up = q.w.y - p.y;
    q.at = hangs(p) ? 'hang' : barkOf(r, up) === 'dry' ? 'dry' : inMud(r, p.x) || Math.abs(to - p.x) > 2 ? 'mud' : 'root';
    q.high = q.at === 'dry' ? Math.min(r.reach, up - 20) : r.reach;
    this.noticed = true;
    q.mode = 'poke'; q.t = 0; q.since = 0; q.side = -q.dir as 1 | -1;
    q.px = q.at === 'root' ? Math.max(r.x0 + 10, Math.min(r.x1 - 10, p.x)) : to;
    this.phase(q, host);
  }
  /** where he waits between two pokes: a little way behind him, on this side of any mud or light; NaN: nowhere, he waits under him */
  private behind(q: VNow, to: number, host: PieceHost): number {
    const f = host.player.facing;
    for (const d of [-f, f]) { const x = standFor(q.row, to + d * V.aside, q.x); if (Math.abs(Math.abs(x - to) - V.aside) < 3 && !this.lit(x, host) && !this.lit((x + to) / 2, host)) return x; }
    return NaN;
  }
  private poke(q: VNow, dt: number, host: PieceHost) {
    const p = host.player, r = q.row;
    q.since += dt;
    // (hanging, he walks along under him as he rings, as quick as a claw creeps, a hand ahead of him and no turning first; it comes up where he will be. On a root it comes up where it rang)
    if (q.at === 'hang' && q.since < this.t.rings) {
      if (hangs(p)) { const to = standFor(r, p.x + p.vx * V.lead, q.x); if (Math.abs(to - q.x) > THERE) q.dir = to > q.x ? 1 : -1; this.walk(q, to, V.hurry, dt, host); }
      q.px = q.x;
    }
    else { q.v = 0; q.x += Math.max(-V.speed * dt, Math.min(V.speed * dt, q.px - q.x)); }
    if (q.since < this.t.rings && this.lit(q.px, host)) { this.done(q, V.pause.normal); return; }
    this.phase(q, host);
    if (q.phase === 'hang' && Math.abs(q.px - p.x) < 60) {
      if (q.at === 'hang' && this.still > TOES.still) host.moment?.(V_MOMENTS.short);
      else if (q.at === 'dry') host.moment?.(V_MOMENTS.dry);
    }
    if (q.phase === 'hang' && q.at === 'mud' && inMud(r, p.x)) host.moment?.(V_MOMENTS.mud);
    if (q.since < this.t.rings + this.t.up) return;
    // (a poke that had him never gets here: he is put back, and it begins again. So this one had nobody)
    const cross = this.twice(q);
    q.second = cross; q.sulkFor = cross ? 0 : V.sulkFor;
    this.done(q, cross ? V.again - this.t.rings : q.at === 'dry' ? V.dry : V.pause[this.easy ? 'easy' : 'normal']);
  }
  /** cross, he pokes again at once */
  private twice(q: VNow): boolean { const c = q.row.cross; return !!c && !this.easy && !q.second && this.px > c[0] && this.px < c[1] && q.at !== 'dry'; }
  private done(q: VNow, rest: number) { q.mode = 'stroll'; q.t = 0; q.rest = rest; q.since = -1; q.phase = 'quiet'; q.top = 0; }
  /** he prods somebody, twice, politely; nothing comes of it, and he goes */
  private prod(q: VNow, dt: number, host: PieceHost) {
    const her = host.neighbourAt?.(q.row.prods!.name) ?? null;
    if (her) this.prodAt(q.row.prods!.name, her.x);
    if (q.since < 0) {
      this.walk(q, q.prodX, V.speed, dt, host);
      if (Math.abs(q.x - q.prodX) < THERE + 4 && !her?.carries) { q.since = 0; q.at = 'prod'; q.high = V.prodHigh; q.px = q.x; }
      return;
    }
    q.since += dt;
    this.phase(q, host, V.prodRings);
    if (q.since < V.prodRings + this.t.up) return;
    q.since = -1; q.phase = 'quiet'; q.top = 0;
    if (++q.prodded >= (q.row.prods!.times ?? V.prods)) { q.mode = 'gone'; host.moment?.(V_MOMENTS.gone); }
  }
  /** he is at the bank, and up beside Pokey's ear comes the spear, slowly, a fruit on its point; it waits, it sinks, a cough; he is gone */
  private give(q: VNow, dt: number, host: PieceHost) {
    const g = q.row.gives!, G = V.give, x = Math.max(q.row.x0 + 14, Math.min(q.row.x1 - 14, g.x));
    if (q.since < 0) {
      this.walk(q, x, V.hurry, dt, host);
      if (Math.abs(q.x - x) < THERE + 4) { q.since = 0; q.at = 'give'; q.px = x; q.v = 0; q.side = g.x < x ? 1 : -1; q.high = q.w.y - g.floor + G.ear; }
      return;
    }
    q.since += dt;
    const s = q.since, was = q.phase, ease = (u: number) => u * u * (3 - 2 * u);
    q.phase = s < G.up ? 'rise' : s < G.up + G.hold ? 'hang' : s < G.up + G.hold + G.down ? 'drop' : 'quiet';
    q.u = 0.5;
    q.top = q.high * (q.phase === 'rise' ? ease(s / G.up) : q.phase === 'hang' ? 1 : q.phase === 'drop' ? 1 - ease((s - G.up - G.hold) / G.down) : 0);
    if (was !== 'rise' && q.phase === 'rise') sound.playSplash(2);
    // (the line while the fruit is still held out to him)
    if (was === 'rise' && q.phase === 'hang') host.moment?.(V_MOMENTS.gives);
    if (was === 'hang' && q.phase === 'drop') sound.playPot(0);
    if (q.phase === 'quiet') { q.since = -1; q.top = 0; q.mode = 'gone'; }
  }
  private phase(q: VNow, host: PieceHost, rings = this.t.rings) {
    const was = q.phase, s = ringsAt(q.since, { ...this.t, rings }, q.high), near = Math.abs(q.px - host.player.x) < 420;
    // (it stops dead at its height: an inch is an inch)
    q.phase = s.phase; q.u = s.u; q.top = Math.min(q.high, s.top);
    if (q.at === 'root' && (s.phase === 'rings' || s.phase === 'rise')) host.waterShiver?.(q.px, s.phase === 'rise' ? 1 : 0.35 + 0.65 * s.u);
    if (was === s.phase || !near) return;
    if (s.phase === 'rings') sound.playSplash(2);
    else if (s.phase === 'rise') { sound.playSplash(0); host.shake(0.06); }
    else if (s.phase === 'hang' && q.at === 'dry') sound.playLogKnock(false);
    else if (was === 'drop') sound.playSplash(1);
  }

  /** his toes' height over the water as he hangs (px) */
  private toes(q: VNow): number { return q.w.y - this.py + 86 - (this.still >= TOES.still ? TOES.up : TOES.down); }
  hurts(host: PieceHost): PieceHurt | null {
    const p = host.player;
    if (p.invincibleTimer > 0) return null;
    for (const q of this.now) {
      if (q.top < 14 || q.at === 'prod' || q.at === 'give') continue;
      const had = hangs(p) ? Math.abs(p.x - q.px) < RISERS.spear.half + HIM.half && this.toes(q) < q.top : ringsHit('spear', q.px, q.w.y, q.top, p.x, p.y);
      if (had && !(p.swim && this.lit(q.px, host))) { this.had = { q, hung: hangs(p) }; return { amount: 1, fromX: q.px, toRoot: true, safe: (x, feet) => this.safe(x, feet) }; }
    }
    return null;
  }
  /** he had him, or his water did (the engine's help ladder asks, helpRung.ts): the line is about him */
  helpFor(x: number): { k: string; text: string; past: number } | null {
    const q = this.now.find((n) => x > n.row.x0 - 40 && x < n.row.x1 + 40);
    if (!q) { this.had = null; return null; }
    const hung = this.had?.q === q && this.had.hung;
    this.had = null;
    return { k: `v:${q.row.x0}`, text: hung ? V_HELP : RINGS_HELP, past: q.row.x1 + 1 };
  }
  /** put back or at his flag: he comes strolling up again, and what was eaten hangs there again */
  respawn(host: PieceHost) { for (const q of this.now) this.reset(q); this.still = 0; this.tuck = 0; this.spared = host.player.x; }
  /** ground no spear of his reaches: off his water, dry bark, or what stands over the mud */
  private safe(x: number, feet: number): boolean {
    return this.now.every(({ row, w }) => x < row.x0 - MUD_OFF || x > row.x1 + MUD_OFF || feet > w.y || barkOf(row, w.y - feet) === 'dry' || inMud(row, x));
  }

  guideWants(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) {
    for (const q of this.now) {
      if (q.there <= 0 || Math.abs(q.x - this.px) > 520) continue;
      out.push({ x0: q.x - 60, x1: q.x + 60, y0: q.w.y - 34, y1: q.w.y + q.near + FACE });
      // (and where he will come up, under Pokey: the card is out of the way before he is there)
      if (q.at === 'give' && q.since >= 0) out.push({ x0: q.px - 70, x1: q.px + 70, y0: q.w.y - q.high - 30, y1: q.w.y + q.near + FACE });
      if (!this.off(q)) out.push({ x0: this.px - 70, x1: this.px + 70, y0: q.w.y - 34, y1: q.w.y + q.near + FACE });
      for (const f of q.fruit) if (f.state === 'hang' && Math.abs(f.x - this.px) < 420) out.push({ x0: f.x - 30, x1: f.x + 30, y0: f.y - 50, y1: f.y + 34 });
    }
  }
  guideDangers(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) {
    for (const q of this.now) if (q.since >= 0 && q.at !== 'give' && Math.abs(q.px - this.px) < 560) out.push({ x0: q.px - 84, y0: q.w.y - q.row.reach - 10, x1: q.px + 84, y1: q.w.y + q.near + FACE });
  }

  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    const p = host.player;
    return !!hangs(p) && this.tuck > 0.02 && drawRopeTuck(ctx, p, host.t, this.tuck);
  }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x - 90, x1 = v.x + v.w + 90, t = host.t;
    if (layer === 'world') {
      // (a mud bank stands before the legs of the roots over it: behind them it was a stain in the water; READ-2, DIRECT-62)
      for (const q of this.now) for (const m of q.row.mud ?? []) if (m.x1 > x0 && m.x0 < x1) drawMudBank(ctx, m.x0, m.x1, q.w.y);
      for (const b of this.bark) if (b.is === 'dry' && b.x1 > x0 && b.x0 < x1) drawBark(ctx, Math.max(b.x0, x0), Math.min(b.x1, x1), b.x0, b.x1, b.y);
      for (const b of this.bellies) if (b.x1 > x0 && b.x0 < x1) drawBelly(ctx, b.is, x0, x1, b.x0, b.x1, b.y);
      for (const q of this.now) {
        for (const f of q.fruit) if (f.x > x0 && f.x < x1) drawFruit(ctx, f.x, f.y, q.row.fruit![q.fruit.indexOf(f)].up, q.w.y, f.state, t, v.y - 8);
      }
      return;
    }
    if (layer === 'glow') {
      // (over the dark, in view px: his eyes, where he goes and where he rests; not while he eats, burps or pokes: then he is seen by that)
      if (this.nights.length) for (const q of this.now) {
        if (q.there <= 0 || q.x < x0 || q.x > x1 || q.mode === 'eat' || q.mode === 'burp' || q.since >= 0) continue;
        drawPeep(ctx, q.x - v.x, q.w.y - v.y, q.dir, q.there * this.nightAt(q.x, q.w.y), this.under(q.x), t);
      }
      return;
    }
    for (const q of this.now) {
      if (q.there <= 0 || q.x < x0 || q.x > x1) continue;
      // (he caught nothing: he sulks as he goes, and there is no wake of him till he is over it; at night he is his eyes, as ever)
      const day = this.nights.length ? 1 - this.nightAt(q.x, q.w.y) : 1, sulkFor = q.sulkFor > 0 && q.since < 0 && q.mode === 'stroll' ? Math.min(1, q.sulkFor / 0.3) * day : 0;
      if (sulkFor > 0) drawLurk(ctx, q.x, q.w.y + q.near, q.side, sulkFor, 0, t, true);
      if (q.mode === 'eat') drawMeal(ctx, q.x, q.w.y, q.t, t);
      else if (q.mode === 'burp') drawBurp(ctx, q.x, q.w.y, q.t / V.burp);
      else if (q.phase === 'quiet' || q.at === 'mud') { const n = this.nights.length ? this.nightAt(q.x, q.w.y) : 0; drawWake(ctx, q.x, q.w.y + q.near * (1 - n), q.v, q.dir, q.there * (1 - sulkFor) * (1 - n * this.under(q.x)), t, q.tail, 1 - n); }
      if (q.since < 0) continue;
      const rings = q.at === 'prod' ? V.prodRings : this.t.rings;
      if (q.at === 'give') {
        // (slowly, so nothing of the warning: no rings, no splash; the fruit on the point, a hand down it)
        drawLurk(ctx, q.px, q.w.y + q.near, q.side, Math.min(1, q.since / 0.8) * Math.min(1, Math.max(0, V.give.up + V.give.hold + V.give.down - q.since) / 0.5), q.top, t);
        if (q.top > 0) { drawRiser(ctx, 'spear', q.px, q.w.y, q.top, 'quiet', 0); drawGiven(ctx, q.px, q.w.y, q.top); }
        continue;
      }
      // (himself, under the skin of it: he comes up under the rings, looks, and it is his arm the spear is in)
      drawLurk(ctx, q.px, q.w.y + q.near, q.side, Math.min(1, Math.max(0, q.since / rings - 0.12) / 0.4) * (q.at === 'prod' || this.twice(q) || day < 1 ? Math.min(1, Math.max(0, (rings + this.t.up + 0.1 - q.since) / 0.3)) : 1), q.top, t);
      if (q.phase === 'rings') drawWarning(ctx, q.px, q.w.y, q.u, q.since, 60);
      else if (q.phase !== 'quiet') drawRiser(ctx, 'spear', q.px, q.w.y, q.top, q.phase, q.u);
      const after = (q.since - rings - RINGS.rise - RINGS.hang - RINGS.drop * 0.6) / 0.6;
      if (after >= 0 && after < 1) drawAfter(ctx, q.px, q.w.y, after, 60);
    }
  }
}

export const THE_V_PIECE: PieceKind = { id: 'theV', start: (stage, host) => (stage.theV?.length ? new TheVPiece(stage, host.easy) : null) };
