/**
 * pieces/openWaterPiece — OPEN WATER running on a stage (openWater.ts, ENG-SWIM; direct/lay.ts Beat.water): the water's pictures
 * (openWaterArt.ts), the mud as it comes, the rings behind each stroke, his bubbles, the drops he shakes off on the bank, how he is drawn
 * swimming (heroSwim.ts drawOpenSwim), and THE FISH: small ones that school up behind him as he swims, where he has just been, so when he
 * leaps they leap after him, one by one. The engine asks it three things: the pool at an x, whether the water there has him (gray), and
 * whether he is wading. And LIGHT ON GRAY WATER (waterLight.ts, ENG-W6A): the lights' clock, where they fall now, the second he has out of them. All of it from the stage's rows; no stage id, world number or x of its own.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import { drawOpenSwim, swimAtlasReady } from '../heroSwim.ts';
import { drawHeroSloth } from '../vectorArt.ts';
import { GRAY_UNDER, graySwum, MUD, mudStart, mudStep, OPEN_FEEL, poolOf, swimView, type OpenWaterRow } from '../openWater.ts';
import { drawBankToes, drawClearBed, drawClearBody, drawSand, drawClearFront, drawGray, drawGrayBody, drawGrayEdge, drawGrayOver, drawMud, drawPatchTop, snapWater, stamp, warmOpenWater, type Bed } from '../openWaterArt.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { bankOpen, groundBanks, protoArtReady } from '../protoArt.ts';
import { depthAt, SWIM, type CalmPool } from '../swim.ts';
import type { Platform, PlayerState } from '../types.ts';
import type { VeilLight } from '../lightField.ts';
import { LIGHT, lightNow, swimsGray, type LitNow } from '../waterLight.ts';
import { drawLight, warmLight } from '../waterLightArt.ts';
import { drawWarning, warmRings } from '../ringsArt.ts';
import { drawStiltDecor, drawStiltLedges, SET_FRAMES, stiltArtReady, type StiltLedge } from '../w6StiltArt.ts';

/** the school: how near they notice him, how he has to be swimming, how far behind him the first comes and each after it (frames) */
export const SCHOOL = { see: 420, from: 110, after: 0.45, first: 8, each: 5, top: 620, circle: 74, home: 90 } as const;
/** he shakes himself dry on the bank: once still this long (s), for this long (s); any thumb ends it */
export const SHAKE = { still: 0.25, lasts: 0.85, within: 8 } as const;
const TRAIL = 72, RINGS = 28, DROPS = 64;

interface Fish { row: number; kind: number; hx: number; hy: number; x: number; y: number; dir: 1 | -1; join: number; rot: number; out: boolean; ph: number }

/** a lit patch of gray water, as a view of its own (patches) */
interface Patch { a: number; b: number; x0: number; x1: number; y0: number; y1: number; softL: boolean; softR: boolean }

export class OpenWaterPiece implements StagePiece {
  readonly kind = 'openWater';
  readonly layers: readonly PieceLayer[] = ['under', 'world', 'front'];
  readonly rows: readonly OpenWaterRow[];
  private readonly pools: Array<CalmPool | null>;
  private readonly beds: Bed[][];
  /** the beds' ends have been fitted to the banks' painted faces (once the ground's art is in) */
  private fitted = false;
  private readonly platforms: readonly Platform[];
  /** each row's roots, as World 6's painted root shelves */
  private readonly roots: StiltLedge[][];
  /** where each row's mud is (its front: the x where full gray ends), NaN: it has not started */
  readonly mudAt: number[];
  readonly fish: Fish[] = [];
  private readonly tx = new Float32Array(TRAIL);
  private readonly ty = new Float32Array(TRAIL);
  private tn = 0;
  private swum = 0;
  private lastStroke = -1;
  private ringN = 0;
  private readonly rings = Array.from({ length: RINGS }, () => ({ x: 0, y: 0, at: -9, s: 1 }));
  private dropN = 0;
  private readonly drops = Array.from({ length: DROPS }, () => ({ x: 0, y: 0, vx: 0, vy: 0, at: -9, up: false, s: 1, end: 0 }));
  private bubbleT = 0;
  private rippleT = 0;
  private wetAt = NaN;
  private still = 0;
  /** seconds into his shake, NaN: not shaking */
  shakeT = NaN;
  /** how he is turned in the water, eased (rad; nose down is +) */
  private tilt = 0;

  constructor(stage: GeneratedStage, private readonly easy = false) {
    this.rows = stage.openWater!;
    this.swims = this.rows.map((r) => swimsGray(r, this.rows));
    this.lit = this.rows.map((r) => (r.lights ?? []).map((l) => lightNow(l, 0, this.easy)));
    if (this.swims.some(Boolean)) { warmLight(); warmRings([]); }
    this.pools = this.rows.map((r, i) => (r.kind === 'clear' || this.swims[i] ? poolOf(r) : null));
    this.platforms = stage.platforms;
    this.beds = this.rows.map((r) => (r.kind === 'clear' || swimsGray(r, stage.openWater!) ? bedsOf(r, stage.platforms) : []));
    this.roots = this.rows.map((r) => (r.roots ?? []).map((q, k) => rootLook(q.x0, q.x1, r.y - q.up, k)));
    if (this.rows.some((r) => r.roots?.length || r.dress?.length)) stiltArtReady();
    this.mudAt = this.rows.map(() => NaN);
    this.gaps = this.rows.flatMap((r) => {
      if (r.kind !== 'gray') return [];
      const tops = [...(r.roots ?? [])].sort((a, b) => a.x0 - b.x0), xs = [r.x0, ...tops.flatMap((q) => [q.x0, q.x1]), r.x1];
      return Array.from({ length: xs.length / 2 }, (_, k) => ({ x0: xs[2 * k], x1: xs[2 * k + 1], y: r.y })).filter((g) => g.x1 - g.x0 <= 240);
    });
    this.school();
    swimAtlasReady();
    warmOpenWater(this.rows.some((r) => r.kind === 'gray' || r.mud));
  }

  /** each clear water's fish, where they live */
  private school() {
    this.fish.length = 0;
    this.rows.forEach((r, row) => {
      if (r.kind !== 'clear') return;
      const n = r.fish ?? Math.max(3, Math.min(8, Math.round((r.x1 - r.x0) / 380)));
      for (let i = 0; i < n; i++) {
        const hx = r.x0 + (r.x1 - r.x0) * ((i + 0.5) / n), hy = r.y + Math.min(r.bed - r.y - 50, 110 + ((i * 47) % 90));
        this.fish.push({ row, kind: i % 3, hx, hy, x: hx, y: hy, dir: 1, join: 0, rot: 0, out: false, ph: i * 1.9 });
      }
    });
  }

  // ───────────── what the engine asks
  /** the clear water at x to swim in, or none: gray is one where a light falls on it, and, to one who `swims` already, all the way across */
  pool(x: number, swims = false): CalmPool | undefined {
    for (let i = 0; i < this.rows.length; i++) {
      const w = this.pools[i];
      if (w && x >= w.x0 && x < w.x1) return this.swims[i] && !swims && !this.litIn(i, x) ? undefined : w;
    }
    return undefined;
  }
  // ───────────── the light on gray water (waterLight.ts)
  /** which gray rows he can swim in, each row's lights as they are now, their clock (s), and how long he has been out of the light in one */
  private readonly swims: boolean[];
  private readonly lit: LitNow[][];
  private lightT = 0;
  darkT = 0;
  /** he has been swimming and has touched nothing dry since: he comes down in the dark as a swimmer, with his second */
  wet = false;
  private fromLit = false;
  /** lights another piece holds: at this x, this far open (drive) */
  private readonly driven = new Map<string, { x?: number; k?: number }>();
  /** a light named `id` goes where another piece says from now (its middle x, how far open 0..1), null: by its own row again */
  drive(id: string, to: { x?: number; k?: number } | null) { if (to) this.driven.set(id, to); else this.driven.delete(id); }
  private setLights(t: number) {
    this.rows.forEach((r, i) => r.lights?.forEach((l, k) => {
      const q = lightNow(l, t, this.easy, this.lit[i][k]), d = l.id !== undefined ? this.driven.get(l.id) : undefined;
      if (d?.x !== undefined) q.x = d.x;
      if (d?.k !== undefined) { q.k = Math.max(0, Math.min(1, d.k)); q.r = l.r * (this.easy ? LIGHT.easyR : 1) * q.k; }
    }));
  }
  /** a light falls on row i's water at x (a little kind at its edge); one all but shut lights nothing */
  private litIn(i: number, x: number): boolean {
    for (const q of this.lit[i]) if (q.r > 24 && Math.abs(x - q.x) < q.r + LIGHT.kind) return true;
    return false;
  }
  /** is the water at x lit now, or `later` s from now by the lights' own rows (a player who has watched one go round) */
  litAt(x: number, later = 0): boolean {
    const i = this.rows.findIndex((r) => x >= r.x0 && x < r.x1);
    if (i < 0) return false;
    if (!later) return this.litIn(i, x);
    return !!this.rows[i].lights?.some((l) => { const q = lightNow(l, this.lightT + later, this.easy, this.peek); return q.r > 24 && Math.abs(x - q.x) < q.r + LIGHT.kind; });
  }
  private readonly peek: LitNow = { x: 0, r: 0, k: 0 };
  /** how long he may be out of the light (s) */
  get grace(): number { return this.easy ? LIGHT.grace.easy : LIGHT.grace.normal; }
  /** nothing comes up at x now: it is lit, or he is being warned there */
  hushed(x: number): boolean {
    return this.litAt(x) || (this.darkT > 0 && Math.abs(x - this.warnX) < 110);
  }
  private warnX = 0;
  private stepLights(dt: number, host: PieceHost) {
    if (!this.swims.some(Boolean)) return;
    this.setLights((this.lightT += dt));
    const p = host.player, i = this.rows.findIndex((r) => p.x >= r.x0 && p.x < r.x1);
    // (in it, or over it in a leap out of it, a second jump and the leaf with it: only wood under him or in his hands is a way out)
    if (p.swim?.open) this.wet = true;
    else if (p.grounded || p.climbing || p.hanging || p.isVineSwinging) this.wet = false;
    const out = i >= 0 && this.swims[i] && this.wet && !this.litIn(i, p.x);
    if (out && this.darkT === 0) sound.playSplash(2);
    this.darkT = out ? this.darkT + dt : 0;
    // (a leap out of the light, a second jump with it, lasts as long as the second itself: he has LIGHT.down of it left when he is down. One out of the
    //  dark runs on, or he could leap across all of it)
    if (p.swim) this.fromLit = !out;
    else if (this.fromLit) this.darkT = Math.min(this.darkT, this.grace - LIGHT.down);
    this.warnX = p.x;
  }
  /** the lights cut the dark where a stage has one */
  veil(_host: PieceHost, out: VeilLight[]): void {
    this.rows.forEach((r, i) => r.lights?.forEach((l, k) => { const q = this.lit[i][k]; if (q.r > 8) out.push({ x: q.x, y: r.y + 40, r: q.r * 1.15 + 30, ry: 250, a: q.k, still: true }); }));
  }
  /** the gray water at x that has him, his feet this far down in it, or none (its price: engine.ts pricedFall). In gray he can swim in: never where
   *  it is lit, and one who `swims` only once his second is over (waterLight.ts) */
  costs(x: number, feet: number, swims = false): OpenWaterRow | undefined {
    for (let i = 0; i < this.rows.length; i++) {
      const r = this.rows[i];
      if (this.swims[i] && x >= r.x0 && x < r.x1) {
        if (this.litIn(i, x) || (swims && this.darkT < this.grace)) return undefined;
        // (his second over, the water's touch is enough: leaping again the moment he is down is no way to stay)
        if (swims && feet > r.y + 4 && feet < r.bed + 40) return r;
      }
      if (x > r.x0 && x < r.x1 && feet > r.y + GRAY_UNDER && feet < r.bed + 40 && graySwum(r, x, this.front(i))) return r;
    }
    return undefined;
  }
  private floors: Platform[] | null = null;
  /** the stage's floors with clear water a floor at its top (openWater.ts swimView), for the lessons' eye */
  asFloors(stage: GeneratedStage): Platform[] {
    return (this.floors ??= swimView(stage).platforms);
  }
  /** Dot's card keeps off him, the water ahead of him and what lies in it: over it, or at the top of the view; and, on his feet by gray water, off
   *  them and the gap he has to read next (a card lay over both as he was put back, 6-61, ENG-W6A) */
  guideWants(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) {
    if (this.want) out.push(this.want);
    if (!this.dry) return;
    let by = false;
    for (const g of this.gaps) {
      if (this.px < g.x0 - 260 || this.px > g.x1 + 120 || Math.abs(this.py - g.y) > 160) continue;
      out.push({ x0: g.x0 - 14, x1: g.x1 + 14, y0: g.y - 50, y1: g.y + 40 });
      by = true;
    }
    if (by) out.push({ x0: this.px - 34, x1: this.px + 34, y0: this.py - 40, y1: this.py + 12 });
  }
  /** out of the light: the rings round him are a warning like any other */
  guideDangers(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) {
    if (this.darkT > 0) out.push({ x0: this.px - 80, x1: this.px + 80, y0: this.py - 130, y1: this.py + 30 });
  }
  private dry = false;
  private px = 0;
  private py = 0;
  /** the strips of gray a hop crosses, each between two dry tops */
  private readonly gaps: Array<{ x0: number; x1: number; y: number }>;
  /** the root over x shivers this step (PieceHost.waterShiver) */
  shiver(x: number, k: number) { this.shakeX = x; this.shakeK = k; }
  private shakeX = NaN;
  private shakeK = 0;
  private want: { x0: number; y0: number; x1: number; y1: number } | null = null;
  /** where the open air ends at x: the water's top, or the ground's (what floats in the air stays over it, scenery.ts setWeatherFloor) */
  airTop(x: number): number {
    for (const r of this.rows) if (x > r.x0 && x < r.x1) return r.y;
    let y = Infinity;
    for (const p of this.platforms) if (p.height >= 90 && x >= p.x && x <= p.x + p.width && p.y < y) y = p.y;
    return y;
  }
  /** he is on his feet in clear water too shallow to swim */
  wading(p: Pick<PlayerState, 'x' | 'y' | 'grounded'>): CalmPool | undefined {
    const w = p.grounded ? this.pool(p.x) : undefined;
    return w && p.y > w.surfaceY + 4 && p.y < w.surfaceY + SWIM.minDepth ? w : undefined;
  }
  front(i: number): number | undefined {
    return Number.isNaN(this.mudAt[i]) ? undefined : this.mudAt[i];
  }

  // ───────────── running
  ring(x: number, y: number, t: number, s = 1) {
    const r = this.rings[this.ringN++ % RINGS];
    r.x = x; r.y = y; r.at = t; r.s = s;
  }
  /** water thrown up where he goes in or out: `n` drops, `v` px/s at the most */
  burst(x: number, y: number, t: number, n: number, v: number) {
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, a = -Math.PI / 2 + (u - 0.5) * 1.7, k = 0.55 + 0.45 * (((i * 7 + this.dropN) % 5) / 4);
      this.drop(x + (u - 0.5) * 40, y - 2, Math.cos(a) * v * k, Math.sin(a) * v * k, t, 0.6 + 0.35 * ((i * 3) % 4) / 3, false, y);
    }
  }
  private drop(x: number, y: number, vx: number, vy: number, t: number, s: number, up = false, end = 0) {
    const d = this.drops[this.dropN++ % DROPS];
    d.x = x; d.y = y; d.vx = vx; d.vy = vy; d.at = t; d.s = s; d.up = up; d.end = end;
  }

  step(dt: number, host: PieceHost) {
    this.stepLights(dt, host);
    this.px = host.player.x; this.py = host.player.y; this.dry = host.player.grounded;
    // (asked again each step while it lasts: pieces/ringsPiece.ts steps after this one)
    this.shakeX = NaN;
    const p = host.player, t = host.t, w = this.pool(p.x, !!p.swim);
    const open = p.swim?.open;
    this.want = open || p.leapt !== undefined ? { x0: p.x - 150, y0: (w?.surfaceY ?? p.y) - 60, x1: p.x + 150 + p.facing * 330 * (p.facing > 0 ? 1 : 0), y1: (w?.surfaceY ?? p.y) + 700 } : null;
    if (this.want && p.facing < 0) this.want.x0 = p.x - 480;
    // his trail: where he has been in the water, and in the air out of it
    const wet = !!open || p.leapt !== undefined;
    if (wet) {
      this.tx[this.tn % TRAIL] = p.x;
      this.ty[this.tn % TRAIL] = p.y - 26;
      this.tn++;
    } else this.tn = 0;
    this.swum = open && Math.abs(p.vx) > SCHOOL.from ? this.swum + dt : wet ? this.swum : 0;
    // the mud starts as he passes its point
    this.rows.forEach((r, i) => {
      if (!r.mud) return;
      if (!Number.isNaN(this.mudAt[i])) { this.mudAt[i] = mudStep(r, this.mudAt[i], p.x, dt, host.easy); return; }
      if (p.x <= r.x0 || p.x >= r.x1) return;
      if (r.mud.from === 'left' ? p.x < r.mud.at : p.x > r.mud.at) return;
      if (p.y < r.y - 200) return;
      this.mudAt[i] = mudStart(r);
      host.shake(0.12);
      sound.playRock();
    });
    // each stroke: a ring where his arm went in, a small sound
    const s = open?.stroke ?? -1;
    if (s >= 0 && (this.lastStroke < 0 || s < this.lastStroke) && p.swim!.under < 0.3) {
      this.ring(p.x + p.facing * 34, p.swim!.surfaceY, t, 0.8);
      sound.playSplash(2);
    }
    this.lastStroke = s;
    // lying still, a slow ring; under water, his bubbles; wading, a ring a step
    this.rippleT -= dt;
    const wade = this.wading(p);
    if (this.rippleT <= 0 && ((open && open.back > 0.4) || (wade && Math.abs(p.vx) > 40))) {
      this.ring(p.x, wade ? wade.surfaceY : p.swim!.surfaceY, t, wade ? 0.5 : 0.9);
      this.rippleT = wade ? 0.3 : 1.5;
    }
    this.bubbleT -= dt;
    if (open && p.swim!.under > 0.4 && this.bubbleT <= 0) {
      this.drop(p.x + p.facing * 58, p.y - 44, p.facing * 10, -95, t, 0.6 + 0.4 * ((this.dropN * 7) % 5) / 4, true, p.swim!.surfaceY);
      this.bubbleT = 0.16;
    }
    // (turned the way he goes: nose down in a dive, up in a kick, over the top of a leap)
    const want = p.leapt !== undefined ? Math.atan2(p.vy, Math.max(150, Math.abs(p.vx))) : open && (p.swim!.under > 0.12 || open.kick) ? Math.atan2(p.vy, Math.max(110, Math.abs(p.vx))) : 0;
    this.tilt += (Math.max(-1.25, Math.min(1.25, want)) - this.tilt) * Math.min(1, dt * 13);
    this.stepShake(dt, host, !!w);
    this.stepFish(dt, host);
  }

  /** once, on dry ground after a swim: he stands still a moment and shakes himself dry */
  private stepShake(dt: number, host: PieceHost, inWater: boolean) {
    const p = host.player, t = host.t;
    if (p.swim) { this.wetAt = t; this.shakeT = NaN; this.still = 0; return; }
    if (Number.isNaN(this.wetAt)) return;
    const calm = p.grounded && !inWater && Math.abs(p.vx) < 30 && !p.punching && !p.kicking && !p.ducking;
    if (!Number.isNaN(this.shakeT)) {
      this.shakeT += dt;
      for (let i = 0; i < 2; i++) {
        const a = -Math.PI / 2 + ((this.dropN * 37) % 100 / 100 - 0.5) * 2.7, v = 170 + ((this.dropN * 53) % 100) * 1.7;
        this.drop(p.x + Math.cos(a) * 18, p.y - 46, Math.cos(a) * v, Math.sin(a) * v, t, 0.55 + ((this.dropN * 29) % 10) / 22, false, p.y);
      }
      if (!calm || this.shakeT > SHAKE.lasts) { this.shakeT = NaN; this.wetAt = NaN; }
      return;
    }
    this.still = calm ? this.still + dt : 0;
    if (this.still >= SHAKE.still) { this.shakeT = 0; sound.playWhoosh(); }
    else if (t - this.wetAt > SHAKE.within) this.wetAt = NaN;
  }

  private stepFish(dt: number, host: PieceHost) {
    const p = host.player, t = host.t, wet = !!p.swim?.open || p.leapt !== undefined;
    let n = 0;
    for (const f of this.fish) {
      const r = this.rows[f.row], here = wet && p.x > r.x0 && p.x < r.x1;
      let tx: number, ty: number, top = 130;
      const front = this.front(f.row);
      if (front !== undefined) {
        // the mud is coming: they go first, past him, to the far end
        const d = r.mud!.from === 'left' ? 1 : -1;
        tx = (d > 0 ? r.x1 - 30 : r.x0 + 30) - d * (f.ph * 11);
        ty = r.y + 70 + f.ph * 6;
        top = 430;
        f.join = 0;
      } else {
        if (here && this.swum > SCHOOL.after && Math.abs(f.x - p.x) < SCHOOL.see) f.join = 1;
        else if (!here) f.join = Math.max(0, f.join - dt * 0.8);
        if (f.join > 0 && here) {
          const lag = SCHOOL.first + SCHOOL.each * n++;
          const idle = !!p.swim?.open && p.swim.open.back > 0.3;
          if (idle || this.tn <= lag + 1) {
            // he floats: they go round him, slowly
            const a = t * 1.1 + f.ph * 1.3;
            tx = p.x + Math.cos(a) * SCHOOL.circle;
            ty = r.y + 62 + Math.sin(a) * 22;
          } else {
            const k = (this.tn - 1 - Math.min(lag, TRAIL - 2)) % TRAIL;
            tx = this.tx[k] - p.facing * 6;
            ty = this.ty[k] + (n % 2 ? 16 : -4);
          }
          top = SCHOOL.top;
        } else {
          tx = f.hx + Math.sin(t * 0.5 + f.ph) * SCHOOL.home;
          ty = f.hy + Math.sin(t * 0.9 + f.ph * 2) * 14;
        }
      }
      tx = Math.max(r.x0 + 24, Math.min(r.x1 - 24, tx));
      const px = f.x, py = f.y;
      const dx = (tx - f.x) * Math.min(1, dt * 11), dy = (ty - f.y) * Math.min(1, dt * 11), d = Math.hypot(dx, dy), cap = d > top * dt ? (top * dt) / d : 1;
      f.x += dx * cap;
      f.y += dy * cap;
      const vx = (f.x - px) / dt, vy = (f.y - py) / dt;
      if (Math.abs(vx) > 14) f.dir = vx > 0 ? 1 : -1;
      const rot = Math.atan2(vy, Math.max(60, Math.abs(vx)));
      f.rot += (rot - f.rot) * Math.min(1, dt * 12);
      // through the top, either way: its own small ring
      const out = f.y < r.y;
      if (out !== f.out) {
        f.out = out;
        this.ring(f.x, r.y, t, 0.38);
        for (let i = 0; i < 2; i++) this.drop(f.x, r.y - 2, (i ? 1 : -1) * 45, -120, t, 0.4, false, r.y);
      }
    }
  }

  /** the mud is gone and the fish are home: the water he met */
  respawn() {
    this.mudAt.fill(NaN);
    this.school();
    this.lightT = this.darkT = 0;
    this.wet = false;
    this.setLights(0);
    this.tn = 0;
    this.swum = 0;
    this.wetAt = this.shakeT = NaN;
    this.tilt = 0;
    for (const r of this.rings) r.at = -9;
    for (const d of this.drops) d.at = -9;
  }

  // ───────────── drawing
  private readonly v = { x0: 0, x1: 0, y0: 0, y1: 0 };
  private view(host: PieceHost) {
    const v = this.v, q = host.view;
    v.x0 = q.x - 8; v.y0 = q.y - 8;
    v.x1 = q.x + q.w / q.zoom + 8; v.y1 = q.y + q.h / q.zoom + 8;
    return v;
  }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = this.view(host), t = host.t;
    if (this.swims.some(Boolean)) snapWater(ctx);
    if (!this.fitted && protoArtReady()) {
      this.fitted = true;
      this.rows.forEach((r, i) => fitBeds(r, this.beds[i], this.platforms));
    }
    for (let i = 0; i < this.rows.length; i++) {
      const r = this.rows[i];
      if (r.x1 + 80 < v.x0 || r.x0 - 80 > v.x1 || r.y - 40 > v.y1 || r.bed + 80 < v.y0) continue;
      const front = this.front(i), left = r.mud?.from === 'left';
      if (layer === 'under') {
        if (r.kind === 'clear') drawClearBody(ctx, r, v);
        if (r.kind === 'gray') {
          if (!this.swims[i]) drawGrayBody(ctx, r, v, r.x0, r.x1);
          else {
            // (behind the banks' faces at each end, where no light reaches it; the rest over its bed's ground, next layer; and each lit patch's water)
            const lit = this.patches(i, v), n = lit.length;
            if (!n || lit[0].softL) drawGrayBody(ctx, r, v, r.x0, r.x0 + 1);
            if (!n || lit[n - 1].softR) drawGrayBody(ctx, r, v, r.x1 - 1, r.x1);
            for (const s of lit) drawClearBody(ctx, r, s);
          }
        }
      } else if (layer === 'world') {
        if (r.kind === 'clear') drawClearBed(ctx, r, this.beds[i], t, v);
        else if (this.swims[i]) this.drawPatches(ctx, i, v, t);
        if (r.dress) drawStiltDecor(ctx, r.dress, v);
        const shy = Number.isNaN(this.shakeX) ? -1 : this.roots[i].findIndex((q) => this.shakeX >= q.x && this.shakeX <= q.x + q.w);
        if (shy < 0) { if (this.roots[i].length) drawStiltLedges(ctx, this.roots[i], v); }
        else this.roots[i].forEach((q, k) => {
          // (a root with something under it: a quick shiver, side to side and a hair up)
          const d = k === shy ? this.shakeK : 0;
          if (d) { ctx.save(); ctx.translate(Math.sin(t * 61) * 2.6 * d, -Math.abs(Math.sin(t * 47)) * 1.6 * d); }
          drawStiltLedges(ctx, [q], v);
          if (d) ctx.restore();
        });
        for (const f of this.fish) {
          if (f.row !== i || f.x < v.x0 - 30 || f.x > v.x1 + 30) continue;
          stamp(ctx, 'fish', f.kind * 2 + (Math.floor(t * (f.join ? 11 : 5) + f.ph) & 1), f.x, f.y, 1, f.dir, f.rot);
        }
      } else if (r.kind === 'gray') {
        // (gray hides whoever goes in: the same picture again over him, between the banks' faces)
        const p = host.player;
        if (this.swims[i]) this.drawPatchFronts(ctx, i, v, t, p);
        else if (p.y > r.y + 2 && p.x > r.x0 && p.x < r.x1) drawGray(ctx, r, v, Math.max(r.x0 + 26, p.x - 90), Math.min(r.x1 - 26, p.x + 90));
      } else {
        drawClearFront(ctx, r, this.beds[i], t, v);
        if (front !== undefined) drawMud(ctx, r, front, left ? 1 : -1, t, v);
        drawSand(ctx, r, this.beds[i], t, v);
        drawBankToes(ctx, this.beds[i], v);
      }
    }
    if (layer !== 'front') return;
    const g = ctx.globalAlpha;
    for (const r of this.rings) {
      const u = (t - r.at) / 1.1;
      if (u < 0 || u >= 1 || r.x < v.x0 - 80 || r.x > v.x1 + 80) continue;
      ctx.globalAlpha = g * 0.85 * (1 - u);
      stamp(ctx, 'ring', 0, r.x, r.y + 1, r.s * (0.35 + 0.95 * u));
    }
    for (const d of this.drops) {
      const u = t - d.at;
      if (u < 0 || u > 1.6) continue;
      const x = d.x + d.vx * u, y = d.y + d.vy * u + (d.up ? 0 : 480 * u * u);
      if (d.up ? y < d.end : d.vy + 960 * u > 0 && y > d.end) continue;
      ctx.globalAlpha = g * (d.up ? 0.9 : 1);
      stamp(ctx, d.up ? 'bubble' : 'drop', 0, x + (d.up ? Math.sin(u * 9 + d.x) * 4 : 0), y, d.s);
    }
    ctx.globalAlpha = g;
  }

  /**
   * row i's lit patches, left to right, none overlapping: lit from `a` to `b`, drawn from x0 to x1 in view with a soft edge at an end that has gray past
   * it. One that reaches the bank runs on in under its face; clear water meeting this gray is lit up to where they meet, and so has its soft edge here
   */
  private patches(i: number, v: { x0: number; x1: number; y0: number; y1: number }): readonly Patch[] {
    const r = this.rows[i], out = this.spans;
    let n = 0;
    const add = (a: number, b: number) => { const s = (out[n] ??= { a: 0, b: 0, x0: 0, x1: 0, y0: 0, y1: 0, softL: true, softR: true }); s.a = Math.max(r.x0, a); s.b = Math.min(r.x1, b); if (s.b >= s.a) n++; };
    for (const q of this.rows) if (q.kind === 'clear') { if (Math.abs(q.x1 - r.x0) < 1) add(r.x0, r.x0); if (Math.abs(q.x0 - r.x1) < 1) add(r.x1, r.x1); }
    for (const q of this.lit[i]) if (q.r >= 6) add(q.x - q.r, q.x + q.r);
    out.length = n;
    out.sort((p, q) => p.a - q.a);
    for (let k = out.length - 1; k > 0; k--) if (out[k].a <= out[k - 1].b + LIGHT.soft * 2) { out[k - 1].b = Math.max(out[k - 1].b, out[k].b); out.splice(k, 1); }
    for (const s of out) {
      s.softL = s.a - LIGHT.soft > r.x0;
      s.softR = s.b + LIGHT.soft < r.x1;
      const clear = (x: number) => this.rows.some((q) => q.kind === 'clear' && (Math.abs(q.x0 - x) < 1 || Math.abs(q.x1 - x) < 1));
      s.x0 = Math.max(v.x0, s.softL ? s.a - LIGHT.soft : clear(r.x0) ? r.x0 : -Infinity);
      s.x1 = Math.min(v.x1, s.softR ? s.b + LIGHT.soft : clear(r.x1) ? r.x1 : Infinity);
      s.y0 = v.y0; s.y1 = v.y1;
    }
    return out;
  }
  private readonly spans: Patch[] = [];
  /** row i's beds as one patch shows them: cut to it, their ends kept only where the patch runs to the bank (`core`: to where it is wholly lit) */
  private patchBeds(i: number, s: Patch, core: boolean): readonly Bed[] {
    const out = this.cut, x0 = core && s.softL ? s.a : s.x0, x1 = core && s.softR ? s.b : s.x1;
    let n = 0;
    for (const b of this.beds[i]) {
      if (b.x1 <= x0 || b.x0 >= x1) continue;
      const q = (out[n++] ??= { x0: 0, x1: 0, y: 0, w0: 0, w1: 0 }), l = b.x0 >= x0, r = b.x1 <= x1;
      q.x0 = l ? b.x0 : x0; q.x1 = r ? b.x1 : x1; q.y = b.y;
      q.w0 = Math.max(b.w0, x0); q.w1 = Math.min(b.w1, x1);
      q.endL = l ? b.endL : undefined; q.endR = r ? b.endR : undefined;
      q.lowL = l ? b.lowL : undefined; q.lowR = r ? b.lowR : undefined;
    }
    out.length = n;
    return out;
  }
  private readonly cut: Bed[] = [];
  /** over the ground, behind him: the gray over its bed between the lit patches, the weed in them, what each light comes from and its shaft */
  private drawPatches(ctx: CanvasRenderingContext2D, i: number, v: { x0: number; x1: number; y0: number; y1: number }, t: number) {
    const r = this.rows[i];
    let x = r.x0;
    for (const s of this.patches(i, v)) {
      if (s.softL) drawGrayOver(ctx, r, v, x, s.a - LIGHT.soft);
      if (s.x1 > s.x0) drawClearBed(ctx, r, this.patchBeds(i, s, true), t, s);
      x = s.softR ? s.b + LIGHT.soft : r.x1;
    }
    drawGrayOver(ctx, r, v, x, r.x1);
    // (where a bank leans back over the dark, the ground of the bed runs in under it: the gray thins out over it there, never a cut edge)
    const lit = this.patches(i, v), n = lit.length, near = (d: number) => Math.max(0, Math.min(1, d / 40)), joins = (e: number) => this.rows.some((q) => q !== r && (Math.abs(q.x0 - e) < 1 || Math.abs(q.x1 - e) < 1));
    const upL = n ? near(lit[0].a - LIGHT.soft - r.x0) : 1, upR = n ? near(r.x1 - lit[n - 1].b - LIGHT.soft) : 1;
    if (upL > 0 && !joins(r.x0)) drawGrayEdge(ctx, r, r.x0 - UNDER_FACE, 1, UNDER_FACE, v, r.bed - r.y - 34, upL);
    if (upR > 0 && !joins(r.x1)) drawGrayEdge(ctx, r, r.x1 + UNDER_FACE, -1, UNDER_FACE, v, r.bed - r.y - 34, upR);
    r.lights?.forEach((l, k) => {
      const q = this.lit[i][k], from = l.from ?? (l.to !== undefined ? 'firefly' : 'leaf');
      if (q.x + l.r * 1.4 < v.x0 || q.x - l.r * 1.4 > v.x1) return;
      drawLight(ctx, from, q.x, r.y, q.r, q.k, l.up ?? (from === 'firefly' ? LIGHT.flyUp : LIGHT.leafUp), t);
      // (small fish keep to the light)
      if (q.r > 60) for (let n = 0; n < 3; n++) {
        const w = t * (0.5 + n * 0.13) + n * 2.1 + k, fx = q.x + Math.sin(w) * (q.r - 44), fy = r.y + Math.min(r.bed - r.y - 40, 80 + n * 46) + Math.sin(w * 1.7) * 10;
        if (fx > r.x0 + 20 && fx < r.x1 - 20) stamp(ctx, 'fish', n * 2 + (Math.floor(t * 6 + n) & 1), fx, fy, 1, Math.cos(w) > 0 ? 1 : -1);
      }
    });
  }
  /** over him: the lit patches' water and sand, the gray coming in over their edges; out in the dark he shows through it, faintly, the rings round him */
  private drawPatchFronts(ctx: CanvasRenderingContext2D, i: number, v: { x0: number; x1: number; y0: number; y1: number }, t: number, p: PlayerState) {
    const r = this.rows[i], here = p.x >= r.x0 && p.x < r.x1, g = ctx.globalAlpha;
    let dark0 = r.x0, dark1 = r.x1;
    for (const s of this.patches(i, v)) {
      if (s.b < p.x) dark0 = Math.max(dark0, s.b + LIGHT.soft); else if (s.a > p.x) dark1 = Math.min(dark1, s.a - LIGHT.soft); else dark0 = dark1 = p.x;
      if (s.x1 <= s.x0) continue;
      const beds = this.patchBeds(i, s, false);
      drawClearFront(ctx, r, beds, t, s, false);
      drawSand(ctx, r, beds, t, s);
      drawBankToes(ctx, beds, s);
      if (s.softR) drawGrayEdge(ctx, r, s.b, 1, LIGHT.soft, v);
      if (s.softL) drawGrayEdge(ctx, r, s.a, -1, LIGHT.soft, v);
      drawPatchTop(ctx, r, s.softL ? s.a : Math.max(r.x0, s.x0), s.softR ? s.b : Math.min(r.x1, s.x1), s.softL, s.softR, LIGHT.soft, t, v);
    }
    if (!here || p.y <= r.y + 2) return;
    if (dark1 > dark0) { ctx.globalAlpha = g * (p.swim ? 0.5 : 1); drawGray(ctx, r, v, Math.max(dark0, p.x - 110), Math.min(dark1, p.x + 110)); ctx.globalAlpha = g; }
    if (this.darkT > 0) drawWarning(ctx, p.x, r.y, Math.min(1, this.darkT / this.grace), this.darkT, 62);
  }

  /** him in the water, in a leap out of it, or shaking himself dry */
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    const p = host.player;
    if (!Number.isNaN(this.shakeT)) {
      const k = Math.sin(Math.min(1, this.shakeT / SHAKE.lasts) * Math.PI);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.transform(1 + 0.05 * k * Math.sin(this.shakeT * 74), 0, 0.2 * k * Math.sin(this.shakeT * 46), 1 - 0.05 * k, 0, 0);
      ctx.translate(-p.x, -p.y);
      drawHeroSloth(ctx, p, host.t);
      ctx.restore();
      return true;
    }
    return drawOpenSwim(ctx, p, host.t, this.tilt);
  }

  /** for the tests and the bots: how many fish follow him now, how many are in the air */
  schooling(): { join: number; air: number } {
    return { join: this.fish.filter((f) => f.join > 0).length, air: this.fish.filter((f) => f.out).length };
  }
}

/** how far in under a bank's face that leans back the bed's sand runs (px), thinning out to nothing */
const UNDER_FACE = 84;
/** a wall this low (px) has no lean to run in under */
const LOW_WALL = 120;
/** the top of the bank whose `side` stands at x, or nothing's: far up */
const bankTop = (banks: readonly Platform[], x: number, side: 'left' | 'right'): number => banks.find((q) => Math.abs((side === 'left' ? q.x : q.x + q.width) - x) < 6)?.y ?? -Infinity;
/** the beds' ends against the painted ground: worn off at a shelf's open edge, run on in under a face that leans back, flush to a straight one */
function fitBeds(r: OpenWaterRow, beds: Bed[], platforms: readonly Platform[]): void {
  const banks = groundBanks(platforms);
  // (the bank whose side stands at x over this bed: does its face lean back?)
  const leans = (x: number, side: 'left' | 'right', y: number) => {
    const p = banks.find((q) => Math.abs((side === 'left' ? q.x : q.x + q.width) - x) < 6 && q.y < y);
    return !!p && !!bankOpen(p, banks)?.open[side];
  };
  beds.forEach((b, i) => {
    const l = beds[i - 1], q = beds[i + 1];
    // (the wall over it at that end: another bed's side, or the bank's. A low one, a shelf's bank, stands straight: the sand meets it flush)
    const upL = b.y - (l ? l.y : bankTop(banks, b.w0, 'right')), upR = b.y - (q ? q.y : bankTop(banks, b.w1, 'left'));
    if (l && l.y > b.y) b.endL = 'open';
    else if (upL > LOW_WALL && leans(b.w0, 'right', b.y)) { b.endL = 'under'; b.x0 = b.w0 - UNDER_FACE; }
    // (its foot stands over the water's and the sand's end there)
    if (!l && upL > 0 && upL <= LOW_WALL) b.lowL = b.y - upL;
    if (!q && upR > 0 && upR <= LOW_WALL) b.lowR = b.y - upR;
    // (between two feet of the same bed, a post narrower than two such ends: one bed runs on through under it)
    if (l && l.y < b.y && l.w1 - l.w0 < UNDER_FACE * 2 && beds[i - 2]?.y === b.y) { b.endL = undefined; b.x0 = b.w0; }
    if (q && q.y > b.y) b.endR = 'open';
    else if (q && q.w1 - q.w0 < UNDER_FACE * 2 && beds[i + 2]?.y === b.y) b.x1 = q.w1;
    else if (upR > LOW_WALL && leans(b.w1, 'left', b.y)) { b.endR = 'under'; b.x1 = b.w1 + UNDER_FACE; }
  });
}

/** a root shelf's picture over its solid top: its long one on a wide root, its perch on a narrow one, turned about so two never look alike */
export function rootLook(x0: number, x1: number, y: number, k: number): StiltLedge {
  const w = x1 - x0, set = w >= 150 ? 'root-shelf-ledge-tall' : 'root-shelf-perch-tall';
  if (!SET_FRAMES[set]) throw new Error(`no picture ${set}`);
  return { id: k, look: 'root-shelf', set, x: x0, y, w, n: 1, over: 1.12, flip: k % 2 === 1 };
}

/** the floors under a clear water, as beds: each solid top in it, where nothing solid lies over it under the water */
export function bedsOf(r: OpenWaterRow, platforms: readonly Platform[]): Bed[] {
  const out: Bed[] = [];
  const w = poolOf(r);
  let at: Bed | null = null;
  const floors = platforms.filter((p) => p.height > 80);
  for (let x = r.x0; x < r.x1; x += 5) {
    const y = r.y + depthAt(w, Math.min(r.x1 - 5, Math.max(r.x0 + 5, x + 2)), floors);
    if (at && at.y === y) at.x1 = Math.min(r.x1, x + 5);
    else out.push((at = { x0: x, x1: Math.min(r.x1, x + 5), y, w0: 0, w1: 0 }));
  }
  for (const b of out) { b.w0 = b.x0; b.w1 = b.x1; }
  return out;
}

export const OPEN_WATER_PIECE: PieceKind = { id: 'openWater', start: (stage, host) => (stage.openWater?.length ? new OpenWaterPiece(stage, host.easy) : null) };
export { OPEN_FEEL };
