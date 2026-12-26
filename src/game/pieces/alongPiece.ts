/**
 * pieces/alongPiece — BRING HER ALONG (8-5, idea 1; ENG-W5F, 12-24; the lead: "start it"): the offended moth (moth.ts), one of her, and he does not let go when his feet come down. He walks and she flaps over
 * him; he walks on over an edge and she carries him, sinking; at a low step she heaves him up. But a flick pushes her off, on the ground as in the air: with her in his hands he has no hop to spare. Pushed off
 * over ground she sits down there, sulks, and hovers where she sat, till he comes for her. Where a firefly crosses their way (flyChase.ts) she forgets that she is cross and goes after it, with him in tow. A gray trial of its own: the toy of mothPiece.ts knows nothing of it. No stage id, world number or x of its own.
 */
import { SecondFlick } from './secondFlick.ts';
import { mothPaint } from '../mothArt.ts';
import { drawKitPiece } from '../protoArt.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { CHASE, chaseAt, chaseLasts } from '../flyChase.ts';
import { drawOneFly } from '../oneFly.ts';
import { sound } from '../audio.ts';
import { FreshThumb } from '../freshThumb.ts';
import { drawHeroSloth } from '../vectorArt.ts';
import { kickMoth, MOTH, newMoth, takeMoth, type Moth, type MothRow } from '../moth.ts';
import { drawMoth, drawPetal, overHer, sayWords } from './mothPiece.ts';

/** she hovers so high over a floor (px); his hands reach her from so near across (px); she sulks where she sat so long (s); she heaves him up a step this high at most (px), so fast (s); a fall is over so far
 *  under the bank he left (px), and he is back so far from its edge (px) */
export const ALONG = { hover: 128, near: 46, /** in the air her wing will do: so near across, up or down (px; READ-1) */ wing: [80, 96], sulks: 1.1, step: 92, heave: 0.3, deep: 330, back: 170, /** he has gone on without her: this far ahead of her (px) she comes after him, never nearer than that by herself, so he always sees her (DIRECT-64) */ trails: 250, /** pushed off over a gap she waits so near the edge of the bank he left (px): one ordinary hop back, and his hands reach her */ edge: 60, /** he jumps to her: coming down so near her (px) he sees her bend toward him, so fast (px/s) */ bends: { from: 210, by: 280 }, /** off an edge she carries him on nearly level so long (s), so fast (px/s), sinking so slowly (px/s); then she can no more (px/s): she has to be worth the two hops he gives up for her */ holds: 1.7, on: 215, sink: 12, tired: 210, /** pushed off she throws him so high: clearly higher than his own two hops (px/s) */ up: 960, /** a petal is his from this near his body or his paws (px) */ petal: 44, /** sideways the picture goes no wider than this (times): 44 px of him and more (the lead, 12-26); and upright */ side: 1.17, tall: 1.5, /** the picture comes close to him from so far before an edge he walks to with her (px) till so long after (s) */ close: { from: 150, s: 0.55 } } as const;
const SAYS = ['Sorry!', '...Sorry!', 'SORRY!', 'So sorry!'] as const;
const BOX = { x0: 0, y0: 0, x1: 0, y1: 0 };

/** she comes from there, but never from so far off that he is past before she is here: from 620 px at most, and never from below */
export const near = (x: number, y: number, tx: number, ty: number) => { const dy = Math.min(y - ty, -60), d = Math.hypot(x - tx, dy), k = Math.min(1, 620 / d); return { x: tx + (x - tx) * k, y: ty + dy * k }; };

export class AlongPiece implements StagePiece {
  readonly kind = 'along';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly m: Moth;
  /** another part of the level has her now (oneMothPiece.ts): not drawn here */
  quiet = false;
  /** how he has her: not, walking under her, hanging from her, she heaves him up a step, or she goes after the firefly with him in tow */
  has: 'no' | 'walks' | 'hangs' | 'heaves' | 'tows' = 'no';
  /** the firefly: not come yet, before her, out (s since), or away over the leaves (he let go of her: s since) */
  private fly: { is: 'none' | 'leads' | 'out' | 'away'; t: number; x: number; y: number; x0: number; y0: number } = { is: 'none', t: 0, x: 0, y: 0, x0: 0, y0: 0 };
  /** it has been, and does not come again; he pushed off her for the petal and missed it: it does */
  private been = false;
  readonly log: Array<{ t: number; what: 'take' | 'push' | 'off' | 'down' | 'up' | 'fell' | 'sees' | 'out'; x: number; y: number }> = [];
  private readonly stood = { x: 0, y: 0, x0: 0, x1: 0 };
  /** the bank he pushed her off from, or walked off with her: there she comes back to */
  private left = { y: 0, x0: 0, x1: 0 };
  readonly home: { x: number; y: number };
  private sits = -1;
  /** how fast she flies to where she hovers (px/s): fast as she comes into this part, or he is past before she is there */
  private pace = 420;
  private floorY = 0;
  /** the way she carries him: the way he walked */
  private dir: -1 | 1 = 1;
  private ox = 0;
  private oy = 0;
  private feet = 0;
  private up = { t: 0, x0: 0, y0: 0, x: 0, y: 0 };
  /** s since each petal was his; 0: it hangs there */
  readonly got: number[];
  private said: { text: string; t: number } | null = null;
  /** what SHE says, and has she said it since he left her */
  private calls: { text: string; t: number } | null = null;
  private called = false;
  private readonly fresh: FreshThumb;
  private readonly second = new SecondFlick();
  /** a flick now is the second of two (asked before the engine takes it) */
  private soon = false;
  constructor(host: PieceHost, row: MothRow) { this.home = { x: row.x, y: row.y }; this.m = newMoth({ ...row }); this.fresh = new FreshThumb(host); this.got = (row.petals ?? []).map(() => 0); }
  hasTheWord(): boolean { return !!this.said || !!this.calls; }
  busy(): boolean { return this.carries(); }
  /** he goes on into another part: he lets go of her */
  leaves() { this.has = 'no'; if (this.fly.is === 'leads') this.fly = { ...this.fly, is: 'away', t: 0 }; this.said = null; this.calls = null; }
  /** she comes here from (x, y), where she was: over the first bank */
  comes(x: number, y: number) { this.has = 'no'; this.m.mode = 'home'; const at = near(x, y, this.m.row.x, this.m.row.y); this.m.x = at.x; this.m.y = at.y; this.goes(this.m.row.x, this.m.row.y, 900); }
  carries(): boolean { return this.has === 'hangs' || this.has === 'heaves' || this.has === 'tows'; }
  holdsHim(): boolean { return this.fresh.holds(); }
  private note(host: PieceHost, what: AlongPiece['log'][number]['what']) { this.log.push({ t: host.t, what, x: host.player.x, y: host.player.y }); }
  /** she goes and hovers there */
  private goes(x: number, y: number, pace = 420) { this.pace = pace; this.home.x = x; this.home.y = y; this.sits = -1; if (this.m.mode !== 'wait') { this.m.mode = 'home'; this.m.t = 0; } else { this.m.mode = 'home'; } }
  private floorUnder(host: PieceHost, x: number, y: number) { let best: PieceHost['platforms'][number] | null = null; for (const q of host.platforms) if (!q.broken && x > q.x - 10 && x < q.x + q.width + 10 && q.y >= y - 4 && (!best || q.y < best.y)) best = q; return best; }
  step(dt: number, host: PieceHost) {
    const p = host.player, m = this.m; this.soon = this.second.tooSoon(host);
    if (this.said && (this.said.t += dt) > 1) this.said = null;
    if (this.calls && (this.calls.t += dt) > 1.2) this.calls = null;
    (m.row.petals ?? []).forEach((q, k) => { if (this.got[k]) this.got[k] += dt; else if ([50, 104].some((h) => Math.hypot(q.x - p.x, q.y - (p.y - h)) < (m.row.chase?.petal === k ? CHASE.petal : ALONG.petal))) { this.got[k] = 0.01; host.petal?.(q.x, q.y, this.got.filter((z) => z > 0).length); } });
    this.flies(dt, host);
    if (p.grounded) {
      const q = this.floorUnder(host, p.x, p.y);
      if (q) { this.stood.x = p.x; this.stood.y = p.y; if (q.height > 120) { this.stood.x0 = q.x; this.stood.x1 = q.x + q.width; } }
      // (she minds, and she wants to be fetched: she keeps to the edge of his picture)
      const at = p.x - ALONG.trails;
      if (this.has === 'no' && this.sits < 0 && (m.mode === 'wait' || m.mode === 'home') && m.x < at && this.home.x < at) {
        const f = this.floorUnder(host, at, this.stood.y - 200);
        this.goes(at, Math.min(f ? f.y : this.stood.y, this.stood.y) - ALONG.hover);
        if (!this.called) { this.called = true; this.calls = { text: 'Hmph!', t: -0.6 }; }
      }
    } else if (p.y > this.stood.y + ALONG.deep) {
      // (nothing lost: back on the bank he left, and she is where she was when he left it. A fall is no way to fetch her: DIRECT-64, the lead 12-24)
      const had = this.has !== 'no', x = Math.max(this.stood.x0 + 110, Math.min(this.stood.x1 - ALONG.back, this.stood.x));
      this.has = 'no'; this.note(host, 'fell');
      host.setBack(x, this.stood.y, 'loss'); this.fresh.setBack();
      if (had || m.mode === 'drop') { /* (down from above, on to his own ground: never from over the gap, or he hops to her and falls again) */ m.x = x + 40; m.y = this.stood.y - 330; this.goes(x + 40, this.stood.y - ALONG.hover, 760); }
      return;
    }
    // (he jumps back to her: she bends toward him)
    if (this.has === 'no' && this.sits < 0 && (m.mode === 'wait' || m.mode === 'home') && !p.grounded && p.vy > 0 && (m.x - p.x) * p.vx > 0 && Math.abs(m.x - p.x) < ALONG.bends.from && p.y < this.stood.y + 90) { m.x -= Math.sign(m.x - p.x) * Math.min(Math.abs(m.x - p.x), ALONG.bends.by * dt); }
    if (this.has === 'hangs') {
      m.t += dt; const ease = (v: number, goal: number, by: number) => (v < goal ? Math.min(goal, v + by) : Math.max(goal, v - by));
      m.vx = ease(m.vx, this.dir * ALONG.on, 420 * dt); m.vy = ease(m.vy, m.t > ALONG.holds ? ALONG.tired : ALONG.sink, (m.vy > ALONG.sink ? 1400 : 420) * dt); m.x += m.vx * dt; m.y += m.vy * dt;
      p.jumpsLeft = this.second.jumps(host); p.isDoubleJumping = false; p.vx = m.vx; p.vy = -110;
    } else if (this.has === 'tows') this.tow(dt, host);
    else if (this.has === 'heaves') { this.up.t += dt; p.jumpsLeft = 0; p.vx = 0; p.vy = -110; }
    else if (this.has === 'walks') {
      // (over him, dragged a little behind)
      m.t = 0; m.x += (p.x - p.vx * 0.07 - m.x) * Math.min(1, 14 * dt); m.y += (p.y - MOTH.hang + 5 * Math.sin(host.t * 9) - m.y) * Math.min(1, 16 * dt); m.vx = p.vx * 0.5; m.vy = 0;
    } else if (m.mode === 'drop') {
      m.t += dt; m.vy = Math.min(800, m.vy + 2400 * dt); m.vx *= 1 - 3 * dt; m.x += m.vx * dt; m.y += m.vy * dt;
      const q = this.floorUnder(host, m.x, this.floorY);
      if (q && m.y >= q.y - MOTH.tall) { m.y = q.y - MOTH.tall; m.vx = m.vy = 0; m.mode = 'bud'; m.t = 0; this.sits = 0; sound.playKnock(); } else if (m.y > this.left.y + 380) this.goes(Math.max(this.left.x0 + 60, Math.min(this.left.x1 - ALONG.edge, m.x)), this.left.y - ALONG.hover);
    } else if (this.sits >= 0) { if ((this.sits += dt) > ALONG.sulks) this.goes(m.x, m.y + MOTH.tall - ALONG.hover); }
    else if (m.mode === 'home') {
      const dx = this.home.x - m.x, dy = this.home.y - m.y, d = Math.hypot(dx, dy), by = Math.min(d, this.pace * dt);
      // (up out of the gap first, then across: never through rock)
      const low = m.y > this.home.y + 12 && Math.abs(dx) > 30, k = low ? Math.min(1, by / Math.abs(dy)) : 0;
      if (low) { m.y += dy * k; m.vx = 0; } else if (d < 3) { m.mode = 'wait'; m.t = 0; m.vx = m.vy = 0; } else { m.x += (dx / d) * by; m.y += (dy / d) * by; m.vx = dx; }
    } else m.t += dt;
    const tall = host.view.h > host.view.w;
    // (the chase: all of it, the ground under it and the petal over it)
    const C = m.row.chase; if (C && (this.has === 'tows' || (this.fly.is === 'away' && this.fly.t < 1.2)) && Math.abs(p.x - C.mid) < 420) { const q = m.row.petals?.[C.petal]; BOX.x0 = Math.min(p.x - 60, C.mid - 190); BOX.x1 = Math.max(p.x + 60, C.mid + 190); BOX.y0 = q ? q.y - 44 : C.floor - 420; BOX.y1 = C.floor + 24; host.frame({ ...BOX, wide: tall ? 2.05 : ALONG.side, rate: 4 }); host.focus(BOX); return; }
    // (him, her, and the edge he comes to)
    const next = this.stood.x1;
    // (he walks out over the edge and has not noticed: the picture comes close for it)
    if ((this.has === 'walks' && p.vx > 60 && next - p.x < ALONG.close.from) || (this.has === 'hangs' && m.t < ALONG.close.s)) { BOX.x0 = p.x - 40; BOX.x1 = p.x + 120; BOX.y0 = m.y - 50; BOX.y1 = p.y + 40;
      // (unless petals hang over this gap: then he has to choose just now, and they and the far edge stay in the picture, both ways up)
      const over = (m.row.petals ?? []).filter((q, k) => !this.got[k] && q.x > p.x - 60 && q.x < next + 520), far = host.platforms.find((q) => !q.broken && q.height > 120 && q.x > next - 4 && q.x < next + 700);
      if (over.length) { for (const q of over) { BOX.y0 = Math.min(BOX.y0, q.y - 40); BOX.x1 = Math.max(BOX.x1, q.x + 40); } if (far) { BOX.x1 = Math.max(BOX.x1, far.x + 60); BOX.y1 = Math.max(BOX.y1, far.y + 30); } }
      host.frame({ ...BOX, wide: over.length ? (tall ? 2.05 : ALONG.side) : 1.02, rate: over.length ? 5 : 7 }); return;
    }
    BOX.x0 = p.x - 60; BOX.x1 = p.x + 300; BOX.y0 = Math.min(p.y - 190, this.has === 'no' ? p.y - 190 : m.y - 50); BOX.y1 = p.y + 60;
    if (next - p.x < 420 && next > p.x - 500) BOX.x1 = Math.max(BOX.x1, Math.min(p.x + 640, next + 420));
    if (this.has === 'no' && Math.abs(m.x - p.x) < 560) { BOX.x0 = Math.min(BOX.x0, m.x - 80); BOX.x1 = Math.max(BOX.x1, m.x + 80); }
    // (petals ahead: he sees them before he has to choose)
    (m.row.petals ?? []).forEach((q, k) => { if (!this.got[k] && q.x > p.x - 120 && q.x < p.x + 460) { BOX.y0 = Math.min(BOX.y0, q.y - 34); BOX.x1 = Math.max(BOX.x1, q.x + 40); } });
    host.frame({ ...BOX, wide: tall ? ALONG.tall : ALONG.side, rate: 3 });
  }
  /** the firefly by itself, and is it time for it */
  private flies(dt: number, host: PieceHost) {
    const C = this.m.row.chase, p = host.player, F = this.fly; if (!C) return; F.t += dt;
    if (F.is === 'away') { F.x += 150 * dt; F.y -= (190 + 160 * F.t) * dt; if (F.t > 1.6) F.is = 'none'; } else if (F.is === 'out' && F.t > 0.7) F.is = 'none';
    const open = this.m.row.petals && !this.got[C.petal];
    if (this.been && open && p.x < C.from - 30) this.been = false; // (he goes back for it with her)
    if (!open && this.log.some((l) => l.what === 'sees')) return; // (he has the petal: once is enough)
    if (this.has !== 'walks' || !p.grounded || this.been || F.is !== 'none' || p.x < C.from || p.x > C.mid + CHASE.far) return;
    this.been = true; this.has = 'tows'; this.fly = { is: 'leads', t: 0, x: p.x + 330, y: this.m.y - 130, x0: this.m.x, y0: this.m.y }; this.stood.y = p.y; this.m.glad = true; this.calls = { text: 'Ooh!', t: 0 }; this.said = null; this.note(host, 'sees');
  }
  /** she is after it: she stands in the air a moment and stares; then away, he behind her on her feet */
  private tow(dt: number, host: PieceHost) {
    const p = host.player, m = this.m, C = m.row.chase!, F = this.fly, t = F.t - CHASE.sees, at = chaseAt(C, F.x0, F.y0, t), to = chaseAt(C, F.x0, F.y0, t + CHASE.leads);
    m.t += dt; m.vx = (at.x - m.x) / dt; m.vy = (at.y - m.y) / dt; m.x = at.x; m.y = at.y;
    // (it comes down out of the leaves to just before her nose, and stays there)
    const near = Math.min(1, F.t / CHASE.sees), bob = 7 * Math.sin(F.t * 11), gx = Math.max(-46, Math.min(46, (to.x - at.x) * 0.5)); F.x += (to.x + gx + (t < 0 || t > chaseLasts - CHASE.on ? 74 : 0) - F.x) * Math.min(1, (4 + 12 * near) * dt); F.y += (to.y - CHASE.over + bob - F.y) * Math.min(1, (4 + 12 * near) * dt);
    this.ox += (Math.max(-CHASE.most, Math.min(CHASE.most, -m.vx * CHASE.lags)) - this.ox) * Math.min(1, 9 * dt);
    p.jumpsLeft = this.second.jumps(host); p.isDoubleJumping = false; p.vx = m.vx; p.vy = -110; if (Math.abs(m.vx) > 40) p.facing = m.vx > 0 ? 1 : -1;
    if (t >= chaseLasts) { this.has = 'walks'; m.glad = false; m.vx = m.vy = 0; F.is = 'out'; F.t = 0; this.calls = { text: 'Hmph!', t: -0.45 }; p.vy = 60; this.note(host, 'out'); }
  }
  places(host: PieceHost): boolean {
    const p = host.player, m = this.m;
    if (this.has === 'tows') {
      if (this.fly.t > CHASE.sees && p.isDoubleJumping && p.jumpsLeft === 0) { this.fly.is = 'away'; this.fly.t = 0; m.glad = false; const C = m.row.chase!; if (m.row.petals && !this.got[C.petal]) this.been = false; return this.push(host, false, CHASE.up); }
      const k = Math.sqrt(Math.max(0, 1 - (this.ox / MOTH.hang) ** 2)); p.x = m.x + this.ox; p.y = Math.min(this.m.row.chase!.floor - 1, m.y + MOTH.hang * k); p.vx = m.vx; p.vy = 0; p.grounded = false;
      return true;
    }
    if (this.has === 'heaves') {
      const E = this.up, u = Math.min(1, E.t / ALONG.heave), v = 1 - (1 - u) * (1 - u);
      p.x = E.x0 + (E.x - E.x0) * u * u; p.y = E.y0 + (E.y - E.y0) * v; p.vx = 0; p.vy = 0; m.x = p.x; m.y = p.y - MOTH.hang;
      if (u >= 1) { p.y = E.y - 3; p.vy = 60; p.vx = 120 * this.dir; this.has = 'walks'; }
      return true;
    }
    if (this.has === 'walks') {
      if (!p.grounded) {
        if (p.vy < -150 && this.soon) { p.y = this.stood.y; p.vy = 0; p.grounded = true; p.jumpsLeft = 2; p.isDoubleJumping = false; return true; } // (the second of two flicks: he keeps her)
        if (p.vy < -150) return this.push(host, true);
        const q = this.floorUnder(host, p.x, p.y);
        // (only a step down: she comes down with him)
        if (q && q.y - p.y < ALONG.step) return false;
        if (p.vy > 60) { this.has = 'hangs'; this.dir = p.vx < 0 ? -1 : 1; takeMoth(m, p.vx, 0); m.vx = p.vx; this.ox = p.x - m.x; this.oy = p.y - MOTH.hang - m.y; this.feet = p.y; this.note(host, 'off'); return true; }
        return false;
      }
      // (a step in his way: she heaves him up)
      const way = host.steer ?? 0, q = way ? host.platforms.find((z) => !z.broken && z.y < p.y - 6 && z.y > p.y - ALONG.step && z.y + z.height > p.y - 8 && (way > 0 ? p.x > z.x - 26 && p.x < z.x + 4 : p.x < z.x + z.width + 26 && p.x > z.x + z.width - 4)) : undefined;
      if (q) this.dir = way > 0 ? 1 : -1;
      if (q) this.heave(host, way > 0 ? q.x + 24 : q.x + q.width - 24, q.y);
      return !!q;
    }
    if (this.has === 'hangs') {
      if (p.isDoubleJumping && p.jumpsLeft === 0) return this.push(host, false);
      const k = Math.exp(-MOTH.swing / 30); this.ox *= k; this.oy *= k;
      const x = m.x + this.ox, y = m.y + MOTH.hang + this.oy, was = this.feet;
      for (const q of host.platforms) {
        if (q.broken || x < q.x - 18 || x > q.x + q.width + 18) continue;
        // (his feet come down, and he keeps hold of her)
        if (x >= q.x + 8 && x <= q.x + q.width - 8 && y >= q.y - 2 && was <= q.y + 14) { this.has = 'walks'; p.x = x; p.y = q.y - 3; p.vx = m.vx; p.vy = 60; this.note(host, 'down'); return false; }
        // (at the lip she heaves him up on to it)
        if (y > q.y - 3 && y - 60 < q.y + q.height) {
          const left = x < q.x + q.width / 2;
          // (only the face he comes to: not the edge he has just walked off)
          if ((left ? this.dir < 0 : this.dir > 0) || (left ? x >= q.x + 8 : x <= q.x + q.width - 8)) continue;
          if (y - q.y < 118) { this.heave(host, left ? q.x + 26 : q.x + q.width - 26, q.y); return true; }
          m.x = (left ? q.x - 18 : q.x + q.width + 18) - this.ox; m.vx = 0;
        }
      }
      this.feet = y; p.x = m.x + this.ox; p.y = y; p.vx = m.vx; p.vy = 0;
      return true;
    }
    // (his hands close by themselves, walking under her or in the air)
    const wing = !p.grounded && m.x > this.stood.x0 - 10 && m.x < this.stood.x1 + 10; // (over the bank he hopped from, not across a gap)
    if ((m.mode === 'wait' || m.mode === 'home') && this.sits < 0 && Math.abs(p.x - m.x) < (wing ? ALONG.wing[0] : ALONG.near) && Math.abs(p.y - MOTH.hang - m.y) < (wing ? ALONG.wing[1] : 74)) {
      this.called = false; this.calls = null;
      m.mode = 'held'; m.t = 0; this.second.took(host); this.note(host, 'take'); sound.playKnock();
      if (p.grounded) { this.has = 'walks'; return false; }
      this.has = 'hangs'; this.dir = p.vx < -40 ? -1 : 1; takeMoth(m, p.vx, p.vy); m.vx = p.vx; this.ox = p.x - m.x; this.oy = p.y - MOTH.hang - m.y; this.feet = p.y;
      return true;
    }
    return false;
  }
  private heave(host: PieceHost, x: number, y: number) { const p = host.player; this.has = 'heaves'; this.up = { t: 0, x0: p.x, y0: p.y, x, y }; this.note(host, 'up'); }
  /** his flick: he goes up, she goes down */
  private push(host: PieceHost, ground: boolean, up: number = ALONG.up): false {
    const p = host.player, m = this.m, steer = host.steer ?? 0;
    this.left = { y: this.stood.y, x0: this.stood.x0, x1: this.stood.x1 };
    this.has = 'no'; this.floorY = ground ? this.stood.y - 6 : p.y; kickMoth(m); m.bud = -1; if (ground) m.vx = -120 * (steer || 1);
    host.toss?.(up, steer * (ground ? 120 : MOTH.over)); p.jumpsLeft = 0;
    this.said = { text: SAYS[Math.min(SAYS.length - 1, m.kicks - 1)], t: 0 }; this.note(host, 'push'); sound.playKnock();
    return false;
  }
  respawn() { this.has = 'no'; this.fresh.setBack(); this.goes(this.stood.x + 60, this.stood.y - ALONG.hover); }
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    if (this.has === 'no') return false;
    const p = host.player, walks = this.has === 'walks' || (this.has === 'hangs' && this.m.t < 1);
    // (gray: arms up, and he bobs and leans as he goes)
    ctx.save();
    if (this.has === 'tows') { ctx.translate(this.m.x, this.m.y); ctx.rotate(-Math.asin(Math.max(-0.6, Math.min(0.6, this.ox / MOTH.hang)))); ctx.translate(-p.x, -p.y + MOTH.hang); }
    if (walks && Math.abs(p.vx) > 20) { const b = Math.abs(Math.sin(host.t * 13)); ctx.translate(p.x, p.y); ctx.rotate(0.07 * Math.sin(host.t * 13)); ctx.translate(-p.x, -p.y - 5 * b); }
    drawHeroSloth(ctx, { ...p, hanging: true, grounded: false }, host.t);
    ctx.restore();
    return true;
  }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    if (layer === 'world') { for (const q of host.platforms) if (q.art === 'kit' && q.height < 60 && q.width < 200) drawKitPiece(ctx, 'stump', q.x - 16, q.y - 5, q.width + 32, q.height + 12); (this.m.row.petals ?? []).forEach((q, k) => drawPetal(ctx, q.x, q.y, this.got[k], host.t + k, 1.6)); const F = this.fly; if (F.is !== 'none') /* (behind her: over her face it hid what she feels) */ drawOneFly(ctx, F.x, F.y, F.is === 'out' ? Math.max(0, 1 - F.t / 0.5) : F.is === 'away' ? Math.max(0, 1 - F.t / 1.5) : Math.min(1, F.t * 4), host.t, this.m.vx); if (!this.quiet) drawMoth(ctx, this.m, host.t, this.has !== 'no', this.has === 'tows' ? this.fly.x : host.player.x); }
    else { if (this.said) sayWords(ctx, this.said, host, overHer(host, this.m)); if (this.calls && this.calls.t >= 0 && !this.quiet) sayWords(ctx, this.calls, host, { x: this.m.x, y: this.m.y - 52 }); }
  }
}

export const ALONG_PIECE: PieceKind = { id: 'along', start: (stage, host) => ((mothPaint.on = !stage.gray), stage.moths?.length === 1 && stage.moths[0].along ? new AlongPiece(host, stage.moths[0]) : null) };
