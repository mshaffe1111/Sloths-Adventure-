/**
 * pieces/lampRoadPiece — THE LAMPS HE LIGHTS BY LETTING THE FIRE PAST HIM on the piece hook (lampRoad.ts has the rules; its coals are fireLine.ts's, run by `Fires`; ENG-W9FIRE). What is lit stays lit, a lost
 * life and all. It holds him at the end of the light (never a step into the dark), and paints the dark. It names no stage.
 */
import { emberDots, inEmber, paintPosts, paintLamp, paintStep, paintWick, wearEmber } from '../emberPaint.ts';
import { sound } from '../audio.ts';
import { drawEmber, drawGlow } from '../emberArt.ts';
import { catches, lightEnd, SHOW, showing, stepPlay, litAt, newStand, ROAD, standNow, staysLit, stepStand, type Did, type Lamp, type LampRoadRow, type LampStand, type StandRun } from '../lampRoad.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { Fires, type FireEvent } from './firePiece.ts';
import { drawLoosePetal } from '../chairArt.ts';
import { FIRE, fireAsks, fireSpeed, type Fire } from '../fireLine.ts';
import { drawHeroSprite } from '../heroSprite.ts';

export const ROAD_MOMENTS = { glow: 'road:glow', lamp: 'road:lamp', copies: 'road:copies', petal: 'road:petal', all: 'road:all' } as const;
const NOTES = [0, 4, 7, 9, 12, 14, 16, 19] as const;
/** AT THE END OF THE LIGHT, as one tries cold water: he lifts one foot, stretches it out low, and it is gone in the dark; he feels about with it; pulls it out, quick, and shudders; then the look over his shoulder. Till when (s), which of his
 *  painted kick's pictures (a leg out before him, the other stands), and how far he leans in (px) */
const DIP: ReadonlyArray<readonly [number, number, number]> = [[0.1, 0, 0], [0.22, 8, 3], [0.5, 7, 9], [0.6, 8, 8], [0.82, 7, 11], [0.92, 8, 9], [1.16, 7, 12], [1.22, 8, 2], [1.3, 0, -5]];
const EDGE = { out: DIP[DIP.length - 1][0], shudders: 0.3, look: 0.65, pictures: 10 } as const;
const DARK = '13, 11, 17', IRON = '#8b8a94', WICK = '#c8b28a';

/** the dark over the hills: black up to so high over the road (px), then softly thinner over so many more, and at last this dark (1: black): the far mountain sinks into it, with no line anywhere (the lead, 12-26) */
const HILLS = { low: 70, fades: 400, thin: 0.79 } as const;
/** the night of World 9 is a deep red-brown, no black: the hills go over into it without a seam (ART-W6); and it comes over so long a way (px) from the end of the light */
const NIGHT = '19, 7, 11', DEEPENS = 200;
/** how dark, `u` of the way down from where it is thinnest (0) to where it is black (1) */
const nightAt = (u: number): number => HILLS.thin + (1 - HILLS.thin) * u * u * (3 - 2 * u);
/** where the light goes over into the dark, across; and up to the hills: made once */
function softEdge(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'), W = (c.width = 56), H = (c.height = 48), g = c.getContext('2d'); if (!g) return null;
  const at = [[0, 0], [0.12, 0.14], [0.28, 0.54], [0.46, 0.82], [0.7, 0.95], [1, 1]] as const;
  for (let x = 0; x < W; x++) { const u = x / (W - 1), k = at.findIndex((q) => q[0] >= u) || 1, [a, b] = [at[k - 1], at[k]], dark = a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0]); for (let y = 0; y < H; y++) { g.fillStyle = `rgba(${NIGHT}, ${(dark * nightAt(y / (H - 1))).toFixed(3)})`; g.fillRect(x, y, 1, 1); } }
  return c;
}

export class LampRoadPiece implements StagePiece {
  readonly kind = 'lampRoad';
  readonly neverOnEasy = true as const;
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly runs: StandRun[];
  readonly fires: Fires;
  readonly log: Array<{ t: number; what: 'lamp' | 'under' | 'copies' | 'petal' | 'met' | 'glad' | 'open' | 'back' | 'edge'; stand: number }> = [];
  readonly heard: string[] = [];
  private t = 0;
  /** the floor he stood on last, and whether he stood the step before */
  private stood = NaN;
  private up = true;
  private low = false;
  private moves = -9;
  private waited = 0;
  /** the stands, one after the other, he was helped at; and is he at this one */
  private helped = 0;
  private easing = false;
  /** everything he did on the way while nothing flew, a hop or a duck, the last one last (the last twelve) */
  readonly did: Did[] = [];
  /** on the run: the coal that comes to meet him, by its row; and when each lantern was lit (-1: never) */
  private readonly met = new Map<Fire, number>();
  readonly meetLit: number[];
  private readonly sent: boolean[];
  /** the petals that have come up out of their bowls, on their way to him */
  private readonly petals: Array<{ x: number; y: number; t: number }> = [];
  /** when a coal last had him: thrown off his feet is no hop of his */
  private bumped = -9;
  /** where the light ends, as drawn (it runs on), and where it is running to */
  private shownEnd: number;
  /** a wick a coal went under sways (s left), by stand and lamp */
  private readonly sway = new Map<string, number>();
  private looks = 0;
  private keeps: { until: number; box: Parameters<PieceHost['frame']>[0] } | null = null;
  private looked = false;
  constructor(readonly row: LampRoadRow) {
    this.runs = row.stands.map(newStand); this.darkY = row.stands[0].floor; // (from the first picture on: one may be drawn before anything has moved)
    this.meetLit = (row.meets ?? []).map(() => -1); this.sent = this.meetLit.map(() => false);
    this.shownEnd = lightEnd(row, this.runs);
    this.fires = new Fires((q, what, host) => this.fire(q, what, host));
  }
  /** the stand he plays at now, or null */
  get now(): { s: LampStand; r: StandRun; i: number } | null { const i = standNow(this.runs); return i < 0 ? null : { s: this.row.stands[i], r: this.runs[i], i }; }
  get end(): number { return lightEnd(this.row, this.runs); }
  private say(name: string, play: () => void) { this.heard.push(name); play(); }

  private fire(q: Fire, what: FireEvent, host: PieceHost) {
    const n = this.now;
    if (what === 'glow') { host.moment?.(ROAD_MOMENTS.glow); return; }
    if (what === 'touch') this.bumped = this.t;
    if (!n || this.met.has(q)) return;
    if (what === 'end') n.r.wasted++;
    if (what === 'touch') { n.r.hits++; this.bumped = this.t; return; }
    if (what === 'past') n.r.turn++;
  }
  /** has it come to a wick */
  private wicks(host: PieceHost) {
    const n = this.now;
    if (!n || n.s.on) return;
    for (const q of this.fires.list) if (q.phase === 'fly') for (const [k, l] of n.s.lamps.entries()) {
      const key = `${n.i}:${k}`;
      if (this.met.has(q) || n.r.lit[k] >= 0 || q.x > l.x || q.x < l.x - 40) continue;
      if (!catches(l, n.s.floor, q.spec) && !q.spec.leaps) { if (!(this.sway.get(key)! > 0)) { this.sway.set(key, 1.1); n.r.under = true; n.r.next = Math.max(n.r.next, this.t + ROAD.climb); this.log.push({ t: host.t, what: 'under', stand: n.i }); } continue; }
      n.r.lit[k] = this.t; n.r.wasted = 0; q.phase = 'gone';
      const lit = this.runs.reduce((m, r) => m + r.lit.filter((a) => a >= 0).length, 0);
      this.fires.sparks.burst(l.x, q.y, 9, 150);
      this.say('lamp', () => sound.playRoadStep(NOTES[(lit - 1) % NOTES.length]));
      this.log.push({ t: host.t, what: 'lamp', stand: n.i });
      host.moment?.(ROAD_MOMENTS.lamp);
      if (l.petal) { this.petals.push({ x: l.x, y: n.s.floor - l.up - 10, t: -ROAD.burns }); n.r.next = Math.max(n.r.next, this.t + ROAD.climb); this.log.push({ t: host.t, what: 'petal', stand: n.i }); host.moment?.(ROAD_MOMENTS.petal); }
      break;
    }
    // (the last one has caught: whatever is still in the air goes out; the light goes on once it has burnt up into its bowl, and he has seen it)
    const last = litAt(n.s, n.r);
    if (last < 0) return;
    if (this.t - last < staysLit(n.s)) { this.douse(); return; }
    this.opens(n, host);
  }
  private douse() { for (const q of this.fires.list) if (q.phase !== 'gone') { if (q.phase === 'fly') this.fires.sparks.burst(q.x, q.y, 6, 90); q.phase = 'gone'; } }
  private opens(n: { r: StandRun; i: number }, host: PieceHost) {
    n.r.done = true; if (!this.row.stands[n.i].on) { this.helped = this.easing ? this.helped + 1 : 0; this.easing = false; }
    this.douse();
    this.log.push({ t: host.t, what: 'open', stand: n.i });
    this.say('open', () => sound.playPuzzle('chime'));
    if (standNow(this.runs) < 0) host.moment?.(ROAD_MOMENTS.all);
  }

  step(dt: number, host: PieceHost) {
    this.t += dt;
    const p = host.player, n = this.now;
    for (const [k, v] of this.sway) this.sway.set(k, Math.max(0, v - dt));
    const hopped = this.up && !p.grounded && p.vy < -100 && this.t - this.bumped > 0.5;
    this.up = p.grounded;
    const ducked = !!p.ducking && !this.low && p.grounded;
    this.low = !!p.ducking;
    const act = hopped ? 'low' as const : ducked ? 'high' as const : null;
    // (what he does while one is in the air is his answer to it, no tune of his: SCOUT-W7, 12-26)
    if (act && p.x > this.row.stands[0].x0 && !this.fires.list.length) { this.did.push({ kind: act, t: this.t }); if (this.did.length > 12) this.did.shift(); }
    // (up on something: a breath, before one comes at his head there)
    if (p.grounded) { if (n && p.y < this.stood - 20) n.r.next = Math.max(n.r.next, this.t + ROAD.breath); this.stood = p.y; }
    if (n?.s.shows && p.x >= n.s.x0 && litAt(n.s, n.r) < 0) this.together(n, act, host);
    else if (n && p.x >= n.s.x0 && !n.s.on && litAt(n.s, n.r) < 0) {
      // (one that has gone by him is on its way to the lamp: the next may come)
      // (but never one too many: those on their way may light all that is left, and a late one would come after him down the road)
      // (he is on his way up to the wick that hangs high: the dark waits till he stands)
      if (this.fires.list.length) this.waited = 0;
      else if (n.s.lamps.some((l, k) => l.wick > 0 && n.r.lit[k] < 0) && this.waited < 1.5 && n.r.next <= this.t + dt) {
        if (!p.grounded || Math.abs(p.vx) > 60) this.moves = this.t;
        if (this.t - this.moves < 0.3) { n.r.next = this.t + dt * 1.5; this.waited += dt; }
      }
      const s = n.s, cold = s.lamps.filter((l, k) => !l.petal && n.r.lit[k] < 0), sure = this.fires.list.filter((q) => q.past && cold.some((l) => q.x > l.x && catches(l, s.floor, q.spec))).length;
      // (a wick that hangs high: the next one waits till this one has shown him that it goes by under it. Else it is on its way at his legs while he gets up on the stone)
      const high = cold.some((l) => l.wick > 0), flying = this.fires.list.filter((q) => high || !q.past).length + (sure >= cold.length ? 1 : 0), had = n.r.acts.length, asked = n.r.queue.length, kind = stepStand(n.s, n.r, this.t, flying, act, this.did, host.easy);
      // (the light has seen him: a note, high for a hop, low for a duck)
      if (n.r.acts.length > had) { const hop = n.r.acts.at(-1)!.kind === 'low'; this.say('copies', () => sound.playRoadStep(hop ? 12 : 3)); }
      if (n.r.queue.length > asked) { this.log.push({ t: host.t, what: 'copies', stand: n.i }); host.moment?.(ROAD_MOMENTS.copies); }
      if (kind) {
        // (at the height of what he stands on: that is his to choose. Not from a floor the coal would run into)
        const far = host.view.h > host.view.w ? ROAD.near : ROAD.far, y = Number.isFinite(this.stood) && Math.abs(this.stood - n.s.floor) < 260 ? Math.min(this.stood, n.s.floor) : n.s.floor;
        const less = this.helped >= ROAD.tired ? 1 : 0, leaps = n.r.hits >= ROAD.lets - less + (n.s.teach ? 1 : 0) || n.r.wasted >= ROAD.idle - less; this.easing ||= leaps;
        this.fires.send({ kind, y, side: 1, from: this.end + far, ...(far < ROAD.far ? { wait: (ROAD.far - far) / fireSpeed({ speed: ROAD.speed }, host.easy) } : {}), to: Math.min(p.x, ...n.s.lamps.filter((_, k) => n.r.lit[k] < 0).map((l) => l.x)) - 200, speed: ROAD.speed, ...(n.s.teach ? { teach: true as const } : {}), ...(leaps ? { leaps: true as const } : n.r.hits >= ROAD.kind ? { soft: true as const } : {}) }, host);
      }
    }
    if (n?.s.on && host.had?.(n.s.on)) this.opens(n, host);
    this.onTheRun(host);
    if (n?.s.shows) { const lit = litAt(n.s, n.r) >= 0, to = lit ? SHOW.off : Math.max(p.x + SHOW.near - this.end, 34 - SHOW.dares * n.r.play.round); this.out += Math.max(-150 * dt, Math.min((lit ? 520 : 150) * dt, to - this.out)); } else this.out = 60;
    // (the picture stands still on the place: the lamps behind him, the dark before him, as far in as they come from; and at last on all of its lamps together, burning. `wide`: it never opens for a landing over there in the dark)
    if (n && !n.s.on && p.x > n.s.x0 - 30 && p.x < n.s.edge + 20) {
      const s = n.s, left = Math.min(s.x0, ...s.lamps.map((l) => l.x)) - 24, all = s.lamps.length > 2 && litAt(s, n.r) >= 0, x1 = all ? Math.max(p.x + 60, left + 420) : this.end + (s.copies || s.shows ? ROAD.near + 52 : ROAD.near + 40);
      this.keeps = { until: this.t + ROAD.stays, box: { x0: all ? left : Math.max(x1 - 590, left), x1, y0: s.floor - Math.max(...s.lamps.map((l) => l.up)) - 50, y1: s.floor + 70, still: 'both', wide: 1.35 } };
    }
    // (the light has gone on: the picture stays a moment on the lamp that burns now)
    if (this.keeps && this.t < this.keeps.until) host.frame(this.keeps.box);
    for (let i = this.petals.length - 1; i >= 0; i--) { const q = this.petals[i], tx = p.x, ty = p.y - 46; if ((q.t += dt) < 0) continue; const k = Math.min(1, dt * (2 + q.t * 9)); q.x += (tx - q.x) * k; q.y += (ty - q.y) * k - (q.t < 0.25 ? 260 * dt : 0); if (q.t > 0.4 && Math.hypot(tx - q.x, ty - q.y) < 26) { host.petal?.(q.x, q.y); this.petals.splice(i, 1); } }
    { const y = (n ?? { s: this.row.stands[this.row.stands.length - 1] }).s.floor; this.darkY += (y - this.darkY) * Math.min(1, dt * 3); }
    this.fires.step(dt, host);
    this.atEdge(dt, host);
    this.wicks(host);
    const to = this.end;
    if (this.shownEnd < to) this.shownEnd = Math.min(to, this.shownEnd + Math.max(500, (to - this.shownEnd) / ROAD.opens) * dt);
    this.looks = Math.max(0, this.looks - dt);
    if (this.row.back !== undefined && !this.looked && standNow(this.runs) < 0 && p.x > this.row.back && p.grounded) { this.looked = true; this.looks = 1; p.vx = 0; p.facing = -1; this.log.push({ t: host.t, what: 'back', stand: -1 }); }
  }
  /** THE LIGHT GOES FIRST, and he does it after it (stepPlay). He has it: it is glad, and throws him one, over his head, straight into the lamp */
  private together(n: { s: LampStand; r: StandRun; i: number }, act: 'low' | 'high' | null, host: PieceHost) {
    const q = n.r.play, seq = n.s.shows![Math.min(q.round, n.s.shows!.length - 1)], ev = stepPlay(n.s, q, this.t, act, n.r.lit.filter((a) => a >= 0 && this.t - a > ROAD.burns).length > q.round), note = (kind: 'low' | 'high') => sound.playRoadStep(kind === 'low' ? 12 : 3);
    if (ev === 'shows') { const k = showing(q, seq, this.t)?.k ?? 0; this.say('shows', () => note(seq[k])); }
    else if (ev === 'right') this.say('right', () => note(act!));
    else if (ev === 'glad') { this.say('glad', () => sound.playRoadStep(19)); this.fires.sparks.burst(this.end + this.out, n.s.floor - 60, 14, 190); this.log.push({ t: host.t, what: 'glad', stand: n.i }); }
    else if (ev === 'throws') { const c = this.fires.send({ kind: 'low', y: n.s.floor, side: 1, from: this.end + this.out + 10, to: Math.min(...n.s.lamps.map((l) => l.x)) - 260, speed: SHOW.pace, leaps: true }, host); c.phase = 'fly'; c.t = 0; }
  }
  /** they come to meet him; the lantern of one he has let by burns, and its petal flies after him */
  private onTheRun(host: PieceHost) {
    this.row.meets?.forEach((m, i) => {
      if (this.sent[i] || host.player.x < m.at || host.player.x > m.at + 200) return;
      this.sent[i] = true;
      this.met.set(this.fires.send({ kind: m.kind, y: m.floor, side: 1, from: m.at + ROAD.ahead, to: m.lamp.x - 90, speed: ROAD.meets, teach: true /* one that has him costs him the lantern, never a heart */ }, host), i);
    });
    for (const [q, i] of this.met) {
      const m = this.row.meets![i];
      if (q.phase === 'gone') { this.met.delete(q); continue; }
      if (q.phase !== 'fly' || q.x > m.lamp.x || !catches(m.lamp, m.floor, q.spec)) continue;
      this.meetLit[i] = this.t; q.phase = 'gone'; this.met.delete(q);
      this.fires.sparks.burst(m.lamp.x, q.y, 8, 150);
      this.say('lamp', () => sound.playRoadStep(NOTES[(i * 2) % NOTES.length]));
      this.log.push({ t: host.t, what: 'met', stand: i });
      this.petals.push({ x: m.lamp.x, y: m.floor - m.lamp.up - 10, t: -ROAD.burns / 2 });
    }
  }
  /** he looks back, once */
  stops(): boolean { return this.looks > 0; }
  /** AT THE END OF THE LIGHT he does not stand as at a wall: he tries the dark with a foot (DIP), and looks over his shoulder; the next times only the look. Only how he is DRAWN: a thumb that wants anything else has him
   *  at once, and so has a coal that is near */
  private atEdge(dt: number, host: PieceHost) {
    const p = host.player, ask = fireAsks(this.fires.list, this.fires.body(host), 0.9), free = p.grounded && !p.ducking && !p.punching && !p.kicking && !ask;
    this.shy += ((this.edge.t >= 0.1 && this.edge.t < EDGE.out ? 1 : 0) - this.shy) * Math.min(1, dt * 7);
    if (!free || !this.now) { this.edge.t = -1; return; }
    const pushes = host.steer === 1 && Math.abs(p.x - (this.end - ROAD.hold)) < 1.5;
    if (pushes) this.edge.pushed += dt; else if (host.steer) { this.edge.pushed = 0; this.edge.t = -1; this.edge.done = false; }
    if (this.edge.t < 0 && pushes && this.edge.pushed > 0.1 && !this.edge.done) { this.edge.t = this.edge.seen ? EDGE.out + EDGE.shudders : 0; this.edge.done = this.edge.seen = true; this.log.push({ t: host.t, what: 'edge', stand: this.now.i }); }
    if (this.edge.t >= 0 && (this.edge.t += dt) > EDGE.out + EDGE.shudders + EDGE.look) this.edge.t = -1;
  }
  /** 0 to 1: how far the light in the dark has drawn back from his foot */
  private shy = 0;
  /** where the light is that goes first, past the light's end (px) */
  private out = 60;
  private readonly edge = { t: -1, pushed: 0, seen: false, done: false };
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    const u = this.edge.t, p = host.player;
    if (u < 0) return false;
    if (u >= EDGE.out + EDGE.shudders) return drawHeroSprite(ctx, { ...p, facing: -1 }, host.t);
    if (u >= EDGE.out) return drawHeroSprite(ctx, { ...p, vx: 0, facing: 1, x: p.x - 4 + 2.4 * Math.sin(u * 85) * (1 - (u - EDGE.out) / EDGE.shudders) }, host.t);
    const [, picture, lean] = DIP.find((q) => u < q[0])!;
    return drawHeroSprite(ctx, { ...p, vx: 0, facing: 1, x: p.x + lean, attackMove: 'kick', attackU: (picture + 0.5) / EDGE.pictures }, host.t);
  }
  /** where the light ends he stops: never a step into what he cannot see */
  rock(host: PieceHost) { const p = host.player, e = this.end - ROAD.hold; if (this.now && p.x > e && p.x < e + 200) { p.x = e; if (p.vx > 0) p.vx = 0; } }
  ducksHim(): boolean { return this.fires.down; }
  hurts() { return this.fires.hurts(); }
  guideDangers(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) { this.fires.guideDangers(out); }
  respawn() { this.fires.clear(); this.met.clear(); this.meetLit.forEach((a, i) => { this.sent[i] = a >= 0; }); this.up = true; this.stood = NaN; const n = this.now; if (n) { this.keeps = null; Object.assign(n.r.play, { i: 0, phase: 'shows', t: -1, thrown: false }); n.r.since = -1; n.r.acts.length = n.r.queue.length = 0; } }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, x1 = v.x + v.w, y1 = v.y + v.h; if (inEmber()) emberDots(ctx.getTransform().a);
    if (layer === 'world') {
      const last = this.lastLit();
      if (inEmber()) { ctx.fillStyle = `rgba(16, 6, 14, ${(0.5 - 0.24 * last).toFixed(3)})`; ctx.fillRect(v.x - 20, v.y - 20, v.w + 40, v.h + 40); } // (the night lies over the wood and the road; the lamps take it off again, and the last one most of it)
      this.row.stands.forEach((s, i) => {
        const next = this.row.stands[i + 1]?.edge ?? this.row.end, a = Math.min(...s.lamps.map((l) => l.x), s.x0) - 300;
        if (next < v.x || a > x1) return;
        const on = s.on && inEmber() ? last : s.lamps.reduce((m, _, k) => m + this.burn(i, k), 0) / Math.max(1, s.lamps.length);
        if (on > 0) if (inEmber()) this.pool(ctx, i, s, next, on, host); else this.cone(ctx, i, s, next, on, host);
        s.lamps.forEach((l, k) => { if (l.x > this.shownEnd + 70) return; this.lamp(ctx, l, s, i, k, host.t); if (l.petal && this.burn(i, k) < 1) drawLoosePetal(ctx, l.x, s.floor - l.up - 9, host.t); });
      });
      this.row.meets?.forEach((m, i) => { if (m.lamp.x < v.x - 160 || m.lamp.x > Math.min(x1 + 60, this.shownEnd + 70)) return; const a = this.meetLit[i], u = a < 0 ? 0 : Math.min(1, (this.t - a) / ROAD.burns); this.lampAt(ctx, m.lamp, m.floor, u, 0, i, 0, 1, host.t); if (u < 0.5) drawLoosePetal(ctx, m.lamp.x, m.floor - m.lamp.up - 9, host.t); });
      if (this.row.mat) this.mat(ctx, this.row.mat, last);
      this.fires.drawUnder(ctx, host);
      return;
    }
    const e = this.shownEnd;
    if (e < x1 && (this.now || e < this.row.end)) {
      if (inEmber()) this.night(ctx, e, v, this.darkY);
      else {
        for (let k = 0; k < 5; k++) { ctx.fillStyle = `rgba(${DARK}, ${0.17 + k * 0.17})`; ctx.fillRect(e + k * 16, v.y - 20, 16, v.h + 40); }
        ctx.fillStyle = `rgb(${DARK})`; ctx.fillRect(e + 80, v.y - 20, Math.max(0, x1 - e), y1 - v.y + 40);
      }
    }
    // (they do what he did: a light rests in the dark and does it with him; and what he did hangs there, low or high, till it comes)
    const n = this.now;
    if (n?.s.copies && host.player.x >= n.s.x0 && litAt(n.s, n.r) < 0) {
      const coming = n.r.queue.length > 0, q = coming ? n.r.queue : n.r.acts, last = n.r.acts.at(-1), u = last && !coming ? (this.t - last.t - ROAD.echo) / ROAD.hop : 9, on = u >= 0 && u < 1 ? Math.sin(u * Math.PI) : 0, hop = last?.kind === 'low', x = this.end + 40, step = Math.min(30, 92 / Math.max(1, n.s.lamps.length - 1));
      q.forEach((a, k) => { if (coming || this.t - a.t > ROAD.echo + ROAD.hop) { const y = a.kind === 'low' ? n.s.floor - FIRE.r : n.s.floor - FIRE.high; drawGlow(ctx, x + 40 + k * step, y, 15, 0.8); drawEmber(ctx, x + 40 + k * step, y, 6, 0, 0, host.t + k, 1); } });
      if (!coming && !this.fires.list.length) { ctx.save(); ctx.translate(x - 6 + 62 * this.shy, n.s.floor - 30 - (hop ? on * 70 : on * -14)); ctx.scale(1 + (hop ? 0 : 0.5 * on), 1 - (hop ? 0 : 0.5 * on)); drawGlow(ctx, 0, 0, 34 + 10 * on - 10 * this.shy, 0.6 + 0.4 * on); ctx.restore(); }
    }
    // (it goes first: it hops, it ducks, and looks whether he does it too; glad, it hops and hops)
    if (n?.s.shows && host.player.x >= n.s.x0 - 60) {
      const q = n.r.play, seq = n.s.shows[Math.min(q.round, n.s.shows.length - 1)], at = showing(q, seq, this.t), glad = q.phase === 'glad', g = this.t - q.t, on = at ? Math.sin(at.u * Math.PI) : 0, hop = at ? seq[at.k] === 'low' : true, up = glad && !q.thrown ? 26 + 34 * Math.abs(Math.sin(g * 13)) : hop ? on * 74 : on * -14, flat = hop ? 0 : 0.55 * on, x = this.end + this.out + 62 * this.shy + (glad && !q.thrown ? 12 * Math.sin(g * 21) : 0);
      ctx.save(); ctx.translate(x, n.s.floor - 30 - up); ctx.scale(1 + flat, 1 - flat); drawGlow(ctx, 0, 0, 36 + 12 * on + (glad ? 10 : 0) - 10 * this.shy, q.phase === 'waits' ? 0.72 + 0.12 * Math.sin(this.t * 7) : 0.72 + 0.28 * Math.max(on, glad ? 1 : 0)); drawEmber(ctx, 0, 0, 11, 0, 0, host.t, 0.6 + 0.4 * on); ctx.restore();
    }
    for (const q of this.petals) if (q.t >= 0) drawLoosePetal(ctx, q.x, q.y, host.t);
    this.fires.drawOver(ctx, host);
  }
  /** 0 to 1: how far the light of the last lamp has run down the road to the door */
  private lastLit(): number { const s = this.row.stands.at(-1); return s && this.runs[this.runs.length - 1].done ? Math.max(0, Math.min(1, (this.shownEnd - s.edge) / Math.max(1, this.row.end - s.edge))) : 0; }
  /** 0 to 1: how far a lamp's wick has burnt up into its bowl */
  private burn(i: number, k: number): number { const a = this.runs[i].lit[k]; return a < 0 ? 0 : Math.min(1, (this.t - a) / ROAD.burns); }
  /** the light of a stand's lamps, forward over him and on to where the road goes: one soft beam that lies on the ground as the ground lies (shaped once), weaker the further it goes */
  private readonly beams = new Map<number, { path: Path2D; x0: number; x1: number }>();
  /** in paint the light has no edge anywhere: soft pools one beside the other along the road, as high as the road lies there, weaker the further from the lamp. Where they lie is found once */
  /**
   * THE DARK HAS HILLS (the lead, 12-26): in paint it is not quite black high up: what stands far off in the picture there, World 9's own night, shows through, faint, never as light as the road he stands on. Low, where the
   * coals come from and what waits for him stands, it is black. `floor`: the road he is on
   */
  private night(ctx: CanvasRenderingContext2D, e: number, v: PieceHost['view'], floor: number) {
    const y0 = v.y - 20, y1 = v.y + v.h + 20, low = floor - HILLS.low, high = low - HILLS.fades, m = ctx.getTransform(), x = (Math.round(m.a * (e - 30 + DEEPENS) + m.e) - m.e) / m.a /* on a dot of the screen: no hairline where the two meet */, across = x - e + 30, w = v.x + v.w + 20 - x;
    this.soft ??= softEdge();
    if (this.soft) {
      const [W, H] = [this.soft.width, this.soft.height];
      ctx.drawImage(this.soft, 0, 0, W, 1, e - 30, y0, across, Math.max(0, high - y0)); ctx.drawImage(this.soft, 0, 0, W, H, e - 30, high, across, low - high); ctx.drawImage(this.soft, 0, H - 1, W, 1, e - 30, low, across, Math.max(0, y1 - low));
    }
    if (w > 0) {
      const g = ctx.createLinearGradient(0, high, 0, low); for (let k = 0; k <= 8; k++) g.addColorStop(k / 8, `rgba(${NIGHT}, ${nightAt(k / 8).toFixed(3)})`);
      ctx.fillStyle = g; ctx.fillRect(x, y0, w, y1 - y0);
    }
    paintPosts(ctx, e, v.x + v.w + 20, this.ahead());
  }
  private soft: HTMLCanvasElement | null = null;
  /** the lamps further on, as they stand: their outlines in the night say that there is more road */
  private ahead(): Array<{ x: number; y: number; floor: number }> { return (this.posts ??= this.row.stands.flatMap((s) => [...s.lamps].reverse().map((l) => ({ x: l.x, y: s.floor - l.up, floor: s.floor })).sort((a, b) => a.x - b.x))); }
  private posts?: Array<{ x: number; y: number; floor: number }>;
  /** the road the dark lies on now, as drawn (it glides from one height to the next) */
  private darkY: number;
  private readonly pools = new Map<number, Array<{ x: number; y: number; r: number; k: number }>>();
  private pool(ctx: CanvasRenderingContext2D, i: number, s: LampStand, next: number, on: number, host: PieceHost) {
    let q = this.pools.get(i);
    if (!q) {
      const l = s.lamps.length ? s.lamps.reduce((a, b) => (b.up > a.up ? b : a)) : { x: s.edge - 90, up: 205 }, long = Math.max(200, next - l.x), n = Math.max(2, Math.round(long / 150)), ground = (x: number) => host.platforms.reduce((m, p) => (!p.broken && p.height > 100 && x >= p.x && x < p.x + p.width ? Math.min(m, p.y) : m), Infinity);
      q = [{ x: l.x + 20, y: s.floor - l.up * 0.55, r: l.up * 1.15, k: 0.62 }];
      for (let k = 0; k < n; k++) { const x = l.x + 60 + (long * (k + 0.35)) / n, g = ground(x); q.push({ x, y: (g < Infinity ? g : s.floor) - 34, r: 176, k: 0.60 - 0.30 * (k / n) }); }
      this.pools.set(i, q);
    }
    const v = host.view; for (const o of q) if (o.x + o.r * 1.3 > v.x && o.x - o.r * 1.3 < v.x + v.w) drawGlow(ctx, o.x, o.y, o.r, o.k * on);
  }
  private cone(ctx: CanvasRenderingContext2D, i: number, s: LampStand, next: number, on: number, host: PieceHost) {
    let q = this.beams.get(i);
    if (!q) {
      const l = s.lamps.reduce((a, b) => (b.up > a.up ? b : a)), y = s.floor - l.up, x0 = l.x - 70, x1 = next + 20, path = new Path2D(), ground = (x: number) => host.platforms.reduce((m, p) => (!p.broken && x >= p.x && x < p.x + p.width ? Math.min(m, p.y) : m), s.floor + 420);
      path.moveTo(l.x, y - 14); path.lineTo(x1, s.floor - 170);
      let was = ground(x1); path.lineTo(x1, was);
      for (let x = x1 - 5; x >= x0; x -= 5) { const g = ground(x); if (g !== was) { path.lineTo(x + 5, was); path.lineTo(x + 5, g); was = g; } }
      path.lineTo(x0, was); path.closePath();
      this.beams.set(i, (q = { path, x0, x1 }));
    }
    const g = ctx.createLinearGradient(q.x0, 0, q.x1, 0);
    g.addColorStop(0, `rgba(255, 214, 150, ${(0.3 * on).toFixed(3)})`); g.addColorStop(0.7, `rgba(255, 214, 150, ${(0.13 * on).toFixed(3)})`); g.addColorStop(1, 'rgba(255, 214, 150, 0)');
    ctx.fillStyle = g; ctx.fill(q.path);
  }
  private lamp(ctx: CanvasRenderingContext2D, l: Lamp, s: LampStand, i: number, k: number, t: number) { this.lampAt(ctx, l, s.floor, this.burn(i, k), this.sway.get(`${i}:${k}`) ?? 0, i, k, s.lamps.length, t); }
  /** `u`: how far its wick has burnt; `sw`: it sways (s left); `many`: so many stand together */
  private lampAt(ctx: CanvasRenderingContext2D, l: Lamp, floor: number, u: number, sw: number, i: number, k: number, many: number, t: number) {
    const paint = inEmber(), y = floor - l.up, end = floor - l.wick - 4;
    if (paint) { if (u >= 1) drawGlow(ctx, l.x, y - 14, 96 + 5 * Math.sin(t * 6 + i), 1.9 / (1 + many)); paintLamp(ctx, l.x, y, floor, 50, u >= 1 ? 1 : 0, t); } else {ctx.fillStyle = IRON; ctx.fillRect(l.x - 4, y + 10, 8, l.up - 10); ctx.fillRect(l.x - 17, floor - 7, 34, 7); }
    // the wick: a rope beside the pole, a knot at its end
    const x = l.x + 15, dx = sw > 0 ? Math.sin(sw * 13) * 13 * sw : 0;
    if (u < 1) {
      const from = u > 0 ? end + (y + 14 - end) * u : end;
      if (paint) { paintWick(ctx, x + 6, y + 6, from, dx, u > 0); if (u > 0) drawEmber(ctx, x + 6, from, 9, 0, 0, t, 1); return; }
      ctx.strokeStyle = WICK; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y + 12); ctx.quadraticCurveTo(x, (y + from) / 2, x + dx, from); ctx.stroke();
      if (u > 0) drawEmber(ctx, x, from, 9, 0, 0, t, 1); else { ctx.fillStyle = WICK; ctx.beginPath(); ctx.arc(x + dx, from, 7, 0, 7); ctx.fill(); }
    } else if (!paint) { drawGlow(ctx, l.x, y - 6, 74 + 4 * Math.sin(t * 6 + i), 0.9); drawEmber(ctx, l.x, y - 4, 12, 0, 0, t + k, 1); }
    if (paint) return;
    ctx.fillStyle = IRON; ctx.beginPath(); ctx.moveTo(l.x - 24, y); ctx.lineTo(l.x + 24, y); ctx.lineTo(l.x + 13, y + 17); ctx.lineTo(l.x - 13, y + 17); ctx.closePath(); ctx.fill();
  }
  private mat(ctx: CanvasRenderingContext2D, m: { x: number; floor: number }, /** how far the last light has come */ last: number) {
    // (what it says is read when the light comes to it, not before)
    if (inEmber()) { ctx.globalAlpha = 0.12 + 0.88 * Math.min(1, last * 2); paintStep(ctx, m.x, m.floor); ctx.globalAlpha = 1; return; }
    ctx.fillStyle = '#9c7f58'; ctx.fillRect(m.x - 66, m.floor - 5, 132, 9);
    ctx.fillStyle = '#b49a72'; ctx.fillRect(m.x - 62, m.floor + 18, 124, 48);
    ctx.fillStyle = '#2b2320'; ctx.textAlign = 'center'; ctx.font = '800 21px Outfit, sans-serif'; ctx.fillText('WELCOME', m.x, m.floor + 40); ctx.font = '700 11px Outfit, sans-serif'; ctx.fillText('GO AWAY', m.x, m.floor + 57); ctx.textAlign = 'start';
  }
}
export const LAMP_ROAD_PIECE: PieceKind = { id: 'lampRoad', start: (stage) => (stage.lampRoad ? wearEmber(!stage.gray) : 0, stage.lampRoad ? new LampRoadPiece(stage.lampRoad) : null) };
