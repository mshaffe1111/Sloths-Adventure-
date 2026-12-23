/**
 * pieces/neighboursPiece — THE NEIGHBOURS and THE HERD running on a stage (neighbours.ts, ENG-W6HERD; direct/lay.ts Beat.neighbours, Beat.herds):
 * it moves the floors that are their backs and whoever stands on one, takes a swimmer up on a back that comes up under him, spits him out of a
 * yawning mouth, and passes a yawn along. It never asks for a hurt: what a miss costs is the water's own price. No clock: a count runs while he
 * stands on somebody, a herd while he is on it. All of it from the stage's rows; no stage id, world number or x of its own.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import { askYawn } from '../heroClips.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { OpenWaterRow } from '../openWater.ts';
import type { Platform, Rope } from '../types.ts';
import { drawArch, drawBeside, drawBirds, drawBreath, drawFar, drawFlight, drawNeighbour, drawTremble, neighbourWaterline, warmNeighbours, yawnOf, type NeighbourLook } from '../neighboursArt.ts';
import {
  ARCH_UP, BYE, heronEnds, heronTop, COMING, onto, HERD_NEAR, BREATH, BREATHES, LIFTED, goodbyeOf, breathAt, inBreath, faceOf, GAPE, GONE, HERD, HERD_OVER, HERD_RUNS, HERD_YAWNED, HERON, highOf, HOLD, holdOf, NEAR, newBack, riseNow, RIDE_ON, DRIFT, shiverOf, sinkNow, solidNow, stepHold, upOf, WHO, YAWN, YAWNED,
  type Back, type LaidHerd, type LaidNeighbour, type Neighbours, type Who,
} from '../neighbours.ts';

/** what another piece may have a neighbour do (NeighboursPiece.call): come and sit there, take a thing in its mouth and pull, chew */
export type Pose = 'sit' | 'pull' | 'chew';

/** one neighbour of a row */
export interface Neighbour {
  row: LaidNeighbour['row'];
  b: Back;
  plat: Platform;
  head?: Platform;
  /** how far along to `to` (0..1), which way it goes, how long it waits or he has stood on it (s) */
  s: number;
  dir: 1 | -1;
  wait: number;
  speed: number;
  /** the heron: how far up its head is (0..1); the caiman: how wide its mouth (0..1), s since its yawn began (NaN: not), s since it spat him out */
  lift: number;
  gape: number;
  gapeT: number;
  spat: number;
  awake: boolean;
  /** the great breath: s since he stepped on her (NaN: he has not) */
  air: number;
  /** another piece holds it: at this x, doing this */
  called?: { x: number; pose: Pose; there: boolean };
}

/** a floor goes where its back is; whoever stands on it goes with it */
function place(plat: Platform, x: number, y: number, solid: boolean, host: PieceHost): void {
  const dx = x - plat.x, dy = y - plat.y;
  plat.x = x;
  plat.y = y;
  plat.broken = !solid;
  if (host.player.grounded && host.standingOnId === plat.id) { host.player.x += dx; host.player.y += dy; }
}
/** a back coming up under a swimmer lifts him out on it: at the top he is on his feet (the water holds him up to there: swim.ts openStep) */
function liftOut(b: Back, plat: Platform, host: PieceHost): void {
  const p = host.player;
  if (!p.swim?.open || !solidNow(b) || b.phase !== 'rise' || Math.abs(p.x - b.x) > b.w / 2 || p.y < plat.y - 4 || p.y > plat.y + 34) return;
  p.swim = undefined;
  p.y = plat.y;
  p.vy = 0;
  p.vx *= 0.3;
  p.grounded = true;
}

/** this high over the water he is on his way (px) */
const LIFTS = 130;
/** her great breath, `air` s since he stepped on her: it goes on while he is on her or in it, and lifts him off her back as it begins */
function stepAir(b: Back, air: number, high: number, there: boolean, easy: boolean, dt: number, host: PieceHost): number {
  const p = host.player, was = breathAt(air, easy).phase;
  if (Number.isNaN(air)) return b.on && there ? 0 : NaN;
  if (!b.on && !inBreath(b, high + 90, p.x, p.y) && was !== 'out') return NaN;
  const now = breathAt(air + dt, easy).phase;
  if (now === 'in' && was !== 'in') { host.moment?.(BREATHES); if (Math.abs(b.x - p.x) < 500) sound.playGlide(0); }
  if (!b.on && !p.grounded && p.y < b.y - LIFTS) host.moment?.(LIFTED);
  if (now === 'out' && was !== 'out') {
    sound.playWhoosh();
    host.shake(0.1);
    if (b.on) { host.toss?.(BREATH.toss); p.jumpsLeft = Math.max(1, p.jumpsLeft); }
  }
  return air + dt;
}

/** one herd running: which line he is on (-1: it waits for him), how far that line has strolled, its speed, the back he was last on */
export class HerdRun {
  readonly lines: Array<{ b: Back[]; plat: Platform[] }>;
  line = 0;
  started = false;
  over = false;
  s = 0;
  v = 0;
  by = 0;
  cur = -1;
  /** the x under him, on the arch */
  private beneath = 0;
  /** the arch he hangs from has called the next line up: they swim by under him */
  passing = false;
  /** sent home: all go under, then the first is back at the bank */
  private homing = false;
  /** the ones who come up to look once he is over (pictures: nothing stands on them), and since when (s) */
  readonly bye: Back[] = [];
  overT = 0;
  /** how much bigger than life they are drawn */
  big = 1;
  /** s since he came near its bank (NaN: he is not), s since the birds went up (once a run), and how far those far off have strolled (px) */
  coming = NaN;
  birds = NaN;
  roam = 0;
  private at: number[] = [];
  /** the last back of all: hers is the great breath, where the row gives it one; s since he stood on her there (NaN: not) */
  get breather(): Back { const l = this.lines[this.lines.length - 1].b; return l[l.length - 1]; }
  air = NaN;
  /** the arches he hangs from: each one's root is his to catch until he has let go of it onto the back that waited */
  private readonly ropes: Rope[];
  constructor(readonly h: LaidHerd, platforms: readonly Platform[], ropes: readonly Rope[], readonly easy: boolean, /** something comes up between its last two (ringsUp.ts): the last is up one hop sooner, so he sees it before he is there */ private readonly rung = false) {
    this.ropes = h.arches.map((id) => { const r = ropes.find((q) => q.id === id); if (!r) throw new Error(`herd: no arch ${id}`); return r; });
    const end = h.plan.lines.length - 1, of = (id: number) => { const q = platforms.find((p) => p.id === id); if (!q) throw new Error(`herd: no floor ${id}`); return q; };
    const make = (who: Who, x: number, id: number, hold: number) => ({ b: newBack(who, x, h.y, { hold, under: true }), plat: of(id) });
    const row = (l: LaidHerd['plan']['lines'][number], ids: readonly number[]) => { const all = l.who.map((w, i) => make(w, l.at[i], ids[i], l.hold[i])); return { b: all.map((q) => q.b), plat: all.map((q) => q.plat) }; };
    this.lines = h.plan.lines.map((l, k) => row(l, h.backs[k]));
    if (h.row.breath !== undefined) this.breather.hold = Infinity;
    const g = goodbyeOf(h.row, h.plan.x1);
    this.big = g?.big ?? 1;
    g?.who.forEach((who, i) => this.bye.push(newBack(who, g.x - (g.who.length - 1 - i) * g.apart, h.y, { under: true })));
    this.all = this.lines.flatMap((l) => l.b.map((b, i) => ({ b, plat: l.plat[i] })));
    this.home(null);
  }
  /** every back with its floor */
  readonly all: Array<{ b: Back; plat: Platform }>;
  /** everybody where he first met them: the first two up, the rest under */
  home(host: PieceHost | null): void {
    this.line = 0; this.started = this.over = this.passing = this.homing = false; this.s = this.v = 0; this.cur = -1; this.curT = 0; this.tiring = null; this.overT = 0; this.air = NaN; this.coming = NaN; this.roam = 0;
    this.by = this.h.plan.lines[0].by;
    for (const r of this.ropes) r.shut = false;
    this.at = [...this.h.plan.lines[0].at];
    this.lines.forEach((l, k) => l.b.forEach((b, i) => this.lay(b, l.plat[i], this.h.plan.lines[k].at[i], k === 0 && i < HERD.ahead && this.due(i), host)));
    for (const b of this.bye) { b.phase = 'under'; b.up = -1e3; b.yawn = NaN; }
  }
  /** may back `i` of his line be up: one that is late only so long after he stepped on the one before it, and nobody past it before it is */
  private due(i: number): boolean {
    const late = this.h.plan.lines[this.line].late, b = this.lines[this.line].b;
    for (let j = Math.max(0, this.cur + 1); j <= i; j++) if (late[j] > 0 && !(j === this.cur + 1 && this.cur >= 0 && this.curT >= late[j]) && b[j].phase === 'under') return false;
    return true;
  }
  /** the tired one ahead of him, from his step on the one before her */
  tiring: Back | null = null;
  /** s since he stepped on the back he was last on */
  private curT = 0;
  /** he has stepped on somebody: is the one ahead a tired one */
  private tire(): void {
    const left = this.h.plan.lines[this.line].tired[this.cur + 1], b = this.lines[this.line].b[this.cur + 1];
    if (left > 0 && b?.phase === 'up') { this.tiring = b; b.stood = Math.max(b.stood, b.hold - left); }
  }
  private lay(b: Back, plat: Platform, x: number, up: boolean, host: PieceHost | null): void {
    b.x = x; b.phase = up ? 'up' : 'under'; b.up = up ? b.rest : b.rest - (b.rest + 74); b.t = 0; b.stood = 0; b.on = false; b.off = Infinity; b.v = 0; b.yawn = NaN;
    if (host) place(plat, x - b.w / 2, b.y - b.up, up, host); else { plat.x = x - b.w / 2; plat.y = b.y - b.up; plat.broken = !up; }
  }
  /** the back he stands on, of all of them */
  under(host: PieceHost): Back | null {
    if (host.player.grounded) for (const q of this.all) if (q.plat.id === host.standingOnId) return q.b;
    return null;
  }
  /** the ones he may need now: the one he is on and the next (for the view, the card and the bots) */
  now(): { here: Back | null; next: Back | null; past: Back | null; arch: { x0: number; x1: number; mid: number } | null } {
    const l = this.lines[this.line].b, last = this.cur === l.length - 1;
    return { here: this.cur < 0 ? null : l[this.cur], next: this.passing ? l[0] : (l[this.cur + 1] ?? null), past: this.passing ? null : (l[this.cur + 2] ?? null), arch: this.passing || last ? (this.h.plan.arches[this.passing ? this.line - 1 : this.line] ?? null) : null };
  }

  step(dt: number, host: PieceHost): void {
    const p = host.player, on = this.under(host), l = this.lines[this.line], plan = this.h.plan;
    if (this.homing) {
      let down = true;
      for (const q of this.all) { if (q.b.phase !== 'under') { sinkNow(q.b); down = false; } this.hold(q, dt, on, host, true); }
      if (down) { this.home(host); for (const q of this.all) if (q.b.phase === 'up') { q.b.phase = 'under'; q.b.t = 0; q.b.up = -74; riseNow(q.b); } }
      return;
    }
    if (!this.h.row.calm) this.near(dt, host, plan);
    // who he is on
    if (on) {
      host.moment?.(onto(on.who));
      const i = l.b.indexOf(on);
      if (i >= 0) { if (this.passing) this.takeOver(on, plan); else if (i !== this.cur) { this.cur = i; this.curT = 0; this.tire(); } }
      if (!this.started) { this.started = true; if (!this.h.row.calm) { host.moment?.(HERD_RUNS); host.shake(0.18); sound.playRock(); } }
    }
    this.curT += dt;
    // hanging from the arch at the end of his line: the next line comes by under him
    const arch = plan.arches[this.line];
    if (this.started && !this.passing && arch && p.hanging && p.x > arch.x0 - 50 && p.x < arch.x1 + 50) {
      this.line++;
      this.passing = true;
      host.moment?.(onto('arch'));
      this.cur = -1;
      // (they come up a way behind him, the ones who will be his next in front)
      const d = this.lines[this.line].b, front = Math.min(HERD.ahead, d.length - 1), at = plan.lines[this.line].at;
      d[0].x = arch.mid - HERD.from - (at[front] - at[0]);
    }
    if (this.passing) this.pass(dt, p.hanging ? p.x : NaN);
    else if (this.started && !this.over) this.stroll(dt, !!on, !!on || (this.cur >= 0 && !p.grounded && l.b[this.cur].off < 1.1 && !p.swim));
    // who is up: the one he is on and two ahead; the ones he has left go under
    const cur = this.lines[this.line].b;
    if (!this.passing) cur.forEach((b, i) => {
      if (this.over || i < this.cur ? b.off > HERD.left : false) sinkNow(b);
      else if (!this.over && i > this.cur && i <= this.cur + HERD.ahead + (this.rung && this.cur >= 0 && i === cur.length - 1 && this.line === this.lines.length - 1 ? 1 : 0) && b.phase === 'under' && !this.crowded(b) && this.due(i)) riseNow(b);
    });
    this.lines.forEach((q, k) => { if (k < this.line) q.b.forEach((b) => { if (b.off > 0.12 && !b.on) sinkNow(b); }); });
    const last = this.cur === cur.length - 1 && !this.passing && this.s < this.by - 2;
    for (const q of this.all) this.hold(q, dt, on, host, !(last && q.b === cur[this.cur]));
    if (this.h.row.breath !== undefined) this.air = stepAir(this.breather, this.air, this.h.row.breath, this.s >= this.by - 2, this.easy, dt, host);
    // over: on the far bank
    if (this.started && !this.over && p.grounded && !on && p.x > plan.x1 - 14) { this.over = true; this.overT = 0; if (!this.h.row.calm) host.moment?.(HERD_OVER); }
    if (this.over) this.goodbye(dt, host);
    // fallen, and dry again behind it: all of it as it was, at the first bank
    const lost = p.grounded && !on && !p.hanging && p.x < plan.x1 - 14;
    if (this.started && (lost || (this.over && p.grounded && p.x < plan.x1 - 400))) { this.homing = true; this.started = false; }
  }
  /** they are heard before they are seen: from here on the water trembles, the birds go up, and more of them come by far off */
  private near(dt: number, host: PieceHost, plan: LaidHerd['plan']): void {
    const p = host.player, x0 = this.h.row.x;
    if (this.birds >= 0) this.birds += dt;
    if (Number.isNaN(this.coming)) {
      if (!p.grounded || p.x < x0 - COMING.near || p.x > plan.x1) return;
      this.coming = 0;
      if (Number.isNaN(this.birds)) this.birds = 0;
      host.moment?.(HERD_NEAR);
      sound.playRock();
    } else if (p.x < x0 - COMING.gone) { this.coming = NaN; return; }
    const n = Math.floor(this.coming / COMING.beat);
    this.coming += dt;
    if (!this.started && n < COMING.thuds && Math.floor(this.coming / COMING.beat) > n) host.shake(0.09);
  }
  private hold(q: { b: Back; plat: Platform }, dt: number, on: Back | null, host: PieceHost, counts: boolean): void {
    const was = q.b.phase;
    stepHold(q.b, dt, on === q.b, this.easy, { counts: counts && this.started, returns: false, runs: q.b === this.tiring && this.started });
    if (was !== q.b.phase && Math.abs(q.b.x - host.player.x) < 420 && (q.b.phase === 'sink' || q.b.phase === 'rise')) sound.playSplash(q.b.phase === 'sink' ? 1 : 2);
    place(q.plat, q.b.x - q.b.w / 2, q.b.y - q.b.up, solidNow(q.b), host);
    liftOut(q.b, q.plat, host);
  }
  /** is somebody else's back where this one would come up */
  private crowded(b: Back): boolean {
    return this.all.some((q) => q.b !== b && q.b.phase !== 'under' && Math.abs(q.b.x - b.x) < (q.b.w + b.w) / 2 + 20);
  }
  /** the line strolls with him, and gets there a little quicker once he is on its last back; it stops at its mark by itself */
  private stroll(dt: number, stands: boolean, his: boolean): void {
    const l = this.lines[this.line], rem = this.by - this.s, last = this.cur === l.b.length - 1;
    const want = !his || rem <= 0 ? 0 : Math.min((!stands && !last) || (!last && this.cur >= 0 && shiverOf(l.b[this.cur], this.easy) > 0) ? HERD.leap : last ? Math.max(HERD.stroll, Math.min(HERD.brisk, rem / HERD.last)) : HERD.stroll, rem * 3 + 6);
    this.v += Math.max(-HERD.acc * dt, Math.min(HERD.acc * dt, want - this.v));
    this.v = Math.max(0, Math.min(this.v, rem / dt));
    this.s += this.v * dt;
    this.roam += this.v * dt * COMING.roam;
    l.b.forEach((b, i) => { b.x = this.at[i] + this.s; b.v = this.v; });
  }
  /** they swim up under him while he hangs: two go by, and the one behind them stops under HIM, wherever on the arch he hangs, and waits */
  private pass(dt: number, him: number): void {
    const plan = this.h.plan, a = plan.arches[this.line - 1], at = plan.lines[this.line].at, l = this.lines[this.line].b, d = l[0];
    if (!Number.isNaN(him)) this.beneath = Math.max(a.x0, Math.min(a.x1, him + 12));
    d.v = Math.max(-HERD.stroll, Math.min(HERD.pass, (this.beneath - d.x) * 3));
    d.x += d.v * dt;
    l.forEach((b, i) => {
      b.x = d.x + at[i] - at[0];
      b.v = d.v;
      if (i <= HERD.ahead && b.phase === 'under' && b.x > a.mid - 440 && !this.crowded(b)) riseNow(b);
    });
  }
  /** he has dropped onto one of them, whichever: the line goes on from there */
  private takeOver(b: Back, plan: LaidHerd['plan']): void {
    const l = this.lines[this.line], at = plan.lines[this.line].at;
    this.at = l.b.map((q) => q.x);
    this.by = at[at.length - 1] + plan.lines[this.line].by - this.at[this.at.length - 1];
    this.s = 0;
    this.v = b.v;
    this.cur = l.b.indexOf(b);
    this.curT = 0;
    this.tire();
    this.passing = false;
    this.ropes[this.line - 1].shut = true;
  }
  /** they come up beside the bank to look, and yawn, left to right; the calf late */
  private goodbye(dt: number, host: PieceHost): void {
    this.overT += dt;
    if (!this.bye.length) return;
    const order = this.bye.filter((b) => b.who !== 'calf'), late = this.bye.filter((b) => b.who === 'calf');
    const from = BYE.first, when = (b: Back) => { const i = order.indexOf(b); return i >= 0 ? from + i * YAWN.next : from + Math.max(0, order.length - 1) * YAWN.next + BYE.late + late.indexOf(b) * YAWN.next; };
    for (const b of this.bye) {
      if (b.phase === 'under' && this.overT < 30 && Math.abs(host.player.x - this.h.plan.x1) < 700) { b.up = -74; riseNow(b); }
      if (b.phase !== 'under') stepHold(b, dt, false, this.easy, { returns: false });
      const y = this.overT - when(b);
      if (b.phase !== 'under' && y >= 0 && y < YAWN.lasts && Number.isNaN(b.yawn)) b.yawn = 0;
    }
    const all = when(late[late.length - 1] ?? order[order.length - 1]) + YAWN.lasts;
    // (the last picture of it: no chatter over it till the calf has had her yawn)
    if (this.overT > 0.4 && this.overT < all && Math.abs(host.player.x - this.h.plan.x1) < 420) host.show();
    if (this.overT >= all && this.overT - dt < all) host.moment?.(HERD_YAWNED);
    if (this.overT > all + 6) for (const b of this.bye) sinkNow(b);
  }
}

export class NeighboursPiece implements StagePiece {
  readonly kind = 'neighbours';
  readonly layers: readonly PieceLayer[] = ['back', 'world', 'front'];
  readonly rows: Neighbour[];
  readonly herds: HerdRun[];
  private readonly water: readonly OpenWaterRow[];
  /** the yawn: how long he has stood still, since it began (NaN: it has not), who is in it and when, and when one was last */
  private still = 0;
  private yawnT = NaN;
  private yawners: Array<{ b: Back; at: number }> = [];
  private rested: number = YAWN.again;
  private readonly easy: boolean;

  constructor(stage: GeneratedStage, platforms: readonly Platform[], easy: boolean) {
    const n = stage.neighbours as Neighbours, of = (id: number) => { const q = platforms.find((p) => p.id === id); if (!q) throw new Error(`neighbours: no floor ${id}`); return q; };
    this.easy = easy;
    this.water = stage.openWater ?? [];
    this.rows = n.rows.map((l) => ({
      row: l.row, b: newBack(l.row.who, l.row.x, l.y, { up: upOf(l.row), face: faceOf(l.row), hold: holdOf(l.row.hold, easy) }), plat: of(l.back), ...(l.head !== undefined ? { head: of(l.head) } : {}),
      s: 0, dir: 1, wait: 0, speed: 0, lift: 0, gape: 0, gapeT: NaN, spat: 9, awake: false, air: NaN,
    }));
    this.herds = n.herds.map((h, k) => new HerdRun(h, platforms, stage.ropes ?? [], easy, !!stage.ringsUp?.some((q) => q.at === 'herd' && (q.herd ?? 0) === k)));
    warmNeighbours(new Set([...n.rows.map((r) => r.row.who), ...n.herds.flatMap((h) => [...h.plan.lines.flatMap((l) => l.who), ...(goodbyeOf(h.row, 0)?.who ?? [])])]));
  }

  // ───────────── what another piece may ask
  private named(id: string): Neighbour | undefined { return this.rows.find((q) => q.row.id === id); }
  /** the neighbour called `id` swims to x and does `pose` there, until it is told otherwise; null: back to its own row */
  call(id: string, to: { x: number; pose: Pose } | null): void { const q = this.named(id); if (q) q.called = to ? { ...to, there: false } : undefined; }
  /** is it there yet */
  there(id: string): boolean { return !!this.named(id)?.called?.there; }

  /** where the one called `id` is now, and whether he stands on her: for a piece that has business with her (nobody pokes her while she carries him) */
  where(id: string): { x: number; carries: boolean } | null { const q = this.named(id); return q ? { x: q.b.x, carries: q.b.on } : null; }
  /** the water between the last two backs of herd `k` as they stroll, while both are up and the first does not warn him yet (her last second is his to hop
   *  in, with nothing rising there); else null: for a piece that comes up there */
  gapAt(k = 0): number | null {
    const l = this.herds[k]?.lines, b = l?.[l.length - 1].b, a = b?.[b.length - 2], z = b?.[b.length - 1];
    if (!a || !z || a.phase !== 'up' || z.phase !== 'up' || shiverOf(a, this.easy) > 0 || this.herds[k].line !== l.length - 1) return null;
    // (never so near his back that it has him where he stands with his toes over its end: the gap is narrower on Easy)
    const lip = a.x + a.w / 2, g = z.x - z.w / 2 - lip;
    return lip + Math.max(g / 2, Math.min(g - 20, 48));
  }

  // ───────────── running
  step(dt: number, host: PieceHost): void {
    for (const q of this.rows) this.stepOne(q, dt, host);
    for (const h of this.herds) h.step(dt, host);
    this.stepYawn(dt, host);
    this.look(host);
  }
  private home(q: Neighbour): void { q.s = 0; q.dir = 1; q.wait = 0; q.speed = 0; q.lift = 0; q.gape = 0; q.gapeT = NaN; q.awake = false; q.air = NaN; const b = q.b; b.x = q.row.x; b.phase = 'up'; b.up = b.rest; b.stood = b.t = b.v = 0; b.on = false; b.off = Infinity; b.yawn = NaN; }

  private stepOne(q: Neighbour, dt: number, host: PieceHost): void {
    const p = host.player, b = q.b, r = q.row, id = p.grounded ? host.standingOnId : -1, onHead = !!q.head && id === q.head.id, on = id === q.plat.id || onHead;
    const far = Math.abs(b.x - p.x), x0 = b.x;
    if (!q.awake) { if (far > NEAR && !q.called) return; q.awake = true; }
    else if (far > GONE && Math.abs(r.x - p.x) > GONE && !on && !q.called) { this.home(q); this.put(q, host); return; }
    const was = b.phase;
    if (on) { host.moment?.(onto(r.who)); if (r.ride) host.moment?.(onto('ride')); }
    if (q.called) {
      const d = q.called.x - b.x, v = Math.min(120, Math.abs(d) * 2.5 + 6);
      b.x += Math.sign(d) * Math.min(Math.abs(d), v * dt);
      if (Math.abs(d) > 4) b.face = d > 0 ? 1 : -1;
      q.called.there = Math.abs(q.called.x - b.x) < 3;
    } else if (r.to !== undefined && b.phase === 'up') this.travel(q, on, dt);
    stepHold(b, dt, on, this.easy, { counts: !r.ride || q.s >= 1 });
    // (a ride goes home under the water)
    if (r.ride && b.phase === 'under') { q.s = q.speed = 0; b.x = r.x; }
    b.v = dt > 0 ? (b.x - x0) / dt : 0;
    if (r.who === 'heron') {
      // (its head is the floor: it goes up with him, and down again without him)
      if (on) { q.wait += dt; if (q.wait > HERON.after) q.lift = Math.min(1, q.lift + dt / HERON.lift); }
      else { if (b.off > HERON.left) q.lift = Math.max(0, q.lift - dt / HERON.lower); q.wait = 0; }
      const k = q.lift * q.lift * (3 - 2 * q.lift);
      b.up = b.rest + (highOf(r) - b.rest) * k;
    }
    if (r.breath !== undefined) q.air = stepAir(b, q.air, r.breath, !r.ride || q.s >= 1, this.easy, dt, host);
    if (r.yawns) this.stepGape(q, on, onHead, dt, host);
    if (was !== b.phase && far < 420 && (b.phase === 'sink' || b.phase === 'rise')) sound.playSplash(b.phase === 'sink' ? 1 : 2);
    this.put(q, host);
    liftOut(b, q.plat, host);
    this.spit(q, host);
  }
  /** the floors where the back is, and where the mouth is while it is shut */
  private put(q: Neighbour, host: PieceHost): void {
    const b = q.b, solid = solidNow(b), y = b.y - b.up;
    // (the heron's head: as high as its paint is under his feet, down the bill and up on to the crown)
    if (b.who === 'heron') place(q.plat, b.x + heronEnds(b.face)[0], y + heronTop((host.player.x - b.x) * -b.face, yawnOf(b) > 0), solid, host);
    else place(q.plat, b.x - b.w / 2 - (b.face < 0 ? q.plat.width - b.w : 0), y, solid, host);
    if (q.head) place(q.head, b.face > 0 ? b.x + b.w / 2 : b.x - b.w / 2 - q.head.width, y, solid && q.gape <= GAPE.no, host);
  }
  /** there and back; or, a ride, off once he is on, and home under the water once he has left */
  private travel(q: Neighbour, on: boolean, dt: number): void {
    const r = q.row, b = q.b, d = Math.abs(r.to! - r.x), top = r.speed ?? (r.ride ? RIDE_ON.speed : DRIFT.speed);
    if (r.ride) {
      if (on) q.wait += dt; else q.wait = 0;
      if (!on && q.s > 0 && b.off > RIDE_ON.left) { sinkNow(b); return; }
      const rem = (1 - q.s) * d, want = on && q.wait > RIDE_ON.after ? Math.min(top, rem * 2 + 8) : 0;
      q.speed += Math.max(-2 * RIDE_ON.acc * dt, Math.min(RIDE_ON.acc * dt, want - q.speed));
      q.s = Math.min(1, q.s + (Math.max(0, q.speed) * dt) / d);
    } else {
      q.wait -= dt;
      if (q.wait > 0) { q.speed = 0; return; }
      const rem = (q.dir > 0 ? 1 - q.s : q.s) * d, want = Math.min(top, rem * 2.4 + 5);
      q.speed += Math.max(-RIDE_ON.acc * dt, Math.min(RIDE_ON.acc * dt, want - q.speed));
      q.s = Math.max(0, Math.min(1, q.s + (q.dir * q.speed * dt) / d));
      if (q.dir > 0 ? q.s >= 1 : q.s <= 0) { q.dir = -q.dir as 1 | -1; q.wait = DRIFT.wait; }
    }
    b.x = r.x + (r.to! - r.x) * q.s;
  }
  /** a caiman's yawn: its eyes first, then slowly wide, and wide it stays while he is near. On its nose as it opens, he slides down onto its back */
  private stepGape(q: Neighbour, on: boolean, onHead: boolean, dt: number, host: PieceHost): void {
    const p = host.player, b = q.b, mouth = b.x + b.face * (b.w / 2 + WHO.caiman.head! / 2), near = Math.abs(p.x - mouth);
    if (Number.isNaN(q.gapeT)) { if (q.row.yawns === 'on' ? on : near < GAPE.near) q.gapeT = 0; }
    else q.gapeT += dt;
    if (near > GAPE.near + 260 && !on) q.gapeT = NaN;
    const tell = this.easy ? GAPE.easyTell : GAPE.tell, opens = q.gapeT > tell && q.spat > GAPE.shut;
    if (opens && onHead && q.gape > GAPE.no * 0.5) p.x -= b.face * 190 * dt;
    q.gape = opens ? Math.min(onHead ? GAPE.no : 1, q.gape + dt / GAPE.open) : Math.max(0, q.gape - dt / (q.spat < GAPE.shut ? 0.12 : GAPE.shut));
    q.spat += dt;
  }
  /** a foot in the open mouth: out he comes again, off the end of its nose */
  private spit(q: Neighbour, host: PieceHost): void {
    const p = host.player, b = q.b;
    if (!q.head || q.gape <= GAPE.no || p.grounded || p.swim || p.climbing || p.hanging || p.vy < 0) return;
    if (p.x < q.head.x - 6 || p.x > q.head.x + q.head.width + 6 || p.y < q.head.y - 6 || p.y > q.head.y + 30) return;
    host.toss?.(GAPE.toss, b.face * GAPE.away);
    p.jumpsLeft = 0;
    q.spat = 0;
    host.shake(0.12);
    sound.playBounce();
  }

  /** he stands still by them, he yawns, and it goes along them, left to right. Never while one of them is counting under him */
  private stepYawn(dt: number, host: PieceHost): void {
    const p = host.player, backs = this.rows.filter((q) => q.b.phase === 'up' && !(q.row.yawns && q.gape > 0));
    for (const q of this.rows) if (!Number.isNaN(q.b.yawn)) { q.b.yawn += dt; if (q.b.yawn > YAWN.lasts) q.b.yawn = NaN; }
    for (const h of this.herds) for (const b of h.bye) if (!Number.isNaN(b.yawn) && b.yawn < 90) { b.yawn += dt; if (b.yawn > YAWN.lasts) b.yawn = 99; }
    this.rested += dt;
    if (!Number.isNaN(this.yawnT)) {
      const t = (this.yawnT += dt);
      for (const y of this.yawners) if (t >= y.at && t - dt < y.at && y.b.phase === 'up') y.b.yawn = 0;
      const end = this.yawners[this.yawners.length - 1].at + YAWN.lasts;
      if (t > end) { this.yawnT = NaN; this.rested = 0; host.moment?.(YAWNED); }
      return;
    }
    const under = this.rows.find((q) => q.b.on), calm = p.grounded && !p.swim && !p.ducking && Math.abs(p.vx) < 8 && !(under && under.b.hold !== Infinity) && !this.herds.some((h) => h.started && !h.over);
    this.still = calm ? this.still + dt : 0;
    if (this.still < YAWN.still || this.rested < YAWN.again) return;
    const by = backs.filter((q) => Math.abs(q.b.x - p.x) < YAWN.far).sort((a, c) => a.b.x - c.b.x).map((q) => q.b);
    if (!by.length) return;
    // (the one he stands on is always in it, and first if she is the only one; the calf always late)
    const row = by.filter((b) => b.who !== 'calf'), late = by.filter((b) => b.who === 'calf');
    this.yawners = row.map((b, i) => ({ b, at: YAWN.first + i * YAWN.next }));
    late.forEach((b, i) => this.yawners.push({ b, at: YAWN.first + Math.max(0, row.length - 1) * YAWN.next + (row.length ? YAWN.lasts * 0.6 + YAWN.late : 0) + i * YAWN.next }));
    this.yawnT = 0;
    this.still = 0;
    askYawn(host.t);
  }

  /** the view holds the one he is on and the next one: all he may ever need to see at once */
  private look(host: PieceHost): void {
    const p = host.player;
    this.him.x = p.x; this.him.y = p.y;
    this.here = this.next = null;
    for (const h of this.herds) {
      // (over, and up on the bank: they are below him, come to look)
      if (h.over && h.bye.length && h.overT < 12 && p.x > h.h.plan.x1 - 40 && p.x < h.h.plan.x1 + 420) { host.frame({ x0: Math.max(h.bye[0].x - 64 * h.big, p.x - 600), x1: p.x + 40, y0: p.y - 110, y1: h.h.y + 60, foot: HERD.foot }); return; }
      if (!h.started || h.over) continue;
      const n = h.now();
      this.here = n.here; this.next = n.next;
      // (`foot`: upright they run low in the picture; the water under them is empty, and the sky and the far herd have the room)
      if (n.arch) host.frame({ x0: Math.min(p.x, n.arch.mid) - 190, x1: Math.max(p.x, n.arch.mid) + 150, y0: h.h.y - ARCH_UP - 30, y1: h.h.y + 60, foot: HERD.foot });
      else if (n.here) host.frame({ x0: Math.min(p.x - 40, n.here.x - n.here.w / 2), x1: n.next ? (n.next === h.tiring && n.past ? n.past.x - n.past.w / 2 + 74 : n.next.x + n.next.w / 2) : n.here.x + n.here.w / 2 + h.h.plan.gap + 90, y0: Math.min(p.y - 120, !n.next && h.h.row.breath !== undefined ? h.h.y - h.h.row.breath - 60 : Infinity), y1: h.h.y + 60, foot: HERD.foot });
      return;
    }
    const on = this.rows.find((q) => q.b.on);
    if (!on) return;
    this.here = on.b;
    const d = p.facing, by = this.rows.filter((q) => q !== on && (q.b.x - on.b.x) * d > 0).sort((a, c) => (a.b.x - c.b.x) * d)[0];
    this.next = by && Math.abs(by.b.x - on.b.x) < 420 ? by.b : null;
    const n = this.next;
    if (on.row.who === 'heron') host.frame({ x0: p.x - 130, x1: p.x + 170, y0: on.b.y - Math.max(on.b.up, 60) - 110, y1: on.b.y + 40 });
    else if (n) host.frame({ x0: Math.min(p.x - 40, on.b.x - on.b.w / 2, n.x - n.w / 2), x1: Math.max(p.x + 40, on.b.x + on.b.w / 2, n.x + n.w / 2), y0: p.y - 120, y1: on.b.y + 60 });
  }
  /** her breath lifts an open leaf (the engine's lift, beside World 4's warm air) */
  lifts(x: number, y: number): boolean {
    for (const q of this.rows) if (q.row.breath !== undefined && breathAt(q.air, this.easy).phase === 'out' && inBreath(q.b, q.row.breath, x, y)) return true;
    for (const h of this.herds) if (h.h.row.breath !== undefined && breathAt(h.air, this.easy).phase === 'out' && inBreath(h.breather, h.h.row.breath, x, y)) return true;
    return false;
  }
  /** the back he is on and the next (Dot's card keeps off both) */
  here: Back | null = null;
  next: Back | null = null;
  private him = { x: 0, y: 0 };
  guideWants(out: Array<{ x0: number; y0: number; x1: number; y1: number }>): void {
    // (and off him, on a back: the view moves under a card that is up)
    if (this.here) out.push({ x0: this.him.x - 44, x1: this.him.x + 44, y0: this.him.y - 110, y1: this.him.y + 10 });
    for (const b of [this.here, this.next]) if (b) out.push({ x0: b.x - b.w / 2 - 30, x1: b.x + b.w / 2 + 40, y0: b.y - Math.max(b.up, 20) - 30, y1: b.y + 24 });
  }
  /** everybody as he first met them */
  respawn(host: PieceHost): void {
    for (const q of this.rows) { this.home(q); this.put(q, host); }
    for (const h of this.herds) h.home(host);
    this.still = 0; this.yawnT = NaN; this.rested = YAWN.again;
  }

  // ───────────── drawing
  private readonly lookOf: NeighbourLook = { shiver: 0, gape: 0, lift: 0, high: 0, spat: 9, pose: null, gray: true, peek: false, air: 'still', airU: 0, big: 1 };
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost): void {
    const v = host.view, x0 = v.x - 200, x1 = v.x + v.w / v.zoom + 200, L = this.lookOf;
    if (layer === 'back') {
      for (const h of this.herds) for (const a of h.h.plan.arches) if (a.x1 > x0 && a.x0 < x1) drawArch(ctx, a.mid, h.h.y - ARCH_UP, h.h.y);
      for (const h of this.herds) if (h.coming >= 0 && h.h.row.x < x1 && h.h.plan.x1 > x0) {
        const there = Math.min(1, h.coming / 1.2);
        drawFar(ctx, h.h.row.x, h.h.plan.x1, h.h.y, x0, x1, h.roam, there, host.t);
        drawBeside(ctx, h.h.row.x, h.h.plan.x1, h.h.y, x0, x1, h.roam, there, host.t);
      }
      return;
    }
    const air = (t: number) => { const a = breathAt(t, this.easy); L.air = a.phase; L.airU = a.u; };
    const one = (b: Back) => {
      if (b.x < x0 || b.x > x1 || b.up <= -70) return;
      L.gray = this.water.some((w) => w.kind === 'gray' && b.x > w.x0 && b.x < w.x1);
      if (layer === 'front') { neighbourWaterline(ctx, b, L, host.t); return; }
      // (in clear water one that goes under is lost to sight in the deep, never cut off)
      const g = ctx.globalAlpha;
      if (!L.gray && b.up < -34) ctx.globalAlpha = g * Math.max(0, (b.up + 72) / 38);
      drawNeighbour(ctx, b, L, host.t);
      ctx.globalAlpha = g;
    };
    L.peek = false;
    for (const q of this.rows) { L.shiver = shiverOf(q.b, this.easy); L.gape = q.gapeT >= 0 ? Math.max(q.gape, 0.001) : 0; L.lift = q.lift; L.high = highOf(q.row); L.spat = q.spat; L.pose = q.called?.there ? q.called.pose : null; air(q.air); one(q.b); if (layer === 'front' && q.row.breath !== undefined) drawBreath(ctx, q.b, q.row.breath, L.air, L.airU, host.t); }
    for (const h of this.herds) {
      if (layer === 'front' && h.coming >= 0 && !h.over) drawTremble(ctx, Math.max(x0, h.h.row.x), Math.min(x1, h.h.plan.x1), h.h.y, h.coming, h.started);
      if (layer === 'world' && h.birds >= 0 && h.birds < COMING.fly) drawBirds(ctx, h.h.row.x, h.h.y, h.birds);
      if (layer === 'world' && h.coming >= COMING.fly && h.started && !h.over) drawFlight(ctx, h.h.y, v.x, v.x + v.w / v.zoom, h.coming);
    }
    L.gape = L.lift = L.high = 0; L.spat = 9; L.pose = null; L.air = 'still';
    for (const h of this.herds) {
      const high = h.h.row.breath;
      for (const l of h.lines) for (const b of l.b) {
        L.tired = b === h.tiring && b.phase === 'up' && !b.on && shiverOf(b, this.easy) < 0.5;
        L.shiver = Math.max(shiverOf(b, this.easy), b === h.tiring && b.phase === 'up' ? 0.35 : 0);
        if (high !== undefined && b === h.breather) { air(h.air); one(b); if (layer === 'front') drawBreath(ctx, b, high, L.air, L.airU, host.t); L.air = 'still'; } else one(b);
      }
      // (from the bank back: nobody's face is behind the next one's head)
      L.tired = false;
      if (h.over) { L.shiver = 0; L.peek = true; L.big = h.big; for (let i = h.bye.length - 1; i >= 0; i--) one(h.bye[i]); L.peek = false; L.big = 1; }
    }
  }
}

export const NEIGHBOURS_PIECE: PieceKind = { id: 'neighbours', start: (stage, host) => (stage.neighbours ? new NeighboursPiece(stage, host.platforms, host.easy) : null) };
