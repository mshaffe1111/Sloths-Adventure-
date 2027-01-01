/**
 * pieces/risePiece — EVERY HOLE LETS THE HEAT IN on the piece hook (9-2; ENG-W5G; riseHeat.ts has the rule, riseArt.ts the look, direct/lay.ts Beat.rises lays it). It stops his head at each crust, breaks it,
 * floats him and throws him. His paws on a hole's edge are ceilingStone.ts's own. It never hurts him, and names no stage. `log`: what happened and when, for the tests.
 */
import { HUD_BAND } from '../cameraFollow.ts';
import { inRise, paintSide, paintStand, wearRise } from '../risePaint.ts';
import { sound } from '../audio.ts';
import type { PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Platform } from '../types.ts';
import { PHYS } from '../physics.ts';
import { CEIL, holdUnder, newPaws, pawsOn, slabsOf, type CeilingStone, type Paws } from '../ceilingStone.ts';
import { ASK, JAWS, LEDGE, BREATH, BRISK, breathAt, fillOf, FLARE, TRIES, breakAt, breaks, CHICK, COPY, SLIP, FIRST, HEAL, healsAt, hiddenIn, noMiddle, stepHeal, warmAgain, WALL_W, warmed, fullOf, GIFT, giftYs, heatAt, linesOf, newRise, openAt, RISE, RISE_HEAT, SEAT, riseV, lineFor, sectionOf, noThree, overIt, riseYs, stepRise, type RiseRow, type RiseRun } from '../riseHeat.ts';
import { HEAT, newHeatRun, paceOf, stepHeat, type HeatRun } from '../heatGround.ts';
import { askHeat, drawHotHim, drawFootSteam, drawSteam, drawStoryPose, hotFoot, warmHeat } from '../heatArt.ts';
import { heroStill } from '../heroSprite.ts';
import { drawSeatLight } from '../riseSeat.ts';
import { drawCollectible } from '../vectorArt.ts';
import type { Collectible } from '../types.ts';
import { drawAnswer, drawAsk, drawBack, drawWalls, drawBits, drawBreath, drawFlare, drawCat, drawCheer, drawDay, drawChick, drawGlow, drawGrown, drawSmoke, drawThick, SMOKES, type Smoke, drawCrusts, drawHeat, drawPlume, drawPractice, drawPuffs, type Bit } from '../riseArt.ts';

export interface RiseLaid { row: RiseRow; /** each floor's cells: the middle, and its two rims, by platform id */ ids: Array<Array<{ mid: number; rims: [number, number] }>>; walls: number[] }
export function layRise(row: RiseRow, put: (p: { x: number; y: number; width: number; height: number }) => number): RiseLaid {
  const ys = riseYs(row), rim = (RISE.w - RISE.hole) / 2;
  return { row, ids: row.floors.map((f, i) => [...f.cells].map((_, c) => { const x = row.x + c * RISE.w, one = (a: number, width: number) => put({ x: a, y: ys[i + 1], width, height: RISE.thick }); return { mid: one(x + rim, RISE.hole), rims: [one(x, rim), one(x + RISE.w - rim, rim)] }; })), walls: (row.walls ?? []).map((w) => put({ x: row.x + w.c * RISE.w, y: ys[w.f], width: WALL_W, height: row.floors[w.f - 1].up })) };
}
export const RISE_MOMENTS = { hole: 'rise:hole', floats: 'rise:floats', line: 'rise:line', thrown: 'rise:thrown', short: 'rise:short', cork: 'rise:cork', pop: 'rise:pop', crack: 'rise:crack', ring: 'rise:ring', out: 'rise:out', answer: 'rise:answer', shows: 'rise:shows', kind: 'rise:kind' } as const;
export type RiseWhat = 'hole' | 'bump' | 'floats' | 'thrown' | 'shut' | 'blows' | 'fell' | 'cork' | 'pop' | 'crack' | 'ring' | 'out' | 'sits' | 'kind' | 'answer' | 'heals' | 'seat' | 'wakes' | 'gives' | 'sign' | 'catch' | 'flare' | 'burns' | 'copy' | 'chick' | 'nest' | 'shows' | 'petal' | 'cheer' | 'breath';
const GAP: CeilingStone = { kind: 'c', phase: 'open', t: 0, bump: -1, blink: 0 };
const OPEN: CeilingStone = { kind: 'o', phase: 'open', t: 0, bump: -1, blink: 0 }, SHUT: CeilingStone = { kind: 'p', phase: 'shut', t: 0, bump: -1, blink: 0 };

/** how much of the picture's top lies behind the hearts and the bar (world px) */
const hudOf = (v: PieceHost['view']): number => (v.w > v.h ? HUD_BAND.land : HUD_BAND.port) / v.zoom;

export class RisePiece implements StagePiece {
  readonly kind = 'rise';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  /** (its back wall: the note, the flag and the rest are drawn over it) */
  readonly paintsOver = 'world' as const;
  /** (the last chimney's fire, all that costs a heart here, is never lit on Easy: `light`; riseHeat.test.ts THE LAST CHIMNEY) */
  readonly neverOnEasy = true as const;
  readonly run: RiseRun;
  readonly ys: number[];
  readonly log: Array<{ t: number; what: RiseWhat; f: number; c: number; n?: number }> = [];
  /** he is being thrown by a chimney, or has just come out over its new floor */
  thrown = false;
  /** the highest floor he has stood on, and the one he stands on */
  best = 0; at = 0;
  private readonly mids: Platform[][];
  /** the rims of crust that was never there */
  private readonly gone: Platform[];
  /** crust that breathes, and whether it is gone now; its clock */
  private readonly breath: Array<{ f: number; c: number; ps: Platform[]; open?: boolean; /** how often he has fallen through it */ falls?: number }>; beat = 0;
  /** NEVER MORE THAN TWO FLOORS: he has fallen past one already, and the next one down bears him, hole or gap, till he has stood a moment (three holes in three columns, and he drifted from one to the next) */
  private net: { f: number; t: number } | null = null;
  private nets(dt: number, p: { x: number; y: number; vy: number; grounded: boolean }) {
    const q = this.net;
    if (q) { q.t = p.grounded || q.t > 0 ? q.t + dt : 0; if (q.t > 0.5 || p.y > this.ys[q.f] + 4 || (!p.grounded && p.vy < -60)) this.net = null; }
    else if (!p.grounded && p.vy > 0 && this.at >= 3 && p.y > this.ys[this.at - 1] - 4 && p.y <= this.ys[this.at - 2] && this.at - 2 > sectionOf(this.row, Math.min(this.at, this.row.floors.length - 1)).base) this.net = { f: this.at - 2, t: 0 };
  }
  private gap(f: number, c: number) { return this.net?.f !== f && this.row.floors[f - 1].cells[c] === 'o' || this.breath.some((q) => q.f === f && q.c === c && q.open); }
  private was: { x: number; y: number } | null = null;
  private stood = -Infinity;
  /** his paws on each floor's edges, one by one (one for all, and the edge of floor 4 set him down on floor 2) */
  private paws: Paws[] = [];
  private dt = 1 / 30;
  private floated = false;
  /** how long one hole's heat has held him with nothing to break over it (s) */
  private hung = 0; /** so often he has come down since it tired of him */ private downs = 0;
  /** how long he has stood (s) */
  private rest = 0;
  private readonly bump = new Map<string, number>();
  private bits: Bit[] = [];
  private puffs: Array<{ x: number; y: number; t: number; seen?: boolean; down?: true }> = [];
  /** how hot he is (heatGround.ts), and since when the holes blow (s) */
  heat: HeatRun = newHeatRun(RISE_HEAT); hot = false; private blown = 0; private foot = -1;
  /** lifts that fell short of the roof he is under */
  private knockedAt = -9;
  private short = 0; private under = -1;
  /** the cork: which of his floors, where he is, how long so */
  private nth = 0; private squash = 0; /** how long somebody has stood in his way (s) */ private wedged = 0;
  cat: { phase: 'none' | 'friend' | 'lid' | 'waits' | 'comes' | 'stuck' | 'flies' | 'sits' | 'home' | 'waves'; t: number; c: number; x: number; y: number; vy: number; over?: boolean; home?: number } = { phase: 'none', t: 0, c: 0, x: 0, y: 0, vy: 0 };
  /** the last floor: his crack, the ring on its way, lying there, lifting him; -1: not yet */
  end: { c: number; t: number; phase: 'crack' | 'lies' | 'lifts' | 'gone' } | null = null;
  /** what somebody up there sends back for his puffs */
  smokes: Smoke[] = []; private sent = 1; private lastSent = -9;
  private readonly sides: Array<[boolean, boolean]>;
  constructor(readonly laid: RiseLaid, stage: GeneratedStage) {
    this.ys = riseYs(laid.row); this.paws = this.ys.map(newPaws);
    this.place9 = stage.config;
    this.run = newRise(laid.row.floors.length); askHeat(); if (sectionOf(laid.row, 0).roof === laid.row.seat) this.run.grace = SEAT.longer;
    this.mids = laid.ids.map((f) => f.map((q) => stage.platforms.find((p) => p.id === q.mid) as Platform));
    this.breath = laid.row.floors.flatMap((f, i) => [...f.cells].flatMap((k, c) => (k === 'b' ? [{ f: i + 1, c, ps: [laid.ids[i][c].mid, ...laid.ids[i][c].rims].map((id) => stage.platforms.find((p) => p.id === id) as Platform) }] : [])));
    this.gone = laid.ids.flatMap((f, i) => f.flatMap((q, c) => (laid.row.floors[i].cells[c] === 'o' ? q.rims.map((id) => stage.platforms.find((p) => p.id === id) as Platform) : [])));
    if (laid.row.friend && !laid.row.cats?.length) this.befriend();
    if (laid.row.chick) { const q = laid.row.chick; this.chick = { phase: 'sits', t: 0, x: this.midX(q.c), y: this.ys[q.f] }; }
    if (laid.row.later) this.first = { t: 99, x: 0, y: 0, at: 0, floor: 0, cut: true };
    const w = laid.row.x + laid.row.floors[0].cells.length * RISE.w, at = (x: number, y: number) => stage.platforms.some((q) => x > q.x && x < q.x + q.width && Math.abs(q.y - y) < 6) && !stage.platforms.some((q) => x > q.x && x < q.x + q.width && q.y < y - 6 && q.y + q.height > y - CEIL.tall);
    this.sides = this.ys.map((y) => [at(laid.row.x - 12, y), at(w + 12, y)]);
  }
  private get row() { return this.laid.row; }
  private midX(c: number) { return this.row.x + (c + 0.5) * RISE.w; }
  private stones(f: number): CeilingStone[] { return this.laid.ids[f - 1].map((_, c) => (this.gap(f, c) ? GAP : this.net?.f !== f && openAt(this.run, f, c) && !this.corked(f, c) ? OPEN : SHUT)); }
  /** THE FIRST ANSWER: since his first hole (s, from when he stands), where that was, and where theirs lies down; it is a sausage */
  first: { t: number; x: number; y: number; at: number; floor: number; /** a flick ended his watching (it is his jump) */ cut?: boolean } | null = null;
  /** the petals that ride in the chimney that goes through, and the roofs whose petals he has had */
  gifts: { roof: number; c: number; at: Array<{ y: number; had: boolean }> } | null = null;
  private readonly gave = new Set<number>();
  /** he has come out over a high roof: since then (s) */
  private cheers = Infinity;
  /** the roofs he has been shown, held sideways; how long he has stood still */
  private readonly looked = new Set<number>(); private calm = 0;
  private readonly petal = {} as Collectible;
  private readonly place9: GeneratedStage['config'];
  settle() { warmHeat(new Set()); }
  /** the floor whose line he stops: as a cork, or later where he sits and waits for him */
  private get catOn(): number | undefined { return this.seated ? this.row.seat : this.row.cats?.[this.nth] ?? (this.cat.phase === 'none' ? undefined : this.row.friend?.f); }
  private befriend() { const q = this.row.friend!; Object.assign(this.cat, { phase: 'friend', t: 9, c: q.c, x: this.midX(q.c), y: this.ys[q.f], vy: 0, over: false }); }
  /** HE KEEPS IT OPEN (riseHeat.ts SEAT): he sits in the roof somebody copies in, or is on his way in or out of it; and once he has been thrown up out of it that hole stays */
  private seated = false; /** pictures in which his face was clear of the hearts; how often the view has gone up to it, and when last (s) */ private faceSeen = 0; private drawn = false; private seatLooks = 0; private seatLooked = -9; private kept = false; /** this crust breaks by itself */ private byItself = false; private blownOn = 0;
  private sitDown(host: PieceHost, c: number) { const F = this.row.seat!; this.seated = true; this.blownOn = 0; Object.assign(this.cat, { phase: 'lid', t: 0, c, x: this.midX(c), y: this.ys[F] - 190, vy: 0, over: false }); this.say(host, 'seat', F, c); sound.playGlide(1); }
  /** somebody has knocked on the rock beside him */
  private wakes(host: PieceHost) { if (!this.seated || this.cat.phase !== 'lid') return; Object.assign(this.cat, { phase: 'waits', t: 0 }); this.say(host, 'wakes', this.row.seat!, this.cat.c); sound.playPot(1); }
  /** he is out of the picture: from there he goes on to where he sits next */
  private away() { this.seated = false; if (this.row.friend) this.befriend(); else this.cat.phase = 'none'; }
  /** true: he is up here, and no cork */
  private seats(dt: number, host: PieceHost): boolean {
    const F = this.row.seat, q = this.cat, r = this.run;
    if (F === undefined || !this.seated) return false;
    q.t += dt;
    if (this.at >= F) { this.kept = true; this.away(); return true; }
    const Y = this.ys[F];
    if (q.phase === 'lid') {
      const sat = q.y >= Y + 26; q.y = Math.min(Y + 26, q.y + SEAT.drops * dt); if (!sat && q.y >= Y + 26) { sound.playLand(0.6); host.shake(0.1); }
      // (held sideways he is out of the picture, and upright his face is behind the hearts: the first time it goes up to him and comes back; a press ends it, and if that was before he was seen it goes again. From then on his shadow says it)
      if (sat && this.faceSeen < SEAT.seen && this.seatLooks < (this.drawn ? SEAT.looks : 1) && q.t > 0.3 && host.t - this.seatLooked > 2.5 && host.player.grounded && !(host.steer ?? 0)) { this.seatLooks++; this.seatLooked = host.t; const v = host.view, top = hudOf(v), face = Y - SEAT.face; if (v.y + top > face) host.travel?.({ path: [[v.x + v.w / 2, face - top + v.h / 2]], go: 0.4, hold: 0.55, back: 0.35, keeps: true, quick: 0.15 }); }
      this.blownOn = sat && r.holes[F - 1] === q.c && r.holes[F - 2] === q.c && r.cold !== q.c && fullOf(r, host.easy) >= 1 ? this.blownOn + dt : 0;
      if (this.blownOn >= SEAT.under) { Object.assign(q, { phase: 'flies', t: 0, vy: -RISE.pops }); this.kept = true; this.pops(host, F); }
      return true;
    }
    if (q.phase === 'flies') q.y += q.vy * dt;
    else { q.y -= SEAT.leaves * dt; if (r.holes[F] === q.c && q.t > SEAT.shuts) { r.shuts.push({ f: F, c: q.c, t: 0 }); r.holes[F] = -1; r.above = 0; this.place(); } }
    if (q.t > 0.5 && q.y < Math.min(Y - 150, host.view.y - 70)) this.away();
    return true;
  }
  /** the cork is fast in this hole */
  private corked(f: number, c: number) { return (this.cat.phase === 'stuck' || this.cat.phase === 'lid') && this.catOn === f && this.cat.c === c; }
  /** may he break it, as he comes at it now (thrown or not) */
  private can(f: number, c: number, thrown: boolean) { return !(this.end && f >= this.ys.length - 3 && c !== this.end.c) && (breaks(this.row, f, c, thrown) || (thrown && this.run.free && this.row.floors[f - 1]?.cells[c] === 'n')); }
  /** rock there, now: no line goes through */
  private solid(f: number, c: number) { const k = this.row.floors[f - 1]?.cells[c]; return k === 'p' || ((k === 'f' || k === 'm') && !openAt(this.run, f, c)) || (k === 'n' && !this.run.free); }
  /** the little one, and its nest */
  chick: { phase: 'sits' | 'in' | 'flies' | 'home'; t: number; x: number; y: number } | null = null;
  /** help has come in its room: from now on it hops in with him. (He took each line himself, the one that was opened for him too, bumped, and it was cold before the little one had its turn: 27 times over) */
  private along = false;
  private little(dt: number, host: PieceHost) {
    const q = this.chick, k = this.row.chick;
    if (!q || !k) return;
    q.t += dt;
    if (q.phase === 'home') { if (!this.run.free && q.t >= CHICK.off) { this.run.free = true; this.crumbs(k.f + 1, this.nestC); this.say(host, 'nest', k.f + 1, this.nestC); } return; }
    const m = this.midX(k.c), Y = this.ys[k.f], roof = this.ys[k.f + 1] + RISE.thick;
    if (q.phase === 'flies') {
      // (up in the rush, and over to its mother)
      const nx = this.midX(this.nestC), ny = roof + 74, d = Math.hypot(nx - q.x, ny - q.y);
      if (q.y > ny + 40) q.y -= CHICK.flies * dt; else { const go = Math.min(1, (CHICK.flies * 0.7 * dt) / Math.max(1, d)); q.x += (nx - q.x) * go; q.y += (ny - q.y) * go; }
      if (d < 14) { q.phase = 'home'; q.t = 0; this.say(host, 'chick', k.f + 1, this.nestC); sound.playStar(1); sound.playGlide(1); }
      return;
    }
    const open = this.run.holes[k.f] === k.c, line = open && this.run.holes[k.f - 1] === k.c && fullOf(this.run, host.easy) >= 1 && this.run.cold !== k.c, to = open && !line ? m + (k.c < this.mids[0].length / 2 ? 84 : -84) : m;
    q.x += (to - q.x) * Math.min(1, dt * 8); q.y = Y - Math.min(20, Math.abs(to - q.x) * 0.6);
    if (!line) { q.phase = 'sits'; return; }
    if (q.phase === 'sits') { if (this.along) q.x = m; if (Math.abs(q.x - m) < 12) { q.phase = 'in'; q.t = 0; } return; }
    if (q.t >= (this.along ? CHICK.along : CHICK.waits)) { q.phase = 'flies'; q.t = 0; sound.playWhoosh(); }
  }
  private get nestC() { return this.row.floors[this.row.chick!.f].cells.indexOf('n'); }
  /** HE COPIES ME: what he will make up there, and when */
  copies: { t: number; c: number; roof: number; /** as help: whoever sits there moves over */ helps?: true } | null = null;
  private copy(dt: number, host: PieceHost) {
    const q = this.copies;
    if (!q) return;
    q.t += dt;
    if (this.at >= q.roof) { this.copies = null; return; }
    if (q.t < COPY.after) return;
    if (q.roof === this.row.seat) {
      if (this.kept) { this.copies = null; return; }
      if (this.seated && this.cat.phase !== 'lid') return;
      // (somebody sits in the one there is: he up there knocks, and it gives a few crumbs, no more)
      if (this.seated && !q.helps && q.c !== this.cat.c) { this.copies = null; this.crumbs(q.roof, q.c); this.bump.set(`${q.roof}:${q.c}`, 0.01); sound.playKnock(); return; }
    }
    const r = this.run, old = r.holes[q.roof]; this.copies = null;
    if (old === q.c) { this.crumbs(q.roof, q.c); return; }
    if (old >= 0) r.shuts.push({ f: q.roof, c: old, t: 0 });
    r.shuts = r.shuts.filter((k) => k.f !== q.roof || k.c !== q.c); r.holes[q.roof] = q.c; r.above = q.roof;
    // (over a line he has bumped in just now, and that is spent: there is a way through now, so it blows again. It stayed cold under the ocelot, who sat down over it, and a child waited there for good)
    if (r.cold === q.c) { r.cold = -1; r.since = 0; }
    // (his puff comes down out of it, as mine goes up)
    this.puffs.push({ x: this.midX(q.c), y: this.ys[q.roof] + 40, t: 0, seen: true, down: true }); this.crumbs(q.roof, q.c);
    this.say(host, 'copy', q.roof, q.c); sound.playCrumble(); if (q.roof === this.row.seat) this.sitDown(host, q.c); this.place();
  }
  private place() { this.mids.forEach((q, i) => q.forEach((p, c) => { p.broken = this.gap(i + 1, c) || (this.net?.f !== i + 1 && openAt(this.run, i + 1, c) && !this.corked(i + 1, c)); })); for (const p of this.gone) p.broken = true; for (const q of this.breath) for (const p of q.ps) p.broken = !!q.open && this.net?.f !== q.f; }

  step(dt: number, host: PieceHost) {
    const p = host.player, was = fullOf(this.run, host.easy);
    const inIt = (f: number, c: number) => Math.abs(p.x - this.midX(c)) < RISE.hole / 2 + CEIL.half && p.y > this.ys[f] + 1 && p.y - CEIL.tall < this.ys[f] + RISE.thick;
    for (const q of stepRise(this.run, dt, inIt)) this.say(host, 'shut', q.f, q.c);
    if (was < 1 && fullOf(this.run, host.easy) >= 1) { const l = linesOf(this.run); this.say(host, 'blows', 0, l.length, Math.max(0, ...l.map((q) => q.n))); if (l.some((q) => q.n > 1)) sound.playWhoosh(); else if (l.length) sound.playHiss(1); }
    for (const [k, v] of this.bump) { if (v + dt * 5 >= 1) this.bump.delete(k); else this.bump.set(k, v + dt * 5); }
    for (const b of this.bits) { b.t += dt; b.vy += 1500 * dt; b.x += b.vx * dt; b.y += b.vy * dt; }
    this.bits = this.bits.filter((b) => b.t < 0.7);
    for (const q of this.puffs) q.t += dt;
    this.puffs = this.puffs.filter((q) => q.t < 1.3);
    noThree(this.run, this.ys, p.y);
    // (it never closes on him: it waits till he is out of it)
    this.beat += dt; { const now = breathAt(this.beat, host.easy); for (const q of this.breath) { if (q.open && this.was && this.was.y <= this.ys[q.f] + 1 && p.y > this.ys[q.f] + 1 && Math.abs(p.x - this.midX(q.c)) < RISE.w / 2 + CEIL.half) q.falls = (q.falls ?? 0) + 1; /* (twice: it stays) */ const b = { open: now.open && !this.end && (q.falls ?? 0) < BREATH.stays && !(this.run.holes[q.f + 1] === q.c && this.run.holes[q.f + 2] === q.c) }; /* (never under a line of his: he would fall three floors) */ if (b.open || !q.open || Math.abs(p.x - this.midX(q.c)) > RISE.w / 2 + CEIL.half || p.y <= this.ys[q.f] + 1 || p.y - CEIL.tall > this.ys[q.f] + RISE.thick) { if (q.open !== b.open && Math.abs(this.at - q.f) < 2 && this.at < this.ys.length) sound.playHiss(b.open ? 1 : 0); q.open = b.open; } } }
    this.ledge(dt, host); this.nets(dt, p); this.room(); this.flares(dt, host);
    this.grows(dt, host, inIt); this.copy(dt, host); this.little(dt, host);
    // (a high roof he has come out over: shut, now)
    if (p.x > this.row.x - 20 && p.x < this.row.x + this.mids[0].length * RISE.w + 20) for (let f = 1; f < this.ys.length; f++) if (p.y <= this.ys[f] && this.run.holes[f] >= 0 && !(this.end && this.end.phase === 'lifts') && overIt(this.row, this.run, f)) {
      this.at = Math.max(this.at, f); this.best = Math.max(this.best, f);
      // (through a roof somebody else had opened: one roof a throw all the same. He shot on, through two more crusts)
      if (this.thrown) { this.thrown = false; this.cheers = 0; this.say(host, 'cheer', f, Math.floor((p.x - this.row.x) / RISE.w)); sound.playStar(2); host.shake(0.3); host.toss?.(Math.sqrt(2 * PHYS.gravUp * 12)); }
    }
    if (p.grounded) {
      const f = this.ys.findIndex((y) => Math.abs(p.y - y) < 4);
      if (f >= this.slid) this.slid = 0;
      if (f >= 0 && p.x > this.row.x - 30 && p.x < this.row.x + this.mids[0].length * RISE.w + 30) { if (f < this.at) this.say(host, 'fell', f, this.at - f); this.at = f; this.best = Math.max(this.best, f); }
      // (and who hops on the spot has come down again as well as who stands: `rest` never counted up for him, the heat stayed tired of him, and he hopped there under an open shaft for good. 12-29)
      if (this.air) this.downs = this.hung > RISE.tires ? this.downs + 1 : 0;
      this.hop();
      // (not under the mirror with no middle: there his line has to stand, cold, while he goes down for the last hole)
      if (this.run.cold >= 0 && !this.flare && !noMiddle(this.row, sectionOf(this.row, Math.min(this.at, this.row.floors.length - 1)).roof)) warmAgain(this.run, this.at);
      this.stood = p.y; this.paws = this.ys.map(newPaws); this.thrown = false; this.floated = false;
      // (tired of him: till he has stood clear of the holes, or a while)
      if (this.lets && (this.at < this.lets.f || (this.lets.t += dt) > 0.3)) this.lets = null;
      this.rest += dt; if (this.rest > RISE.rests || this.downs > RISE.downs || !linesOf(this.run).some((q) => Math.abs(p.x - this.midX(q.c)) < RISE.half + 12)) { this.hung = 0; this.downs = 0; }
    }
    this.answer(dt, host); this.asks(dt, host); this.gift(host); this.lookUp(dt, host); this.cheers += dt;
    this.kindly(host); this.warm(dt, host); if (!this.seats(dt, host)) this.cork(dt, host); this.last(dt, host); this.home(dt, host); this.answers(dt, host);
    if (!p.grounded) { this.rest = 0; this.air = true; }
    // THE HEAT HAS HIM (a corked line has none)
    const h = p.climbing || p.hanging || this.cat.phase === 'stuck' || this.cat.phase === 'comes' || this.lastOne || (this.lets && !p.grounded) ? null : this.down(this.lidOff(heatAt(this.row, this.ys, this.run, p.x, p.y, host.easy)));
    // (nothing over it that his head can break: it tires of him)
    if (h && !h.last && this.ys[h.top] - p.y > 8 && !this.can(h.top + 1, h.c, h.n > 1) && !(h.n > 1 && openAt(this.run, h.top + 1, h.c))) this.hung += dt;
    if (h && this.hung <= RISE.tires) {
      // (a launch, never cut short by a thumb off the glass, as a tapped jump is)
      host.toss?.(-riseV(this.row, this.ys, h, p.y, p.vy, dt));
      // (the rush takes him to its middle: at its edge his head knocked on the rim of a roof that was open for him)
      if (h.n > 1 && !h.last) { const m = this.midX(h.c), d = p.x - m, in2 = RISE.hole / 2 - CEIL.half - 4; if (Math.abs(d) > in2) p.x = m + Math.sign(d) * Math.max(in2, Math.abs(d) - 700 * dt); }
      if (h.n > 1 && !h.last && !this.thrown) { this.thrown = true; this.say(host, 'thrown', h.top, h.c, h.n); if (this.solid(h.top + 1, h.c)) this.miss(1); sound.playWhoosh(); host.shake(0.15); host.moment?.(RISE_MOMENTS.thrown); }
      if (h.n === 1 && !h.last && !this.floated) { this.floated = true; this.say(host, 'floats', h.top, h.c); sound.playPot(0); this.puffs.push({ x: this.midX(h.c), y: this.ys[h.top] - 20, t: 0.5, seen: true }); if (h.top + 1 === sectionOf(this.row, this.at).roof) this.miss(1); host.moment?.(RISE_MOMENTS.floats); }
    }
    // (the whole of what he is in, side to side, from the floor he starts on to over its high roof: he sees it before his first hole.
    //  Sideways from the floor he is on: the whole of it all the time made him a tenth of the picture)
    const w = this.mids[0].length * RISE.w, top = this.ys.length - 1, sec = sectionOf(this.row, Math.min(this.at, top - 1)), wide = host.view.w > host.view.h, over = this.at >= top || p.y < this.ys[top];
    // (the rest: the picture goes over to where the wall is open)
    const out = this.row.rest !== undefined && this.at === this.row.rest, aside = out ? w / 2 + 40 + Math.max(0, Math.min(150, this.row.x - 100 - p.x)) : 0, x0 = this.row.x - 6 - aside, x1 = this.row.x + w + 6 - aside;
    if (over) host.frame({ x0, x1, y0: this.ys[top] - RISE.out - 60, y1: this.ys[top] + 40, still: 'both' });
    // (sideways close: the floor he is on low in the picture, and as he flies, he)
    else if (wide) { const foot = (this.thrown ? Math.min(this.ys[this.at], p.y + 120) : this.ys[this.at]) + 34; host.frame({ x0, x1, y0: foot - 220, y1: foot, foot: 0.96, still: 'both' }); }
    else host.frame({ x0, x1, y0: Math.min(p.y - 110, this.ys[sec.roof] - (this.end ? 190 : 34)), y1: Math.max(p.y, this.ys[sec.base]) + 44, still: true });
    this.dt = dt; this.was = { x: p.x, y: p.y };
    this.place();
  }
  /** the balcony, and the way up over its sill: how many hops fell short, whether he is in one now, how long he has been about it (s), and that the breath has him (riseHeat.ts LEDGE) */
  private hopped = { short: 0, hops: false, stands: false, t: 0, carried: false };
  private ledge(dt: number, host: PieceHost) {
    const r = this.row.rest, p = host.player, q = this.hopped; if (r === undefined) return;
    const x = p.x - this.row.x, low = this.ys[r], high = this.ys[r + 1];
    q.t = this.at === r && !(p.grounded && p.y <= high + 4) ? q.t + dt : 0;
    if (p.grounded) { if (p.y <= high + 4) q.short = 0; else if (q.hops) q.short++; q.hops = q.carried = false; q.stands = p.y - low < 4 && p.y > high + 40 && x < 0; return; }
    // (it has him, whichever way he leans: over the sill)
    // (first out from under it, and in only when his feet are over it: drawn in too soon he knocked on the rock inside, fell, was taken out again, and so on for good. READ-2, 12-29)
    if (q.carried) { const to = p.y <= high - 4 ? LEDGE.in : -LEDGE.out / 2; p.x += Math.max(-LEDGE.draws * dt, Math.min(LEDGE.draws * dt, to - x)); return; }
    // (and in the room behind the door: the draft goes out, and takes him along, hop by hop. The rock is low in there, a hop is short: so twice as fast)
    if (q.t > LEDGE.long && x > -LEDGE.out / 2) p.x -= LEDGE.draws * (x > 0 ? 2 : 1) * dt;
    if (!q.stands || p.vy >= 0) return; q.stands = false; q.hops = x > -LEDGE.from;
    // (from beside it only who goes that way; and who has been here so long already is taken from anywhere)
    const long = q.t > LEDGE.long; if (!long && (q.short < LEDGE.short || x < -LEDGE.from || (x < -LEDGE.out && p.vx <= 0))) return;
    q.carried = long; host.toss?.(Math.sqrt(2 * PHYS.gravUp * LEDGE.high)); this.puffs.push({ x: p.x, y: p.y + 6, t: 0, seen: true }, { x: p.x, y: p.y + 40, t: 0.35, seen: true }); sound.playWhoosh(); this.say(host, 'breath', r, -1);
  }
  /** he slides into his own hole, beside which he has knocked */
  private slip: { f: number; c: number; x: number } | null = null;
  /** the floor whose hole he was slid into last, till he has stood on it: who comes down again and knocks there once more means the next slab. (A slow thumb was slid back into his old hole for a minute) */
  private slid = 0;
  private slides(host: PieceHost) {
    const q = this.slip, p = host.player;
    if (!q) return false;
    if (this.run.holes[q.f] !== q.c || this.corked(q.f, q.c) || p.grounded) { this.slip = null; return false; }
    const d = q.x - p.x, go = SLIP.goes * this.dt; p.x += Math.abs(d) <= go ? d : Math.sign(d) * go; p.y = this.ys[q.f] + RISE.thick + CEIL.tall; p.vy = 0; p.vx = 0;
    if (Math.abs(d) <= go) { this.slip = null; host.toss?.(Math.sqrt(2 * PHYS.gravUp * (RISE.thick + CEIL.tall + SLIP.over)) + (PHYS.gravUp * this.dt) / 2); }
    return true;
  }
  /** his tries in this room */
  private helping = false; private signed = false; private base = 0; private hops = 0; private high = 0; private air = false;
  private tries = 0; private miss(by: number) { this.short += by; this.tries += by; }
  private room() {
    const { base } = sectionOf(this.row, Math.min(this.at, this.row.floors.length - 1));
    // (a room higher up; not one he has only dropped out of, to the landing, and comes back to: his tries were forgotten each time)
    if (base > this.base) { this.base = base; this.hops = 0; this.high = base; this.signed = this.answered = false; this.tries = 0; this.run.grace = sectionOf(this.row, base).roof === this.row.seat ? SEAT.longer : 0; }
    this.run.slow = this.tries >= COPY.tries && this.row.floors[sectionOf(this.row, base).roof - 1].cells[0] === 'm' ? COPY.waits : 0;
    this.run.brisk = base ? BRISK.later : BRISK.first;
  }
  /** he is down from a hop, no higher than he was */
  private hop() {
    if (!this.air) return;
    this.air = false;
    if (this.at > this.high) { this.high = this.at; return; }
    if (++this.hops > TRIES.free) this.miss(TRIES.hop);
  }
  /** THE LAST CHIMNEY catches fire */
  flare: { c: number; top: number; /** the floor it burns from */ foot: number; t: number; burns: boolean; /** so long he has been off his feet since it lit (s) */ air?: number } | null = null; private blew = 0; private singed = false;
  private get stakes() { return sectionOf(this.row, Math.min(this.at, this.row.floors.length - 1)).roof === this.row.floors.length && this.row.fire === true && (hiddenIn(this.row, this.row.floors.length) < 0 || this.answered); }
  /** where the hidden place of this roof is has been shown him: before that nothing catches fire, or he is burnt for asking */
  private answered = false;
  private flares(dt: number, host: PieceHost) {
    const q = this.flare, l = linesOf(this.run).find((k) => k.n > 1), p = host.player;
    if (!q) {
      this.blew = l && !this.end && !host.easy && this.stakes && l.c !== this.run.cold && fullOf(this.run, host.easy) >= 1 && !this.thrown ? this.blew + dt : 0;
      if (this.blew > FLARE.after) this.light(host, l!.c, l!.top);
      return;
    }
    // (it warns whoever can go: he sinks back through the line for 2.3 s, his thumb can do little, and it burnt him before he stood: the lead's play, 12-28)
    if (!p.grounded) q.air = (q.air ?? 0) + dt;
    q.t = q.burns || p.grounded || (q.air ?? 0) > FLARE.sinks || !this.inFire(p) ? q.t + dt : Math.min(q.t + dt, Math.max(q.t, FLARE.falls));
    if (!q.burns && q.t >= FLARE.warns) { q.burns = true; q.t = 0; this.singed = false; this.say(host, 'burns', q.top, q.c); sound.playWhoosh(); host.shake(0.2); }
    else if (q.burns && q.t >= FLARE.burns) this.flare = null;
  }
  private light(host: PieceHost, c: number, top: number) { if (host.easy || !this.stakes || this.flare || this.end) return; this.flare = { c, top, foot: Math.max(0, top - Math.max(2, linesOf(this.run).find((q) => q.c === c && q.top === top)?.n ?? 2)), t: 0, burns: false }; this.run.cold = c; this.blew = 0; this.say(host, 'flare', top, c); sound.playRockWarn(); }
  /** the fire's column: from the floor under its line to the roof over it */
  private inFire(p: { x: number; y: number }) { const q = this.flare; return !!q && Math.abs(p.x - this.midX(q.c)) < FLARE.half && p.y > this.ys[q.top + 1] + RISE.thick && p.y <= this.ys[q.foot] + 1; }
  hurts(host: PieceHost): PieceHurt | null {
    if (!this.flare?.burns || this.singed || !this.inFire(host.player)) return null;
    this.singed = true; return { amount: 1, fromX: this.midX(this.flare.c), hold: true };
  }
  /** crust grows back over his holes; and what has grown back gives way under him */
  private tread = 0; private alone = 0;
  /** the floor that has just given to let him DOWN: no heat has him till he stands again (its hole made the line under him longer, and it threw him back up through it, over and over) */
  private lets: { f: number; t: number } | null = null;
  private grows(dt: number, host: PieceHost, inIt: (f: number, c: number) => boolean) {
    const p = host.player, busy = this.thrown || !!this.end || ['comes', 'stuck', 'flies'].includes(this.cat.phase), line = linesOf(this.run).filter((q) => q.n > 1);
    // (never while he is thrown through it, or somebody sits in the line)
    for (const f of stepHeal(this.row, this.run, dt, host.easy, (f, c) => busy || inIt(f, c) || (((this.cat.phase === 'lid' && this.cat.c === c) || (this.chick?.phase === 'in' && this.row.chick!.c === c)) && line.some((q) => q.c === c && f <= q.top && f > q.top - q.n)))) { this.say(host, 'heals', f, this.run.weak[f]); sound.playLand(0.3); this.miss(TRIES.left); this.run.grace = Math.min(HEAL.most, this.run.grace + HEAL.more); }
    // (NOBODY IS EVER SHUT BETWEEN TWO FLOORS, in no room, whatever shut it: with no hole and no gap where he stands, there is a weak place. A third hole in his line shut the lowest, the roof was
    //  solid, he sank back on to it, and there he was for good: READ-2, 12-27)
    const f = this.at, sec = sectionOf(this.row, f), cells = this.row.floors[f - 1]?.cells ?? '';
    if (p.grounded && f > sec.base && f < sec.roof && this.run.holes[f] < 0 && this.run.weak[f] < 0 && !cells.includes('o')) this.run.weak[f] = [...cells].reduce((a, k, i) => (k === 't' && (a < 0 || Math.abs(this.midX(i) - p.x) < Math.abs(this.midX(a) - p.x)) ? i : a), -1);
    const c = this.run.weak[f] ?? -1;
    this.tread = healsAt(this.row, f) && p.grounded && c >= 0 && this.run.holes[f] < 0 && Math.abs(p.y - this.ys[f]) < 4 && Math.abs(p.x - this.midX(c)) < RISE.hole / 2 - 8 ? this.tread + dt + (this.rest < dt * 1.5 ? HEAL.bears : 0) : 0;
    // (every way shut up here: it gives by itself. A thumb that waited for something to happen stood there for eight minutes)
    // (and hopping there he is just as shut in: he bobbed between two floors for half a minute. Where his next hole is made already and the day falls, there it gives: his line stands)
    const { base, roof } = sec, in2 = f > base && f < roof && c >= 0 && this.run.holes[f] < 0 && !busy;
    this.alone = in2 ? this.alone + dt : 0;
    if (this.tread < HEAL.bears && (this.alone < HEAL.alone || !p.grounded)) return;
    if (this.tread < HEAL.bears && f === roof - 2) { const to = this.goal(roof); if (to >= 0 && this.run.holes[f + 1] === to && to !== c) { this.tread = this.alone = 0; this.say(host, 'gives', f, to); this.helping = true; this.open(host, f, to); this.helping = false; return; } }
    this.tread = this.alone = 0; this.run.shuts = this.run.shuts.filter((q) => q.f !== f || q.c !== c); this.say(host, 'gives', f, c); this.byItself = true; this.open(host, f, c); this.byItself = false; this.run.let = f; this.lets = { f, t: 0 };
  }
  /** where a line for this roof belongs now: the little one first */
  private goal(roof: number) { return this.chick && this.chick.phase !== 'home' && this.row.chick!.f === roof - 1 ? this.row.chick!.c : lineFor(this.row, roof, this.run.holes[roof - 2]); }
  /** three lifts that fell short of one roof: two holes open in one line by themselves, as he stands clear of them */
  private kindly(host: PieceHost) {
    const p = host.player, { roof } = sectionOf(this.row, this.at);
    if (roof > this.under) { this.under = roof; this.short = 0; }
    if (!p.grounded || this.row.floors[roof - 1].up < RISE.high || this.end) return;
    // (the room that copies him: first a sign. The one up there shows where, as he did before: through the middle of the roof, and it lies there)
    if (this.row.floors[roof - 1].cells[0] === 'm' && !this.signed) {
      if (this.short < TRIES.sign) return;
      this.signed = true; this.short = 0; this.ask = { t: 0, c: noMiddle(this.row, roof) ? this.goal(roof) : (this.mids[0].length - 1) / 2, roof, f: -1 }; this.say(host, 'sign', roof, this.ask.c); return;
    }
    if (this.short < RISE.kind || this.run.since < 0.35) return;
    const c = this.goal(roof), a = roof - 2;
    if (c < 0) return;
    if (this.run.holes[a] === c && this.run.holes[a + 1] === c) {
      // (his line stands, and the roof over it is shut: the one up there opens it, this once unasked)
      if (noMiddle(this.row, roof) && this.run.holes[roof] !== c && !this.copies) { this.short = 0; this.run.cold = -1; this.run.since = 0; this.say(host, 'kind', roof, c); this.copies = { t: 0, c, roof, helps: true }; }
      return;
    }
    // (where he stands too: he had stood in that very column a minute, butting, and nothing came. It opens under him, and he rides)
    this.brings(host, roof, c);
  }
  /** the way down: one hole with solid rock over it lifts whoever comes from below, up on to its floor; whoever has stood there already it lets through (it carried him across, and he never got down again) */
  private down<T extends { c: number; n: number; top: number } | null>(h: T): T | null { return h && h.n === 1 && this.at >= h.top && (this.row.floors[h.top]?.up ?? RISE.high) < RISE.high && this.row.floors[h.top].cells[h.c] === 'p' ? null : h; }
  /** (no heat goes by whoever sits in the hole) */
  private lidOff<T extends { c: number } | null>(h: T): T | null { return h && this.cat.phase === 'lid' && h.c === this.cat.c && this.run.holes[this.catOn ?? 0] === h.c ? null : h; }
  /** he stands and looks up after his first puff */
  private get watches() { return !!this.first && !this.first.cut && this.first.t < FIRST.free; }
  private answer(dt: number, host: PieceHost) {
    const q = this.first, p = host.player;
    if (!q) return;
    // (from when he is down again: his head has just knocked)
    if (q.t === 0 && !p.grounded) return;
    if (q.t === 0) {
      const w = this.mids[0].length * RISE.w, d = p.facing || 1, to = p.x + FIRST.off * d;
      q.at = to < this.row.x + 80 || to > this.row.x + w - 80 ? p.x - FIRST.off * d : to; q.floor = p.y;
      if ((q.at - p.x) * p.facing < 0) p.facing = -p.facing as 1 | -1;
    }
    // (a flick is never held back, and it ends it at once: what comes down comes down all the same)
    else if (!p.grounded) q.cut = true;
    const was = q.t; q.t += dt;
    // (the heat waits for it: one thing at a time)
    if (q.t < FIRST.comes) this.run.since = 0;
    if (was < FIRST.comes && q.t >= FIRST.comes) sound.playGlide(2);
    if (was < FIRST.lands && q.t >= FIRST.lands) { sound.playLand(0.5); this.say(host, 'answer', 0, 0); host.moment?.(RISE_MOMENTS.answer); }
  }
  /** WHERE? his last question about the roof he is under: since then (s), its thin place, and the floor the answer lies on (-1: not begun to fall) */
  ask: { t: number; c: number; roof: number; f: number; /** how long he has stood under it (s, ASK.opens), and how many of its line's holes were there then */ on?: number; built?: number; /** it is about this one crust, and not about a line (JAWS) */ one?: true; /** the room of the jaws has sent it */ jaws?: true } | null = null;
  private asked = false;
  /** the room whose crust breathes: how long since he last came on to a floor that was new to him (riseHeat.ts JAWS) */
  private jaws = { roof: -1, hi: 0, t: 0 };
  private lost(dt: number, host: PieceHost) {
    const j = this.jaws, p = host.player, row = this.row, { base, roof } = sectionOf(row, Math.min(this.at, row.floors.length - 1)), top = row.floors[roof - 1].cells;
    if (/[hqmn]/.test(top) || !row.floors.slice(base, roof).some((q) => q.cells.includes('b'))) { j.roof = -1; return; }
    if (j.roof !== roof || this.at > j.hi) Object.assign(j, { roof, hi: this.at, t: 0 });
    // (fallen out from under the line it was about: the step up to there first)
    if (this.ask?.jaws && p.grounded && this.at < roof - 3) { this.ask = null; j.t = JAWS.waits; } if (this.ask || this.end) return;
    j.t += dt; if (j.t < JAWS.waits || !p.grounded || this.rest < JAWS.stands || this.thrown || this.floated) return;
    // (the next step from where he stands: a hole over his head where this floor's crust is thin, or the line under the high roof)
    const c = this.goal(roof), up = this.at + 1; if (c < 0) return; j.t = JAWS.waits - JAWS.next;
    if (up < roof - 2) { const cells = row.floors[up - 1].cells, by = this.run.holes[up] >= 0 ? [this.run.holes[up]] /* (it is open over there, and he does not see it) */ : [...cells].flatMap((k, i) => (k === 't' ? [i] : [])).sort((a, b) => Math.abs(this.midX(a) - p.x) - Math.abs(this.midX(b) - p.x)); if (by.length) { this.ask = { t: 0, c: by[0], roof: up, f: -1, one: true }; this.say(host, 'sign', up, by[0]); return; } }
    this.ask = { t: 0, c, roof, f: -1, jaws: true }; this.say(host, 'sign', roof, c);
  }
  private asks(dt: number, host: PieceHost) {
    this.lost(dt, host); const q = this.ask;
    if (!q) return;
    const was = q.t; q.t += dt;
    if (was < ASK.comes && q.t >= ASK.comes) {
      // (to the floor he is on, or the next under it that is whole there)
      q.f = Math.min(this.at, q.roof - 1); while (q.f > 0 && openAt(this.run, q.f, q.c)) q.f--;
      sound.playGlide(2); this.crumbs(q.roof, q.c);
    }
    if (was < ASK.lands && q.t >= ASK.lands) { this.answered = true; sound.playLand(0.5); this.say(host, 'shows', q.f, q.c); host.moment?.(RISE_MOMENTS.shows); }
    // (it lies there till the roof is open. It went as soon as his line stood, and he stood 5 s more under stone that looked like any other: READ-1, 12-28)
    const p = host.player, built = q.one ? 0 : [1, 2].filter((k) => this.run.holes[q.roof - k] === q.c).length, open = openAt(this.run, q.roof, q.c);
    if (!open) q.t = Math.min(q.t, ASK.lands + ASK.fades);
    // (he is up there by it: at once the next step, or he is down again through the stone that opens and shuts before he has seen where)
    if (q.one && this.at >= q.roof) this.jaws.t = JAWS.waits;
    if (q.t > ASK.lands + 2 * ASK.fades || this.at >= q.roof) { this.ask = null; return; }
    if (q.t < ASK.lands || open) return;
    // (he stands where it says HERE: it works in the stone, seen, and then it gives)
    if (built > (q.built ?? 0)) q.on = Math.min(q.on ?? 0, ASK.opens - ASK.builds); q.built = built;
    const on = q.on ?? 0; q.on = Math.max(0, this.thrown ? on : Math.abs(p.x - this.midX(q.c)) < RISE.w / 2 ? on + dt : on - dt / 2);
    if (Math.floor(q.on / 0.6) > Math.floor(on / 0.6)) { this.crumbs(q.roof, q.c); sound.playHiss(0); }
    if (q.on >= ASK.opens) { q.on = 0; if (q.one) { this.helping = true; this.open(host, q.roof, q.c); this.helping = false; this.run.age[q.roof] = -HEAL.helped; } else this.brings(host, q.roof, q.c); }
  }
  /** the line for this roof, made for him at column c, from the floor over his head up; one that stands there cold is warm again; and in a roof that copies him the one up there opens it, this once unasked */
  private brings(host: PieceHost, roof: number, c: number) {
    const cells = (f: number) => this.row.floors[f - 1].cells[c]; this.short = 0; this.helping = true; this.say(host, 'kind', roof, c); if (this.chick && this.row.chick!.f === roof - 1) this.along = true;
    for (let f = Math.min(this.at + 1, roof - 2); f < roof; f++) { if (this.run.holes[f] !== c && cells(f) === 't') this.open(host, f, c); if (this.row.heals !== undefined) this.run.age[f] = -HEAL.helped; }
    this.helping = false; if (this.run.cold === c) { this.run.cold = -1; this.run.since = 0; }
    if (cells(roof) === 'm') this.copies = { t: 0, c, roof, helps: true };
    host.moment?.(RISE_MOMENTS.kind);
  }
  /** crumbs out of the underside of floor f there: it gives */
  private crumbs(f: number, c: number) { for (let i = 0; i < 7; i++) this.bits.push({ x: this.midX(c) - 42 + i * 14, y: this.ys[f] + RISE.thick + 6, vx: (i - 3) * 14, vy: 20 + ((i * 37) % 60), s: 6 + (i % 3) * 2, t: 0 }); }
  /** petals ride in a chimney that goes through its roof: once for each roof. One under plain rock carries none */
  private gift(host: PieceHost) {
    // (the line under HIS roof: the one he came up by still stands in the chimney below, and it was looked at instead)
    const mine = sectionOf(this.row, Math.min(this.at, this.row.floors.length - 1)).roof;
    const p = host.player, l = this.end || fullOf(this.run, host.easy) < 1 ? undefined : linesOf(this.run).find((q) => q.n > 1 && (q.top + 1 === mine || q.top === mine) && this.row.floors[mine - 1].up === RISE.high && !this.solid(mine, q.c));
    if (!l || this.gave.has(mine) || this.cat.phase === 'stuck' || this.cat.phase === 'comes') { if (this.gifts && !this.gifts.at.some((q) => q.had)) this.gifts = null; }
    else if (!this.gifts || this.gifts.c !== l.c || this.gifts.roof !== mine) {
      this.gifts = { roof: mine, c: l.c, at: giftYs(this.ys, l.top - l.n, mine).map((y) => ({ y, had: false })) };
    }
    const g = this.gifts;
    if (!g) return;
    if (Math.abs(p.x - this.midX(g.c)) < RISE.half + 10) g.at.forEach((q, k) => { if (!q.had && Math.abs(p.y - 46 - q.y) < GIFT.near) { q.had = true; this.gave.add(g.roof); host.petal?.(this.midX(g.c), q.y, k + 1); this.say(host, 'petal', g.roof, k); } });
  }
  /** held sideways he does not see a whole chimney, and upright the roof of a tall one is behind the hearts and the bar: as he first stands under it the picture goes up to it once, and comes back */
  private lookUp(dt: number, host: PieceHost) {
    const p = host.player, v = host.view, { base, roof } = sectionOf(this.row, this.at);
    this.calm = p.grounded && this.at === base && !this.watches && this.cheers > GIFT.cheer + 0.4 && Math.abs(p.vx) < 200 && !(host.steer ?? 0) ? this.calm + dt : 0; /* (never while his thumb is on its way: he stood there with it down, and the step was lost) */
    if (this.calm < 0.2 || this.looked.has(base) || this.at >= this.ys.length - 1) return;
    this.looked.add(base);
    const top = hudOf(v);
    if (v.y + top < this.ys[roof] - 6) return;
    host.travel?.({ path: [[v.x + v.w / 2, this.ys[roof] + v.h / 2 - top - 30]], go: 0.75, hold: 0.55, back: 0.5, keeps: true, quick: 0.15 });
  }
  /** the floor round a hole that blows */
  private warm(dt: number, host: PieceHost) {
    const p = host.player, full = fullOf(this.run, host.easy) >= 1 && this.cat.phase !== 'stuck' && !this.lastOne;
    this.blown = full ? this.blown + dt : 0;
    const f = this.at, c = this.run.holes[f] ?? -1, here = p.grounded && Math.abs(p.y - this.ys[f]) < 4 && p.x > this.row.x && p.x < this.row.x + this.mids[0].length * RISE.w;
    const [w0, w1] = f > 0 && c >= 0 ? warmed(this.row, f, c, RISE.warm + RISE.spreads * this.blown) : [0, 0];
    this.hot = here && full && f > 0 && c >= 0 && c !== this.run.cold && p.x > w0 && p.x < w1;
    const ev = stepHeat(this.heat, dt, { hot: this.hot, cool: p.grounded && !this.hot, runs: Math.abs(p.vx) > HEAT.runs }, host.easy);
    if (ev === 'cooled') sound.playHiss(1);
    if (ev === 'sits') { p.vx = 0; sound.playLand(0.5); this.say(host, 'sits', f, c); this.miss(1); }
    if (this.hot && this.heat.heat >= RISE_HEAT.hops && this.heat.sits <= 0) { const k = hotFoot(this.heat.heat, host.t, RISE_HEAT.slow).foot; if (k !== this.foot && this.foot >= 0) sound.playHiss(0); this.foot = k; } else this.foot = -1;
  }
  /** out, and down on the roof: he stands and sees who comes up after him, about a second */
  private sees = false; private roofed = false; private seen = false;
  stops() { return this.heat.sits > 0 || this.watches || this.sees; }
  footPace() { return paceOf(this.heat); }
  /** how far out the floor is hot round its hole now (px), 0: not */
  private get reach() { return this.blown > 0 ? RISE.warm + RISE.spreads * this.blown : 0; }

  private pops(host: PieceHost, f: number) { this.say(host, 'pop', f, this.cat.c); sound.playBounce(); host.shake(0.3); host.moment?.(RISE_MOMENTS.pop); }
  /** THE CORK: he comes up the first line under his roof, sticks, and pops */
  private cork(dt: number, host: PieceHost) {
    const q = this.cat, p = host.player;
    // (long after the last one he stopped, he sits further up, and waits for him: out of the picture he goes there)
    if (this.row.friend && this.row.cats?.length && this.nth === this.row.cats.length - 1 && q.phase === 'sits' && this.at > this.row.cats[this.nth] + 3 && this.at < sectionOf(this.row, this.row.friend.f).base) { this.nth++; this.befriend(); }
    const f = this.catOn;
    q.t += dt;
    // (he falls on him, who is round as a pillow: up again, as high as he can throw him, one floor)
    this.squash = Math.max(0, this.squash - dt * 4);
    if (q.phase === 'sits' && q.over && q.t > 0.9 && p.vy > 420 && Math.abs(p.x - q.x) < 58 && p.y > q.y - 62 && p.y < q.y + 4) { host.toss?.(RISE.catches); this.squash = 1; this.say(host, 'catch', this.at, q.c); sound.playBounce(); host.moment?.(RISE_MOMENTS.pop); }
    // (a hole over him, when he only sits there: he shuffles out from under it and looks up, out of whatever comes)
    if (q.phase === 'sits' && q.over && q.t > 0.9) { const k = this.ys.findIndex((y) => Math.abs(y - q.y) < 3), c0 = q.home ?? (q.home = q.x), under = k >= 0 && [k + 1, k + 2].some((g) => this.run.holes[g] >= 0 && Math.abs(this.midX(this.run.holes[g]) - c0) < 70), mid = this.row.x + (this.mids[0].length * RISE.w) / 2, to = under ? c0 + (c0 > mid + 10 ? -122 : c0 < mid - 10 ? 122 : p.x > c0 ? -122 : 122) : c0; q.x += (to - q.x) * Math.min(1, dt * 7); }
    else if (q.phase !== 'sits') q.home = undefined;
    // (he sits where he came down, till the next line of his)
    if (f === undefined) return;
    const Y = this.ys[f], under = this.ys[f - 1];
    if (q.phase === 'friend' || q.phase === 'lid') {
      // (his floor opens under him: he shuffles to its edge and looks in; he was a lid on it, and shut Pokey in up there. A whole line blows: in he hops, glad, and it takes him)
      const n = this.mids[0].length, open = this.run.holes[f] === q.c, line = open && this.run.holes[f - 1] === q.c && fullOf(this.run, host.easy) >= 1, m = this.midX(q.c), to = open && !line ? m + (q.c < n / 2 ? 108 : -108) : m;
      q.x += (to - q.x) * Math.min(1, dt * 7); q.y = Y - Math.min(24, Math.abs(to - q.x) * 0.5);
      if (!line) { q.phase = 'friend'; q.t = 0; return; }
      if (q.phase === 'friend') { if (Math.abs(q.x - m) > 14) return; q.phase = 'lid'; q.t = 0; sound.playLand(0.4); }
      q.y = Y + 26;
      if (q.t < 0.7) return;
      Object.assign(q, { phase: 'flies', t: 0, vy: -RISE.pops });
      this.pops(host, f);
      if (p.grounded && Math.abs(p.y - Y) < 4 && Math.abs(p.x - q.x) < RISE.hole / 2) host.toss?.(RISE.pops);
      return;
    }
    if (q.phase === 'sits' && q.t > 0.5 && this.row.cats?.[this.nth + 1] !== undefined && this.at > f) { this.nth++; q.phase = 'waits'; return; }
    if (q.phase === 'none' || q.phase === 'waits') {
      const l = linesOf(this.run).find((k) => k.top === f && k.n > 1);
      if (l) { const from = q.phase === 'waits' && Math.abs(q.y - under) < 400 ? q.x : this.midX(l.c); Object.assign(q, { phase: 'comes', t: 0, c: l.c, x: from, y: under + 60 }); }
      return;
    }
    if (q.phase === 'sits' || q.phase === 'home' || q.phase === 'waves') return;
    if (q.phase === 'comes') {
      q.x += (this.midX(q.c) - q.x) * Math.min(1, dt * 6);
      q.y = under + 60 + (Y + 26 - under - 60) * Math.min(1, q.t / RISE.comes);
      // (never into him: it waits under him)
      const by = Math.abs(p.x - q.x) < RISE.hole / 2 + CEIL.half, inWay = by && p.y > Y + CEIL.lip && p.y - CEIL.tall < Y + RISE.thick + 60;
      if (inWay) q.t = Math.min(q.t, RISE.comes * 0.5);
      // (and if he only stands there, on the rim of the hole he comes up by: it shoulders him aside. He waited for it, and it for him, for good)
      this.wedged = inWay && p.grounded ? this.wedged + dt : 0;
      if (this.wedged > RISE.nudge) { const d = p.x - q.x, to = RISE.hole / 2 + CEIL.half + 2, out = q.x + Math.sign(d) * to, x0 = this.row.x + CEIL.half, x1 = this.row.x + this.mids[0].length * RISE.w - CEIL.half; /* (no room beside it, the wall is there: then into the hole, and down one floor) */ p.x += out < x0 || out > x1 ? -Math.sign(d) * 150 * dt : Math.sign(d) * Math.min(to - Math.abs(d), 150 * dt); }
      if (q.t >= RISE.comes) {
        // (he hangs in that very hole: the back of the cork lifts him out of it)
        if (by && p.y > Y && p.y <= Y + CEIL.lip) { p.y = Y; p.vy = 0; }
        q.phase = 'stuck'; q.t = 0; q.y = Y + 26; this.say(host, 'cork', f, q.c); sound.playKnock(); host.shake(0.1); host.moment?.(RISE_MOMENTS.cork); }
      return;
    }
    if (q.phase === 'stuck') {
      const on = p.grounded && Math.abs(p.y - Y) < 4 && Math.abs(p.x - q.x) < RISE.hole / 2;
      if (q.t < (on ? Math.min(RISE.sticks, 1.2) : RISE.sticks)) return;
      Object.assign(q, { phase: 'flies', t: 0, vy: -RISE.pops });
      this.pops(host, f);
      this.run.since = Math.max(this.run.since, RISE.fill);
      if (on) host.toss?.(RISE.pops);
      return;
    }
    // (up, through the roof if it is thin there, or bonk; then down beside the hole, and he sits, crosser)
    const roof = this.ys[f + 1], n = this.mids[0].length, to = this.midX(q.c < n - 1 ? q.c + 1 : q.c - 1);
    if (q.vy < 0 && q.y > roof && q.y + q.vy * dt <= roof + 60) { if (openAt(this.run, f + 1, q.c) || breaks(this.row, f + 1, q.c, true) || this.row.floors[f].cells[q.c] === 'f') { if (!openAt(this.run, f + 1, q.c)) this.open(host, f + 1, q.c); q.vy = -620; q.over = true; } else { this.bump.set(`${f + 1}:${q.c}`, 0.01); sound.playKnock(); host.shake(0.2); q.vy = 60; q.over = false; } }
    q.vy += 1900 * dt; q.y += q.vy * dt;
    const land = q.over ? roof : Y;
    if (q.over ? q.y < roof : q.vy > 0) q.x += Math.sign(to - q.x) * Math.min(Math.abs(to - q.x), 300 * dt);
    if (q.vy > 0 && Math.abs(q.x - to) < 40 && q.y >= land) { q.y = land; q.phase = 'sits'; q.t = 0; sound.playLand(0.6); }
  }

  /** and as Pokey is out the last hole still blows over him: the ocelot comes up it, and he who hated to be stuck sits down in it, by himself, glad. It is quiet, and he waves */
  private home(dt: number, host: PieceHost) {
    const q = this.cat, e = this.end, Y = this.ys[this.ys.length - 1];
    if (!e || e.phase !== 'gone' || q.phase === 'none') return;
    const p = host.player;
    // (from his feet on the roof; a flick is his at once, and ends it)
    if (p.grounded) this.roofed = true; else if (this.roofed) this.seen = true;
    this.sees = p.grounded && !this.seen && (q.phase !== 'waves' || q.t < 0.4);
    if (q.phase !== 'home' && q.phase !== 'waves') { if (e.t < 0.6) return; Object.assign(q, { phase: 'home', t: 0, x: this.midX(e.c), y: Y + 120 }); sound.playGlide(1); }
    if (this.sees && Math.abs(p.x - q.x) > 20) p.facing = p.x > q.x ? -1 : 1;
    if (q.phase !== 'home') { q.t += dt; return; }
    q.t += dt; const u = Math.min(1, q.t / 0.8); q.y = Y + 26 + 94 * (1 - u) - 170 * Math.sin(u * Math.PI);
    if (u >= 1) { q.phase = 'waves'; q.t = 0; q.y = Y + 26; sound.playLand(0.6); sound.playPot(0); host.shake(0.1); }
  }
  /** THE LAST FLOOR: his crack, the ring, and out */
  private last(dt: number, host: PieceHost) {
    const q = this.end, p = host.player, f = this.ys.length - 1, Y = this.ys[f];
    if (!q) return;
    q.t += dt; if (q.phase !== 'gone') this.homeward(dt, host);
    // (the heat gathers under it while the ring comes and lies down: it is full as it goes)
    if (q.phase === 'crack' || q.phase === 'lies') this.run.since = (0.97 * fillOf(this.run, host.easy) * (q.phase === 'crack' ? q.t : RISE.ring + q.t)) / (RISE.ring + RISE.lies);
    if (q.phase === 'crack' && q.t >= RISE.ring) { q.phase = 'lies'; q.t = 0; this.say(host, 'ring', f, q.c); sound.playLand(0.3); host.moment?.(RISE_MOMENTS.ring); }
    if (q.phase === 'lies' && q.t >= RISE.lies) { q.phase = 'lifts'; q.t = 0; for (const g of [f - 2, f - 1]) if (this.run.holes[g] !== q.c) { this.run.holes[g] = q.c; this.run.weak[g] = -1; } this.run.holes[f] = q.c; this.run.since = 0; for (let i = 0; i < 12; i++) this.bits.push({ x: this.midX(q.c) - 55 + i * 10, y: Y + 14, vx: (i - 5.5) * 50, vy: -340, s: 11, t: 0 }); sound.playCrumble(); sound.playWhoosh(); this.place(); }
    if (q.phase !== 'lifts') return;
    // (the heat stands in that hole till he has come up through it: whenever he steps in)
    if (Math.abs(p.x - this.midX(q.c)) < RISE.takes && p.y < this.ys[f - 3] + 8 && p.y > Y - RISE.out) { p.x += (this.midX(q.c) - p.x) * Math.min(1, dt * 8); host.toss?.(RISE.lifts, 0); }
    if (p.y <= Y - RISE.out + 12) { q.phase = 'gone'; q.t = 0; this.say(host, 'out', f, q.c); host.moment?.(RISE_MOMENTS.out); host.toss?.(120, 150); }
  }
  /** FROM THE CRACK ON THERE IS ONLY UP (the lead's play, 12-28: he fell back to the room's lowest floor, under black rock; the last lift begins a floor higher, no other heat blew, and he stood there 40 s). The floors under the
   *  foot of the last line: over one of them, it is whole and bears him, wherever it was open; under one, it opens by itself at its thin place, stays open, and its heat floats him up. Nothing breathes any more, so he can walk over */
  private homeward(dt: number, host: PieceHost) {
    const p = host.player, foot = this.ys.length - 4, { base } = sectionOf(this.row, this.ys.length - 2), r = this.run;
    for (let g = base + 1; g <= foot; g++) {
      const c = r.holes[g]; r.weak[g] = -1;
      if (p.y <= this.ys[g] + 1) { if (c >= 0) { r.shuts = r.shuts.filter((q) => q.f !== g); r.shuts.push({ f: g, c, t: 0, solid: true }); r.holes[g] = -1; } }
      else if (c >= 0) {
        r.age[g] = 0;
        // (and it takes him as the last one does, from where he stands)
        if (this.end!.phase === 'lifts' && this.end!.t > 0.5 && Math.abs(p.x - this.midX(c)) < RISE.takes && p.y < this.ys[g - 1] + 8) { p.x += (this.midX(c) - p.x) * Math.min(1, dt * 8); host.toss?.(RISE.lifts, 0); }
      }
      else if (this.at < g && this.end!.phase === 'lifts' && !r.shuts.some((q) => q.f === g)) {
        const cells = this.row.floors[g - 1].cells, far = (k: number) => Math.abs(k - this.end!.c), to = [...cells].reduce((a, k, i) => (k === 't' && (a < 0 || far(i) < far(a)) ? i : a), -1);
        if (to >= 0) { this.helping = true; this.open(host, g, to); this.helping = false; this.crumbs(g, to); }
      }
    }
  }
  /** the last hole has him, or is about to: no other heat (but under its foot, where another hole brings him up to it) */
  private get lastOne() { return !!this.end && (this.end.phase === 'lifts' || this.end.phase === 'gone') && this.at >= this.ys.length - 4; }
  /** has he come out over the last floor? */
  get out() { return this.end?.phase === 'gone'; }

  /** SOMEBODY UP THERE saw a round puff come out, and sends one back: a sausage, a square, and rounder */
  private answers(dt: number, host: PieceHost) {
    for (const q of this.smokes) q.t += dt;
    this.smokes = this.smokes.filter((q) => q.t < 4);
    const seen = this.puffs.find((q) => !q.seen && q.t > 1.1);
    if (!seen) return;
    seen.seen = true;
    if (this.ask || this.run.above || host.t - this.lastSent < 5 || this.sent >= SMOKES.length || this.end) return;
    const p = host.player, n = this.mids[0].length, c = Math.floor((p.x - this.row.x) / RISE.w), at = c > 0 ? c - 1 : Math.min(n - 1, c + 1);
    this.smokes.push({ kind: SMOKES[this.sent], x: this.midX(at), y: p.y - 330, t: 0 }); this.sent++; this.lastSent = host.t; sound.playGlide(2);
  }

  private say(host: PieceHost, what: RiseWhat, f: number, c: number, n?: number) { this.log.push({ t: host.t, what, f, c, ...(n === undefined ? {} : { n }) }); }
  private open(host: PieceHost, f: number, c: number) {
    // (a crust he has broken and walks away from: a try)
    if (this.run.holes[f] >= 0 && this.run.holes[f] !== c && !this.helping) this.miss(this.row.floors[sectionOf(this.row, Math.min(this.at, this.row.floors.length - 1)).roof - 1].cells[0] === 'm' ? 1 : TRIES.left);
    breakAt(this.run, f, c); if (f === this.slid) this.slid = 0;
    this.say(host, 'hole', f, c, linesOf(this.run).find((q) => q.c === c && q.top === f)?.n);
    const x = this.midX(c), y = this.ys[f];
    for (let i = 0; i < 10; i++) this.bits.push({ x: x - 50 + i * 11, y: y + 14, vx: (i - 4.5) * 46, vy: -260 - ((i * 53) % 190), s: 9 + ((i * 7) % 9), t: 0 });
    // (his first of all: he stands and looks after it)
    const { roof } = sectionOf(this.row, Math.min(this.at, this.row.floors.length - 1));
    if (this.row.floors[roof - 1].cells[c] === 'm' && f < roof && !(roof === this.row.seat && (this.copies || this.byItself)) /* (there the first one counts, however quick the second; and only his own, none that gave way under him) */) this.copies = { t: 0, c: this.mids[0].length - 1 - c, roof };
    if (!this.first) this.first = { t: 0, x, y, at: x, floor: this.ys[0] }; else this.puffs.push({ x, y, t: 0 });
    const hid = hiddenIn(this.row, roof);
    if (hid >= 0 && f < roof && !this.ask && !(this.run.holes[roof - 1] === hid && this.run.holes[roof - 2] === hid)) { this.ask = { t: this.asked ? 0.6 : 0, c: hid, roof, f: -1 }; this.asked = true; }
    sound.playKnock(); sound.playCrumble(); host.shake(0.12); host.moment?.(RISE_MOMENTS.hole);
    this.place();
  }
  /** he has moved: his head at the crusts, his paws on a hole's edge */
  rock(host: PieceHost) {
    this.edges(host);
    // (whatever a crust or a hole's edge did: never into the shaft's own walls. Its left one begins over the way in)
    const p = host.player, top = this.ys.length - 1, w = this.mids[0].length * RISE.w;
    if (p.y > this.ys[top] + 2 && p.y <= this.ys[0] + 2 && p.x > this.row.x - 60 && p.x < this.row.x + w + 260) {
      const r = this.row.rest, open = r !== undefined && p.y <= this.ys[r] + 24 && p.y > this.ys[r + 2] + 2;
      if (p.x > this.row.x + w - CEIL.half) { p.x = this.row.x + w - CEIL.half; p.vx = Math.min(0, p.vx); }
      if (!open && p.y <= this.ys[1] + RISE.thick && p.x < this.row.x + CEIL.half) { p.x = this.row.x + CEIL.half; p.vx = Math.max(0, p.vx); }
    }
  }
  private edges(host: PieceHost) {
    if (this.slides(host)) return;
    const p = host.player, far = !this.was || Math.hypot(p.x - this.was.x, p.y - this.was.y) > 80, was = far ? { x: p.x, y: p.y } : this.was!, n = this.mids[0].length;
    // (the balcony's doorway: whoever comes in a head's breadth too high ducks in under its lintel. He was pushed at the end of the floor over it, 200 px out)
    if (this.row.rest !== undefined) { const lintel = this.ys[this.row.rest + 2] + RISE.thick, over = lintel - (p.y - CEIL.tall); if (p.x > this.row.x - 44 - CEIL.half && p.x < this.row.x + CEIL.half + 12 && over > 0 && over < 64) { p.y += Math.min(over, 18); p.vy = Math.max(0, p.vy); } }
    if (p.climbing || p.hanging || p.x < this.row.x - 40 || p.x > this.row.x + n * RISE.w + 40) return;
    for (let f = 1; f < this.ys.length; f++) {
      // (in the doorway to the balcony he is in the wall's own keeping: a floor goes no further than the shaft. Its end was drawn out 200 px here, and whoever hopped in was flung out over the steps in one frame)
      if (p.x < this.row.x && !this.sides[f][0]) continue;
      const Y = this.ys[f], row = { x: this.row.x, y: Y, stones: this.row.floors[f - 1].cells }, st = this.stones(f);
      // (only an edge he is near: one he had hung on a while ago pulled him back down to it from two floors over it)
      if (p.y < Y - 24) this.paws[f] = newPaws();
      const up = p.y >= Y - 24 && this.stood > Y + RISE.thick && (this.stood <= Y + CEIL.reach || this.thrown) && !far && !(this.thrown && p.vy < 0) ? pawsOn(row, st, p, was, this.paws[f], this.dt, { steer: host.steer ?? 0, low: (this.row.floors[f]?.up ?? RISE.high) < RISE.high, ends: this.sides[f] }) : null;
      if (up) { p.x = up.x; p.y = up.y; p.vx = up.vx; p.vy = up.vy; if (this.paws[f].to !== null || up.y > Y) return; }
      // (its two ends are one piece with the walls beside them: the rim of a hole at the wall pushed him into the wall, and there he fell past every floor)
      const slabs = slabsOf(row, st), last = slabs.length - 1;
      if (last >= 0) { if (!this.sides[f][0] && slabs[0].x0 <= this.row.x + 0.5) slabs[0].x0 -= 200; if (!this.sides[f][1] && slabs[last].x1 >= this.row.x + n * RISE.w - 0.5) slabs[last].x1 += 200; }
      const q = holdUnder(Y, RISE.thick, slabs, p, was);
      if (!q) continue;
      const c = q.knocked;
      const own = this.run.holes[f];
      if (c >= 0 && !this.thrown && own >= 0 && Math.abs(own - c) === 1 && this.slid !== f && !this.corked(f, own) && Math.abs(p.x - this.midX(own)) < RISE.w / 2 + SLIP.near) {
        this.slid = f; this.slip = { f, c: own, x: this.midX(own) + Math.sign(p.x - this.midX(own)) * SLIP.in };
      } else if (c >= 0 && this.can(f, c, this.thrown)) {
        this.open(host, f, c);
        // (thrown: through it, and out over the new floor)
if (this.thrown) {
          // (his head stays under a low crust over that floor: one roof a throw. A high one is shut behind him from now, solid as soon as he is over it)
          // (and the half step of gravity the frame takes off his rise put back: it is 11 px, he came up 1 px short of his floor, had his cheer and fell down the hole again, every other time)
          const over = this.row.floors[f]?.up === RISE.low ? 10 : RISE.pop;
          p.x = Math.max(this.midX(c) - 38, Math.min(this.midX(c) + 38, p.x)); host.toss?.(Math.sqrt(2 * PHYS.gravUp * (p.y - Y + over)) + (PHYS.gravUp * this.dt) / 2);
          if (this.row.floors[f - 1].up >= RISE.high) { this.thrown = false; this.cheers = 0; this.say(host, 'cheer', f, c); sound.playStar(2); host.shake(0.3); }
          return;
        }
      } else if (c >= 0) {
        if (/[kq]/.test(this.row.floors[f - 1].cells[c]) && !this.end && this.thrown) { this.hung = 9; this.end = { c, t: 0, phase: 'crack' }; this.say(host, 'crack', f, c); sound.playRockWarn(); host.shake(0.25); host.moment?.(RISE_MOMENTS.crack); }
        // (from under it, the cork: up he goes)
        if (this.corked(f, c) && this.cat.phase === 'stuck') this.cat.t = RISE.sticks;
        // (held against it by the heat, he knocks once, not each step)
        // (thrown at plain rock where another place is thin: that one lets go a few crumbs)
        if (host.t - this.knockedAt > 0.4 && this.row.floors[f - 1].up >= RISE.high && hiddenIn(this.row, f) >= 0) this.crumbs(f, hiddenIn(this.row, f));
        // (solid rock: that line has no more for him)
        if (this.thrown && this.solid(f, c) && this.run.cold !== c) { this.run.cold = c; if (f === this.row.seat) this.wakes(host); if (this.stakes && !host.easy) this.light(host, c, f - 1); else sound.playHiss(1); }
        if (host.t - this.knockedAt > 0.4) {
          this.say(host, 'bump', f, c); this.bump.set(`${f}:${c}`, 0.01); sound.playKnock();
          // (black rock holds: a puff of its dust where his head was, and no crumbs, those are what gives: the lead, 12-29)
          if (this.solid(f, c)) for (const d of [-18, 18]) host.dust?.(p.x + d, Y + RISE.thick + 10);
        }
        this.knockedAt = host.t;
      }
      p.x = q.x; p.y = q.y; p.vx = q.vx; p.vy = q.vy;
      return;
    }
  }
  respawn() { this.net = null; this.lets = null; this.flare = null; this.blew = 0; this.slip = null; this.ask = null; this.was = null; this.heat = newHeatRun(RISE_HEAT); this.stood = -Infinity; this.thrown = false; this.paws = this.ys.map(newPaws); this.place(); }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, p = host.player, q = this.cat;
    if (layer === 'world') {
      if (this.row.rest !== undefined) drawPractice(ctx, this.row.x - 300, this.ys[this.row.rest] - 215, host.t);
      drawBack(ctx, this.row, this.ys); { const { base, roof } = sectionOf(this.row, Math.min(this.at, this.row.floors.length - 1)); drawDay(ctx, this.row, this.ys, this.run, base, roof, host.t, this.seated && q.phase === 'lid' ? q.c : -1); if (this.seated && q.phase === 'lid') drawSeatLight(ctx, this.row, this.ys, this.run, base, roof, q.c, Math.min(1, Math.max(0, (q.t - 0.15) * 4)), host.t, v.y, v.y + v.h, this.at); if (this.seated && q.phase === 'lid' && v.y + hudOf(v) < this.ys[this.row.seat!] - SEAT.face + 40) this.faceSeen++; this.drawn = true; } drawSmoke(ctx, this.smokes, host.t);
      if (inRise()) for (const w of host.platforms) if (w.art === 'kit' && w.style && w.x < v.x + v.w + 40 && w.x + w.width > v.x - 40) if (w.width !== 44) paintStand(ctx, w.x, w.width, w.y, w.height, v.y - 20, v.y + v.h + 20); else { const right = w.x > this.row.x, side = (bare: boolean) => paintSide(ctx, w.x, w.width, w.y, w.y + w.height, right, w.height > 100, v.y - 20, v.y + v.h + 20, bare); /* (upright the picture ends inside its torn outer edge, and the sky came through in flecks: more of the same rock behind it) */ if (v.w < v.h && !(this.row.rest !== undefined && !right && this.at === this.row.rest)) { ctx.save(); ctx.translate(right ? 24 : -24, 0); side(true); ctx.restore(); } side(false); }
      drawHeat(ctx, this.row, this.ys, this.run, host.easy, host.t, q.phase === 'stuck' || q.phase === 'comes' ? q.phase : q.phase === 'lid' && !this.seated ? 'stuck' : null, v.y, v.y + v.h);
      if (this.gifts) for (const [k, g] of this.gifts.at.entries()) if (!g.had) drawCollectible(ctx, Object.assign(this.petal, { id: 900 + k, type: 'flower', botanicalVariant: 'hibiscus', x: this.midX(this.gifts.c) + 16 * Math.sin(host.t * 2.4 + k * 1.1), y: g.y + 5 * Math.sin(host.t * 5 + k), collected: false }), host.t, this.place9.worldIndex, this.place9.miniIndex);
      drawWalls(ctx, this.row, this.ys, WALL_W); if (this.flare) drawFlare(ctx, this.flare, this.midX(this.flare.c), this.ys[this.flare.foot], this.ys[this.flare.top + 1] + RISE.thick, host.t); drawCrusts(ctx, this.row, this.ys, this.run, this.bump, v.y, v.y + v.h); { const b = this.end ? { open: false, left: 1, warns: 0 } : breathAt(this.beat, host.easy); if (this.net) { const c = this.run.holes[this.net.f]; if (c >= 0) drawBreath(ctx, this.row.x + c * RISE.w, this.ys[this.net.f], false, { left: 1, warns: 0 }, host.t); } for (const q of this.breath) drawBreath(ctx, this.row.x + q.c * RISE.w, this.ys[q.f], !!q.open, (q.falls ?? 0) < BREATH.stays ? b : { left: 1, warns: 0 }, host.t); } drawGrown(ctx, this.row, this.ys, this.run, host.easy, Math.max(this.tread / HEAL.bears, this.alone > HEAL.alone - 1.2 ? 0.5 + 0.5 * Math.abs(Math.sin(host.t * 22)) : 0), this.at, host.t); drawPuffs(ctx, this.puffs); drawGlow(ctx, this.row, this.ys, this.run, this.reach, host.t, v.y, v.y + v.h);
      drawThick(ctx, this.row, this.ys, this.end, p, host.t);
      if (this.chick) drawChick(ctx, this.chick, this.midX(this.nestC), this.ys[this.row.chick!.f + 1] + RISE.thick, this.run.free, p, host.t);
      if (this.end?.phase === 'gone') drawPlume(ctx, this.midX(this.end.c), this.ys[this.ys.length - 1], q.phase === 'waves' ? q.t : -1, Math.sign(p.x - this.midX(this.end.c)) || 1, host.t);
      ctx.save(); if (this.squash > 0) { ctx.translate(q.x, q.y); ctx.scale(1 + 0.22 * this.squash, 1 - 0.34 * this.squash); ctx.translate(-q.x, -q.y); } drawCat(ctx, q, RISE.sticks, host.t, this.catOn !== undefined && this.run.holes[this.catOn] === q.c); ctx.restore();
      return;
    }
    drawBits(ctx, this.bits); drawFootSteam(ctx, p, this.heat, this.hot, host.t); drawSteam(ctx, p, this.heat, host.t); /* (the steam at his feet and what is over him are two since 9-1: heatArt.ts) */
    if (this.ask && this.ask.f >= 0) drawAsk(ctx, this.ask, this.midX(this.ask.c), this.ys[this.ask.roof], this.ys[this.ask.f], host.t, this.ys.flatMap((y, f) => (f > this.at && f <= this.ask!.roof && !openAt(this.run, f, this.ask!.c) ? [[y, this.ys[f - 1]] as const] : [])));
    if (this.first && this.first.t > 0) drawAnswer(ctx, this.first, host.t);
    if (this.cheers < 1) drawCheer(ctx, p, this.cheers);
  }
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    const p = host.player, f = this.first, looks = f && f.t > 0 && this.watches && p.grounded, cheers = this.cheers < GIFT.cheer + 0.4 && p.grounded && !(host.steer ?? 0) && Math.abs(p.vx) < 30;
    if (looks || cheers) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.facing, 1);
      const drew = looks ? drawStoryPose(ctx, f.t < FIRST.lands ? 'look_up' : 'look_down') : heroStill(ctx, Math.floor(host.t * 7) % 2 ? 'cheer_a' : 'cheer_b');
      ctx.restore();
      if (drew) return true;
    }
    return drawHotHim(ctx, p, this.heat, this.hot, host.t);
  }
}
export const RISE_PIECE: PieceKind = { id: 'rise', start: (stage) => { if (!stage.rises?.length) return null; wearRise(!stage.gray); return new RisePiece(stage.rises[0], stage); } };
