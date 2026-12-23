/**
 * pieces/browRoom — THE BROW as a room, run by pieces/hallPiece.ts after the last hall (or alone): brow.ts has the rule, browArt.ts draws it. The face is one platform that follows
 * the slope under his feet; he is carried down with it, kept off its ends, and never hurt. At the end it ends the level by itself: he opens his eyes, and there is nowhere left to go.
 */
import type { PieceHost } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';
import { sound } from '../audio.ts';
import { drawSentry } from '../hallArt.ts';
import { BROW, breathOf, END, FACE, FLOOR, levelAt, newBrow, PARTS, slopeOf, stepBrow, surface, topOf, type BrowEvent, type BrowLaid, type BrowRun } from '../brow.ts';
import { drawBrow, drawBrowWalls, drawGood, newBrowLook, petalOver, type BrowLook } from '../browArt.ts';

export class BrowRoom {
  run: BrowRun;
  readonly log: Array<{ t: number; what: BrowEvent | 'petal' }> = [];
  caught = 0;
  private look: BrowLook = newBrowLook();
  private plat: Platform | null = null;
  /** the petal over the right spot: since when (s), and since it was caught */
  private petal = { t: 0, got: 0, n: -1 };

  constructor(readonly at: BrowLaid) { this.run = newBrow(false); }

  /** he comes in at x (from the face's middle), the three behind him */
  enter(easy: boolean, x: number) { this.run = newBrow(easy, x); this.look = newBrowLook(); this.petal = { t: 0, got: 0, n: -1 }; }

  /** the face under his feet, and he with it */
  private carry(host: PieceHost, on: boolean) {
    if (!this.plat || !host.platforms.includes(this.plat)) this.plat = host.platforms.find((q) => q.id === this.at.plat) ?? null;
    const f = this.plat, p = host.player;
    if (!f) return;
    f.y = this.at.y + surface(this.run, Math.max(-BROW.half, Math.min(BROW.half, p.x - this.at.x)));
    // (coming down on it, or as it slides back up under a hop of his, he is on it, never in it)
    if (on || p.y > f.y) { p.y = f.y; if (p.vy < 0) p.vy = 0; }
  }

  step(dt: number, host: PieceHost) {
    const p = host.player, s = this.run, on = p.grounded && host.standingOnId === this.at.plat, x = p.x - this.at.x, slope = slopeOf(s, dt);
    for (const what of stepBrow(s, dt, x, !p.grounded)) this.heard(what, host);
    if (on) p.x += slope * dt;
    this.carry(host, on);
    this.float(dt, host);
    // the view goes down with the face, the hall in its middle, and at the end it goes back till he is seen whole
    const whole = s.done > END.back[0], up = host.view.h > host.view.w, y0 = this.at.y + topOf(s);
    host.frame({ x0: this.at.x - FACE.hall / 2 - 30, x1: this.at.x + FACE.hall / 2 + 30, y0: y0 - (whole ? 235 : 215), y1: whole ? this.at.y + FLOOR + 30 : y0 + 330, foot: up ? (whole ? 0.82 : 0.68) : 0.98, still: 'both' });
    if (s.done) host.show();
  }
  places(host: PieceHost) {
    const p = host.player, x = p.x - this.at.x;
    if (Math.abs(x) > BROW.edge) { p.x = this.at.x + Math.sign(x) * BROW.edge; p.vx = 0; }
    this.carry(host, p.grounded && host.standingOnId === this.at.plat);
  }
  /** the picture is his from the last part on: no thumb moves him, there is nothing to do but look */
  holdsHim(): boolean { return this.run.done > END.back[0]; }
  ends(): boolean { return this.run.done > END.over; }

  private heard(what: BrowEvent, host: PieceHost) {
    this.log.push({ t: host.t, what });
    if (what === 'tips') sound.playStoneHears();
    else if (what === 'shoves') sound.playPuzzle('lift');
    // (each a note lower)
    else if (what === 'place') { this.look.fell[this.run.n - 1] = this.run.t; sound.playRock(); sound.playRoadStep(-2 * this.run.n); }
    else if (what === 'slides') sound.playRockWarn();
  }
  /** it hangs over the right spot: at the first part, on Easy at every one */
  private float(dt: number, host: PieceHost) {
    const s = this.run, q = this.petal, p = host.player;
    if (q.got) { q.got += dt; if (q.got > 0.5) q.got = 0; return; }
    if (!s.part || s.done || (s.n > 0 && !s.easy) || s.part.t > breathOf(s) + 4 || q.n === s.n) return;
    q.t += dt;
    const x = petalOver(s, levelAt);
    if (Math.abs(x - (p.x - this.at.x)) < 27 && Math.abs(this.at.y + surface(s, x) - 122 - (p.y - 42)) < 50) { q.got = 0.01; q.n = s.n; this.caught++; sound.playFlowerPickup(this.caught); this.log.push({ t: host.t, what: 'petal' }); }
  }
  /** over the right spot now, or null (px in the world) */
  petalAt(): { x: number; y: number; t: number; got: number } | null {
    const s = this.run, q = this.petal;
    if (!q.got && (!s.part || s.done || (s.n > 0 && !s.easy) || s.part.t > breathOf(s) + 4 || q.n === s.n)) return null;
    const x = petalOver({ ...s, n: Math.min(s.n, PARTS.length - 1) }, levelAt);
    return { x: this.at.x + x, y: this.at.y + surface(s, x) - 122 + 4 * Math.sin(q.t * 3), t: q.t, got: q.got };
  }

  draw(c: CanvasRenderingContext2D, host: PieceHost) {
    const s = this.run, his = host.player.x - this.at.x;
    c.save();
    c.translate(this.at.x, this.at.y);
    drawBrow(c, s, this.look, his);
    drawBrowWalls(c);
    s.three.forEach((q, i) => drawSentry(c, {
      i, x: q.x, f: his < q.x ? -1 : 1, wait: 0, goes: q.goes, look: s.back > 0.7 ? 1 : s.back > 0 ? 2 : 0, lookT: 0, round: 0,
      // (the moss goes up a second time, and stays up)
      moss: s.done > END.moss + i * 0.12 ? 0.9 - Math.min(0.45, s.done - END.moss - i * 0.12) : 0,
    }, surface(s, q.x), s.t));
    drawGood(c, s);
    c.restore();
  }
}
