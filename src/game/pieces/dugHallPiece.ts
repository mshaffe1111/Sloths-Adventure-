/**
 * pieces/dugHallPiece — THE HALL HE DUG (dugHall.ts, ENG-W6LIGHTS): as it stands now, drawn, and made to fall. Gray rock where he did not dig, his own claw marks along every
 * side he can hold. A hall that falls (`falls`): he steps on the sill, all holds still for a breath while his picture, as he left it, stands before him and grows till it lies on the hall, and
 * it falls out, column by column as the view goes along it; a thin bay cracks, and goes a breath after his tread with what stands on it. NAMED STAND-INS, code-drawn, for a toy. The holding on is the engine's (dugMove).
 */
import { sound } from '../audio.ts';
import type { PictureLook } from '../pictures/picture.ts';
import { stayAwake } from '../heroClips.ts';
import { drawStand } from '../pictures/digArt.ts';
import { drawHim } from '../pictures/himArt.ts';
import { MATERIALS } from '../pictures/materials.ts';
import type { PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Collectible, Platform, PlayerState } from '../types.ts';
import { BAY, dugBlocks, dugCols, fallen, FALLS, leftOf, rockAt, rowAt, SILL, thinOf, topOf, without, type Dug, type DugHall } from '../dugHall.ts';

/** the hall's rock and its hollows are the picture's own (pictures/materials.ts): what falls out leaves the white shape he dug */
const GRAY = { rock: MATERIALS.stone.ground, deep: '#6c6c75', line: MATERIALS.stone.edge, back: MATERIALS.stone.open, mark: 'rgba(240, 240, 243, 0.8)', door: '#e8d59a' } as const;
/** he is held to this share of his pace while it falls (a hair, not nothing: nothing in the engine divides by it) */
const HELD = 1e-4;
/** the view is home this long before the end (s): only then does the hall let go of the screen, and what is under it is the same to the px */
const LET_GO = 0.06;
/** the moments a line may wait on: it is about to fall, it has, a bay went under him, the road had to be opened (never, says the check) */
export const DUG_MOMENTS = { breath: 'dug:breath', fell: 'dug:fell', bay: 'dug:bay', opened: 'dug:opened' } as const;

export class DugHallPiece implements StagePiece {
  readonly kind = 'dugHall';
  readonly layers: readonly PieceLayer[] = ['back', 'world', 'screen'];
  /** the hall now: the engine holds this same one */
  readonly hall: DugHall;
  /** whole: it has not fallen; breath: he is on the sill; fall: it goes; open: it is his */
  mode: 'whole' | 'breath' | 'fall' | 'open' = 'open';
  t = 0;
  private blocks: ReturnType<typeof dugBlocks> = [];
  /** his dig as it fell (thin bays there), and the thin bays: since he trod on each (s, -1: not yet), gone or not */
  private his: DugHall;
  readonly thin = new Map<number, { t: number; gone: boolean }>();
  /** what falls, as pictures: a square's left and top, since when */
  private readonly drops: Array<{ c: number; x: number; y: number; at: number }> = [];
  /** the clock the fall is seen by: it runs on while the view goes along and all else is held (PieceHost.t) */
  private now = 0;
  private readonly things: Array<{ c: number; it: Collectible; y0: number; at: number }> = [];
  /** the highest he was since he last stood or held (px), for what a fall costs */
  private high = NaN;
  private hurt = false;
  opened = false;

  constructor(private readonly stage: GeneratedStage, private readonly easy: boolean) {
    this.hall = { ...stage.dug! };
    this.his = this.hall;
    if (this.hall.falls) {
      this.mode = 'whole';
      this.hall.falls.stands?.forEach((what, c) => { const x = leftOf(this.hall, c) + BAY.w / 2, it = what ? stage.collectibles.find((q) => Math.abs(q.x - x) < 1 && Math.abs(q.y - (this.hall.y - 34)) < 1) : undefined; if (it) this.things.push({ c, it, y0: it.y, at: NaN }); });
    }
    this.lay();
  }
  private get dug(): readonly Dug[] { return this.hall.falls?.squares ?? []; }
  /** his picture is done and this is what he hollowed: from now it falls when he steps out on the sill. A list that comes after it has fallen changes nothing */
  give(squares: readonly Dug[]) { if (this.mode === 'whole' && this.hall.falls) this.hall.falls = { ...this.hall.falls, squares: squares.map((q) => ({ x: q.x, y: q.y })) }; }
  /** (the picture's own way of handing them over: PieceHost.handOut) */
  takeSquares(squares: readonly Dug[], look?: PictureLook) { if (this.mode !== 'whole') return; this.give(squares); this.look = look ?? null; this.fresh = 0.25; }
  /** his picture itself, just as he left it: it stays up from the moment he is done, and grows on to the hall */
  private look: PictureLook | null = null;
  /** what his shape is faded on as the view comes in */
  private sheet: HTMLCanvasElement | null = null;
  /** just handed over: it is drawn already, though the breath only begins with the next step (s) */
  private fresh = 0;
  private get breath(): number { return this.easy ? FALLS.breath.easy : FALLS.breath.normal; }
  /** all holds still, and he with it */
  get holds(): boolean { return this.mode === 'breath' || this.mode === 'fall'; }
  /** his thumb does nothing for that long (engine.ts) */
  still(inp: { up: boolean; down: boolean; jumpPressed: boolean; punchPressed: boolean; kickPressed: boolean }, p: PlayerState): number {
    // (a new press brings the view home; not the one he came with, and never before the first of it has gone)
    if (this.mode === 'fall' && this.t > 0.4 && (inp.jumpPressed || inp.punchPressed || inp.kickPressed)) this.t = Math.max(this.t, FALLS.go + FALLS.hold);
    inp.up = inp.down = inp.jumpPressed = inp.punchPressed = inp.kickPressed = false;
    p.vx = 0;
    stayAwake(this.now);
    return HELD;
  }
  /** its rock as the stage's solid blocks, now */
  private lay() {
    this.blocks = dugBlocks(this.hall);
    const ids = this.hall.blocks;
    if (!ids) return;
    const own = ids.map((id) => this.stage.platforms.find((q) => q.id === id) as Platform);
    own.forEach((q, k) => { const b = this.blocks[k]; if (b) Object.assign(q, { x: b.x, y: b.y, width: b.w, height: b.h, broken: false }); else q.broken = true; });
  }
  private set(rows: readonly string[], out = this.hall.out) { this.hall.rows = rows; this.hall.out = out; this.lay(); }
  /** the squares that were rock and are not: they fall as pictures, each column from `when` on; and what stood on its floor with it, lost: the price of greed */
  private letFall(from: readonly string[], to: readonly string[], when: (c: number) => number) {
    from.forEach((q, r) => [...q].forEach((s, c) => { if (s === '#' && to[r][c] === '.') this.drops.push({ c, x: leftOf(this.hall, c), y: topOf(this.hall, r), at: when(c) }); }));
    for (const q of this.things) if (Number.isNaN(q.at) && !q.it.collected && to[1][q.c] === '.') q.at = when(q.c);
  }
  /** what falls, where it is now */
  private falling(now: number) {
    this.now = now;
    while (this.drops.length && now - this.drops[0].at > 3) this.drops.shift();
    const h = this.hall;
    for (const q of this.things) if (now > q.at && !q.it.collected) { q.it.y = q.y0 + 750 * (now - q.at) ** 2; if (q.it.y > topOf(h, h.rows.length) || rockAt(h, q.c, rowAt(h, q.it.y + 30))) q.it.collected = true; }
  }

  step(dt: number, host: PieceHost) {
    const h = this.hall, p = host.player, f = h.falls;
    this.t += dt;
    this.fresh = Math.max(0, this.fresh - dt);
    this.fallCost(host);
    if (!f) return;
    this.falling(host.t);
    if (this.mode === 'whole') {
      if (f.squares && p.grounded && Math.abs(p.y - h.y) < 4 && p.x > leftOf(h, SILL) + 60 && p.x < leftOf(h, SILL + 1) + 60) { this.mode = 'breath'; this.t = 0; host.moment?.(DUG_MOMENTS.breath); }
      return;
    }
    if (this.mode === 'breath') {
      host.show();
      if (this.t < this.breath) return;
      const g = fallen(h), x0 = p.x, door = f.door, x1 = leftOf(h, door.c) + BAY.w / 2, now = host.t;
      this.opened = g.opened;
      if (g.opened) host.moment?.(DUG_MOMENTS.opened);
      // (one after another from the first he dug, and any past the door's with the last)
      this.letFall(h.rows, g.hall.rows, (c) => now + FALLS.go * Math.max(0.06, Math.min(1, (leftOf(h, c) - x0) / Math.max(1, x1 - x0))));
      this.his = g.hall;
      this.set(g.hall.rows, g.hall.out);
      for (const c of thinOf(this.hall)) this.thin.set(c, { t: -1, gone: false });
      this.mode = 'fall';
      this.t = 0;
      host.shake(0.4); sound.playCrumble();
      host.moment?.(DUG_MOMENTS.fell);
      return;
    }
    // (the view is home again, or a press brought it home: what still fell has fallen, and he may go)
    if (this.mode === 'fall') { if (this.t < FALLS.go + FALLS.hold + FALLS.back) return; this.mode = 'open'; this.sheet = null; this.drops.length = 0; for (const q of this.things) if (!Number.isNaN(q.at)) q.it.collected = true; }
    // the thin bays
    for (const [c, q] of this.thin) {
      if (q.gone) continue;
      if (q.t < 0) { if (p.grounded && Math.abs(p.y - h.y) < 4 && p.x > leftOf(h, c) - 14 && p.x < leftOf(h, c + 1) + 14) { q.t = 0; sound.playRockWarn(); } continue; }
      if ((q.t += dt) < this.breath) continue;
      q.gone = true;
      const next = without(this.hall, [c]).rows;
      this.letFall(this.hall.rows, next, () => host.t);
      this.set(next);
      host.shake(0.25); sound.playCrumble();
      host.moment?.(DUG_MOMENTS.bay);
    }
  }
  /** a fall of more than three rows, inside the hall, costs a heart on Normal */
  private fallCost(host: PieceHost) {
    const p = host.player, h = this.hall, held = p.grounded || !!p.hanging || !!p.climbing, inside = p.x > h.x0 && p.x < leftOf(h, dugCols(h));
    if (!held) { this.high = Number.isNaN(this.high) ? p.y : Math.min(this.high, p.y); return; }
    if (p.grounded && inside && p.y > h.y + 4 && !this.easy && p.y - this.high > FALLS.most) this.hurt = true;
    this.high = NaN;
  }
  hurts(host: PieceHost): PieceHurt | null { if (!this.hurt) return null; this.hurt = false; return { amount: 1, fromX: host.player.x, hold: true }; }
  /** put back: the hall stays as he dug it; its thin bays are whole again, and cracked */
  respawn() {
    this.high = NaN; this.hurt = false; this.drops.length = 0;
    if (this.mode === 'breath') { this.mode = 'whole'; return; }
    if (this.mode === 'fall') this.mode = 'open';
    if (!this.thin.size) return;
    for (const q of this.thin.values()) { q.t = -1; q.gone = false; }
    this.set(this.his.rows);
  }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const h = this.hall, v = host.view, x0 = v.x - 20, x1 = v.x + v.w / v.zoom + 20, y0 = v.y - 20, y1 = v.y + v.h / v.zoom + 20, n = dugCols(h), foot = topOf(h, h.rows.length), right = leftOf(h, n);
    if (layer === 'screen') { this.drawFar(ctx, host); return; }
    // (a gray toy's backdrop is drawn in 'world', over 'back': its hollows are drawn there too, pieces/grayPiece.ts)
    if (layer === 'world' && this.stage.gray) this.draw(ctx, 'back', host);
    if (x1 < h.x0 || x0 > right) return;
    if (layer === 'back') {
      ctx.fillStyle = GRAY.back; ctx.fillRect(Math.max(h.x0, x0), Math.max(h.y, y0), Math.min(right, x1) - Math.max(h.x0, x0), Math.max(0, Math.min(foot, y1) - Math.max(h.y, y0)));
      this.drawDoor(ctx);
      return;
    }
    ctx.fillStyle = GRAY.rock;
    for (const b of this.blocks) if (b.x < x1 && b.x + b.w > x0 && b.y < y1 && b.y + b.h > y0) ctx.fillRect(b.x, b.y - (b.y > h.y ? 1 : 0), b.w, b.h + 1);
    ctx.fillStyle = GRAY.deep;
    ctx.fillRect(h.x0, foot, right - h.x0, 400);
    // the edge, side by side, and the marks of his claws on it
    ctx.lineCap = 'round';
    // (a column that has still to fall looks whole)
    const waits = (c: number, r: number) => this.drops.length > 0 && this.drops.some((d) => d.c === c && d.at > this.now && rowAt(h, d.y + 1) === r);
    for (let r = 0; r < h.rows.length; r++) for (let c = 0; c < n; c++) {
      if (rockAt(h, c, r) || waits(c, r)) continue;
      const X = leftOf(h, c), Y = topOf(h, r);
      if (X > x1 || X + BAY.w < x0 || Y > y1 || Y + BAY.h < y0) continue;
      ctx.strokeStyle = GRAY.line; ctx.lineWidth = 5; ctx.beginPath();
      if (rockAt(h, c, r + 1)) { ctx.moveTo(X, Y + BAY.h); ctx.lineTo(X + BAY.w, Y + BAY.h); }
      if (r > 0) { if (rockAt(h, c, r - 1)) { ctx.moveTo(X, Y); ctx.lineTo(X + BAY.w, Y); } if (rockAt(h, c - 1, r)) { ctx.moveTo(X, Y); ctx.lineTo(X, Y + BAY.h); } if (rockAt(h, c + 1, r)) { ctx.moveTo(X + BAY.w, Y); ctx.lineTo(X + BAY.w, Y + BAY.h); } }
      ctx.stroke();
      // (his marks, on what he dug; the way out is not his)
      if (r === 0 || (r === h.out && c > h.falls!.door.c)) continue;
      ctx.strokeStyle = GRAY.mark; ctx.lineWidth = 3; ctx.beginPath();
      if (rockAt(h, c, r - 1)) for (let k = 0; k < 4; k++) for (let i = -1; i < 2; i++) { const x = X + 44 + k * 78 + i * 8; ctx.moveTo(x, Y - 6); ctx.lineTo(x + 5, Y - 24 - (i ? 0 : 5)); }
      for (const d of [-1, 1]) if (rockAt(h, c + d, r)) { const x = d < 0 ? X : X + BAY.w; for (let k = 0; k < 2; k++) for (let i = -1; i < 2; i++) { const y = Y + 38 + k * 64 + i * 8; ctx.moveTo(x + d * 6, y); ctx.lineTo(x + d * (24 + (i ? 0 : 5)), y + 5); } }
      ctx.stroke();
    }
    this.drawCracks(ctx);
    if (host.t !== this.now) this.falling(host.t);
    // (a gray toy's backdrop lies over the game's own pickups too)
    if (this.stage.gray) this.drawThings(ctx, v.zoom);
    this.drawDrops(ctx, x0, y0, x1, y1);
  }
  /** what stands on his bays, or goes down with one: never so small out here that it is lost */
  private drawThings(ctx: CanvasRenderingContext2D, z: number) {
    for (const { it } of this.things) if (!it.collected) drawStand(ctx, it.type === 'heart' ? 'heart' : 'petal', it.x, it.y, Math.max(24, 6 / z), MATERIALS.stone);
  }
  /** the slabs that fall, and the ones that shake before they do; without `waiting` only those that fall (far off his picture lies where the others are) */
  private drawDrops(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, waiting = true) {
    for (const d of this.drops) {
      if (!waiting && d.at > this.now) continue;
      const t = Math.max(0, this.now - d.at), a = Math.max(0, 1 - Math.max(0, t - 0.3) / (FALLS.drop - 0.3)), at = d.y + 750 * t * t + (t ? 0 : Math.max(0, 1 - (d.at - this.now) / 0.25) * Math.sin(this.now * 70 + d.y) * 2);
      if (a <= 0 || d.x > x1 || d.x + BAY.w < x0 || at > y1 || at + BAY.h < y0) continue;
      const was = ctx.globalAlpha; ctx.globalAlpha = was * a;
      ctx.fillStyle = GRAY.rock; ctx.fillRect(d.x, at, BAY.w, BAY.h + 1);
      if (t > 0) { ctx.strokeStyle = GRAY.line; ctx.lineWidth = 4; ctx.strokeRect(d.x + 3, at + 3, BAY.w - 6, BAY.h - 6); }
      ctx.globalAlpha = was;
    }
  }
  /** the squares as a picture of their own, for a hall whose dig is laid with it and was never played (a toy's) */
  private squares(): PictureLook {
    const n = dugCols(this.hall), rows = this.hall.rows.length, dug = new Set(this.dug.map((q) => q.y * n + q.x));
    return {
      round: GRAY.deep, dim: 0.5,
      rect: (w, h) => { const s = h > w ? Math.min((w * 0.97) / n, 46) : (h * 0.945) / rows; return { x: (w - s * n) / 2, y: h > w ? h * 0.156 : (h - s * rows) / 2, w: s * n, h: s * rows }; },
      draw: (ctx, x, y, w, h) => {
        const a = w / n, b = h / rows;
        for (let r = 0; r < rows; r++) for (let c = 0; c < n; c++) {
          const open = r === 0 || dug.has(r * n + c);
          ctx.fillStyle = open ? GRAY.back : GRAY.rock; ctx.fillRect(x + c * a, y + r * b, a + 0.6, b + 0.6);
          if (open && r > 0) { ctx.strokeStyle = GRAY.line; ctx.lineWidth = 2; ctx.strokeRect(x + c * a + 1.5, y + r * b + 1.5, a - 3, b - 3); }
        }
      },
    };
  }
  /**
   * THE VIEW PULLED BACK (the lead, 12-23): his picture and the whole hall at once, both ways up, so that one look says it. The hall draws itself small in screen px, over the stage,
   * and the engine's own view never moves: from the stage's framing out till all of it is in, his picture going down on to it square on bay, the columns falling one after
   * another from the first he dug, and in again to him, where it is the stage's framing to the px and lets go of the screen
   */
  private drawFar(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const fresh = this.mode === 'whole' && !!this.look && this.fresh > 0;
    if (!fresh && !this.holds) return;
    const look = (this.look ??= this.squares()), h = this.hall, live = host.view, v = { x: live.x, y: live.y, zoom: live.zoom, w: live.w * live.zoom, h: live.h * live.zoom }, n = dugCols(h), rows = h.rows.length, W = BAY.w * n, H = BAY.h * rows, was = ctx.globalAlpha;
    const soft = (q: number) => { const u = Math.max(0, Math.min(1, q)); return u * u * (3 - 2 * u); };
    const b = fresh ? 0 : this.mode === 'breath' ? this.t / this.breath : 1, home = this.mode === 'fall' ? this.t - FALLS.go - FALLS.hold : 0;
    // `out`: how far back the view is (0: as the stage is framed, 1: all of the hall)
    const out = home > 0 ? 1 - soft(home / (FALLS.back - LET_GO)) : soft((b - FALLS.out[0]) / (FALLS.out[1] - FALLS.out[0]));
    // from one framing to the other round the one point both show in the same place: the scale by equal shares, so it goes evenly
    const z1 = Math.min((v.w * 0.97) / (W + 120), (v.h * 0.9) / (H + 40)), far = { x: h.x0 + W / 2 - v.w / 2 / z1, y: topOf(h, 0) + H / 2 - (v.h > v.w ? 0.4 : 0.5) * v.h / z1 }, z = v.zoom * (z1 / v.zoom) ** out;
    const px = (v.x * v.zoom - far.x * z1) / (v.zoom - z1), py = (v.y * v.zoom - far.y * z1) / (v.zoom - z1), x = px - ((px - v.x) * v.zoom) / z, y = py - ((py - v.y) * v.zoom) / z;
    ctx.save();
    // (this layer comes at the stage's own scale: from here on in the phone's px)
    ctx.scale(1 / v.zoom, 1 / v.zoom);
    if (!fresh) this.drawAll(ctx, host, x, y, z, v.w, v.h, look);
    // the dark there was round his picture lifts as it goes down on the hall; there it lies on each column till that column goes
    if (home < 0.45) {
      // (straight from where it stood to where the hall lies when all of it is in: never a corner of it off the screen)
      const from = look.rect(v.w, v.h), mix = (p: number, q: number) => p + (q - p) * out, at = home > 0 ? [(h.x0 - x) * z, (topOf(h, 0) - y) * z, W * z, H * z] as const : [mix(from.x, (h.x0 - far.x) * z1), mix(from.y, (topOf(h, 0) - far.y) * z1), mix(from.w, W * z1), mix(from.h, H * z1)] as const;
      ctx.globalAlpha = was * look.dim * (this.mode === 'fall' ? 0 : 1 - out); ctx.fillStyle = look.round; ctx.fillRect(0, 0, v.w, v.h);
      ctx.globalAlpha = was;
      // (its top row is the hall's own air: he stands in it)
      const top = at[1] + ((home > 0 ? 1 : out) * at[3]) / rows, clip = (to: CanvasRenderingContext2D, want: (c: number) => boolean) => {
        to.beginPath();
        for (let c = 0; c < n; c++) if (want(c)) to.rect(at[0] + (c * at[2]) / n - (c ? 0 : 2), top, at[2] / n + 0.5 + (c ? 0 : 2) + (c === n - 1 ? 2 : 0), at[1] + at[3] - top + 2);
        to.clip();
      };
      const lie = (want: (c: number) => boolean, alpha: number) => { ctx.save(); ctx.globalAlpha = was * alpha; clip(ctx, want); look.draw(ctx, ...at, out > 0); ctx.restore(); };
      // it settles into the stone; then each column's slabs drop off it, one after another, and leave the white shape he dug
      const settled = 0.7, gone = (c: number) => this.mode === 'fall' && !this.drops.some((d) => d.c === c && d.at > this.now) && this.dug.some((q) => q.x === c);
      // (as the view comes in it gives way to the hall itself, whose corners are square)
      // (faded as one sheet: part over part, each half seen through, goes gray)
      if (home > 0) {
        const cv = (this.sheet ??= document.createElement('canvas')), k = Math.min(2, (ctx.canvas?.width || v.w) / v.w), on = cv.getContext('2d');
        cv.width = Math.max(1, Math.round(v.w * k)); cv.height = Math.max(1, Math.round(v.h * k));
        if (on) { on.scale(k, k); clip(on, gone); look.draw(on, ...at, true); ctx.globalAlpha = was * (1 - home / 0.45); ctx.drawImage(cv, 0, 0, v.w, v.h); }
      }
      else {
        lie((c) => !gone(c), this.mode === 'fall' ? settled : 1 - soft((b - 0.86) / 0.14) * (1 - settled));
        lie(gone, 1);
        if (this.mode === 'fall') { ctx.scale(z, z); ctx.translate(-x, -y); this.drawDrops(ctx, x, y, x + v.w / z, y + v.h / z, false); }
      }
    }
    ctx.restore();
  }
  /** the hall and what is round it, as seen from (x, y) at this scale, on `w` by `hh` of screen */
  private drawAll(ctx: CanvasRenderingContext2D, host: PieceHost, x: number, y: number, z: number, w: number, hh: number, look: PictureLook) {
    const h = this.hall, p = host.player, own = new Set(h.blocks ?? []), x1 = x + w / z, y1 = y + hh / z;
    ctx.save();
    ctx.scale(z, z); ctx.translate(-x, -y);
    ctx.fillStyle = '#d9d9de'; ctx.fillRect(x, y, w / z, hh / z);
    ctx.fillStyle = '#cdcdd3'; for (let q = Math.floor(x / 240) * 240; q < x1; q += 240) ctx.fillRect(q, y, 60, hh / z);
    for (const q of host.platforms) if (!q.broken && !own.has(q.id) && q.type === 'solid' && q.x < x1 && q.x + q.width > x && q.y < y1 && q.y + q.height > y) { ctx.fillStyle = '#74747c'; ctx.fillRect(q.x, q.y, q.width, Math.max(q.height, y1 - q.y)); ctx.fillStyle = '#8e8e97'; ctx.fillRect(q.x, q.y, q.width, 8); }
    const seen = { x, y, w, h: hh, zoom: z }, as: PieceHost = Object.create(host, { view: { value: seen } });
    this.draw(ctx, 'back', as); this.draw(ctx, 'world', as);
    if (look.wall) { const q = look.wall(), m = 14; ctx.fillStyle = '#4c4c54'; ctx.fillRect(q.x - m, q.y - m, q.w + 2 * m, q.h + 2 * m); ctx.fillStyle = '#fffbe8'; ctx.fillRect(q.x - m + 4, q.y - m + 4, q.w + 2 * m - 8, q.h + 2 * m - 8); look.draw(ctx, q.x, q.y, q.w, q.h); }
    // (what stands on it, and what of it is falling)
    if (!this.stage.gray) this.drawThings(ctx, z);
    // (him, on the sill: small as he is out here, never too small to find)
    const s = Math.max(96, 26 / z);
    drawHim(ctx, { x: 0, y: 0, facing: 'right', moving: false, t: this.now, whole: 1, rubbing: false, faint: false, at: { x: p.x, y: p.y - s * 0.44, s } }, MATERIALS.stone);
    ctx.restore();
  }
  /** the thin bays: a crack across each, wider and shaking once he has trodden on it */
  private drawCracks(ctx: CanvasRenderingContext2D) {
    const h = this.hall;
    for (const [c, q] of this.thin) {
      if (q.gone) continue;
      const u = q.t < 0 ? 0 : Math.min(1, q.t / this.breath), X = leftOf(h, c) + (u ? Math.sin(q.t * 60) * 2 * (0.4 + u) : 0), Y = h.y;
      ctx.strokeStyle = GRAY.line; ctx.lineWidth = 3 + 4 * u; ctx.lineJoin = 'round'; ctx.beginPath();
      for (const [at, lean] of [[70, 1], [165, -1], [250, 1]] as const) { ctx.moveTo(X + at, Y); ctx.lineTo(X + at + 16 * lean, Y + 30); ctx.lineTo(X + at - 6 * lean, Y + 62); ctx.lineTo(X + at + 14 * lean, Y + 96 + 40 * u); }
      ctx.stroke();
    }
  }
  /** the low way out, from the door's square on: a stone lintel where it begins, seen once the hall has fallen */
  private drawDoor(ctx: CanvasRenderingContext2D) {
    const h = this.hall, d = h.falls?.door;
    if (!d || h.out === undefined || this.drops.some((q) => q.c >= d.c && q.at > this.now)) return;
    const x = leftOf(h, d.c + 1), y = topOf(h, d.r), n = leftOf(h, dugCols(h));
    if (n > x) { ctx.fillStyle = GRAY.door; ctx.fillRect(x, y, n - x, BAY.h); }
    ctx.fillStyle = GRAY.line; ctx.fillRect(x - 30, y, 60, 18); ctx.fillRect(x - 20, y + 18, 40, 8); // (its lintel alone: a post stood in it like a gate that is shut)
  }
}
export const DUG_HALL_PIECE: PieceKind = { id: 'dugHall', start: (stage: GeneratedStage, host) => (stage.dug ? new DugHallPiece(stage, host.easy) : null) };
