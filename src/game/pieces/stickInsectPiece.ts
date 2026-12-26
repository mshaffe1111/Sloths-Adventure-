/**
 * pieces/stickInsectPiece — THE STICK INSECTS on the piece hook (stickInsect.ts has the rules; its embers are fireLine.ts's, run by `Fires`; ENG-W9FIRE). It moves the branch, its floors and him with them, and draws it: till the first giggle
 * a branch like any other but for its closed eyes. A STAND-IN in gray. It names no stage.
 */
import { sound } from '../audio.ts';
import type { ClawRoot } from '../clawRoot.ts';
import { isTop } from '../clawRoot.ts';
import { branchLeaves, Sparks } from '../emberArt.ts';
import type { Fire } from '../fireLine.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { atOnce, newStick, sideOf, STICK, stepStick, type Stick, type StickRow } from '../stickInsect.ts';
import type { Platform } from '../types.ts';
import { Fires, type FireEvent } from './firePiece.ts';

export const STICK_MOMENTS = { giggles: 'stick:giggles', home: 'stick:home', down: 'stick:down' } as const;
type Home = { x0: number; x1: number; y: number; tops: Array<{ x0: number; x1: number }> };
/** where each was laid: a level played again begins with it there */
const homes = new WeakMap<object, Home>();
const BODY = '#6b5a45', LIT = '#8b7759', DARK = '#33291f', LEAF = '#7fa06a';

export class StickInsectPiece implements StagePiece {
  readonly kind = 'stick';
  readonly neverOnEasy = true as const;
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly runs: Stick[];
  readonly fires: Fires;
  readonly sparks = new Sparks();
  readonly log: Array<{ t: number; what: 'giggles' | 'step' | 'home' | 'climbs' | 'down' | 'back'; row: number; k: number }> = [];
  readonly heard: string[] = [];
  private readonly mine = new Map<Fire, number>();
  private readonly fate: Array<'past' | 'touch' | null>;
  private readonly plats: Array<Array<{ q: Platform; x: number }>>;
  private readonly home: Home[];
  private readonly was: Array<{ dx: number; lift: number }>;
  /** how wide its eyes are open now, as drawn */
  private readonly eyes: number[];
  constructor(readonly rows: readonly StickRow[], readonly roots: readonly ClawRoot[], platforms: readonly Platform[]) {
    this.runs = rows.map(newStick); this.fate = rows.map(() => null); this.eyes = rows.map(() => 0); this.was = rows.map(() => ({ dx: 0, lift: 0 }));
    this.home = roots.map((r) => { let h = homes.get(r); if (!h) homes.set(r, (h = { x0: r.x0, x1: r.x1, y: r.y, tops: (r.tops ?? []).map((t) => ({ x0: t.x0, x1: t.x1 })) })); return h; });
    this.plats = roots.map((r) => platforms.filter((q) => isTop(r, q.id)).map((q) => ({ q, x: this.home[roots.indexOf(r)].tops[(r.tops ?? []).findIndex((t) => t.id === q.id)]?.x0 ?? q.x })));
    this.fires = new Fires((q, what) => this.told(q, what));
    rows.forEach((_, i) => this.lay(i));
  }
  private say(name: string, play: () => void) { this.heard.push(name); play(); }
  private told(q: Fire, what: FireEvent) { const i = this.mine.get(q); if (i !== undefined && (what === 'past' || what === 'touch')) { this.fate[i] = what; if (what === 'touch') this.mine.delete(q); } }
  /** the branch, its floors: where it is now */
  private lay(i: number) {
    const s = this.runs[i], r = this.roots[i] as { x0: number; x1: number; y: number; tops?: Array<{ x0: number; x1: number }> }, h = this.home[i], y = h.y - s.lift;
    Object.assign(r, { x0: h.x0 + s.dx, x1: h.x1 + s.dx, y }); r.tops?.forEach((t, k) => { t.x0 = h.tops[k].x0 + s.dx; t.x1 = h.tops[k].x1 + s.dx; });
    for (const { q, x } of this.plats[i]) { q.x = x + s.dx; q.y = y; q.broken = s.phase === 'climbs' || s.phase === 'up' || s.phase === 'down'; }
  }
  /** he stands on it, or hangs from it */
  private has(i: number, host: PieceHost): 'on' | 'under' | null {
    const p = host.player, r = this.roots[i];
    if (p.grounded && isTop(r, host.standingOnId)) return 'on';
    return p.hanging && p.x > r.x0 - 40 && p.x < r.x1 + 40 && p.y > r.y - 6 && p.y < r.y + r.thick + 130 ? 'under' : null;
  }
  step(dt: number, host: PieceHost) {
    const p = host.player;
    this.fires.step(dt, host); this.sparks.step(dt);
    this.rows.forEach((w, i) => {
      const s = this.runs[i], r = this.roots[i], on = this.has(i, host), x0 = s.dx;
      const ev = stepStick(s, w, dt, !!on, !on && p.x < (r.x0 + r.x1) / 2, this.fate[i], !!w.comes && !!host.had?.(w.comes.on) && !['home', 'climbs'].includes(this.runs[w.comes.was].phase), !on && p.x > r.x1 + STICK.past && this.rows.some((q) => q.comes?.was === i));
      if (s.phase !== 'steps' && s.phase !== 'giggles') this.fate[i] = null;
      if (ev === 'send') this.send(i, s.k, host);
      else if (ev === 'giggles') { this.log.push({ t: host.t, what: 'giggles', row: i, k: s.k }); this.say('giggles', () => sound.playRoadStep(14 + 2 * s.k)); host.moment?.(STICK_MOMENTS.giggles); }
      else if (ev === 'step' || ev === 'back' || ev === 'climbs') { this.log.push({ t: host.t, what: ev, row: i, k: s.k }); this.say('step', () => sound.playPuzzle('land')); if (ev === 'step') { this.fate[i] = null; if (s.k + 1 < w.steps.length) this.send(i, s.k + 1, host); } }
      else if (ev === 'home' || ev === 'down') { this.log.push({ t: host.t, what: ev, row: i, k: s.k }); this.say(ev, () => sound.playRoadStep(19)); host.moment?.(ev === 'home' ? STICK_MOMENTS.home : STICK_MOMENTS.down); }
      this.lay(i);
      // (the picture goes with them, both in it and the fire under them, and never opens or closes on the way)
      if (on && s.phase !== 'home') host.frame({ x0: r.x0 - 24, x1: r.x1 + 70, y0: r.y - 100, y1: r.y + 330, wide: 1.25 });
      // (he goes with it: standing, by his place; hanging, the engine keeps him where his claws hold it, clawMove)
      if (on === 'on') p.x += s.dx - x0;
      const open = s.phase === 'down' || s.phase === 'home' || s.phase === 'climbs' ? 1 : s.phase === 'giggles' ? 0.9 : Math.min(0.7, 0.16 * s.k);
      this.eyes[i] += (open - this.eyes[i]) * Math.min(1, dt * 6);
    });
    for (const q of [...this.mine.keys()]) if (q.phase === 'gone') this.mine.delete(q);
  }
  /** the ember for its step `k` */
  private send(i: number, k: number, host: PieceHost) {
    const s = this.runs[i], r = this.roots[i], w = this.rows[i], side = sideOf(w, k), q = this.fires.send({ kind: 'low', side, y: side > 0 ? r.y : r.y + r.thick, from: r.x1 + (s.phase === 'steps' ? w.stride ?? STICK.stride : 0) + STICK.ahead, to: r.x0 - 30, speed: STICK.speed, teach: true, ...(s.hits >= STICK.kind ? { wait: STICK.wait } : {}) }, host);
    if (s.phase === 'steps' && atOnce(w, k)) { q.phase = 'fly'; q.t = 0; }
    this.mine.set(q, i);
  }
  hurts() { return this.fires.hurts(); }
  guideDangers(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) { this.fires.guideDangers(out); }
  /** put back: one he had not got across on is back at its own side */
  respawn(host: PieceHost) { this.fires.clear(); this.mine.clear(); this.runs.forEach((s, i) => { this.fate[i] = null; if ((s.phase === 'home' || s.phase === 'climbs' || s.phase === 'up') && !this.rows[i].comes && host.player.x > this.roots[i].x0) return; if (this.rows[i].comes && (s.phase === 'home' || s.phase === 'down')) return; Object.assign(s, newStick(this.rows[i])); this.lay(i); }); }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, t = host.t;
    if (layer === 'front') { this.fires.drawOver(ctx, host); this.sparks.draw(ctx); return; }
    this.rows.forEach((w, i) => {
      const s = this.runs[i], r = this.roots[i];
      if (s.phase === 'up' || r.x1 < v.x - 160 || r.x0 > v.x + v.w + 160) return;
      const g = s.phase === 'giggles' ? Math.sin(s.t * 70) * 2.5 : 0, y = r.y + g, mid = y + r.thick / 2, L = r.x1 - r.x0, top = this.home[i].y - STICK.leaves - 40;
      // its legs, up into the leaves: a knee in each, bent the more the longer it has not moved; in a step they swing one after the other
      ctx.save(); ctx.beginPath(); ctx.rect(r.x0 - 200, this.home[i].y - STICK.leaves, L + 400, 600); ctx.clip(); // (what is up in the leaves is not seen)
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (let k = 0; k < 6; k++) {
        const x = r.x0 + L * (0.12 + 0.15 * k), u = s.phase === 'steps' ? s.t / STICK.step : s.phase === 'back' ? 1 - s.t / STICK.back : 1, stride = w.stride ?? STICK.stride, late = Math.max(0, Math.min(1, u * 1.6 - (k % 3) * 0.3)), hold = s.phase === 'steps' || s.phase === 'back' ? stride * (late - u) : 0;
        const fx = x + hold + (k % 2 ? 26 : -26), knee = [x + hold * 0.5 + (k % 2 ? 40 : -40), y - 96 - 10 * Math.sin(late * Math.PI)] as const;
        ctx.strokeStyle = DARK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.lineTo(knee[0], knee[1]); ctx.lineTo(fx, top); ctx.stroke();
        ctx.strokeStyle = BODY; ctx.lineWidth = 5; ctx.stroke();
        ctx.fillStyle = LIT; ctx.beginPath(); ctx.arc(knee[0], knee[1], 6, 0, 7); ctx.fill();
      }
      // its body: a branch, in five joints
      ctx.fillStyle = DARK; ctx.beginPath(); ctx.roundRect(r.x0 - 4, y - 2, L + 8, r.thick + 4, 14); ctx.fill();
      ctx.fillStyle = BODY; ctx.beginPath(); ctx.roundRect(r.x0, y, L, r.thick, 12); ctx.fill();
      ctx.fillStyle = LIT; ctx.fillRect(r.x0 + 10, y + 2, L - 20, 7);
      ctx.fillStyle = DARK; for (let k = 1; k < 5; k++) ctx.fillRect(r.x0 + (L * k) / 5 - 2, y + 2, 4, r.thick - 4);
      branchLeaves(ctx, { x0: r.x0, x1: r.x1, y }, r.x0, r.x1, t, this.fires.list.some((q) => this.mine.get(q) === i));
      // its head, its feelers, its eyes: shut tight, and wider with every step
      // (one that comes for him comes face first: its head is at his side)
      const turned = w.comes ? -1 : 1, hx = r.x1 + 16, hy = mid - 2, e = this.eyes[i], look = turned * Math.max(-1, Math.min(1, (host.player.x - (w.comes ? r.x0 - 16 : hx)) / 200));
      if (turned < 0) { ctx.translate(r.x0 + r.x1, 0); ctx.scale(-1, 1); }
      ctx.strokeStyle = DARK; ctx.lineWidth = 3; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(hx + 10, hy - 8); ctx.quadraticCurveTo(hx + 34, hy - 30 + 8 * d, hx + 58 + 5 * Math.sin(t * 3 + d), hy - 34 + 16 * d); ctx.stroke(); }
      ctx.fillStyle = DARK; ctx.beginPath(); ctx.ellipse(hx, hy, 27, 23, 0, 0, 7); ctx.fill(); ctx.fillStyle = BODY; ctx.beginPath(); ctx.ellipse(hx, hy, 24, 20, 0, 0, 7); ctx.fill();
      for (const d of [-9, 10]) {
        if (e < 0.08) { ctx.strokeStyle = DARK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hx + d - 6, hy - 5); ctx.lineTo(hx + d + 1, hy - 2); ctx.lineTo(hx + d - 6, hy + 2); ctx.stroke(); continue; }
        ctx.fillStyle = '#f3ecd8'; ctx.beginPath(); ctx.ellipse(hx + d, hy - 3, 8, 8.5 * Math.min(1, e + 0.12), 0, 0, 7); ctx.fill(); ctx.fillStyle = '#17120e'; ctx.beginPath(); ctx.ellipse(hx + d + 3 * look, hy - 3, 3.6, Math.min(4.4, 8 * e), 0, 0, 7); ctx.fill();
      }
      if (s.phase === 'home' || s.phase === 'giggles') { ctx.strokeStyle = DARK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(hx + 1, hy + 5, 7, 0.2, Math.PI - 0.2); ctx.stroke(); }
      if (w.leaf) { ctx.fillStyle = LEAF; ctx.beginPath(); ctx.ellipse(hx - 4, hy - 30, 20, 8, -0.35 + 0.06 * Math.sin(t * 2), 0, 7); ctx.fill(); }
      ctx.restore();
    });
    this.fires.drawUnder(ctx, host);
  }
}
export const STICK_INSECT_PIECE: PieceKind = { id: 'stick', start: (stage, host) => (stage.sticks?.length ? new StickInsectPiece(stage.sticks, stage.sticks.map((q) => stage.clawRoots![q.branch]), host.platforms) : null) };
