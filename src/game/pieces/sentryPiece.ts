/**
 * pieces/sentryPiece — STONE SENTRIES on the piece hook (sentryWalk.ts has the rule, faceStone.ts the face and its breath; direct/lay.ts Beat.sentries lays them):
 * hears his knock (a tap, with a face in reach), moves each face's stone and whoever stands on it, walks the sentries, has them take him back to the flag by the
 * elbows (no heart: it is manners), keeps him and the one who comes in one picture. Gray. `log` is the play written down. It names no stage.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';
import { sound } from '../audio.ts';
import { breathNow, FACE, faceLook } from '../faceStone.ts';
import { drawDust, drawFaceStone, drawOwnGroove } from '../faceArt.ts';
import { drawEyes, drawSentry, drawStripes } from '../sentryArt.ts';
import { Hall, SENTRY, type Comes, type HallEvent, type SentryLaid } from '../sentryWalk.ts';

/** over this he runs, as they see it (px/s); parked: a face's stone is never gone, only down */
const RUNS = 60;
export interface HallLog { t: number; hall: number; what: HallEvent['what'] | 'knock' | 'over the hat' | 'back'; who: number; /** where he is, and the one the word is about */ x: number; at: number }

/** the page's own switch: does he come always, or only while Pokey stands */
export const SENTRIES_COME: { now: Comes } = { now: 'always' };

export class SentryPiece implements StagePiece {
  readonly kind = 'sentry';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly halls: Hall[];
  readonly log: HallLog[] = [];
  private readonly stones: Platform[][];
  /** where he was, a frame at a time, as far back as they are late */
  private readonly past: Array<{ x: number; y: number; runs: boolean; t: number }> = [];
  private hit = false;
  /** who has him by the elbows, since when */
  caught: { hall: number; who: number; t: number; x: number; y: number } | null = null;
  /** each hat's own give under his foot (0..1), and which side of it he was */
  private readonly press: number[][];
  private readonly side: number[][];

  constructor(readonly rows: readonly SentryLaid[], platforms: readonly Platform[], private readonly easy: boolean) {
    this.halls = rows.map((r) => { const h = new Hall(r, easy, () => breathNow(easy)); h.comes = SENTRIES_COME.now; return h; });
    this.stones = rows.map((r) => r.ids.map((id) => platforms.find((p) => p.id === id)!));
    this.press = rows.map((r) => r.sentries.map(() => 0));
    this.side = rows.map((r) => r.sentries.map(() => 0));
  }
  private floorOf(h: SentryLaid, y: number): number { let best = 0; h.floors.forEach((q, i) => { if (Math.abs(q - y) < Math.abs(h.floors[best] - y) && y <= q + SENTRY.deep + 4) best = i; }); return best; }

  step(dt: number, host: PieceHost) {
    const p = host.player, tap = (p.punching || p.kicking) && !this.hit;
    this.hit = !!(p.punching || p.kicking);
    if (this.caught) { this.carried(dt, host); return; }
    this.past.push({ x: p.x, y: p.y, runs: Math.abs(p.vx) > RUNS, t: host.t });
    while (this.past.length > 1 && host.t - this.past[1].t >= SENTRY.late) this.past.shift();
    const late = this.past[0];
    this.halls.forEach((h, n) => {
      const r = this.rows[n];
      if (p.x < r.x0 - 900 || p.x > r.x1 + 900) return;
      const on = this.floorOf(r, p.y), say = (what: HallLog['what'], who: number, at = p.x) => this.log.push({ t: host.t, hall: n, what, who, x: Math.round(p.x), at: Math.round(at) });
      if (tap && p.x > r.x0 && p.x < r.x1) { const i = h.near(p.x, on); if (i >= 0) { h.knock(i); say('knock', i, h.who.reduce((m, s) => (Math.abs(s.x - r.faces[i].x) < Math.abs(m - r.faces[i].x) && s.phase !== 'in' ? s.x : m), 1e9)); } }
      const inHall = p.x > r.x0 - 30 && p.x < r.x1 + 60, him = { x: inHall ? p.x : 1e9, on };
      for (const e of h.step(dt, { x: late.x, on: this.floorOf(r, late.y), runs: late.runs }, him)) {
        const s = h.who[e.who];
        say(e.what, e.who, e.what === 'heard' || e.what === 'opens' || e.what === 'shuts' || e.what === 'shut' || e.what === 'blink' ? r.faces[e.who].x : s.x);
        if (e.what === 'heard') sound.playStoneHears();
        else if (e.what === 'opens' || e.what === 'shuts') sound.playPuzzle('lift');
        else if (e.what === 'shut' || e.what === 'in') { sound.playRock(); if (e.what === 'in') host.shake(0.12); }
        else if (e.what === 'has him') { this.caught = { hall: n, who: e.who, t: 0, x: p.x, y: p.y }; sound.playBounce(); return; }
      }
      // the faces' own stones: down as they open, and up again; full, they are floor
      r.faces.forEach((f, i) => {
        const q = this.stones[n][i], full = h.inside(i) >= 0, y = r.floors[f.on ?? 0] + (full ? 0 : h.faces[i].up), dy = y - q.y;
        if (!dy) return;
        const rides = p.grounded && host.standingOnId === q.id;
        q.y = y;
        if (rides) p.y += dy;
      });
      // over the hat: it gives, and pops up behind him
      h.who.forEach((s, j) => {
        const under = s.phase === 'in' && p.grounded && Math.abs(p.x - s.x) < 34 && Math.abs(p.y - r.floors[s.on]) < 8;
        this.press[n][j] += ((under ? 1 : 0) - this.press[n][j]) * Math.min(1, dt * (under ? 22 : 9));
        const now = Math.sign(p.x - s.x), was = this.side[n][j];
        if (s.phase === 'in' && was && now && now !== was && Math.abs(p.x - s.x) < 60) { say('over the hat', j, s.x); sound.playLand(0.7); }
        this.side[n][j] = now;
      });
      // him and the one who comes, in one picture
      const who = h.who.filter((s) => s.on === on && Math.abs(s.x - p.x) < SENTRY.sees).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
      if (who && inHall) { const y = r.floors[on]; host.frame({ x0: Math.min(p.x, who.x) - 56, y0: y - SENTRY.high - 10, x1: Math.max(p.x, who.x) + 56, y1: y + FACE.h + 10 }); }
    });
  }

  /** taken by the elbows: up off his feet, held a moment, and at the flag; everybody back where he stood */
  private carried(dt: number, host: PieceHost) {
    const c = this.caught!, p = host.player, r = this.rows[c.hall], s = this.halls[c.hall].who[c.who];
    c.t += dt;
    const u = Math.min(1, c.t / 0.25);
    p.x = c.x + (s.x + s.head * 42 - c.x) * u; p.y = c.y - 30 * u; p.vx = p.vy = 0; p.grounded = false;
    host.frame({ x0: Math.min(p.x, s.x) - 120, y0: s.y - SENTRY.high - 10, x1: Math.max(p.x, s.x) + 120, y1: s.y + FACE.h + 10 });
    if (c.t < SENTRY.caught) return;
    this.caught = null;
    this.log.push({ t: host.t, hall: c.hall, what: 'back', who: c.who, x: r.back.x, at: r.back.x });
    this.afresh(c.hall);
    host.setBack(r.back.x, r.floors[r.back.on ?? 0]);
  }
  private afresh(n: number) {
    const old = this.halls[n], h = new Hall(this.rows[n], this.easy, () => breathNow(this.easy));
    h.comes = old.comes;
    this.halls[n] = h;
    this.past.length = 0;
    this.rows[n].faces.forEach((f, i) => { this.stones[n][i].y = this.rows[n].floors[f.on ?? 0]; });
    this.press[n].fill(0); this.side[n].fill(0);
  }
  respawn() { this.caught = null; this.halls.forEach((_, n) => this.afresh(n)); }

  private readonly at = { x: 0, y: 0 };
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, a = v.x - 120, b = v.x + v.w / v.zoom + 120, p = host.player, t = host.t;
    this.halls.forEach((h, n) => {
      const r = this.rows[n];
      if (r.x1 < a || r.x0 > b) return;
      // (whoever is up to his hat, and he who has somebody by the elbows, over Pokey; the rest behind him)
      const front = (j: number) => h.who[j].sunk > 0 || (this.caught?.hall === n && this.caught.who === j);
      if (layer === 'front') { h.who.forEach((s, j) => { if (front(j)) this.one(ctx, h, r, n, j, t); }); return; }
      for (const y of r.floors) drawStripes(ctx, r.x0, r.x1, y - SENTRY.high, y, a, b);
      for (const l of r.ladders ?? []) { const y = r.floors[l.on], top = r.floors[l.on + 1]; ctx.fillStyle = '#5b5b52'; ctx.fillRect(l.x - 16, top - 22, 5, y - top + 22); ctx.fillRect(l.x + 11, top - 22, 5, y - top + 22); for (let q = y - 14; q > top - 20; q -= 18) ctx.fillRect(l.x - 16, q, 32, 4); }
      r.faces.forEach((f, i) => {
        const run = h.faces[i], y = r.floors[f.on ?? 0], full = h.inside(i), down = full >= 0 ? SENTRY.deep : run.up, look = faceLook(run, SENTRY.open);
        if (full >= 0 && h.who[full].phase === 'in') { look.open = run.blink > 0 ? 0 : 0.55; look.swell = 0.6; look.strain = 0; }
        this.at.x = p.x; this.at.y = p.y - 50;
        // the hole over it, dark
        if (down > 0) { ctx.fillStyle = '#26262b'; ctx.fillRect(f.x - FACE.w / 2, y, FACE.w, down + 2); }
        // (the rock it stands on, and two eyes in the dark under a brim)
        ctx.fillStyle = '#74747c'; ctx.fillRect(f.x - FACE.w / 2, y + down + FACE.h - 2, FACE.w, 900);
        if (full >= 0 && h.who[full].phase === 'in') drawEyes(ctx, f.x, y + 15, p.x, t);
        if (run.phase === 'move' || run.phase === 'back') drawDust(ctx, f.x - FACE.w / 2, FACE.w, y, run.t);
        drawFaceStone(ctx, f.x - FACE.w / 2, y + down, FACE.w, y + down + FACE.h, look, this.at);
        drawOwnGroove(ctx, f.x - FACE.w / 2, y + down, FACE.w, look.light);
      });
      h.who.forEach((_, j) => { if (!front(j)) this.one(ctx, h, r, n, j, t); });
    });
  }
  private one(ctx: CanvasRenderingContext2D, h: Hall, r: SentryLaid, n: number, j: number, t: number) {
    const s = h.who[j], u = s.phase === 'hat' ? Math.sin(Math.min(1, s.t / SENTRY.hat) * Math.PI) : 0;
    drawSentry(ctx, s, r.floors[s.on], !!r.sentries[j].hat, t, this.press[n][j], u, this.caught?.hall === n && this.caught.who === j);
  }
}
export const SENTRY_PIECE: PieceKind = { id: 'sentry', start: (stage, host) => (stage.sentryHalls?.length ? new SentryPiece(stage.sentryHalls, stage.platforms, host.easy) : null) };
