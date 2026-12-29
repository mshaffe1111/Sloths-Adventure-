/**
 * pieces/emberBranchPiece — THE BRANCHES OVER THE FIRE on the piece hook (emberBranch.ts has the rules, clawRoot.ts his way over and under, fireLine.ts the embers; ENG-W9FIRE). It asks the engine for
 * nothing but what a thumb could do: when the bark goes, the floor under him is gone, and the branch catches him by its own rule. It names no stage.
 */
import { PHYS } from '../physics.ts';
import { sound } from '../audio.ts';
import { isTop, type ClawRoot, type StiltRoot } from '../clawRoot.ts';
import { barkOf, BRANCH, HELD, heldLine, lineOf, wayOn, emberFire, newDrip, stepBark, stepDrip, thickEnd, type Bark, type EmberRow } from '../emberBranch.ts';
import { branchLeaves, drawEmber, drawGlow, EMBER, Sparks } from '../emberArt.ts';
import { drawHeroSprite } from '../heroSprite.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { FIRE, type Fire } from '../fireLine.ts';
import type { Platform } from '../types.ts';
import { Fires } from './firePiece.ts';
import { inCanopy, paintBits, paintBranch, paintDeep, paintPotUp, paintRoof, paintStub, paintSwing, paintTrunk, wearCanopy, type RoofSeen } from '../canopyPaint.ts'; // (in paint: ART-W6)
import { wearEmber } from '../emberPaint.ts';
import { drawLavaW9, inW9, wearW9 } from '../w9Paint.ts';

export const BRANCH_MOMENTS = { ember: 'branch:ember', falls: 'branch:falls', hiss: 'branch:hiss', /** the drop falls that he will catch: whoever comes for him sets off now */ sure: 'branch:sure' } as const;
export class EmberBranchPiece implements StagePiece {
  readonly kind = 'emberBranch';
  readonly neverOnEasy = true as const;
  readonly layers: readonly PieceLayer[] = ['back', 'world', 'front'];
  /** how many in a row have had him */
  private hits = 0;
  readonly fires = new Fires((q, what, host) => { if (what === 'past' && this.fires.calm > 0) return; /* (it was spared him: he has not let it by) */ if (what === 'touch') { this.hits++; this.threw = host.t; } else if (what === 'past') this.hits = 0; const i = this.asks.get(q); if (i === undefined) return; if (what === 'touch') this.near[i] = false; else if (what === 'past') this.let.add(i); }, BRANCH.calm, FIRE.clear);
  /** the embers that ask till he has let them by: which one each is; and which he has */
  private readonly asks = new Map<Fire, number>();
  private readonly let = new Set<number>();
  readonly sparks = new Sparks();
  readonly bark: Bark[][];
  readonly drip = newDrip();
  readonly log: Array<{ t: number; what: 'black' | 'tick' | 'falls' | 'drips' | 'hiss' | 'floor' | 'sinks'; x: number }> = [];
  readonly heard: string[] = [];
  private readonly near: boolean[];
  private readonly plats: Map<number, Platform>;
  /** bark on its way down */
  private readonly crumbs: Array<{ x: number; y: number; w: number; v: number }> = [];
  /** seconds since the hiss */
  private since = -1;
  /** Dot has said what helps */
  private told = false;
  /** (for the paint) the roof, stretch by stretch, the high ones first; the stub of a branch; and the trunks */
  private readonly roof: RoofSeen[];
  private readonly stubs: Platform[];
  /** every small step of wood between two branches, painted or gray */
  private readonly steps: Platform[];
  private readonly close: Array<Array<{ x: number; rock: boolean }>>;
  constructor(readonly row: EmberRow, readonly roots: readonly ClawRoot[], platforms: readonly Platform[], private readonly trunks: readonly StiltRoot[] = [], /** where an insect hangs from the roof (x0, x1) */ rides: ReadonlyArray<readonly [number, number]> = []) {
    this.roof = platforms.filter((q) => q.roof && q.art === 'kit').map((q) => ({ x0: q.x, x1: q.x + q.width, y: q.y + q.height, wood: rides.some(([a, b]) => a < q.x + q.width && b > q.x) })).sort((a, b) => a.y - b.y);
    // (what lies level with a branch, end to end with it: the next one, or a rock; two branches meet half way)
    this.close = roots.map((r) => [...roots.filter((q) => q !== r && !q.alive && Math.abs(q.y - r.y) < 6).flatMap((q) => [{ x: (q.x1 + r.x0) / 2, rock: false }, { x: (q.x0 + r.x1) / 2, rock: false }]), ...platforms.filter((q) => q.art !== 'kit' && Math.abs(q.y - r.y) < 6 && q.height > 100).flatMap((q) => [{ x: q.x, rock: true }, { x: q.x + q.width, rock: true }])]);
    this.steps = platforms.filter((q) => !q.roof && q.height < 40 && q.type === 'solid' && !roots.some((r) => isTop(r, q.id)) && roots.some((r) => q.y > r.y + 40 && q.y < r.y + 260));
    this.stubs = platforms.filter((q) => q.art === 'kit' && !q.roof && q.style === 'moss_stone' && q.height < 40);
    this.bark = roots.map(barkOf);
    this.near = row.embers.map(() => false);
    this.out = row.embers.filter((q) => q.side < 0 && platforms.some((f) => f.type === 'solid' && !f.roof && f.height > 100 && q.from > f.x && q.from < f.x + f.width && roots[q.branch].y >= f.y - 4)).map((q) => ({ x: q.from, y: roots[q.branch].y + roots[q.branch].thick + FIRE.r })).filter((q, i, all) => all.findIndex((k) => k.x === q.x) === i);
    const ids = new Set(this.bark.flat().map((b) => b.id));
    this.plats = new Map(platforms.filter((q) => ids.has(q.id)).map((q) => [q.id, q]));
  }
  private say(name: string, play: () => void) { this.heard.push(name); play(); }
  /** the line the picture's height is held on (y) */
  private line: number | null = null;
  private note(what: EmberBranchPiece['log'][number]['what'], x: number, host: PieceHost) { this.log.push({ t: host.t, what, x }); }

  step(dt: number, host: PieceHost) {
    const p = host.player;
    if (this.row.tells && this.hits >= BRANCH.lets && !this.told) { this.told = true; this.say('told', () => host.help?.(this.row.tells!, { key: 'branch:tells', now: true })); }
    this.row.embers.forEach((q, i) => {
      const mine = !!q.again && !this.let.has(i), r = this.roots[q.branch], from = mine && !q.sits && p.x > r.x0 - 40 && p.x < r.x1 - 200 ? Math.max(q.from, Math.min(p.x + q.ahead - 20, (r.stumps?.find((k) => k.x0 > p.x)?.x0 ?? Infinity) - 20)) : q.from, d = from - p.x, few = p.hp - this.fires.list.filter((k) => k.phase !== 'gone' && !k.past).length <= BRANCH.spares /* (those on their way are counted as hits) */, more = (this.hits >= BRANCH.kind ? BRANCH.wait : 0) + (few ? BRANCH.few : 0), near = d > (mine && !q.sits ? 200 : 0) && d <= q.ahead + more * PHYS.maxRun /* (it glows longer: so from further on, and he has that time) */ && !(q.sits && mine && this.fires.calm > 0);
      if (near && !this.near[i]) {
        const wait = more + (q.wait ?? 0);
        if (host.easy && few && !mine) { /* (none for him) */ } else if (host.easy && this.hits >= BRANCH.lets && !mine) this.hits = 0;
        else { const f = this.fires.send({ ...emberFire({ ...q, from }, r), side: q.side, ...(wait ? { wait } : {}) }, host); if (mine) this.asks.set(f, i); host.moment?.(BRANCH_MOMENTS.ember); }
      }
      this.near[i] = near || (!!q.once && this.near[i]);
    });
    this.line = lineOf(this.line, p, this.roots);
    // (the fire under him stays in the picture: upright there is room; sideways the view opens a little for it. On one that is somebody its own piece frames them both, stickInsectPiece.ts)
    if (p.x > (this.roots[0]?.x0 ?? 0) - 200 && p.y < this.row.lava + 160 && !this.roots.some((r) => r.alive && p.x > r.x0 - 60 && p.x < r.x1 + 40)) {
      const L = this.row.looks, V = BRANCH.view, tall = host.view.h > host.view.w;
      // (its height is held on the branch, or the rock, he is on: emberBranch.ts HELD)
      const at = HELD.off ? null : this.line, y = at ?? p.y, line = (foot: number) => (at === null ? {} : heldLine(at, host.view, foot));
      if (L && p.x > L.from && p.x < L.to && p.y < L.y1) host.frame({ x0: p.x - V.behind, x1: Math.max(L.x1, p.x + V.ahead), y0: L.y0, y1: L.y1, wide: V.looks[tall ? 0 : 1], rate: V.rate, ...(tall ? {} : line(0)) }); // (upright it opens as far as the level is deep, and stands there by itself)
      else if (tall) host.frame({ x0: p.x - BRANCH.view.behind, x1: p.x + BRANCH.view.ahead, y0: y - 200, y1: Math.min(this.row.lava + 36, y + 380), wide: 1.3, ...line(Math.min(this.row.lava + 36, y + 380)) }); // (and what comes at him itself, 0.7 s and more before it is at him: with the usual view it was 0.5; the lead, 12-28)
      else host.frame({ x0: p.x - 120, x1: p.x + 420, y0: Math.min(y, this.high(p.x)) - 96, y1: this.row.lava + 12, wide: 1.25, ...line(0) });
    }
    this.fires.step(dt, host);
    this.sparks.step(dt); this.sinks(dt, host);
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
    const f = this.row.flame, was = this.drip.sure, ev = f ? stepDrip(this.drip, f, dt, p) : null; if (this.drip.sure && !was) host.moment?.(BRANCH_MOMENTS.sure); if (f && !this.drip.done) this.lean += ((f.edge && this.drip.pot > 0 ? Math.max(-BRANCH.reach, Math.min(BRANCH.reach, p.x - f.x)) : 0) - this.lean) * Math.min(1, dt * 7);
    if (f && ev) {
      this.note(ev, f.x, host);
      if (ev === 'hiss') { this.since = 0; this.say('hiss', () => sound.playHiss(1)); this.sparks.burst(f.x + this.lean, f.floor - BRANCH.pot, 12, 120, true, 1); host.moment?.(BRANCH_MOMENTS.hiss); }
      else if (ev === 'floor') { this.say('floor', () => sound.playHiss(0)); this.sparks.burst(f.x + this.lean, f.floor - 4, 6, 110); }
    }
  }
  /** the top of the branch he is on or under (px) */
  private high(x: number): number { return this.roots.filter((r) => x > r.x0 - 60 && x < r.x1 + 60).reduce((m, r) => Math.min(m, r.y), Infinity); }
  /** HE FALLS IN: he goes down slowly, arms up, in a splash of it and a puff, and is gone: seconds of it (-1: he has not) */
  private sunk = -1;
  private sunkAt = 0;
  private sinks(dt: number, host: PieceHost) {
    const p = host.player, L = this.row.lava;
    if (this.sunk < 0) { if (p.grounded || p.hanging || p.y < L + 6 || p.y > L + 260) return; this.sunk = 0; this.sunkAt = p.x; this.sparks.burst(p.x, L - 4, 22, 300, true); this.log.push({ t: host.t, what: 'sinks', x: p.x }); this.say('sinks', () => { sound.playSplash(0); return sound.playHiss(1); }); p.y = L + 6; }
    this.sunk += dt; p.vx = 0; p.x = this.sunkAt; p.vy = BRANCH.sinks.speed; p.jumpsLeft = 0;
  }
  swallows(): boolean { return this.sunk > BRANCH.sinks.s; }
  hurts() { return this.fires.hurts(); }
  /** the stub half way up at the fork */
  tapHops(p: { x: number; y: number; grounded?: boolean }): boolean { return this.stepUp(p) || this.steps.some((q) => Math.abs(p.y - q.y) < 3 && p.x > q.x - 8 && p.x < q.x + q.width + 8); }
  /** the end of a branch, where he is stopped, with a step up before him and nothing coming along the top: a tap there is a hop up it, not a turn (else who only runs and taps stands there for ever) */
  private stepUp(p: { x: number; y: number; grounded?: boolean }): boolean { const H = BRANCH.hops, r = p.grounded === false ? undefined : this.roots.find((q) => !q.alive && !!q.tap && Math.abs(p.y - q.y) < 3 && p.x > q.x1 - H.near && p.x <= q.x1 + 2); return !!r && this.nowhere(r.x1, 1, r.y) && !this.fires.list.some((q) => q.phase !== 'gone' && !q.past && q.spec.side > 0 && Math.abs(q.spec.y - r.y) < 2) && this.steps.some((q) => q.x > r.x1 && q.x < r.x1 + H.across && q.y < r.y - BRANCH.brinks.level && q.y > r.y - H.up); }
  /** does this end lead nowhere? (what lies there is looked up now: she walks, bark falls) */
  private nowhere(edge: number, way: 1 | -1, y: number): boolean { return y < this.row.lava && wayOn(edge, way, y, this.floors, this.roots) === Infinity; }
  private floors: readonly Platform[] = [];
  /** what he stood on last, and when something had him there (s) */
  private on = -1;
  private threw = -9;
  /** NOBODY GOES OFF AN END BY WALKING: a branch's, a rock's, a step's, over the fire. (Hers is stickInsectPiece.ts rock) */
  private brink(host: PieceHost) {
    const p = host.player; this.floors = host.platforms; if (p.grounded || p.hanging) { this.on = p.grounded ? host.standingOnId : -1; if (host.t - this.threw > 0.1) this.threw = -9; }
    if (this.on < 0 || (!p.grounded && host.t - this.threw > 0.7)) return; // (what had him may have him off his feet: it carries him no further than on them)
    const r = this.roots.find((q) => isTop(q, this.on)); if (r?.alive) return; const f = r ? null : host.platforms.find((q) => q.id === this.on); if (!r && !f) return;
    const x0 = r ? r.x0 : f!.x, x1 = r ? r.x1 : f!.x + f!.width, y = r ? r.y : f!.y; if (y > this.row.lava) return;
    for (const [edge, way] of [[x1, 1], [x0, -1]] as const) { const at = edge - way * BRANCH.brinks.stops, past = (p.x - at) * way; if (past <= 0 || past >= 60) continue; const v = y < this.row.lava ? wayOn(edge, way, y, this.floors, this.roots) : 0; if (v === Infinity) { p.x = at; if (p.vx * way > 0) p.vx = 0; } else if (v && p.grounded && p.vx * way > 1) p.vx = way * Math.max(p.vx * way, v); /* (he steps out as far as it takes) */ }
  }
  keepsHim(host: PieceHost, to: 1 | -1): boolean { return this.fires.bars(host, to); }
  nearBranch(host: PieceHost): boolean { return this.fires.before(host, this.roots); }
  comesAt(host: PieceHost, soon?: number): boolean { return this.fires.hot(host, soon); }
  /** (for the search player) what sits on this branch's top and has not been let by: as wide as he has to be past it */
  sitters(r: ClawRoot): Array<{ x0: number; x1: number; sits: true }> { return this.row.embers.flatMap((q, i) => (q.sits && !this.let.has(i) && this.roots[q.branch].id === r.id ? [{ x0: q.from + 30 - BRANCH.stops, x1: q.from + 24, sits: true as const }] : [])); }
  /** nothing unseen stops him: he walks to the very brink, and there he stops by himself, as long as there is no way on (with no brink laid: the flame shuts the way) */
  rock(host: PieceHost) {
    const f = this.row.flame, p = host.player; this.brink(host);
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
  respawn(host?: PieceHost) { this.sunk = -1; this.line = null; this.asks.clear(); this.fires.clear(); this.hits = 0; const x = host?.player.x ?? -Infinity; /* (put back in the middle of a branch: what set off before he was there has gone by) */ this.near.forEach((_, i) => { const q = this.row.embers[i]; this.near[i] = x > this.roots[q.branch].x0 && x < q.from && x > q.from - q.ahead + 60; }); this.crumbs.length = 0; for (const list of this.bark) for (const b of list) { Object.assign(b, { black: false, stood: 0, gone: false }); const f = this.plats.get(b.id); if (f) f.broken = false; } }

  /** still under the flame: the pot up over his head */
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    // (in the lava to here: what is under its top is not seen)
    if (this.sunk >= 0) { const p = host.player; ctx.save(); ctx.beginPath(); ctx.rect(p.x - 140, this.row.lava - 400, 280, 402); ctx.clip(); drawHeroSprite(ctx, { ...p, hanging: true, grounded: false, vx: 0, vy: 0 }, host.t); ctx.restore(); return true; }
    if (this.drip.pot <= 0) return false;
    const p = host.player, k = this.drip.pot;
    if (inCanopy()) { paintPotUp(ctx, p.x, p.y, k, (this.since >= 0 && this.since < 0.6) || (this.drip.falls && this.row.flame !== undefined && this.drip.y > (this.row.flame.up - BRANCH.pot) * 0.55)); return true; }
    drawHeroSprite(ctx, { ...p, vx: 0 }, host.t);
    const y = p.y - 56 - (BRANCH.pot - 56) * k;
    ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); for (const d of [-1, 1]) { ctx.moveTo(p.x + d * 15, p.y - 48); ctx.lineTo(p.x + d * 15, y + 12); } ctx.stroke();
    ctx.fillStyle = '#b8b3aa'; ctx.beginPath(); ctx.moveTo(p.x - 25, y); ctx.lineTo(p.x + 25, y); ctx.quadraticCurveTo(p.x + 24, y + 25, p.x, y + 26); ctx.quadraticCurveTo(p.x - 24, y + 25, p.x - 25, y); ctx.fill(); ctx.fillStyle = '#7fb2d6'; ctx.fillRect(p.x - 21, y, 42, 5);
    return true;
  }
  /** what goes up as he goes in: a ring of heavy drops, a wave on both sides, and gray puffs after them */
  private splash(ctx: CanvasRenderingContext2D) {
    const u = this.sunk, x = this.sunkAt, L = this.row.lava, h = (k: number) => { const v = Math.sin(k * 127.1 + 3.7) * 43758.5; return v - Math.floor(v); };
    // (the puff, behind the drops: many soft ones, the later the smaller, up and apart)
    for (let i = 0; i < 9; i++) { const a = u - 0.1 - 0.035 * i; if (a < 0) continue; const k = Math.min(1, a * 8) * Math.max(0, 1 - a / 0.75); ctx.fillStyle = `rgba(74, 62, 64, ${(0.5 * k).toFixed(3)})`; ctx.beginPath(); ctx.arc(x + (h(i) - 0.5) * (56 + 90 * a) + 8 * Math.sin(a * 5 + i), L - 10 - (90 + 90 * h(i + 20)) * a, (9 + 9 * h(i + 40)) * (0.7 + 1.8 * a), 0, 7); ctx.fill(); }
    // (the wave: it stands up on both sides of him, runs apart and falls)
    const rise = Math.sin(Math.min(1, u / 0.42) * Math.PI); if (rise > 0.02) for (const d of [-1, 1]) for (const [c, w, up] of [['#d5481a', 1, 0], ['#ff9c3a', 0.72, 0], ['#ffe08a', 0.4, 1]] as const) { const at = x + d * (24 + 80 * u), H = (d < 0 ? 44 : 36) * rise * w, W = (40 + 20 * u) * w; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(at - W, L + 8); ctx.bezierCurveTo(at - W * 0.4, L + 4, at + d * W * 0.25 - W * 0.25, L - H - up, at + d * W * 0.55, L - H * 1.05 - up); ctx.bezierCurveTo(at + d * W * 0.3 + W * 0.2, L - H * 0.5, at + W * 0.5, L + 4, at + W, L + 8); ctx.fill(); }
    // (the drops: no two alike, drawn out the way they fly)
    for (let i = 0; i < 15; i++) {
      const side = i % 2 ? 1 : -1, vx = side * (40 + 190 * h(i + 60)), v0 = -(230 + 250 * h(i + 80)), a = u - 0.05 * h(i + 90), y = L - 6 + v0 * a + 700 * a * a, vy = v0 + 1400 * a, r = 2.6 + 5.4 * h(i + 100) ** 2; if (a < 0 || y > L + 2) continue;
      const v = Math.hypot(vx, vy), long = 1 + Math.min(0.5, v / 700); ctx.save(); ctx.translate(x + side * 16 + vx * a, y); ctx.rotate(Math.atan2(vy, vx)); ctx.fillStyle = '#c23c12'; ctx.beginPath(); ctx.ellipse(0, 0, (r + 1.8) * long, (r + 1.8) / Math.sqrt(long), 0, 0, 7); ctx.fill(); ctx.fillStyle = '#ffa63f'; ctx.beginPath(); ctx.ellipse(0, 0, r * long, r / Math.sqrt(long), 0, 0, 7); ctx.fill(); ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.ellipse(r * 0.25 * long, 0, r * 0.45 * long, r * 0.42, 0, 0, 7); ctx.fill(); ctx.restore();
    }
  }
  /** where they come out of rock: a hole for each such place, found once */
  private readonly out: Array<{ x: number; y: number }>;
  private holes(ctx: CanvasRenderingContext2D, x0: number, x1: number, t: number) { for (const q of this.out) if (q.x > x0 - 40 && q.x < x1 + 40) this.hole(ctx, q.x, q.y, t); }
  /** WHERE ONE COMES OUT OF ROCK there is a hole in it, dark, its rim warm, brighter as one is about to come (READ-2, 12-27) */
  private hole(ctx: CanvasRenderingContext2D, x: number, y: number, t: number) {
    const near = this.fires.list.some((q) => q.phase !== 'gone' && Math.abs(q.spec.from - x) < 2 && Math.abs(q.x - x) < 60) ? 1 : 0.35 + 0.1 * Math.sin(t * 2 + x);
    drawGlow(ctx, x, y, 34, 0.55 * near); ctx.beginPath(); [[-22, 3], [-15, -13], [-2, -19], [14, -15], [22, -2], [17, 13], [1, 18], [-14, 14]].forEach(([a, b], i) => (i ? ctx.lineTo(x + a, y + b) : ctx.moveTo(x + a, y + b))); ctx.closePath(); ctx.fillStyle = '#140c0c'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#0d090b'; ctx.stroke();
    ctx.globalAlpha *= 0.4 + 0.6 * near; ctx.fillStyle = '#e0531c'; ctx.beginPath(); ctx.ellipse(x + 2, y + 3, 13, 10, 0, 0, 7); ctx.fill(); ctx.fillStyle = EMBER.crack; ctx.beginPath(); ctx.ellipse(x + 3, y + 5, 7, 5, 0, 0, 7); ctx.fill(); ctx.globalAlpha /= 0.4 + 0.6 * near;
  }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x - 40, x1 = v.x + v.w + 40, t = host.t;
    if (layer === 'back') { // (in paint: the trunks, the fire under it all, the roof; before them the rocks stand)
      if (!inCanopy()) return; const y0 = v.y - 40, y1 = v.y + v.h + 40; for (const q of this.trunks) if (q.x > x0 - 60 && q.x < x1 + 60) paintTrunk(ctx, q, y0, Math.min(y1, this.row.lava + 10));
      if (this.row.lava < y1) { ctx.fillStyle = '#7a161a'; ctx.fillRect(x0, this.row.lava + 122, x1 - x0, Math.max(0, y1 - this.row.lava - 122)); /* (the picture's own last row, that goes on) */ if (inW9('ground')) { drawLavaW9(ctx, x0, x1, this.row.lava, y1 - this.row.lava, t); paintDeep(ctx, x0, x1, this.row.lava + 128, y1, t); } }
      paintRoof(ctx, this.roof, { x0, x1, y0, y1 }); for (const q of this.stubs) if (q.x < x1 && q.x + q.width > x0) paintStub(ctx, q.x, q.x + q.width + (this.trunks.some((k) => Math.abs(k.x - k.w / 2 - q.x - q.width) < 24) ? 4 : 30), q.y); return;
    }
    if (layer === 'front') {
      this.fires.drawOver(ctx, host); this.sparks.draw(ctx); if (this.sunk >= 0) this.splash(ctx);
      const f = this.row.flame;
      if (f && f.x > x0 && f.x < x1) {
        if (!this.drip.done) { const y = f.floor - f.up; const fx = f.x + 0.45 * this.lean; if (inCanopy()) paintSwing(ctx, f.x + 84, f.floor - 176 - 100, fx + 2, y - 12); drawGlow(ctx, fx, y, 60, 0.8); drawEmber(ctx, fx, y, 15 - 4 * Math.min(1, this.drip.falls ? 1 : 0), 0, 0, t, 1); if (this.drip.falls) drawEmber(ctx, fx + 0.55 * this.lean * Math.min(1, this.drip.y / (f.up - BRANCH.pot)), y + this.drip.y, 8, 0, 300, t, 0.9); }
        else if (this.since < 2.4) { const u = this.since / 2.4, r = 9 + 15 * u; ctx.fillStyle = `rgba(205, 203, 210, ${(0.75 * (1 - u)).toFixed(2)})`; for (const [dx, dy, k] of [[0, 0, 1], [13, 5, 0.7], [-12, 4, 0.75]] as const) { ctx.beginPath(); ctx.arc(f.x + this.lean + 34 + dx * (0.6 + u), f.floor - f.up + 20 - 34 * u + dy, r * k, 0, Math.PI * 2); ctx.fill(); } }
      }
      return;
    }
    if (inCanopy()) {
      for (let k = 0; k < this.roots.length; k++) { const r = this.roots[k]; if (r.alive || r.x1 < x0 - 140 || r.x0 > x1 + 140) continue; paintBranch(ctx, r, this.bark[k], host.easy ? BRANCH.holds.easy : BRANCH.holds.normal, x0, x1, t, this.fires.list.some((q) => Math.abs(q.spec.y - (q.spec.side > 0 ? r.y : r.y + r.thick)) < 1 && q.spec.from > r.x0 - 200 && q.spec.from < r.x1 + 400), this.close[k], this.trunks.map((q) => q.x)); }
      for (const c of this.crumbs) paintBits(ctx, c.x, c.y, c.w); this.holes(ctx, x0, x1, t); this.fires.drawUnder(ctx, host); return;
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
    this.holes(ctx, x0, x1, t); this.fires.drawUnder(ctx, host);
  }
}
export const EMBER_BRANCH_PIECE: PieceKind = { id: 'emberBranch', start: (stage, host) => {
  if (!stage.emberBranch) return null; const paint = !stage.gray, roots = stage.clawRoots ?? []; wearCanopy(paint); wearEmber(paint); wearW9(paint);
  // (an insect hangs over all of its way, and over what comes `next`)
  const rides = (stage.sticks ?? []).map((q) => { const r = roots[q.branch], step = q.stride ?? 112, long = r.x1 - r.x0; return [r.x0, q.next ? q.next.x + long + q.next.steps.length * step : r.x1 + q.steps.length * step] as const; });
  return new EmberBranchPiece(stage.emberBranch, roots, host.platforms, stage.stiltRoots ?? [], rides);
} };
