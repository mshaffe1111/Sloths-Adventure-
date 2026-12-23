/**
 * pieces/sentryPiece — STONE SENTRIES on the piece hook (sentryWalk.ts has the rule, faceStone.ts the face and its breath; direct/lay.ts Beat.sentries lays them):
 * hears his knock (a tap, with a face in reach), moves each face's stone and whoever stands on it, walks the sentries, has them take him back to the flag by the
 * elbows (no heart: it is manners), keeps him and the one who comes in one picture. Gray. `log` is the play written down. It names no stage.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform, Vine } from '../types.ts';
import { sound } from '../audio.ts';
import { breathNow, FACE, faceLook } from '../faceStone.ts';
import { drawDust, drawFaceStone, drawOwnGroove } from '../faceArt.ts';
import { drawEyes, drawFrame, drawHatMark, drawLadderAt, drawPiece, drawSentry, drawStripes, TALL } from '../sentryArt.ts';
import { Hall, SENTRY, type Comes, type HallEvent, type SentryLaid } from '../sentryWalk.ts';

/** over this he runs, as they see it (px/s); parked: a face's stone is never gone, only down */
const RUNS = 60;
/** the view opens for him and one who comes from this near (px): nearer than his whole lane, so the sentry walks in from the edge and Pokey is never tiny; the first one's
 *  hat goes up once more as he comes into the picture, not again for so long (s). Held sideways in a hall of floors: so far over his feet and under them, and on a
 *  ladder so far ahead and behind. Pokey's own height, for a roof over him (px) */
const VIEW = { lane: 460, greet: 430, again: 5, over: 260, under: 200, ahead: 400, behind: 60, tall: 89 } as const;
export interface HallLog { t: number; hall: number; what: HallEvent['what'] | 'knock' | 'over the hat' | 'back' | 'piece' | 'whole'; who: number; /** where he is, and the one the word is about */ x: number; at: number }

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

  /** the picture's pieces he has, a hall at a time: those that lie about first, then those under hats. Being taken back takes none of them */
  readonly got: boolean[][];
  /** each hall's frame: how many it shows, the ones on their way to it, how long it has been whole (s, or -1), and the way out's ladder */
  readonly pic: Array<{ shows: number; flying: Array<{ x: number; y: number; t: number }>; whole: number; vine?: Vine; foot: number }>;
  /** the way he climbs (-1 up), and when the first one last lifted his hat to him */
  private way = 0;
  private readonly greets: number[];
  /** the way in: how far it is shut (0..1) */
  private readonly doors: Array<{ stone?: Platform; down: number }>;
  constructor(readonly rows: readonly SentryLaid[], platforms: readonly Platform[], private readonly easy: boolean, vines: readonly Vine[] = []) {
    this.got = rows.map((r) => [...(r.pieces ?? []), ...r.sentries.filter((s) => s.piece)].map(() => false));
    this.greets = rows.map(() => -99);
    this.doors = rows.map((r) => ({ stone: platforms.find((p) => p.id === r.door), down: 0 }));
    this.pic = rows.map((r) => { const vine = r.outVine === undefined ? undefined : vines.find((v) => v.id === r.outVine), foot = vine?.bottomY ?? 0; if (vine) vine.bottomY = vine.topY - 400; return { shows: r.frame?.has ?? 0, flying: [], whole: -1, ...(vine ? { vine } : {}), foot }; });
    this.halls = rows.map((r) => { const h = new Hall(r, easy, () => breathNow(easy)); h.comes = SENTRIES_COME.now; return h; });
    this.stones = rows.map((r) => r.ids.map((id) => platforms.find((p) => p.id === id)!));
    this.press = rows.map((r) => r.sentries.map(() => 0));
    this.side = rows.map((r) => r.sentries.map(() => 0));
  }
  private floorOf(h: SentryLaid, y: number): number { let best = 0; h.floors.forEach((q, i) => { if (Math.abs(q - y) < Math.abs(h.floors[best] - y) && y <= q + SENTRY.deep + 4) best = i; }); return best; }

  step(dt: number, host: PieceHost) {
    this.pic.forEach((q, n) => this.stepPic(q, n, dt, host));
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
      const inHall = p.x > r.x0 && p.x < r.x1 + 40 && p.y > r.floors[r.floors.length - 1] - SENTRY.high;
      if (inHall && !p.climbing) this.roof(r, on, p);
      if (!h.awake && inHall && (Math.abs(p.x - r.back.x) > 46 || Math.abs(p.y - r.floors[r.back.on ?? 0]) > 40)) h.awake = true;
      const d = this.doors[n];
      if (d.stone && d.down < 1 && (h.awake || d.down > 0)) { d.down = Math.min(1, d.down + dt / 0.5); d.stone.y = r.floors[0] - SENTRY.high * (2 - d.down); if (d.down === 1) sound.playRock(); }
      for (const e of h.step(dt, inHall ? { x: late.x, on: this.floorOf(r, late.y), runs: late.runs } : null, inHall ? p : null)) {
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
        if (under && r.sentries[j].piece) this.take(n, (r.pieces?.length ?? 0) + r.sentries.slice(0, j).filter((q) => q.piece).length, s.x + 20, r.floors[s.on] - 12, host);
        if (s.phase === 'in' && was && now && now !== was && Math.abs(p.x - s.x) < 60) { say('over the hat', j, s.x); sound.playLand(0.7); }
        this.side[n][j] = now;
      });
      // him and the one who comes, in one picture
      (r.pieces ?? []).forEach((q, i) => { const y = r.floors[q.on ?? 0]; if (inHall && Math.abs(p.x - q.x) < SENTRY.take && Math.abs(p.y - y) < 50) this.take(n, i, q.x, y - 14, host); });
      if (r.floors.length > 1) { if (inHall) this.lookOver(r, p, host); return; }
      const who = h.who.filter((s) => s.on === on && Math.abs(s.x - p.x) < VIEW.lane).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
      if (who && inHall && r.sentries[h.who.indexOf(who)].hat && who.phase === 'walks' && Math.abs(who.x - p.x) < VIEW.greet && host.t - this.greets[n] > VIEW.again) this.greets[n] = host.t;
      if (who && inHall) { const y = r.floors[on]; host.frame({ x0: Math.min(p.x, who.x) - 56, y0: y - SENTRY.high - 10, x1: Math.max(p.x, who.x) + 56, y1: y + FACE.h + 10 }); }
    });
  }

  /** a roof over him is a roof: a hop stops under it, so nobody goes over a hat or up through a floor */
  private roof(r: SentryLaid, on: number, p: PieceHost['player']) {
    const y = r.floors[on] - SENTRY.high;
    if (!p.grounded && p.vy < 0 && p.y > y + 40 && p.y - VIEW.tall < y) { p.vy = 0; p.y = Math.max(p.y, Math.min(p.y + 24, y + VIEW.tall)); }
  }
  /** a hall of floors: held upright all of it, its frame too; sideways the floor he is on and the one over it, and on a ladder more of the way he climbs */
  private lookOver(r: SentryLaid, p: PieceHost['player'], host: PieceHost) {
    const v = host.view, top = r.floors[r.floors.length - 1] - SENTRY.high - 10, foot = r.floors[0] + FACE.h, last = this.past[Math.max(0, this.past.length - 3)];
    if (p.climbing) { if (last && Math.abs(p.y - last.y) > 3) this.way = Math.sign(p.y - last.y); } else this.way = 0;
    if (v.h > v.w) { host.frame({ x0: r.x0, x1: r.x1, y0: r.frame ? Math.min(top, r.frame.y - 60) : top, y1: foot }); return; }
    const [over, under] = this.way < 0 ? [VIEW.ahead, VIEW.behind] : this.way > 0 ? [VIEW.behind + VIEW.tall, VIEW.ahead - VIEW.tall] : [VIEW.over, VIEW.under], y0 = Math.max(top, Math.min(foot - over - under, p.y - over));
    host.frame({ x0: r.x0, x1: r.x1, y0, y1: Math.min(foot, y0 + over + under) });
  }
  /** a piece of the picture: his, for good; it flies to the frame */
  private take(n: number, i: number, x: number, y: number, host: PieceHost) {
    if (this.got[n][i]) return;
    this.got[n][i] = true;
    this.log.push({ t: host.t, hall: n, what: 'piece', who: i, x: Math.round(host.player.x), at: Math.round(x) });
    this.pic[n].flying.push({ x, y, t: 0 });
    sound.playRelicFound();
  }
  /** the frame fills, always in the same order; whole, everybody stands, and the ladder comes down */
  private stepPic(q: SentryPiece['pic'][number], n: number, dt: number, host: PieceHost) {
    for (const f of q.flying) f.t += dt;
    while (q.flying.length && q.flying[0].t >= SENTRY.flies) { q.flying.shift(); q.shows++; sound.playPuzzle('lift'); }
    if (q.whole < 0) { if (!this.got[n].length || q.flying.length || !this.got[n].every(Boolean)) return; q.whole = 0; this.halls[n].calm = true; this.log.push({ t: host.t, hall: n, what: 'whole', who: 0, x: Math.round(host.player.x), at: 0 }); return; }
    const was = q.whole; q.whole += dt;
    if (!q.vine) return;
    const u = Math.min(1, Math.max(0, (q.whole - SENTRY.full) / SENTRY.comes));
    if (was < SENTRY.full && q.whole >= SENTRY.full) sound.playPuzzle('lift');
    if (u > 0) q.vine.bottomY = q.vine.topY + (q.foot - q.vine.topY) * u;
    if (u >= 1 && was < SENTRY.full + SENTRY.comes) sound.playRock();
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
    h.comes = old.comes; h.calm = this.pic[n].whole >= 0;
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
      if (layer === 'front') {
        h.who.forEach((s, j) => { if (front(j)) this.one(ctx, h, r, n, j, t); });
        // (the way in is shut: nothing behind it is any more)
        const d = this.doors[n];
        if (d.stone) { ctx.globalAlpha = d.down; ctx.fillStyle = '#74747c'; ctx.fillRect(r.x0 - 2400, v.y - 50, 2400, v.h / v.zoom + 100); ctx.globalAlpha = 1; }
        for (const f of this.pic[n].flying) { const u = f.t / SENTRY.flies, e = u * u * (3 - 2 * u), to = r.frame!; drawPiece(ctx, f.x + (to.x - f.x) * e, f.y + (to.y - f.y) * e - 40 * Math.sin(u * Math.PI), u * 6, 1.2); }
        // (a hat at the picture's edge for whoever comes and is not in it)
        if (h.awake && !h.calm && p.x > r.x0 && p.x < r.x1) { const vx1 = v.x + v.w / v.zoom, vy1 = v.y + v.h / v.zoom; for (const s of h.who) { if (s.phase === 'in' || s.phase === 'stands') continue; const dx = s.x > vx1 - 6 ? 1 : s.x < v.x + 6 ? -1 : 0, dy = s.y < v.y + 24 ? -1 : s.y - SENTRY.high > vy1 - 24 ? 1 : 0; if (dx || dy) drawHatMark(ctx, Math.max(v.x + 34, Math.min(vx1 - 34, s.x)), dy < 0 ? v.y + 46 : dy > 0 ? vy1 - 22 : s.y - 60, dx, dy, !!r.sentries[h.who.indexOf(s)].hat, 1 / Math.max(0.6, v.zoom)); } }
        return;
      }
      for (const y of r.floors) drawStripes(ctx, r.x0, r.x1, y - SENTRY.high, y, a, b);
      if (r.frame) drawFrame(ctx, r.frame.x, r.frame.y, this.pic[n].shows, this.pic[n].whole);
      // (the floors over a room are drawn here, whole: a face's stone sinks into its own box, hung under it)
      const out = this.pic[n].vine;
      if (out && out.bottomY > out.topY) drawLadderAt(ctx, out.x, out.topY, out.bottomY);
      (r.pieces ?? []).forEach((q, i) => { if (!this.got[n][i]) drawPiece(ctx, q.x, r.floors[q.on ?? 0] - 14 - 2 * Math.sin(t * 3), 0.12, 1.2); });
      r.faces.forEach((f, i) => {
        const run = h.faces[i], y = r.floors[f.on ?? 0], full = h.inside(i), down = full >= 0 ? SENTRY.deep : run.up, look = faceLook(run, SENTRY.open);
        if (full >= 0 && h.who[full].phase === 'in') { look.open = run.blink > 0 ? 0 : 0.55; look.swell = 0.6; look.strain = 0; }
        this.at.x = p.x; this.at.y = p.y - 50;
        // the hole over it, dark
        if (down > 0) { ctx.fillStyle = '#26262b'; ctx.fillRect(f.x - FACE.w / 2, y, FACE.w, down + 2); }
        // (the rock it stands on, and two eyes in the dark under a brim)
        if (f.on) { ctx.fillStyle = '#55555e'; ctx.fillRect(f.x - FACE.w / 2 - 6, y + SENTRY.slab, FACE.w + 12, SENTRY.deep + 10); ctx.fillStyle = '#26262b'; ctx.fillRect(f.x - FACE.w / 2, y + SENTRY.slab, FACE.w, SENTRY.deep + 4); }
        else { ctx.fillStyle = '#74747c'; ctx.fillRect(f.x - FACE.w / 2, y + down + FACE.h - 2, FACE.w, 900); }
        if (full >= 0 && h.who[full].phase === 'in') drawEyes(ctx, f.x, y + 15, p.x, t);
        if (run.phase === 'move' || run.phase === 'back') drawDust(ctx, f.x - FACE.w / 2, FACE.w, y, run.t);
        drawFaceStone(ctx, f.x - FACE.w / 2, y + down, FACE.w, y + down + (f.on ? SENTRY.slab : FACE.h), look, this.at);
        drawOwnGroove(ctx, f.x - FACE.w / 2, y + down, FACE.w, look.light);
      });
      for (const l of r.ladders ?? []) drawLadderAt(ctx, l.x, r.floors[l.on + 1], r.floors[l.on]);
      h.who.forEach((_, j) => { if (!front(j)) this.one(ctx, h, r, n, j, t); });
    });
  }
  private one(ctx: CanvasRenderingContext2D, h: Hall, r: SentryLaid, n: number, j: number, t: number) {
    const s = h.who[j], g = (t - this.greets[n]) / SENTRY.hat, first = !!r.sentries[j].hat, u = !first ? 0 : h.calm && this.pic[n].whole > 0 && s.sunk < 0.5 ? Math.min(1, this.pic[n].whole * 1.6) : s.phase === 'hat' ? Math.sin(Math.min(1, s.t / SENTRY.hat) * Math.PI) : g > 0 && g < 1 ? Math.sin(g * Math.PI) : 0;
    drawSentry(ctx, s, r.floors[s.on], first, t, this.press[n][j], u, this.caught?.hall === n && this.caught.who === j);
    // (a corner sticks out from under his hat)
    if (r.sentries[j].piece && !this.got[n][(r.pieces?.length ?? 0) + r.sentries.slice(0, j).filter((q) => q.piece).length]) drawPiece(ctx, s.x + 20, s.y + s.sunk * (TALL.all - TALL.crown - TALL.brim) - (TALL.all - TALL.crown - 1) + (s.sunk > 0.98 ? -2 : 0), 0.15, 0.8);
  }
}
export const SENTRY_PIECE: PieceKind = { id: 'sentry', start: (stage, host) => (stage.sentryHalls?.length ? new SentryPiece(stage.sentryHalls, stage.platforms, host.easy, stage.vines) : null) };
