/**
 * pieces/browRoom — THE BROW as a room, run by pieces/hallPiece.ts after the last hall (or alone): brow.ts has the rule, browArt.ts draws it. The face is one platform that follows
 * the slope under his feet; he is carried down with it, kept off its ends, and never hurt. At the end it ends the level by itself: he opens his eyes, and there is nowhere left to go.
 */
import type { PieceHost } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';
import { HUD_BAND } from '../cameraFollow.ts';
import { sound } from '../audio.ts';
import { drawSentry } from '../hallArt.ts';
import { BEAD, BROW, breathOf, END, FACE, levelOf, FLOOR, LEDGE, levelAt, newBrow, PARTS, SHOWN, slopeOf, stepBrow, surface, topOf, waits, type BrowEvent, type BrowLaid, type BrowRun } from '../brow.ts';
import { drawBrow, drawBrowWalls, drawLedge, drawWords, newBrowLook, petalOver, type BrowLook } from '../browArt.ts';

export class BrowRoom {
  run: BrowRun;
  readonly log: Array<{ t: number; what: BrowEvent | 'petal' }> = [];
  caught = 0;
  private look: BrowLook = newBrowLook();
  private plat: Platform | null = null;
  /** the petal over the right spot: since when (s), and since it was caught */
  private petal = { t: 0, got: 0, n: -1 };
  /** he has stood still so long with nothing gained; (s) */
  private idle = 0;

  constructor(readonly at: BrowLaid) { this.run = newBrow(false); }

  /** before the first hand: he comes in on the ledge, the three behind him; how long all four have been on the face, and he alone (s). null: it has begun */
  private coming: { all: number; alone: number } | null = { all: 0, alone: 0 };
  /** the ledge: how far it has drawn back (0..1) */
  private ledge = 0;

  /** he comes in at x (from the face's middle), the three behind him */
  enter(easy: boolean, x: number) {
    this.run = newBrow(easy, x); this.look = newBrowLook(); this.petal = { t: 0, got: 0, n: -1 }; this.idle = 0; this.look.blink = this.look.wrong = 9;
    this.run.three.forEach((q, i) => { q.x = Math.min(x, -BROW.half) - 34 * (i + 1); });
    this.coming = { all: 0, alone: 0 }; this.ledge = 0;
  }
  /** a life lost here: from the beginning, on the ledge. It is out again, at once, or he would come back over the dark; and the face lies as it lay */
  again(host: PieceHost) {
    const l = host.platforms.find((q) => q.id === this.at.ledge), f = host.platforms.find((q) => q.id === this.at.plat);
    if (l) l.broken = false;
    if (f) f.y = this.at.y;
    host.player.facing = 1;
    this.enter(host.easy, host.player.x - this.at.x);
  }
  private begins(dt: number, host: PieceHost, x: number, on: boolean): boolean {
    const w = this.coming, s = this.run, l = host.platforms.find((q) => q.id === this.at.ledge);
    if (w) {
      s.log.push([(s.t += dt), x]);
      while (s.log.length > 1 && s.log[1][0] <= s.t - BROW.lag) s.log.shift();
      s.three.forEach((q, i) => { const m = s.log[0][1] - BROW.gap * (i + 1) - q.x; q.goes = m > 3; if (q.goes) q.x += Math.min(BROW.march * dt, m); });
      const his = on && x > -BROW.edge;
      w.all = his && s.three.every((q) => q.x > -BROW.half + 6) ? w.all + dt : 0; w.alone = his ? w.alone + dt : 0;
      if (w.all < LEDGE.all && w.alone < LEDGE.alone) return false;
      const three = s.three;
      this.run = newBrow(s.easy, x); this.run.three = three; this.coming = null;
    }
    // (it draws back once nobody is on it)
    if (this.ledge < 1 && this.run.three.every((q) => q.x > -BROW.half + 4)) { this.ledge = Math.min(1, this.ledge + dt * 2.5); if (l) l.broken = true; }
    return true;
  }

  /** the face under his feet, and he with it */
  private carry(host: PieceHost, on: boolean) {
    if (!this.plat || !host.platforms.includes(this.plat)) this.plat = host.platforms.find((q) => q.id === this.at.plat) ?? null;
    const f = this.plat, p = host.player;
    if (!f) return;
    f.y = this.at.y + surface(this.run, Math.max(-BROW.half, Math.min(BROW.half, p.x - this.at.x)));
    // (coming down on it, or as it slides back up under a hop of his, he is on it, never in it)
    if (on || (p.y > f.y && !this.coming)) { p.y = f.y; if (p.vy < 0) p.vy = 0; }
  }

  step(dt: number, host: PieceHost) {
    const p = host.player, on = p.grounded && host.standingOnId === this.at.plat, x = p.x - this.at.x, slope = slopeOf(this.run);
    if (this.begins(dt, host, x, on)) {
      for (const what of stepBrow(this.run, dt, x, !p.grounded, Math.abs(p.vx) > 20)) this.heard(what, host);
      if (on) p.x += slope * dt;
    }
    this.carry(host, on);
    this.float(dt, host);
    const w = this.run;
    this.look.blink += dt; this.look.wrong += dt;
    this.idle = Math.abs(p.vx) > 20 || !p.grounded || w.done || (w.part && w.part.t > breathOf(w) + BROW.grab && Math.abs(w.tilt) < levelOf(w)) ? 0 : this.idle + dt;
    if (this.idle > BEAD.still && w.part && !this.coming) { this.idle = 0; this.look.blink = 0; sound.playStoneHears(); }
    // the view goes down with the face, the hall in its middle, and at the end it goes back till he is seen whole
    const s = this.run, whole = s.done > END.back[0], up = host.view.h > host.view.w, y0 = this.at.y + topOf(s);
    const v = host.view, top = y0 - (whole ? 235 : s.rest > SHOWN.in ? 110 : 215), shown = s.rest > SHOWN.in, y1 = whole || shown ? this.at.y + FLOOR + (shown && s.n === 1 ? SHOWN.low : 30) : y0 + 330;
    // (upright it stands right under the HUD, as the halls do: what is free is below, where the parts come from and he grows. At the end he sits in the middle of the picture)
    host.frame({ x0: this.at.x - FACE.hall / 2 - 30, x1: this.at.x + FACE.hall / 2 + 30, y0: top, y1, foot: Math.min(0.98, !up ? 0.98 : whole ? 0.5 + (y1 - top) / 2 / v.h : (y1 - top + HUD_BAND.port / v.zoom) / v.h), still: 'both', ...(shown ? { wide: SHOWN.wide } : {}) });
    if (s.done) host.show();
  }
  places(host: PieceHost) {
    const p = host.player, x = p.x - this.at.x;
    if (this.coming ? x > BROW.edge : Math.abs(x) > BROW.edge) { p.x = this.at.x + Math.sign(x) * BROW.edge; p.vx = 0; }
    this.carry(host, p.grounded && host.standingOnId === this.at.plat);
  }
  /** from the last part till his eyes are open no thumb moves him; then it is free again */
  holdsHim(): boolean { return this.run.done > END.back[0] && this.run.done < END.eyes[1]; }
  ends(): boolean { return this.run.done > END.over; }

  private heard(what: BrowEvent, host: PieceHost) {
    this.log.push({ t: host.t, what });
    if (what === 'tips') sound.playStoneHears();
    else if (what === 'shoves') sound.playStoneMoves(0.5);
    // (each a note lower)
    else if (what === 'place') { if (host.view.w > host.view.h && !this.run.done) this.run.rest = this.run.n === 1 ? SHOWN.first : SHOWN.long; this.look.fell[this.run.n - 1] = this.run.t; sound.playKnock(); sound.playRoadStep(-2 * this.run.n); }
    // (the one that slid off is back up under his hands; and the face is whole: what it was all for)
    else if (what === 'again') sound.playStoneMoves(0.4);
    else if (what === 'whole') sound.playRelicFound();
    else if (what === 'step') sound.playStep();
    else if (what === 'slides') { this.look.wrong = 0; sound.playKnock(); }
  }
  /** it hangs over the right spot: at the first part, on Easy at every one; and from the first moment, while he stands on the ledge and does not know yet that he may walk on to the face */
  private shown(): boolean {
    const s = this.run, q = this.petal;
    if (this.coming) return q.n !== -2;
    return !!s.part && !s.done && (s.n === 0 || s.easy) && s.part.t <= breathOf(s) + 4 && q.n !== s.n;
  }
  private float(dt: number, host: PieceHost) {
    const s = this.run, q = this.petal, p = host.player;
    if (q.got) { q.got += dt; if (q.got > 0.5) q.got = 0; return; }
    if (!this.shown()) return;
    q.t += dt;
    const x = petalOver(s, levelAt);
    if (Math.abs(x - (p.x - this.at.x)) < 27 && Math.abs(this.at.y + surface(s, x) - 122 - (p.y - 42)) < 50) { q.got = 0.01; q.n = this.coming ? -2 : s.n; this.caught++; host.petal?.(this.at.x + x, this.at.y + surface(s, x) - 122); this.log.push({ t: host.t, what: 'petal' }); }
  }
  /** over the right spot now, or null (px in the world) */
  petalAt(): { x: number; y: number; t: number; got: number } | null {
    const s = this.run, q = this.petal;
    if (!q.got && !this.shown()) return null;
    const x = petalOver({ ...s, n: Math.min(s.n, PARTS.length - 1) }, levelAt);
    return { x: this.at.x + x, y: this.at.y + surface(s, x) - 122 + 4 * Math.sin(q.t * 3), t: q.t, got: q.got };
  }

  draw(c: CanvasRenderingContext2D, host: PieceHost) {
    const s = this.run, his = host.player.x - this.at.x, v = host.view, see = [v.x - this.at.x - 4, v.x + v.w / v.zoom - this.at.x + 4, v.y - this.at.y - 4, v.y + v.h / v.zoom - this.at.y + 4];
    c.save();
    c.translate(this.at.x, this.at.y);
    drawBrow(c, s, this.look, his, see);
    drawLedge(c, this.ledge);
    drawBrowWalls(c, see);
    s.three.forEach((q, i) => drawSentry(c, {
      i, x: q.x, f: s.done || !this.coming ? (his < q.x ? -1 : 1) : 1, wait: 0, goes: q.goes, look: s.back > 0.5 ? 1 : s.back > 0 || waits(s) ? 2 : 0, lookT: 0, round: 0, hop: 9,
      // (the moss goes up a second time, and stays up)
      moss: s.done > END.moss + i * 0.12 ? 0.9 - Math.min(0.45, s.done - END.moss - i * 0.12) : 0,
    }, surface(s, q.x), s.t));
    drawWords(c, s);
    c.restore();
  }
}
