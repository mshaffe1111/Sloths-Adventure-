/**
 * pieces/dugHallPiece — THE HALL HE DUG (dugHall.ts, ENG-W6LIGHTS): as it stands now, drawn, and made to fall. Gray rock where he did not dig, his own claw marks along every
 * side he can hold. A hall that falls (`falls`): he steps on the sill, all holds still for a breath while his picture, as he left it, stands before him and grows till it lies on the hall, and
 * it falls out, column by column as the view goes along it; a thin bay cracks, and goes a breath after his tread with what stands on it. NAMED STAND-INS, code-drawn, for a toy. The holding on is the engine's (dugMove).
 */
import { sound } from '../audio.ts';
import type { PictureLook } from '../pictures/picture.ts';
import type { PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Collectible, Platform, PlayerState } from '../types.ts';
import { BAY, dugBlocks, dugCols, fallen, FALLS, leftOf, rockAt, rowAt, SILL, thinOf, topOf, without, type Dug, type DugHall } from '../dugHall.ts';

const GRAY = { rock: '#6d7278', deep: '#565b61', line: '#2b2f33', back: '#a9afb3', mark: 'rgba(214, 220, 222, 0.75)', door: '#e8d59a' } as const;
/** he is held to this share of his pace while it falls (a hair, not nothing: nothing in the engine divides by it) */
const HELD = 1e-4;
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
  /** just handed over: it is drawn already, though the breath only begins with the next step (s) */
  private fresh = 0;
  private get breath(): number { return this.easy ? FALLS.breath.easy : FALLS.breath.normal; }
  /** all holds still, and he with it */
  get holds(): boolean { return this.mode === 'breath' || this.mode === 'fall'; }
  /** his thumb does nothing for that long (engine.ts) */
  still(inp: { up: boolean; down: boolean; jumpPressed: boolean; punchPressed: boolean; kickPressed: boolean }, p: PlayerState): number {
    inp.up = inp.down = inp.jumpPressed = inp.punchPressed = inp.kickPressed = false;
    p.vx = 0;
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
      // (each column goes as the view comes to it, and any past the door's as it stands there)
      this.letFall(h.rows, g.hall.rows, (c) => now + FALLS.go * Math.max(0.12, Math.min(1, (leftOf(h, c) - x0) / Math.max(1, x1 - x0))));
      this.his = g.hall;
      this.set(g.hall.rows, g.hall.out);
      for (const c of thinOf(this.hall)) this.thin.set(c, { t: -1, gone: false });
      this.mode = 'fall';
      host.shake(0.4); sound.playCrumble();
      host.moment?.(DUG_MOMENTS.fell);
      const y = (r: number) => topOf(h, r) + BAY.h / 2, first = Math.min(door.c, ...this.dug.map((q) => q.x).filter((c) => c !== SILL));
      host.travel?.({ path: [[leftOf(h, first) + BAY.w / 2, h.y + 30], [x1, y(door.r)]], go: FALLS.go, hold: FALLS.hold, back: FALLS.back, runs: true });
      return;
    }
    // (the view is home again, or a press brought it home: what still fell has fallen, and he may go)
    if (this.mode === 'fall') { this.mode = 'open'; this.drops.length = 0; for (const q of this.things) if (!Number.isNaN(q.at)) q.it.collected = true; }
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
    if (layer === 'screen') { this.drawPicture(ctx, host); return; }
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
    for (const d of this.drops) {
      const t = Math.max(0, this.now - d.at), a = Math.max(0, 1 - Math.max(0, t - 0.3) / (FALLS.drop - 0.3)), at = d.y + 750 * t * t + (t ? 0 : Math.max(0, 1 - (d.at - this.now) / 0.25) * Math.sin(this.now * 70 + d.y) * 2);
      if (a <= 0 || d.x > x1 || d.x + BAY.w < x0 || at > y1 || at + BAY.h < y0) continue;
      const was = ctx.globalAlpha; ctx.globalAlpha = was * a;
      ctx.fillStyle = GRAY.rock; ctx.fillRect(d.x, at, BAY.w, BAY.h + 1);
      if (t > 0) { ctx.strokeStyle = GRAY.line; ctx.lineWidth = 4; ctx.strokeRect(d.x + 3, at + 3, BAY.w - 6, BAY.h - 6); }
      ctx.globalAlpha = was;
    }
  }
  /** THE PICTURE AND THE PLACE ARE ONE: his picture as he left it, at the size he dug it, square by square; then it grows till every square of it lies on its bay */
  private drawPicture(ctx: CanvasRenderingContext2D, host: PieceHost) {
    if (this.look && (this.mode === 'breath' || (this.mode === 'whole' && this.fresh > 0))) { this.drawHis(ctx, host, this.look); return; }
    if (this.mode !== 'breath') return;
    const h = this.hall, v = host.view, n = dugCols(h), rows = h.rows.length, tall = v.h > v.w, s = tall ? Math.min((v.w * 0.97) / n, 46) : (v.h * 0.945) / rows;
    const e = Math.max(0, Math.min(1, (this.t / this.breath - 0.55) / 0.4)), k = e * e * (3 - 2 * e), mix = (a: number, b: number) => a + (b - a) * k;
    const w = mix(s, BAY.w * v.zoom), d = mix(s, BAY.h * v.zoom), x = mix((v.w - s * n) / 2, (h.x0 - v.x) * v.zoom), y = mix(tall ? v.h * 0.156 : (v.h - s * rows) / 2, (topOf(h, 0) - v.y) * v.zoom), was = ctx.globalAlpha;
    ctx.globalAlpha = was * Math.min(1, this.t / 0.15);
    const dug = new Set(this.dug.map((q) => q.y * n + q.x));
    for (let r = 0; r < rows; r++) for (let c = 0; c < n; c++) {
      if (r === 0 && k > 0) continue;
      const open = r === 0 || dug.has(r * n + c);
      ctx.fillStyle = open ? GRAY.back : GRAY.rock;
      ctx.fillRect(x + c * w, y + r * d, w + 0.6, d + 0.6);
      if (open && r > 0) { ctx.strokeStyle = GRAY.line; ctx.lineWidth = 2; ctx.strokeRect(x + c * w + 1.5, y + r * d + 1.5, w - 3, d - 3); }
    }
    // (what stands on the hall stands on its top line)
    if (k === 0) h.falls!.stands?.forEach((what, c) => { if (what) { ctx.fillStyle = what === 'heart' ? '#d8323c' : '#d9688c'; ctx.beginPath(); ctx.arc(x + (c + 0.5) * w, y + d * 0.6, s * 0.2, 0, 7); ctx.fill(); ctx.strokeStyle = GRAY.line; ctx.lineWidth = 2; ctx.stroke(); } });
    if (k === 0) { ctx.strokeStyle = GRAY.line; ctx.lineWidth = 3; ctx.strokeRect(x, y, s * n, s * rows); }
    ctx.globalAlpha = was;
  }
  /** his own carving, where it stood: it holds a moment, then every square of it goes out to its bay, and the dark round it lifts. (Row 0 is the hall's own air.) */
  private drawHis(ctx: CanvasRenderingContext2D, host: PieceHost, look: PictureLook) {
    const h = this.hall, v = host.view, n = dugCols(h), rows = h.rows.length, from = look.rect(v.w, v.h), was = ctx.globalAlpha, t = this.mode === 'breath' ? this.t / this.breath : 0;
    const e = Math.max(0, Math.min(1, (t - 0.25) / 0.65)), k = e * e * (3 - 2 * e), mix = (a: number, b: number) => a + (b - a) * k;
    ctx.globalAlpha = was * look.dim * (1 - k); ctx.fillStyle = look.round; ctx.fillRect(0, 0, v.w, v.h);
    // (come to lie on it, it goes into the stone: the hall is about to do the same)
    ctx.globalAlpha = was * (1 - Math.max(0, (t - 0.88) / 0.12) * 0.55);
    look.draw(ctx, mix(from.x, (h.x0 - v.x) * v.zoom), mix(from.y, (topOf(h, 0) - v.y) * v.zoom), mix(from.w, BAY.w * n * v.zoom), mix(from.h, BAY.h * rows * v.zoom));
    ctx.globalAlpha = was;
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
