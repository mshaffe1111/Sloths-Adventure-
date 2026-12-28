/**
 * pieces/mothMeetPiece — THE WAY IN (8-5; ENG-W5F, the lead 12-25: "way in first"): out of a dark wood, up through its leaves on to the roof of it, and for the first time tonight there is nothing over him but
 * stars. There she sits on a flower and minds her own business. His hands close on her feet by themselves; she takes fright, and up she goes with him: over firm ground, so nothing can be lost. The bank behind her
 * is too high for his own two hops: his flick pushes him off her and up on to it. "Sorry!" Who only hangs on is set down again, and she goes back to her flower. So he knows what she is before anything is under him but
 * a floor. No stage id, world number or x of its own.
 */
import { SecondFlick } from './secondFlick.ts';
import { crownsThere, drawCanopy, layCanopy, layTops } from '../nightCrowns.ts';
import { drawCrown, drawHangs, drawHole, drawLeafDeep, drawLeafRoof, drawLitLeaves, drawPuff, drawWoodBack, hangsOf, loadInWood, loadNightWood, type Hang } from '../nightWood.ts';
import { mothPaint } from '../mothArt.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import { FreshThumb } from '../freshThumb.ts';
import { drawHeroSloth } from '../vectorArt.ts';
import { MOTH, newMoth, type Moth, type MothRow } from '../moth.ts';
import { drawBud, drawMoth, overHer, sayWords } from './mothPiece.ts';

/** his hands close from this near (px across, up or down); so long till she is up (s) and so high (px); she holds him so long (s), sets him down so fast (px/s), and can be taken again so long after she sits (s);
 *  what a push gives him over at least (px/s); the look round as he comes out of the leaves (s), so wide (times) */
export const MEET = { near: 48, tall: 96, rises: 0.45, high: 150, holds: 2.4, down: 170, again: 0.7, over: 170, look: 1.5, wide: 1.5, /** she flies on ahead: so fast (px/s) */ goes: 520 } as const;
const BOX = { x0: 0, y0: 0, x1: 0, y1: 0 };
type Mode = 'sits' | 'holds' | 'back' | 'dropped' | 'goes';

/** the wood's own dark: over his head, in it, the mass of its leaves, one that flies; gray, and in the level's night (nothing under the roof may look like the sky he comes out under) */
const GRAY_WOOD = { dark: 0.34, veil: '#0d0d14', over: '#23232b', mass: '#2b2b34', leaf: '#6a7466' } as const;
const NIGHT_WOOD = { dark: 0.3, veil: '#040817', over: '#070e22', mass: '#0b1731', leaf: '#4b7d78' } as const;
/** how deep the leaves hang under the roof at x (px): where they are thin he is seen standing right under them */
export const leavesHang = (W: NonNullable<MothRow['meets']>, x: number): number => (Math.abs(x - W.light.x) < W.light.half ? 26 : 88);

export class MothMeetPiece implements StagePiece {
  readonly kind = 'mothMeet';
  readonly layers: readonly PieceLayer[] = ['wall', 'world', 'front'];
  readonly m: Moth;
  quiet = false;
  mode: Mode = 'sits';
  readonly got: number[] = [];
  readonly log: Array<{ t: number; what: 'out' | 'take' | 'push' | 'down' | 'over'; x: number; y: number }> = [];
  private t = 9;
  private ox = 0;
  private oy = 0;
  /** how far he is out of the wood (0 in it, 1 on its roof), and how long since he first came out (s; under 0: not yet) */
  private out = 0;
  private since = -1;
  /** his head has come into the leaves: s since, and where (they fly on that very frame) */
  private puff = { t: 9, x: 0 };
  /** her light, on its way over the leaves (x; NaN: not yet), once */
  private gleam = NaN;
  private sprung = 9;
  private said: { text: string; t: number } | null = null;
  private readonly fresh: FreshThumb;
  private readonly second = new SecondFlick();
  private readonly sat: { x: number; y: number };
  private readonly roof: number;
  constructor(host: PieceHost, readonly row: MothRow) { this.m = newMoth({ ...row }); this.sat = { x: row.x, y: row.y }; this.roof = row.meets!.roof; this.fresh = new FreshThumb(host); this.sit(); this.t = 9; }
  private get has(): boolean { return this.mode === 'holds'; }
  private sit() { const m = this.m; m.x = this.sat.x; m.y = this.sat.y; m.vx = m.vy = 0; m.mode = 'wait'; m.glad = true; m.kicks = 0; this.mode = 'sits'; this.t = 0; }
  carries(): boolean { return this.has; }
  busy(): boolean { return this.has; }
  holdsHim(): boolean { return this.fresh.holds(); }
  hasTheWord(): boolean { return !!this.said; }
  leaves() { this.said = null; if (this.mode !== 'goes') this.sit(); }
  comes() { this.sit(); this.t = 9; }
  idle(dt: number) { this.sprung += dt; }
  private note(host: PieceHost, what: MothMeetPiece['log'][number]['what']) { this.log.push({ t: host.t, what, x: host.player.x, y: host.player.y }); }
  step(dt: number, host: PieceHost) {
    const p = host.player, m = this.m, W = this.row.meets!;
    this.t += dt; this.sprung += dt; m.t += dt;
    if (this.said && (this.said.t += dt) > 1) this.said = null;
    this.puff.t += dt; if (p.vy < 0 && p.y - 74 < this.roof + 40 && p.y > this.roof && this.puff.t > 0.7) this.puff = { t: 0, x: p.x };
    // (she goes by up there before he has met her: a little ahead of him all the way to the thin place, and on)
    if (Number.isNaN(this.gleam)) { if (p.x > W.gleam && p.y > this.roof + 60) this.gleam = p.x - 330; } else if (this.gleam < this.sat.x) this.gleam += (this.gleam - p.x > 250 && this.gleam < W.light.x + 30 ? 70 : 430) * dt;
    // (up through the leaves: the wood is under him, and he sees where he is)
    const up = p.y < this.roof + 6 || p.x > W.x1;
    this.out = Math.max(0, Math.min(1, this.out + (up ? 3 : -3) * dt));
    if (this.since < 0 && p.y < this.roof - 4) { this.since = 0; this.note(host, 'out'); } else if (this.since >= 0) this.since += dt;
    if (this.since >= 0 && this.since < MEET.look && !this.has) { BOX.x0 = p.x - 150; BOX.x1 = Math.max(p.x + 150, this.sat.x + 60); BOX.y0 = this.roof - 330; BOX.y1 = p.y + 40; host.frame({ ...BOX, wide: MEET.wide, rate: 5 }); }
    // (him, her, and the bank he is to get on to)
    else if (up && p.x < this.row.x1 + 120 && this.sat.x - p.x < 420) { BOX.x0 = Math.min(p.x, m.x) - 60; BOX.x1 = Math.max(p.x + 60, this.row.x1 + 130); BOX.y0 = Math.min(p.y - 100, m.y - 40, W.top - 90); BOX.y1 = this.roof + 30; host.frame({ ...BOX, wide: 1.4, rate: 4 }); host.focus(BOX); }
    if (this.mode === 'holds') {
      const k = Math.min(1, this.t / MEET.rises), top = this.sat.y - MEET.high * k * (2 - k);
      if (this.t < MEET.holds) { m.vy = (top - m.y) / dt; m.y = top; m.vx = 0; m.x = this.sat.x + 3 * Math.sin(host.t * 9); } else { m.vy = MEET.down; m.y = Math.min(this.sat.y, m.y + MEET.down * dt); }
      p.jumpsLeft = this.second.jumps(host); p.isDoubleJumping = false; p.vx = 0; p.vy = -110;
    } else if (this.mode === 'back') {
      // (she sets him down, shakes herself, and sits again as if nothing had been)
      const d = this.sat.y - m.y; m.y += d * Math.min(1, 8 * dt); if (this.t > 0.4) this.sit();
    } else if (this.mode === 'dropped') {
      m.vy = Math.min(800, m.vy + 2400 * dt); m.y += m.vy * dt; m.x += (this.sat.x - m.x) * Math.min(1, 9 * dt);
      if (m.y >= this.sat.y + 8) { m.y = this.sat.y + 8; m.vy = 0; this.mode = 'goes'; this.t = 0; m.mode = 'bud'; m.t = 0; this.sprung = 0; sound.playBounce(); }
    } else if (this.mode === 'goes' && this.t > 0.12) {
      // (away from him, on ahead)
      const to = W.goes, dx = to.x - m.x, dy = to.y - m.y, d = Math.hypot(dx, dy), by = Math.min(d, MEET.goes * dt), low = m.y > W.top - 60;
      m.mode = 'home'; if (d > 1) { if (low) m.y -= by; else { m.x += (dx / d) * by; m.y += (dy / d) * by; } } m.vx = d > 4 && !low ? MEET.goes * 0.5 : 0; if (d <= 4) m.mode = 'wait';
      // (he has not got up there: she comes back, or he has nothing to get up with)
      if (p.grounded && p.y > W.top + 40 && this.t > 0.5) { m.mode = 'home'; this.mode = 'back'; this.t = 0; m.x = this.sat.x; m.y = this.sat.y - 220; }
      else if (p.grounded && p.y <= W.top + 4 && this.log[this.log.length - 1]?.what === 'push') this.note(host, 'over');
    }
  }
  places(host: PieceHost): boolean {
    const p = host.player, m = this.m;
    if (this.has) {
      if (p.isDoubleJumping && p.jumpsLeft === 0) {
        const s = host.steer ?? 0;
        this.mode = 'dropped'; this.t = 0; m.mode = 'drop'; m.t = 0; m.kicks = 1; m.vy = MOTH.down;
        host.toss?.(MOTH.up, s < 0 ? -MEET.over : MEET.over);
        this.said = { text: 'Sorry!', t: 0 }; this.note(host, 'push'); sound.playKnock();
        return false;
      }
      this.ox *= 0.7; this.oy *= 0.7;
      p.x = m.x + this.ox; p.y = m.y + MOTH.hang + this.oy; p.vx = 0; p.vy = 0; p.grounded = false;
      const floor = this.sat.y + MOTH.hang;
      if (this.t > MEET.holds && p.y >= floor - 2) { this.mode = 'back'; this.t = 0; m.mode = 'home'; p.y = floor - 3; p.vy = 60; this.note(host, 'down'); this.fresh.setBack(); }
      return true;
    }
    if (!this.quiet && this.mode === 'sits' && this.t > MEET.again && Math.abs(p.x - m.x) < MEET.near && Math.abs(p.y - MOTH.hang - m.y) < MEET.tall) {
      this.second.took(host); this.mode = 'holds'; this.t = 0; m.mode = 'held'; m.t = 0; m.glad = false; m.mood = 0; this.ox = p.x - m.x; this.oy = p.y - MOTH.hang - m.y; this.said = null;
      p.grounded = false; p.jumpsLeft = 1; p.isDoubleJumping = false; p.vy = 0; p.facing = 1;
      this.note(host, 'take'); sound.playKnock();
      return true;
    }
    return false;
  }
  respawn() { this.sit(); this.fresh.setBack(); }
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean { if (!this.has) return false; drawHeroSloth(ctx, { ...host.player, hanging: true, grounded: false }, host.t); return true; }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const W = this.row.meets!, v = host.view, x0 = v.x - 40, x1 = v.x + v.w + 40;
    // (in paint, behind everything: the wood he stands in. No star is seen from down there but in its hole)
    if (layer === 'wall') { if (mothPaint.on && this.out < 1 && W.x0 < x1 && W.x1 > x0 && loadInWood()) drawWoodBack(ctx, Math.max(x0, W.x0), Math.min(x1, W.x1), W.floor, v.x, 1 - this.out); return; }
    if (layer === 'world') {
      // (in paint the wood's dark lies behind him, not on him)
      if (mothPaint.on && this.out < 1 && W.x0 < x1 && W.x1 > x0) { const a = Math.max(x0, W.x0), b = Math.min(x1, W.x1); ctx.save(); ctx.globalAlpha = NIGHT_WOOD.dark * (1 - this.out); ctx.fillStyle = NIGHT_WOOD.veil; ctx.fillRect(a, this.roof - 900, b - a, W.floor - this.roof + 2100); this.rims(ctx, host, a, b); ctx.restore(); if (loadInWood()) (drawHangs(ctx, (this.hangs ??= hangsOf(Math.max(0, W.x0), W.x1 - 40, W.light.x, (x) => host.platforms.reduce((m, q) => (!q.broken && q.height > 100 && x >= q.x && x < q.x + q.width ? Math.min(m, q.y - this.roof) : m), W.floor - this.roof))), a, b, this.roof, host.t, 1 - this.out), drawHole(ctx, W.light.x, this.roof, 1 - this.out, 'rays')); }
      this.sky(ctx, x0, x1, v.y - 40, host);
      if (mothPaint.on && this.out > 0 && W.x0 < x1 && W.x1 > x0 && crownsThere()) { ctx.save(); ctx.beginPath(); ctx.rect(x0, v.y - 40, Math.min(x1, W.x1) - x0, this.roof - v.y + 60); ctx.clip(); drawCanopy(ctx, this.tops ??= layTops(W.x0, W.x1 - 30, this.roof), v, this.out, 0, host.t); ctx.restore(); }
      // (her flower, on the roof: its stalk goes into the leaves)
      // (from down in the wood nothing of her is seen)
      if (this.out <= 0) return;
      ctx.save(); ctx.globalAlpha = this.out; ctx.beginPath(); ctx.rect(this.sat.x - 160, this.roof - 700, 320, 700); ctx.clip();
      drawBud(ctx, { x: this.sat.x, y: this.sat.y + MOTH.tall + 4, on: 60 }, false, false, 0.3, this.sprung, host.t, null); ctx.restore();
      if (!this.quiet) { ctx.save(); ctx.globalAlpha = this.out; drawMoth(ctx, this.m, host.t, this.has, this.mode === 'sits' ? this.m.x + 100 : host.player.x); ctx.restore(); } // (she looks at her stars, not at him)
      return;
    }
    if (W.x0 < x1 && W.x1 > x0) { this.foot = Math.min(v.y + v.h + 20, W.floor + 700); this.wood(ctx, Math.max(x0, W.x0), mothPaint.on && this.out < 1 ? x1 : Math.min(x1, W.x1), W.floor, host.t, host); }
    if (this.said) sayWords(ctx, this.said, host, overHer(host, this.m));
  }
  /** gray: stars over the roof, and none under it */
  private sky(ctx: CanvasRenderingContext2D, x0: number, x1: number, y0: number, host: PieceHost) {
    if (this.out <= 0 || y0 > this.roof || mothPaint.on) return; // (its own sky is full of them)
    drawStars(ctx, x0, x1, y0, this.roof - 60, this.out, () => 1, host.platforms);
  }
  /** in paint: a line of light on the grass of every step: on a phone in daylight he sees where he can stand (the lead, 12-25) */
  private rims(ctx: CanvasRenderingContext2D, host: PieceHost, x0: number, x1: number) {
    const W = this.row.meets!; ctx.lineCap = 'round';
    for (const [w, c, a, in_] of [[20, '#5f9aa8', 0.14, 14], [10, '#79b4bd', 0.24, 9], [3, '#c4e4de', 0.6, 3]] as const) {
      ctx.globalAlpha = a * (1 - this.out); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath();
      for (const q of host.platforms) { if (q.art === 'kit' || q.broken || q.x >= W.x1 - 2 || q.x + q.width < x0 || q.x > x1 || q.y < this.roof + 20) continue; const l = Math.max(q.x + in_, x0), r = Math.min(q.x + q.width - in_, x1); ctx.moveTo(l, q.y + 2); for (let x = l + 8; x < r; x += 17) ctx.lineTo(x, q.y + 1 + 2.6 * Math.sin(x * 0.05) + 1.5 * Math.sin(x * 0.17)); ctx.lineTo(r, q.y + 2); }
      ctx.stroke();
    }
  }
  /** in paint: single leaves along the roof's edge, some of them caught by the starlight from above */
  private leafy(ctx: CanvasRenderingContext2D, x0: number, x1: number, t: number, down: number, alpha: number) {
    const W = this.row.meets!, y = this.roof + down, step = down ? 44 : 30, big = down ? 1.5 : 1; ctx.save(); ctx.globalAlpha = alpha;
    for (const [tone, from, turn, up] of [['#1a3350', 0, 0.9, 30], ['#2c5468', 0.37, -0.7, 14]] as const) {
      ctx.fillStyle = tone; ctx.beginPath();
      for (let c = Math.floor(x0 / step); c * step < Math.min(x1 + step, W.x1 - 20); c++) { const h = Math.abs(Math.sin((c + from + down) * 45.164) * 43758.5) % 1, x = (c + from) * step + 12 * h, thin = !down && leavesHang(W, x) < 60, z = (10 + 9 * h) * big, g = (h * 57) % 1, a = (down ? 3.1 * (g - 0.5) : turn * (h > 0.5 ? 1 : -1) * (0.5 + g)) + 0.06 * Math.sin(t * 1.3 + c), ly = y + (thin ? 6 : up + 26 * h + (down ? 96 * (g - 0.5) : 0)); ctx.moveTo(x + z * Math.cos(a), ly + z * Math.sin(a)); ctx.ellipse(x, ly, z, z * 0.42, a, 0, 7); }
      ctx.fill();
    }
    ctx.restore();
  }
  /** in paint: her light goes by over the wood: warm, and only between the leaves */
  private shine(ctx: CanvasRenderingContext2D, k: number) {
    if (Number.isNaN(this.gleam) || this.gleam >= this.sat.x) return;
    const x = this.gleam, y = this.roof - 10, a = k * Math.min(1, (this.sat.x - x) / 160), R = 230, g = ctx.createRadialGradient(x, y, 4, x, y, R); g.addColorStop(0, `rgba(255,250,226,${0.95 * a})`); g.addColorStop(0.16, `rgba(240,238,236,${0.66 * a})`); g.addColorStop(0.45, `rgba(204,216,246,${0.26 * a})`); g.addColorStop(1, 'rgba(190,206,246,0)');
    ctx.fillStyle = g; ctx.fillRect(x - R, y - R, 2 * R, 2 * R);
  }
  private tops: ReturnType<typeof layTops> | null = null;
  /** in paint: crown over crown over him, laid once */ private crowns: ReturnType<typeof layCanopy> | null = null;
  /** in paint: what hangs out of the crown, found once */ private hangs?: Hang[];
  /** the foot of what is seen: the leaves go no further down */ private foot = 0;
  /** gray: the wood. In it: dark, its leaves a low ceiling with him under it; on its roof: one thick mass of leaves, and nothing of the wood is seen */
  private wood(ctx: CanvasRenderingContext2D, x0: number, x1: number, floor: number, t: number, host: PieceHost) {
    const y = this.roof, k = this.out, W = this.row.meets!, paint = mothPaint.on, leaves = paint && loadNightWood(), inn = leaves && loadInWood(), high = inn && crownsThere(), C = paint ? NIGHT_WOOD : GRAY_WOOD;
    ctx.save();
    ctx.globalAlpha = (paint ? 0.1 : C.dark) * (1 - k); ctx.fillStyle = C.veil; if (k < 1) ctx.fillRect(x0, y - 900, x1 - x0, floor - y + 2100);
    ctx.globalAlpha = 1 - k; ctx.fillStyle = C.over; if (k < 1 && !inn) ctx.fillRect(x0, y - 900, x1 - x0, 912); // (over the ceiling: nothing to see from down there)
    if (leaves) { const v1 = this.foot, b = Math.min(x1, W.x1); if (k > 0 && v1 > y + 60) { ctx.globalAlpha = k; drawLeafDeep(ctx, x0, b, y + 60, v1, y); } ctx.globalAlpha = high ? k : 1; if (!high || k > 0) drawLeafRoof(ctx, x0, b, y, k < 1 ? W.light : null, t, inn ? k : 1); ctx.globalAlpha = 1;
      if (high && k < 1) drawCanopy(ctx, this.crowns ??= layCanopy(W.x0, W.x1 + 700, y, W.light), host.view, 1 - k, k, t, () => this.shine(ctx, 1 - k)); else if (inn && k < 1) { if (x1 > b) { ctx.globalAlpha = 1 - k; drawLeafRoof(ctx, b, x1, y, null, t); ctx.globalAlpha = 1; } drawCrown(ctx, x0, x1, y, y - 900, 1 - k, W.light); } /* (from down there the crown goes on over the bank too: its bare rock stood at the picture's edge) */ } else {
    ctx.globalAlpha = k; ctx.fillStyle = C.mass; if (k > 0) ctx.fillRect(x0, y + 26, x1 - x0, floor - y + 700);
    ctx.globalAlpha = 1; ctx.beginPath(); ctx.fillStyle = C.mass;
    for (let c = Math.floor(x0 / 46); c * 46 < Math.min(x1 + 46, W.x1 - 40); c++) { const h = Math.abs(Math.sin(c * 12.9898) * 43758.5) % 1, x = c * 46, r = 34 + 16 * h, s = 2 * Math.sin(t * 1.3 + c), d = Math.min(leavesHang(W, x - r), leavesHang(W, x), leavesHang(W, x + r)) < 60 ? 0.3 : 1; ctx.moveTo(x + r, y + 34 * d + s); ctx.ellipse(x, y + 34 * d + s, r * (0.6 + 0.4 * d), (26 + 14 * h) * d, 0, 0, 7); }
    ctx.fill();
    // (and under the roof it goes on, leaf under leaf, darker and darker)
    if (paint) { this.leafy(ctx, x0, x1, t, 0, 1); if (k > 0) for (const [down, a] of [[64, 0.62], [138, 0.42], [226, 0.28], [330, 0.17], [450, 0.09]] as const) this.leafy(ctx, x0, x1, t, down, a * k); }
    }
    // (her light goes by over them: in paint the leaves stand before it)
    if (inn && !high && k < 1 && !Number.isNaN(this.gleam) && this.gleam < this.sat.x) { const x = this.gleam, a = (1 - k) * Math.min(1, (this.sat.x - x) / 160), g = ctx.createRadialGradient(x, y - 6, 6, x, y - 6, 170); g.addColorStop(0, `rgba(250,246,222,${0.42 * a})`); g.addColorStop(0.35, `rgba(222,228,240,${0.2 * a})`); g.addColorStop(1, 'rgba(200,214,240,0)'); ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(x - 170, y - 176, 340, 340); drawLitLeaves(ctx, x, y, 130, a, t); }
    else if (!high && k < 1 && !Number.isNaN(this.gleam) && this.gleam < this.sat.x) { const x = this.gleam, a = (1 - k) * Math.min(1, (this.sat.x - x) / 160), g = ctx.createRadialGradient(x, y + 16, 6, x, y + 16, 150); g.addColorStop(0, `rgba(236,238,255,${0.62 * a})`); g.addColorStop(0.4, `rgba(214,219,250,${0.24 * a})`); g.addColorStop(1, 'rgba(214,219,250,0)'); ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(x - 150, y - 134, 300, 300);
      ctx.fillStyle = '#f4f4ff'; ctx.beginPath(); for (let c = Math.floor((x - 90) / 23); c * 23 < x + 90; c++) { const h = Math.abs(Math.sin(c * 78.233) * 43758.5) % 1, r = Math.max(0, (1 - Math.abs(c * 23 - x) / 90) * (3 + 5 * h)); ctx.moveTo(c * 23 + r, y + 10 + 46 * h); ctx.arc(c * 23, y + 10 + 46 * h, r, 0, 7); } ctx.globalAlpha = a; ctx.fill(); }
    // (starlight through a thin place in them: there)
    if (inn) { if (k < 1) { ctx.globalAlpha = 1; drawHole(ctx, W.light.x, y, 1 - k); } }
    else if (k < 1) { const L = W.light; ctx.fillStyle = '#dfe3f6'; ctx.globalAlpha = (1 - k) * (0.13 + 0.03 * Math.sin(t * 1.7)); ctx.beginPath(); ctx.moveTo(L.x - 34, y - 6); ctx.lineTo(L.x + 34, y - 6); ctx.lineTo(L.x + 92, L.y); ctx.lineTo(L.x - 92, L.y); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = (1 - k) * 0.9; ctx.beginPath(); for (const [dx, dy, r] of [[-22, 30, 5], [-6, 14, 8], [12, 34, 6], [24, 12, 4], [2, 54, 4], [-30, 52, 3]] as const) { ctx.moveTo(L.x + dx + r, y + dy); ctx.arc(L.x + dx, y + dy, r, 0, 7); } ctx.fill(); }
    // (he bursts out: leaves fly)
    if (inn && this.puff.t < 0.9) { ctx.globalAlpha = 1; drawPuff(ctx, this.puff.x, y, this.puff.t); }
    else if (this.puff.t < 0.9) { const o = this.puff, u = o.t; ctx.fillStyle = C.leaf; ctx.globalAlpha = 1 - u / 0.9; for (let i = 0; i < 12; i++) { const a = -Math.PI * (0.12 + 0.76 * (i / 11)), s = 210 + 70 * ((i * 7) % 3); ctx.save(); ctx.translate(o.x + Math.cos(a) * s * u, y + 10 + Math.sin(a) * s * u * 1.5 + 420 * u * u); ctx.rotate(i + u * 7); ctx.beginPath(); ctx.ellipse(0, 0, 13, 6, 0, 0, 7); ctx.fill(); ctx.restore(); } }
    ctx.restore();
  }
}
/** the pictures of the wood she is met in, asked for as a level with her begins, and in no other (pieceLoads.test.ts) */
export const warmWood = (): void => { loadNightWood(); loadInWood(); crownsThere(); };
export const MOTH_MEET_PIECE: PieceKind = { id: 'mothMeet', start: (stage, host) => { mothPaint.on = !stage.gray; if (!(stage.moths?.length === 1 && stage.moths[0].meets)) return null; if (mothPaint.on) warmWood(); return new MothMeetPiece(host, stage.moths[0]); } };
/** gray: stars, each always in its own place; `there`: how much of one is seen at (x, y), 0..1; none before a rock */
export function drawStars(ctx: CanvasRenderingContext2D, x0: number, x1: number, y0: number, y1: number, alpha: number, there: (x: number, y: number) => number, rocks: PieceHost['platforms']): void {
  const near = rocks.filter((q) => !q.broken && q.x < x1 && q.x + q.width > x0 && q.y < y1 + 80);
  ctx.save(); ctx.fillStyle = '#e9e6f4';
  for (let c = Math.floor(x0 / 90); c * 90 < x1; c++) for (let r = Math.floor(y0 / 90); r * 90 < y1; r++) { const h = Math.abs(Math.sin(c * 127.1 + r * 311.7) * 43758.5) % 1, k = (h * 97) % 1, x = c * 90 + 80 * h, y = r * 90 + 70 * k, z = 2 + 3 * ((h * 31) % 1), a = y > y1 || near.some((q) => x > q.x - 4 && x < q.x + q.width && y > q.y - 6 && y < q.y + q.height) ? 0 : there(x, y); if (a > 0) { ctx.globalAlpha = alpha * a; ctx.fillRect(x, y, z, z); } }
  ctx.restore();
}
