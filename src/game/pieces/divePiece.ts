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
 * reaches `once.at`, a screen of spray over the view while it falls and blows, and she pulls up to her spire (`once.spire`) and is gone;
 * until he has stood above `once.above` it is whole again on a respawn (a required piece is, STAGE-RULES) and dives again when he comes,
 * and missed without a respawn (its wake blown out with him below) she comes again DIVE.again s after, while he is at its mark or past it.
 * No stage id, world number, seed or x of its own: all of it from the stage's data. Easy's longer tell and wider, longer wake are laid by
 * direct/lay.ts (diveEasy), one place for every level.
 */
import type { PieceKind, PieceHost, PieceLayer, StagePiece, PieceHurt } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Zone } from '../zones.ts';
import { drawFallsBit, fallsArtReady } from '../w4FallsArt.ts';
import { featherPic, warmFeatherArt, FEATHER_ART } from '../featherArt.ts';
import { sovereignSprite } from '../sovereignSprite.ts';
import { SOVEREIGN_FRAMES } from '../sovereignAtlasData.ts';
import { DIVE, bodyMeets, diveBody, divePhase, underLip, wakeAt, wakeGust, wakeShift, type DivePhase, type DiveRow } from '../dive.ts';

export type { DiveRow, WakeBox } from '../dive.ts';

/** the painted frames she is drawn with (the Sovereign's sheet, sovereignSprite.ts), by moment */
const FRAME = { perch: 'divestart', dive: 'diveplunge', pull: 'up', away: 'bank' } as const;
/** the scale her sheet draws its frames at (sovereignSprite.ts createPaintedBoss k) */
const FRAME_K = 0.85;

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
    this.layers = ['world', 'front', ...(rows.some((d) => d.once) ? ['screen' as const] : [])];
    fallsArtReady();
    if (rows.some((d) => d.feather)) warmFeatherArt();
    sovereignSprite.active();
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
      if (layer === 'screen') { if (d.once && (ph.phase === 'dive' || ph.phase === 'wake')) drawSprayScreen(ctx, v.w, v.h, ph, host.t); return; }
      if (!seen) return;
      if (layer === 'world') {
        if (ph.phase === 'tell' || ph.phase === 'dive') drawLane(ctx, d, ph.phase === 'tell' ? Math.min(1, ph.u * 2.5) : 1 - ph.u * 0.6, host.t);
        if (ph.phase === 'wake') {
          drawWake(ctx, d, this.gusts[i], ph.u, host.t);
          if (d.feather) drawRider(ctx, d, this.gusts[i], ph.u);
        }
      } else if (layer === 'front') drawHer(ctx, d, ph);
    });
  }
}

// ───────────────────────────── drawing (the paintings; ENG-46A step d wires the lead's own) ─────────────────────────────

/** the mist parting along her line: the falls set's mist bits drawn back along both edges of the lane, fading in over the tell */
function drawLane(ctx: CanvasRenderingContext2D, d: DiveRow, a: number, t: number) {
  const dx = d.to.x - d.from.x, dy = d.to.y - d.from.y, len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
  const n = Math.max(2, Math.round(len / 110));
  for (let k = 0; k <= n; k++) {
    const s = k / n, wob = Math.sin(t * 1.3 + k * 1.7) * 6;
    for (const side of [-1, 1]) {
      const off = side * (d.width / 2 + 30 + wob);
      drawFallsBit(ctx, k % 2 ? 'mist1' : 'mist2', d.from.x + dx * s + nx * off, d.from.y + dy * s + ny * off + 40, 130, { alpha: 0.75 * a, flip: side < 0 });
    }
  }
}

/** the wake: the falls set's rising plume stacked up the column, scrolling up, leaning with the gust, strong as it starts, thinning out */
function drawWake(ctx: CanvasRenderingContext2D, d: DiveRow, g: number, u: number, t: number) {
  const w = d.wake.x1 - d.wake.x0, a = Math.min(1, u * 6) * Math.min(1, (1 - u) * 4);
  const step = w * 1.1, rise = (t * 160) % step;
  // (only between its foot and a little over its top: a plume never shows under the floor it rises from)
  ctx.save();
  ctx.beginPath();
  ctx.rect(Math.min(d.wake.x0, d.wake.x0 + wakeShift(d, g, d.wake.top)) - 300, d.wake.top - 60, w + 600 + Math.abs(wakeShift(d, g, d.wake.top)), d.wake.bottom - d.wake.top + 60);
  ctx.clip();
  for (let b = d.wake.bottom + rise; b > d.wake.top; b -= step) {
    const box = wakeAt(d, g, b - step / 2);
    drawFallsBit(ctx, 'plume', (box.x0 + box.x1) / 2, b, w, { h: step * 1.2, alpha: 0.6 * a * Math.min(1, (b - d.wake.top) / step) });
  }
  ctx.restore();
}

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

/** her: high over her line in the tell, down it in the dive (turned along it), pulling up and away in the wake's first part */
function drawHer(ctx: CanvasRenderingContext2D, d: DiveRow, ph: { phase: DivePhase; u: number; since: number }) {
  let x: number, y: number, rot = 0, name: string, alpha = 1, face = d.to.x >= d.from.x ? 1 : -1;
  if (ph.phase === 'tell') {
    if (ph.u < 0.5) return;
    ({ x, y } = d.from);
    name = FRAME.perch;
    alpha = (ph.u - 0.5) * 2;
  } else if (ph.phase === 'dive') {
    ({ x, y } = diveBody(d, ph.u));
    name = FRAME.dive;
    // (the plunge frame flies level: turned down her line)
    rot = Math.atan2(d.to.y - d.from.y, Math.abs(d.to.x - d.from.x));
  } else if (ph.phase === 'wake' && ph.since < DIVE.pull) {
    const s = ph.since / DIVE.pull, goal = d.once ? d.once.spire : d.from;
    x = d.to.x + (goal.x - d.to.x) * s;
    y = d.to.y + (goal.y - d.to.y) * s * s;
    face = goal.x >= d.to.x ? 1 : -1;
    name = s < 0.4 ? FRAME.pull : FRAME.away;
    alpha = 1 - Math.max(0, s - 0.7) / 0.3;
  } else return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.scale(face * DIVE.k, DIVE.k);
  ctx.rotate(rot);
  // (the frame's own middle on her body's middle: a painted frame is anchored at her feet, sovereignAtlasData.ts ax/ay, drawn at the
  //  sheet's own scale FRAME_K, sovereignSprite.ts k)
  const f = SOVEREIGN_FRAMES[name];
  if (f) ctx.translate((f.ax - f.w / 2) * FRAME_K, (f.ay - f.h / 2) * FRAME_K);
  sovereignSprite.still(ctx, name);
  ctx.restore();
}

/** her great dive's spray over the whole view (screen px): the falls set's mist bits, thick as she hits the water, thinning out */
function drawSprayScreen(ctx: CanvasRenderingContext2D, w: number, h: number, ph: { phase: DivePhase; u: number }, t: number) {
  const a = ph.phase === 'dive' ? ph.u : 1 - ph.u;
  if (a <= 0.02) return;
  const cell = 220;
  for (let y = h + cell; y > -cell; y -= cell * 0.7) {
    for (let x = -cell / 2; x < w + cell; x += cell * 0.8) {
      const k = Math.round(x / cell) * 7 + Math.round(y / cell) * 3;
      drawFallsBit(ctx, k % 2 ? 'mist1' : 'mist2', x + Math.sin(t * 0.8 + k) * 20, y - ((t * 40) % cell), cell * 1.4, { alpha: 0.35 * a, flip: k % 3 === 0 });
    }
  }
}

/** the stage's dive piece, if it lays any dives */
export const DIVE_PIECE: PieceKind = {
  id: 'dive',
  start(stage: GeneratedStage): StagePiece | null {
    return stage.dives?.length ? new DivePiece(stage.dives, stage.zones) : null;
  },
};
