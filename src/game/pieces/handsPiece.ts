/**
 * pieces/handsPiece — HIS TWO HANDS running on a stage (hands.ts, ENG-W6LEAF; direct/lay.ts Beat.hands): he walks to the wall and it is his thumbs' (thumbs.ts):
 * the piece asks for both, reads them as hands, and gives them back as he stands on top, walks off, or is put back. It moves him, draws him with the arms he
 * has, shows each thumb's place on the glass, and keeps him in the picture over his thumbs either way he holds the phone. All of it from the stage's row.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { sound } from '../audio.ts';
import { vibrate } from '../haptics.ts';
import { HANDS, HandsWall, HandThumbs, type HandsGlass, type HandsSay, type Side, type StageHands } from '../hands.ts';
import { drawFx } from '../bossFx.ts';
import { drawPokeyOn, drawWall, put, warmHands } from '../handsArt.ts';

/** this near its middle, at its foot, he is at the wall (px) */
const NEAR = 46, WIDE = 170;
/** where a thumb lies when nobody has said (a share of the screen: across from its own side, down) */
export const REST = { upright: { x: 0.24, y: 0.8 }, sideways: { x: 0.13, y: 0.66 } } as const;
/** he hangs this far down the screen, over the thumbs; and, the thumbs on the holds themselves, lower */
const EYE = { rest: { upright: 0.5, sideways: 0.62 }, touch: { upright: 0.6, sideways: 0.7 } } as const;
interface Bit { x: number; y: number; t: number }

export class HandsPiece implements StagePiece {
  readonly kind = 'hands';
  readonly layers: readonly PieceLayer[] = ['back', 'world', 'front', 'screen'];
  readonly row: StageHands;
  readonly wall: HandsWall;
  readonly thumbs: HandThumbs;
  /** he is on it: his thumbs are its */
  on = false;
  private away = false;
  private readonly bits: Bit[] = [];
  /** what he has done himself, each once: a hand moved. Until both have, a pale thumb shows how */
  private readonly moved: [number, number] = [0, 0];
  /** he has pulled himself up: no thumb needs to show him */
  private pulls = false;
  private white = 0;
  private bolt = 0;
  private glass: HandsGlass = { w: 390, h: 844, zoom: 1, x: 0, y: 0 };

  constructor(row: StageHands, host: PieceHost) {
    this.row = row;
    this.wall = new HandsWall(row, host.easy);
    this.thumbs = new HandThumbs(this.wall, () => this.glass, row.way ?? 'rest');
    warmHands();
  }
  settle() { warmHands(); }
  private look(host: PieceHost) { const v = host.view; this.glass = { w: v.w * v.zoom, h: v.h * v.zoom, zoom: v.zoom, x: v.x, y: v.y }; }
  /** the view's own zoom as he comes to the wall: the picture is framed by it, never by the framed one */
  private base = 1;
  private open(host: PieceHost) { this.on = true; this.base = host.view.zoom; this.away = false; this.wall.again(); this.thumbs.leave = 0; host.thumbs?.(this.thumbs); }
  private shut(host: PieceHost) { this.on = false; host.thumbs?.(null); }

  step(dt: number, host: PieceHost) {
    const p = host.player, w = this.wall, row = this.row;
    this.look(host);
    if (!this.on) {
      const by = Math.abs(p.x - row.x) < NEAR && Math.abs(p.y - row.foot) < 6 && p.grounded;
      if (Math.abs(p.x - row.x) > NEAR * 2) this.away = false;
      if (by && !this.away && w.state !== 'over') this.open(host);
      return;
    }
    const had = w.hands.map((h) => h.hold);
    w.step(dt);
    if (w.hands.some((h) => h.hold && h.py > HANDS.pull * 0.6)) this.pulls = true;
    w.hands.forEach((h, i) => { if (h.hold && had[i] !== h.hold && h.from) this.moved[i]++; });
    for (const s of w.says) this.say(s, host);
    w.says.length = 0;
    if (w.rolls) host.shake(0.09);
    for (const b of this.bits) b.t += dt;
    while (this.bits.length && this.bits[0].t > 0.45) this.bits.shift();
    this.white = Math.max(0, this.white - dt * 2.6); this.bolt = Math.max(0, this.bolt - dt * 2.2);
    // (he is where his hands have him: nothing else moves him now)
    Object.assign(p, { x: w.x, y: w.y + HANDS.feet, vx: 0, vy: 0, grounded: w.state === 'stands' || w.state === 'over', climbing: false, hanging: false });
    if (w.state === 'over') { this.shut(host); return; }
    if (this.thumbs.leave) { p.x = row.x + this.thumbs.leave * 6; p.facing = this.thumbs.leave; p.vx = this.thumbs.leave * 220; this.away = true; this.shut(host); return; }
    // (all but the whole view, so it stays where it is across, and he stays over the thumbs)
    const tall = this.glass.h > this.glass.w, eye = EYE[row.way ?? 'rest'][tall ? 'upright' : 'sideways'], vw = this.glass.w / this.base, vh = this.glass.h / this.base;
    host.frame({ x0: row.x - vw / 2 + 46, x1: row.x + vw / 2 - 46, y0: w.y - vh * eye + (tall ? 130 : 96), y1: w.y + vh * (1 - eye) * 0.62 });
  }
  private say(s: HandsSay, host: PieceHost) {
    const w = this.wall, last = [...w.hands].sort((a, b) => a.took - b.took)[0];
    if (s === 'grip' || s === 'caught') { sound.playVineGrab(); vibrate(14); this.bits.push({ x: last.x, y: last.y + 12, t: 0 }); }
    else if (s === 'miss') sound.playStep();
    else if (s === 'slide') { sound.playWhoosh(); }
    else if (s === 'slip') { sound.playSplash(1); vibrate([10, 20, 10]); }
    else if (s === 'flash') { this.white = 1; this.bolt = 1; host.show(); }
    else if (s === 'boom') { host.shake(0.6); vibrate([140]); sound.playBossSlam(); }
    else if (s === 'held') { vibrate([20, 40, 20]); }
    else if (s === 'shaken') sound.playWhoosh();
    else if (s === 'ledge') { sound.playLand(1); host.shake(0.12); }
    else if (s === 'up') sound.playCheckpoint();
  }
  respawn(host: PieceHost) { if (this.on) this.shut(host); this.wall.again(); this.away = false; }
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean { return this.on && drawPokeyOn(ctx, this.wall, host.t); }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, w = this.wall, row = this.row, t = host.t;
    if (layer === 'back') { drawWall(ctx, row.x - WIDE, row.x + WIDE, row.top, row.foot, v.y - 20, v.y + v.h + 20, row.ledges ?? []); return; }
    if (layer === 'world') {
      // (a hold a free hand would do well to have now is lit in that hand's colour)
      if (this.on) for (const s of [0, 1] as const) w.offers(s).forEach((h, k) => put(ctx, 'glow', s, h.x, h.y, (k ? 0.86 : 1) + 0.06 * Math.sin(t * 6), k ? 0.45 : 0.95));
      // (a hold that teaches: lit for its hand while both hold; broken, just too far, till he pulls himself up)
      const lesson = this.on ? w.lesson : null;
      if (lesson) put(ctx, lesson.far ? 'far' : 'glow', lesson.hand, lesson.hold.x, lesson.hold.y, 1 + 0.08 * Math.sin(t * 6), 0.9);
      for (const h of w.holds) {
        if (h.y < v.y - 40 || h.y > v.y + v.h + 40) continue;
        const on = w.hands.find((q) => q.hold === h), left = h.life !== undefined && h.held > 0 ? 1 - h.held / h.life : h.wet !== undefined && on ? 1 - on.took / w.wetFor(h) : 1;
        put(ctx, 'hold', h.lip ? 1 : h.wet !== undefined ? 2 : 0, h.x + (left < 0.5 ? Math.sin(t * 60) * 2 : 0), h.y + 4, 1, h.slick > 0 ? 0.55 : 1);
        if (h.wet !== undefined) for (const k of [0, 1]) { const u = (t * (on ? 1.9 : 0.7) + k * 0.5 + h.id * 0.3) % 1; put(ctx, 'drop', 0, h.x + (k ? 9 : -11), h.y + 20 + u * u * 70, 1, 1 - u); }
      }
      return;
    }
    if (layer === 'front') { for (const b of this.bits) for (const d of [-1, 1]) put(ctx, 'dust', 0, b.x + d * (10 + b.t * 50), b.y + b.t * 40, 0.8 + b.t, 1 - b.t / 0.45); return; }
    // (this layer is in the view's px: the glass is measured in the screen's)
    if (this.on && w.state !== 'climbs') { ctx.save(); ctx.scale(1 / v.zoom, 1 / v.zoom); this.drawGlass(ctx, t); ctx.restore(); }
  }
  /** each thumb's place on the glass, and the storm over all of it */
  private drawGlass(ctx: CanvasRenderingContext2D, t: number) {
    const g = this.glass, w = this.wall, tall = g.h > g.w, at = tall ? REST.upright : REST.sideways, was = ctx.globalAlpha;
    if (this.bolt > 0) drawFx(ctx, 'bolt', g.w * (w.shakes % 2 ? 0.16 : 0.84), 0, (g.h * 0.55 * 140) / 572, { h: g.h * 0.55, ax: 0.5, ay: 0, alpha: Math.min(1, this.bolt * 1.4) });
    if (this.white > 0) { ctx.globalAlpha = was * this.white * 0.62; ctx.fillStyle = '#f2f7ff'; ctx.fillRect(0, 0, g.w, g.h); ctx.globalAlpha = was; }
    const count = w.count, k = tall ? 1 : 0.92;
    ([0, 1] as const).forEach((s) => {
      const q = this.thumbs.at[s], h = w.hands[s], down = q.id !== null, home = { x: g.w * (s ? 1 - at.x : at.x), y: g.h * at.y };
      if (this.row.way === 'touch') { if (down) put(ctx, 'pad', s * 2 + 1, q.x, q.y, 0.8, 0.8); this.ghost(ctx, s, { x: (h.x - g.x) * g.zoom, y: (h.y - g.y) * g.zoom }, t); return; }
      const x = down ? q.x : Number.isNaN(q.x) ? home.x : q.x, y = down ? q.y : Number.isNaN(q.y) ? home.y : q.y;
      put(ctx, 'pad', s * 2 + (down ? 1 : 0), x, y, k * (down ? 1 + 0.14 * Math.max(0, 1 - h.took / 0.2) : 1 + 0.03 * Math.sin(t * 5)), down ? 0.95 : 0.9);
      // (the count: a ring shuts on it)
      if (!Number.isNaN(count)) put(ctx, 'close', 0, x, y, (1.5 - 0.86 * count) * k, down ? 0.9 : 0.6 + 0.4 * Math.sin(t * 24));
      else if (w.rolls) put(ctx, 'close', 0, x + Math.sin(t * 80 + s) * 4, y, 0.64 * k, 0.95);
      this.ghost(ctx, s, { x, y }, t);
    });
  }
  /** how, without a word: a pale thumb comes down on the left one's place, then the right one's; then lifts, goes up, comes down */
  private ghost(ctx: CanvasRenderingContext2D, s: Side, at: { x: number; y: number }, t: number) {
    const w = this.wall, h = w.hands[s], o = w.hands[1 - s];
    if (w.state === 'falls' || w.state === 'climbs' || !Number.isNaN(w.flash)) return;
    const u = (t * 0.62) % 1, up = tallStep(u), les = w.lesson;
    // (a hold just too far: the thumb that holds slides down, and he comes up)
    if (les?.far && !this.pulls && s !== les.hand && w.since > 0.9) { put(ctx, 'thumb', 0, at.x, at.y + 58 + Math.min(1, Math.max(0, (u - 0.2) / 0.45)) * 62, 1, 0.9 * Math.min(1, u * 8, (1 - u) * 6)); return; }
    // (nothing holds yet: one thumb down, then the other)
    if (!h.down && (s === 0 || o.down || o.hold) && this.moved[0] + this.moved[1] === 0) { put(ctx, 'thumb', 0, at.x, at.y + 58 + (1 - Math.min(1, u * 3)) * 60, 1, u < 0.85 ? 0.9 : 0); return; }
    // (both hold: the one whose turn it is lifts and goes up; once each)
    if (h.hold && o.hold && this.moved[s] === 0 && (s === 1 ? this.moved[1 - s] === 0 : this.moved[1 - s] > 0) && w.since > 0.9) put(ctx, 'thumb', 0, at.x + (up.lift ? 6 * (s ? 1 : -1) : 0), at.y + 58 - up.y * 62, up.lift ? 1.14 : 1, 0.9 * up.a);
  }
}
/** the pale thumb's way: down, lifted, up, down again, gone */
const tallStep = (u: number) => ({ y: u < 0.25 ? 0 : u < 0.6 ? (u - 0.25) / 0.35 : 1, lift: u > 0.2 && u < 0.62, a: Math.min(1, u * 8, (1 - u) * 6) });

export const HANDS_PIECE: PieceKind = { id: 'hands', start: (stage: GeneratedStage, host) => (stage.hands ? new HandsPiece(stage.hands, host) : null) };
