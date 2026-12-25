/**
 * pieces/lampRoadPiece — THE LAMPS HE LIGHTS BY LETTING THE FIRE PAST HIM on the piece hook (lampRoad.ts has the rules; its coals are fireLine.ts's, run by `Fires`; ENG-W9FIRE). What is lit stays lit, a lost
 * life and all. It holds him at the end of the light (never a step into the dark), and paints the dark. It names no stage.
 */
import { inEmber, paintLamp, paintNight, paintStep, paintWick, wearEmber } from '../emberPaint.ts';
import { sound } from '../audio.ts';
import { drawEmber, drawGlow } from '../emberArt.ts';
import { catches, lightEnd, newStand, ROAD, standNow, stepStand, type Lamp, type LampRoadRow, type LampStand, type StandRun } from '../lampRoad.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { Fires, type FireEvent } from './firePiece.ts';
import { fireAsks, type Fire } from '../fireLine.ts';
import { drawHeroSprite } from '../heroSprite.ts';

export const ROAD_MOMENTS = { glow: 'road:glow', lamp: 'road:lamp', two: 'road:two', all: 'road:all' } as const;
const NOTES = [0, 4, 7, 9, 12, 14, 16, 19] as const;
/** at the end of the light (s): a foot into the dark, back out of it by then, and the look over his shoulder; how far the foot goes in (px) */
const EDGE = { foot: 0.28, back: 0.95, look: 0.6, reach: 22 } as const;
const DARK = '13, 11, 17', IRON = '#8b8a94', WICK = '#c8b28a';

export class LampRoadPiece implements StagePiece {
  readonly kind = 'lampRoad';
  readonly neverOnEasy = true as const;
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly runs: StandRun[];
  readonly fires: Fires;
  readonly log: Array<{ t: number; what: 'lamp' | 'under' | 'two' | 'open' | 'back' | 'edge'; stand: number }> = [];
  readonly heard: string[] = [];
  private t = 0;
  /** the floor he stood on last, and whether he stood the step before */
  private stood = NaN;
  private up = true;
  /** when a coal last had him: thrown off his feet is no hop of his */
  private bumped = -9;
  /** where the light ends, as drawn (it runs on), and where it is running to */
  private shownEnd: number;
  /** a wick a coal went under sways (s left), by stand and lamp */
  private readonly sway = new Map<string, number>();
  private looks = 0;
  private looked = false;
  constructor(readonly row: LampRoadRow) {
    this.runs = row.stands.map(newStand);
    this.shownEnd = lightEnd(row, this.runs);
    this.fires = new Fires((q, what, host) => this.fire(q, what, host));
  }
  /** the stand he plays at now, or null */
  get now(): { s: LampStand; r: StandRun; i: number } | null { const i = standNow(this.runs); return i < 0 ? null : { s: this.row.stands[i], r: this.runs[i], i }; }
  get end(): number { return lightEnd(this.row, this.runs); }
  private say(name: string, play: () => void) { this.heard.push(name); play(); }

  private fire(_q: Fire, what: FireEvent, host: PieceHost) {
    const n = this.now;
    if (what === 'glow') { host.moment?.(ROAD_MOMENTS.glow); return; }
    if (!n) return;
    if (what === 'touch') { n.r.hits++; this.bumped = this.t; return; }
    if (what === 'past') n.r.turn++;
  }
  /** has it come to a wick */
  private wicks(host: PieceHost) {
    const n = this.now;
    if (!n || n.s.on) return;
    for (const q of this.fires.list) if (q.phase === 'fly') for (const [k, l] of n.s.lamps.entries()) {
      const key = `${n.i}:${k}`;
      if (n.r.lit[k] >= 0 || q.x > l.x || q.x < l.x - 40) continue;
      if (!catches(l, n.s.floor, q.spec) && !q.spec.leaps) { if (!(this.sway.get(key)! > 0)) { this.sway.set(key, 1.1); n.r.under = true; this.log.push({ t: host.t, what: 'under', stand: n.i }); } continue; }
      n.r.lit[k] = this.t; q.phase = 'gone';
      const lit = this.runs.reduce((m, r) => m + r.lit.filter((a) => a >= 0).length, 0);
      this.fires.sparks.burst(l.x, q.y, 9, 150);
      this.say('lamp', () => sound.playRoadStep(NOTES[(lit - 1) % NOTES.length]));
      this.log.push({ t: host.t, what: 'lamp', stand: n.i });
      host.moment?.(ROAD_MOMENTS.lamp);
      break;
    }
    if (n.r.lit.every((a) => a >= 0)) this.opens(n, host);
  }
  private opens(n: { r: StandRun; i: number }, host: PieceHost) {
    n.r.done = true;
    // (whatever is still in the air goes out: its lamp is lit)
    for (const q of this.fires.list) if (q.phase !== 'gone') { if (q.phase === 'fly') this.fires.sparks.burst(q.x, q.y, 6, 90); q.phase = 'gone'; }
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
    if (p.grounded) this.stood = p.y;
    if (n && p.x >= n.s.x0 && !n.s.on) {
      // (one that has gone by him is on its way to the lamp: the next may come)
      // (but never one too many: those on their way may light all that is left, and a late one would come after him down the road)
      const s = n.s, cold = s.lamps.filter((_, k) => n.r.lit[k] < 0), sure = this.fires.list.filter((q) => q.past && cold.some((l) => q.x > l.x && catches(l, s.floor, q.spec))).length;
      const flying = this.fires.list.filter((q) => !q.past).length + (sure >= cold.length ? 1 : 0), kind = stepStand(n.s, n.r, this.t, flying, hopped && !flying, host.easy);
      if (kind) {
        // (at the height of what he stands on: that is his to choose. Not from a floor the coal would run into)
        const y = Number.isFinite(this.stood) && Math.abs(this.stood - n.s.floor) < 260 ? Math.min(this.stood, n.s.floor) : n.s.floor;
        this.fires.send({ kind, y, side: 1, from: this.end + ROAD.far, to: n.s.lamps.reduce((m, l) => Math.min(m, l.x), n.s.x0) - 260, speed: ROAD.speed, ...(n.s.teach ? { teach: true as const } : {}), ...(n.r.hits >= ROAD.lets ? { leaps: true as const } : n.r.hits >= ROAD.kind ? { soft: true as const } : {}) }, host);
      }
      if (n.s.quiet && n.r.queue.length === 1 && this.log.at(-1)?.what !== 'two' && this.fires.list.length === 1 && kind) { this.log.push({ t: host.t, what: 'two', stand: n.i }); host.moment?.(ROAD_MOMENTS.two); }
    }
    if (n?.s.on && host.had?.(n.s.on)) this.opens(n, host);
    // (the picture stands still on the place: the lamp behind him, the dark before him)
    if (n && !n.s.on && p.x > n.s.x0 - 30 && p.x < n.s.edge + 20) host.frame({ x0: Math.max(this.end - 430, Math.min(n.s.x0, ...n.s.lamps.map((l) => l.x)) - 22), x1: this.end + 70, y0: n.s.floor - Math.max(...n.s.lamps.map((l) => l.up)) - 50, y1: n.s.floor + 70, still: 'both', wide: 1.35 }); // (`wide`: and it never opens for a landing over there in the dark)
    this.fires.step(dt, host);
    this.atEdge(dt, host);
    this.wicks(host);
    const to = this.end;
    if (this.shownEnd < to) this.shownEnd = Math.min(to, this.shownEnd + Math.max(500, (to - this.shownEnd) / ROAD.opens) * dt);
    this.looks = Math.max(0, this.looks - dt);
    if (this.row.back !== undefined && !this.looked && standNow(this.runs) < 0 && p.x > this.row.back && p.grounded) { this.looked = true; this.looks = 1; p.vx = 0; p.facing = -1; this.log.push({ t: host.t, what: 'back', stand: -1 }); }
  }
  /** he looks back, once */
  stops(): boolean { return this.looks > 0; }
  /** AT THE END OF THE LIGHT he does not stand as at a wall: he puts a foot into the dark, draws back with his arms up, and looks over his shoulder; the next times only the look. Only how he is DRAWN: a thumb that wants
   *  anything else has him at once, and so has a coal that is near */
  private atEdge(dt: number, host: PieceHost) {
    const p = host.player, ask = fireAsks(this.fires.list, this.fires.body(host), 0.9), free = p.grounded && !p.ducking && !p.punching && !p.kicking && !ask;
    if (!free || !this.now) { this.edge.t = -1; return; }
    const pushes = host.steer === 1 && Math.abs(p.x - (this.end - ROAD.hold)) < 1.5;
    if (pushes) this.edge.pushed += dt; else if (host.steer) { this.edge.pushed = 0; this.edge.t = -1; this.edge.done = false; }
    if (this.edge.t < 0 && pushes && this.edge.pushed > 0.1 && !this.edge.done) { this.edge.t = this.edge.seen ? EDGE.back : 0; this.edge.done = this.edge.seen = true; this.log.push({ t: host.t, what: 'edge', stand: this.now.i }); }
    if (this.edge.t >= 0 && (this.edge.t += dt) > EDGE.back + EDGE.look) this.edge.t = -1;
  }
  private readonly edge = { t: -1, pushed: 0, seen: false, done: false };
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    const u = this.edge.t, p = host.player;
    if (u < 0) return false;
    if (u >= EDGE.back) return drawHeroSprite(ctx, { ...p, facing: -1 }, host.t);
    const inn = u < EDGE.foot ? u / EDGE.foot : Math.max(0, 1 - (u - EDGE.foot) / (EDGE.back - EDGE.foot) / 0.6);
    return drawHeroSprite(ctx, { ...p, x: p.x + EDGE.reach * inn, facing: 1, ...(u < EDGE.foot ? { vx: 90 } : { vx: 0, edgeSide: 1 as const, teeter: 0 as const }) }, host.t);
  }
  /** where the light ends he stops: never a step into what he cannot see */
  rock(host: PieceHost) { const p = host.player, e = this.end - ROAD.hold; if (this.now && p.x > e && p.x < e + 200) { p.x = e; if (p.vx > 0) p.vx = 0; } }
  ducksHim(): boolean { return this.fires.down; }
  hurts() { return this.fires.hurts(); }
  guideDangers(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) { this.fires.guideDangers(out); }
  respawn() { this.fires.clear(); this.up = true; this.stood = NaN; const n = this.now; if (n) { n.r.since = -1; n.r.hops.length = n.r.queue.length = 0; } }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, x1 = v.x + v.w, y1 = v.y + v.h;
    if (layer === 'world') {
      const last = this.lastLit();
      if (inEmber()) { ctx.fillStyle = `rgba(16, 6, 14, ${(0.5 - 0.24 * last).toFixed(3)})`; ctx.fillRect(v.x - 20, v.y - 20, v.w + 40, v.h + 40); } // (the night lies over the wood and the road; the lamps take it off again, and the last one most of it)
      this.row.stands.forEach((s, i) => {
        const next = this.row.stands[i + 1]?.edge ?? this.row.end, a = Math.min(...s.lamps.map((l) => l.x), s.x0) - 300;
        if (next < v.x || a > x1) return;
        const on = s.on && inEmber() ? last : s.lamps.reduce((m, _, k) => m + this.burn(i, k), 0) / Math.max(1, s.lamps.length);
        if (on > 0) if (inEmber()) this.pool(ctx, i, s, next, on, host); else this.cone(ctx, i, s, next, on, host);
        s.lamps.forEach((l, k) => this.lamp(ctx, l, s, i, k, host.t));
      });
      if (this.row.mat) this.mat(ctx, this.row.mat, last);
      this.fires.drawUnder(ctx, host);
      return;
    }
    const e = this.shownEnd;
    if (e < x1 && (this.now || e < this.row.end)) {
      if (inEmber()) paintNight(ctx, e, x1 + 20, v.y - 20, y1 + 20, this.ahead()); else {
      for (let k = 0; k < 5; k++) { ctx.fillStyle = `rgba(${DARK}, ${0.17 + k * 0.17})`; ctx.fillRect(e + k * 16, v.y - 20, 16, v.h + 40); }
      ctx.fillStyle = `rgb(${DARK})`; ctx.fillRect(e + 80, v.y - 20, Math.max(0, x1 - e), y1 - v.y + 40); }
    }
    // (a quiet stand: a light rests in the dark, and does what he does: he hops, it hops; again, and it hops twice)
    const n = this.now;
    if (n?.s.quiet && host.player.x >= n.s.x0 && !this.fires.list.length) { const u = (this.t - n.r.shown) / ROAD.hop, up = u >= 0 && u < n.r.times ? Math.sin((u % 1) * Math.PI) : 0; drawGlow(ctx, Math.min(x1 - 34, n.s.edge + 110), n.s.floor - 22 - up * 78, 34 + 14 * up, 0.55 + 0.45 * up); }
    this.fires.drawOver(ctx, host);
  }
  /** the lamps further on, as they stand (paint: their outlines in the night) */
  private ahead(): Array<{ x: number; y: number; floor: number }> { return (this.posts ??= this.row.stands.flatMap((s) => [...s.lamps].reverse().map((l) => ({ x: l.x, y: s.floor - l.up, floor: s.floor })).sort((a, b) => a.x - b.x))); }
  private posts?: Array<{ x: number; y: number; floor: number }>;
  /** 0 to 1: how far the light of the last lamp has run down the road to the door */
  private lastLit(): number { const s = this.row.stands.at(-1); return s && this.runs[this.runs.length - 1].done ? Math.max(0, Math.min(1, (this.shownEnd - s.edge) / Math.max(1, this.row.end - s.edge))) : 0; }
  /** 0 to 1: how far a lamp's wick has burnt up into its bowl */
  private burn(i: number, k: number): number { const a = this.runs[i].lit[k]; return a < 0 ? 0 : Math.min(1, (this.t - a) / ROAD.burns); }
  /** the light of a stand's lamps, forward over him and on to where the road goes: one soft beam that lies on the ground as the ground lies (shaped once), weaker the further it goes */
  private readonly beams = new Map<number, { path: Path2D; x0: number; x1: number }>();
  /** in paint the light has no edge anywhere: soft pools one beside the other along the road, as high as the road lies there, weaker the further from the lamp. Where they lie is found once */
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
  private lamp(ctx: CanvasRenderingContext2D, l: Lamp, s: LampStand, i: number, k: number, t: number) {
    const paint = inEmber(), y = s.floor - l.up, u = this.burn(i, k), sw = this.sway.get(`${i}:${k}`) ?? 0, end = s.floor - l.wick - 4;
    if (paint) { if (u >= 1) drawGlow(ctx, l.x, y - 14, 96 + 5 * Math.sin(t * 6 + i), 1.9 / (1 + s.lamps.length)); paintLamp(ctx, l.x, y, s.floor, 50, u >= 1 ? 1 : 0, t); } else {ctx.fillStyle = IRON; ctx.fillRect(l.x - 4, y + 10, 8, l.up - 10); ctx.fillRect(l.x - 17, s.floor - 7, 34, 7); }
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
