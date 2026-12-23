/**
 * pieces/waysPiece — YOU GO ONE WAY, HE GOES THE OTHER, running on a stage (twoWays.ts has the rule; direct/lay.ts Beat.ways lays it; ENG-W6MUD). It hears Pokey's knock (he walks
 * against the worn spot, or taps at it) and his foot on a face, runs the sentry, his floors, the stones and the tiles, carries Pokey where a floor goes up under him, and keeps the
 * whole width of the tower in the picture, so he always sees both of them. It never hurts him and names no stage. `log`: what each did and when.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';
import { sound } from '../audio.ts';
import { breathNow } from '../faceStone.ts';
import type { Man } from '../sentryMan.ts';
import { drawSentryMan, warmSentries } from '../sentryArt.ts';
import { crackHolds, newWays, spotNear, stepWays, stoneHolds, type Him, type WaysEvent, type WaysLaid, type WaysRun } from '../twoWays.ts';
import { drawCrack, drawFloorFace, drawLift, drawSpot, drawStone, drawTower, pushing } from '../waysArt.ts';

/** the picture opens this wide for the tower, times the usual upright one */
const WIDE = 1.7;
/** how high on the wall a paw knocks (px over his feet) */
const PAW = 46;

export class WaysPiece implements StagePiece {
  readonly kind = 'ways';
  readonly layers: readonly PieceLayer[] = ['back', 'world'];
  runs: WaysRun[];
  readonly log: Array<{ t: number; what: WaysEvent; id: string }> = [];
  private men: Man[];
  private floors: Array<{ lifts: Platform[]; stones: Platform[]; cracks: Platform[] }> = [];
  private hit = false;
  private readonly rung: number[][];
  private readonly box = { x0: 0, y0: 0, x1: 0, y1: 0, wide: WIDE };
  private step_ = 0;
  constructor(readonly rows: readonly WaysLaid[]) { this.runs = rows.map(newWays); this.men = rows.map((r, i) => this.man(r, i)); this.rung = rows.map((r) => r.stones.map(() => NaN)); warmSentries(); }
  settle() { warmSentries(); }
  private man(_r: WaysLaid, i: number): Man { const s = this.runs[i]; return { row: { x: s.x, floor: s.y, flower: true }, x: s.x, y: s.y, face: s.face, phase: 'awake', t: 0, eyes: 1, moss: 0, down: 0, looksDown: false, goes: false, gone: 0, dust: 0, gift: null, given: false }; }
  private find(host: PieceHost) {
    if (this.floors.length && this.floors.every((f) => [...f.lifts, ...f.stones, ...f.cracks].every((p) => host.platforms.includes(p)))) return;
    const get = (id: number) => host.platforms.find((p) => p.id === id)!;
    this.floors = this.rows.map((r) => ({ lifts: r.liftIds.map(get), stones: r.stoneIds.map(get), cracks: r.crackIds.map(get) }));
  }
  /** its floors as the rule has them; whoever stands on one that goes up goes with it */
  private sync(i: number, host: PieceHost) {
    const f = this.floors[i], s = this.runs[i], p = host.player;
    f.lifts.forEach((q, k) => { const d = s.liftY[k] - q.y; if (d) { if (host.standingOnId === q.id) p.y += d; q.y = s.liftY[k]; } });
    f.stones.forEach((q, k) => { q.broken = !stoneHolds(s, k); });
    f.cracks.forEach((q, k) => { q.broken = !crackHolds(s, k); });
  }

  step(dt: number, host: PieceHost) {
    this.find(host);
    const p = host.player, tap = (p.punching || p.kicking) && !this.hit, on = host.standingOnId;
    this.hit = !!(p.punching || p.kicking);
    this.rows.forEach((r, i) => {
      const s = this.runs[i], f = this.floors[i];
      if (p.x < r.x0 - 420 || p.x > r.x1 + 420) return;
      const thumb = host.steer ?? 0, him: Him = { x: p.x, y: p.y, grounded: p.grounded, facing: p.facing, taps: tap, pushes: thumb !== 0 && thumb === p.facing && Math.abs(p.vx) < 30, stone: f.stones.findIndex((q) => q.id === on), crack: f.cracks.findIndex((q) => q.id === on) };
      stepWays(r, s, dt, him, host.easy, (what, id) => this.said(i, what, id, host));
      this.sync(i, host);
      this.rung[i].forEach((t, k) => { this.rung[i][k] = t + dt; });
      const m = this.men[i];
      m.x = s.x; m.y = s.y; m.face = s.face; m.goes = s.going; m.gone = s.gone; m.t += dt;
      m.moss = s.ended ? Math.min(1, m.moss + dt * 2.2) : 0;
      if (s.going) { this.step_ -= dt; if (this.step_ <= 0) { this.step_ = 0.42; sound.playLand(0.1); } } else this.step_ = 0.1;
      const b = this.box;
      b.x0 = r.x0 - 6; b.x1 = r.x1 + 6; b.y0 = Math.min(p.y - 330, s.y - 150); b.y1 = Math.max(p.y, Math.min(s.y, p.y + 200)) + 30;
      if (b.y1 - b.y0 > 520) b.y0 = p.y - 330;
      host.frame(b);
    });
  }
  private said(i: number, what: WaysEvent, id: string, host: PieceHost) {
    const r = this.rows[i];
    this.log.push({ t: host.t, what, id });
    if (what === 'knock') { sound.playStoneHears(); this.rung[i][r.stones.findIndex((q) => q.id === id)] = 0; }
    else if (what === 'tread') { sound.playStoneHears(); host.moment?.(`ways:${r.id}:tread:${id}`); }
    else if (what === 'pushes' || what === 'lifts') sound.playPuzzle('lift');
    else if (what === 'out') { sound.playRock(); host.moment?.(`ways:${r.id}:out:${id}`); }
    else if (what === 'gone') sound.playCrumble();
    else if (what === 'there') { sound.playLand(0.35); host.moment?.(`ways:${r.id}:there:${id}`); }
    else if (what === 'both up') { sound.playPuzzle('lift'); host.moment?.(`ways:${r.id}:both-up`); }
  }
  respawn(host: PieceHost) { this.find(host); this.runs = this.rows.map(newWays); this.men = this.rows.map((r, i) => this.man(r, i)); this.rows.forEach((_r, i) => this.sync(i, host)); }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, y0 = v.y - 60, y1 = v.y + v.h / v.zoom + 60, p = host.player, breath = breathNow(host.easy);
    this.rows.forEach((r, i) => {
      const s = this.runs[i], f = this.floors[i];
      if (r.x1 + 60 < v.x || r.x0 - 60 > v.x + v.w / v.zoom || !f) return;
      const inner = r.lifts[0];
      if (layer === 'back') { drawTower(ctx, r, [r.stands[0].wall, r.x1], y0, y1); return; }
      r.lifts.forEach((l, k) => drawLift(ctx, l.x0, l.x1, s.liftY[k], l === inner ? r.stands.find((q) => q.id === l.through.at(-1))!.floor - 150 : s.liftY[k]));
      r.cracks.forEach((c, k) => drawCrack(ctx, c.x0, c.x1, c.y, s.cracks[k].t, s.cracks[k].gone));
      r.treads.forEach((q, k) => drawFloorFace(ctx, q.x0, q.x1, q.floor, s.treads[k].eyes, s.treads[k].on));
      const near = p.grounded ? spotNear(r, p) : -1;
      r.stones.forEach((q, k) => {
        const n = s.stones[k], going = n.pushed && !n.good && n.stay > 3.2;
        drawStone(ctx, q.x0, q.x1, q.y, q.from, n.out, pushing(s, k) ? Math.sin(s.t * 60) * 0.8 : going ? Math.sin(s.t * 50) * 1.2 : 0);
        if (!n.good) drawSpot(ctx, q.spot.looks > 0 ? q.x1 : q.x0, q.spot.floor - PAW, q.spot.looks, this.rung[i][k] / breath, near === k);
      });
      const m = this.men[i], sits = s.doing === 'waits' && s.idle > 1.6 && !s.ended;
      if (!sits) { drawSentryMan(ctx, m, host.t); return; }
      // (he sits: his feet out of the picture, the floor's own line over them)
      ctx.save(); ctx.beginPath(); ctx.rect(m.x - 60, m.y - 200, 120, 201); ctx.clip(); ctx.translate(0, 15 * Math.min(1, (s.idle - 1.6) * 4)); drawSentryMan(ctx, m, host.t); ctx.restore();
    });
  }
}
export const WAYS_PIECE: PieceKind = { id: 'ways', start(stage) { return stage.ways?.length ? new WaysPiece(stage.ways) : null; } };
