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
import { FOCUS_CAM, focusHero, type Box } from '../cameraFollow.ts';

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
    // (no 'front': she is drawn behind him, ENG-46C; under a lip or riding her wake he is on top)
    this.layers = [...(rows.some((d) => d.fall) ? ['under' as const] : []), 'world', ...(rows.some((d) => d.once) ? ['screen' as const] : [])];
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
    // her told line in the view: while a line is told (and FOCUS_CAM.lead s before, so it is in view from its first frame) and it passes
    // within LINE_FOCUS.reach of him, the view keeps him and the part of the line nearest him in the clear view under the HUD band
    // (PieceHost.focus, cameraFollow.ts focusY). A rider rising under a line told over him had it in or over the HUD band upright (4-6's
    // twist, toy 4-92: the camera trails a rise). Where her line already comes down to him (a lip) the box is about him alone, and the
    // view does not move (focusY moves it only when the box is not already in the clear view; frameWide opens it only when it does not fit). ENG-46F
    // (sideways the clear view is ~331 px tall, under her line's 350-555 px over a rider: there the view is ASKED TO OPEN until the box fits
    //  (PieceHost.frame: eased out, capped at GIANT_FRAME.max, and back as the giant's is); upright it fits, and is only kept in view)
    const upright = host.view ? host.view.h > host.view.w : true;
    const want = this.lineFocus(p.x, p.y, upright);
    if (want) { if (upright) host.focus(want); else host.frame(want); }
  }

  /** the box the view should keep while a line is told near him (him and the part of her line nearest him), or null */
  lineFocus(px: number, py: number, upright = true): Box | null {
    const show = upright ? LINE_FOCUS.show : LINE_FOCUS.showSide;
    let box: Box | null = null;
    this.rows.forEach((d, i) => {
      if (!lineDue(d, this.t, this.armed[i])) return;
      const c = nearestOnLine(d, px, py - LINE_FOCUS.headAt);
      if (Math.hypot(c.x - px, c.y - (py - LINE_FOCUS.headAt)) > LINE_FOCUS.reach) return;
      const half = d.width / 2;
      const b = { x0: c.x - half, x1: c.x + half, y0: c.y - show, y1: c.y + show };
      const me = focusHero(px, py);
      const u = { x0: Math.min(me.x0, b.x0), x1: Math.max(me.x1, b.x1), y0: Math.min(me.y0, b.y0), y1: Math.max(me.y1, b.y1) };
      box = box ? { x0: Math.min(box.x0, u.x0), x1: Math.max(box.x1, u.x1), y0: Math.min(box.y0, u.y0), y1: Math.max(box.y1, u.y1) } : u;
    });
    return box;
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
    const v = host.view, vx0 = v.x - 300, vx1 = v.x + v.w / v.zoom + 300;
    this.rows.forEach((d, i) => {
      const ph = this.phase(i);
      const seen = this.seen(d, v);
      if (layer === 'screen') {
        if (d.once && (ph.phase === 'dive' || ph.phase === 'wake')) drawSprayVeil(ctx, v.w, v.h, sprayOf(ph), (d.wake.bottom - v.y) * v.zoom);
        return;
      }
      if (layer === 'under') { if (d.fall && d.fall.x + (d.fall.w ?? DIVE_ART.tallfall.w) > vx0 && d.fall.x - (d.fall.w ?? DIVE_ART.tallfall.w) < vx1) drawFall(ctx, d); return; }
      if (!seen || layer !== 'world') return;
      if (ph.phase === 'tell' || ph.phase === 'dive') drawLane(ctx, d, ph.phase === 'tell' ? Math.min(1, ph.u * 2.5) : 1 - ph.u * 0.6);
      if (d.once && (ph.phase === 'dive' || ph.phase === 'wake')) drawSprayRise(ctx, d, sprayOf(ph), host.t);
      if (ph.phase === 'wake') {
        drawWake(ctx, d, this.gusts[i], ph.u, host.t);
        if (d.feather) drawRider(ctx, d, this.gusts[i], ph.u);
      }
    });
    // her, last in the world layer: over every lane and wake, BEHIND him (the world layer is drawn before him: under a lip, or riding
    // her wake, he is on top; ENG-46C, the lead's look at 4-6's stills 05)
    if (layer === 'world') this.rows.forEach((d, i) => { if (this.seen(d, v)) drawHer(ctx, d, this.phase(i)); });
  }

  /** is any of dive row d's line, wake or her body in (or near) the view */
  private seen(d: DiveRow, v: PieceHost['view']): boolean {
    const vx0 = v.x - 300, vx1 = v.x + v.w / v.zoom + 300, vy0 = v.y - 300, vy1 = v.y + v.h / v.zoom + 300;
    return Math.max(d.from.x, d.to.x, d.wake.x1) + d.width > vx0 && Math.min(d.from.x, d.to.x, d.wake.x0) - d.width < vx1
      && Math.max(d.to.y, d.wake.bottom) > vy0 && Math.min(d.from.y, d.wake.top) < vy1;
  }
}

// ───────────────────────────── drawing (the lead's paintings, diveArt.ts; the spray screen from the falls set's own mist) ─────────────────────────────

/** her told line: the lane tile (the mist parting, clear between two walls of mist) repeated along her line, turned to it, at the line's
 *  width; its strength `a` (it fades in over the tell and out as she comes). Drawn from the lane picture with its clear channel shaded
 *  (laneShaded, baked once): clear, it was white on white over a fall (4-6's twist, upright: the line lost on the falls, ENG-46C) */
function drawLane(ctx: CanvasRenderingContext2D, d: DiveRow, a: number) {
  const pic = laneShaded();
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

/** the lane picture with its clear channel shaded: a dark wash laid UNDER the painting across its middle, darkest at the two mist walls'
 *  inner edges, so the line reads on a white fall as on a light sky (the walls themselves are opaque and stay as painted). Baked once */
let laneBaked: HTMLCanvasElement | null = null;
function laneShaded(): HTMLCanvasElement | HTMLImageElement | null {
  if (laneBaked) return laneBaked;
  const pic = divePic('laneTile');
  if (!pic || typeof document === 'undefined') return pic;
  const cv = document.createElement('canvas');
  cv.width = pic.width;
  cv.height = pic.height;
  const c = cv.getContext('2d');
  if (!c) return pic;
  c.drawImage(pic, 0, 0);
  c.globalCompositeOperation = 'destination-over';
  const g = c.createLinearGradient(0, 0, cv.width, 0);
  for (const [at, al] of LANE_SHADE) g.addColorStop(at, `rgba(${LANE_SHADE_RGB},${al})`);
  c.fillStyle = g;
  c.fillRect(0, 0, cv.width, cv.height);
  laneBaked = cv;
  return cv;
}

/** the channel's shade across the lane picture (0..1 of its width: the channel is its middle fifth): its colour and strength */
const LANE_SHADE_RGB = '26,46,58';
const LANE_SHADE = [[0, 0], [0.32, 0], [0.38, 0.92], [0.5, 0.78], [0.62, 0.92], [0.68, 0], [1, 0]] as const;

/** the wake: rising AIR, not water. Its tile repeated up the column at the column's width, the whole column leaned with the gust as one
 *  sheared piece (its lean is straight in height, dive.ts wakeShift, so no step between tiles), each tile cut exactly at the next on a
 *  whole device pixel (no overlap, no hairline), its foot and its top faded out in slices (no straight cut, no stair at its foot, no hard
 *  rectangle under its crown: ENG-46C, the lead's look at stills 05 and 16), its crown on top; a few streaks rising up it, faster than
 *  its painting, so it reads as air going UP; strong as it starts, thinning as it ends */
function drawWake(ctx: CanvasRenderingContext2D, d: DiveRow, g: number, u: number, t: number) {
  const tile = wakeLoop(), crown = crownFaded();
  if (!tile) return;
  const w = d.wake.x1 - d.wake.x0, s = w / DIVE_ART.wakeTile.w, th = DIVE_ART.wakeTile.h * s * (tile.height / (divePic('wakeTile')?.height || tile.height)), ch = DIVE_ART.wakeCrown.h * s;
  const a = Math.min(1, u * 6) * Math.min(1, (1 - u) * 4);
  if (a <= 0.01) return;
  // (the tile's painting runs up under the crown's lower part: the crown covers that join)
  const top = d.wake.top + ch * 0.6, foot = d.wake.bottom, len = foot - top;
  if (len <= 0) return;
  const k = (d.lean ?? 0) * g;
  ctx.save();
  ctx.globalAlpha *= a;
  // (leaned with the gust: x + k * (foot - y), exactly wakeAt's box at every height)
  ctx.transform(1, 0, -k, 1, k * foot, 0);
  const m = ctx.getTransform();
  const ok = typeof m?.d === 'number' && m.d !== 0;
  const snap = (y: number) => (ok ? (Math.round(m.d * y + m.f) - m.f) / m.d : y);
  const base = ctx.globalAlpha, rise = (t * WAKE_RISE) % th, fade = Math.min(WAKE_ENDS, len / 3);
  // (from its top down: the painting's phase at height y is (y - foot + rise) mod th, so it CLIMBS as t runs; before ENG-46C the tiles
  //  were laid from foot + rise, and the painting ran DOWN the column like falling water)
  for (let y = snap(top); y < foot; ) {
    const off = (((y - foot + rise) % th) + th) % th, tileEnd = y + (th - off);
    const inEnd = y - top < fade || foot - y <= fade;
    let next = Math.min(foot, tileEnd, inEnd ? y + WAKE_SLICE : Math.max(y + WAKE_SLICE, foot - fade));
    next = Math.min(foot, Math.max(snap(next), y + 1));
    const h = next - y, mid = y + h / 2;
    ctx.globalAlpha = base * Math.min(1, (mid - top) / fade, (foot - mid) / fade);
    if (h > 0) ctx.drawImage(tile, 0, (off / th) * tile.height, tile.width, (h / th) * tile.height, d.wake.x0, y, w, h);
    y = next;
  }
  ctx.globalAlpha = base;
  // (the streaks: each its own place across, speed and length, climbing the column and fading in at its foot and out at its top)
  const streak = wakeStreak();
  if (streak) {
    for (const q of WAKE_STREAKS) {
      const c = (t * q.speed + q.phase) % 1, y = foot - c * (foot - d.wake.top), sl = q.len * s;
      const al = q.alpha * Math.min(1, c * 5, (1 - c) * 4);
      if (al <= 0.02) continue;
      ctx.globalAlpha = base * al;
      ctx.drawImage(streak, d.wake.x0 + w * q.x - (sl * 0.25) / 2 + Math.sin(t * 2 + q.phase * 9) * 4, y - sl / 2, sl * 0.25, sl);
    }
    ctx.globalAlpha = base;
  }
  if (crown) ctx.drawImage(crown, d.wake.x0, d.wake.top, w, ch);
  ctx.restore();
}

/** the wake tile made to repeat with no join (baked once): its last WAKE_LOOP share cross-faded into its first, the copy that much
 *  shorter (the first painting's foot ended on a hard cut, a line across the column at every repeat), and its sides faded (ENG-46C) */
let loopBaked: HTMLCanvasElement | null = null;
function wakeLoop(): HTMLCanvasElement | HTMLImageElement | null {
  if (loopBaked) return loopBaked;
  const pic = divePic('wakeTile');
  if (!pic || typeof document === 'undefined') return pic;
  const W = pic.width, H = pic.height, o = Math.round(H * WAKE_LOOP), h = H - o;
  const cv = document.createElement('canvas'), part = document.createElement('canvas');
  cv.width = W;
  cv.height = h;
  part.width = W;
  part.height = o;
  const c = cv.getContext('2d'), q = part.getContext('2d');
  if (!c || !q) return pic;
  // (the top o rows: the painting's foot fading out over its own top, so row h-1 runs on into row 0 as it does in the painting)
  q.drawImage(pic, 0, h, W, o, 0, 0, W, o);
  q.globalCompositeOperation = 'destination-in';
  const g = q.createLinearGradient(0, 0, 0, o);
  g.addColorStop(0, 'rgba(0,0,0,1)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  q.fillStyle = g;
  q.fillRect(0, 0, W, o);
  c.drawImage(pic, 0, 0, W, h, 0, 0, W, h);
  c.globalCompositeOperation = 'destination-out';
  const g2 = c.createLinearGradient(0, 0, 0, o);
  g2.addColorStop(0, 'rgba(0,0,0,1)');
  g2.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g2;
  c.fillRect(0, 0, W, o);
  c.globalCompositeOperation = 'lighter';
  c.drawImage(part, 0, 0);
  // (its two sides faded: the painting is cut straight down each side)
  c.globalCompositeOperation = 'destination-in';
  const gs = c.createLinearGradient(0, 0, W, 0);
  for (const [at, al] of [[0, 0], [WAKE_SIDE, 1], [1 - WAKE_SIDE, 1], [1, 0]] as const) gs.addColorStop(at, `rgba(0,0,0,${al})`);
  c.fillStyle = gs;
  c.fillRect(0, 0, W, h);
  loopBaked = cv;
  return cv;
}

/** the wake's crown with its foot faded out (baked once): the painting's stem is cut flat at its foot (the ground under it was cut off),
 *  a hard line across the column; faded, it melts into the column's own faded top under it (ENG-46C) */
let crownBaked: HTMLCanvasElement | null = null;
function crownFaded(): HTMLCanvasElement | HTMLImageElement | null {
  if (crownBaked) return crownBaked;
  const pic = divePic('wakeCrown');
  if (!pic || typeof document === 'undefined') return pic;
  const cv = document.createElement('canvas');
  cv.width = pic.width;
  cv.height = pic.height;
  const c = cv.getContext('2d');
  if (!c) return pic;
  c.drawImage(pic, 0, 0);
  c.globalCompositeOperation = 'destination-out';
  const g = c.createLinearGradient(0, 0, 0, cv.height);
  g.addColorStop(CROWN_FADE, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,1)');
  c.fillStyle = g;
  c.fillRect(0, 0, cv.width, cv.height);
  crownBaked = cv;
  return cv;
}

/** where down the crown (0 top, 1 foot) its fade-out starts: the column under it fades in from 0.6 */
const CROWN_FADE = 0.6;

/** the share of the wake tile cross-faded from its foot into its top, and the share of its width faded at each side */
const WAKE_LOOP = 0.12, WAKE_SIDE = 0.26;

/** a streak of rising air (code-drawn, baked once): a thin soft stroke, bright at its head (its top) and trailing off below */
let streakBaked: HTMLCanvasElement | null = null;
function wakeStreak(): HTMLCanvasElement | null {
  if (streakBaked || typeof document === 'undefined') return streakBaked;
  const cv = document.createElement('canvas');
  cv.width = 24;
  cv.height = 96;
  const c = cv.getContext('2d');
  if (!c) return null;
  // (a soft teal-grey edge under a white core: it reads over the white column and over dark rock alike)
  for (const [rgb, lw, k] of [['70,112,124', 7, 0.5], ['246,251,252', 3, 1]] as const) {
    const g = c.createLinearGradient(0, 0, 0, cv.height);
    g.addColorStop(0, `rgba(${rgb},0)`);
    g.addColorStop(0.12, `rgba(${rgb},${0.95 * k})`);
    g.addColorStop(0.45, `rgba(${rgb},${0.45 * k})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    c.strokeStyle = g;
    c.lineCap = 'round';
    c.lineWidth = lw;
    c.beginPath();
    c.moveTo(12, 6);
    c.quadraticCurveTo(4, 48, 12, 90);
    c.stroke();
  }
  streakBaked = cv;
  return cv;
}

/** the rising streaks across a wake: x (0..1 of its width), speed (columns a second), phase, length (world px at the set's width) and
 *  strength; a fixed table, no random at run time */
const WAKE_STREAKS = Array.from({ length: 7 }, (_, k) => {
  const f = (m: number) => Math.abs((Math.sin((k + 2) * m) * 43758.5453) % 1);
  return { x: 0.2 + ((k + 0.5) / 7) * 0.6 + (f(12.9898) - 0.5) * 0.08, speed: 0.55 + f(5.31) * 0.35, phase: f(3.3), len: 70 + f(39.42) * 60, alpha: 0.5 + f(6.47) * 0.3 };
});

/** her lane's strength at its strongest, how far its two ends fade (world px along her line), and the slices they fade in */
const LANE_ALPHA = 0.7, LANE_ENDS = 120, LANE_SLICE = 24;

/** how far (world px) the wake's foot and top fade, and the slices they fade in (4 px: 0.05 of alpha a step; in 16 px slices each
 *  0.2 step showed as a faint line across the column just over his head, ENG-46F) */
const WAKE_ENDS = 80, WAKE_SLICE = 4;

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

/** how near (world px, from his head) her told line must pass for the view to keep it; how much of it either side of its nearest point
 *  the view keeps (along y), upright and sideways (sideways the clear view is ~331 px tall: a longer stretch with him did not fit, and the
 *  view then kept his feet at its foot, losing the point itself on the frames it could show); how high over his feet his head is taken */
export const LINE_FOCUS = { reach: 900, show: 160, showSide: 70, headAt: 80 } as const;

/** is dive d's line told now, or due within FOCUS_CAM.lead s (game time t; t0 its arming, a great dive) */
export function lineDue(d: DiveRow, t: number, t0: number): boolean {
  if (divePhase(d, t, t0).phase === 'tell') return true;
  if (d.once || !(d.period > 0)) return false;
  const until = t < d.offset ? d.offset - t : d.period - ((t - d.offset) % d.period);
  return until <= FOCUS_CAM.lead;
}

/** the point of dive d's line (from -> to) nearest (x, y) */
export function nearestOnLine(d: DiveRow, x: number, y: number): { x: number; y: number } {
  const dx = d.to.x - d.from.x, dy = d.to.y - d.from.y, l2 = dx * dx + dy * dy;
  const s = l2 > 0 ? Math.max(0, Math.min(1, ((x - d.from.x) * dx + (y - d.from.y) * dy) / l2)) : 0;
  return { x: d.from.x + s * dx, y: d.from.y + s * dy };
}

/** the stage's dive piece, if it lays any dives */
export const DIVE_PIECE: PieceKind = {
  id: 'dive',
  start(stage: GeneratedStage): StagePiece | null {
    return stage.dives?.length ? new DivePiece(stage.dives, stage.zones) : null;
  },
};
