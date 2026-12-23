/**
 * pieces/dugHallPiece — THE HALL HE DUG (dugHall.ts, ENG-W6LIGHTS): as it stands now, drawn, and made to fall. Gray rock where he did not dig, his own claw marks along every
 * side he can hold. A hall that falls (`falls`): he steps on the sill, all holds still for a breath while his picture, as he left it, stands before him and grows till it lies on the hall, and
 * it falls out, column by column as the view goes along it; a thin bay cracks, and goes a breath after his tread with what stands on it. NAMED STAND-INS, code-drawn, for a toy. The holding on is the engine's (dugMove).
 */
import { sound } from '../audio.ts';
import type { PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Collectible, Platform, PlayerState } from '../types.ts';
import { FRAME, pictureRect, type PictureRun } from '../pictures/pictureRun.ts';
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
  /** the view's way along the hall, till it sets off */
  private leave: { at: number; row: Parameters<NonNullable<PieceHost['travel']>>[0] } | null = null;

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
  /** the picture he played in here, as he left it on the screen: it is what grows onto the hall */
  private pic: PictureRun | null = null;
  /** he is done with it, on the sill: his squares, and the breath goes on from the moment his picture stood still */
  take(run: PictureRun) {
    if (this.mode !== 'whole' || !this.hall.falls) return;
    this.give(run.game.squares);
    this.pic = run; this.mode = 'breath'; this.t = FRAME.hold; this.said = false;
  }
  private said = true;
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
  private letFall(from: readonly string[], to: readonly string[], when: (c: number, r: number) => number) {
    from.forEach((q, r) => [...q].forEach((s, c) => { if (s === '#' && to[r][c] === '.') this.drops.push({ c, x: leftOf(this.hall, c), y: topOf(this.hall, r), at: when(c, r) }); }));
    for (const q of this.things) if (Number.isNaN(q.at) && !q.it.collected && to[1][q.c] === '.') q.at = when(q.c, 0);
  }
  /** what falls, where it is now */
  private falling(now: number) {
    this.now = now;
    for (let k = this.drops.length; k--; ) if (now - this.drops[k].at > 3) this.drops.splice(k, 1);
    const h = this.hall;
    for (const q of this.things) if (now > q.at && !q.it.collected) { q.it.y = q.y0 + 750 * (now - q.at) ** 2; if (q.it.y > topOf(h, h.rows.length) || rockAt(h, q.c, rowAt(h, q.it.y + 30))) q.it.collected = true; }
  }

  step(dt: number, host: PieceHost) {
    const h = this.hall, p = host.player, f = h.falls;
    this.t += dt;
    this.fallCost(host);
    if (!f) return;
    const seen = this.now;
    this.falling(host.t);
    if (this.mode === 'whole') {
      if (f.squares && p.grounded && Math.abs(p.y - h.y) < 4 && p.x > leftOf(h, SILL) + 60 && p.x < leftOf(h, SILL + 1) + 60) { this.mode = 'breath'; this.t = 0; host.moment?.(DUG_MOMENTS.breath); }
      return;
    }
    if (this.mode === 'breath') {
      if (!this.said) { this.said = true; host.moment?.(DUG_MOMENTS.breath); }
      host.show();
      if (this.t < this.breath) return;
      const g = fallen(h), x0 = p.x, door = f.door, x1 = leftOf(h, door.c) + BAY.w / 2, now = host.t;
      this.opened = g.opened;
      if (g.opened) host.moment?.(DUG_MOMENTS.opened);
      // (what is next to him first, then each column a little before the view stands on it, any past the door's as it stands there; and of what is next to him the highest square last, as the view is home)
      const all = [...g.hall.rows].flatMap((q, r) => [...q].flatMap((v, c) => (v === '.' && h.rows[r][c] === '#' ? [{ c, r }] : []))), by = Math.max(SILL + 1, Math.min(...all.map((q) => q.c))), next = all.filter((q) => q.c <= by), last = next.length > 1 ? next[0] : null, F = FALLS;
      this.letFall(h.rows, g.hall.rows, (c, r) => now + (last && last.c === c && (last.r === r || r === 0) ? F.near + F.go + F.hold + F.back * 0.6 : c <= by ? 0 : Math.max(F.near, F.near + F.go * Math.min(1, (leftOf(h, c) - x0) / Math.max(1, x1 - x0)) - F.ahead)));
      this.his = g.hall;
      this.set(g.hall.rows, g.hall.out);
      for (const c of thinOf(this.hall)) this.thin.set(c, { t: -1, gone: false });
      this.mode = 'fall';
      host.shake(0.4); sound.playCrumble();
      host.moment?.(DUG_MOMENTS.fell);
      const y = (r: number) => topOf(h, r) + BAY.h / 2, first = Math.min(door.c, ...this.dug.map((q) => q.x).filter((c) => c !== SILL));
      this.leave = { at: now + F.near, row: { path: [[leftOf(h, first) + BAY.w / 2, h.y + 30], [x1, y(door.r)]], go: F.go, hold: F.hold, back: F.back, runs: true } };
      return;
    }
    if (this.mode === 'fall') {
      if (this.leave) { host.show(); if (host.t >= this.leave.at) { const row = this.leave.row; this.leave = null; host.travel?.(row); } return; }
      // (the view is home again, or a press brought it home: he may go, and what still hung falls now. The clock he sees by ran on under the look and is back: what falls goes back with it)
      this.mode = 'open';
      const ran = Math.max(0, seen - host.t);
      for (const q of [...this.drops, ...this.things]) q.at = Math.min(q.at - ran, host.t);
      this.falling(host.t);
    }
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
    this.leave = null;
    if (!this.thin.size) return;
    for (const q of this.thin.values()) { q.t = -1; q.gone = false; }
    this.set(this.his.rows);
  }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const h = this.hall, v = host.view, x0 = v.x - 20, x1 = v.x + v.w / v.zoom + 20, y0 = v.y - 20, y1 = v.y + v.h / v.zoom + 20, n = dugCols(h), foot = topOf(h, h.rows.length), right = leftOf(h, n);
    if (layer === 'screen') { this.drawPicture(ctx, host); return; }
    if (x1 < h.x0 || x0 > right) return;
    // (a gray toy's flat ground is drawn over the far layer: there the hall's own back is drawn with its rock)
    if ((layer === 'back') === !this.stage.gray) {
      ctx.fillStyle = GRAY.back; ctx.fillRect(Math.max(h.x0, x0), Math.max(h.y, y0), Math.min(right, x1) - Math.max(h.x0, x0), Math.max(0, Math.min(foot, y1) - Math.max(h.y, y0)));
      this.drawDoor(ctx);
    }
    if (layer === 'back') return;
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
    // (a gray toy has no painted petal or heart: their stand-ins)
    if (this.stage.gray) for (const q of this.things) if (!q.it.collected) { ctx.fillStyle = q.it.type === 'heart' ? '#d8323c' : '#d9688c'; ctx.strokeStyle = GRAY.line; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(q.it.x, q.it.y, 14, 0, 7); ctx.fill(); ctx.stroke(); }
    if (host.t !== this.now) this.falling(host.t);
    for (const d of this.drops) {
      const t = Math.max(0, this.now - d.at), a = Math.max(0, 1 - Math.max(0, t - 0.3) / (FALLS.drop - 0.3)), at = d.y + 750 * t * t + (t ? 0 : Math.max(0, 1 - (d.at - this.now) / 0.25) * Math.sin(this.now * 70 + d.y) * 2);
      if (a <= 0 || d.x > x1 || d.x + BAY.w < x0 || at > y1 || at + BAY.h < y0) continue;
      const was = ctx.globalAlpha; ctx.globalAlpha = was * a;
      ctx.fillStyle = GRAY.rock; ctx.fillRect(d.x, at, BAY.w, BAY.h + 1);
      ctx.strokeStyle = GRAY.line; ctx.lineWidth = 4; ctx.strokeRect(d.x + 3, at + 3, BAY.w - 6, BAY.h - 6); // (his picture lies on it, square by square, till it goes)
      ctx.globalAlpha = was;
    }
  }
  /** THE PICTURE AND THE PLACE ARE ONE: his picture as he left it, at the size he dug it, square by square; then it grows till every square of it lies on its bay */
  private drawPicture(ctx: CanvasRenderingContext2D, host: PieceHost) {
    if (this.mode !== 'breath') return;
    const h = this.hall, v = host.view, n = dugCols(h), rows = h.rows.length, tall = v.h > v.w, run = this.pic, at = run && pictureRect(n, rows, v.w, v.h, !this.stage.gray), s = at ? at.cell : tall ? Math.min((v.w * 0.97) / n, 46) : (v.h * 0.945) / rows;
    // (ONE THING GROWING: its size goes up by the same share each moment, about one point that stays where it is, so no side of it runs ahead; and what is its own alone, the frame, the air
    //  over it, goes out along the way: at the end his squares lie on the rock as lines, and fall from there)
    const G = FALLS.grow, from = run ? FRAME.hold / this.breath : G.from, e = Math.max(0, Math.min(1, (this.t / this.breath - from) / (G.from + G.over - from))), k = e * e * (3 - 2 * e), W = BAY.w * v.zoom, D = BAY.h * v.zoom, w = s * (W / s) ** k, d = s * (D / s) ** k;
    const part = (a: number, b: number, now: number, from: number, to: number) => a + (b - a) * (Math.abs(to - from) < 1 ? k : (now - from) / (to - from));
    const x = part(at ? at.x : (v.w - s * n) / 2, (h.x0 - v.x) * v.zoom, w, s, W), y = part(at ? at.y : tall ? v.h * 0.156 : (v.h - s * rows) / 2, (topOf(h, 0) - v.y) * v.zoom, d, s, D), was = ctx.globalAlpha, a = was * Math.min(1, this.t / 0.15);
    const air = a * Math.max(0, 1 - k * 1.6), lie = a * Math.min(1, (1 - k) * 3);
    if (run) { ctx.globalAlpha = was * Math.max(0, 1 - k * 1.6); ctx.fillStyle = run.material.round; ctx.fillRect(0, 0, v.w, v.h); }
    const dug = new Set(this.dug.map((q) => q.y * n + q.x));
    for (let r = 0; r < rows; r++) for (let c = 0; c < n; c++) {
      const open = r === 0 || dug.has(r * n + c);
      if (r === 0) { if (run) continue; ctx.globalAlpha = air; ctx.fillStyle = GRAY.back; ctx.fillRect(x + c * w, y, w + 0.6, d + 0.6); continue; }
      ctx.globalAlpha = a; ctx.fillStyle = GRAY.rock; ctx.fillRect(x + c * w, y + r * d, w + 0.6, d + 0.6);
      if (!open) continue;
      if (!run) { ctx.globalAlpha = lie; ctx.fillStyle = GRAY.back; ctx.fillRect(x + c * w, y + r * d, w + 0.6, d + 0.6); }
      ctx.globalAlpha = a; ctx.strokeStyle = GRAY.line; ctx.lineWidth = 2 + 2 * k * v.zoom; ctx.strokeRect(x + c * w + 1.5, y + r * d + 1.5, w - 3, d - 3);
    }
    // (the air over it goes out first: he and the wall it hung on are there behind it; what he dug lies on till it is the rock's)
    if (run) for (const [alpha, from, tall] of [[air, 0, d], [lie, d, d * (rows - 1)]] as const) if (alpha > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x - w, y + from, w * (n + 2), tall); ctx.clip(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.scale(w / s, d / s); run.game.draw(ctx, s, run.material); ctx.restore(); }
    // (what stands on the hall stands on its top line, and grows with it to where it is)
    ctx.globalAlpha = run ? a * Math.min(1, k * 4) : a;
    h.falls!.stands?.forEach((what, c) => { if (what) { ctx.fillStyle = what === 'heart' ? '#d8323c' : '#d9688c'; ctx.beginPath(); ctx.arc(x + (c + 0.5) * w, y + d * (0.6 + 0.157 * k), s * 0.2 + (14 * v.zoom - s * 0.2) * k, 0, 7); ctx.fill(); ctx.strokeStyle = GRAY.line; ctx.lineWidth = 2; ctx.stroke(); } });
    ctx.globalAlpha = run ? air * Math.min(1, k * 4) : air; ctx.strokeStyle = GRAY.line; ctx.lineWidth = 3; ctx.strokeRect(x, y, w * n, d * rows);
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
