/**
 * pieces/mothFlyPiece — THE LIGHT FLIES AWAY (8-5; ENG-W5F, the lead's yes 12-26): the light he has tricked her with was a firefly. Its jar springs open, it is out over the last wide gap, and she stares after it from
 * the edge. His hands close on her, and off they go, all three: up and down in waves. The first two are quick, and from them the far ledge is out of reach; then the firefly tires, its light beats slower, her wings
 * beat slower, and the third wave is a slow one: that is the one to push off from, on its way up or on its top. He has met both halves of it: she follows a light (flyChase.ts), and WHEN to let go (mothLightPiece.ts).
 * NOT THE THIRD, THE SLOW ONE (the lead's yes, 12-26): the ledge is an island, the firefly rests there too, starts up again, and she after it. This time the waves come quick, SLOW, quick, and the last one is the
 * firefly turning round: whoever counted to three falls, whoever saw what slow looks like is over.
 * Too early he falls and is back on his own bank at once; who never lets go: the light goes out, and she shakes him off. The firefly itself flies up and is one more star. No stage id, world number or x of its own.
 */
import { SecondFlick } from './secondFlick.ts';
import { mothPaint } from '../mothArt.ts';
import { drawOneFly } from '../oneFly.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import { FreshThumb } from '../freshThumb.ts';
import { PHYS } from '../physics.ts';
import { drawHeroSloth } from '../vectorArt.ts';
import { MOTH, newMoth, type Moth, type MothRow } from '../moth.ts';
import { drawMoth, overHer, sayWords } from './mothPiece.ts';

export const FLY = {
  /** the waves: how long (s), how far on (px); how high (px, from foot to crest); the slow one is the one to push off from. From the island on it is another one, and then the firefly turns round */
  waves: [{ s: 1.3, on: 100 }, { s: 1.3, on: 100 }, { s: 2.6, on: 150, slow: true }], second: [{ s: 1.3, on: 100 }, { s: 2.6, on: 150, slow: true }, { s: 1.3, on: -230 }], high: 170, /** on Easy the slow one is slower still (times) */ easy: 1.25,
  /** his hands close from this near (px, across, up or down); she flies to the edge so fast (px/s); the firefly leads her by so much (px, on and up) */
  near: 62, tall: 80, /** ... and not so soon after he was set back or came back (s) */ again: 0.6, comes: 760, leads: [92, 26],
  /** a push off her: so high by itself (px/s), and so much of her own way up on top; toward the ledge as strong as it must be, but never stronger than this up, nor faster on than this (px/s), and so far on to it (px) */
  hop: 330, keeps: 1.2, up: 780, on: 335, past: 34,
  /** the slow wave from this part of it on: she goes down again, and it is too late */ late: 0.6,
  /** too early: so fast on (px/s), it is over so far under his bank (px), and he is back so far from its edge (px) */
  short: 170, deep: 200, back: 150,
  /** nobody is told: after so many misses, and again after so many, it all goes slower (times) and he flies further (px/s); on Easy the first help is there from the start */
  kind: { after: [2, 4], slower: 0.82, more: 50 },
  /** the jar springs open: the firefly is out before the edge after so long (s); as it goes for good it climbs so fast (px/s) and is gone after so long (s) */
  opens: 0.8, climbs: 330, gone: 2.2,
} as const;
export type Waves = ReadonlyArray<{ s: number; on: number; slow?: boolean }>;
export const wavesOf = (second: boolean, easy: boolean): Waves => (second ? FLY.second : FLY.waves).map((w) => ('slow' in w && w.slow && easy ? { ...w, s: w.s * FLY.easy } : w));
export const lasts = (W: Waves): number => W.reduce((s, w) => s + w.s, 0);
/** how far on from where she waited and how high over it she is, `t` s after he took her; which wave */
export function flyAt(t: number, W: Waves = FLY.waves): { on: number; up: number; wave: number; /** so much of that wave is over (0..1) */ part: number } {
  let on = 0; for (const [k, w] of W.entries()) { if (t < w.s || k === W.length - 1) { const u = Math.min(1, t / w.s); return { on: on + w.on * u, up: (FLY.high / 2) * (1 - Math.cos(2 * Math.PI * u)), wave: k, part: u }; } t -= w.s; on += w.on; }
  return { on, up: 0, wave: 0, part: 0 };
}
/** how long he is in the air (s), thrown up so fast (px/s), till he is `drop` lower */
const airTime = (up: number, drop: number): number => { const h = (up * up) / (2 * PHYS.gravUp), down = Math.max(0, h + drop), t = PHYS.maxFall / PHYS.gravDown, first = (PHYS.gravDown / 2) * t * t; return up / PHYS.gravUp + (down < first ? Math.sqrt((2 * down) / PHYS.gravDown) : t + (down - first) / PHYS.maxFall); };
const BOX = { x0: 0, y0: 0, x1: 0, y1: 0 };

export class MothFlyPiece implements StagePiece {
  readonly kind = 'mothFly';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly m: Moth;
  quiet = false;
  has = false;
  readonly got: number[] = [];
  misses = 0;
  readonly log: Array<{ t: number; what: 'opens' | 'take' | 'off' | 'fell' | 'dark' | 'over'; x: number; y: number; wave?: number }> = [];
  /** the firefly: in its jar, on its way out to the edge, before her there; before her on the way; up and away for good */
  fly: { is: 'jar' | 'comes' | 'waits' | 'leads' | 'gone' | 'rests'; t: number; x: number; y: number };
  /** s along the way (its own time: slower when it is kind) */
  private t = 0;
  /** her wings' own clock, and its light's: they beat slower as the firefly tires */
  private wings = 0;
  private flies: number | null = null;
  private off = false;
  private ox = 0;
  private oy = 0;
  private dt = 0;
  private readonly stood = { x: 0, y: 0, x0: 0, x1: 0 };
  private said: { text: string; t: number } | null = null;
  private calls: { text: string; t: number } | null = null;
  private readonly fresh: FreshThumb;
  private readonly second = new SecondFlick();
  private readonly easy: boolean;
  readonly waves: Waves;
  constructor(host: PieceHost, readonly row: MothRow) { this.waves = wavesOf(!!row.fly!.second, host.easy); this.m = newMoth({ ...row }); this.m.glad = true; this.fresh = new FreshThumb(host); this.easy = host.easy; const J = row.fly!.jar; this.fly = { is: 'jar', t: 0, x: J.x, y: J.y }; }
  private get R() { return this.row.fly!; }
  private get eased(): number { return Math.min(FLY.kind.after.length, (this.easy ? 1 : 0) + FLY.kind.after.filter((n) => this.misses >= n).length); }
  /** the wave they are in (0, 1, 2) */
  get wave(): number { return flyAt(this.t, this.waves).wave; }
  /** ... and that is the slow one */
  get slow(): boolean { return this.has && !!this.waves[this.wave].slow; }
  carries(): boolean { return this.has; }
  busy(): boolean { return this.has || (this.off && !this.landed); }
  private landed = true;
  /** s since it all stands as at the beginning: his hands do not close again before he has seen where he is */
  private stands = 9;
  holdsHim(): boolean { return this.fresh.holds(); }
  hasTheWord(): boolean { return !!this.said || !!this.calls || this.has; }
  leaves() { this.has = false; this.said = this.calls = null; if (this.R.rests && this.fly.is === 'gone') this.fly.is = 'rests'; }
  /** the firefly is there already: it has rested on the island he stands on (oneMothPiece.ts: from the flight before) */
  takesUp(from: { x: number; y: number }) { this.from = { x: from.x, y: from.y }; this.fly = { is: 'comes', t: -0.5, x: from.x, y: from.y }; }
  private from: { x: number; y: number } | null = null;
  /** the flight after this one has the firefly now */
  passed = false;
  comes(x: number, y: number) { const m = this.m; m.x = x; m.y = y; m.vx = m.vy = 0; m.mode = 'home'; m.t = 0; this.has = this.off = false; if (this.fly.is === 'jar') { this.fly.is = 'comes'; this.fly.t = -0.25; } else if (this.fly.is === 'gone') this.fly = { is: 'comes', t: 0, x: this.R.jar.x, y: this.R.jar.y }; else if (this.fly.is === 'rests') this.fly.is = 'waits'; }
  /** (it goes on up among the stars after he has gone on) */
  idle(dt: number) { this.away(dt); }
  private away(dt: number) { const F = this.fly, r = this.R.rests; if (F.is === 'rests') return; if (F.is === 'gone' && r) { F.t += dt; F.x += (r.x - F.x) * Math.min(1, 5 * dt); F.y += (r.y - F.y) * Math.min(1, 5 * dt); return; } if (F.is !== 'gone' || F.t > FLY.gone) return; F.t += dt; F.y -= FLY.climbs * Math.min(1, F.t) * dt; F.x += (60 + 26 * Math.sin(F.t * 5)) * dt; }
  private note(host: PieceHost, what: MothFlyPiece['log'][number]['what'], wave?: number) { this.log.push({ t: host.t, what, x: host.player.x, y: host.player.y, ...(wave === undefined ? {} : { wave }) }); }
  /** all as it was: she and the firefly before the edge */
  private again() { this.stands = 0; this.has = false; this.off = false; this.landed = true; this.t = 0; this.flies = null; this.m.mode = 'home'; this.m.glad = true; if (this.fly.is !== 'jar') { this.fly.is = 'waits'; this.fly.t = 0; } }
  step(dt: number, host: PieceHost) {
    const p = host.player, m = this.m, R = this.R, F = this.fly; this.dt = dt;
    if (this.said && (this.said.t += dt) > 1) this.said = null; if (this.calls && (this.calls.t += dt) > 1) this.calls = null;
    this.away(dt); m.t += dt; this.stands += dt;
    if (p.grounded) {
      const q = host.platforms.find((z) => !z.broken && z.height > 120 && p.x > z.x - 12 && p.x < z.x + z.width + 12 && Math.abs(z.y - p.y) < 14);
      if (q) { this.stood.x = p.x; this.stood.y = p.y; this.stood.x0 = q.x; this.stood.x1 = q.x + q.width; }
      this.flies = null;
      if (this.off) { this.landed = true; if (p.x >= R.ledge - 4) { this.off = false; this.note(host, 'over'); } else { this.misses++; this.again(); } }
    } else if (p.y > (this.stood.y || R.y + FLY.deep) + FLY.deep && !this.has) {
      const wasOff = this.off; this.note(host, 'fell'); if (wasOff) this.misses++;
      host.setBack(Math.max(this.stood.x0 + 90, this.stood.x1 - FLY.back), this.stood.y, 'loss'); this.fresh.setBack(); this.again();
      return;
    }
    const slow = FLY.kind.slower ** this.eased, tired = this.has ? this.slow : F.is === 'gone';
    this.wings += dt * (tired ? 0.42 : 1);
    if (this.has) {
      this.t += dt * slow; const q = flyAt(this.t, this.waves), x = R.x + q.on, y = R.y - q.up;
      m.vx = (x - m.x) / dt; m.vy = (y - m.y) / dt; m.x = x; m.y = y;
      p.jumpsLeft = this.second.jumps(host); p.isDoubleJumping = false; p.vx = m.vx; p.vy = -110;
      if (this.t >= lasts(this.waves)) { // (it is out, and she looks down and sees who hangs there)
        this.has = false; this.off = true; this.landed = false; this.gone(); m.glad = false; m.mood = 0.8; m.mode = 'home'; this.calls = { text: 'Hmph!', t: 0 }; this.note(host, 'dark'); p.jumpsLeft = 0; p.vx = 0; p.vy = 0; sound.playKnock();
      }
    } else if (F.is === 'gone') { /* (she looks after it) */ m.vx *= 1 - 3 * dt; m.x += m.vx * dt; m.y += (R.y - FLY.high / 2 - m.y) * Math.min(1, 1.5 * dt); m.mode = 'wait'; }
    else {
      const dx = R.x - m.x, dy = R.y - m.y, d = Math.hypot(dx, dy), by = Math.min(d, FLY.comes * dt);
      if (d < 2) { m.mode = 'wait'; m.vx = m.vy = 0; m.x = R.x; m.y = R.y; } else { m.mode = 'home'; m.x += (dx / d) * by; m.y += (dy / d) * by; m.vx = dx; }
    }
    // the firefly
    if (F.is === 'comes') {
      if ((F.t += dt) >= 0 && F.t - dt < 0) { sound.playKnock(); this.note(host, 'opens'); this.calls = { text: 'Ooh!', t: -0.35 }; }
      const u = Math.max(0, Math.min(1, F.t / FLY.opens)), e = 1 - (1 - u) * (1 - u), tx = R.x + FLY.leads[0], ty = R.y - FLY.leads[1], J = this.from ?? R.jar; F.x = J.x + (tx - J.x) * e; F.y = J.y + (ty - J.y) * e - 90 * Math.sin(Math.PI * e); if (u >= 1) { F.is = 'waits'; F.t = 0; }
    } else if (F.is === 'waits' || F.is === 'leads') {
      F.t += dt; const lead = this.has ? 0.24 : 0, q = flyAt(this.t + lead, this.waves), back = this.has && this.waves[q.wave].on < 0, tx = R.x + q.on + FLY.leads[0] * (back ? -1 : 1) + 8 * Math.sin(F.t * 4), ty = R.y - q.up - FLY.leads[1] + 6 * Math.sin(F.t * 7); F.x += (tx - F.x) * Math.min(1, 10 * dt); F.y += (ty - F.y) * Math.min(1, 10 * dt);
    }
    // (him, all of the way, and the ledge: from before he has her till he stands; the picture does not move with her waves)
    if (p.x > R.x - 130 && p.x < R.ledge + 40 && this.row.x1 + 120 > p.x) { BOX.x0 = Math.min(p.x, R.x) - 40; BOX.x1 = Math.max(R.ledge + 34, p.x + 40); BOX.y0 = R.y - FLY.high - 36; BOX.y1 = R.y + MOTH.hang + 8; host.frame({ ...BOX, wide: 1.75, rate: 4 }); host.focus(BOX); }
  }
  private gone() { this.fly.is = 'gone'; this.fly.t = 0; }
  places(host: PieceHost): boolean {
    const p = host.player, m = this.m;
    if (this.flies !== null && !p.grounded && !this.has && p.vx * this.flies > 0 && Math.abs(p.vx) > 60) { p.x += (this.flies - p.vx) * this.dt; p.vx = this.flies; }
    if (this.has) {
      if (p.isDoubleJumping && p.jumpsLeft === 0) {
        const v = this.goes(host); this.has = false; this.off = true; this.landed = false; this.note(host, 'off', this.wave);
        host.toss?.(v.up, v.vx); p.jumpsLeft = 0; this.flies = v.vx; this.gone(); if (!v.over) { m.glad = false; m.mood = 0.5; } this.said = { text: v.over ? 'Thank you!' : 'Sorry!', t: -0.15 }; sound.playKnock();
        return false;
      }
      this.ox *= 0.7; this.oy *= 0.7; p.x = m.x + this.ox; p.y = m.y + MOTH.hang + this.oy; p.vx = m.vx; p.vy = 0; p.grounded = false;
      return true;
    }
    if (m.mode === 'wait' && this.fly.is === 'waits' && !this.off && this.stands > FLY.again && Math.abs(p.x - m.x) < FLY.near && Math.abs(p.y - MOTH.hang - m.y) < FLY.tall) {
      this.has = true; this.t = 0; this.fly.is = 'leads'; m.mode = 'held'; m.t = 0; this.second.took(host); this.ox = p.x - m.x; this.oy = p.y - MOTH.hang - m.y; this.said = this.calls = null; p.jumpsLeft = 1; p.isDoubleJumping = false; p.vy = 0; p.facing = 1;
      this.note(host, 'take'); sound.playKnock();
      return true;
    }
    return false;
  }
  /** how he flies off her: on to the ledge if a push can do it from there; back on to his own bank if his thumb says so and it is near; else short of it, and that is his fall */
  private goes(host: PieceHost): { up: number; vx: number; over: boolean } {
    const p = host.player, m = this.m, R = this.R, s = host.steer ?? 0, up = Math.max(FLY.hop, FLY.hop - m.vy * FLY.keeps), most = FLY.on + FLY.kind.more * this.eased;
    if (s < 0) { const home = (this.stood.x1 - 60 - p.x) / airTime(FLY.hop, this.stood.y - p.y); return { up: FLY.hop, vx: Math.max(-most, home), over: false }; }
    // (she has turned round with him: back to the island, or, his thumb still on, short of everything)
    if (this.waves[flyAt(this.t, this.waves).wave].on < 0) { const home = (this.stood.x1 - 60 - p.x) / airTime(FLY.hop, this.stood.y - p.y); return { up: FLY.hop, vx: s > 0 ? 40 : Math.max(-most, Math.min(0, home)), over: false }; }
    const dx = R.ledge + FLY.past - p.x, drop = R.top - p.y, q = flyAt(this.t, this.waves), w = this.waves[q.wave], falls = !!w.slow && q.part > FLY.late; // (on her way down again: only what is in it by itself)
    for (let u = Math.min(FLY.up, falls ? FLY.hop - m.vy * FLY.keeps : up); u <= (falls ? 0 : FLY.up); u += 10) { if ((u * u) / (2 * PHYS.gravUp) < -drop + 8) continue; const v = dx / airTime(u, drop); if (v <= most) return { up: u, vx: v, over: true }; }
    return { up: Math.min(FLY.up, up), vx: FLY.short, over: false };
  }
  respawn() { this.again(); this.fresh.setBack(); }
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    if (!this.has) return false;
    const p = host.player, lean = Math.max(-0.3, Math.min(0.3, -this.m.vy / 1800)) * -0.6;
    ctx.save(); ctx.translate(this.m.x, this.m.y); ctx.rotate(lean); ctx.translate(-this.m.x, -this.m.y); drawHeroSloth(ctx, { ...p, x: this.m.x + this.ox, y: this.m.y + MOTH.hang + this.oy, hanging: true, grounded: false }, host.t); ctx.restore();
    return true;
  }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const F = this.fly;
    if (layer === 'world') {
      if (F.is !== 'jar' && !(F.is === 'rests' && this.quiet && this.passed) && !(F.is === 'comes' && F.t < 0 && !this.from) && !(F.is === 'gone' && F.t > FLY.gone && !this.R.rests)) { const slow = this.slow, sits = F.is === 'rests' || (F.is === 'gone' && !!this.R.rests && F.t > 0.7) || (F.is === 'comes' && F.t < 0), beat = slow || sits ? 0.55 + 0.45 * Math.cos((slow ? this.t : host.t * 0.6) * 5.2) ** 2 : 1; drawOneFly(ctx, F.x, F.y, (F.is === 'gone' && !this.R.rests ? Math.max(0, 1 - F.t / FLY.gone) : 1) * beat, sits ? 0 : slow ? this.wings : host.t, this.has && this.waves[this.wave].on < 0 ? -30 : 1); }
      if (!this.quiet) drawMoth(ctx, this.m, this.wings, this.has, F.is === 'gone' && this.off ? host.player.x : F.x);
    } else { if (this.calls && this.calls.t >= 0 && !this.quiet) sayWords(ctx, this.calls, host, { x: this.m.x, y: this.m.y - 52 }); if (this.said && this.said.t >= 0) sayWords(ctx, this.said, host, overHer(host, this.m)); }
  }
}
export const MOTH_FLY_PIECE: PieceKind = { id: 'mothFly', start: (stage, host) => { mothPaint.on = !stage.gray; const r = stage.moths?.length === 1 ? stage.moths[0] : null; if (!r?.fly) return null; const q = new MothFlyPiece(host, r); q.comes(r.x, r.y); return q; } };
