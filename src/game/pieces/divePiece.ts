/**
 * pieces/divePiece — THE DIVE PASS (ENG-46A; 4-6 Mid-Dive in World 4's mix): the giant eagle dives down her falls for fish, never at him
 * (the mix's ruling 2). At each dive the stage lays (GeneratedStage.dives, from direct/lay.ts Beat.dives), on the dive's own clock:
 *   TELL   the mist parts in a straight lane along her line, from high (`from`) down to its foot (`to`): where she will come;
 *   DIVE   her body comes down the line, faster as it goes; it hurts him only if it meets him IN her line and he is not tucked under a
 *          rock lip (a solid whose underside is just over his head, DIVE.lip: her wings brush the rock, never him);
 *   WAKE   behind her, a column of rising air (`wake`: its box and how long it blows) while she pulls up and away: with the leaf open in it
 *          he rises (engine.ts glideLift, through `lifts`), and when it stops he drops back; letting go of Jump drops him out of it early
 *          (glide.ts glideStep: the lift needs the leaf held). A gust over the column leans it with the wind (`lean`, zones.ts 'wind');
 *   QUIET  until her next dive.
 * A row with `feather` sends a feather up each wake (the feather's painting, featherArt.ts): the wake shown with no danger. A row with
 * `say` has Dot say its line the first time he passes its x. A row with `once` is her GREAT DIVE: it dives a single time, when he first
 * reaches `once.at`, spray rising off her water and a soft veil of it over the view while it falls and blows, and she pulls up to her spire (`once.spire`) and is gone;
 * until he has stood above `once.above` it is whole again on a respawn (a required piece is, STAGE-RULES) and dives again when he comes,
 * and missed without a respawn (its wake blown out with him below) she comes again DIVE.again s after, while he is at its mark or past it.
 * A row with `fall` has the tall fall painted behind the ground. Drawn from the lead's paintings (diveArt.ts): her lane, the wake and its
 * crown, her four dive frames, the tall fall; her great dive's spray from the falls set's own mist (none was painted).
 * No stage id, world number, seed or x of its own: all of it from the stage's data. Easy's longer tell and wider, longer wake are laid by
 * direct/lay.ts (diveEasy), one place for every level.
 */
import type { PieceKind, PieceHost, PieceLayer, StagePiece, PieceHurt } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Zone } from '../zones.ts';
import { drawFallsBit, fallsArtReady } from '../w4FallsArt.ts';
import { cachedLinearGradient } from '../gradCache.ts';
import { featherPic, warmFeatherArt, FEATHER_ART } from '../featherArt.ts';
import { DIVE_ART, divePic, warmDiveArt, type DivePic } from '../diveArt.ts';
import { DIVE, bodyMeets, diveBody, divePhase, underLip, wakeAt, wakeGust, wakeShift, type DivePhase, type DiveRow } from '../dive.ts';

export type { DiveRow, WakeBox } from '../dive.ts';


export class DivePiece implements StagePiece {
  readonly kind = 'dive';
  readonly layers: readonly PieceLayer[];
  /** when each `once` dive was armed (game time), NaN while it waits; the tests read it */
  readonly armed: number[];
  /** a `once` dive he has finished (stood above its mist): gone for good */
  readonly done: boolean[];
  /** Dot has said each row's line */
  private said: boolean[];
  /** the dives that met him (each dive once, however long she was on him; the tests read it) */
  hits = 0;
  private met: number[];
  private t = 0;
  private gusts: number[];

  constructor(readonly rows: readonly DiveRow[], private readonly zones: readonly Zone[] | undefined) {
    this.armed = rows.map(() => NaN);
    this.done = rows.map(() => false);
    this.said = rows.map(() => false);
    this.met = rows.map(() => NaN);
    this.gusts = rows.map(() => 0);
    this.layers = [...(rows.some((d) => d.fall) ? ['under' as const] : []), 'world', 'front', ...(rows.some((d) => d.once) ? ['screen' as const] : [])];
    fallsArtReady();
    warmDiveArt();
    if (rows.some((d) => d.feather)) warmFeatherArt();
  }

  /** where dive i is now */
  phase(i: number) {
    return divePhase(this.rows[i], this.t, this.armed[i]);
  }

  step(_dt: number, host: PieceHost): void {
    this.t = host.t;
    const p = host.player;
    this.rows.forEach((d, i) => {
      this.gusts[i] = wakeGust(this.zones, d, host.t);
      if (d.say && !this.said[i] && p.x >= d.say.x) { this.said[i] = true; host.say?.(d.say.text); }
      if (!d.once || this.done[i]) return;
      if (p.grounded && p.y <= d.once.above) this.done[i] = true;
      // (missed: her wake has blown out and he is still below the mist: she comes again a little after, he never waits on a dive that
      //  cannot come)
      const ph = divePhase(d, host.t, this.armed[i]);
      if (!this.done[i] && ph.phase === 'gone' && ph.since >= DIVE.again) this.armed[i] = NaN;
      if (Number.isNaN(this.armed[i]) && p.x >= d.once.at) this.armed[i] = host.t;
    });
  }

  respawn(): void {
    // (her great dive is whole again until he has stood above its mist: it waits for him to come back to it)
    this.rows.forEach((d, i) => { if (d.once && !this.done[i]) this.armed[i] = NaN; });
  }

  /** is (x, y) in a wake that blows now (the engine's lift, beside World 4's warm air) */
  lifts(x: number, y: number): boolean {
    for (let i = 0; i < this.rows.length; i++) {
      const d = this.rows[i];
      if (y < d.wake.top || y > d.wake.bottom || this.phase(i).phase !== 'wake') continue;
      const b = wakeAt(d, this.gusts[i], y);
      if (x >= b.x0 && x <= b.x1) return true;
    }
    return false;
  }

  /** the middle of dive i's column at height y now (leaned by the gust over it): where a rider keeps himself (the bots, the tests) */
  wakeMiddle(i: number, y: number): number {
    const b = wakeAt(this.rows[i], this.gusts[i], y);
    return (b.x0 + b.x1) / 2;
  }

  hurts(host: PieceHost): PieceHurt | null {
    const p = host.player;
    for (let i = 0; i < this.rows.length; i++) {
      const d = this.rows[i], ph = this.phase(i);
      if (ph.phase !== 'dive') continue;
      const body = diveBody(d, ph.u);
      if (!bodyMeets(d, body, p.x, p.y, p.height)) continue;
      if (underLip(host.platforms, p.x, p.y, p.height)) continue;
      const dive = d.once ? this.armed[i] : Math.floor((this.t - d.offset) / d.period);
      if (this.met[i] !== dive) { this.met[i] = dive; this.hits++; }
      return { amount: 1, fromX: body.x };
    }
    return null;
  }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost): void {
    const v = host.view, vx0 = v.x - 300, vx1 = v.x + v.w / v.zoom + 300, vy0 = v.y - 300, vy1 = v.y + v.h / v.zoom + 300;
    this.rows.forEach((d, i) => {
      const ph = this.phase(i);
      const seen = Math.max(d.from.x, d.to.x, d.wake.x1) + d.width > vx0 && Math.min(d.from.x, d.to.x, d.wake.x0) - d.width < vx1
        && Math.max(d.to.y, d.wake.bottom) > vy0 && Math.min(d.from.y, d.wake.top) < vy1;
      if (layer === 'screen') {
        if (d.once && (ph.phase === 'dive' || ph.phase === 'wake')) drawSprayVeil(ctx, v.w, v.h, sprayOf(ph), (d.wake.bottom - v.y) * v.zoom);
        return;
      }
      if (layer === 'under') { if (d.fall && d.fall.x + (d.fall.w ?? DIVE_ART.tallfall.w) > vx0 && d.fall.x - (d.fall.w ?? DIVE_ART.tallfall.w) < vx1) drawFall(ctx, d); return; }
      if (!seen) return;
      if (layer === 'world') {
        if (ph.phase === 'tell' || ph.phase === 'dive') drawLane(ctx, d, ph.phase === 'tell' ? Math.min(1, ph.u * 2.5) : 1 - ph.u * 0.6);
        if (d.once && (ph.phase === 'dive' || ph.phase === 'wake')) drawSprayRise(ctx, d, sprayOf(ph), host.t);
        if (ph.phase === 'wake') {
          drawWake(ctx, d, this.gusts[i], ph.u, host.t);
          if (d.feather) drawRider(ctx, d, this.gusts[i], ph.u);
        }
      } else if (layer === 'front') drawHer(ctx, d, ph);
    });
  }
}

// ───────────────────────────── drawing (the lead's paintings, diveArt.ts; the spray screen from the falls set's own mist) ─────────────────────────────

/** her told line: the lane tile (the mist parting, clear between two walls of mist) repeated along her line, turned to it, at the line's
 *  width; its strength `a` (it fades in over the tell and out as she comes) */
function drawLane(ctx: CanvasRenderingContext2D, d: DiveRow, a: number) {
  const pic = divePic('laneTile');
  if (!pic || a <= 0.01) return;
  const dx = d.to.x - d.from.x, dy = d.to.y - d.from.y, len = Math.hypot(dx, dy);
  const s = d.width / DIVE_ART.laneTile.w, th = DIVE_ART.laneTile.h * s;
  ctx.save();
  // (at LANE_ALPHA at most: full strength its straight outer edges read as a hard band over a light sky)
  ctx.globalAlpha *= Math.min(1, a) * LANE_ALPHA;
  ctx.translate(d.from.x, d.from.y);
  ctx.rotate(Math.atan2(dy, dx) - Math.PI / 2);
  // (tile k from k x its length down the line, cut in slices of LANE_SLICE so its two ends fade in and out (LANE_ENDS) and never end
  //  on a hard cut; the middle drawn as whole pieces)
  const base = ctx.globalAlpha, fade = Math.min(LANE_ENDS, len / 3);
  for (let y = 0; y < len; ) {
    const inEnd = y < fade || y >= len - fade;
    const tileEnd = (Math.floor(y / th) + 1) * th;
    const next = Math.min(len, tileEnd, inEnd ? y + LANE_SLICE : Math.max(y + LANE_SLICE, len - fade));
    const h = next - y, sy = ((y % th) / th) * pic.height, sh = (h / th) * pic.height;
    const mid = y + h / 2;
    ctx.globalAlpha = base * Math.min(1, mid / fade, (len - mid) / fade);
    ctx.drawImage(pic, 0, sy, pic.width, sh, -d.width / 2, y, d.width, h);
    y = next;
  }
  ctx.restore();
}

/** the wake: its tile repeated up the column at the column's width, rising as it blows, each tile stood over by the gust's lean at its
 *  middle, its crown on top; strong as it starts, thinning as it ends */
function drawWake(ctx: CanvasRenderingContext2D, d: DiveRow, g: number, u: number, t: number) {
  const tile = divePic('wakeTile'), crown = divePic('wakeCrown');
  if (!tile) return;
  const w = d.wake.x1 - d.wake.x0, s = w / DIVE_ART.wakeTile.w, th = DIVE_ART.wakeTile.h * s, ch = DIVE_ART.wakeCrown.h * s;
  const a = Math.min(1, u * 6) * Math.min(1, (1 - u) * 4);
  const body = d.wake.top + ch * 0.6, rise = (t * WAKE_RISE) % th;
  ctx.save();
  ctx.globalAlpha *= a;
  // (only between its foot and its crown: never under the floor it rises from)
  ctx.beginPath();
  ctx.rect(Math.min(d.wake.x0, d.wake.x0 + wakeShift(d, g, d.wake.top)) - 40, body, w + 80 + Math.abs(wakeShift(d, g, d.wake.top)), d.wake.bottom - body);
  ctx.clip();
  // (each tile swayed a little across and drawn a touch wider or narrower than the next, so its sides break like water, never one
  //  straight line top to bottom)
  for (let b = d.wake.bottom + rise, k = Math.floor(rise / th); b > body; b -= th, k++) {
    const box = wakeAt(d, g, b - th / 2), n = Math.floor((d.wake.bottom + rise - b) / th) - Math.floor((t * WAKE_RISE) / th);
    const sway = Math.sin(n * 2.3 + t * 1.7) * WAKE_SWAY, ww = w * (1 + 0.12 * Math.sin(n * 1.9));
    ctx.drawImage(tile, box.x0 + sway - (ww - w) / 2, b - th, ww, th + 2);
  }
  ctx.restore();
  if (crown) {
    const box = wakeAt(d, g, d.wake.top + ch / 2);
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.drawImage(crown, box.x0, d.wake.top, w, ch);
    ctx.restore();
  }
}

/** her lane's strength at its strongest, how far its two ends fade (world px along her line), and the slices they fade in */
const LANE_ALPHA = 0.7, LANE_ENDS = 120, LANE_SLICE = 24;

/** how far (world px) each wake tile sways across */
const WAKE_SWAY = 10;

/** how fast the wake's painting rises (world px/s): a little slower than the lift's top speed (GLIDE.liftMax), so he rises past it */
const WAKE_RISE = 180;

/** a feather riding the wake up from its foot to its top (the wake shown first, with no danger) */
function drawRider(ctx: CanvasRenderingContext2D, d: DiveRow, g: number, u: number) {
  const pic = featherPic();
  if (!pic) return;
  const y = d.wake.bottom - 40 - (d.wake.bottom - 40 - d.wake.top) * Math.min(1, u * 1.15);
  const box = wakeAt(d, g, y), x = (box.x0 + box.x1) / 2 + Math.sin(u * 18) * 14;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(u * 12) * 0.6);
  ctx.drawImage(pic, -FEATHER_ART.w / 2, -FEATHER_ART.h / 2, FEATHER_ART.w, FEATHER_ART.h);
  ctx.restore();
}

/** the tall fall behind the ground (a row's `fall`: its middle x, its foot, its width), at its own shape */
function drawFall(ctx: CanvasRenderingContext2D, d: DiveRow) {
  const pic = divePic('tallfall');
  if (!pic || !d.fall) return;
  const w = d.fall.w ?? DIVE_ART.tallfall.w, h = (w * DIVE_ART.tallfall.h) / DIVE_ART.tallfall.w, kh = h * FALL_KEEP;
  // (its upper part only: the painting's own cloud base read as rows of ovals over the pit; the falls set's spray takes its foot)
  ctx.drawImage(pic, 0, 0, pic.width, pic.height * FALL_KEEP, d.fall.x - w / 2, d.fall.bottom - kh, w, kh);
  // (its foot sinks into the falls set's own painted spray and mist, each puff its own size, place, turn and strength, so no row shows)
  for (let k = 0; k < FALL_FOOT.length; k++) {
    const q = FALL_FOOT[k];
    ctx.save();
    ctx.translate(d.fall.x + (q.x - 0.5) * w, d.fall.bottom - q.y * kh * 0.18);
    ctx.rotate(q.turn);
    drawFallsBit(ctx, q.bit, 0, 0, w * q.size, { alpha: q.alpha, flip: q.flip });
    ctx.restore();
  }
}

/** the share of the tall fall's painting drawn (from its top), and its foot's spray: a fixed scatter of the falls set's bits */
const FALL_KEEP = 0.8;
const FALL_FOOT = Array.from({ length: 7 }, (_, k) => {
  const f = (m: number) => Math.abs((Math.sin((k + 3) * m) * 43758.5453) % 1);
  const bits = ['plume', 'mist1', 'mist2'] as const;
  return { x: 0.08 + f(12.9898) * 0.84, y: f(78.233), size: 0.22 + f(39.42) * 0.3, turn: (f(4.13) - 0.5) * 0.5, flip: f(9.7) > 0.5, alpha: 0.45 + f(6.47) * 0.35, bit: bits[k % 3] };
});

/** her: tucking in high over her line as the tell ends, stooping down it (head down, turned to her line), pulling up and flapping away
 *  in the wake's first part; each painting centred on her hit body, flipped by her way */
function drawHer(ctx: CanvasRenderingContext2D, d: DiveRow, ph: { phase: DivePhase; u: number; since: number }) {
  let x: number, y: number, rot = 0, name: DivePic, alpha = 1, flip = false;
  const right = d.to.x >= d.from.x;
  if (ph.phase === 'tell') {
    if (ph.u < 0.5) return;
    ({ x, y } = d.from);
    // (the tuck faces down-LEFT: mirrored when she dives to the right)
    name = 'tuck';
    flip = right;
    alpha = (ph.u - 0.5) * 2;
  } else if (ph.phase === 'dive') {
    ({ x, y } = diveBody(d, ph.u));
    // (the stoop is head down: turned from straight down to her line)
    name = 'plunge';
    rot = Math.atan2(d.to.y - d.from.y, d.to.x - d.from.x) - Math.PI / 2;
  } else if (ph.phase === 'wake' && ph.since < DIVE.pull) {
    const s = ph.since / DIVE.pull, goal = d.once ? d.once.spire : d.from;
    x = d.to.x + (goal.x - d.to.x) * s;
    y = d.to.y + (goal.y - d.to.y) * s * s;
    // (the pull-up and the flap face RIGHT: mirrored when she flies off to the left)
    name = s < 0.4 ? 'pullup' : 'flap';
    flip = goal.x < d.to.x;
    alpha = 1 - Math.max(0, s - 0.7) / 0.3;
  } else return;
  const pic = divePic(name);
  if (!pic) return;
  const { w, h } = DIVE_ART[name];
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.rotate(rot);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(pic, -w / 2, -h / 2, w, h);
  ctx.restore();
}

/** how strong her great dive's spray is: building as she falls, thinning out as her wake blows */
function sprayOf(ph: { phase: DivePhase; u: number }): number {
  return ph.phase === 'dive' ? ph.u : ph.phase === 'wake' ? 1 - ph.u : 0;
}

/** her great dive's spray over the whole view (screen px): one soft veil, clearest at the top and thickest at the water (`waterY`, screen
 *  px), with no shape in it at all (stamped mist puffs read as rows of ovals over the view: the lead, 12/16), so it is the rising spray
 *  (drawSprayRise) that has the shapes, and only over her water */
function drawSprayVeil(ctx: CanvasRenderingContext2D, w: number, h: number, a: number, waterY: number) {
  if (a <= 0.02) return;
  ctx.save();
  ctx.globalAlpha *= Math.min(1, a) * SPRAY_VEIL;
  ctx.translate(0, waterY);
  ctx.scale(1, Math.max(h, 1));
  ctx.fillStyle = cachedLinearGradient(ctx, 0, -1, 0, 0.5, VEIL_STOPS);
  ctx.fillRect(0, -waterY / Math.max(h, 1) - 0.01, w, 1.02);
  ctx.restore();
}

/** the veil's strength, and its stops on a span from a view's height above the water to half a view below it: thickest at the water,
 *  gone a third of a view under it (the rock under her water stays clear) */
const SPRAY_VEIL = 0.55;
const VEIL_STOPS = [[0, 'rgba(232,240,244,0)'], [0.35, 'rgba(232,240,244,0.14)'], [0.6, 'rgba(236,243,246,0.5)'], [0.67, 'rgba(240,246,248,0.62)'], [0.82, 'rgba(236,243,246,0.18)'], [1, 'rgba(236,243,246,0)']] as const;

/** her great dive's spray rising off her water (world px): the falls set's painted plume, a few at a time over the wake's width, each its
 *  own place, size, height, flip, sway and timing (a fixed table, no random at run time), one mass that climbs and thins with `a` */
function drawSprayRise(ctx: CanvasRenderingContext2D, d: DiveRow, a: number, t: number) {
  if (a <= 0.02) return;
  const mid = (d.wake.x0 + d.wake.x1) / 2, half = (d.wake.x1 - d.wake.x0) / 2 + 40;
  for (let k = 0; k < SPRAY_RISE.length; k++) {
    const q = SPRAY_RISE[k];
    const cycle = (t * q.speed + q.phase) % 1;
    const tall = q.size * (2.2 + q.tall) * (0.55 + 0.45 * Math.min(1, a * 1.6)) * (0.8 + 0.3 * cycle);
    const alpha = q.alpha * Math.min(1, a * 1.4) * (1 - 0.6 * cycle);
    drawFallsBit(ctx, 'plume', mid + q.x * half + Math.sin(t * q.sway + k) * 10, d.wake.bottom + 20, q.size, { h: tall, alpha, flip: q.flip });
  }
}

/** the rising spray's plumes: a fixed scatter across the wake's width (x in -1..1), each its own width (world px), extra height, flip, sway,
 *  timing and strength; the middle ones the tallest */
const SPRAY_RISE = Array.from({ length: 7 }, (_, k) => {
  const f = (m: number) => Math.abs((Math.sin((k + 1) * m) * 43758.5453) % 1);
  const x = ((k + 0.5) / 7) * 2 - 1 + (f(12.9898) - 0.5) * 0.18;
  return { x, size: 110 + f(39.42) * 90, tall: (1 - Math.abs(x)) * 1.2 + f(7.7) * 0.5, flip: f(9.7) > 0.5, sway: 0.6 + f(2.71), speed: 0.25 + f(5.31) * 0.2, phase: f(3.3), alpha: 0.45 + f(6.47) * 0.25 };
});

/** the stage's dive piece, if it lays any dives */
export const DIVE_PIECE: PieceKind = {
  id: 'dive',
  start(stage: GeneratedStage): StagePiece | null {
    return stage.dives?.length ? new DivePiece(stage.dives, stage.zones) : null;
  },
};
