/**
 * pieces/roofLeafPiece — THE ROOF LEAF running on a stage (roofLeaf.ts, ENG-W6LEAF; direct/lay.ts Beat.roofLeaves, Beat.inDark): which leaf he hangs on,
 * how far each is open, its vine sinking and its light on the water (PieceHost.driveLight), the crowd that pulls the last one open, and who sits in the
 * dark. It steps before the open water, so the light he swims in is this step's. All of it from the stage's rows; no stage id, world number or x of its own.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import type { VeilLight } from '../lightField.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Vine } from '../types.ts';
import { MANGROVE_DARK } from '../mangroveDark.ts';
import { drawNoon, drawWarmth, drawRoof, drawRoofVine, stampRoof, warmRoof, type RoofFrame } from '../roofLeafArt.ts';
import { holds, holdsFor, jerk, leafBack, leafLight, leafNew, leafStep, PULL, pullAt, ROOF, ROOF_MOMENTS, sunk, tug, type InDark, type LeafNow, type RoofLeaf, type Who } from '../roofLeaf.ts';
import { LIGHT } from '../waterLight.ts';

/** how near a leaf is one he can see shut (px), and how long somebody takes to come (s) */
const SEES = 700, COMES = 0.6;
/** no vine further than this is one he goes to from here (px; the hand: over 540 nobody has it, tools/difficulty/leafHand.ts --sweep) */
const GLIDE_MOST = 540;
/** where each one who pulls has hold, from the vine's foot: across and up (px); in the water, `up` is from its top */
const AT: Record<Who, { dx: number; up: number; from: 'foot' | 'water'; dir: 1 | -1; in: [number, number] }> = {
  firefly: { dx: 0, up: 176, from: 'foot', dir: 1, in: [160, -120] },
  heron: { dx: -52, up: 34, from: 'water', dir: 1, in: [-240, -260] },
  turtle: { dx: 78, up: -12, from: 'water', dir: -1, in: [150, 50] },
  calf: { dx: 176, up: -42, from: 'water', dir: -1, in: [120, 80] },
  manatee: { dx: -96, up: -52, from: 'water', dir: 1, in: [-60, 150] },
};

export class RoofLeafPiece implements StagePiece {
  readonly kind = 'roofLeaf';
  readonly ownDark = true;
  readonly layers: readonly PieceLayer[] = ['world', 'front', 'glow'];
  readonly leaves: readonly RoofLeaf[];
  readonly sits: readonly InDark[];
  readonly now: LeafNow[];
  private readonly vines: Vine[];
  private readonly at = { x: 0, k: 0 };
  /** how lit each one who sits in the dark is, 0 to 1, and when the light came (s) */
  readonly lit: number[];
  private readonly litAt: number[];
  private readonly easy: boolean;
  private readonly said = new Set<string>();
  /** each leaf's word to its light: where it falls, how far open, and what a player who has seen one shut knows of it `later` s on */
  private readonly to: Array<{ x: number; k: number; later: (s: number) => { x: number; k: number } }>;
  /** how much of noon is in the place he is in, 0 to 1: the dark thins with it (eased); and the whole roof is open */
  private noon = 0;
  private warm = 0;
  /** the leaf he hangs on, and the one that keeps a flick for him till it is open (-1: none) */
  private hung = -1;
  private kept = -1;

  constructor(stage: GeneratedStage, host: PieceHost) {
    this.leaves = stage.roofLeaves ?? [];
    this.sits = stage.inDark ?? [];
    this.easy = host.easy;
    this.now = this.leaves.map(leafNew);
    this.vines = this.leaves.map((r) => stage.vines.find((v) => v.id === r.vineId)!);
    this.lit = this.sits.map(() => 0);
    this.litAt = this.sits.map(() => -9);
    warmRoof([...this.sits.map((s) => s.who), ...this.leaves.flatMap((r) => r.pull ?? [])]);
    this.to = this.leaves.map((r, i) => ({ x: 0, k: 0, later: (s) => leafLight(r, this.openIn(i, s, false)) }));
    this.leaves.forEach((_, i) => this.hang(i, host));
  }
  /** leaf i's vine and light put where the leaf is now */
  private hang(i: number, host: PieceHost) {
    const r = this.leaves[i], s = this.now[i], v = this.vines[i], d = sunk(s, r.kind);
    v.topY = r.vine.top + d; v.bottomY = r.vine.foot + d;
    if (v.roof) v.roof.holds = holds(s) || (this.hung === i && s.k < 1 && !s.done);
    leafLight(r, s.k + jerk(s), this.to[i]);
    host.driveLight?.(r.lightId, this.to[i]);
  }
  private moment(name: string, host: PieceHost) { if (!this.said.has(name)) { this.said.add(name); host.moment?.(name); } }

  step(dt: number, host: PieceHost) {
    const p = host.player;
    this.leaves.forEach((r, i) => {
      const s = this.now[i], v = this.vines[i], hung = !!p.isVineSwinging && p.swingVineId === v.id, was = s.k, held = holds(s), pullers = r.pull ?? [], t0 = s.pullT;
      const near = Math.abs(p.x - r.vine.x) < SEES;
      if (v.roof?.tugs) { v.roof.tugs = 0; if (held) { tug(s); sound.playVineGrab(); host.shake(0.06); } else if (hung && r.kind !== 'stuck' && s.k >= ROOF.keeps) this.kept = i; }
      const shutting = r.kind !== 'light' && !hung && s.since <= holdsFor(this.easy) && s.since + dt > holdsFor(this.easy) && s.k > 0;
      leafStep(s, r, hung, dt, this.easy);
      if (hung) this.hung = i; else if (this.hung === i) this.hung = -1;
      // (a flick it kept: he goes as it is open, if he is still on it)
      if (this.kept === i && (!hung || s.k >= 1)) { if (hung && v.roof) v.roof.go = true; this.kept = -1; }
      if (near) {
        if (hung && was === 0 && s.k > 0) sound.playWhoosh();
        if (shutting) sound.playWhoosh();
        if (was < 1 && s.k >= 1) this.moment(s.done ? ROOF_MOMENTS.noon : ROOF_MOMENTS.open, host);
        if (was > 0 && s.k <= 0) this.moment(ROOF_MOMENTS.shut, host);
      }
      if (!held && holds(s)) { this.moment(ROOF_MOMENTS.stuck, host); host.shake(0.14); sound.playRock(); }
      if (held) {
        // (each one who comes is heard)
        pullers.forEach((who, n) => { if (t0 < pullAt(n) && s.pullT >= pullAt(n)) { if (who === 'firefly') sound.playVineGrab(); else sound.playSplash(who === 'manatee' ? 0 : 2); } });
        // (him, the leaf's light and the water under it: the whole moment in the picture, either way he holds the phone)
        host.show();
        host.frame({ x0: Math.min(p.x - 190, r.vine.x - 230), x1: Math.max(p.x + 190, r.vine.x + 190), y0: p.y - 190, y1: r.waterY + 40 });
        if (s.done) host.shake(0.2);
      }
      // (the vine he is going to is in the picture before he lets go, however he holds the phone)
      if (hung && !holds(s)) { const to = this.next(r); if (to) host.frame({ x0: Math.min(p.x, to.vine.x) - 80, x1: Math.max(p.x, to.vine.x) + 80, y0: p.y - 150, y1: p.y + 90 }); }
      this.hang(i, host);
    });
    let noon = 0;
    this.leaves.forEach((r, i) => { const s = this.now[i], d = Math.abs(p.x - r.light.x) - r.light.r; if (s.done) noon = 1; else noon = Math.max(noon, 0.5 * s.k * Math.max(0, Math.min(1, 1 - (d - 60) / 260))); });
    this.warm += Math.max(-dt, Math.min(dt / 1.2, (this.now.some((s) => s.done) ? 1 : 0) - this.warm));
    this.noon += Math.max(-dt / 1.6, Math.min(dt / 0.9, noon - this.noon));
    this.sits.forEach((q, i) => {
      const on = this.isLit(q.x, host), was = this.lit[i];
      this.lit[i] = Math.max(0, Math.min(1, was + (on ? dt / 0.35 : -dt / 0.8)));
      if (on && was === 0) this.litAt[i] = host.t;
    });
  }
  /** the vine he goes to from leaf r's: the nearest on the side its light lies, within a glide */
  private next(r: RoofLeaf): RoofLeaf | undefined {
    const dir = r.light.x < r.vine.x ? -1 : 1;
    let best: RoofLeaf | undefined;
    for (const q of this.leaves) { const d = (q.vine.x - r.vine.x) * dir; if (d > 0 && d < GLIDE_MOST && (!best || d < (best.vine.x - r.vine.x) * dir)) best = q; }
    return best;
  }
  /** does a light fall at x now: one of these, or any other on the water */
  private isLit(x: number, host: PieceHost): boolean {
    const wide = this.easy ? LIGHT.easyR : 1;
    for (let i = 0; i < this.leaves.length; i++) { const r = this.leaves[i], q = leafLight(r, this.now[i].k, this.at); if (q.k > 0.15 && Math.abs(x - q.x) < r.light.r * wide * q.k) return true; }
    return !!host.waterLit?.(x);
  }
  respawn(host: PieceHost) {
    this.hung = this.kept = -1;
    this.leaves.forEach((r, i) => { leafBack(this.now[i], r.kind); Object.assign(this.vines[i].roof!, { tugs: 0, go: false }); this.hang(i, host); });
  }
  /** how far leaf i is open `later` s from now, he hanging on it as he is, or not (a player who has seen one shut) */
  openIn(i: number, later: number, hung: boolean): number {
    const s = { ...this.now[i] };
    for (let t = 0; t < later; t += 1 / 30) leafStep(s, this.leaves[i], hung, 1 / 30, this.easy);
    return s.k;
  }
  /** is the water at x under one of these lights `later` s from now, nobody on any vine */
  lightIn(x: number, later: number): boolean {
    const wide = this.easy ? LIGHT.easyR : 1;
    return this.leaves.some((r, i) => { const q = leafLight(r, this.openIn(i, later, false)); return q.k * r.light.r * wide > 24 && Math.abs(x - q.x) < r.light.r * wide * q.k; });
  }

  /** the shafts cut the dark, and each vine keeps a little light of its own: the way on is always the lightest thing he sees. Never darker than `inside` */
  veil(_host: PieceHost, out: VeilLight[]): number {
    this.leaves.forEach((r, i) => {
      const s = this.now[i], q = leafLight(r, s.k, this.at), v = this.vines[i], R = r.light.r * q.k;
      out.push({ x: r.vine.x, y: v.bottomY - 70, r: 64, ry: 130, a: 0.6, still: true });
      if (q.k < 0.03) return;
      const h = r.waterY - r.vine.top;
      out.push({ x: r.light.x, y: r.vine.top + 20, r: 210, ry: 150, a: 0.9 * q.k, still: true });
      out.push({ x: (r.light.x + q.x) / 2, y: r.vine.top + h * 0.5, r: 90 + R * 0.75, ry: h * 0.55, a: 0.85 * q.k, still: true });
    });
    return MANGROVE_DARK.inside * (1 - 0.94 * this.noon);
  }
  /** Dot's card keeps off the vine he hangs on or is about to take, and off the light on the water under it */
  guideWants(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) {
    this.leaves.forEach((r, i) => {
      const s = this.now[i];
      out.push({ x0: r.vine.x - 34, x1: r.vine.x + 34, y0: r.vine.foot - 150, y1: r.vine.foot + 20 });
      // (and one that can shut: the light going, all across it)
      if (r.kind !== 'light' && s.k > 0) { const w = Math.min(150, r.light.r * s.k); out.push({ x0: this.to[i].x - w, x1: this.to[i].x + w, y0: r.waterY - 60, y1: r.waterY + 110 }); }
    });
  }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x - 20, x1 = v.x + v.w / v.zoom + 20, y0 = v.y - 20, y1 = v.y + v.h / v.zoom + 20, t = host.t, g = ctx.globalAlpha;
    const seen = (x: number, w: number, top: number, foot: number) => x + w > x0 && x - w < x1 && foot > y0 && top < y1;
    if (layer === 'world') {
      this.leaves.forEach((r, i) => {
        const s = this.now[i], k = s.k + jerk(s), top = r.vine.top;
        if (s.done && seen(r.light.x, 900, top - 110, r.waterY)) drawNoon(ctx, r.light.x, top, r.waterY, this.noon);
        if (seen(r.light.x, 330, top - 110, top + 300)) drawRoof(ctx, r.light.x, top, r.vine.x, k, t);
        if (seen(r.vine.x, 20, top - 20, this.vines[i].bottomY + 20)) drawRoofVine(ctx, r.vine.x, top - 20, this.vines[i].bottomY);
      });
      this.sits.forEach((q, i) => {
        if (this.lit[i] <= 0 || !seen(q.x, 130, q.y - 150, q.y)) return;
        // (just lit, he blinks at it, twice, then now and then)
        const u = t - this.litAt[i], blink = (u < 1.5 && (u % 0.5) > 0.27) || (t + i * 1.7) % 4.2 < 0.16;
        ctx.globalAlpha = g * this.lit[i];
        stampRoof(ctx, q.who, q.who === 'turtle' && blink ? 1 : 0, q.x, q.y, q.left ? -1 : 1);
        ctx.globalAlpha = g;
      });
      return;
    }
    if (layer === 'front') {
      this.leaves.forEach((r, i) => {
        const s = this.now[i];
        // (a heavy one going: scraps of leaf come down in what light is left)
        if (r.kind === 'heavy' && s.since > 0 && s.k > 0.02 && s.k < 1) for (let n = 0; n < 5; n++) {
          const u = (t * 0.42 + n * 0.21) % 1, q = leafLight(r, s.k, this.at), x = q.x + (n - 2) * r.light.r * 0.3 * s.k + Math.sin(t * 3 + n * 2) * 12, y = r.vine.top + 40 + u * (r.waterY - r.vine.top - 60);
          if (seen(x, 10, y - 10, y)) { ctx.globalAlpha = g * Math.min(1, (1 - u) * 3); stampRoof(ctx, 'bit', 0, x, y, n & 1 ? 1 : -1); }
        }
        ctx.globalAlpha = g;
        this.drawCrowd(ctx, i, t);
      });
      if (this.warm > 0.01) drawWarmth(ctx, v.x - 40, v.y - 40, v.w / v.zoom + 80, v.h / v.zoom + 80, this.warm);
      return;
    }
    // (over the dark: their eyes, slow and sleepy, never a scare; and Flicker's own glow)
    this.sits.forEach((q, i) => {
      if (this.lit[i] >= 1 || !seen(q.x, 40, q.y - 120, q.y)) return;
      const u = (t * 0.22 + i * 0.37) % 1, state: 0 | 1 | 2 = u > 0.93 || u < 0.03 ? 2 : u > 0.86 || u < 0.1 || (u > 0.45 && u < 0.52) ? 1 : 0, up = EYES[q.who];
      ctx.globalAlpha = g * 0.85 * (1 - this.lit[i]);
      // (this layer is in view px)
      stampRoof(ctx, 'eyes', state, q.x + up.dx * (q.left ? -1 : 1) - v.x, q.y - up.up - v.y, q.left ? -1 : 1);
      ctx.globalAlpha = g;
    });
  }
  /** the crowd that pulls: each comes in from its own side, takes hold, and heaves with the rest */
  private drawCrowd(ctx: CanvasRenderingContext2D, i: number, t: number) {
    const r = this.leaves[i], s = this.now[i], foot = this.vines[i].bottomY, g = ctx.globalAlpha;
    if (!r.pull || Number.isNaN(s.pullT)) return;
    const n = r.pull.length, heave = s.done ? 0 : s.tugT < 0.35 ? 1 : 0;
    r.pull.forEach((who, k) => {
      const u = Math.max(0, Math.min(1, (s.pullT - pullAt(k) + COMES) / COMES));
      if (u <= 0) return;
      const a = AT[who], e = 1 - (1 - u) * (1 - u), on = u >= 1 && (who === 'manatee' ? s.pullT > pullAt(k) + PULL.takes * 0.5 : true) && !s.done;
      const pulls = who === 'firefly' ? heave * 3 : (on && s.pullT > pullAt(n - 1) + PULL.takes * 0.5 ? 6 : heave * 5) + (who === 'manatee' ? sunk(s, r.kind) - ROOF.sink : 0);
      const x = r.vine.x + a.dx + (1 - e) * a.in[0] + Math.sin(t * 2.1 + k) * (on ? 0.6 : 1.6), y = (a.from === 'foot' ? foot : r.waterY) - a.up + (1 - e) * a.in[1] + pulls;
      ctx.globalAlpha = g * Math.min(1, u * 2.5);
      stampRoof(ctx, who as RoofFrame, who === 'firefly' || who === 'turtle' ? 0 : on ? 1 : 0, x, y, a.dir);
      ctx.globalAlpha = g;
    });
  }
}
/** where each one's eyes are, from its middle and foot (px) */
const EYES: Record<Who, { dx: number; up: number }> = { turtle: { dx: 32, up: 25 }, heron: { dx: 17, up: 117 }, calf: { dx: 30, up: 71 }, manatee: { dx: 53, up: 112 }, firefly: { dx: 0, up: 16 } };

export const ROOF_LEAF_PIECE: PieceKind = { id: 'roofLeaf', start: (stage, host) => (stage.roofLeaves?.length || stage.inDark?.length ? new RoofLeafPiece(stage, host) : null) };
