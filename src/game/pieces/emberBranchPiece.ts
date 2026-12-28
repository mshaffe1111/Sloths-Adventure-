/**
 * pieces/emberBranchPiece — THE BRANCHES OVER THE FIRE on the piece hook (emberBranch.ts has the rules, clawRoot.ts his way over and under, fireLine.ts the embers; ENG-W9FIRE). It asks the engine for
 * nothing but what a thumb could do: when the bark goes, the floor under him is gone, and the branch catches him by its own rule. It names no stage.
 */
import { sound } from '../audio.ts';
import type { ClawRoot } from '../clawRoot.ts';
import { barkOf, BRANCH, emberFire, newDrip, stepBark, stepDrip, thickEnd, type Bark, type EmberRow } from '../emberBranch.ts';
import { branchLeaves, drawEmber, drawGlow, EMBER, Sparks } from '../emberArt.ts';
import { drawHeroSprite } from '../heroSprite.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Fire } from '../fireLine.ts';
import type { Platform } from '../types.ts';
import { Fires } from './firePiece.ts';

export const BRANCH_MOMENTS = { ember: 'branch:ember', falls: 'branch:falls', hiss: 'branch:hiss' } as const;
export class EmberBranchPiece implements StagePiece {
  readonly kind = 'emberBranch';
  readonly neverOnEasy = true as const;
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  /** how many in a row have had him */
  private hits = 0;
  readonly fires = new Fires((q, what) => { if (what === 'past' && this.fires.calm > 0) return; /* (it was spared him: he has not let it by) */ if (what === 'touch') this.hits++; else if (what === 'past') this.hits = 0; const i = this.asks.get(q); if (i === undefined) return; if (what === 'touch') this.near[i] = false; else if (what === 'past') this.let.add(i); }, BRANCH.calm);
  /** the embers that ask till he has let them by: which one each is; and which he has */
  private readonly asks = new Map<Fire, number>();
  private readonly let = new Set<number>();
  readonly sparks = new Sparks();
  readonly bark: Bark[][];
  readonly drip = newDrip();
  readonly log: Array<{ t: number; what: 'black' | 'tick' | 'falls' | 'drips' | 'hiss' | 'floor'; x: number }> = [];
  readonly heard: string[] = [];
  private readonly near: boolean[];
  private readonly plats: Map<number, Platform>;
  /** bark on its way down */
  private readonly crumbs: Array<{ x: number; y: number; w: number; v: number }> = [];
  /** seconds since the hiss */
  private since = -1;
  /** Dot has said what helps */
  private told = false;
  constructor(readonly row: EmberRow, readonly roots: readonly ClawRoot[], platforms: readonly Platform[]) {
    this.bark = roots.map(barkOf);
    this.near = row.embers.map(() => false);
    const ids = new Set(this.bark.flat().map((b) => b.id));
    this.plats = new Map(platforms.filter((q) => ids.has(q.id)).map((q) => [q.id, q]));
  }
  private say(name: string, play: () => void) { this.heard.push(name); play(); }
  private note(what: EmberBranchPiece['log'][number]['what'], x: number, host: PieceHost) { this.log.push({ t: host.t, what, x }); }

  step(dt: number, host: PieceHost) {
    const p = host.player;
    if (this.row.tells && this.hits >= BRANCH.lets && !this.told) { this.told = true; this.say('told', () => host.help?.(this.row.tells!, { key: 'branch:tells', now: true })); }
    this.row.embers.forEach((q, i) => {
      const mine = !!q.again && !this.let.has(i), r = this.roots[q.branch], from = mine && !q.sits && p.x > r.x0 - 40 && p.x < r.x1 - 200 ? Math.max(q.from, Math.min(p.x + q.ahead - 20, (r.stumps?.find((k) => k.x0 > p.x)?.x0 ?? Infinity) - 20)) : q.from, d = from - p.x, near = d > (mine && !q.sits ? 200 : 0) && d <= q.ahead && !(q.sits && mine && this.fires.calm > 0);
      if (near && !this.near[i]) {
        // (those on their way are counted as hits)
        const few = p.hp - this.fires.list.filter((k) => k.phase !== 'gone' && !k.past).length <= BRANCH.spares, wait = (this.hits >= BRANCH.kind ? BRANCH.wait : 0) + (few ? BRANCH.few : 0) + (q.wait ?? 0);
        if (host.easy && few && !mine) { /* (none for him) */ } else if (host.easy && this.hits >= BRANCH.lets && !mine) this.hits = 0;
        else { const f = this.fires.send({ ...emberFire({ ...q, from }, r), side: q.side, ...(wait ? { wait } : {}) }, host); if (mine) this.asks.set(f, i); host.moment?.(BRANCH_MOMENTS.ember); }
      }
      this.near[i] = near || (!!q.once && this.near[i]);
    });
    // (the fire under him stays in the picture: upright there is room; sideways the view opens a little for it. On one that is somebody its own piece frames them both, stickInsectPiece.ts)
    if (p.x > (this.roots[0]?.x0 ?? 0) - 200 && p.y < this.row.lava && !this.roots.some((r) => r.alive && p.x > r.x0 - 60 && p.x < r.x1 + 40)) {
      if (host.view.h > host.view.w) host.focus({ x0: p.x - 30, x1: p.x + 30, y0: p.y - 200, y1: Math.min(this.row.lava + 36, p.y + 380) });
      else host.frame({ x0: p.x - 120, x1: p.x + 420, y0: Math.min(p.y, this.high(p.x)) - 96, y1: this.row.lava + 12, wide: 1.25 });
    }
    this.fires.step(dt, host);
    this.sparks.step(dt);
    // (what an ember rolls over is black; but one that asks leaves the bark before him whole till he has let it by: he is never dropped past it)
    for (const q of this.fires.list) if (q.phase === 'fly' && q.spec.side > 0 && !(this.asks.has(q) && this.row.embers[this.asks.get(q)!].sits && !this.let.has(this.asks.get(q)!))) this.roots.forEach((r, k) => { if (Math.abs(r.y - q.spec.y) > 1) return; for (const b of this.bark[k]) if (!b.black && q.x > b.x0 && q.x < b.x1 && !thickEnd(this.bark[k], b)) { b.black = true; this.note('black', b.x0, host); } });
    const show = this.row.falls, first = show && Math.abs(p.x - this.bark[show.branch][show.piece].x0) < show.near ? this.bark[show.branch][show.piece] : null;
    for (const list of this.bark) for (const b of list) {
      const ev = stepBark(b, dt, b === first || (p.grounded && host.standingOnId === b.id && this.fires.calm <= 0), host.easy);
      if (!ev) continue;
      this.note(ev, b.x0, host);
      if (ev === 'tick') { this.say('tick', () => sound.playPuzzle('press')); continue; }
      const f = this.plats.get(b.id);
      if (f) { f.broken = true; this.crumbs.push({ x: b.x0, y: f.y, w: b.x1 - b.x0, v: 0 }); }
      this.sparks.burst((b.x0 + b.x1) / 2, f?.y ?? p.y, 9, 90, true); this.say('falls', () => sound.playCrumble()); host.moment?.(BRANCH_MOMENTS.falls);
    }
    for (let i = this.crumbs.length - 1; i >= 0; i--) { const c = this.crumbs[i]; c.v += 1500 * dt; c.y += c.v * dt; if (c.y > this.row.lava) this.crumbs.splice(i, 1); }
    if (this.since >= 0) { this.since += dt; if (this.since > 0.7) this.drip.pot = Math.max(0, this.drip.pot - dt * 5); } // (and he puts the pot away)
    const f = this.row.flame, ev = f ? stepDrip(this.drip, f, dt, p) : null; if (f && !this.drip.done) this.lean += ((f.edge && this.drip.pot > 0 ? Math.max(-BRANCH.reach, Math.min(BRANCH.reach, p.x - f.x)) : 0) - this.lean) * Math.min(1, dt * 7);
    if (f && ev) {
      this.note(ev, f.x, host);
      if (ev === 'hiss') { this.since = 0; this.say('hiss', () => sound.playHiss(1)); this.sparks.burst(f.x + this.lean, f.floor - BRANCH.pot, 12, 120, true, 1); host.moment?.(BRANCH_MOMENTS.hiss); }
      else if (ev === 'floor') { this.say('floor', () => sound.playHiss(0)); this.sparks.burst(f.x + this.lean, f.floor - 4, 6, 110); }
    }
  }
  /** the top of the branch he is on or under (px) */
  private high(x: number): number { return this.roots.filter((r) => x > r.x0 - 60 && x < r.x1 + 60).reduce((m, r) => Math.min(m, r.y), Infinity); }
  hurts() { return this.fires.hurts(); }
  /** (for the search player) what sits on this branch's top and has not been let by: as wide as he has to be past it */
  sitters(r: ClawRoot): Array<{ x0: number; x1: number; sits: true }> { return this.row.embers.flatMap((q, i) => (q.sits && !this.let.has(i) && this.roots[q.branch].id === r.id ? [{ x0: q.from + 30 - BRANCH.stops, x1: q.from + 24, sits: true as const }] : [])); }
  /** nothing unseen stops him: he walks to the very brink, and there he stops by himself, as long as there is no way on (with no brink laid: the flame shuts the way) */
  rock(host: PieceHost) {
    const f = this.row.flame, p = host.player;
    // (one that sits: he does not walk into it)
    this.row.embers.forEach((q, i) => { if (!q.sits || this.let.has(i) || p.hanging) return; const r = this.roots[q.branch], e = q.from - BRANCH.stops; if (p.x > e && p.x < q.from && p.y > r.y - 120 && p.y < r.y + 24) { p.x = e; if (p.vx > 0) p.vx = 0; } });
    if (!f || (!f.edge && this.drip.done) || p.y < f.floor - 300) return;
    // (as long as nothing lies there to carry him: after the hiss somebody has to come down first)
    if (f.edge) { const e = f.edge - BRANCH.brink; if (p.x > e && p.x < f.edge + 30 && host.platforms.some((q) => !q.broken && Math.abs(q.y - f.floor) < 6 && q.x > f.edge! - 4 && q.x < f.edge! + 30)) return; if (p.grounded && Math.abs(p.y - f.floor) < 8 && p.x > e && p.x < f.edge + 30) { p.x = e; if (p.vx > 0) p.vx = 0; } }
    else if (p.x > f.x + 46 && p.x < f.x + 200) { p.x = f.x + 46; if (p.vx > 0) p.vx = 0; }
  }
  /** how far the flame leans over to him who stands near it (px) */
  private lean = 0;
  guideDangers(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) { this.fires.guideDangers(out); }
  /** put back: the bark is whole again (a required piece is whole again), and no ember of before is in the air */
  respawn(host?: PieceHost) { this.asks.clear(); this.fires.clear(); this.hits = 0; const x = host?.player.x ?? -Infinity; /* (put back in the middle of a branch: what set off before he was there has gone by) */ this.near.forEach((_, i) => { const q = this.row.embers[i]; this.near[i] = x > this.roots[q.branch].x0 && x < q.from && x > q.from - q.ahead + 60; }); this.crumbs.length = 0; for (const list of this.bark) for (const b of list) { Object.assign(b, { black: false, stood: 0, gone: false }); const f = this.plats.get(b.id); if (f) f.broken = false; } }

  /** still under the flame: the pot up over his head */
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    if (this.drip.pot <= 0) return false;
    const p = host.player, k = this.drip.pot;
    drawHeroSprite(ctx, { ...p, vx: 0 }, host.t);
    const y = p.y - 56 - (BRANCH.pot - 56) * k;
    ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); for (const d of [-1, 1]) { ctx.moveTo(p.x + d * 15, p.y - 48); ctx.lineTo(p.x + d * 15, y + 12); } ctx.stroke();
    ctx.fillStyle = '#b8b3aa'; ctx.beginPath(); ctx.moveTo(p.x - 25, y); ctx.lineTo(p.x + 25, y); ctx.quadraticCurveTo(p.x + 24, y + 25, p.x, y + 26); ctx.quadraticCurveTo(p.x - 24, y + 25, p.x - 25, y); ctx.fill(); ctx.fillStyle = '#7fb2d6'; ctx.fillRect(p.x - 21, y, 42, 5);
    return true;
  }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x - 40, x1 = v.x + v.w + 40, t = host.t;
    if (layer === 'front') {
      this.fires.drawOver(ctx, host); this.sparks.draw(ctx);
      const f = this.row.flame;
      if (f && f.x > x0 && f.x < x1) {
        if (!this.drip.done) { const y = f.floor - f.up; const fx = f.x + 0.45 * this.lean; drawGlow(ctx, fx, y, 60, 0.8); drawEmber(ctx, fx, y, 15 - 4 * Math.min(1, this.drip.falls ? 1 : 0), 0, 0, t, 1); if (this.drip.falls) drawEmber(ctx, fx + 0.55 * this.lean * Math.min(1, this.drip.y / (f.up - BRANCH.pot)), y + this.drip.y, 8, 0, 300, t, 0.9); }
        else if (this.since < 2.4) { const u = this.since / 2.4, r = 9 + 15 * u; ctx.fillStyle = `rgba(205, 203, 210, ${(0.75 * (1 - u)).toFixed(2)})`; for (const [dx, dy, k] of [[0, 0, 1], [13, 5, 0.7], [-12, 4, 0.75]] as const) { ctx.beginPath(); ctx.arc(f.x + this.lean + 34 + dx * (0.6 + u), f.floor - f.up + 20 - 34 * u + dy, r * k, 0, Math.PI * 2); ctx.fill(); } }
      }
      return;
    }
    // the lava, told by its movement: a bright band with humps that run
    const L = this.row.lava;
    if (L < v.y + v.h + 20) { ctx.fillStyle = '#d8562a'; ctx.fillRect(x0, L, x1 - x0, v.y + v.h - L + 40); ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.moveTo(x0, L + 9); for (let x = Math.floor(x0 / 20) * 20; x <= x1 + 20; x += 20) ctx.lineTo(x, L - 3 + 5 * Math.sin(x * 0.022 - t * 2.4)); ctx.lineTo(x1, L + 13); ctx.lineTo(x0, L + 13); ctx.fill(); }
    // black bark, its cracks wider the longer he stands on it; where it fell off, the bare wood
    this.roots.forEach((r, k) => {
      if (r.x1 < x0 || r.x0 > x1) return;
      for (const b of this.bark[k]) {
        if (!b.black || b.x1 < x0 || b.x0 > x1) continue;
        const w = b.x1 - b.x0;
        if (b.gone) { ctx.fillStyle = '#34343c'; ctx.fillRect(b.x0, r.y - 2, w, 20); ctx.fillStyle = '#c9b48e'; ctx.fillRect(b.x0, r.y + 18, w, 5); continue; }
        ctx.fillStyle = '#15131a'; ctx.fillRect(b.x0 + 1, r.y - 3, w - 2, 17);
        const u = Math.min(1, b.stood / BRANCH.holds.normal);
        ctx.strokeStyle = u > 0 ? EMBER.crack : '#57505c'; ctx.lineWidth = 2 + 2.5 * u; ctx.beginPath(); // (one long crack along the bark, no two alike, with a split up and one down: never a row of marks that could point somewhere)
        const at = (q: number) => { const h = Math.sin(b.x0 * 12.9 + q * 78.2) * 43758.5, j = u > 0 ? Math.sin(t * 60 + q * 9) * 1.6 : 0; return [b.x0 + w * (0.08 + 0.14 * q) + j, r.y + 1 + 9 * (h - Math.floor(h))] as const; };
        for (let q = 0; q <= 6; q++) { const [x, y] = at(q); if (q) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
        { const [a, b1] = at(2), [c, d1] = at(5); ctx.moveTo(a, b1); ctx.lineTo(a + 5, r.y - 2); ctx.moveTo(c, d1); ctx.lineTo(c - 6, r.y + 13); } ctx.stroke();
      }
      // the leaves: they bend the way the breath goes before an ember comes, and all the while it is there
      const wind = this.fires.list.some((q) => Math.abs(q.spec.y - (q.spec.side > 0 ? r.y : r.y + r.thick)) < 1 && q.spec.from > r.x0 - 200 && q.spec.from < r.x1 + 400);
      if (!r.alive) branchLeaves(ctx, r, x0, x1, t, wind); // (one that is somebody has its own: stickInsectPiece.ts)
    });
    for (const c of this.crumbs) { ctx.fillStyle = '#15131a'; ctx.fillRect(c.x, c.y, c.w * 0.45, 14); ctx.fillRect(c.x + c.w * 0.52, c.y + 9, c.w * 0.4, 13); }
    this.fires.drawUnder(ctx, host);
  }
}
export const EMBER_BRANCH_PIECE: PieceKind = { id: 'emberBranch', start: (stage, host) => (stage.emberBranch ? new EmberBranchPiece(stage.emberBranch, stage.clawRoots ?? [], host.platforms) : null) };
