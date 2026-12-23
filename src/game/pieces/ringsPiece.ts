/**
 * pieces/ringsPiece — RINGS, THEN UP running on a stage (ringsUp.ts, ENG-W6A; direct/lay.ts Beat.rings): each row's clock starts as he comes near
 * enough to see it, goes round while he is there, and waits again when he has gone; one that follows him rings where he stands. It asks the engine
 * for a hurt and nothing else. All of it from the stage's rows; no stage id, world number or x of its own.
 */
import type { PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { OpenWaterRow } from '../openWater.ts';
import { drawAfter, drawRiser, drawWarning, warmRings } from '../ringsArt.ts';
import { follows, GONE, grayAt, highOf, HIM, MOVED, placesOf, RINGS, RINGS_HELP, RINGS_SEEN, RISERS, ringsAt, ringsHit, ringsTimes, rootOf, SEE, type RingsPhase, type RingsRow, type RingsTimes } from '../ringsUp.ts';

/** how far off a warning is his to read, and no card's to cover (px) */
const READS = 560;

/** one place now: where, the water's top there, how long since its rings began (s; under 0: it has not), what it does */
export interface RingsNow { /** [ENG-W6TIDE] its water; and how long it has been looking up at him from under a sea that has covered it (s; NaN: not yet) */ w?: OpenWaterRow; look: number; row: RingsRow; x: number; y: number; since: number; phase: RingsPhase; u: number; top: number; /** its rings' room, a side (px) */ room: number; t: RingsTimes; /** this turn of it is called off (a light fell there while it rang), and its own clock, called off or not */ held: boolean; raw: number }

/** [ENG-W6TIDE] what lives in a puddle the sea has covered: he is this near (px) and it looks up at him, so long, and is so long about going (s) */
const LOOKS = { near: 260, /** and this much of its hollow is in his picture (px) */ seen: 70, up: 1.4, off: 0.5 } as const;
/** a fall this near what comes up (px, past its own side and his) is its doing: he hurried by it, or shied from it */
const HELP = 60;
export class RingsPiece implements StagePiece {
  readonly kind = 'rings';
  readonly layers: readonly PieceLayer[] = ['front'];
  readonly rows: readonly RingsRow[];
  /** every place of every row, in order; a row that follows him has one */
  readonly now: RingsNow[] = [];
  /** each row's clock (s since its first rings began), NaN: it waits for him */
  readonly clock: number[];
  private readonly mine: RingsNow[][];
  private readonly water: readonly OpenWaterRow[];
  private seen = false;

  constructor(stage: GeneratedStage, easy: boolean) {
    this.rows = stage.ringsUp!;
    this.water = stage.openWater ?? [];
    this.clock = this.rows.map(() => NaN);
    this.mine = this.rows.map((row) => {
      const t = ringsTimes(row, easy), half = RISERS[row.up].half;
      const at = (x: number): RingsNow => { const w = grayAt(this.water, x, half); return { w, look: NaN, row, x, y: w?.y ?? 0, since: -1, phase: 'quiet', u: 0, top: 0, room: w ? Math.max(26, Math.min(x - w.x0, w.x1 - x) - 2) : 60, t, held: false, raw: -1 }; };
      const all = follows(row) ? [{ ...at(row.x0!), x: NaN }] : placesOf(row).map(at);
      this.now.push(...all);
      return all;
    });
    warmRings(this.rows.map((r) => r.up));
  }

  /** [ENG-W6TIDE] the sea has come over the water it lives in (tide.ts: that gray is gone): nothing rings, rises or bites there any more */
  private under(q: RingsNow): boolean { return !!q.w && !(q.x >= q.w.x0 && q.x <= q.w.x1); }
  step(dt: number, host: PieceHost) {
    const p = host.player;
    this.px = p.x; this.py = p.y;
    // (the jolt it gives him is no jump of his)
    if (Math.abs(p.x - this.spared) > MOVED || (!p.grounded && p.vy < 0 && p.invincibleTimer <= 0)) this.spared = NaN;
    // (the last of it: as he comes by over it, it looks up at him once, and is off)
    for (const q of this.now) if (this.under(q)) { if (!Number.isNaN(q.look)) q.look += dt; else if (Math.abs(q.x - p.x) < LOOKS.near && q.y + LOOKS.seen < host.view.y + host.view.h / host.view.zoom) q.look = 0; }
    this.rows.forEach((row, i) => {
      const all = this.mine[i];
      if (row.at === 'him') { this.follow(row, i, all[0], dt, host); return; }
      if (row.at === 'herd') { this.along(row, i, all[0], dt, host); return; }
      if (all.some((q) => this.under(q))) { this.clock[i] = NaN; for (const q of all) if (q.since >= 0 || q.top) this.set(q, -1, host); return; } // [ENG-W6TIDE]
      let near = Infinity;
      for (const q of all) near = Math.min(near, Math.abs(q.x - p.x));
      if (Number.isNaN(this.clock[i])) { if (near < (row.from ?? SEE)) this.clock[i] = -RINGS.first; else return; }
      else if (near > GONE + (row.from ?? SEE) - SEE) { this.clock[i] = NaN; for (const q of all) this.set(q, -1, host); return; }
      const c = (this.clock[i] += dt);
      all.forEach((q, k) => { const s = c - k * q.t.turn; this.set(q, s < 0 ? -1 : s % q.t.every, host); });
    });
    if (!this.seen) for (const q of this.now) if (q.since > q.t.rings + q.t.up && Math.abs(q.x - p.x) < SEE + 60) { this.seen = true; host.moment?.(RINGS_SEEN); break; }
  }
  /** the one that follows him: rings where he stands, on a root in the gray; it stays there till it has been; then where he stands next */
  private follow(row: RingsRow, i: number, q: RingsNow, dt: number, host: PieceHost) {
    const p = host.player;
    if (!Number.isNaN(this.clock[i])) {
      this.clock[i] += dt;
      if (this.clock[i] < q.t.every) { this.set(q, this.clock[i], host); return; }
      this.clock[i] = NaN;
      this.set(q, -1, host);
    }
    if (!p.grounded || p.x < row.x0! || p.x > row.x1! || p.invincibleTimer > 0 || !Number.isNaN(this.spared)) return;
    const w = grayAt(this.water, p.x, 0);
    if (!w || !rootOf(w, p.x) || Math.abs(p.y - (w.y - rootOf(w, p.x)!.up)) > 6) return;
    q.x = Math.max(w.x0 + RISERS[row.up].half, Math.min(w.x1 - RISERS[row.up].half, p.x));
    q.y = w.y;
    q.room = 60;
    this.clock[i] = 0;
    this.set(q, 0, host);
  }
  /** the one in a herd's gap: it goes along between the last two backs while both hold; a back going down calls off rings that have begun */
  private along(row: RingsRow, i: number, q: RingsNow, dt: number, host: PieceHost) {
    const x = host.herdGap?.(row.herd ?? 0) ?? null, w = x === null ? undefined : grayAt(this.water, x, RISERS[row.up].half);
    const here = x !== null && !!w && x > row.x0! && x < row.x1!, up = q.since >= q.t.rings;
    if (here) { q.x = x; q.y = w.y; q.room = 60; }
    if (Number.isNaN(this.clock[i])) { if (here && Math.abs(x - host.player.x) < (row.from ?? SEE)) this.clock[i] = -RINGS.first; return; }
    // (what is out of the water already goes back into it where it is)
    if (!here && !up) { this.clock[i] = NaN; this.set(q, -1, host); return; }
    const c = (this.clock[i] += dt);
    if (c >= q.t.every) this.clock[i] = 0;
    this.set(q, c < 0 ? -1 : c % q.t.every, host);
  }
  private set(q: RingsNow, since: number, host: PieceHost) {
    // (a light on the water there, or he is being warned there already (PieceHost.waterHushed): this turn of it is called off, all of it, and the next
    //  one rings as ever: never up with its rings not seen)
    if (since < q.raw) q.held = false;
    q.raw = since;
    // (nor where he stands since it had him, or since he was put back there: not till he has moved, MOVED)
    if (since >= 0 && since < q.t.rings && (host.waterHushed?.(q.x) || (!Number.isNaN(this.spared) && Math.abs(q.x - this.spared) < RISERS[q.row.up].half + HIM.half + MOVED))) q.held = true;
    if (q.held) since = -1;
    const was = q.phase, s = ringsAt(since, q.t, highOf(q.row));
    if (q.row.at === 'him' && (s.phase === 'rings' || s.phase === 'rise')) host.waterShiver?.(q.x, s.phase === 'rise' ? 1 : 0.35 + 0.65 * s.u); // (it comes up THROUGH that root)
    q.since = since; q.phase = s.phase; q.u = s.u; q.top = s.top;
    if (was === s.phase || Math.abs(q.x - host.player.x) > 420) return;
    if (s.phase === 'rings') sound.playSplash(2);
    else if (s.phase === 'rise') { sound.playSplash(0); host.shake(0.08); }
    else if (was === 'drop') sound.playSplash(1);
  }

  /** where it had him or he was put back, till he has moved; NaN: he has */
  private spared = NaN;
  hurts(host: PieceHost): PieceHurt | null {
    const p = host.player;
    if (p.invincibleTimer > 0) return null;
    for (const q of this.now) {
      // (never in the light, however it came there: what is lit is safe)
      if (q.top <= 0 || !ringsHit(q.row.up, q.x, q.y, q.top, p.x, p.y) || (p.swim && host.waterHushed?.(q.x))) continue;
      // (in the air it would be the hit and then the water: it is the water's price, once; on his feet he stays where he stands)
      this.spared = p.x;
      return p.grounded ? { amount: 1, fromX: q.x, hold: true } : { amount: 1, fromX: q.x, toRoot: true };
    }
    return null;
  }
  /** put back or at his flag: every clock waits for him */
  respawn(host: PieceHost) {
    this.spared = host.player.x;
    this.clock.fill(NaN);
    for (const q of this.now) { q.since = -1; q.phase = 'quiet'; q.u = 0; q.top = 0; q.held = false; q.raw = -1; }
  }
  /** Dot's card keeps off the rings near him and all the way up to where a thing will hang, before it comes: a card is slower to move than a spear */
  /** what comes up here had him, or he fell in close by it: Dot's help is to watch it (the engine's help ladder asks, helpRung.ts) */
  helpFor(x: number): { k: string; text: string; past: number } | null {
    for (let i = 0; i < this.rows.length; i++) {
      if (this.mine[i].some((q) => this.under(q))) continue; // [ENG-W6TIDE]
      const row = this.rows[i], at = placesOf(row), wide = RISERS[row.up].half + HIM.half + HELP;
      if (follows(row) ? x > row.x0! && x < row.x1! : at.some((q) => Math.abs(q - x) < wide)) return { k: `rings:${i}`, text: RINGS_HELP, past: follows(row) ? row.x1! + 1 : Math.max(...at) + wide };
    }
    return null;
  }
  guideDangers(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) {
    for (const q of this.now) {
      const x = q.since >= 0 ? q.x : q.row.at === 'him' && this.px > q.row.x0! && this.px < q.row.x1! ? this.px : NaN;
      // (all a phone held sideways shows of them: he reads the third gap from here as well as the first)
      if (Math.abs(x - this.px) < READS) out.push({ x0: x - 44, y0: (q.y || this.py) - highOf(q.row) - 10, x1: x + 44, y1: (q.y || this.py) + 20 });
    }
  }
  private px = NaN;
  private py = 0;

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x - 80, x1 = v.x + v.w / v.zoom + 80, y0 = v.y - 40, y1 = v.y + v.h / v.zoom + 260;
    for (const q of this.now) {
      if (q.look < LOOKS.up + LOOKS.off && RISERS[q.row.up].half >= 14 && q.x > x0 && q.x < x1) { // [ENG-W6TIDE] (whole, in the hollow it lives in, its nose up; then down and gone)
        const u = q.look / LOOKS.up, o = Math.max(0, (q.look - LOOKS.up) / LOOKS.off), g = ctx.globalAlpha, tall = RISERS[q.row.up].tall;
        ctx.globalAlpha = g * 0.82 * Math.min(1, u * 4) * (1 - o);
        drawRiser(ctx, q.row.up, q.x, q.y + tall - 18 + 26 * (1 - Math.min(1, u * 2)) + 70 * o * o + 3 * Math.sin(q.look * 4), tall, 'rise', 1);
        ctx.globalAlpha = g;
      }
      if (q.since < 0 || !(q.x > x0 && q.x < x1) || q.y < y0 || q.y > y1) continue;
      if (q.phase === 'rings') drawWarning(ctx, q.x, q.y, q.u, q.since, q.room);
      else if (q.phase !== 'quiet') drawRiser(ctx, q.row.up, q.x, q.y, q.top, q.phase, q.u);
      const after = (q.since - q.t.rings - q.t.up) / 0.7;
      if (after >= 0 && after < 1) drawAfter(ctx, q.x, q.y, after, q.room);
    }
  }
}

export const RINGS_PIECE: PieceKind = { id: 'rings', start: (stage, host) => (stage.ringsUp?.length ? new RingsPiece(stage, host.easy) : null) };
