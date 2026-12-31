/**
 * pieces/behindHimPiece — THE ONE BEHIND HIM (behindHim.ts; World 9; ENG-W5D): the knots, the thread he pays out, the spark that burns along it, the lanterns only it lights and the gates that
 * stand open while they burn. It takes no heart: it has him, the thread is burnt back to the knot, and he with it. NAMED STAND-INS, code-drawn, for a gray toy.
 */
import { sound } from '../audio.ts';
import { Behind, BEHIND, type BehindRow, type Was } from '../behindHim.ts';
import { PHYS } from '../physics.ts';
import { glowCopies, glowScaleNow, pickGlow } from '../glow.ts';
import { drawHeroSprite, heroStill } from '../heroSprite.ts';
import { inThread, mends, onStone, paintFlame, paintFloors, paintGate, paintPlank, paintRail, paintTower, paintVine, paintWayOut, thing, wearThread, type Mend } from '../threadPaint.ts';
import { marks, moonAt, paintBeside, paintHours, paintWind, type Mark } from '../threadClimb.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';
import { ROOF_HEAD } from '../roofHold.ts';
import { ThreadCloth } from './threadCloth.ts';
import { drawSight, SIGHT } from './threadSights.ts';

/** he says it to himself (Dot is away all through this level, and the engine lets none of hers through) in the last room, when he has let go again and again (dotLinesData.ts say.9-8.hold) */
export const HOLD_SAYS = 'Keep pushing. It comes to you.';
/** and what he thinks in the first room, the moment it first hops where he hopped (the lead, 12-28: it stood on the test page only) */
export const DOES_SAYS = 'It does what I did.';
/** ... and on a storey he goes about on without having come by its knot: nothing follows him there. (Not "then the lantern": not every storey has one, and by the buds the one in sight hung on the storey below; the lead, 12-30) */
export const KNOT_SAYS = 'The knot first.';
/** a shut gate he stands at calls its dark lamps every so often (s) */
const ASKS = 5;
/** his thought in the first room stands so long, and this long at the least (s) */
const THINKS = { stands: 4, least: 1.5 } as const;
/** thrown by a seesaw, sideways: the view gains so much a step on the step before as he flies, and so much once he stands, and is never faster (px); how far over where he turns it looks, clear of the cards along the top (px); so far
 *  under that he has missed the ledge, and so far under him the view then looks (px); so many steps after he stands it is the usual one again */
const THROWN = { gains: 8, eases: 3, most: 44, over: 255, missed: 160, under: 125, home: 30 } as const;
const C = { stone: '#8b8b98', dark: '#2a2a31', edge: '#c3c3cf', thread: '#e9e4d6', iron: '#17171c', cold: '#4b4b56', warm: '#ffcf7a', hot: '#fff6dc' };
/**
 * HE HOLDS ON, in his own sheet's pose (climb_6: one foot braced, both paws before him, the one over the other). Where the middle between his paws is in it, from his feet, facing right, and how
 * far each is from there: the ring is as big as that, and hangs that high, so that one closes over the top of it and one round its foot.
 */
const GRIP = { pose: 'climb_6', x: 26, up: 80, r: 11 } as const;
/** AT THE DOOR: he goes into its light, it stands there a step longer, and goes in after him, by his hop (s from his touch) */
export const DOOR_OUT = { him: 0.55, fades: 0.3, waits: 0.6, goes: 0.5, all: 1.35 } as const;
/** so long he winds the thread round his wrist at the first knot (s) */
const WINDS = 1.3;
interface Bit { x: number; y: number; vx: number; vy: number; t: number }

/** the ring he holds, or the last */
const R0 = (rings: BehindRow['rings'], k: number) => rings![k >= 0 ? k : rings!.findIndex((l) => l.last)];

export class BehindHimPiece implements StagePiece {
  readonly kind = 'behindHim';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  /** in its paint it lays the whole tower over the picture: what lies about in it is drawn after */
  get paintsOver(): 'world' | undefined { return this.row.painted ? 'world' : undefined; }
  readonly it: Behind;
  /** how far up each gate is (0..1) */
  readonly up: number[];
  /** each lantern's swing (how strong it still is) and since when it burns (s) */
  /** it has burned, once */
  private readonly once: boolean[] = [];
  private readonly swing: number[];
  private readonly since: number[];
  /** since its glint began (s) */
  private readonly glint: number[];
  /** it has him: how long he still burns back (s) */
  burn = 0;
  /** IT STANDS BESIDE HIM (the last ring): where it is */
  private readonly friend = { x: 0, y: 0, from: 0, high: 0, side: 1 as 1 | -1 };
  /** since he touched the door (s), or -1; and where they both were */
  private out = -1;
  private outAt = { x: 0, fx: 0, fy: 0 };
  private bits: Bit[] = [];
  private seed = 1;
  /** a seesaw has thrown him: so long no end holds him (s) */
  private thrown = 0;
  /** since when his thought of the first room stands (s; NaN: it does not) */
  private thinks = NaN;
  /** he flies up from a seesaw: how high his feet come (NaN: he does not) */
  private peak = NaN;
  /** ... since how many steps he stands again; and where the view's top was a step ago */
  private stood = 0;
  private viewY = NaN;
  /** what sits before him has stirred (s left) */
  private stirT = 0;
  /** he has thought of it: it does what he did */
  private thought = false;
  private plats: Platform[] = [];
  /** the cloth his way is sewn on */
  readonly cloth: ThreadCloth | null;
  /** he stands at this shut gate: its light has run back to its lamps */
  private asked = -1;
  /** how long ago that gate last called its lamps (s) */
  private askT = 0;
  private back: boolean[] = [];
  /** he holds a ring: how small and slow it has become (0..1, and in the last room it always is); how far the ring has sunk; it swells as he lets go (s) */
  private tame = 0;
  private sinks = 0;
  private swells = 0;
  /** a little smoke from a lamp that did not take */
  private readonly wisps: Array<{ x: number; y: number; t: number }> = [];
  /** how much of the picture is sewn on the cloth he sees through the windows (0..1): more with every knot, and he may see it done */
  private sewnTo = -1;
  /** how far he has taken up the loose thread (x) */
  private wound = -Infinity;
  /** the loose thread is his: since he began to wind it round his wrist (s) */
  private winds = -1;
  /** what happened, for the toy's play log and the tests: [s, what] */
  readonly told: Array<{ t: number; what: string; n?: number; x?: number; y?: number }> = [];

  constructor(readonly row: BehindRow, private readonly ids: readonly number[], host: PieceHost, private readonly door = 0, /** what he climbs (in paint it is drawn here) */ private readonly vines: ReadonlyArray<{ x: number; topY: number; bottomY: number }> = []) {
    this.it = new Behind(row, BEHIND.late, host.easy ? BEHIND.burnsEasy : BEHIND.burns, host.easy ? BEHIND.halfEasy : BEHIND.half);
    this.up = row.gates.map((g) => (g.falls ? 1 : 0));
    this.cloth = row.cloth ? new ThreadCloth(row.cloth.x, row.cloth.floor) : null;
    this.swing = row.lanterns.map(() => 0);
    this.since = row.lanterns.map(() => 9);
    this.glint = row.lanterns.map(() => 9);
  }

  step(dt: number, host: PieceHost) {
    const p = host.player, it = this.it;
    if (!this.plats.length || !host.platforms.includes(this.plats[0])) this.plats = this.ids.map((id) => host.platforms.find((q) => q.id === id)!);
    for (let k = 0; k < this.swing.length; k++) { this.swing[k] = Math.max(0, this.swing[k] - dt * 0.7); this.since[k] += dt; const g0 = this.glint[k]; this.glint[k] += dt; /* (the gate's call has come to it: it sways) */ if (this.back[k] && g0 < BEHIND.glint && this.glint[k] >= BEHIND.glint && this.it.lit[k] <= 0) this.swing[k] = 0.8; }
    for (const b of this.bits) { b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 260 * dt; }
    if (this.bits.length) this.bits = this.bits.filter((b) => b.t > 0);
    for (const w of this.wisps) { w.t -= dt; w.y -= 26 * dt; } while (this.wisps.length && this.wisps[0].t <= 0) this.wisps.shift();
    { const s = this.row.sewn, to = s ? Math.max(0, Math.min(1, (it.knot - s.from) * s.each)) : 0; this.sewnTo = this.sewnTo < 0 ? to : this.sewnTo + Math.max(-1, Math.min(dt * 0.07, to - this.sewnTo)); }
    this.gates(dt, p);
    if (this.out >= 0) { this.outside(dt, p); this.outlook(host); return; }
    // IT HAS HIM: a moment, seen: what it lit still burns, and the thread burns back past him to the knot
    if (this.burn > 0) {
      this.burn -= dt;
      p.vx = 0; p.vy = 0;
      if (this.burn <= 0) { const K = it.home; it.back(); host.setBack(K.x, K.floor, 'loss'); }
      return;
    }
    for (const e of it.step(dt, { x: p.x, y: p.y, facing: p.facing, grounded: p.grounded, climbing: !!p.climbing, steer: host.steer ?? 0 })) {
      this.told.push({ t: it.t, what: e.what, ...('lantern' in e ? { n: e.lantern } : 'knot' in e ? { n: e.knot } : {}), ...(e.what === 'zing' ? { x: Math.round(p.x), y: Math.round(p.y) } : {}) });
      if (e.what === 'ties') { if (e.knot === 0 && this.row.lies && this.winds < 0 && this.wound > this.row.lies.x0) { this.winds = 0; p.x = it.home.x; } sound.playPuzzle('knot'); const K = it.home; host.respawnAt(K.x, K.floor); }
      else if (e.what === 'comes') sound.playPuzzle(it.soft ? 'hum' : 'pop');
      else if (e.what === 'tells') host.says?.(HOLD_SAYS, 'Pokey');
      else if (e.what === 'wonders') host.says?.(KNOT_SAYS, 'Pokey');
      else if (e.what === 'hops') { sound.playStep(); if (!this.thought && it.knot === 0) { this.thought = true; this.thinks = 0; host.says?.(DOES_SAYS, 'Pokey'); } }
      else if (e.what === 'passes') { this.swing[e.lantern] = 1; if (it.lit[e.lantern] <= 0) sound.playPuzzle('press'); }
      // (it answers, but it was too soon, or he has no thread: stone on iron, and a wisp)
      else if (e.what === 'dull') { this.swing[e.lantern] = 0.7; sound.playStoneClick(); const l = this.hung(e.lantern); this.wisps.push({ x: l.x, y: l.y - 8, t: 0.9 }); }
      else if (e.what === 'waits') sound.playPuzzle('hum');
      // (it still sits there before him: it stirs, he is not forgotten)
      else if (e.what === 'stirs') { this.stirT = 0.5; sound.playPuzzle('hum'); const z = it.it!; for (let k = 0; k < 5; k++) this.spray(z.x, z.y - 9, 70); }
      else if (e.what === 'lights') { this.once[e.lantern] = true; this.swing[e.lantern] = 1; this.since[e.lantern] = 0; sound.playPuzzle('chime'); }
      else if (e.what === 'glints') { this.glint[e.lantern] = 0; this.back[e.lantern] = false; }
      else if (e.what === 'holds') { sound.playPuzzle('knot'); if (it.it) { for (let k = 0; k < 7; k++) this.spray(it.it.x, it.it.y - BEHIND.up, 90); } }
      else if (e.what === 'letsGo') { if (it.it && !it.soft && !it.stays) { this.swells = 0.4; sound.playPuzzle('pop'); } }
      else if (e.what === 'stays') { const z = it.it!; Object.assign(this.friend, { x: z.x, y: z.y - BEHIND.up, from: z.x, high: z.y - BEHIND.up, side: z.x < p.x ? -1 : 1 }); sound.playPuzzle('hum'); }
      else if (e.what === 'wick') { this.swing[e.lantern] = 1; sound.playPuzzle('pop'); }
      else if (e.what === 'thuds') sound.playKnock();
      else if (e.what === 'throws') { this.seats(host, false); const up = Math.min(it.boards[e.board].row.throws, this.room(host)); host.toss?.(Math.sqrt(2 * PHYS.gravUp * up)); this.peak = p.y - up; this.thrown = 0.5; host.shake(0.12); sound.playPuzzle('snap'); }
      else if (e.what === 'dark') sound.playPuzzle('drop');
      else if (e.what === 'zing') {
        this.burn = BEHIND.burnt; this.peak = NaN;
        for (let k = 0; k < 14; k++) this.spray(e.x, e.y, 190);
        host.shake(0.18);
        sound.playPuzzle('snap');
        return;
      }
    }
    this.stirT = Math.max(0, this.stirT - dt);
    // (at once as he leaves the knot it kindles there, and throws sparks till it is out: it is coming)
    if (it.coming > 0 && !it.rests && Math.floor(it.t * 7) !== Math.floor((it.t - dt) * 7)) this.spray(it.home.x, it.home.floor - BEHIND.up, 40 + 50 * it.coming);
    this.thrown = Math.max(0, this.thrown - dt);
    // (his thought goes after a few seconds, or as he is up on the block he is to climb next: it stood over that block for 14 s, DIRECT-63, 12-30)
    if (this.thinks >= 0) { this.thinks += dt; if (this.thinks > THINKS.stands || (this.thinks > THINKS.least && (p.climbing || (p.grounded && p.y < this.row.knots[0].floor - 30)))) { this.thinks = NaN; host.passTip?.(DOES_SAYS); } }
    this.seats(host, this.thrown <= 0);
    if (this.winds >= 0 && this.winds < WINDS) { this.winds += dt; p.vx = 0; }
    if (it.stays) { this.comes(dt, host); this.cloth?.step(dt, host, it.came, this.friend); }
    if (this.row.lies && Math.abs(p.y - this.row.lies.floor) < 60) this.wound = Math.max(this.wound, p.x);
    { const k = Math.min(1, dt * 11), hold = it.held || it.stays; this.tame += ((it.held ? 1 : it.soft ? 0.55 : 0) - this.tame) * k; this.sinks += ((hold ? (it.soft ? 0.4 + 0.6 * (it.stays ? 1 : it.grows) : 1) : 0) - this.sinks) * k; this.swells = Math.max(0, this.swells - dt); }
    this.look(host);
    if (it.it && !it.stays && !it.rests && !it.held && !it.soft && Math.floor(it.t * 20) !== Math.floor((it.t - dt) * 20)) this.spray(it.it.x, it.it.y - BEHIND.up, 60);
  }
  /** so far up it is clear over him, up to the stone (px): a seesaw's other end lies under a ledge, and threw him against it; from there he only flies up under it, and comes down where he was (the lead, 12-30) */
  private room(host: PieceHost): number { const p = host.player; let up = Infinity; for (const q of host.platforms) if (q.roof && !q.broken && q.y + q.height <= p.y - ROOF_HEAD && p.x + 20 > q.x && p.x - 20 < q.x + q.width) up = Math.min(up, p.y - ROOF_HEAD - (q.y + q.height) - 6); return Math.max(0, up); }
  private spray(x: number, y: number, v: number) { const s = this.seed++, r = (k: number) => { const q = Math.sin(s * 91.7 + k * 13.1) * 43758.5; return q - Math.floor(q); }; this.bits.push({ x, y, vx: (r(1) - 0.5) * 2 * v, vy: -r(2) * v, t: 0.25 + r(3) * 0.3 }); }

  /** its seesaws' ends lie where they lie, and whoever stands on one goes with it; its buds are open while they burn */
  private seats(host: PieceHost, carries: boolean) {
    const p = host.player, it = this.it, n = this.row.gates.length;
    it.boards.forEach((b, k) => ([-1, 1] as const).forEach((side, j) => {
      const q = this.plats[n + k * 2 + j], y = b.seat(side).y, on = carries && p.grounded && p.vy >= 0 && Math.abs(p.y - q.y) < 9 && p.x > q.x - BEHIND.rim && p.x < q.x + q.width + BEHIND.rim;
      q.y = y; if (on) p.y = y;
    }));
    let m = n + it.boards.length * 2;
    this.row.lanterns.forEach((l, k) => { if (l.bud) this.plats[m++].broken = it.lit[k] <= 0; });
  }

  /** a gate goes up into the stone over it while its lanterns burn, and never comes down on him */
  private gates(dt: number, p: PieceHost['player']) {
    this.row.gates.forEach((g, k) => {
      const q = this.plats[k], open = this.it.open(k), under = Math.abs(p.x - g.x) < BEHIND.gate / 2 + 26 && p.y > g.top && p.y < g.floor + 8, was = this.up[k];
      this.up[k] = open ? Math.min(1, was + dt / BEHIND.moves) : under ? was : Math.max(0, was - dt / BEHIND.moves);
      // (at a shut one: a light runs from it back to the lamps it waits for. From there. And again and again, as long as he stands there: with every second stir of what sits before him; the lead, 12-28: a level that
      // has stopped says nothing, and it called them once)
      const K = this.it.home, /* (one he is through, its lanterns on the storeys below his knot, has nothing to ask of him) */ ahead = g.by.some((n) => this.row.lanterns[n].y < K.floor), here = !open && was === 0 && ahead && p.grounded && Math.abs(p.x - g.x) < 42 && Math.abs(p.y - g.floor) < 60;
      if (this.asked === k && !here) this.asked = -1;
      if (!here) return void this.moves(k, g, q, open, was);
      this.askT = this.asked === k ? this.askT + dt : Infinity; this.asked = k;
      if (this.askT >= ASKS + 1 || (this.askT >= ASKS - 0.1 && this.stirT > 0.45)) { this.askT = 0; const dark = g.by.filter((n) => this.it.lit[n] <= 0); for (const n of dark) { this.glint[n] = 0; this.back[n] = true; } if (dark.length) this.told.push({ t: this.it.t, what: 'asks', n: k }); }
      this.moves(k, g, q, open, was);
    });
  }
  private moves(k: number, g: BehindRow['gates'][number], q: Platform, open: boolean, was: number) {
    if (open && was === 0) { sound.playPuzzle('gate'); this.told.push({ t: this.it.t, what: 'opens', n: k }); }
    if (!open && was > 0 && this.up[k] === 0) { sound.playKnock(); this.told.push({ t: this.it.t, what: 'shuts', n: k }); }
    q.broken = this.up[k] >= 1;
    q.height = Math.max(1, (g.floor - g.top) * (1 - this.up[k]));
  }
  tap(): boolean { return !!this.cloth?.tap(); }
  exit(host: PieceHost) { if (!this.it.stays) return; this.out = 0; this.outAt = { x: host.player.x, fx: this.friend.x, fy: this.friend.y }; }
  exitHolds(): boolean { return this.out >= 0 && this.out < DOOR_OUT.all; }
  skip() { if (this.out >= 0) this.out = DOOR_OUT.all; }
  /** how much of him, and of it, is still to be seen at the door (1..0) */
  get seen(): { him: number; it: number } {
    const D = DOOR_OUT, left = (from: number) => Math.max(0, Math.min(1, 1 - (this.out - from) / D.fades));
    return this.out < 0 ? { him: 1, it: 1 } : { him: left(D.him - D.fades), it: left(D.waits + D.goes - D.fades * 0.6) };
  }
  private outside(dt: number, p: PieceHost['player']) {
    const D = DOOR_OUT, A = this.outAt, F = this.friend, was = this.out;
    this.out += dt;
    // (it comes to a stand where he stood, looks after him, and does as he did)
    const u = Math.max(0, Math.min(1, (this.out - D.waits) / D.goes)), k = Math.min(1, this.out / 0.3), near = A.x - 14, y = p.y - 30;
    F.x = A.fx + (near - A.fx) * k + (this.door - near) * u;
    F.y = A.fy + (y - A.fy) * k - Math.sin(Math.PI * u) * 30;
    if (was < D.waits && this.out >= D.waits) { this.told.push({ t: this.it.t, what: 'follows' }); sound.playPuzzle('hum'); }
  }
  /** in paint: what he has lit goes on burning below him, all the way down (the lead, 12-27). Only a picture: its gate has long shut behind him, and a bud, which is a step, shows what it is */
  still(k: number): boolean { return this.painted && this.once[k] && this.it.lit[k] <= 0 && !this.row.lanterns[k].cord && this.row.lanterns[k].y > this.it.home.floor + 30; }
  /** the ring he has in his paws now, or null: and where he stands to it, drawn (a step from where he is at the most: he pushes on the stone it hangs on) */
  get grips(): { x: number; y: number; stands: number; side: 1 | -1 } | null {
    const it = this.it;
    if (!(it.stays ? it.stood < BEHIND.turns : it.held)) return null;
    const l = R0(this.row.rings, it.ring), x = l.x + l.side * 30;
    return { x, y: l.floor - GRIP.up, stands: x - l.side * GRIP.x, side: l.side };
  }
  /** it pulls at him, and he and the ring with it */
  private tug(host: PieceHost) { return this.it.stays ? 0 : Math.sin(host.t * 16) * 1.2; }
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    if (this.out >= 0) {
      const p = host.player, u = Math.min(1, this.out / DOOR_OUT.him), a = this.seen.him;
      if (a <= 0) return true;
      ctx.save(); ctx.globalAlpha *= a;
      const drew = drawHeroSprite(ctx, { ...p, x: this.outAt.x + (this.door - this.outAt.x) * u, vx: 150 * p.facing, walkCycle: p.walkCycle + this.out * 13, grounded: true, noShadow: true, cheerAt: undefined } as typeof p, host.t);
      ctx.restore();
      return drew;
    }
    const g = this.grips;
    if (!g || this.burn > 0) return false;
    ctx.save();
    ctx.translate(g.stands + this.tug(host) * 0.6, host.player.y); ctx.scale(g.side, 1);
    const drew = heroStill(ctx, GRIP.pose);
    ctx.restore();
    return drew;
  }
  /** (it has him; or it stands beside him, and he looks at it) */
  get beside(): { x: number; y: number } | null { return this.it.stays ? this.friend : null; }
  holdsHim() { return this.burn > 0 || (this.winds >= 0 && this.winds < WINDS) || !!this.cloth?.holds || (this.it.stays && this.it.stood < BEHIND.opens); }
  /** It comes the last bit in one hop, his hop, and stands there as he stands; he turns round and looks. Then it goes with him, hop for hop, a moment after him, at his side */
  private comes(dt: number, host: PieceHost) {
    const p = host.player, t = this.it.stood, F = this.friend, B = BEHIND, to = p.x + F.side * 40;
    if (t < B.opens) { p.vx = 0; p.facing = t < B.turns ? (-F.side as 1 | -1) : F.side; }
    if (t < B.hop) { const u = t / B.hop; F.x = F.from + (to - F.from) * u; F.y = F.high + (p.y - 30 - F.high) * u - Math.sin(Math.PI * u) * 30; return; }
    // (as he stands: as high as his heart, and it breathes as he does; as he walks, at his side and no further behind)
    const k = Math.min(1, dt * 7);
    F.x += (to + p.vx * 0.12 - F.x) * k; F.y += (p.y - 30 + Math.sin(host.t * 3.1) * 2.5 - F.y) * (p.grounded ? Math.min(1, dt * 9) : Math.min(1, dt * 5));
  }
  /** upright, out of the door and to the end: the land before him, not the rock under him */
  private outlook(host: PieceHost): boolean {
    const p = host.player, v = host.view, way = v.h > v.w && this.row.gates.find((g) => g.out && p.x > g.x + 30 && p.y > g.top - 60 && p.y < g.floor + 40);
    if (way) host.frame({ x0: p.x - 60, x1: p.x + 60, y0: way.floor - 260, y1: way.floor + 20, foot: 0.8, rate: 1.2 });
    return !!way;
  }
  /** sideways a seesaw throws him higher than the view follows a hop. It goes ahead of him to where he turns (he is whole in the picture all the way, and sees the ledge he steers for), after him if he misses it, and
   *  home once he stands. It never starts at once: so much faster a step than the step before, and no more (THROWN; the lead, 12-30: it was 0 to 20 in one step) */
  private follows(host: PieceHost): boolean {
    const p = host.player, v = host.view, was = this.viewY, T = THROWN; this.viewY = v.y;
    if (!Number.isFinite(this.peak)) return false;
    const stands = (p.grounded && this.thrown < 0.4) || p.climbing;
    this.stood = stands ? this.stood + 1 : 0;
    if (v.w <= v.h || this.stood > T.home) { this.peak = NaN; return false; }
    const step = Math.min(T.most, (Number.isFinite(was) ? Math.abs(v.y - was) : 0) + (stands ? T.eases : T.gains)), x = { x0: p.x - 60, x1: p.x + 60, step };
    if (stands) host.frame({ ...x, y0: p.y - 95, y1: p.y + 20 });
    else if (p.vy > 0 && p.y > this.peak + T.missed) host.frame({ ...x, y0: p.y - 95, y1: p.y + T.under, low: true });
    else host.frame({ ...x, y0: this.peak - T.over, y1: this.peak + 60, band: 1 });
    return true;
  }
  /** sideways a lamp may hang over the picture while he waits at its gate, and what is to light it may be under it still (thrown up by a seesaw, he is there first: the lead, 12-28): then the view holds them all */
  private look(host: PieceHost) {
    const p = host.player, v = host.view;
    if (this.outlook(host)) return;
    if (this.follows(host)) return;
    if (!p.grounded) return;
    this.row.gates.forEach((g, k) => {
      if (g.out || this.up[k] > 0.9 || Math.abs(p.x - g.x) > 110 || Math.abs(p.y - g.floor) > 12) return;
      let y0 = p.y - 100, x0 = Math.min(p.x, g.x) - 40, x1 = Math.max(p.x, g.x) + 40;
      for (const n of g.by) { const l = this.hung(n); y0 = Math.min(y0, l.y - 34); x0 = Math.min(x0, l.x - 30); x1 = Math.max(x1, l.x + 30); }
      const z = this.it.it, under = z && z.y > p.y + 140 && z.y < p.y + 480 ? z.y + 26 : 0;
      if (y0 < p.y - 230 || under) host.frame({ x0, x1, y0, y1: Math.max(p.y + 24, under), wide: 1.32 });
    });
  }
  /** in the last room no words lie on what they are about: what comes, all its way to him, and the ring he pushes (DIRECT-63, 12-30: "Hold on" lay on it for 4 s, and nobody saw that it did not come) */
  guideDangers(out: Array<{ x0: number; y0: number; x1: number; y1: number }>): void {
    const it = this.it, l = it.soft && !it.stays ? this.row.rings?.find((q) => q.last) : undefined; if (!l) return;
    const K = it.home, ring = l.x + l.side * BEHIND.ring.on;
    out.push({ x0: Math.min(K.x, ring) - 40, y0: l.floor - BEHIND.ring.up - 40, x1: Math.max(K.x, ring) + 40, y1: l.floor + 8 });
  }
  respawn() { this.burn = 0; this.peak = NaN; if (!this.it.stays) this.it.back(); }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    ctx.save();
    ctx.lineCap = ctx.lineJoin = 'round';
    if (layer === 'world') this.things(ctx, host); else this.spark(ctx, host);
    ctx.restore();
  }
  /** a lantern where it hangs now */
  private hung(k: number): BehindRow['lanterns'][number] { const l = this.row.lanterns[k]; return l.rides ? { ...l, x: this.it.where(k) } : l; }
  private things(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const it = this.it, R = this.row, paint = !!R.painted && inThread();
    if (paint) this.tower(ctx, host);
    else for (const w of R.sights ?? []) drawSight(ctx, w, host.t, Math.max(0, this.sewnTo), false);
    // (a rail for each that rides, a stop at either end)
    for (const l of R.lanterns) if (l.rides) { const y = l.y - 74; if (paint) { paintRail(ctx, l.x - 22, l.rides.x1 + 22, y); continue; } for (const [c, w] of [[C.iron, 10], [C.stone, 5]] as const) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(l.x - 22, y + 9); ctx.lineTo(l.x - 22, y); ctx.lineTo(l.rides.x1 + 22, y); ctx.lineTo(l.rides.x1 + 22, y + 9); ctx.stroke(); } }
    // what a lantern works: a cord from it along the stone to its gate, and the light runs along it
    R.gates.forEach((g) => { for (const n of [...g.by, ...(g.falls ?? [])]) {
      // (a cord by the floor runs along it, and up at its gate)
      const l = this.hung(n), y = l.cord && l.cord < 30 ? g.floor - 3 : Math.min(g.top, l.y - 74), way = [[l.x, l.cord && l.cord < 30 ? y : l.y - (l.bud ? 0 : l.cord ? 46 : l.near ? 33 : 22)], [l.x, y], [g.x + (l.cord && l.cord < 30 ? 13 : 0), y], [g.x + (l.cord && l.cord < 30 ? 13 : 0), g.top]] as const, on = it.lit[n] > 0;
      const all = way.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - way[i][0], q[1] - way[i][1]), 0);
      // (its glint: one bright bit runs down the cord to the gate, so he sees they belong together; and back from a shut gate to a dark lamp)
      const glints = () => {
        const u = this.glint[n] / BEHIND.glint;
        if (!on && u < 1) {
          let left = (this.back[n] ? 1 - u : u) * all, i = 0;
          while (i < 2 && left > Math.hypot(way[i + 1][0] - way[i][0], way[i + 1][1] - way[i][1])) { left -= Math.hypot(way[i + 1][0] - way[i][0], way[i + 1][1] - way[i][1]); i++; }
          const [a, b] = [way[i], way[i + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = a[0] + ((b[0] - a[0]) * left) / d, yy = a[1] + ((b[1] - a[1]) * left) / d;
          this.glow(ctx, x, yy, 20, 0.9);
          ctx.fillStyle = C.hot; ctx.beginPath(); ctx.arc(x, yy, 4, 0, 7); ctx.fill();
        }
      };
      if (l.cord) { if (!on) { ctx.lineWidth = 4.5; ctx.strokeStyle = C.iron; ctx.beginPath(); way.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.stroke(); ctx.lineWidth = 2.4; ctx.strokeStyle = C.thread; ctx.stroke(); } glints(); continue; }
      // (gold only as far as is true: of several lamps each lights its own bit of wire, and it runs on to the gate when the last of them burns; READ-1, 12-29: gold up to the gate, and one still dark below the picture)
      const whole = this.it.open(R.gates.indexOf(g)) || g.by.every((k) => it.lit[k] > 0), far = !on ? 0 : whole ? Math.min(all, Math.max(44, 1800 * Math.min(...g.by.map((k) => this.since[k])))) : Math.min(all, 44, this.since[n] * 1800);
      ctx.lineWidth = paint ? 5 : 4; ctx.strokeStyle = C.iron;
      ctx.beginPath(); way.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.stroke(); if (paint) { ctx.lineWidth = 2.2; ctx.strokeStyle = '#565d78'; ctx.stroke(); }
      if (far > 0) { ctx.lineWidth = 3; ctx.strokeStyle = C.warm; ctx.setLineDash([far, all + 9]); ctx.stroke(); ctx.setLineDash([]); }
      glints();
    } });
    R.gates.forEach((g, k) => {
      // (he holds the ring on it, and it answers: it trembles, and stands a hand's breadth off the floor as long as he holds; READ-1, 12-29: that it wants holding was told by nothing)
      const L = it.held ? R.rings?.[it.ring] : undefined, pulls = !!L && this.up[k] === 0 && Math.abs(L.x - g.x) < 60 && Math.abs(L.floor - g.floor) < 8, x = g.x + (pulls ? 0.9 * Math.sin(host.t * 37) : 0);
      const h = (g.floor - g.top) * (1 - this.up[k]) - (pulls ? 9 + 2 * Math.sin(host.t * 13) : 0), w = BEHIND.gate;
      if (h < 2) return;
      if (pulls) this.glow(ctx, g.x, g.floor - 4, 26, 0.7);
      if (paint) { paintGate(ctx, x, g.top, h); return; }
      ctx.fillStyle = C.iron;
      ctx.fillRect(g.x - w / 2, g.top, w, h);
      ctx.fillStyle = C.edge;
      for (const x of [-6, 0, 6]) ctx.fillRect(g.x + x - 1.5, g.top, 3, Math.max(0, h - 5));
      ctx.fillRect(g.x - w / 2, g.top + h - 6, w, 4);
    });
    // the knots: a round stone peg with the thread wound on it, pale once he has tied it
    R.knots.forEach((q, k) => {
      const mine = k <= it.knot;
      // (it kindles there, a breath long, before it sets off)
      if (k === it.knot && it.coming > 0) this.glow(ctx, q.x, q.floor - BEHIND.up, 12 + 26 * it.coming, it.coming);
      if (paint) { thing(ctx, mine ? 'knot-tied' : 'knot', q.x, q.floor + 1); return; }
      ctx.fillStyle = C.iron; ctx.beginPath(); ctx.roundRect(q.x - 13, q.floor - 40, 26, 40, 8); ctx.fill();
      ctx.fillStyle = C.stone; ctx.beginPath(); ctx.roundRect(q.x - 10, q.floor - 37, 20, 37, 6); ctx.fill();
      ctx.strokeStyle = mine ? C.thread : C.dark; ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(q.x - 11, q.floor - 26 + i * 5); ctx.lineTo(q.x + 11, q.floor - 24 + i * 5); ctx.stroke(); }
    });
    // the rings: on the stone he pushes against, where his paws are as he holds on
    for (const [k, l] of (R.rings ?? []).entries()) {
      // (it hangs on its gate, and goes up with it)
      const x = l.x + l.side * 30, mine = it.ring === k || (it.stays && !!l.last), g = R.gates.findIndex((q) => q.floor === l.floor && Math.abs(q.x - x) < 12), up = g < 0 ? 0 : this.up[g];
      if (up > 0.55) continue;
      const y = l.floor - GRIP.up + (mine ? 7 * this.sinks : 0) - (g < 0 ? 0 : up * (R.gates[g].floor - R.gates[g].top));
      const hx = x + (mine ? this.tug(host) : 0);
      if (paint) { thing(ctx, mine ? 'ring-warm' : 'ring', hx, y); continue; }
      ctx.fillStyle = C.iron; ctx.fillRect(hx - 4, y - GRIP.r - 14, 8, 14);
      ctx.strokeStyle = C.iron; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(hx, y, GRIP.r, 0, 7); ctx.stroke();
      ctx.strokeStyle = mine ? C.warm : C.stone; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(hx, y, GRIP.r, 0, 7); ctx.stroke();
    }
    // the seesaws: a stone, a plank over it, and a flat end each
    it.boards.forEach((b) => {
      const l = b.seat(-1), r = b.seat(1), top = b.row.floor - (BEHIND.low + BEHIND.high) / 2 + 4;
      if (paint) { thing(ctx, 'wedge', b.row.x, b.row.floor + 1); paintPlank(ctx, l, r); return; }
      ctx.fillStyle = C.iron; ctx.beginPath(); ctx.moveTo(b.row.x - 24, b.row.floor); ctx.lineTo(b.row.x, top); ctx.lineTo(b.row.x + 24, b.row.floor); ctx.fill();
      ctx.strokeStyle = C.iron; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(l.x, l.y + 7); ctx.lineTo(r.x, r.y + 7); ctx.stroke();
      ctx.strokeStyle = C.stone; ctx.lineWidth = 7; ctx.stroke();
      for (const q of [l, r]) { ctx.fillStyle = C.iron; ctx.beginPath(); ctx.roundRect(q.x - BEHIND.seat / 2 - 2, q.y - 2, BEHIND.seat + 4, 15, 5); ctx.fill(); ctx.fillStyle = C.edge; ctx.beginPath(); ctx.roundRect(q.x - BEHIND.seat / 2, q.y, BEHIND.seat, 11, 4); ctx.fill(); }
    });
    R.lanterns.forEach((l0, k) => {
      const l = this.hung(k);
      if (l.bud) { this.bud(ctx, l, k, host.t); return; }
      if (l.cord) { this.cord(ctx, l, k, host.t); return; }
      if (l.wicks) { this.wicks(ctx, l, k, host.t); return; }
      const still = this.still(k), on = it.lit[k] > 0 || still, left = still ? 0.55 : it.left(k), a = this.swing[k] * 0.4 * Math.sin(host.t * 9);
      ctx.save();
      // (one that hangs high is a big one: it is touched from further off)
      const big = l.near ? 1.5 : 1;
      ctx.translate(l.x, l.y - 22 * big); ctx.rotate(a); ctx.scale(big, big);
      // (it flutters before it goes out)
      const low = on && !still && !l.keeps && it.lit[k] < 1.1 ? 0.55 + 0.45 * Math.sin(host.t * 34) : 1;
      if (on) this.glow(ctx, 0, 22, (95 + 10 * Math.sin(host.t * 13)) * (0.7 + 0.3 * low), (still ? 0.6 : 0.55 + 0.35 * left) * low);
      if (paint) { thing(ctx, on ? 'lamp-lit' : 'lamp', 0, 0); if (on) paintFlame(ctx, 0, 37, (8 + 18 * left) * (0.6 + 0.4 * low), host.t + k); ctx.restore(); return; }
      ctx.fillStyle = C.iron; ctx.fillRect(-13, 2, 26, 5); ctx.fillRect(-13, 37, 26, 5); ctx.fillRect(-13, 2, 3, 38); ctx.fillRect(10, 2, 3, 38);
      ctx.fillStyle = on ? '#7a5b2c' : C.cold; ctx.fillRect(-10, 7, 20, 30);
      // (its flame goes down as it burns: how long it still burns is seen)
      if (on) { const h = (8 + 18 * it.left(k)) * (0.6 + 0.4 * low); ctx.fillStyle = C.warm; ctx.beginPath(); ctx.ellipse(0, 36 - h / 2, 6.5, h / 2, 0, 0, 7); ctx.fill(); ctx.fillStyle = C.hot; ctx.beginPath(); ctx.ellipse(0, 36 - h * 0.35, 3.5, h * 0.3, 0, 0, 7); ctx.fill(); }
      else { ctx.strokeStyle = C.iron; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 36); ctx.lineTo(1, 28); ctx.stroke(); }
      ctx.restore();
    });
    // the loose thread he follows to the tower: he takes it up as he goes
    const L = R.lies;
    if (L && this.wound < L.x1) {
      const a = Math.max(L.x0, this.wound), p = host.player, near = p.x > L.x0 && Math.abs(p.y - L.floor) < 130;
      ctx.strokeStyle = C.thread; ctx.lineWidth = 2.6; ctx.beginPath();
      if (near) { ctx.moveTo(p.x - p.facing * 6, p.y - 26); ctx.quadraticCurveTo(a + 10, L.floor - 14, a + 34, L.floor - 3); } else ctx.moveTo(a, L.floor - 3);
      for (let x = a + (near ? 34 : 0); x <= L.x1; x += 9) ctx.lineTo(x, L.floor - 3 - 3.2 * Math.sin(x * 0.041) * Math.sin(x * 0.013) - (Math.floor(x / 260) % 3 === 1 ? 5 * Math.abs(Math.sin(x * 0.024)) : 0));
      ctx.stroke();
    }
    this.cloth?.draw(ctx, host);
    // THE THREAD, where he went: from it (or from the knot, till it comes) to his wrist
    const T = it.thread, p = host.player;
    if (T.length > 1 && this.burn <= 0 && !it.stays) {
      const way = [...T.map((w) => ({ x: w.x, y: w.y - BEHIND.up })), { x: p.x - p.facing * 6, y: p.y - 26 }];
      this.line(ctx, way, C.thread, 2.6);
      // (he holds: the thread between them glows; in the last room from him to it, further the longer he holds)
      const g = it.soft ? it.grows : this.tame;
      if (g > 0.02) {
        const all = way.slice(1).reduce((q, b, i) => q + Math.hypot(b.x - way[i].x, b.y - way[i].y), 0), far = it.soft ? all * (0.12 + 0.88 * g) : all;
        ctx.save(); ctx.lineCap = 'round'; ctx.setLineDash([far, all + 9]); way.reverse();
        for (const [c, w, o] of [[C.warm, 11, 0.28], [C.warm, 5, 0.95], [C.hot, 2, 1]] as const) { ctx.globalAlpha = o * (it.soft ? 1 : g); this.line(ctx, way, c, w); }
        ctx.restore();
      }
    }
  }
  /** a cord across his way: low, a string between two pegs he hops over; high, a pull that hangs down. Burnt through, its ends */
  private cord(ctx: CanvasRenderingContext2D, l: BehindRow['lanterns'][number], k: number, t: number) {
    const gone = this.it.lit[k] > 0, a = this.swing[k] * 5 * Math.sin(t * 9), low = l.cord! < 30, floor = l.y + 18;
    const string = (make: () => void) => { ctx.beginPath(); make(); ctx.strokeStyle = C.iron; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = C.thread; ctx.lineWidth = 3; ctx.stroke(); };
    if (gone && this.since[k] < 0.35) this.glow(ctx, l.x, low ? floor - 22 : l.y, 40, 1 - this.since[k] / 0.35);
    if (low) {
      for (const s of [-1, 1]) { if (this.painted) { thing(ctx, 'peg', l.x + s * 20, floor, s > 0); continue; } ctx.fillStyle = C.iron; ctx.beginPath(); ctx.roundRect(l.x + s * 20 - 5, floor - 32, 10, 32, 3); ctx.fill(); ctx.fillStyle = C.stone; ctx.beginPath(); ctx.roundRect(l.x + s * 20 - 2.5, floor - 29, 5, 29, 2); ctx.fill(); }
      if (gone) for (const s of [-1, 1]) string(() => { ctx.moveTo(l.x + s * 20, floor - 25); ctx.lineTo(l.x + s * 15, floor - 6); });
      else string(() => { ctx.moveTo(l.x - 20, floor - 25); ctx.quadraticCurveTo(l.x, floor - 19 + a, l.x + 20, floor - 25); });
      return;
    }
    // (burnt: nothing is left of it, for nothing holds an end of it up there)
    if (gone) return;
    string(() => { ctx.moveTo(l.x, l.y - 46); ctx.quadraticCurveTo(l.x + a, l.y - 10, l.x + a * 2, l.y + 16); });
    if (this.painted) { thing(ctx, 'pull', l.x + a * 2, l.y + 24); return; }
    ctx.fillStyle = C.iron; ctx.beginPath(); ctx.arc(l.x + a * 2, l.y + 24, 11, 0, 7); ctx.fill(); ctx.fillStyle = C.thread; ctx.beginPath(); ctx.arc(l.x + a * 2, l.y + 24, 8, 0, 7); ctx.fill();
  }
  /** a lamp with several wicks: a bowl, and on it a little flame for each time it came by */
  private wicks(ctx: CanvasRenderingContext2D, l: BehindRow['lanterns'][number], k: number, t: number) {
    const it = this.it, n = l.wicks!, still = this.still(k), on = it.lit[k] > 0 || still, whole = still ? 0.55 : it.left(k), F = it.flames[k], gap = 21;
    // (his own rounds: a loop of his thread on each wick he has earned, before it burns)
    const loops = () => { if (!on) for (let i = F.length; i < Math.min(n, it.loops[k].length); i++) { const x = l.x + (i - (n - 1) / 2) * gap, y = l.y - 9; for (const [c, w] of [[C.iron, 5.5], [C.thread, 2.8]] as const) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(x, y, 6.5, 3.6, 0, 0, 7); ctx.moveTo(x + 5, y + 2); ctx.lineTo(x + 10, y + 10); ctx.stroke(); } } };
    if (on) this.glow(ctx, l.x, l.y - 14, 110 + 8 * Math.sin(t * 13), 0.55 + 0.35 * whole);
    if (this.painted) { thing(ctx, on ? 'bowl-lit' : 'bowl', l.x, l.y); for (let i = 0; i < n; i++) { const left = on ? whole : i < F.length ? Math.min(1, F[i] / 9) : 0, x = l.x + (i - (n - 1) / 2) * gap; if (left <= 0) continue; if (!on) this.glow(ctx, x, l.y - 14, 30, 0.7); paintFlame(ctx, x, l.y - 5, 9 + 15 * left, t + i); } loops(); return; }
    ctx.fillStyle = C.iron; ctx.beginPath(); ctx.roundRect(l.x - (n * gap) / 2 - 7, l.y - 4, n * gap + 14, 19, 8); ctx.fill();
    ctx.fillStyle = on ? '#7a5b2c' : C.cold; ctx.beginPath(); ctx.roundRect(l.x - (n * gap) / 2 - 4, l.y - 1, n * gap + 8, 13, 6); ctx.fill();
    for (let i = 0; i < n; i++) {
      const x = l.x + (i - (n - 1) / 2) * gap, left = on ? it.left(k) : i < F.length ? Math.min(1, F[i] / 9) : 0;
      ctx.strokeStyle = C.iron; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, l.y - 3); ctx.lineTo(x + 1, l.y - 10); ctx.stroke();
      if (left <= 0) continue;
      const h = 9 + 15 * left + Math.sin(t * 17 + i * 2);
      if (!on) this.glow(ctx, x, l.y - 14, 30, 0.7);
      ctx.fillStyle = C.warm; ctx.beginPath(); ctx.ellipse(x, l.y - 7 - h / 2, 6, h / 2, 0, 0, 7); ctx.fill(); ctx.fillStyle = C.hot; ctx.beginPath(); ctx.ellipse(x, l.y - 7 - h * 0.35, 3, h * 0.3, 0, 0, 7); ctx.fill();
    }
    loops();
  }
  /** a bud on its stalk from the wall; open it is a floor, and it droops before it shuts */
  private bud(ctx: CanvasRenderingContext2D, l: BehindRow['lanterns'][number], k: number, t: number) {
    const it = this.it, F = it.flower, holds = F?.k === k ? Math.min(1, (1 - F.left) * 14, F.left * 4) : 0, on = it.lit[k] > 0, w = l.bud!, o = on ? Math.min(1, this.since[k] * 7, it.lit[k] * 1.6 + 0.35) : 0, sway = on ? 0 : this.swing[k] * 5 * Math.sin(t * 9);
    if (on) this.glow(ctx, l.x, l.y + 4, 80, 0.5 + 0.3 * it.left(k));
    if (this.painted) { ctx.save(); ctx.translate(l.x, l.y); if (o > 0.45) { /* (it holds him: it glows, and its petals stand up round him; they tremble before they let him go) */ if (holds > 0) { this.glow(ctx, 0, -26, 66, 0.55 * holds); if (F!.left < 0.3) ctx.rotate(0.05 * Math.sin(t * 40)); } ctx.scale((0.5 + 0.5 * o) * (1 - 0.06 * holds), (1.35 - 0.35 * o) * (1 + 0.75 * holds)); thing(ctx, 'flower', 0, 0); } else { ctx.rotate(sway * 0.05); ctx.scale(1 + 0.5 * o, 1 - 0.2 * o); thing(ctx, 'bud', 0, 0); } ctx.restore(); return; }
    const petal = (x: number, y: number, rx: number, ry: number, turn: number, c: string) => { ctx.beginPath(); ctx.ellipse(x + sway, y, rx, ry, turn, 0, 7); ctx.strokeStyle = C.iron; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = c; ctx.fill(); };
    for (const s of [-1, 1]) petal(l.x + s * (6 + (w / 2 - 26) * o), l.y + 15 - 6 * o, 9 + 17 * o, 22 - 13 * o, s * 0.25 * (1 - o), on ? C.warm : C.cold);
    petal(l.x, l.y + 14 - 4 * o, 9 + 14 * o, 24 - 13 * o, 0, on ? C.hot : C.stone);
  }
  private line(ctx: CanvasRenderingContext2D, q: ReadonlyArray<{ x: number; y: number }>, c: string, w: number) {
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath();
    q.forEach((a, i) => (i ? ctx.lineTo(a.x, a.y) : ctx.moveTo(a.x, a.y)));
    ctx.stroke();
  }
  private get painted(): boolean { return !!this.row.painted && inThread(); }
  /** the tower in paint, under everything (threadPaint.ts) */
  private tower(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const T = this.row.painted!, v = host.view, V = { x: v.x - 6, y: v.y - 6, w: v.w + 12, h: v.h + 12 }, floors = host.platforms, no = (q: (typeof floors)[number]) => !!q.broken || this.plats.includes(q);
    paintTower(ctx, V, T, floors, no);
    this.hangs ??= [...this.row.lanterns, ...this.row.knots.map((k) => ({ x: k.x, y: k.floor - 20 })), ...this.row.gates.flatMap((q) => Array.from({ length: Math.ceil((q.floor - q.top) / 90) }, (_, i) => ({ x: q.x, y: q.top + i * 90 }))), ...this.vines.flatMap((q) => Array.from({ length: Math.ceil((q.bottomY - q.topY) / 90) }, (_, i) => ({ x: q.x, y: q.topY + i * 90 }))), ...(this.row.sights ?? []).flatMap(({ x, floor }) => [{ x, y: floor - SIGHT.sill - 80 }, { x: x - 50, y: floor - SIGHT.sill - 20 }, { x: x + 50, y: floor - SIGHT.sill - 20 }, { x: x - 60, y: floor - SIGHT.sill - 165 }, { x: x + 60, y: floor - SIGHT.sill - 165 }])];
    this.mended ??= mends(T, floors.filter((q) => !no(q)), this.hangs);
    const rock = floors.find((q) => q.x >= T.x1 - 2 && q.width > 300 && q.height > 400), glow = (x: number, y: number, r: number, a: number) => this.glow(ctx, x, y, r, a);
    this.marked ??= marks(T, floors.filter((q) => !no(q)), [...this.hangs, ...this.mended], rock);
    paintHours(ctx, V, T, this.marked, host.t, glow);
    for (const m of this.mended) if (m.y > V.y - 60 && m.y < V.y + V.h + 80) thing(ctx, m.n, m.x, m.y, m.flip, 1, 0.8);
    for (const w of this.row.sights ?? []) drawSight(ctx, w, host.t, Math.max(0, this.sewnTo), true);
    if (this.row.cloth) paintWayOut(ctx, V, this.door, this.row.cloth.floor, this.door + 264);
    paintFloors(ctx, V, T, floors, no);
    if (rock) paintBeside(ctx, V, T, rock, this.marked, host.t, glow);
    paintWind(ctx, V, T, floors.filter((q) => !no(q)), this.hangs, host.t);
    for (const q of this.vines) paintVine(ctx, V, q.x, q.topY, q.bottomY, (y) => 0.3 * moonAt(T, y) * Math.sin(host.t * 2.1 + y * 0.03 + q.x));
  }
  private mended: Mend[] | null = null;
  /** the holes and cracks the light comes through; and where something hangs already */
  private marked: Mark[] | null = null;
  private hangs: Array<{ x: number; y: number }> | null = null;
  private glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, a: number) {
    if (this.painted) { const im = pickGlow(glowCopies('#ff9238', 'orb', 256), r * 2.6 * glowScaleNow(ctx)); onStone(ctx, () => { ctx.globalAlpha = Math.min(1, a) * 0.72; ctx.drawImage(im, x - r * 1.3, y - r * 1.3, r * 2.6, r * 2.6); }); ctx.globalAlpha = 1; return; }
    ctx.globalAlpha = Math.min(1, a);
    ctx.drawImage(pickGlow(glowCopies(C.warm, 'orb', 256), r * 2 * glowScaleNow(ctx)), x - r, y - r, r * 2, r * 2);
    ctx.globalAlpha = 1;
  }
  private spark(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const it = this.it, p = host.player, q = this.atPetals(it.it);
    for (const w of this.wisps) { ctx.globalAlpha = 0.55 * Math.min(1, w.t * 2); ctx.strokeStyle = '#aab0c4'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i < 6; i++) { const y = w.y - i * 5, x = w.x + Math.sin(i * 1.1 + w.t * 7) * (1 + i * 0.7); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke(); }
    for (const b of this.bits) { ctx.globalAlpha = Math.min(1, b.t * 4); ctx.fillStyle = C.warm; ctx.fillRect(b.x - 1.5, b.y - 1.5, 3, 3); }
    ctx.globalAlpha = 1;
    // (and at the first knot he winds it round his wrist: round and round, and tight)
    if (this.winds >= 0 && this.winds < WINDS) {
      const u = this.winds / WINDS, p = host.player, x = p.x + p.facing * 23, y = p.y - 27, r = 13 * (1 - u) + 6, turns = Math.min(3, u * 4.2);
      ctx.strokeStyle = C.thread; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(it.home.x, it.home.floor - 22);
      for (let a = 0; a <= turns * 6.28; a += 0.3) ctx.lineTo(x + Math.cos(a + host.t * 7) * r, y + Math.sin(a + host.t * 7) * r * 0.55);
      ctx.stroke();
    }
    if (this.burn > 0) {
      // (it runs round him, and back down what was left of the thread to the knot)
      const k = 1 - this.burn / BEHIND.burnt, K = it.home;
      ctx.strokeStyle = C.hot; ctx.lineWidth = 3;
      for (let i = 0; i < 6; i++) { const a = i * 1.05 + host.t * 22, r = 30 + 8 * Math.sin(host.t * 40 + i); ctx.beginPath(); ctx.moveTo(p.x + Math.cos(a) * r, p.y - 30 + Math.sin(a) * r); ctx.lineTo(p.x + Math.cos(a) * (r + 10), p.y - 30 + Math.sin(a) * (r + 10)); ctx.stroke(); }
      const x = p.x + (K.x - p.x) * k * k, y = p.y - 26 + (K.floor - p.y) * k * k;
      this.glow(ctx, x, y, 30, 1);
      return;
    }
    if (it.guide) { const G = it.guide; this.glow(ctx, G.x, G.y, 26 + 4 * Math.sin(host.t * 9), 0.8); ctx.fillStyle = C.hot; ctx.beginPath(); ctx.arc(G.x, G.y, 4, 0, 7); ctx.fill(); }
    if (it.stays) { const F = this.cloth?.needle(this.friend) ?? this.friend, a = this.seen.it; if (a <= 0) return; this.glow(ctx, F.x, F.y, 40 + 3 * Math.sin(host.t * 3.1), (this.painted && this.cloth?.holds ? 0.5 : 0.95) * a); ctx.globalAlpha = a; if (this.painted) this.fire(ctx, F.x, F.y, 1.1, host.t); else { ctx.fillStyle = C.hot; ctx.beginPath(); ctx.arc(F.x, F.y, BEHIND.r + 1, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; return; }
    if (!q) return;
    const y = q.y - BEHIND.up;
    // (he holds on: it is small and dim, drawn out behind, and drags; in the last room it is so from the first)
    if (this.tame > 0.04 && it.shyT < 0) {
      const k = this.tame, low = it.sits ? 11 : 0, z = 1 - 0.52 * k, w = it.soft ? 1.6 : 5, yy = y + low + (it.sits ? 1.5 * Math.sin(host.t * 3.2) : 0);
      this.glow(ctx, q.x, yy, 34 - 17 * k + (1 + k) * Math.sin(host.t * w), 0.95 - 0.3 * k);
      if (this.painted) { this.fire(ctx, q.x, yy, z, host.t * (1 - 0.6 * k)); return; }
      ctx.fillStyle = C.hot; ctx.beginPath(); ctx.arc(q.x, yy, BEHIND.r * z, 0, 7); ctx.fill(); return;
    }
    // (it has stopped before him: low on the floor, small, and it looks up at him)
    if (it.shyT >= 0) { const low = q.y - 9 - 2 * Math.abs(Math.sin(host.t * 7)) - 12 * Math.sin(Math.PI * this.stirT * 2); this.glow(ctx, q.x, low, 24 + 3 * Math.sin(host.t * 9) + 26 * this.stirT, 0.85); if (this.painted) { this.fire(ctx, q.x, low, 0.72, host.t); return; } ctx.fillStyle = C.hot; ctx.beginPath(); ctx.arc(q.x, low, BEHIND.r * 0.75, 0, 7); ctx.fill(); return; }
    // (it waits while he rests: small, and it breathes)
    if (it.rests || it.tender) this.glow(ctx, q.x, y, 24 + 5 * Math.sin(host.t * 3), 0.7); else this.glow(ctx, q.x, y, 34 + 4 * Math.sin(host.t * 31) + 60 * this.swells, 0.95);
    const big = 1 + 1.5 * this.swells;
    if (this.painted) { this.fire(ctx, q.x, y, it.rests || it.tender ? 0.85 : big, host.t); return; }
    ctx.fillStyle = C.hot;
    ctx.beginPath(); ctx.arc(q.x, y, BEHIND.r * big, 0, 7); ctx.fill();
  }
  /** where it is seen: a flower that holds him stops it at its petals */
  private atPetals(q: Was | null): Was | null {
    const F = this.it.flower; if (!q || !F) return q;
    const l = this.row.lanterns[F.k], w = l.bud! / 2 + 9; if (Math.abs(q.x - l.x) >= w || q.y < l.y - 130 || q.y > l.y + 60) return q;
    return { ...q, x: l.x + ((Math.abs(q.x - l.x) > 12 ? q.x : this.fireAt || q.x) < l.x ? -w : w), y: l.y };
  }
  /** in paint: a small flame of the same fire as his, blown back as it runs */
  private fire(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, t: number) { const v = x - this.fireAt; this.fireAt = x; this.blown += (Math.max(-1, Math.min(1, v / 5)) - this.blown) * 0.2; ctx.save(); ctx.translate(x, y); ctx.rotate(-1.15 * this.blown + 0.07 * Math.sin(t * 9)); ctx.scale(1, 1 + 0.09 * Math.sin(t * 17)); thing(ctx, 'spark', 0, 0, false, s); ctx.restore(); }
  private fireAt = 0;
  private blown = 0;
}

export const BEHIND_PIECE: PieceKind = { id: 'behindHim', start: (stage, host) => (stage.behind ? wearThread(!!stage.behind.row.painted) : 0, stage.behind ? new BehindHimPiece(stage.behind.row, stage.behind.gates, host, stage.exitTotemX, stage.vines ?? []) : null) };
