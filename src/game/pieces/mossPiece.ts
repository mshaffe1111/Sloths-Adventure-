/**
 * pieces/mossPiece — THE MOSS SLIDE's runs drawn on a stage (ENG-47A piece 1; mossSlide.ts is the slide, direct/lay.ts Beat.moss lays
 * them, GeneratedStage.moss). 'back': in the world behind the platforms, over the ground's earth: each run's rock body down to the view's
 * foot, and its wet-moss crust along the surface. And THE SPEED CAMERA (piece 3, mossSlide.ts MOSS_CAM): each step he is fast on the
 * moss, or in the air off it, the view is framed round him and the ground he will be on in a second (host.frame). And the ROCKS ACROSS
 * A SLOPE (piece 4, slideRocks.ts): set off by him, their shadow on the moss, the fall, the rock lying across the slope ('world', behind
 * him; 4-1's painted rock and its burst), a touch a heart (hurts: the engine's one damagePlayer, no knock-back on the moss).
 *
 * THE PAINTING (ENG-47B; the lead's Hugging Face cut, mossArt.ts): each run's rock body is World 4's cliff rock (4-1's gorge face,
 * gorgeArt.ts), tiled under the surface down to the view's foot; the wet-moss crust is laid along the surface in slices, each SHEARED to
 * the run's slope there (verticals stay vertical, so the crust's drips hang straight); the painted dip lies on each rest pool and in each
 * valley, the painted top over each crest where the run tips into a steeper fall, and the painted lip at each lip end, its corner on the
 * end. And HIM on the moss (drawHero): his painted slide frames turned to the slope under him; surprised on his first slide, the wobble
 * at speed, leaning back on a rise, flung off a lip. Until a picture loads, that part stays undrawn (the standard hero draws him).
 * No stage id, world number, seed or x of its own: all of it from the stage's data.
 */
import type { PieceHurt, PieceKind, PieceLayer, PieceHost, StagePiece } from '../stagePiece.types.ts';
import { newSlideRock, SLIDE_ROCK, slideRockAt, slideRockBurst, slideRockHits, slideRockLieEnd, slideRockTrips, type SlideRock, type SlideRockState } from '../slideRocks.ts';
import { drawRockFx, drawSoftShadow, w4GritReady } from '../w4Grit.ts';
import { drawW4, w4ArtReady, w4Height } from '../w4Art.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { PlayerState } from '../types.ts';
import { MOSS, mossAt, mossCamBox, mossPath, mossS, MOSS_CAM, type MossPath, type MossRide, type MossRun } from '../mossSlide.ts';
import { PHYS } from '../physics.ts';
import { MOSS_FACE, mossFaces, mossFaceX, mossFills, type MossFace } from '../mossBody.ts';
import { drawSlidePokey, MOSS_ART, MOSS_ART_FIT, mossPic, mossRockB, warmMossArt, type SlideCell } from '../mossArt.ts';
import { GORGE_ART, gorgePic, warmGorgeArt } from '../gorgeArt.ts';
import { groundBanks } from '../protoArt.ts';

/**
 * How the painting is laid along a run:
 *   bend    a crust slice runs on until the slope under it turns by this much (radians): straight stretches are one slice a repeat
 *   slice   … and is never wider than this (px)
 *   turn    a joint whose slope turns by this much or more (radians) is a VALLEY (turning up: the dip) or a CREST (turning down: the top)
 *   pool    a level stretch at least this long (px) is a rest pool: the dip lies on its middle
 *   lipCut  the lip picture is drawn from this x of it (world px): its flat top and face; the ramp left of it lies under the crust
 *   face    under a lip end the rock breaks off: every `step` px down it steps in by the `jag` profile plus `slant` a step, `max` at most
 *   col     the rock under a run is drawn in columns this wide (px, a 512 tile's divisor), each from its own highest surface down
 *   slot    under a lip whose undercut a bank of ground meets (mossBody.ts mossFills; protoArt.ts groundBanks: its soil runs on down, never
 *           a thin ledge over open air), the run's rock is laid BEHIND the floor (layer 'under', before
 *           the ground) from `into` px inside the drawn face out to `under` px under the floor's near end, from the floor's top down: the
 *           rock reads as one mass from the lip down to the ledge, no slot of backdrop between them (ENG-47DRAW)
 *   join    where a floor meets a run's ground end, the moss's rock is laid over the floor's end, fading out smoothly `w` px onto it and
 *           in over 2 `soft` px from `under` px below the floor's top (its walking band stays its own; `step` px strips only where
 *           the page cannot make the join's scratch canvas, drawJoin); a floor's end within `near` px of the run's
 */
export const MOSS_LAY = {
  bend: 0.05, slice: 128, turn: 0.25, pool: 200, lipCut: 100,
  face: MOSS_FACE,
  col: 128,
  join: { w: 72, step: 12, under: 34, soft: 12, near: 8 },
  slot: { into: 6, under: 120 },
} as const;
/**
 * His slide frames (drawHero):
 *   surprise  his first slide on a visit: the surprised face this long (s)
 *   wobble    at speed (over `fast` of the top speed) the wobble frame for `on` s in every `every` s
 *   rise      on a rise (climbing the slope against its fall by more than this sine) he leans back
 *   walk      on level moss no faster than this (px/s: stopped, or walking on at walking pace) he is on his feet: the standard hero
 */
export const SLIDE_POSE = { surprise: 1.1, wobble: { fast: 0.6, every: 1.3, on: 0.3 }, rise: 0.08, walk: PHYS.maxRun * 0.6 } as const;

/** a painted joint piece laid on a run: where its anchor sits, the slope it is sheared to, mirrored or not */
interface MossDecor { pic: 'top' | 'dip' | 'lip'; x: number; y: number; k: number; flip: boolean; /** a valley's dip: its right half's slope (its left half's is `k`) */ k2?: number }

class MossPiece implements StagePiece {
  readonly kind = 'moss';
  readonly layers: readonly PieceLayer[];
  private readonly paths: MossPath[];
  private readonly rocks: readonly SlideRock[];
  private states: SlideRockState[];
  /** when each burst (for its painted burst), NaN: not burst */
  private readonly burst: number[];

  /** the painted joint pieces, in the order drawn (dips, then tops, then lips) */
  private readonly decor: MossDecor[];
  /** when his first slide on this visit began (game time, s); NaN: not yet */
  private firstRide = NaN;
  /** each floor that meets a run's ground end (mossJoins): its rock feathered over the floor's end */
  private readonly joins: MossJoin[];
  /** each lip face a floor meets under its undercut (mossFills), with that floor's top and near end: the rock drawn behind it (drawSlot) */
  private readonly slots: MossSlot[];

  constructor(stage: GeneratedStage) {
    this.paths = (stage.moss ?? []).map(mossPath);
    // (ENG-W5D: a run with a look of its own is drawn by its own piece: its rock, crust and joints are not laid here)
    const drawn = this.paths.filter((m) => !m.run.look);
    this.decor = drawn.flatMap(mossDecor).sort((a, b) => ORDER[a.pic] - ORDER[b.pic]);
    warmMossArt();
    warmGorgeArt();
    this.rocks = stage.slideRocks ?? [];
    this.states = this.rocks.map(newSlideRock);
    this.burst = this.rocks.map(() => NaN);
    this.joins = mossJoins(drawn, stage.platforms);
    // (only a floor that is a bank of ground, its soil running on down out of sight: under a thin ledge the drop is open air all along it,
    //  and rock hung under its near end stood as a box with a straight side, 4-7's lip B)
    const banks = groundBanks(stage.platforms);
    this.slots = mossFaces(this.paths).flatMap((f) => (f.lip && !this.paths[f.run].run.look ? mossFills([f], stage.platforms).filter(({ floor }) => banks.includes(floor)).map(({ floor }) => ({ face: f, top: floor.y, near: f.out > 0 ? floor.x : floor.x + floor.width })) : []));
    this.layers = [...(this.slots.length ? ['under' as const] : []), 'back', ...(this.rocks.length || this.joins.length ? ['world' as const] : [])];
    // (4-1's painted rock and its grit: their sheets loading from the stage's start)
    if (this.rocks.length) { w4ArtReady(); w4GritReady(); }
  }

  /** the rocks now, for the bots and the tests: where each lands, its phase (slideRocks.ts), touched yet */
  rocksNow(t: number, easy: boolean): Array<{ x: number; land: number; phase: string; hit: boolean; at: number }> {
    return this.rocks.map((r, i) => ({ x: r.x, land: r.land, phase: slideRockAt(r, this.states[i], t, easy).phase, hit: this.states[i].hit, at: this.states[i].at }));
  }

  respawn() {
    this.states = this.rocks.map(newSlideRock);
    this.burst.fill(NaN);
  }

  /** his ride on the moss from where he is (the run whose surface is under his feet; his speed along it from his speed across) */
  private rideOf(x: number, y: number, vx: number): MossRide | null {
    for (let i = 0; i < this.paths.length; i++) {
      const m = this.paths[i];
      if (x < m.x0 || x > m.x1) continue;
      const s = mossS(m, x), at = mossAt(m, s);
      if (Math.abs(at.y - y) < 4) return { run: i, s, v: vx / Math.max(0.2, Math.cos(at.a)) };
    }
    return null;
  }

  /** a rock touching him now (each once): a heart, it bursts */
  hurts(host: PieceHost): PieceHurt | null {
    const p = host.player;
    for (let i = 0; i < this.rocks.length; i++) {
      const r = this.rocks[i], s = this.states[i];
      if (s.hit || p.invincibleTimer > 0 || !slideRockHits(r, s, host.t, p.x, p.y, 64, host.easy)) continue;
      s.hit = true;
      if (slideRockAt(r, s, host.t, host.easy).phase === 'lie') this.bursts(i, host.t);
      return { amount: 1, fromX: r.x };
    }
    return null;
  }

  private bursts(i: number, t: number) {
    this.states[i].gone = t;
    this.burst[i] = t;
  }

  /** off the moss in the air (thrown or jumped), framed until he is down */
  private flying = false;

  step(_dt: number, host: PieceHost) {
    const p = host.player;
    // (the rocks: set off by him coming at one; lying, it bursts once he is past it, or after SLIDE_ROCK.lie)
    for (let i = 0; i < this.rocks.length; i++) {
      const r = this.rocks[i], s = this.states[i];
      if (Number.isNaN(s.at)) { if (slideRockTrips(r, p.x, p.vx, host.easy, this.paths, p.sliding !== undefined ? this.rideOf(p.x, p.y, p.vx) : null)) s.at = host.t; continue; }
      if (!Number.isNaN(s.gone)) continue;
      const a = slideRockAt(r, s, host.t, host.easy);
      if (a.phase !== 'lie') continue;
      const past = Math.abs(p.x - r.x) > SLIDE_ROCK.radius + SLIDE_ROCK.body + 20 && Math.sign(p.x - r.x) === Math.sign(p.vx || 1) && Math.abs(p.vx) > 1;
      if (past || host.t >= slideRockLieEnd(r, s, host.easy)) this.bursts(i, host.t);
    }
    if (p.sliding !== undefined) this.flying = true;
    else if (p.grounded || p.climbing || p.hanging || p.isVineSwinging) this.flying = false;
    if (!this.flying || Math.abs(p.vx) < MOSS_CAM.from * PHYS.maxRun) return;
    const plats = host.platforms;
    host.frame(mossCamBox(this.paths, p.x, p.y, p.vx, (x, above) => {
      let best = NaN;
      for (const q of plats) if (!q.broken && x >= q.x && x <= q.x + q.width && q.y > above && !(q.y >= best)) best = q.y;
      return best;
    }));
  }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, vx0 = v.x - 40, vx1 = v.x + v.w / v.zoom + 40, foot = v.y + v.h / v.zoom + 40;
    if (layer === 'under') {
      for (const sl of this.slots) drawSlot(ctx, this.paths[sl.face.run], sl, vx0, vx1, v.y - 40, foot);
      return;
    }
    if (layer === 'world') {
      // (the moss's rock feathered over the end of each floor that meets a run: no straight seam where two paintings of rock meet)
      for (const j of this.joins) if (j.x + MOSS_LAY.join.w > vx0 && j.x - MOSS_LAY.join.w < vx1) drawJoin(ctx, j, v.y - 40, foot);
      this.drawRocks(ctx, host, vx0, vx1);
      return;
    }
    for (const m of this.paths) {
      if (m.x1 < vx0 || m.x0 > vx1 || m.run.look) continue;
      // (the rows in view)
      let j0 = 0, j1 = m.x.length - 1;
      while (j0 < j1 && m.x[j0] < vx0) j0++;
      while (j1 > j0 && m.x[j1] > vx1) j1--;
      j0 = Math.max(0, j0 - 1);
      j1 = Math.min(m.x.length - 1, j1 + 1);
      drawBody(ctx, m, j0, j1, v.y - 40, foot);
      drawCrust(ctx, m, j0, j1);
    }
    for (const d of this.decor) drawDecor(ctx, d, vx0, vx1);
  }

  /** him on the moss in his painted slide frames (StagePiece.drawHero): on a run, or flung off one; false otherwise */
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    const p = host.player;
    if (p.sliding !== undefined && Number.isNaN(this.firstRide) && !slideOnFeet(p)) this.firstRide = host.t;
    const cell = slideCell(p, host.t - this.firstRide, host.easy, host.t);
    return !!cell && drawSlidePokey(ctx, cell, p.x, p.y, p.sliding ?? 0, p.facing);
  }

  /** the rocks: the shadow growing on the moss through the warning and the fall, the rock falling and lying (4-1's painted rock), the burst */
  private drawRocks(ctx: CanvasRenderingContext2D, host: PieceHost, vx0: number, vx1: number) {
    const w = SLIDE_ROCK.radius * 2.4, n = 'rock' as const, h = w4Height(n, w);
    for (let i = 0; i < this.rocks.length; i++) {
      const r = this.rocks[i], s = this.states[i];
      if (r.x < vx0 || r.x > vx1) continue;
      if (!Number.isNaN(this.burst[i])) { drawRockFx(ctx, slideRockBurst(r, this.burst[i]), host.t); continue; }
      const a = slideRockAt(r, s, host.t, host.easy);
      if (a.phase === 'warn' || a.phase === 'fall') {
        const u = a.phase === 'warn' ? 0.3 + 0.4 * a.u : 0.7 + 0.3 * a.u;
        const sw = 56 + 64 * u;
        drawSoftShadow(ctx, r.x, r.land - 2, sw, sw * 0.32, Math.min(1, 0.5 + 0.6 * u));
        drawSoftShadow(ctx, r.x, r.land - 2, sw * 0.72, sw * 0.22, Math.max(0, u - 0.3));
      }
      if (a.phase === 'fall') {
        ctx.save();
        ctx.translate(r.x, a.y - h / 2);
        ctx.rotate(a.u * 2.6);
        drawW4(ctx, n, 0, h / 2, w);
        ctx.restore();
      } else if (a.phase === 'lie') drawW4(ctx, n, r.x, r.land + 4, w);
    }
  }
}

const ORDER = { dip: 0, top: 1, lip: 2 } as const;

/** on level moss no faster than walking: on his feet (the standard hero stands and walks him) */
export function slideOnFeet(p: Pick<PlayerState, 'sliding' | 'vx' | 'vy'>): boolean {
  return p.sliding !== undefined && Math.abs(Math.sin(p.sliding)) < MOSS.flat && Math.hypot(p.vx, p.vy) <= SLIDE_POSE.walk;
}

/**
 * Which painted slide frame he is drawn in now (drawHero), or null for the standard hero: `since` seconds since his first slide on this
 * visit began, `t` the game time (the wobble's beat). Flung off a lip: 'flung'. On a run: his first SLIDE_POSE.surprise s surprised, then
 * leaning back on a rise, the wobble a moment in every beat at speed, else sliding. On his feet on level moss (slideOnFeet), or off the
 * moss and not flung: null
 */
export function slideCell(p: Pick<PlayerState, 'sliding' | 'flung' | 'vx' | 'vy'>, since: number, easy: boolean, t: number): SlideCell | null {
  if (p.sliding === undefined) return p.flung ? 'flung' : null;
  if (slideOnFeet(p)) return null;
  const v = Math.hypot(p.vx, p.vy), top = easy ? MOSS.top.easy : MOSS.top.normal, W = SLIDE_POSE.wobble;
  // (climbing the slope: moving against its fall)
  const rising = v > 1 && Math.sign(p.vx) * Math.sin(p.sliding) < -SLIDE_POSE.rise;
  if (since < SLIDE_POSE.surprise) return 'surprised';
  if (rising) return 'lean';
  if (v > W.fast * top && t % W.every < W.on) return 'slide-b';
  return 'slide';
}

/** the painted joint pieces a run lays (MossDecor): a dip in each valley and on each rest pool, a top over each crest that tips into a
 *  steeper fall, a lip at each lip end (its corner on the end; mirrored at a left end) */
export function mossDecor(m: MossPath): MossDecor[] {
  const out: MossDecor[] = [];
  const P = m.run.pts;
  const ang = (i: number) => Math.atan2(P[i + 1].y - P[i].y, P[i + 1].x - P[i].x);
  const level = (t: number) => Math.abs(Math.sin(t)) < MOSS.flat;
  const yAt = (x: number) => mossAt(m, mossS(m, x)).y;
  for (let i = 0; i + 1 < P.length; i++) {
    // (a rest pool: a level stretch long enough to stop on)
    if (level(ang(i)) && P[i + 1].x - P[i].x >= MOSS_LAY.pool) {
      const x = (P[i].x + P[i + 1].x) / 2;
      out.push({ pic: 'dip', x, y: yAt(x), k: 0, flip: false });
    }
  }
  for (let i = 1; i + 1 < P.length; i++) {
    const t0 = ang(i - 1), t1 = ang(i), turn = t1 - t0;
    if (turn <= -MOSS_LAY.turn && Math.sin(t0) > MOSS.flat && Math.sin(t1) < -MOSS.flat) {
      // (a valley: falling into it, rising out of it; the dip at its lowest point, along the arc. A bend that only eases a fall (4-40's
      //  27° into 6°) is no valley: nothing there)
      let jb = 0;
      for (let j = 0; j < m.x.length; j++) if (Math.abs(m.x[j] - P[i].x) < MOSS.r * 1.5 && (jb === 0 || m.y[j] > m.y[jb])) jb = j;
      out.push({ pic: 'dip', x: m.x[jb], y: m.y[jb], k: Math.tan(t0), flip: false, k2: Math.tan(t1) });
    } else if (turn >= MOSS_LAY.turn) {
      // (a crest: the top's flat on the slope coming in, its tip at the joint; mirrored when the fall is to the left)
      // (it tips to the right when the stretch after it falls right more steeply than the one before it rises; else to the left)
      const left = !(t1 > -t0);
      out.push(left
        ? { pic: 'top', x: P[i].x, y: P[i].y, k: Math.tan(t1), flip: true }
        : { pic: 'top', x: P[i].x, y: P[i].y, k: Math.tan(t0), flip: false });
    }
  }
  // (each lip end: the lip's corner on the end, its flat sheared to the run's last stretch)
  if (m.run.ends[1] === 'lip') { const n = P.length - 1; out.push({ pic: 'lip', x: P[n].x, y: P[n].y, k: Math.tan(ang(n - 1)), flip: false }); }
  if (m.run.ends[0] === 'lip') out.push({ pic: 'lip', x: P[0].x, y: P[0].y, k: Math.tan(ang(0)), flip: true });
  return out;
}

/** the rock under a run, down to `foot`: World 4's cliff rock tiled, clipped to the run's body (rows j0..j1) */
function drawBody(ctx: CanvasRenderingContext2D, m: MossPath, j0: number, j1: number, top: number, foot: number) {
  const takes = loadedTakes();
  if (!takes[0]) return;
  ctx.save();
  ctx.beginPath();
  const last = m.x.length - 1, d = MOSS_ART.crust.h / 2;
  // (a lip end in view: the rock under it breaks off in a rough undercut face, never a ruler line down the screen)
  if (j0 === 0 && m.run.ends[0] === 'lip') breakFace(ctx, m.x[0], m.y[0] + d, foot, 1, true);
  else ctx.moveTo(m.x[j0], foot);
  for (let j = j0; j <= j1; j += 4) ctx.lineTo(m.x[j], m.y[j] + d);
  ctx.lineTo(m.x[j1], m.y[j1] + d);
  if (j1 === last && m.run.ends[1] === 'lip') breakFace(ctx, m.x[last], m.y[last] + d, foot, -1, false);
  else ctx.lineTo(m.x[j1], foot);
  ctx.closePath();
  ctx.clip();
  // (the rock in columns MOSS_LAY.col wide, each drawn only from its own highest surface down: never a whole tile under the clip, which
  //  is what the screen fills (drawcheck's drawImageScreens: whole tiles drew ~4x the body's own area, 4-42 sideways over its limit))
  const C = MOSS_LAY.col, o = rockOrigin(m.run);
  let q = j0;
  for (let cx = o.x + Math.floor((m.x[j0] - o.x) / C) * C; cx < m.x[j1]; cx += C) {
    // (the column's highest surface: every row inside it and the rows either side of it)
    while (q < j1 && m.x[q + 1] <= cx) q++;
    let hi = m.y[q];
    for (let k = q; k <= j1; k++) { hi = Math.min(hi, m.y[k]); if (m.x[k] >= cx + C) break; }
    const a = Math.max(cx, m.x[j0]), b = Math.min(cx + C, m.x[j1]);
    rockRect(ctx, takes, o, a, b, Math.max(top, hi + d), foot);
  }
  ctx.restore();
}

/**
 * Where a run's rock tiles start (world px): from the run's own first point, so two runs never repeat in step (the lead's send-back 1,
 * 12-19). Mirroring every other tile was tried (60eacaf48): it put mirror axes down the rock, carved-looking arches, worse than the
 * repeat (stills/sendbacks/rock-pick.jpg); one tile still repeats every 512 px across a run: a second painted take breaks that
 */
function rockOrigin(run: MossRun): { x: number; y: number } {
  const T = GORGE_ART.face, p = run.pts[0];
  return { x: p.x - (((p.x * 0.618 + p.y) % T.w) + T.w) % T.w, y: p.y - (((p.y * 0.382 + p.x) % T.h) + T.h) % T.h };
}

/**
 * The painted takes of the rock under the moss, alternated tile by tile across a run (rockTake): 4-1's gorge face, then the lead's second
 * take re-cut to meet it at both edges (mossArt.ts mossRockB): first, second, first... across, so the second never sits beside itself;
 * each tile column keeps its take down (each wraps top to bottom with itself). Every take is the gorge face's tile size
 */
const ROCK_TAKES: ReadonlyArray<() => HTMLImageElement | null> = [() => gorgePic('face'), mossRockB];
/** which take the `i`th tile across a run is drawn from (of `n`): in turn from the run's origin */
export function rockTake(i: number, n: number): number {
  return ((i % n) + n) % n;
}
const rockTakes: Array<HTMLImageElement | null> = [];
/** the rock takes loaded now (the first must be: drawBody draws nothing without it) */
function loadedTakes(): Array<HTMLImageElement | null> {
  rockTakes.length = 0;
  for (const t of ROCK_TAKES) rockTakes.push(t());
  return rockTakes;
}

/** the rock in one column [a, b) (inside one tile across) from y0 down to y1, tiled from the origin `o` (rockOrigin), each tile across
 *  in its take (ROCK_TAKES, in turn; a take not loaded yet falls back to the first) */
function rockRect(ctx: CanvasRenderingContext2D, takes: ReadonlyArray<HTMLImageElement | null>, o: { x: number; y: number }, a: number, b: number, y0: number, y1: number) {
  if (!(b > a) || !(y1 > y0)) return;
  const i = Math.floor((a - o.x) / GORGE_ART.face.w), pic = takes[rockTake(i, takes.length)] ?? takes[0];
  if (!pic) return;
  const T = GORGE_ART.face, sx = pic.naturalWidth / T.w, sy = pic.naturalHeight / T.h;
  const tx = o.x + i * T.w;
  for (let ty = o.y + Math.floor((y0 - o.y) / T.h) * T.h; ty < y1; ty += T.h) {
    const ya = Math.max(y0, ty), yb = Math.min(y1, ty + T.h);
    ctx.drawImage(pic, (a - tx) * sx, (ya - ty) * sy, (b - a) * sx, (yb - ya) * sy, a, ya, b - a, yb - ya);
  }
}

/** a lip face a floor meets under its undercut: the face, the floor's top, its near end's x */
interface MossSlot { face: MossFace; top: number; near: number }

/**
 * The rock behind the floor under a lip (MOSS_LAY.slot), drawn before the ground: from MOSS_LAY.slot.into inside the drawn face (the body,
 * drawn later in the same takes from the same origin, lies over that overlap with the same pixels) out to MOSS_LAY.slot.under past the
 * floor's near end (the floor's own ground covers that), from the floor's top down to `foot`. The face itself, drawn and solid, is the
 * body's (mossBody.ts MOSS_FACE), unchanged.
 */
function drawSlot(ctx: CanvasRenderingContext2D, m: MossPath, sl: MossSlot, vx0: number, vx1: number, top: number, foot: number) {
  const f = sl.face, S = MOSS_LAY.slot, F = MOSS_FACE;
  const y0 = Math.max(sl.top, top), outer = sl.near + f.out * S.under;
  if (!(foot > y0)) return;
  const inner = f.x - f.out * (F.max + S.into);
  if (Math.max(inner, outer) < vx0 || Math.min(inner, outer) > vx1) return;
  const takes = loadedTakes();
  if (!takes[0]) return;
  ctx.save();
  ctx.beginPath();
  // (the face, `into` inside it, from the floor's top down: at each of its drawn points, and where it crosses the top)
  ctx.moveTo(mossFaceX(f, y0)! - f.out * S.into, y0);
  const base = f.y + F.top;
  for (let i = Math.max(0, Math.ceil((y0 - base) / F.step)), y = base + i * F.step; y < foot; i++, y += F.step) if (y > y0) ctx.lineTo(mossFaceX(f, y)! - f.out * S.into, y);
  ctx.lineTo(mossFaceX(f, foot)! - f.out * S.into, foot);
  ctx.lineTo(outer, foot);
  ctx.lineTo(outer, y0);
  ctx.closePath();
  ctx.clip();
  const C = MOSS_LAY.col, o = rockOrigin(m.run), xa = Math.max(Math.min(inner, outer), vx0), xb = Math.min(Math.max(inner, outer), vx1);
  for (let cx = o.x + Math.floor((xa - o.x) / C) * C; cx < xb; cx += C) rockRect(ctx, takes, o, Math.max(cx, xa), Math.min(cx + C, xb), y0, foot);
  ctx.restore();
}

/** a floor meeting a run's ground end: the end's x, the floor's top, and the side the floor is on (-1 left of the run, 1 right) */
export interface MossJoin { x: number; y: number; side: -1 | 1; run: MossRun }

/** every floor that meets a run's ground end at its height (its end within MOSS_LAY.join.near of the run's end, its top too) */
export function mossJoins(paths: readonly MossPath[], platforms: ReadonlyArray<{ x: number; y: number; width: number; type?: string }>): MossJoin[] {
  const out: MossJoin[] = [], N = MOSS_LAY.join.near;
  for (const m of paths) {
    const P = m.run.pts, a = P[0], z = P[P.length - 1];
    if (m.run.ends[0] === 'ground' && platforms.some((q) => Math.abs(q.x + q.width - a.x) <= N && Math.abs(q.y - a.y) <= N)) out.push({ x: a.x, y: a.y, side: -1, run: m.run });
    if (m.run.ends[1] === 'ground' && platforms.some((q) => Math.abs(q.x - z.x) <= N && Math.abs(q.y - z.y) <= N)) out.push({ x: z.x, y: z.y, side: 1, run: m.run });
  }
  return out;
}

let joinScratch: HTMLCanvasElement | null = null;
/**
 * The moss's rock laid over the floor's end at a join, fading out across MOSS_LAY.join.w onto the floor, under its top band. Composed in a
 * scratch canvas reused every frame (the join's box on screen, a few hundred px), there faded with two gradients ('destination-in'): along
 * x from whole at the run's end to nothing a join's width onto the floor, and down from nothing at MOSS_LAY.join.under to whole at
 * under + 2 soft under the floor's top, so it lies under the turf; then drawn as one picture. ENG-SOILSEAM: laid as six 12-unit columns,
 * each a step fainter, from a straight top at `under`, it stood on 4-7's first bank as a lighter box with a straight bottom and 12-unit
 * steps (the 'band that stops short with a hard edge'). Where the page cannot make the scratch, the columns as before.
 */
function drawJoin(ctx: CanvasRenderingContext2D, j: MossJoin, top: number, foot: number) {
  const takes = loadedTakes();
  if (!takes[0]) return;
  const J = MOSS_LAY.join, o = rockOrigin(j.run), T = GORGE_ART.face;
  // (never above the old top, `under`: the box drawn is no bigger than the six columns were, drawcheck's drawImageScreens)
  const yA = Math.max(top, j.y + J.under), yFull = j.y + J.under + 2 * J.soft;
  const xa = j.side < 0 ? j.x - J.w : j.x, xb = j.side < 0 ? j.x : j.x + J.w;
  if (!(foot > yA)) return;
  // (the rock across [xa, xb), cut at its tiles' columns: rockRect draws inside one tile across)
  const lay = (g: CanvasRenderingContext2D, y0: number) => {
    for (let a = xa; a < xb; ) {
      const b = Math.min(xb, o.x + (Math.floor((a - o.x) / T.w) + 1) * T.w);
      rockRect(g, takes, o, a, b, y0, foot);
      a = b;
    }
  };
  const m = typeof ctx.getTransform === 'function' ? ctx.getTransform() : null;
  let g: CanvasRenderingContext2D | null = null;
  try {
    if (m && typeof document !== 'undefined') {
      if (!joinScratch) joinScratch = document.createElement('canvas');
      g = joinScratch.getContext('2d');
    }
  } catch {
    g = null;
  }
  if (!m || !g || !joinScratch) {
    const n = Math.ceil(J.w / J.step), was = ctx.globalAlpha;
    for (let k = 0; k < n; k++) {
      const a = j.side < 0 ? j.x - (k + 1) * J.step : j.x + k * J.step;
      ctx.globalAlpha = was * (1 - (k + 0.5) / n);
      rockRect(ctx, takes, o, a, a + J.step, j.y + J.under, foot);
    }
    ctx.globalAlpha = was;
    return;
  }
  // (the box on the canvas, in its pixels, cut to the canvas)
  const xs = [xa, xb, xa, xb].map((x, i) => m.a * x + m.c * (i < 2 ? yA : foot) + m.e), ys = [xa, xb, xa, xb].map((x, i) => m.b * x + m.d * (i < 2 ? yA : foot) + m.f);
  const cw = ctx.canvas?.width ?? Infinity, chh = ctx.canvas?.height ?? Infinity;
  const bx0 = Math.max(0, Math.floor(Math.min(...xs))), by0 = Math.max(0, Math.floor(Math.min(...ys)));
  const bx1 = Math.min(cw, Math.ceil(Math.max(...xs))), by1 = Math.min(chh, Math.ceil(Math.max(...ys)));
  if (!(bx1 > bx0 && by1 > by0)) return;
  const sc = joinScratch, bw = bx1 - bx0, bh = by1 - by0;
  if (sc.width < bw) sc.width = bw;
  if (sc.height < bh) sc.height = bh;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;
  g.clearRect(0, 0, bw, bh);
  g.setTransform(m.a, m.b, m.c, m.d, m.e - bx0, m.f - by0);
  g.imageSmoothingEnabled = ctx.imageSmoothingEnabled;
  lay(g, yA);
  g.globalCompositeOperation = 'destination-in';
  const along = g.createLinearGradient(j.x, 0, j.side < 0 ? xa : xb, 0);
  along.addColorStop(0, 'rgba(0,0,0,1)');
  along.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = along;
  g.fillRect(xa, yA, xb - xa, foot - yA);
  const down = g.createLinearGradient(0, j.y + J.under, 0, yFull);
  down.addColorStop(0, 'rgba(0,0,0,0)');
  down.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = down;
  g.fillRect(xa, yA, xb - xa, foot - yA);
  g.globalCompositeOperation = 'source-over';
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(sc, 0, 0, bw, bh, bx0, by0, bw, bh);
  ctx.restore();
}

/**
 * A lip end's broken rock face (MOSS_LAY.face): from (x, top) down to `foot`, stepping in under the lip (`inward` +1 to the right, -1 to
 * the left) by a fixed rough profile, so the body ends in an undercut broken edge. `up` traces it foot to top (the body's left end), else
 * top to foot (its right end)
 */
function breakFace(ctx: CanvasRenderingContext2D, x: number, top: number, foot: number, inward: number, up: boolean) {
  const F = MOSS_LAY.face, pts: Array<[number, number]> = [];
  for (let i = 0; top + i * F.step < foot; i++) pts.push([x + inward * Math.min(F.max, F.jag[i % F.jag.length] + i * F.slant), top + i * F.step]);
  pts.push([x + inward * F.max, foot]);
  if (up) { pts.reverse(); ctx.moveTo(pts[0][0], pts[0][1]); for (const [px, py] of pts.slice(1)) ctx.lineTo(px, py); }
  else for (const [px, py] of pts) ctx.lineTo(px, py);
}

/** the crust along a run (rows j0..j1): slices, each sheared to the slope across it, the picture's repeat read from the run's own x */
function drawCrust(ctx: CanvasRenderingContext2D, m: MossPath, j0: number, j1: number) {
  const pic = mossPic('crust');
  if (!pic) return;
  const C = MOSS_ART.crust, sx = pic.w / C.w, lift = MOSS_ART_FIT.crustTop;
  let i = j0;
  while (i < j1) {
    // (run on while the slope holds, within the slice's width and the picture's repeat)
    const u0 = (((m.x[i] - m.x0) % C.w) + C.w) % C.w;
    let e = i + 1;
    while (e < j1 && Math.abs(m.a[e + 1] - m.a[i]) < MOSS_LAY.bend && m.x[e + 1] - m.x[i] <= MOSS_LAY.slice && u0 + (m.x[e + 1] - m.x[i]) <= C.w) e++;
    const w = m.x[e] - m.x[i];
    if (w > 0.01) {
      const k = (m.y[e] - m.y[i]) / w;
      ctx.save();
      ctx.transform(1, k, 0, 1, m.x[i], m.y[i]);
      // (half a px over each side: the slices meet with no hairline)
      const uw = Math.min(w + 0.5, C.w - u0);
      ctx.drawImage(pic.img, u0 * sx, 0, uw * sx, pic.h, -0.25, -lift, uw + 0.25, C.h);
      ctx.restore();
    }
    i = e;
  }
}

/** a painted joint piece in view: sheared to its slope about its anchor */
function drawDecor(ctx: CanvasRenderingContext2D, d: MossDecor, vx0: number, vx1: number) {
  const pic = mossPic(d.pic);
  if (!pic) return;
  const A = MOSS_ART[d.pic], F = MOSS_ART_FIT, sx = pic.w / A.w;
  if (d.x + A.w < vx0 || d.x - A.w > vx1) return;
  // (the picture's own x of the anchor, and the part of it drawn: [from, to) of its width)
  const part = (from: number, to: number, ax: number, ay: number, k: number) => {
    ctx.save();
    ctx.transform(1, k, 0, 1, d.x, d.y);
    if (d.flip) ctx.scale(-1, 1);
    ctx.drawImage(pic.img, from * sx, 0, (to - from) * sx, pic.h, from - ax, -ay, to - from, A.h);
    ctx.restore();
  };
  if (d.pic === 'dip' && d.k2 !== undefined) {
    // (a valley: each half of the dip sheared to its own side, meeting at the bottom)
    part(0, A.w / 2, A.w / 2, F.dipY, d.k);
    part(A.w / 2, A.w, A.w / 2, F.dipY, d.k2);
  } else if (d.pic === 'dip') part(0, A.w, A.w / 2, F.dipY, d.k);
  else if (d.pic === 'top') part(0, A.w, F.topEdge, F.topY, d.k);
  else part(MOSS_LAY.lipCut, A.w, F.lipCorner, F.lipY, d.k);
}

export const MOSS_PIECE: PieceKind = {
  id: 'moss',
  start(stage: GeneratedStage): StagePiece | null {
    return stage.moss?.length ? new MossPiece(stage) : null;
  },
};
