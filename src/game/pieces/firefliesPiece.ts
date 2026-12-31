/**
 * pieces/firefliesPiece — FIREFLIES AND THE POD-LANTERNS running on a stage (fireflies.ts, ENG-W6LIGHTS; direct/lay.ts Beat.fireflies): the bunches
 * that scatter at a touch and drift home when he is still; Flicker, on his shoulder, in a lantern, going first or in the gap beside his head; how
 * dark it is round him; and the lights on the gray water that are theirs, held through PieceHost.driveLight. All of it from the stage's rows.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import type { GuideW5 } from '../dotGuideView.ts';
import type { VeilLight } from '../lightField.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { calm, isStill, newStill, stepStill, type StillSetting } from '../stillness.ts';
import { LIGHT, lightNow, type WaterLight } from '../waterLight.ts';
import { BACK_MOST, ballOf, brushes, BUG, bumped, comesTo, type Bunch, FLOAT, FIREFLIES_MOMENTS, homeAt, LANTERN, lightNamed, nightNow, NIGHT, SETTLE, standOf, type FirefliesLaid, type Guide, type Lantern, RUSH } from '../fireflies.ts';
import { drawFlicker, stampBug, warmFireflies } from '../firefliesArt.ts';
import { flickerSpeaks } from '../wayside.ts'; // (ENG-W6MUD)

export interface BunchNow {
  row: Bunch;
  /** its middle now (one over a light that moves goes with it) */
  x: number;
  y: number;
  /** at home: whole and quiet. Else scattered, `since` s after he was still long enough (-1: he is not still) */
  home: boolean;
  since: number;
  /** how much of its light is here (0..1) */
  k: number;
}
interface BunchRun extends BunchNow {
  /** he may touch it: not while he is still inside it from when they came home round him */
  armed: boolean;
  /** where each flew to when it scattered, and how far home each is */
  /** its light goes there and back by its own row: the row, and where it will be (a player who has watched it) */
  way?: WaterLight;
  later: (s: number) => { x: number; k: number };
  fx: Float32Array;
  fy: Float32Array;
  u: Float32Array;
  at: number;
}
export interface LanternNow {
  row: Lantern;
  x: number;
  y: number;
  /** Flicker sits in it */
  lit: boolean;
  /** how far open its water is (0..1) */
  k: number;
  /** a floating one: its way */
  to?: number;
  r: number;
  /** its circle's middle, and the top of the water it is on */
  water?: { x: number; y: number };
}
/** `come`: Pokey is by an empty pod further on; he has come along to lean at it, an ember keeping the pool he left lit until he is called */
type FlickerMode = 'strap' | 'fly' | 'sit' | 'come' | 'lead' | 'gap';

export class FirefliesPiece implements StagePiece {
  readonly kind = 'fireflies';
  readonly layers: readonly PieceLayer[] = ['back', 'world', 'glow'];
  readonly rows: readonly FirefliesLaid[];
  readonly bunches: BunchRun[];
  readonly lanterns: Array<LanternNow & { x0: number; v: number; /** where a floating one is `s` s on, him in its light (a player who has seen it go) */ later: (s: number) => { x: number; k: number } }>;
  private readonly guides: readonly Guide[];
  private readonly calmSet: StillSetting;
  private readonly held = newStill();
  /** the veil's own gray, and his own light in it (engine.ts fillVeil): smaller when Flicker is not with him */
  /** its night says no line of the engine's own (engine.ts: "So dark. Follow the fireflies.") */
  readonly ownDark?: true;
  readonly veilLook?: { ink: string; heroR: number; fireflies: false };
  private night = false;
  /** how dark it is now, eased */
  dark: number;
  /** Flicker as a speaker (speaker.ts): his card points at him where he is */
  readonly guideThings: GuideW5[] = [{ kind: 'flicker', x: 0, y: 0 }];
  // Flicker
  mode: FlickerMode = 'strap';
  fx = 0;
  fy = 0;
  private from = { x: 0, y: 0 };
  private flyT = 0;
  private flyFor = 1;
  private face = 1;
  /** the lantern he sits in or flies to, -1 none; where Pokey stood when he called him */
  seat = -1;
  /** the lantern whose light holds: he sits in it, or has only come away from it to lean */
  private ember = -1;
  back: { x: number; y: number } | null = null;
  /** the guide he is on and the stop he is at or flying to; how many of each guide's stops are lit */
  private guide = -1;
  stop = 0;
  private readonly litStops: number[];
  // the settling
  settled = 0;
  private gapT = 0;
  /** how far he leans out to an empty lantern now (0..1), and which: its ember answers him */
  lean = 0;
  private leanTo = -1;
  /** he hurries on ahead of a floating lantern (RUSH): how often in a row he was put back for it, is he out ahead now, how long he has kept in the circle, how dim Flicker is (0..1) */
  rushed = 0;
  private outAhead = false;
  private kept = 0;
  dim = 0;
  /** and how he shines for one who waits (0..1), while he is being shown */
  private shine = 0;
  private readonly trail = Array.from({ length: 7 }, () => ({ x: 0, y: 0 }));
  private trailT = 0;
  private t = 0;
  /** the clock of the lights that go there and back with a bunch over them (s) */
  private wayT = 0;

  constructor(private readonly stage: GeneratedStage, private readonly easy = false) {
    this.rows = stage.fireflies!;
    const water = stage.openWater ?? [], size = easy ? LIGHT.easyR : 1;
    this.calmSet = { speed: 25, calmIn: easy ? BUG.still.easy : BUG.still.normal };
    this.bunches = this.rows.flatMap((r) => r.bunches ?? []).map((row) => {
      const l = row.light !== undefined ? lightNamed(water, row.light)?.l : undefined;
      const run: BunchRun = { row, x: row.x, y: row.y, home: true, since: -1, k: 1, armed: true, ...(l?.to !== undefined ? { way: l } : {}), later: (s) => ({ x: l ? lightNow(l, this.wayT + s, easy).x : row.x, k: run.k }), fx: new Float32Array(BUG.n), fy: new Float32Array(BUG.n), u: new Float32Array(BUG.n).fill(1), at: 0 };
      return run;
    });
    this.lanterns = this.rows.flatMap((r) => r.lanterns ?? []).map((row) => {
      const at = row.light !== undefined ? lightNamed(water, row.light) : null, l = at?.l;
      // (never slower on Easy: its circle is wider, and it waits for him)
      const v = l?.to !== undefined ? (FLOAT.even * Math.abs(l.to - l.x)) / (l.secs ?? 4) : 0;
      const run: FirefliesPiece['lanterns'][number] = { row, x: row.x, y: row.y, x0: row.x, lit: false, k: 0, r: (l?.r ?? 0) * size, v, ...(at ? { water: { x: at.l.x, y: at.w.y } } : {}), ...(l?.to !== undefined ? { to: l.to } : {}), later: (s) => {
        if (run.to === undefined) return { x: run.x, k: run.k };
        const on = Math.sign(run.to - run.x0);
        return { x: on > 0 ? Math.min(run.to, run.x + run.v * s) : Math.max(run.to, run.x - run.v * s), k: run.k };
      } };
      return run;
    });
    this.guides = this.rows.flatMap((r) => r.guides ?? []);
    this.litStops = this.guides.map(() => 0);
    if (this.rows.some((r) => r.night !== undefined)) this.ownDark = true;
    if (this.ownDark) this.veilLook = { ink: 'rgb(24, 29, 42)', heroR: 190, fireflies: false };
    this.dark = nightNow(this.rows[0]?.night ?? 0, 0, easy);
    this.fx = stage.spawnX;
    this.fy = stage.spawnY - 60;
    warmFireflies();
  }

  /** for the bots, the tests and the drawing: he is still enough now, how calm he is (0..1) */
  get still(): boolean { return isStill(this.held, this.calmSet); }
  /** the row he is in */
  private rowAt(x: number): FirefliesLaid | undefined { return this.rows.find((r) => x >= r.x0 && x < r.x1); }
  /** the lantern he stands by, -1 none */
  byLantern(x: number, y: number): number {
    return this.lanterns.findIndex((l) => { const [a, b] = standOf(l.row); return x >= a && x <= b && Math.abs(y - l.y) <= LANTERN.reach; });
  }

  // ───────────── running
  step(dt: number, host: PieceHost) {
    const p = host.player;
    this.t += dt;
    const dry = p.grounded || p.climbing || !!p.hanging || !!p.isVineSwinging;
    // (floating in the water is standing still too)
    stepStill(this.held, { vx: p.vx, vy: p.swim ? 0 : p.vy, grounded: p.grounded || !!p.swim, holding: !!(p.climbing || p.hanging || p.isVineSwinging), hanging: !!p.hanging }, dt, this.calmSet);
    this.stepBunches(dt, host);
    this.stepFlicker(dt, host, dry);
    this.stepLanterns(dt, host);
    this.stepRush(dt, host);
    this.lookDown(host);
    this.guideThings[0].x = this.fx;
    this.guideThings[0].y = this.fy;
    this.stepSettle(dt, host);
    // how dark
    const row = this.rowAt(p.x) ?? this.rows.find((q) => q.x0 > p.x) ?? this.rows[this.rows.length - 1];
    this.night = row.night !== undefined;
    const gone = this.bunches.reduce((n, b) => n + (!b.home && Math.abs(b.x - p.x) < NIGHT.round ? 1 - b.k * 0.6 : 0), 0);
    const want = nightNow(row.night ?? 0, gone, this.easy);
    this.dark += (want - this.dark) * Math.min(1, dt * (want > this.dark ? 5 : 2.2));
    const r = (this.mode === 'strap' || this.mode === 'come' || this.mode === 'gap' ? 190 : 120) - this.lean * 40;
    if (this.veilLook) this.veilLook.heroR += (r - this.veilLook.heroR) * Math.min(1, dt * 3);
  }

  private stepBunches(dt: number, host: PieceHost) {
    const p = host.player, moving = this.held.held === 0, still = this.still;
    this.wayT += dt;
    for (const b of this.bunches) {
      // (over a light that goes there and back, it drifts along with it)
      if (b.way) b.x = b.row.x + lightNow(b.way, this.wayT, this.easy).x - b.way.x;
      const size = ballOf(b.row, this.easy), on = brushes(p, b.x, b.y, size);
      if (b.home) {
        if (!on) b.armed = true;
        else if (moving && b.armed) this.scatter(b, p.vx, p.vy);
      } else {
        b.at += dt;
        // (each comes home by itself once it has set off; the rest wait until he is still again)
        const go = still || Math.abs(b.x - p.x) > BUG.far;
        b.since = go ? Math.max(0, b.since) + dt : -1;
        let all = true;
        for (let i = 0; i < BUG.n; i++) {
          const had = b.u[i];
          if (go) b.u[i] = Math.max(b.u[i], homeAt(i, b.since, this.easy));
          else if (b.u[i] > 0) b.u[i] = Math.min(1, b.u[i] + dt / BUG.fly);
          if (b.u[i] < 1) all = false;
          else if (had < 1 && Math.abs(b.x - p.x) < 500) sound.playPot(i);
        }
        if (all) { if (still) host.moment?.(FIREFLIES_MOMENTS.home); b.home = true; b.since = -1; b.armed = !on; }
      }
      let n = 0;
      for (let i = 0; i < BUG.n; i++) if (b.u[i] >= 1) n++;
      const want = b.home ? 1 : n / BUG.n;
      b.k = want < b.k ? Math.max(want, b.k - dt / BUG.shut) : Math.min(want, b.k + dt / BUG.clear);
    }
  }
  private scatter(b: BunchRun, vx: number, vy: number) {
    b.home = false;
    b.since = -1;
    b.at = 0;
    for (let i = 0; i < BUG.n; i++) {
      // (up and away from him, each its own way, none under where they hung)
      const a = -Math.PI * (0.12 + 0.76 * ((i * 3) % BUG.n) / (BUG.n - 1)) + Math.sign(vx) * 0.25, d = 130 + 46 * ((i * 2) % 3);
      b.fx[i] = Math.cos(a) * d;
      b.fy[i] = Math.sin(a) * d * 0.8 + Math.min(0, vy) * 0.05;
      b.u[i] = 0;
    }
    sound.playWhoosh();
  }

  private flyTo(mode: FlickerMode, x: number, y: number) {
    this.mode = mode;
    this.from.x = this.fx; this.from.y = this.fy;
    this.flyT = 0;
    this.flyFor = Math.max(LANTERN.least, Math.min(LANTERN.most, Math.hypot(x - this.fx, y - this.fy) / LANTERN.speed));
  }
  /** one step of a flight to (x, y), which may move: true when he is there */
  private fly(dt: number, x: number, y: number): boolean {
    this.flyT += dt;
    const u = Math.min(1, this.flyT / this.flyFor), s = u * u * (3 - 2 * u);
    const nx = this.from.x + (x - this.from.x) * s, ny = this.from.y + (y - this.from.y) * s - Math.sin(u * Math.PI) * 34;
    if (Math.abs(nx - this.fx) > 0.4) this.face = nx > this.fx ? 1 : -1;
    this.fx = nx; this.fy = ny;
    return u >= 1;
  }
  private strap(p: PieceHost['player']): { x: number; y: number } {
    return p.swim ? { x: p.x - p.facing * 4, y: p.y - 78 } : { x: p.x - p.facing * 32, y: p.y - 82 };
  }

  private stepFlicker(dt: number, host: PieceHost, dry: boolean) {
    const p = host.player, at = dry ? this.byLantern(p.x, p.y) : -1, s = this.strap(p);
    this.leanTo = -1;
    this.trailT += dt;
    if (this.trailT > 0.05) { this.trailT = 0; const q = this.trail.pop()!; q.x = this.fx; q.y = this.fy; this.trail.unshift(q); }
    const was = this.lean;
    this.lean = Math.max(0, was - dt * 6);
    // called: he stands still beside a lantern Flicker is not in
    if (at >= 0 && this.still && at !== this.seat && this.mode !== 'gap') {
      this.seat = at;
      this.ember = -1;
      this.back = { x: p.x, y: p.y };
      host.respawnAt(p.x, p.y);
      const l = this.lanterns[at];
      this.flyTo('fly', l.x, l.y);
      sound.playWhoosh();
    }
    if (this.mode === 'fly' || this.mode === 'sit') {
      const l = this.lanterns[this.seat];
      if (this.mode === 'fly') { if (this.fly(dt, l.x, l.y + 4)) { this.mode = 'sit'; if (this.ember !== this.seat) { sound.playKnock(); host.moment?.(FIREFLIES_MOMENTS.called); } this.ember = this.seat; } }
      else { this.fx = l.x; this.fy = l.y + 4; this.face = p.x >= this.fx ? 1 : -1; }
      this.startGuide(p);
      if (this.mode === 'sit' && dry && this.emptyBy(p, LANTERN.come) >= 0) this.mode = 'come';
      return;
    }
    if (this.mode === 'lead') { this.stepLead(dt, host, dry); return; }
    if (this.mode === 'gap') return;
    this.startGuide(p);
    if (this.mode !== 'strap' && this.mode !== 'come') return;
    const ni = p.swim ? -1 : this.emptyBy(p, LANTERN.see);
    // (nothing there to lean at any more: back to the pod he came from)
    if (this.mode === 'come' && (p.swim || this.emptyBy(p, LANTERN.come + 60) < 0)) { const l = this.lanterns[this.seat]; this.flyTo('fly', l.x, l.y); return; }
    // on his shoulder; near an empty lantern he leans out toward it, further the slower Pokey goes, and is back the moment he moves off. Never far from
    // Pokey: he is the hint, and stays in the picture
    let tx = s.x, ty = s.y;
    this.face = p.facing;
    if (ni >= 0) {
      const near = this.lanterns[ni], slow = Math.max(0, 1 - Math.abs(p.vx) / 240), hx = p.x, hy = p.y - 98, d = Math.max(1, Math.hypot(near.x - hx, near.y - hy));
      this.leanTo = ni;
      this.lean = Math.max(this.lean, slow * Math.min(1, was + dt * 5));
      const out = Math.min(d * 0.7, LANTERN.lean * (0.72 + 0.28 * Math.sin(this.t * 4.2)));
      tx += (hx + ((near.x - hx) / d) * out - s.x) * this.lean;
      ty += (hy + ((near.y - hy) / d) * out - s.y) * this.lean;
      this.face = near.x > p.x ? 1 : -1;
    }
    // (a tether, never a teleport; from a pod far back he hurries)
    const q = Math.min(1, dt * 11), far = Math.hypot(tx - this.fx, ty - this.fy), k = far > 200 ? Math.min(q, (2400 * dt) / far) : q;
    this.fx += (tx - this.fx) * k;
    this.fy += (ty - this.fy) * k;
  }
  /** the nearest empty lantern he is near enough to for Flicker to lean, -1 none */
  private emptyBy(p: { x: number; y: number }, within: number): number {
    let ni = -1;
    this.lanterns.forEach((l, i) => { if (i !== this.ember && Math.abs(l.x - p.x) < within && Math.abs(p.y - l.y) <= LANTERN.reach && (ni < 0 || Math.abs(l.x - p.x) < Math.abs(this.lanterns[ni].x - p.x))) ni = i; });
    return ni;
  }

  /** a guide starts where he passes its x: he leaves whatever he sat in */
  private startGuide(p: PieceHost['player']) {
    const i = this.guides.findIndex((g) => { const last = g.stops[g.stops.length - 1], on = Math.sign(last.x - g.x0) || 1; return (p.x - g.x0) * on >= 0 && (last.x - p.x) * on > 60; });
    if (i < 0) return;
    this.guide = i;
    this.seat = this.ember = -1;
    this.stop = this.aheadOf(p, i);
    const q = this.guides[i].stops[this.stop];
    this.flyTo('lead', q.x, q.y);
  }
  /** the first stop past him on guide i */
  private aheadOf(p: { x: number }, i: number): number {
    const g = this.guides[i], on = Math.sign(g.stops[g.stops.length - 1].x - g.x0) || 1, k = g.stops.findIndex((q) => (q.x - p.x) * on > 60);
    return k < 0 ? g.stops.length - 1 : k;
  }
  private stepLead(dt: number, host: PieceHost, dry: boolean) {
    const p = host.player, g = this.guides[this.guide], q = g.stops[this.stop];
    if (this.fly(dt, q.x, q.y)) {
      this.face = p.x > this.fx ? 1 : -1;
      if (this.litStops[this.guide] <= this.stop) { this.litStops[this.guide] = this.stop + 1; sound.playPot(this.stop); }
      // (he is there, or past it: the next)
      const on = Math.sign(g.stops[g.stops.length - 1].x - g.x0) || 1;
      if ((dry && Math.abs(p.x - q.x) < 130) || (p.x - q.x) * on > 0) {
        if (this.stop + 1 < g.stops.length) { this.stop++; const n = g.stops[this.stop]; this.flyTo('lead', n.x, n.y); }
        else { this.mode = 'strap'; this.guide = -1; }
      }
    }
  }

  private stepLanterns(dt: number, host: PieceHost) {
    const p = host.player;
    this.lanterns.forEach((l, i) => {
      l.lit = this.ember === i;
      const hit = l.row.light !== undefined ? this.bunches.reduce((n, b) => n + (b.row.dims === l.row.light && !b.home ? 1 : 0), 0) : 0;
      const want = l.lit ? bumped(hit) : 0;
      l.k = want < l.k ? Math.max(want, l.k - dt / LANTERN.shut) : Math.min(want, l.k + dt / LANTERN.open);
      if (l.to !== undefined) {
        const on = Math.sign(l.to - l.x0), r = l.r * Math.max(0.35, l.k), at = l.lit ? this.callPlace(host, l) : null, off = (l.x - p.x) * on;
        // (empty, it goes home. He stands dry in its water, on a bank or a root: it comes to him there, and waits off the lip of it. In the water it goes when he is in its light
        //  and waits when he falls behind)
        const to = at ?? (l.lit ? null : l.x0);
        if (to !== null) l.x += Math.sign(to - l.x) * Math.min(l.v * FLOAT.back * dt, Math.abs(to - l.x));
        else {
          let v = 0;
          if (l.lit && (!!p.swim || !p.grounded) && l.k > 0.05 && off < r * FLOAT.behind && off > -r * 1.6) v = l.v * on * (off < -r * FLOAT.ahead ? FLOAT.hurry : 1);
          l.x = on > 0 ? Math.max(l.x0, Math.min(l.to, l.x + v * dt)) : Math.min(l.x0, Math.max(l.to, l.x + v * dt));
        }
      }
    });
    this.driveLights(host);
  }
  /** WAIT FOR ME (RUSH) */
  private stepRush(dt: number, host: PieceHost) {
    const p = host.player, l = this.lanterns[this.ember];
    const w = l?.to !== undefined ? lightNamed(this.stage.openWater ?? [], l.row.light!)?.w : undefined;
    if (!w || p.x < w.x0 - 40 || p.x > w.x1 + 40 || p.grounded) { this.outAhead = false; this.kept = 0; }
    else if (l.to !== undefined) {
      const off = (p.x - l.x) * Math.sign(l.to - l.x0), r = l.r * Math.max(0.35, l.k);
      this.outAhead = off > r;
      this.kept = p.swim && Math.abs(off) <= r ? this.kept + dt : 0;
      if (this.kept >= RUSH.keeps) this.rushed = 0;
    }
    // (seated in the boat, and only there)
    const shown = this.rushed >= RUSH.times && this.mode === 'sit' && l?.to !== undefined, on = l?.to !== undefined ? Math.sign(l.to - l.x0) : 1, d = dt / RUSH.over;
    // (to keep with a boat he has to swim: hurrying is being ahead of its middle and still going)
    const fast = shown && p.vx * on > RUSH.fast && (p.x - l.x) * on > l.r * RUSH.ahead;
    this.dim += Math.max(-d, Math.min(d, (shown && fast ? 1 : 0) - this.dim));
    this.shine += Math.max(-d, Math.min(d, (shown && !fast ? 1 : 0) - this.shine));
  }
  /** where a floating lantern is wanted by one who stands dry on a bank or a root of its water, null: he does not */
  private callPlace(host: PieceHost, l: { row: Lantern; r: number; x0: number; to?: number }, dry = host.player.grounded): number | null { return this.waitsFor(host.player, host.platforms, l, dry); }
  /** the same, for the bots: where that boat waits for him, null: it does not */
  waitsFor(p: PieceHost['player'], platforms: PieceHost['platforms'], l: { row: Lantern; r: number; x0: number; to?: number }, dry = p.grounded): number | null {
    const w = lightNamed(this.stage.openWater ?? [], l.row.light!)?.w;
    if (!w || p.swim || p.x < w.x0 - 200 || p.x > w.x1 + 200) return null;
    const q = platforms.find((f) => f.type === 'solid' && !f.broken && !f.bed && p.x >= f.x - 20 && p.x <= f.x + f.width + 20 && Math.abs(f.y - p.y) < 6);
    // (its water's banks and what stands in it, no more than a climb over it)
    if (!q || !dry || q.y > w.y || q.y < w.y - 90 || q.x > w.x1 + 20 || q.x + q.width < w.x0 - 20) return null;
    return comesTo(q.x, q.x + q.width, l.r, l.x0, l.to!);
  }
  /** the lights on the gray water that are theirs, as they stand now */
  private driveLights(host: PieceHost) {
    for (const b of this.bunches) if (b.row.light !== undefined) host.driveLight?.(b.row.light, b.way ? { x: b.x - b.row.x + b.way.x, k: b.k, later: b.later } : { k: b.k });
    for (const l of this.lanterns) if (l.row.light !== undefined) host.driveLight?.(l.row.light, l.to !== undefined ? { x: l.x, k: l.k, later: l.later } : { k: l.k });
    this.guides.forEach((g, i) => g.stops.forEach((q, k) => { if (q.light !== undefined) host.driveLight?.(q.light, { k: k < this.litStops[i] ? 1 : 0 }); }));
  }

  /** he stands high over a circle of light: both stay in the view, so he sees where to drop */
  private lookDown(host: PieceHost) {
    const p = host.player;
    if (!p.grounded) return;
    for (const l of this.lanterns) {
      const q = l.lit && l.row.light !== undefined ? lightNamed(this.stage.openWater ?? [], l.row.light) : null;
      if (!q || p.y > q.w.y - 180 || Math.abs((l.to !== undefined ? l.x : q.l.x) - p.x) > l.r + 260) continue;
      host.frame({ x0: p.x - 60, x1: p.x + 60, y0: p.y - 110, y1: q.w.y + 60 });
      return;
    }
  }

  private stepSettle(dt: number, host: PieceHost) {
    const p = host.player, r = this.rows.find((q) => q.settle && p.x >= q.settle.x0 && p.x <= q.settle.x1);
    const on = !!r && p.grounded && this.still;
    this.settled = on ? Math.min(1, this.settled + dt / SETTLE.over) : Math.max(0, this.settled - dt / 0.35);
    if (this.settled >= 1) {
      this.gapT += dt;
      if (this.mode !== 'gap' && this.gapT > SETTLE.then) { this.seat = this.ember = -1; this.flyTo('gap', p.x, p.y); }
    } else this.gapT = 0;
    if (this.mode !== 'gap') return;
    if (!on) { this.mode = 'strap'; return; }
    const g = this.gap(p), was = this.flyT < this.flyFor;
    if (this.fly(dt, g.x, g.y)) { this.face = -p.facing; if (was) { host.moment?.(FIREFLIES_MOMENTS.gap); sound.playKnock(); } }
  }
  /** the gap beside his head: behind it, where nobody else sits */
  private gap(p: { x: number; y: number; facing: number }): { x: number; y: number } { return { x: p.x - p.facing * 30, y: p.y - 72 }; }

  /** he falls into the gray: back beside Flicker, where he called him, from no further than BACK_MOST */
  fallBack(x: number): { x: number; y: number } | null {
    // (one that floats comes to him instead: he is put back on the last root or bank he left, as at any gray)
    if (this.lanterns[this.seat]?.to !== undefined) return null;
    return this.back && this.seat >= 0 && Math.abs(x - this.back.x) <= BACK_MOST ? this.back : null;
  }
  /** put back: every firefly home, his floating lantern where it was, the lights as they are for him there */
  respawn(host: PieceHost) {
    this.wayT = 0;
    if (this.outAhead) this.rushed++;
    this.outAhead = false;
    this.kept = 0;
    for (const b of this.bunches) { b.x = b.row.x; b.home = b.armed = true; b.since = -1; b.k = 1; b.u.fill(1); }
    // (a floating one that Flicker sits in is at whatever he was put back on; any other at its start)
    for (const l of this.lanterns) l.x = (l.to !== undefined && this.lanterns[this.ember] === l ? this.callPlace(host, l, true) : null) ?? l.x0;
    this.held.held = 0;
    this.settled = 0;
    if (this.guide >= 0) { this.stop = this.aheadOf(host.player, this.guide); this.litStops[this.guide] = Math.min(this.litStops[this.guide], this.stop); this.flyTo('lead', this.guides[this.guide].stops[this.stop].x, this.guides[this.guide].stops[this.stop].y); }
    if (this.mode === 'gap') this.mode = 'strap';
    if (this.mode === 'come') this.mode = 'sit';
    for (const l of this.lanterns) if (l.lit) l.k = 1;
    this.driveLights(host);
  }
  /** before the first step (a stage's first picture): its lights as they stand */
  placed(host: PieceHost) { this.driveLights(host); }

  // ───────────── drawing
  /** the lights they cut in the dark, and how dark it may be at the most: how dark it is */
  veil(host: PieceHost, out: VeilLight[]): number | void {
    const v = host.view, x0 = v.x - 260, x1 = v.x + v.w + 260;
    for (const b of this.bunches) if (b.x > x0 && b.x < x1 && b.k > 0.02) out.push({ x: b.x, y: b.y, r: 90 + 80 * b.k, a: 0.9 * b.k, still: true });
    out.push({ x: this.fx, y: this.fy, r: (this.mode === 'sit' ? 190 : 120) + 60 * this.shine, still: this.mode === 'sit', ...(this.dim > 0 ? { a: 0.97 * (1 - this.dim) } : {}) });
    for (const l of this.lanterns) if (!l.lit && l.x > x0 && l.x < x1) out.push({ x: l.x, y: l.y, r: 74, a: 0.5 + 0.3 * this.lean, still: true });
    this.guides.forEach((g, i) => g.stops.forEach((q, k) => { if (k < this.litStops[i] && q.x > x0 && q.x < x1) out.push({ x: q.x, y: q.y, r: 130, a: 0.8, still: true }); }));
    if (this.settled > 0) out.push({ x: host.player.x, y: host.player.y - 45, r: 60 + 130 * this.settled, a: 0.95 * this.settled, still: true });
    if (this.night) return this.dark;
  }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x - 120, x1 = v.x + v.w + 120, t = this.t;
    if (layer === 'back') { for (const l of this.lanterns) if (l.to === undefined && l.x > x0 && l.x < x1) stampBug(ctx, 'cord', l.x, l.y - 46, 1, 1, 4); return; }
    if (layer === 'world') {
      for (const r of this.rows) for (const b of r.barsAt ?? []) if (b.x > x0 && b.x < x1) stampBug(ctx, 'rootBars', b.x, b.foot + 4, 1, 1, (b.foot + 4 - b.top) / 280);
      for (const l of this.lanterns) {
        if (l.x < x0 || l.x > x1) continue;
        const i = this.lanterns.indexOf(l), sway = Math.sin(t * 1.3 + l.x) * 1.5, bob = l.to !== undefined ? Math.sin(t * 2) * 2 : 0;
        if (l.to !== undefined) stampBug(ctx, 'boat', l.x, l.y + 52 + bob);
        const low = l.lit && l.to !== undefined ? this.dim * RUSH.dim : 0;
        if (low > 0) stampBug(ctx, 'pod', l.x + sway, l.y + bob);
        stampBug(ctx, l.lit ? 'podLit' : 'pod', l.x + sway, l.y + bob, 1, 1 - low);
        // (its ember answers him as he leans to it)
        if (!l.lit && i === this.leanTo) stampBug(ctx, 'podLit', l.x + sway, l.y + bob, 1, this.lean * (0.45 + 0.25 * Math.sin(t * 4.2)));
      }
      return;
    }
    // (over the dark: what glows. View px)
    ctx.save();
    ctx.translate(-v.x, -v.y);
    for (const l of this.lanterns) if (l.x > x0 && l.x < x1) stampBug(ctx, 'halo', l.x, l.y, 1.1 + (l.lit && l.to !== undefined ? 0.9 * this.shine : 0), l.lit ? 1 - (l.to !== undefined ? this.dim : 0) : this.lanterns[this.leanTo] === l ? 0.6 * this.lean : 0);
    // (leaning, he strains toward it: sparks run from him to the pod, one after another, brighter than anything else that floats)
    const to = this.lanterns[this.leanTo];
    if (to && this.lean > 0.05) for (let i = 0; i < 6; i++) { const u = ((i + t * 1.6) % 6) / 6, x = this.fx + (to.x - this.fx) * u, y = this.fy + (to.y - this.fy) * u - Math.sin(u * Math.PI) * 16; stampBug(ctx, 'fly', x, y, 0.95, this.lean * Math.min(1, u * 5, (1 - u) * 5)); }
    // his trail, while he is on his way anywhere
    if (this.mode !== 'sit' && this.mode !== 'gap') this.trail.forEach((q, i) => { const d = Math.hypot(q.x - this.fx, q.y - this.fy); if (d > 10) stampBug(ctx, 'fly', q.x, q.y, 0.85 - i * 0.08, (0.75 - i * 0.1) * Math.min(1, (d - 10) / 24)); });
    for (const b of this.bunches) if (b.x > x0 - 240 && b.x < x1 + 240) this.drawBunch(ctx, b, t);
    this.guides.forEach((g, i) => g.stops.forEach((q, k) => { if (k < this.litStops[i] && q.x > x0 && q.x < x1) { stampBug(ctx, 'halo', q.x, q.y, 0.6); for (let n = 0; n < 3; n++) stampBug(ctx, 'fly', q.x + Math.cos(t * 0.9 + n * 2.1) * 16, q.y + Math.sin(t * 1.3 + n * 2.1) * 10, 0.7); } }));
    this.drawSettle(ctx, host, t);
    // (he waits: Flicker shines for it, sparks going round him)
    if (this.shine > 0) for (let k = 0; k < 6; k++) { const w = t * 1.6 + k * 1.05; stampBug(ctx, 'fly', this.fx + Math.cos(w) * 58, this.fy + Math.sin(w) * 46, 0.9, this.shine); }
    if (this.fx > x0 && this.fx < x1) drawFlicker(ctx, this.fx, this.fy + (this.mode === 'sit' ? 0 : Math.sin(t * 5) * 2), this.face, this.mode === 'gap' ? 'happy' : this.mode === 'fly' || this.mode === 'lead' || this.lean > 0.3 ? 'lead' : 'glow', this.dim > 0.5 ? 0 : t, 1, 1 - this.dim * RUSH.dim);
    ctx.restore();
  }
  private drawBunch(ctx: CanvasRenderingContext2D, b: BunchRun, t: number) {
    const size = ballOf(b.row, this.easy);
    stampBug(ctx, 'halo', b.x, b.y, (size * 2.6) / 200, b.k);
    // (scattering: out quickly, then hanging about, waiting)
    const o = Math.min(1, b.at / 0.4), out = o * (2 - o);
    for (let i = 0; i < BUG.n; i++) {
      const a = t * 0.8 + (i * 6.283) / BUG.n, hx = Math.cos(a) * size * 0.55, hy = Math.sin(a * 1.3) * size * 0.45;
      const u = b.home ? 1 : b.u[i], wx = b.fx[i] * out + Math.sin(t * 1.7 + i) * 12, wy = b.fy[i] * out + Math.cos(t * 2.1 + i * 2) * 9;
      stampBug(ctx, 'fly', b.x + (b.home ? hx : hx * u + wx * (1 - u)), b.y + (b.home ? hy : hy * u + wy * (1 - u)), 1, 0.55 + 0.45 * u);
    }
  }
  /** all over him, but for the gap; until then they hang over the place */
  private drawSettle(ctx: CanvasRenderingContext2D, host: PieceHost, t: number) {
    const p = host.player, r = this.rows.find((q) => q.settle && p.x > q.settle.x0 - 500 && p.x < q.settle.x1 + 500)?.settle;
    if (!r) return;
    const g = this.gap(p), mid = Math.max(r.x0, Math.min(r.x1, p.x));
    for (let i = 0; i < SETTLE.n; i++) {
      const hx = mid + Math.sin(i * 2.4 + t * 0.21) * 210, hy = p.y - 170 - ((i * 37) % 90) + Math.sin(t * 0.9 + i) * 12;
      // (each its own place on him: spread over head, back and belly, none in the gap)
      const v = (i * 0.7549 + 0.13) % 1, w = ((i * 0.5698 + 0.41) % 1) * 2 - 1;
      let sx = p.x + w * (v > 0.62 ? 19 : 25), sy = p.y - 6 - v * 80;
      const dx = sx - g.x, dy = sy - g.y, d = Math.hypot(dx, dy) || 1;
      if (d < SETTLE.gap / 2 + 4) { sx = g.x + (dx / d) * (SETTLE.gap / 2 + 6); sy = g.y + (dy / d) * (SETTLE.gap / 2 + 6); }
      const u0 = Math.max(0, Math.min(1, (this.settled * 1.6 - ((i * 7) % SETTLE.n) / SETTLE.n) / 0.6)), u = u0 * u0 * (3 - 2 * u0);
      stampBug(ctx, u > 0.98 ? 'flySit' : 'fly', hx + (sx - hx) * u, hy + (sy - hy) * u, 0.8);
    }
  }
}

/** the stage's own rows; or, on one that lays none and has a line of Flicker's, he alone, on the strap (wayside.ts flickerSpeaks; never on a toy, which only borrows a stage's config) */
const seated = (stage: GeneratedStage): GeneratedStage | null => {
  if (stage.fireflies?.length) return stage;
  const { id, worldIndex: w, miniIndex: m } = stage.config;
  return id === `${w}-${m}` && flickerSpeaks(w, m) ? { ...stage, fireflies: [{ x0: 0, x1: Math.max(...stage.platforms.map((p) => p.x + p.width)) }] } : null;
};
export const FIREFLIES_PIECE: PieceKind = { id: 'fireflies', start: (stage, host) => { const s = seated(stage); return s && new FirefliesPiece(s, host.easy); } };
