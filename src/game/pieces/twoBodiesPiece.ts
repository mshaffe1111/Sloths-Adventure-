/** pieces/twoBodiesPiece — THE TWO FRIENDS on the piece hook (twoBodies.ts has the rule; direct/lay.ts Beat.twoBodies lays them). It takes each head from whatever piece rolls it
 *  (PieceHost.headGiver), names no stage and never hurts him. */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform, Vine } from '../types.ts';
import { sound } from '../audio.ts';
import { breathNow } from '../faceStone.ts';
import { headLook, Pair, TWO, vineEnd, type PairEvent, type TwoBodiesLaid } from '../twoBodies.ts';
import { drawTwo } from '../twoBodiesArt.ts';
import { drawPlug, drawPlugStone, loadHeadRound } from '../headRoundArt.ts';
import { loadTwoHeads } from '../twoHeadsArt.ts';

export class TwoBodiesPiece implements StagePiece {
  readonly kind = 'twoBodies';
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly pair: Pair;
  readonly log: Array<{ t: number; what: PairEvent['what']; n?: 0 | 1; palm?: number }> = [];
  /** each head as it came into its hand: how far round, and how far off the hand's middle (px) */
  private readonly came = [{ turn: 0, off: 0 }, { turn: 0, off: 0 }];
  /** where each looks now (a direction, 0..1 long), eased */
  /** how often each has snored since they fell asleep */
  private snored: [number, number] = [0, 0];
  private readonly eyes = [{ x: 0, y: 0 }, { x: 0, y: 0 }];
  /** `door`: how far from their middle the stage's door stands on their edge (px), or null: it is not on it */
  constructor(readonly row: TwoBodiesLaid, readonly vine: Vine, easy: boolean, private readonly door: number | null = null) { this.pair = new Pair(breathNow(easy)); loadTwoHeads(); if (row.stones !== undefined) loadHeadRound(); }
  /** he has been down there with them; seconds since the loose stones gave way (NaN: they stand) */
  private down = false; private fell = NaN;
  private at(host: PieceHost, id: number): Platform | undefined { return host.platforms.find((q) => q.id === id); }

  step(dt: number, host: PieceHost) {
    const r = this.row, p = host.player, pair = this.pair, giver = host.headGiver?.() ?? null, got: [boolean, boolean] = [false, false];
    for (const n of [0, 1] as const) {
      const h = pair.home(n) ? null : giver?.takeHead(n);
      if (!h) continue;
      got[n] = true;
      this.came[n] = { turn: h.turn, off: h.x - (r.x + (n ? 1 : -1) * TWO.home) };
    }
    const on = p.grounded ? r.palms.indexOf(host.standingOnId) : -1, climbs = !!p.climbing && Math.abs(p.x - this.vine.x) < 2, away = p.grounded && p.y < r.sky + 6 && Math.abs(p.x - r.x) < Math.max(900, (this.door ?? 0) + 300);
    for (const e of pair.step(dt, got, on, climbs, away, p.grounded && Math.abs(p.y - r.floor) < 6)) {
      this.log.push({ t: host.t, ...e });
      if (e.what === 'home') sound.playLand(0.5);
      else if (e.what === 'click') { sound.playKnock(); host.shake(0.2); }
      else if (e.what === 'wakes') sound.playStoneHears();
      else if (e.what === 'stands' || e.what === 'again' || e.what === 'sits') { sound.playCrumble(); host.shake(0.15); }
      else if (e.what === 'trod') sound.playPuzzle('press');
      else if (e.what === 'held') sound.playLand(0.5);
      else if (e.what === 'lets') sound.playStoneMoves(0.5); // (his palm opens)
      else if (e.what === 'draws') sound.playWhoosh();
      else if (e.what === 'drawn') sound.playVineGrab();
    }
    // THE LOOSE STONES on the edge: they give way as the big one gets up, and never before he is down there with them
    this.down ||= p.y > r.sky + 200;
    if (!Number.isNaN(this.fell)) this.fell += dt;
    else if (r.stones !== undefined && this.down && pair.phase !== 'waits' && pair.phase !== 'looks') { this.fell = 0; const q = this.at(host, r.stones); if (q) q.broken = true; sound.playCrumble(); host.shake(0.2); }
    // (their knees while both sit there whole, never while a head may still roll past; a palm is a step while it is held out; the vine's end where they have it)
    const sit = (pair.phase === 'waits' && pair.home(0) && pair.home(1)) || pair.phase === 'looks' || pair.phase === 'sleeps', neck = TWO.neck + (TWO.close - TWO.neck) * pair.close;
    r.laps.forEach((id, k) => { const q = this.at(host, id); if (q) { q.broken = !sit; q.x = r.x + (k ? 1 : -1) * neck - TWO.lapHalf; } });
    // (curled up it is nobody's: who fell in from above with his thumb up had it, and was out past them)
    this.vine.bottomY = pair.vine > 0 || r.stones === undefined ? r.floor - vineEnd(pair) : r.sky + 1;
    r.palms.forEach((id, k) => { const q = this.at(host, id); if (q) q.broken = !pair.held(k as 0 | 1); });
    // (from the edge he hears them, two snores from below, and all the way to the door)
    if (pair.phase !== 'sleeps') this.snored = [0, 0];
    else for (const n of [0, 1] as const) { const [from, every, after] = TWO.snores; if (pair.t >= from + n * after + every * this.snored[n]) { this.snored[n]++; sound.playHeadSnore(n, Math.max(0, 1 - Math.hypot(p.x - r.x, p.y - r.floor) / TWO.heard)); } }
    this.look(dt, host);
    this.view(dt, host);
  }

  private look(dt: number, host: PieceHost) {
    for (const n of [0, 1] as const) {
      const at = headLook(this.pair, n).at, r = this.row, d = n ? 1 : -1, x = r.x + d * TWO.neck, y = r.floor - TWO.sits - (TWO.stands - TWO.sits) * this.pair.up[n] - TWO.head / 2, there = this.pair.home((1 - n) as 0 | 1);
      const to = at === 'him' ? { x: host.player.x - x, y: host.player.y - 45 - y } : { x: -d * 2 * TWO.neck, y: there ? 0 : TWO.head * 0.75 }, far = Math.max(1, Math.hypot(to.x, to.y)), k = Math.min(1, dt * 9);
      this.eyes[n].x += (to.x / far - this.eyes[n].x) * k; this.eyes[n].y += (to.y / far - this.eyes[n].y) * k;
    }
  }

  /** the two of them whole in the view while he is by them; as he climbs: him, and what he goes to next */
  private view(dt: number, host: PieceHost) {
    const r = this.row, p = host.player, ph = this.pair.phase, wide = TWO.neck + 122;
    // (the last thing he sees, the lead's words after READ-1's cold play: from the last of his climb and his first step on the edge till he is at the door the two of them down there, sitting down and asleep, and him, in one picture;
    //  the view draws back as he goes, as far as it takes. It eases, so it is asked for with the room he will have run in a moment, on their side, or a runner leaves them behind; at the door the view is the door's)
    if ((ph === 'holds' || ph === 'sits' || ph === 'sleeps') && p.y < r.sky + (p.climbing ? TWO.nears : 6)) {
      const goes = Math.abs(p.x - r.x), till = this.door === null ? TWO.far : this.door - TWO.byDoor, run = (p.vx ?? 0) * TWO.lead, half = TWO.neck + (TWO.close - TWO.neck) * this.pair.close + 114;
      if (goes < till) host.frame({ x0: Math.min(r.x - half, p.x - TWO.ahead) - Math.max(0, run), x1: Math.max(r.x + half, p.x + TWO.ahead) - Math.min(0, run), y0: p.y - 100, y1: r.floor - TWO.lap, wide: TWO.wideLast });
      return;
    }
    if (Math.abs(p.x - r.x) > 640 || p.y < r.sky - 200 || p.y > r.floor + 60) return;
    const x0 = Math.min(r.x - wide, p.x - 60), x1 = Math.max(r.x + wide, p.x + 60);
    if (ph === 'looks' || ph === 'stands') host.show();
    if (ph === 'holds' && p.y < r.floor - 8) { host.frame({ x0, x1, y0: p.y - 400, y1: p.y + 150 }); return; }
    const top = ph === 'waits' || ph === 'looks' || ph === 'sleeps' ? TWO.sits + TWO.head + 50 : TWO.stands + TWO.head + 60;
    host.frame({ x0, x1, y0: Math.min(r.floor - top, p.y - 110), y1: r.floor + 16 });
  }
  /** their heads are home for good: nothing goes back */
  respawn() {}

  /** the stones as they stand; giving way they go one after the other, the lowest first, tumble on to the edge and are dust */
  private drawStones(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const r = this.row, d = r.lip, n = Math.round((r.sky - r.shut!) / TWO.stone), high = (r.sky - r.shut!) / n, x = r.x + TWO.vine + d * (this.edge(host) + TWO.stones / 2);
    if (Number.isNaN(this.fell)) { ctx.save(); ctx.translate(x - TWO.stones / 2, r.shut!); ctx.scale(1, high / TWO.stone); drawPlug(ctx, 0, 0, TWO.stones, n * TWO.stone); ctx.restore(); return; }
    for (let k = 0; k < n; k++) {
      const t = this.fell - k * TWO.next, y0 = r.sky - (k + 0.5) * high, u = Math.max(0, t), y = Math.min(r.sky - 22, y0 + 900 * u * u), lands = Math.sqrt((r.sky - 22 - y0) / 900), after = u - lands, gone = Math.max(0, after / TWO.dust);
      if (gone >= 1) continue;
      ctx.save(); ctx.globalAlpha *= 1 - gone; ctx.translate(x + d * (16 + 23 * (k % 3)) * Math.min(1, u * 2.2), y); ctx.rotate(d * (0.5 + 0.35 * (k % 3)) * Math.min(1, u * 2)); ctx.scale(1 - 0.5 * gone, 1 - 0.5 * gone); drawPlugStone(ctx, k); ctx.restore();
    }
  }
  /** how far from the vine the edge begins (px) */
  private edge(host: PieceHost): number { const q = this.at(host, this.row.stones!); if (q) this.gap = this.row.lip > 0 ? q.x - this.vine.x : this.vine.x - q.x - q.width; return this.gap; }
  private gap = 34;
  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    loadTwoHeads(); // (it asks once, and again if it was let go)
    const r = this.row, v = host.view;
    if (r.x + TWO.home + 120 < v.x || r.x - TWO.home - 120 > v.x + v.w || r.sky - 60 > v.y + v.h || r.floor + 60 < v.y) return;
    if (r.stones !== undefined && !(this.fell > 3)) this.drawStones(ctx, host);
    drawTwo(ctx, r, this.pair, this.came, this.eyes, host.t, v.zoom < 0.4);
  }
}
export const TWO_BODIES_PIECE: PieceKind = { id: 'twoBodies', start: (stage, host) => { const r = stage.twoBodies, v = r && stage.vines.find((q) => q.id === r.vine); const door = r && Math.abs(stage.exitTotemY - r.sky) < 60 ? Math.abs(stage.exitTotemX - r.x) : null; return r && v ? new TwoBodiesPiece(r, v, host.easy, door) : null; } };
