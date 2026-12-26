/**
 * pieces/mothQuietPiece — THE QUIET PLACE (8-5; ENG-W5F, the lead 12-25): the cliff's top, an old trunk, the whole sky. She sits at the edge with her back to him. He stands still, thumb off: she looks round at him, away
 * again, and then she has moved a little nearer. That is everybody's present. Who goes on standing still has her hover over him and let her feet down by herself: the one time she offers. He takes them with a hop
 * (nobody who only puts the phone down is carried off), and the one time she LISTENS: she goes up with him, and to this side and that as his thumb says, and over the great bough up there, where no hop
 * reaches, she sets him down among the ferns (the level lays what lies in them). Then she looks away as if nothing had been. Who walks on walks on. No stage id, world number or x of its own.
 */
import { SecondFlick } from './secondFlick.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { drawBowNet, drawNightFern, loadNightWood } from '../nightWood.ts';
import { sound } from '../audio.ts';
import { FreshThumb } from '../freshThumb.ts';
import { drawHeroSloth } from '../vectorArt.ts';
import { MOTH, newMoth, type Moth, type MothRow } from '../moth.ts';
import { mothPaint, mothReady, stalk } from '../mothArt.ts';
import { drawKitTree } from '../protoArt.ts';
import { drawStars } from './mothMeetPiece.ts';
import { drawMoth, overHer, sayWords } from './mothPiece.ts';

/** he stands still: she looks round after so long (s), for so long, and then comes nearer by so much of the way that is left; each time a little sooner. Beside him (px), she looks once more, and then she is over him */
export const QUIET = { first: 0.9, looks: 0.8, sooner: 0.7, nearer: 0.62, /** (never further from him than this after the first time) */ far: 270, beside: 120, over: 0.7, /** her feet hang so high over the floor (px), his hop reaches them from so near across */ feet: 176, near: 74,
  /** with him: up so fast, to the side so fast (px/s), so quickly (1/s); so long (s); down so fast */ up: 125, side: 210, by: 3.2, rides: 6.5, down: 190, /** she flutters over the ground so fast (px/s) */ goes: 460 } as const;
/** an old hunters' net hangs there, tied shut with a neat bow: Dot's line, word for word (the lead, 12-25: it moves here from 8-8; the first of three signs that somebody on the iron road helps badly on purpose). Said once,
 *  when he has had it in his picture for so long (s), and is so near (px) */
export const NET_SAYS = 'Those hunters left a net behind, tied shut with a bow. A bow, Pokey. With loops.';
const NET = { seen: 0.9, near: 210, up: 176 } as const;
const BOX = { x0: 0, y0: 0, x1: 0, y1: 0 };
type Mode = 'sits' | 'looks' | 'goes' | 'offers' | 'rides' | 'down' | 'home';

export class MothQuietPiece implements StagePiece {
  readonly kind = 'mothQuiet';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly m: Moth;
  quiet = false;
  mode: Mode = 'sits';
  readonly got: number[] = [];
  readonly log: Array<{ t: number; what: 'look' | 'nearer' | 'offer' | 'take' | 'bough' | 'down' | 'off'; x: number; y: number }> = [];
  /** s in this mode; s he has stood still; how often she has looked */
  private t = 0;
  still = 0;
  looked = 0;
  private to = 0;
  private ox = 0;
  private oy = 0;
  /** after a ride she has given enough: she sits, and only looks */
  private gave = false;
  /** how long he has had the net in his picture (s), and has Dot said it */
  private net = 0;
  private told = false;
  private said: { text: string; t: number } | null = null;
  private readonly fresh: FreshThumb;
  private readonly second = new SecondFlick();
  private readonly Q: NonNullable<MothRow['quiet']>;
  constructor(host: PieceHost, private readonly row: MothRow) { this.m = newMoth({ ...row }); this.Q = row.quiet!; this.fresh = new FreshThumb(host); this.sit(row.x); }
  private get has(): boolean { return this.mode === 'rides' || this.mode === 'down'; }
  private go(mode: Mode) { this.mode = mode; this.t = 0; this.m.t = 0; }
  private sit(x: number) { const m = this.m; m.x = x; m.y = this.Q.floor - 36; m.vx = m.vy = 0; this.go('sits'); m.mode = 'away'; }
  private note(host: PieceHost, what: MothQuietPiece['log'][number]['what']) { this.log.push({ t: host.t, what, x: host.player.x, y: host.player.y }); }
  carries(): boolean { return this.has; }
  busy(): boolean { return this.has; }
  holdsHim(): boolean { return this.fresh.holds(); }
  hasTheWord(): boolean { return !!this.said; }
  leaves() { this.said = null; this.sit(this.row.x); this.still = 0; this.looked = 0; }
  /** she comes here from (x, y): she sets down at the edge, her back to him */
  comes(x: number, y: number) { this.m.x = x; this.m.y = y; this.go('home'); this.still = 0; this.looked = 0; }
  idle() {}
  step(dt: number, host: PieceHost) {
    const p = host.player, m = this.m, Q = this.Q, here = p.x > Q.x0 && p.x < Q.x1;
    this.t += dt; m.t = this.has ? 0 : m.t + dt;
    if (this.said && (this.said.t += dt) > 1) this.said = null;
    if (!this.quiet && !this.told && Q.net > host.view.x + 40 && Q.net < host.view.x + host.view.w - 40) { this.net += dt; if (this.net > NET.seen && Math.abs(p.x - Q.net) < NET.near) { this.told = true; host.say?.(NET_SAYS); } }
    const quiet = p.grounded && here && Math.abs(p.vx) < 6 && !host.steer && !p.punching && !p.kicking;
    this.still = quiet ? this.still + dt : 0;
    m.mood = this.gave ? 0.1 : Math.max(0, 0.4 - 0.13 * this.looked);
    const sits = Q.floor - 36, away = () => { this.go('sits'); m.mode = 'away'; };
    if (this.mode === 'home') { const dx = this.row.x - m.x, dy = sits - m.y, d = Math.hypot(dx, dy), by = Math.min(d, 620 * dt); m.mode = 'home'; if (d < 3) away(); else { m.x += (dx / d) * by; m.y += (dy / d) * by; m.vx = dx * 0.5; } }
    else if (this.mode === 'sits') {
      m.mode = 'away'; m.vx = 0;
      if (this.still > QUIET.first * QUIET.sooner ** this.looked && this.t > (this.looked ? 0.5 : 0)) { this.go('looks'); m.mode = 'wait'; this.looked++; this.note(host, 'look'); }
      // (he goes off again while she is on her way to him: she is back at her edge by and by)
      else if (!quiet && this.looked && !this.gave && Math.abs(p.x - m.x) > 420) { this.looked = 0; this.go('home'); }
    } else if (this.mode === 'looks') {
      m.mode = 'wait';
      if (this.t > QUIET.looks) {
        const off = Math.abs(p.x - m.x);
        if (this.gave || !quiet) { away(); this.still = 0; }
        else if (off < QUIET.beside + 24) { if (this.looked > 2) { this.go('offers'); this.note(host, 'offer'); } else away(); }
        else { const s = Math.sign(p.x - m.x) || 1; this.to = p.x - s * Math.max(QUIET.beside, Math.min(QUIET.far, off * (1 - QUIET.nearer))); this.go('goes'); this.note(host, 'nearer'); }
      }
    } else if (this.mode === 'goes') {
      // (a flutter over the ground, as if she had only wanted to sit somewhere else)
      const d = this.to - m.x, by = Math.min(Math.abs(d), QUIET.goes * dt); m.mode = 'away'; m.x += Math.sign(d) * by; m.y = sits - 16 * Math.abs(Math.sin(this.t * 9)); m.vx = Math.sign(d) * 120;
      if (Math.abs(d) < 3) { m.y = sits; away(); this.still = Math.min(this.still, 0.2); }
    } else if (this.mode === 'offers') {
      const u = Math.min(1, this.t / QUIET.over), ty = Q.floor - QUIET.feet - 40; m.mode = 'wait';
      m.x += (p.x - m.x) * Math.min(1, 5 * dt); m.y += (ty + 5 * Math.sin(host.t * 3) - m.y) * Math.min(1, 4.5 * u * dt); m.vx = 0;
      if (p.grounded && Math.abs(p.x - m.x) > 190) { this.looked = 0; this.said = null; this.go('home'); }
    } else if (this.mode === 'rides') {
      const s = host.steer ?? 0, ease = Math.min(1, QUIET.by * dt); m.mode = 'held';
      m.vx += (s * QUIET.side - m.vx) * ease; m.vy += ((m.y > Q.top ? -QUIET.up : 0) - m.vy) * ease;
      m.x = Math.max(Q.x0 + 50, Math.min(Q.x1 - 50, m.x + m.vx * dt)); m.y += m.vy * dt + 0.4 * Math.sin(host.t * 5);
      // (over the bough, high enough: there she sets him down)
      if (this.t > QUIET.rides || (m.x > Q.bough.x0 + 40 && m.x < Q.bough.x1 - 40 && m.y + MOTH.hang < Q.bough.y - 20)) this.go('down');
    } else if (this.mode === 'down') {
      const s = host.steer ?? 0; m.mode = 'held'; m.vx += (s * QUIET.side * 0.6 - m.vx) * Math.min(1, QUIET.by * dt); m.vy += (QUIET.down - m.vy) * Math.min(1, 3 * dt); m.x = Math.max(Q.x0 + 50, Math.min(Q.x1 - 50, m.x + m.vx * dt)); m.y += m.vy * dt;
    }
    if (this.has) { p.jumpsLeft = this.second.jumps(host); p.isDoubleJumping = false; p.vx = m.vx; p.vy = -110; }
    // (him, her, and up there the bough, once he is on his way)
    if (here && !this.quiet) {
      BOX.x0 = Math.min(p.x, m.x) - 90; BOX.x1 = Math.max(p.x, m.x) + 90; BOX.y0 = Math.min(p.y - 190, m.y - 60); BOX.y1 = p.y + 40;
      if (this.has) { BOX.x0 = Math.min(BOX.x0, Q.bough.x0 - 20); BOX.x1 = Math.max(BOX.x1, Q.bough.x1 + 20); BOX.y0 = Math.min(BOX.y0, m.y - 60, Q.bough.y - 130); }
      if (this.has || BOX.x1 - BOX.x0 < 760) { host.frame({ ...BOX, wide: this.has ? 1.7 : 1.45, rate: 2.5 }); if (this.has) host.focus(BOX); }
    }
  }
  private lets(host: PieceHost, what: 'down' | 'off' | 'bough') { this.note(host, what); if (what === 'bough') this.gave = true; this.looked = 0; this.still = 0; this.go('home'); this.m.mode = 'home'; }
  places(host: PieceHost): boolean {
    const p = host.player, m = this.m;
    if (this.has) {
      if (p.isDoubleJumping && p.jumpsLeft === 0) { this.lets(host, 'off'); host.toss?.(260, m.vx); this.said = { text: 'Thank you!', t: -0.2 }; sound.playKnock(); return false; }
      this.ox *= 0.72; this.oy *= 0.72; p.x = m.x + this.ox; p.y = m.y + MOTH.hang + this.oy; p.vx = m.vx; p.vy = 0; p.grounded = false;
      if (Math.abs(m.vx) > 30) p.facing = m.vx < 0 ? -1 : 1;
      // (on her way up she sets him down nowhere: not on the stump she passes over)
      const q = m.vy < 0 ? undefined : host.platforms.find((z) => !z.broken && p.x > z.x - 10 && p.x < z.x + z.width + 10 && p.y >= z.y - 2 && p.y < z.y + 40);
      if (q) { p.y = q.y - 3; p.vy = 60; p.vx = 0; this.said = { text: 'Thank you!', t: -0.3 }; this.lets(host, q.y < this.Q.floor - 20 ? 'bough' : 'down'); return false; }
      return true;
    }
    if (!this.quiet && this.mode === 'offers' && this.t > 0.35 && !p.grounded && Math.abs(p.x - m.x) < QUIET.near && p.y - MOTH.hang < m.y + 60) {
      this.second.took(host); this.go('rides'); m.mode = 'held'; m.vx = m.vy = 0; this.ox = p.x - m.x; this.oy = p.y - MOTH.hang - m.y; p.jumpsLeft = 1; p.isDoubleJumping = false; p.vy = 0; this.note(host, 'take'); sound.playKnock();
      return true;
    }
    return false;
  }
  respawn() { this.leaves(); this.fresh.setBack(); }
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean { if (!this.has) return false; drawHeroSloth(ctx, { ...host.player, hanging: true, grounded: false }, host.t); return true; }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const Q = this.Q, v = host.view;
    if (layer === 'world') {
      if (Q.x0 - 300 < v.x + v.w && Q.x1 + 300 > v.x) { if (!mothPaint.on) drawStars(ctx, Math.max(v.x - 40, Q.x0 - 200), Math.min(v.x + v.w + 40, Q.x1 + 200), v.y - 40, Q.floor - 60, 1, (x) => Math.min(1, (x - Q.x0 + 200) / 200, (Q.x1 + 200 - x) / 200), host.platforms); this.trunk(ctx, host.t); this.ferns(ctx, host.t); this.hangs(ctx, host.t); }
      if (!this.quiet) drawMoth(ctx, this.m, host.t, this.has, host.player.x);
    } else if (this.said && this.said.t >= 0) sayWords(ctx, this.said, host, overHer(host, this.m));
  }
  /** gray: the old trunk, and in its bark, up by the bough, three small scratches, a bird's foot */
  private trunk(ctx: CanvasRenderingContext2D, t: number) {
    const Q = this.Q, H = { x: Q.trunk, y: Q.bough.y - 96 };
    ctx.save(); if (!mothReady() || !drawKitTree(ctx, H.x, H.y - 700, Q.floor + 10, 250)) { ctx.fillStyle = '#45454f'; ctx.beginPath(); ctx.moveTo(H.x - 96, Q.floor); ctx.quadraticCurveTo(H.x - 58, Q.floor - 120, H.x - 66, H.y - 700); ctx.lineTo(H.x + 60, H.y - 700); ctx.quadraticCurveTo(H.x + 54, Q.floor - 120, H.x + 88, Q.floor); ctx.fill(); }
    if (mothPaint.on) {
      // (the bank's own grass goes up over the foot of its bark, blade by blade: it stands in the ground, not on it)
      const y = Q.floor, g = ctx.createLinearGradient(0, y - 2, 0, y + 15); g.addColorStop(0, '#38596a'); g.addColorStop(0.55, '#34535e'); g.addColorStop(1, '#2b414c'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(H.x - 134, y + 13);
      for (let k = 0; k <= 67; k++) { const u = k / 67, h = Math.abs(Math.sin((k + 3) * 12.9898) * 43758.5) % 1, end = Math.min(1, u * 9, (1 - u) * 9); ctx.lineTo(H.x - 134 + 268 * u, y + 7 - end * (k % 2 ? 5 + 9 * h : 1 + 2 * h)); }
      ctx.lineTo(H.x + 134, y + 13); ctx.closePath(); ctx.fill();
    }
    if (mothPaint.on && loadNightWood()) for (const [dx, big, flip] of [[-104, 0.6, false], [106, 0.56, true], [-30, 0.44, true], [36, 0.5, false]] as const) drawNightFern(ctx, H.x + dx, Q.floor + 9, big, 0.04 * Math.sin(t * 1.3 + dx), flip); // (its roots stand in ferns)
    ctx.strokeStyle = '#a9a9b8'; ctx.globalAlpha = 0.6 + 0.3 * Math.sin(t * 2.1); ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); for (const a of [-0.55, 0, 0.55]) { ctx.moveTo(H.x, H.y + 22); ctx.lineTo(H.x + 34 * Math.sin(a), H.y + 22 - 40 * Math.cos(a)); } ctx.moveTo(H.x, H.y + 22); ctx.lineTo(H.x, H.y + 34); ctx.stroke(); ctx.restore();
  }
  /** gray: the net on its branch: a bag of string with nothing in it, and a bow, with loops */
  private hangs(ctx: CanvasRenderingContext2D, t: number) {
    const Q = this.Q, y = Q.floor - NET.up, sway = 0.05 * Math.sin(t * 1.1);
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#4b4b56'; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(Q.net - 74, Q.floor); ctx.quadraticCurveTo(Q.net - 72, y - 34, Q.net - 6, y - 40); if (mothReady()) stalk(ctx, 13, true); else ctx.stroke(); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(Q.net - 12, y - 40); ctx.lineTo(Q.net + 22, y - 52); if (mothReady()) stalk(ctx, 7, true); else ctx.stroke();
    if (mothPaint.on && loadNightWood()) for (const [dx, big, flip] of [[-88, 0.36, false], [-62, 0.42, true]] as const) drawNightFern(ctx, Q.net + dx, Q.floor + 7, big, 0.05 * Math.sin(t * 1.2 + dx), flip);
    ctx.translate(Q.net, y - 40); ctx.rotate(sway); if (mothPaint.on && loadNightWood()) { drawBowNet(ctx); ctx.restore(); return; } ctx.strokeStyle = '#b9ab8c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 26); ctx.stroke();
    ctx.lineWidth = 2.5; ctx.beginPath(); for (const s of [-1, 1]) { ctx.moveTo(0, 26); ctx.bezierCurveTo(s * 46, 46, s * 42, 104, 0, 112); ctx.moveTo(0, 26); ctx.bezierCurveTo(s * 20, 50, s * 18, 100, 0, 112); } for (const k of [48, 66, 84, 100]) { const w = 34 * Math.sin(((k - 20) / 94) * Math.PI); ctx.moveTo(-w, k); ctx.quadraticCurveTo(0, k + 9, w, k); } ctx.stroke();
    // (the bow: two loops and two ends, very neat)
    ctx.strokeStyle = '#e9dcc0'; ctx.lineWidth = 4; ctx.beginPath(); for (const s of [-1, 1]) { ctx.moveTo(0, 27); ctx.bezierCurveTo(s * 10, 6, s * 34, 8, s * 28, 23); ctx.bezierCurveTo(s * 25, 33, s * 10, 32, 0, 27); ctx.moveTo(0, 27); ctx.quadraticCurveTo(s * 9, 38, s * 15, 50); } ctx.stroke(); ctx.fillStyle = '#e9dcc0'; ctx.beginPath(); ctx.arc(0, 27, 4.5, 0, 7); ctx.fill(); ctx.restore();
  }
  /** gray: the ferns on the bough; what lies in them the level lays */
  private ferns(ctx: CanvasRenderingContext2D, t: number) {
    if (mothPaint.on && loadNightWood()) { for (const [dx, big, flip] of [[-46, 0.62, false], [50, 0.7, true], [0, 0.88, false]] as const) drawNightFern(ctx, this.Q.ferns + dx, this.Q.bough.y + 3, big, 0.05 * Math.sin(t * 1.4 + dx), flip); return; }
    const Q = this.Q; ctx.save(); ctx.strokeStyle = '#6f7a6a'; ctx.lineCap = 'round';
    for (const [dx, big] of [[0, 1], [46, 0.75], [-40, 0.7]] as const) for (let i = -2; i <= 2; i++) { const a = i * 0.42 + 0.04 * Math.sin(t * 1.4 + i), l = 74 * big, x = Q.ferns + dx, y = Q.bough.y, ex = x + Math.sin(a) * l, ey = y - Math.cos(a) * l; ctx.lineWidth = 5 * big; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.sin(a) * l * 0.35, y - l * 0.8, ex, ey + 14); if (mothReady()) stalk(ctx, 5 * big); else ctx.stroke(); }
    ctx.restore();
  }
}
export const MOTH_QUIET_PIECE: PieceKind = { id: 'mothQuiet', start: (stage, host) => ((mothPaint.on = !stage.gray), stage.moths?.length === 1 && stage.moths[0].quiet ? new MothQuietPiece(host, stage.moths[0]) : null) };
