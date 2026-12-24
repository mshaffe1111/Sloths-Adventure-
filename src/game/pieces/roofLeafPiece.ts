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
import { ROOF_SOLID, drawCanopy, drawCanopyLean, roofSlope, ROOF_SLOPE, drawDeep, drawEarth, drawNoon, drawRoof, drawRoofVine, drawShade, drawStays, drawTail, drawTie, drawWarmth, stampLean, stampRoof, stampWho, warmRoof } from '../roofLeafArt.ts';
import { goesAt, HAUL_ROOM, holds, holdsFor, jerk, leafBack, leafLight, leafNew, leafStep, PULL, pullAt, ROOF, ROOF_MOMENTS, sunk, tug, type InDark, type LeafNow, type RoofLeaf, type Who } from '../roofLeaf.ts';
import { LIGHT } from '../waterLight.ts';
import { BELL_RANG } from '../lunchBell.ts';

/** how near a leaf is one he can see shut (px), and how long somebody takes to come (s) */
const SEES = 700, COMES = 0.6;
/** a line laid on the moment it sticks is up and read in this long (s) */
const SAID = 5.2;
/** a light this near the picture is still told to the dark (px) */
const VEIL_BY = 200;
/** how far up the roof draws at noon (px) */
const LIFT = 520;
/** no vine further than this is one he goes to from here (px; the hand: over 540 nobody has it, tools/difficulty/leafHand.ts --sweep) */
const GLIDE_MOST = 540;
/** the one that stays shut: it shakes this long, and again after this long while he is by it (s) */
const STAYS = { shakes: 1.7, again: 7 };
export class RoofLeafPiece implements StagePiece {
  readonly kind = 'roofLeaf';
  readonly ownDark = true;
  readonly layers: readonly PieceLayer[] = ['under', 'back', 'world', 'front', 'glow'];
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
  /** since the stuck leaf gave (s), NaN: it has not */
  private gone = NaN;
  /** how far they who pulled have stepped back since the lunch bell rang after noon, 0 to 1; and the one that stays shut: since it last began to shake (s) */
  private back = 0;
  private shook = 99;
  private shown = false;
  /** the ground noon falls on, floors side by side at one height as one; `left`, `right`: an end that is a bank's, no more ground beside it */
  private readonly grounds: Array<{ a: number; b: number; y: number; foot: number; left: boolean; right: boolean }> = [];
  /** the roots he may stand on in gray water: in the dark each has a light of its own, so the next place to stand is always seen */
  private readonly roots: ReadonlyArray<{ x0: number; x1: number; y: number }>;
  /** the water each one's light falls on */
  private readonly pools: ReadonlyArray<{ x0: number; x1: number; y: number; bed: number } | undefined>;
  private readonly wood: number[];
  private readonly roof: ReadonlyArray<{ a: number; b: number; y: number }>;
  /** the level's own lines, to be taken down when he has done what they say */
  private readonly says: ReadonlyArray<{ x: number; text: string }>;
  /** the leaf he hangs on, and the one that keeps a flick for him till it is open (-1: none) */
  private hung = -1;
  /** since the last one stuck, he on it (s) */
  private stuckFor = 0;
  private kept = -1;

  constructor(stage: GeneratedStage, host: PieceHost) {
    this.leaves = stage.roofLeaves ?? [];
    this.sits = stage.inDark ?? [];
    this.easy = host.easy;
    this.now = this.leaves.map(leafNew);
    this.vines = this.leaves.map((r) => stage.vines.find((v) => v.id === r.vineId)!);
    this.roots = (stage.openWater ?? []).filter((w) => w.kind === 'gray' && (stage.zones ?? []).some((z) => z.kind === 'dark' && w.x1 > z.x0 && w.x0 < z.x1)).flatMap((w) => (w.roots ?? []).map((q) => ({ x0: q.x0, x1: q.x1, y: w.y - q.up })));
    this.pools = this.leaves.map((r) => stage.openWater?.find((w) => r.light.x > w.x0 && r.light.x < w.x1));
    for (const p of stage.platforms.filter((q) => q.type === 'solid' && q.height > 60).sort((a, b) => a.x - b.x)) {
      const g = this.grounds.find((q) => Math.abs(q.b - p.x) < 3 && Math.abs(q.y - p.y) < 2);
      if (g) { g.b = p.x + p.width; g.foot = Math.max(g.foot, p.y + p.height); } else this.grounds.push({ a: p.x, b: p.x + p.width, y: p.y, foot: p.y + p.height, left: true, right: true });
    }
    // (beside it more ground at about its height: one earth, no soft end; a bank's own foot goes on soft, and the bed beside it comes under that. None on the bed of the one that stays shut)
    for (const g of this.grounds) {
      const by = (x: number) => this.grounds.find((q) => q !== g && q.foot > g.y + 60 && x >= q.a - 3 && x <= q.b + 3), l = by(g.a), r = by(g.b), far = (q?: { y: number }) => (q ? q.y - g.y : 999);
      g.left = Math.abs(far(l)) > 90; g.right = Math.abs(far(r)) > 90;
      // (and a bank's side is ragged: the warmth ends inside it, never on the water)
      g.a += far(l) < -90 ? -28 : far(l) > 90 ? 22 : 0;
      g.b -= far(r) < -90 ? -28 : far(r) > 90 ? 22 : 0;
    }
    this.leaves.forEach((q, i) => { const w = this.pools[i]; if (q.kind === 'shut' && w) this.grounds.splice(0, this.grounds.length, ...this.grounds.filter((g) => !(g.y > w.y + 40 && g.a > w.x0 - 60 && g.b < w.x1 + 60))); });
    this.lit = this.sits.map(() => 0);
    this.litAt = this.sits.map(() => -9);
    warmRoof([...this.sits.map((s) => s.who), ...this.leaves.flatMap((r) => r.pull ?? [])], this.leaves.some((r) => r.pull), this.leaves.some((r) => r.kind === 'shut'));
    // (what they who pull stand on, behind each stuck leaf's vine)
    this.wood = this.leaves.map((r) => { const at = r.vine.x + (r.light.x < r.vine.x ? 1 : -1) * HAUL_ROOM.near; return stage.platforms.find((p) => p.type === 'solid' && at >= p.x && at <= p.x + p.width && p.y < r.waterY && p.y > r.vine.top)?.y ?? r.waterY; });
    // (the shut roof runs on over the whole of the dark: each leaf's own height as far as half way to the next)
    const line = [...this.leaves].sort((a, b) => a.vine.x - b.vine.x);
    this.roof = line.map((r, i) => ({ a: i ? (line[i - 1].vine.x + r.vine.x) / 2 : -1e5, b: i < line.length - 1 ? (line[i + 1].vine.x + r.vine.x) / 2 : 1e6, y: r.vine.top }));
    this.says = ((stage as { proto?: { hints?: Array<{ x: number; text: string; on?: string }> } }).proto?.hints ?? []).filter((q) => q.on === undefined).map((q) => ({ x: q.x, text: q.text }));
    this.to = this.leaves.map((r, i) => ({ x: 0, k: 0, later: (s) => leafLight(r, this.openIn(i, s, false)) }));
    for (const v of this.vines) v.roof = { holds: false, tugs: 0 };
    this.leaves.forEach((_, i) => this.hang(i, host));
  }
  /** leaf i's vine and light put where the leaf is now */
  private hang(i: number, host: PieceHost) {
    const r = this.leaves[i], s = this.now[i], v = this.vines[i], d = sunk(s, r.kind);
    v.topY = r.vine.top + d; v.bottomY = r.vine.foot + d;
    if (v.roof) v.roof.holds = holds(s) || (r.kind !== 'shut' && this.hung === i && s.k < 1 && !s.done); // (one that stays shut keeps nobody)
    leafLight(r, s.k + jerk(s), this.to[i]);
    if (r.kind !== 'shut') host.driveLight?.(r.lightId, this.to[i]);
  }
  /** its shaking now, -1 to 1: they are all pulling at it, and it holds */
  private rattle(t: number): number { return this.shook < STAYS.shakes ? Math.sin(t * 46) * Math.sin((this.shook / STAYS.shakes) * Math.PI) : 0; }
  private moment(name: string, host: PieceHost, id?: string) {
    if (!this.said.has(name)) { this.said.add(name); host.moment?.(name); }
    if (id) this.moment(`${name}:${id}`, host);
  }

  step(dt: number, host: PieceHost) {
    const p = host.player, noonIs = this.now.some((s, i) => s.done && this.leaves[i].kind === 'stuck');
    this.shook += dt;
    if (this.gone > 2 && this.back < 1 && host.had?.(BELL_RANG)) this.back = Math.min(1, this.back + dt / 0.45);
    this.leaves.forEach((r, i) => {
      const s = this.now[i], v = this.vines[i], hung = !!p.isVineSwinging && p.swingVineId === v.id, was = s.k, held = holds(s), pullers = r.pull ?? [], t0 = s.pullT;
      const near = Math.abs(p.x - r.vine.x) < SEES;
      if (v.roof?.tugs) { v.roof.tugs = 0; if (held) { tug(s); sound.playVineGrab(); host.shake(0.06); } else if (hung && r.kind !== 'stuck' && s.k >= ROOF.keeps) this.kept = i; }
      // (the roof is open: every leaf in it goes with the last one, and stays; ALL BUT ONE, which shakes when he is there to see it, and holds)
      if (r.kind === 'shut') {
        if (near && ((noonIs && this.shook > STAYS.again) || (hung && this.hung !== i))) { this.shook = 0; sound.playRock(); host.shake(0.08); if (noonIs) this.moment(ROOF_MOMENTS.stays, host, r.id); }
        // (the first time, it is brought into the picture, either way he holds the phone)
        if (noonIs && near && !hung && this.said.has(ROOF_MOMENTS.stays) && !this.shown) { host.frame({ x0: Math.min(p.x - 60, r.vine.x - 90), x1: Math.max(p.x + 60, r.light.x + 90), y0: r.vine.top - 110, y1: p.y + 50 }); if (this.shook > STAYS.shakes + 0.8) this.shown = true; }
      } else if (noonIs) s.done = true;
      const shutting = r.kind !== 'light' && !s.done && !hung && s.since <= holdsFor(this.easy) && s.since + dt > holdsFor(this.easy) && s.k > 0;
      leafStep(s, r, hung, dt, this.easy);
      // (he has flown from it: the lines that led up to it are over)
      if (!hung && this.hung === i && (s.k >= 1 || was >= 1)) {
        this.moment(ROOF_MOMENTS.flew, host, r.id);
        for (const q of this.says) if (q.x > r.vine.x - 700 && q.x < r.vine.x + 20) host.passTip?.(q.text);
      }
      if (hung) this.hung = i; else if (this.hung === i) this.hung = -1;
      if (r.kind === 'stuck' && s.pullT >= goesAt(pullers.length)) this.gone = Number.isNaN(this.gone) ? 0 : this.gone + dt;
      // (a flick it kept: he goes as it is open, if he is still on it)
      if (this.kept === i && (!hung || s.k >= 1)) { if (hung && v.roof) v.roof.go = true; this.kept = -1; }
      if (near) {
        if (hung && was === 0 && s.k > 0) sound.playWhoosh();
        if (shutting) sound.playWhoosh();
        if (was < 1 && s.k >= 1) this.moment(s.done ? ROOF_MOMENTS.noon : ROOF_MOMENTS.open, host, r.id);
        if (was > 0 && s.k <= 0) this.moment(ROOF_MOMENTS.shut, host, r.id);
      }
      if (!held && holds(s)) { this.moment(ROOF_MOMENTS.stuck, host, r.id); host.shake(0.14); sound.playRock(); }
      if (held) {
        // (each one who comes is heard)
        pullers.forEach((who, n) => { if (t0 < pullAt(n) && s.pullT >= pullAt(n)) { if (who === 'firefly') sound.playVineGrab(); else sound.playSplash(who === 'manatee' ? 0 : 2); } });
        // (it is a show once a line laid on its sticking, Flicker's, has had its time on the screen: a show takes every card down)
        this.stuckFor += dt;
        if (this.stuckFor > SAID) host.show();
        if (s.done) host.shake(0.2);
      }
      // (all of them in the picture, either way he holds the phone, till they are up again and looking)
      if (r.kind === 'stuck' && hung && (held || this.gone < 4)) host.frame({ x0: r.vine.x - (r.light.x < r.vine.x ? 225 : 340), x1: r.vine.x + (r.light.x < r.vine.x ? 340 : 225), y0: p.y - 190, y1: r.waterY + 40 });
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
    for (const q of this.leaves) if (q.kind !== 'shut') { const d = (q.vine.x - r.vine.x) * dir; if (d > 0 && d < GLIDE_MOST && (!best || d < (best.vine.x - r.vine.x) * dir)) best = q; }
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
  veil(host: PieceHost, out: VeilLight[]): number {
    // (only the lights in the picture or near it: the dark lets six fireflies fly in each, seen or not; with every leaf of a long level open they were 288 pictures a frame)
    const v = host.view, near = (x: number, r: number) => x + r > v.x - VEIL_BY && x - r < v.x + v.w + VEIL_BY;
    this.leaves.forEach((r, i) => {
      if (!near(Math.min(r.vine.x, r.light.x), 330) && !near(Math.max(r.vine.x, r.light.x), 330)) return;
      const s = this.now[i], q = leafLight(r, s.k, this.at), R = r.light.r * q.k;
      out.push({ x: r.vine.x, y: this.vines[i].bottomY - 70, r: 64, ry: 130, a: 0.6, still: true });
      if (q.k < 0.03) return;
      const h = r.waterY - r.vine.top;
      out.push({ x: r.light.x, y: r.vine.top + 20, r: 210, ry: 150, a: 0.9 * q.k, still: true });
      out.push({ x: (r.light.x + q.x) / 2, y: r.vine.top + h * 0.5, r: 90 + R * 0.75, ry: h * 0.55, a: 0.85 * q.k, still: true });
    });
    for (const q of this.roots) if (near((q.x0 + q.x1) / 2, (q.x1 - q.x0) / 2)) out.push({ x: (q.x0 + q.x1) / 2, y: q.y - 4, r: (q.x1 - q.x0) / 2 + 26, ry: 34, a: 0.5, still: true });
    return MANGROVE_DARK.inside * (1 - 0.94 * this.noon);
  }
  /** Dot's card keeps off the vine he hangs on or is about to take, and off the light on the water under it */
  guideWants(out: Array<{ x0: number; y0: number; x1: number; y1: number }>) {
    this.leaves.forEach((r, i) => {
      const s = this.now[i];
      out.push({ x0: r.vine.x - 34, x1: r.vine.x + 34, y0: r.vine.top, y1: this.vines[i].bottomY + 20 });
      // (and one that can shut: the light going, all across it)
      if (r.kind !== 'light' && s.k > 0) { const w = Math.min(150, r.light.r * s.k); out.push({ x0: this.to[i].x - w, x1: this.to[i].x + w, y0: r.waterY - 60, y1: r.waterY + 110 }); }
    });
  }

  /** the shut roof is laid whole behind every leaf, the open ones too (their gap is a picture over it): solid down to where its underside begins. Not once noon lifts it */
  coversTo(host: PieceHost): number | undefined {
    if (this.warm > 0 || !this.roof.length) return undefined;
    const x0 = host.view.x, x1 = x0 + host.view.w;
    let y = Infinity;
    for (const q of this.roof) if (q.b + ROOF_SLOPE > x0 && q.a - ROOF_SLOPE < x1) y = Math.min(y, q.y); // (and one just past the side: the slope up to it is in the picture)
    return y - ROOF_SOLID;
  }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    // (the view's size is in the world's own px: divided by the zoom again, the roof was laid a quarter of a picture past its right side)
    const v = host.view, x0 = v.x - 20, x1 = v.x + v.w + 20, y0 = v.y - 20, y1 = v.y + v.h + 20, t = host.t, g = ctx.globalAlpha;
    const seen = (x: number, w: number, top: number, foot: number) => x + w > x0 && x - w < x1 && foot > y0 && top < y1;
    // (noon's warmth lies on what is behind the ground, never on the earth, on him or on anybody: the earth stays brown)
    if (layer === 'under') { if (this.warm > 0.01) drawWarmth(ctx, v.x - 40, v.y - 40, v.w + 80, v.h + 80, this.warm); return; }
    // (and on the earth its own: brown and warm, light along its edge; none under the one that stays shut)
    if (layer === 'back') {
      if (this.warm > 0.01) for (const q of this.grounds) if (seen((q.a + q.b) / 2, (q.b - q.a) / 2, q.y, q.foot)) drawEarth(ctx, Math.max(q.a, x0 - 60), Math.min(q.b, x1 + 60), q.y + 2, Math.min(q.foot, y1), this.warm, q.left && q.a > x0 - 60, q.right && q.b < x1 + 60);
      return;
    }
    if (layer === 'world') {
      // (plain smoothing for the roof, as for World 4's falls, w4FallsArt.ts: dark leaves drawn at about their own size; under the game's 'high' they were the
      //  dearest piece of 6-9, 4.8 ms a frame, 2026-12-23)
      const fine = ctx.imageSmoothingQuality;
      ctx.imageSmoothingQuality = 'low';
      // (noon: the whole roof draws up out of the way)
      const lift = LIFT * this.warm * this.warm * (3 - 2 * this.warm);
      if (this.warm > 0) { const i = this.leaves.findIndex((r) => r.kind === 'stuck'); if (i >= 0) drawNoon(ctx, this.leaves[i].light.x, Math.max(y0, this.leaves[i].vine.top - lift - 40), this.leaves[i].waterY, this.warm, x0, x1); }
      // (where one hangs lower than the next it slopes over to it: a straight step was a cut down through the leaves, plain to see beside the bright shaft, x 15,892)
      this.roof.forEach((q, i) => {
        const next = this.roof[i + 1], l = i ? roofSlope(q.y - this.roof[i - 1].y) : 0, r = next ? roofSlope(next.y - q.y) : 0;
        if (r && q.b + r > x0 && q.b - r < x1 && Math.max(q.y, next.y) - lift + 34 > y0) drawCanopyLean(ctx, q.b - r, q.b + r, q.y - lift, next.y - lift, y0 - 20, x0 - 20, x1 + 20);
        if (q.b - r > x0 && q.a + l < x1 && q.y - lift + 34 > y0) drawCanopy(ctx, Math.max(q.a + l, x0 - 20), Math.min(q.b - r, x1 + 20), q.y - lift, y0 - 20);
      });
      this.leaves.forEach((r, i) => {
        const s = this.now[i], stays = r.kind === 'shut', k = s.k + jerk(s) + (stays ? this.rattle(t) * 0.018 : 0), top = r.vine.top - (stays ? 0 : lift), jog = stays ? this.rattle(t) * 4 : 0;
        // (the dark still under the one that stays shut: behind its leaves and its vine)
        if (stays && this.warm > 0.01 && seen(r.light.x, r.light.r + 150, top, r.waterY + 40)) drawShade(ctx, r.light.x, top - 40, r.light.r + 150, r.waterY + 40, this.warm);
        if (stays && seen(r.light.x, 400, y0, top + 70)) drawStays(ctx, r.light.x + jog, top, y0);
        if (seen(r.light.x, 330, top - 110, top + 300)) drawRoof(ctx, r.light.x + jog, top, r.vine.x + jog, k, t, stays ? 0 : this.warm);
        // (A VINE IS ATTACHED: up through the leaves and out of the picture, however wide the view; the leaf's own stalk is wound round it)
        if (seen(r.vine.x, 20, y0, this.vines[i].bottomY + 20)) drawRoofVine(ctx, r.vine.x + jog, this.vines[i].bottomY, y0);
        if (seen(r.vine.x, 90, top - 30, top + 130)) drawTie(ctx, r.light.x + jog, top, r.vine.x + jog, this.vines[i].topY - r.vine.top);
      });
      ctx.imageSmoothingQuality = fine;
      this.sits.forEach((q, i) => {
        if (this.lit[i] <= 0 || !seen(q.x, 130, q.y - 150, q.y)) return;
        // (just lit, he blinks at it, twice, then now and then)
        const u = t - this.litAt[i], blink = (u < 1.5 && (u % 0.5) > 0.27) || (t + i * 1.7) % 4.2 < 0.16;
        ctx.globalAlpha = g * this.lit[i];
        stampWho(ctx, q.who, blink, q.x, q.y, q.left ? -1 : 1, u);
        ctx.globalAlpha = g;
      });
      // (they who pull: behind him where he stands among them, for he began it and is seen whole; over him only as he hangs in their midst. The lead, 12-23)
      this.leaves.forEach((_, i) => { if (this.hung !== i) this.drawCrowd(ctx, i, t); });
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
        if (this.hung === i) this.drawCrowd(ctx, i, t);
      });
      // (the water under the one that stays shut: the darkest there is)
      if (this.warm > 0.01) this.leaves.forEach((r, i) => { const w = this.pools[i]; if (r.kind === 'shut' && w && seen((w.x0 + w.x1) / 2, (w.x1 - w.x0) / 2, w.y, w.bed)) drawDeep(ctx, w.x0, w.x1, w.y + 2, w.bed, this.warm); });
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
  /**
   * the crowd that pulls: a chain of them. The heron on the wood behind the vine with its bill on it, the turtle with the heron's tail in its beak, the calf
   * with the turtle's; Flicker over his hands; and out in front the old manatee, the vine's end in her mouth, tight. Each heave they all lean back; when it
   * gives, over they go, the turtle on its back, and up again, looking at the light
   */
  private drawCrowd(ctx: CanvasRenderingContext2D, i: number, t: number) {
    const r = this.leaves[i], s = this.now[i], pull = r.pull;
    if (!pull || Number.isNaN(s.pullT)) return;
    const g = ctx.globalAlpha, dir = r.light.x < r.vine.x ? -1 : 1, x = r.vine.x, foot = this.vines[i].bottomY, wood = this.wood[i], n = pull.length;
    // (0 to 1 to 0: a heave of his, or the last long one of them all)
    const tugs = s.tugT < 0.35 ? Math.sin((s.tugT / 0.35) * Math.PI) : 0, last = Math.max(0, Math.min(1, (s.pullT - pullAt(n - 1) - 0.1) / (PULL.takes - 0.1))), gone = this.gone;
    const heave = Number.isNaN(gone) ? Math.max(tugs, last * (0.75 + 0.25 * Math.sin(t * 21))) : 0;
    // (the tumble: over by 0.3 s, lying there, up again from 1.3 s)
    const over = Number.isNaN(gone) ? 0 : gone < 0.3 ? gone / 0.3 : gone < 1.3 ? 1 : Math.max(0, 1 - (gone - 1.3) / 0.35), fell = !Number.isNaN(gone);
    // (the bell: one step back, all of them at once, with a little hop)
    const step = this.back * this.back * (3 - 2 * this.back), up = Math.sin(this.back * Math.PI) * 7;
    pull.forEach((who, k) => {
      const u = Math.max(0, Math.min(1, (s.pullT - pullAt(k) + COMES) / COMES));
      if (u <= 0) return;
      const off = (1 - u) * (1 - u), on = u >= 1 && !fell;
      ctx.globalAlpha = g * Math.min(1, u * 2.5);
      if (who === 'firefly') stampRoof(ctx, 'firefly', 0, x + off * 160 + Math.sin(t * 2.3) * (fell ? 9 : 1), foot - 128 - off * 120 + tugs * 3 + (fell ? Math.cos(t * 1.9) * 6 : 0), dir as 1 | -1);
      else if (who === 'heron') {
        const hx = x - dir * (62 + heave * 7) - dir * off * 220, hy = wood - off * 240;
        if (on) stampLean(ctx, 'heronPull', 0, hx, hy, dir as 1 | -1, -0.05 - 0.13 * heave, 8);
        else stampLean(ctx, 'heron', 0, hx - dir * (over * 26 + step * 20), hy - up, dir as 1 | -1, -1.15 * over, -8);
      } else if (who === 'turtle') {
        const tx = x - dir * (176 + heave * 10 + over * 14) - dir * off * 60, ty = wood + off * 46;
        if (on) stampLean(ctx, 'turtlePull', 0, tx, ty, dir as 1 | -1, -0.04 - 0.14 * heave, -20);
        else stampLean(ctx, 'turtle', fell && gone < 0.9 ? 1 : 0, tx - dir * step * 16, ty - over * 4 - up * 0.5, dir as 1 | -1, -Math.PI * over + (over >= 1 ? Math.sin(t * 13) * 0.12 : 0), 0, 30);
      } else if (who === 'calf') {
        const cx = x - dir * (282 + heave * 12 + over * 16) - dir * off * 70;
        stampLean(ctx, 'calf', on ? 1 : 0, cx - dir * step * 26, r.waterY + 38 + off * 80 + over * 34, dir as 1 | -1, -0.1 * u - 0.12 * heave + 0.3 * over, 0, 50);
      } else {
        // (her mouth is 91 px before her middle, 72 over her foot; the vine's end goes to it, and tight)
        const mx = x + dir * (166 + heave * 16 + over * 20), my = r.waterY + 46 + off * 150 + (fell ? 14 + over * 26 : -8 * (1 - heave)), a = 0.1 + 0.12 * heave - 0.16 * over;
        const px = mx - dir * (91 * Math.cos(a) + 20 * Math.sin(a)), py = my - 52 - (20 * Math.cos(a) + 91 * Math.sin(a)) ;
        if (on) drawTail(ctx, x, foot - 6, px, py);
        stampLean(ctx, 'manatee', on ? 1 : 0, mx + dir * step * 30, my, -dir as 1 | -1, a, 0, 52);
      }
      ctx.globalAlpha = g;
    });
  }
}
/** where each one's eyes are, from its middle and foot (px) */
const EYES: Record<Who, { dx: number; up: number }> = { turtle: { dx: 21, up: 26 }, heron: { dx: 19, up: 131 }, calf: { dx: 27, up: 71 }, manatee: { dx: 61, up: 110 }, firefly: { dx: 0, up: 16 }, otter: { dx: 18, up: 60 }, otterBasket: { dx: 12, up: 76 } };

export const ROOF_LEAF_PIECE: PieceKind = { id: 'roofLeaf', start: (stage, host) => (stage.roofLeaves?.length || stage.inDark?.length ? new RoofLeafPiece(stage, host) : null) };
