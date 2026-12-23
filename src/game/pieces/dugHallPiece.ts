/**
 * pieces/dugHallPiece — THE HALL HE DUG (dugHall.ts, ENG-W6LIGHTS): as it stands now, drawn, and made to fall. Gray rock where he did not dig, his own claw marks along every
 * side he can hold. A hall that falls (`falls`): his picture stays before him as he left it, all dark round it; his lines crack and it falls out IN THE PICTURE, shaft by shaft, each leaving
 * the white shape he dug; then the picture opens over him, and he stands beside the first of his shafts with the last of it still going down. A thin square goes a breath after his tread with what stands on it. NAMED STAND-INS, code-drawn, for a toy. The holding on is the engine's (dugMove).
 */
import { sound } from '../audio.ts';
import type { PictureLook } from '../pictures/picture.ts';
import { FRAME } from '../pictures/pictureRun.ts';
import { stayAwake } from '../heroClips.ts';
import { drawStand } from '../pictures/digArt.ts';
import { MATERIALS } from '../pictures/materials.ts';
import type { PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Collectible, Platform, PlayerState } from '../types.ts';
import { BAY, colAt, dugBlocks, dugCols, fallen, FALLS, firstShaft, leftOf, rockAt, rowAt, SILL, thinAt, thinOf, topOf, without, type Dug, type DugHall } from '../dugHall.ts';

/** the hall's rock is the picture's own (pictures/materials.ts) */
const GRAY = { rock: MATERIALS.stone.ground, deep: '#6c6c75', line: MATERIALS.stone.edge, mark: 'rgba(240, 240, 243, 0.8)', door: '#e8d59a' } as const;
/** the hollows under the hall, row by row: dark, and darker going down, so a hole is a hole and never sky */
const DEEP = ['#4a4954', '#43424d', '#3c3b46', '#363540', '#302f3a', '#2b2a34', '#26252f', '#22212a'] as const;
/** he is held to this share of his pace while it falls (a hair, not nothing: nothing in the engine divides by it) */
const HELD = 1e-4;
/** he is drawn this big in the stage (px), as the picture draws him: a square of it */
const HIM = 96;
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
  /** his dig as it fell (thin squares there), and the thin ones (thinKey): since he trod on each (s, -1: not yet), gone or not */
  private his: DugHall;
  readonly thin = new Map<number, { t: number; gone: boolean }>();
  /** what falls, as pictures: a square's left and top, since when */
  private readonly drops: Array<{ c: number; x: number; y: number; at: number; /** its foot comes to lie on rock here (its top, px) */ land: number; /** he is on it: it stays whole */ held?: boolean }> = [];
  /** the clock the fall is seen by (PieceHost.t) */
  private now = 0;
  private readonly things: Array<{ c: number; it: Collectible; y0: number; at: number }> = [];
  /** the highest he was since he last stood or held (px), for what a fall costs */
  private high = NaN;
  /** the foot of the view as he last stood or held (px): what lies under it he had not seen */
  private foot = Infinity;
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
  takeSquares(squares: readonly Dug[], look?: PictureLook) { if (this.mode !== 'whole') return; this.give(squares); this.look = look ?? null; this.piece = look?.piece; this.handed = !!look; this.fresh = 0.25; }
  /** his picture itself, just as he left it: it stays up from the moment he is done till it opens over him */
  private look: PictureLook | null = null;
  /** how a square of it looks broken off (it goes on falling out here after the picture has opened) */
  private piece: PictureLook['piece'];
  /** just handed over: it is drawn already, though the breath only begins with the next step (s) */
  private fresh = 0;
  /** handed over by a picture that was up (else it comes up here first, for a hall whose dig is laid with it) */
  private handed = false;
  /** how long all of it takes, here (s): once it has begun */
  private long: number = FALLS.still.first;
  /** when each column goes in the picture: a share of `long` */
  private readonly goes = new Map<number, number>();
  /** and when it did (s, on `t`), and the last jolt of it */
  private readonly went = new Map<number, number>();
  private jolt = -1;
  /** it has fallen, and he has not been down in it yet */
  private above = false;
  /** the hall is his, and the thumb that came down while it fell has not been let go of */
  private brink = false;
  private get breath(): number { return this.easy ? FALLS.breath.easy : FALLS.breath.normal; }
  /** all holds still, and he with it */
  get holds(): boolean { return this.mode === 'breath' || this.mode === 'fall'; }
  /** his thumb does nothing for that long (engine.ts) */
  still(inp: { up: boolean; down: boolean; jumpPressed: boolean; punchPressed: boolean; kickPressed: boolean }, p: PlayerState): number {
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
  private set(rows: readonly string[], out = this.hall.out) { this.hall.rows = rows; this.hall.out = out; this.lay(); if (this.ride) this.ride.slab.broken = false; }
  /** the squares that were rock and are not: they fall as pictures, each from `when` on (null: unseen, gone at once); and what stood on the hall's floor with it, lost: the price of greed */
  private letFall(from: readonly string[], to: readonly string[], when: (c: number, r: number) => number | null) {
    from.forEach((q, r) => [...q].forEach((s, c) => { if (s !== '#' || to[r][c] !== '.') return; const at = when(c, r); if (at === null) return; let k = r + 1; while (k < to.length && to[k][c] === '.') k++; this.drops.push({ c, x: leftOf(this.hall, c), y: topOf(this.hall, r), at, land: topOf(this.hall, k - 1) }); }));
    for (const q of this.things) if (Number.isNaN(q.at) && !q.it.collected && to[1][q.c] === '.') if (this.holds) q.it.collected = true; else q.at = when(q.c, 1) ?? this.now;
  }
  /** what falls, where it is now */
  private falling(now: number) {
    this.now = now;
    if (this.drops.length && this.drops.every((d) => now - d.at > 3)) this.drops.length = 0;
    const h = this.hall;
    for (const q of this.things) if (now > q.at && !q.it.collected) { q.it.y = q.y0 + 750 * (now - q.at) ** 2; if (q.it.y > topOf(h, h.rows.length) || rockAt(h, q.c, rowAt(h, q.it.y + 30))) q.it.collected = true; }
  }

  /** the slab that went with him on it: he rides it till it lands; then it breaks up under him */
  private ride: { slab: Platform; drop: { held?: boolean }; y: number; at: number; land: number } | null = null;
  private mount(c: number, r: number, host: PieceHost) {
    const h = this.hall, id = (h.blocks ?? []).at(-1), slab = this.blocks.length < (h.blocks ?? []).length ? this.stage.platforms.find((q) => q.id === id) : undefined, drop = this.drops.at(-1);
    if (!slab || !drop) return;
    let k = r + 1; while (!rockAt(h, c, k)) k++;
    Object.assign(slab, { x: leftOf(h, c) + 1, y: topOf(h, r), width: BAY.w - 2, height: BAY.h - 2, broken: false });
    drop.held = true;
    this.ride = { slab, drop, y: topOf(h, r), at: host.t, land: topOf(h, k - 1) };
  }
  private rides(host: PieceHost) {
    const q = this.ride;
    if (!q) return;
    const p = host.player, on = p.grounded && Math.abs(p.y - q.slab.y) < 6 && p.x > q.slab.x - 14 && p.x < q.slab.x + q.slab.width + 14, t = host.t - q.at;
    q.slab.y = Math.min(q.land, q.y + 750 * t * t);
    if (on) p.y = q.slab.y;
    if (t < Math.sqrt((q.land - q.y) / 750) + FALLS.breaks) return;
    q.slab.broken = true; q.drop.held = false;
    this.ride = null;
    sound.playCrumble();
  }

  step(dt: number, host: PieceHost) {
    const h = this.hall, p = host.player, f = h.falls;
    this.t += dt;
    this.rides(host);
    this.fresh = Math.max(0, this.fresh - dt);
    this.fallCost(host);
    if (!f) return;
    this.falling(host.t);
    if (this.mode === 'whole') {
      // (his picture is done: that is enough, wherever he stood to dig it. A dig that is laid with the hall waits for his step on the sill)
      if (f.squares && p.grounded && Math.abs(p.y - h.y) < 4 && (this.handed || (p.x > leftOf(h, SILL) + 60 && p.x < leftOf(h, SILL + 1) + 60))) this.begin(host);
      return;
    }
    if (this.holds) {
      host.show();
      if (this.mode === 'breath' && this.t >= this.long * FALLS.crack) this.fall(host);
      // (every shaft that goes in there is heard)
      for (const [c, at] of this.goes) if (this.t >= at * this.long) { this.goes.delete(c); this.went.set(c, this.t); this.jolt = this.t; sound.playCrumble(); }
      // (it opens: out here the first shaft still goes, from its foot up, the last of it before his eyes)
      if (this.mode === 'fall') this.lookDown(host);
      if (this.t < this.long) return;
      this.mode = 'open'; this.look = null; this.brink = true;
    }
    this.lookDown(host);
    // (his thumb came down while it fell, and is down still: that takes him to the edge of his own shaft and no further. Let go of once, or off his feet by a press, it is his again)
    if (this.brink) {
      const c = firstShaft(h), edge = leftOf(h, c) - FALLS.brink;
      if (c < 0 || !host.steer || !p.grounded || Math.abs(p.y - h.y) > 4) this.brink = false;
      else if (p.x > edge) { p.x = edge; p.vx = Math.min(0, p.vx); }
    }
    // the thin squares
    for (const [k, q] of this.thin) {
      if (q.gone) continue;
      const { c, r } = thinAt(h, k);
      if (q.t < 0) { if (p.grounded && Math.abs(p.y - topOf(h, r)) < 4 && p.x > leftOf(h, c) - 14 && p.x < leftOf(h, c + 1) + 14) { q.t = 0; sound.playRockWarn(); } continue; }
      if ((q.t += dt) < this.breath) continue;
      q.gone = true;
      const next = without(this.hall, [k]).rows, on = p.grounded && Math.abs(p.y - topOf(h, r)) < 4 && colAt(h, p.x) === c;
      this.letFall(this.hall.rows, next, () => host.t);
      this.set(next);
      if (on) this.mount(c, r, host);
      host.shake(0.25); sound.playCrumble();
      host.moment?.(DUG_MOMENTS.bay);
    }
  }
  /** no leap of his is blind: near an edge of his own digging and facing out over it, or holding on over a drop, the view sinks till where he would land is in it (as far as he stays in it himself) */
  private lookDown(host: PieceHost) {
    const h = this.hall, p = host.player;
    if (p.grounded && p.y > h.y + 30) this.above = false;
    // (holding a wall or a roof over it, it is what is right under him)
    const holds = !p.grounded && !!p.dugHold, d = p.facing, r = rowAt(h, p.y - (holds ? 20 : 2)), c = holds ? colAt(h, p.x) : colAt(h, p.x - d * 30) + d;
    if ((!p.grounded && !holds) || p.y < h.y - 4 || c < 0 || c >= dugCols(h) || rockAt(h, c, Math.max(r, 1)) || rockAt(h, c, r + 1)) return;
    if (!holds && Math.abs((d > 0 ? leftOf(h, c) : leftOf(h, c + 1)) - p.x) > FALLS.near) return;
    let k = r + 1; while (!rockAt(h, c, k + 1)) k++;
    const see = { x0: p.x - 60, x1: p.x + 60, y0: p.y - 120, y1: topOf(h, k + 1) + 24 };
    // (the first look, before he has ever been down there: drawn back as well, for a hole deeper than the screen)
    if (this.above) host.frame(see); else host.focus(see);
  }
  /** his dig is done, and he stands on the sill: all goes dark but the picture */
  private begin(host: PieceHost) {
    const S = FALLS.still;
    // (the picture's own moment before it was handed over is part of what he waits)
    this.long = (host.shownBefore?.('dug') ? S.after : S.first) * (this.easy ? S.easy : 1) - (this.handed ? FRAME.handed : 0);
    this.look ??= this.squares();
    this.mode = 'breath'; this.t = 0;
    this.goes.clear(); this.went.clear();
    sound.playRockWarn();
    host.moment?.(DUG_MOMENTS.breath);
  }
  /** it goes: in the picture shaft after shaft; out here, unseen, all at once but the first shaft; and he is set down beside that one */
  private fall(host: PieceHost) {
    const h = this.hall, g = fallen(h), cols = new Set(this.dug.filter((q) => q.y > 0).map((q) => q.x)), first = firstShaft(g.hall);
    this.opened = g.opened;
    if (g.opened) host.moment?.(DUG_MOMENTS.opened);
    const all = [...cols].sort((a, b) => a - b);
    all.forEach((c, i) => this.goes.set(c, FALLS.crack + (FALLS.gone - FALLS.crack) * (i / Math.max(1, all.length - 1))));
    // (from its foot up, so that the last of it goes as the window opens on it; what stood on it went in the picture)
    const last = host.t - this.t + this.long * (FALLS.open + (1 - FALLS.open) * FALLS.window) - 0.2;
    this.letFall(h.rows, g.hall.rows, (c, r) => (c === first ? last - (r - 1) * 0.07 : null));
    this.his = g.hall;
    this.hall.rubble = g.hall.rubble;
    this.set(g.hall.rows, g.hall.out);
    // (the bay he is set down on holds: he has not so much as moved)
    for (const k of thinOf(this.hall)) if (k !== first - 1) this.thin.set(k, { t: -1, gone: false });
    host.setDown?.(leftOf(h, first) - FALLS.beside, h.y, 1);
    this.high = NaN;
    this.mode = 'fall'; this.above = true;
    host.moment?.(DUG_MOMENTS.fell);
  }
  /** a fall of more than three rows, inside the hall, costs a heart on Normal: if he could see where he would land as he left. A leap into the unseen costs nothing (the law of the hole) */
  private fallCost(host: PieceHost) {
    const p = host.player, h = this.hall, held = p.grounded || !!p.hanging || !!p.climbing, inside = p.x > h.x0 && p.x < leftOf(h, dugCols(h));
    if (!held) { this.high = Number.isNaN(this.high) ? p.y : Math.min(this.high, p.y); return; }
    const seen = p.y <= this.foot;
    this.foot = host.view.y + host.view.h;
    if (p.grounded && inside && seen && p.y > h.y + 4 && !this.easy && p.y - this.high > FALLS.most) this.hurt = true;
    this.high = NaN;
  }
  hurts(host: PieceHost): PieceHurt | null { if (!this.hurt) return null; this.hurt = false; return { amount: 1, fromX: host.player.x, hold: true }; }
  /** put back: the hall stays as he dug it; its thin bays are whole again, and cracked */
  respawn() {
    this.high = NaN; this.hurt = false; this.drops.length = 0;
    if (this.ride) { this.ride.slab.broken = true; this.ride = null; }
    if (this.mode === 'breath') { this.mode = 'whole'; return; }
    if (this.mode === 'fall') this.mode = 'open';
    if (!this.thin.size) return;
    for (const q of this.thin.values()) { q.t = -1; q.gone = false; }
    this.set(this.his.rows);
  }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const h = this.hall, v = host.view, x0 = v.x - 20, x1 = v.x + v.w / v.zoom + 20, y0 = v.y - 20, y1 = v.y + v.h / v.zoom + 20, n = dugCols(h), foot = topOf(h, h.rows.length), right = leftOf(h, n);
    if (layer === 'screen') { this.drawFall(ctx, host); return; }
    // (a gray toy's backdrop is drawn in 'world', over 'back': its hollows are drawn there too, pieces/grayPiece.ts)
    if (layer === 'world' && this.stage.gray) this.draw(ctx, 'back', host);
    if (x1 < h.x0 || x0 > right) return;
    if (layer === 'back') {
      for (let r = 1; r < h.rows.length; r++) { const y = topOf(h, r); if (y < y1 && y + BAY.h > y0) { ctx.fillStyle = DEEP[Math.min(r, DEEP.length) - 1]; ctx.fillRect(Math.max(h.x0, x0), y, Math.min(right, x1) - Math.max(h.x0, x0), BAY.h + 1); } }
      // (the hall's light falls down his shafts and lies where he would land; bays open side by side let in one light, not stripes of it)
      const lit = (c: number) => c >= 0 && c < n && !rockAt(h, c, 1) && !this.drops.some((d) => d.c === c && d.at > this.now);
      for (let c = 0; c < n; c++) {
        if (leftOf(h, c) > x1 || leftOf(h, c + 1) < x0 || !lit(c)) continue;
        let k = 1; while (!rockAt(h, c, k + 1)) k++;
        const X = leftOf(h, c), foot = topOf(h, k + 1), l = lit(c - 1), r = lit(c + 1);
        ctx.fillStyle = 'rgba(255, 251, 232, 0.045)';
        for (const m of [30, 70, 110]) { const a = l ? 0 : m, b = r ? 0 : m; ctx.fillRect(X + a, h.y, BAY.w - a - b, foot - h.y); }
        ctx.fillStyle = 'rgba(255, 251, 232, 0.5)'; ctx.fillRect(X + (l ? 0 : 50), foot - 9, BAY.w - (l ? 0 : 50) - (r ? 0 : 50), 9);
      }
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
    for (const q of h.rubble ?? []) this.drawRubble(ctx, q);
    this.drawCracks(ctx);
    if (host.t !== this.now) this.falling(host.t);
    // (a gray toy's backdrop lies over the game's own pickups too)
    if (this.stage.gray) for (const { it } of this.things) if (!it.collected) drawStand(ctx, it.type === 'heart' ? 'heart' : 'petal', it.x, it.y, 24, MATERIALS.stone);
    this.drawDrops(ctx, x0, y0, x1, y1);
  }
  /** broken stone of the carving, in a heap: flat on top, where he stands */
  private drawRubble(ctx: CanvasRenderingContext2D, q: Dug) {
    const x = leftOf(this.hall, q.x), y = topOf(this.hall, q.y), W = BAY.w, H = BAY.h, s = (q.x * 5 + q.y * 3) % 4;
    if (this.piece) this.piece(ctx, q, x, y, W, H); else { ctx.fillStyle = GRAY.rock; ctx.fillRect(x, y, W, H); }
    ctx.strokeStyle = GRAY.line; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.beginPath();
    ctx.moveTo(x + 60 + s * 22, y); ctx.lineTo(x + 96 + s * 12, y + 62); ctx.lineTo(x + 40 + s * 10, y + H);
    ctx.moveTo(x + 96 + s * 12, y + 62); ctx.lineTo(x + 214 - s * 9, y + 78); ctx.lineTo(x + 250 - s * 20, y);
    ctx.moveTo(x + 214 - s * 9, y + 78); ctx.lineTo(x + 262, y + H); ctx.moveTo(x, y + 88 - s * 9); ctx.lineTo(x + 70 + s * 11, y + 84);
    ctx.moveTo(x + W, y + 60 + s * 9); ctx.lineTo(x + 232, y + 102);
    ctx.stroke();
  }
  /** the slabs that fall, and the ones that shake before they do */
  private drawDrops(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) {
    for (const d of this.drops) {
      const t = Math.max(0, this.now - d.at), a = d.held ? 1 : Math.max(0, 1 - Math.max(0, t - 0.3) / (FALLS.drop - 0.3)), at = Math.min(d.land, d.y + 750 * t * t) + (t ? 0 : Math.max(0, 1 - (d.at - this.now) / 0.25) * Math.sin(this.now * 70 + d.y) * 3);
      if (a <= 0 || d.x > x1 || d.x + BAY.w < x0 || at > y1 || at + BAY.h < y0) continue;
      const was = ctx.globalAlpha; ctx.globalAlpha = was * a;
      const q = { x: d.c, y: rowAt(this.hall, d.y + 1) };
      if (this.piece && this.dug.some((k) => k.x === q.x && k.y === q.y)) this.piece(ctx, q, d.x, at, BAY.w, BAY.h + 1);
      else { ctx.fillStyle = GRAY.rock; ctx.fillRect(d.x, at, BAY.w, BAY.h + 1); }
      if (t > 0) { ctx.strokeStyle = GRAY.line; ctx.lineWidth = 4; ctx.strokeRect(d.x + 3, at + 3, BAY.w - 6, BAY.h - 6); }
      ctx.globalAlpha = was;
    }
  }
  /** the squares as a picture of their own, for a hall whose dig is laid with it and was never played (a toy's) */
  private squares(): PictureLook {
    const n = dugCols(this.hall), rows = this.hall.rows.length, dug = new Set(this.dug.map((q) => q.y * n + q.x));
    return {
      round: MATERIALS.stone.round,
      rect: (w, h) => { const s = h > w ? Math.min((w * 0.97) / n, 46) : (h * 0.945) / rows; return { x: (w - s * n) / 2, y: h > w ? h * 0.156 : (h - s * rows) / 2, w: s * n, h: s * rows }; },
      draw: (ctx, x, y, w, h) => {
        const a = w / n, b = h / rows;
        for (let r = 0; r < rows; r++) for (let c = 0; c < n; c++) {
          const open = r === 0 || dug.has(r * n + c);
          ctx.fillStyle = open ? MATERIALS.stone.open : GRAY.rock; ctx.fillRect(x + c * a, y + r * b, a + 0.6, b + 0.6);
          if (open && r > 0) { ctx.strokeStyle = GRAY.line; ctx.lineWidth = 2; ctx.strokeRect(x + c * a + 1.5, y + r * b + 1.5, a - 3, b - 3); }
        }
      },
    };
  }
  /**
   * IT FALLS IN THE CARVING (the lead and DIRECT-52, 12-23): the picture is where he dug it and as big, all dark round it, so his shape is the one he knows. What he hollowed
   * turns to cracked stone; then shaft after shaft drops out of it and leaves the white shape, the way out lit at the last. He is rubbed out where he was and drawn again on the
   * top line, by his first shaft, and there the view goes in: the picture grows till that little shaft is the big one, and opens on it, and on him
   */
  private drawFall(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const fresh = this.mode === 'whole' && !!this.look && this.fresh > 0;
    if (!fresh && !this.holds) return;
    const look = (this.look ??= this.squares()), h = this.hall, v = host.view, p = host.player, w = v.w * v.zoom, hh = v.h * v.zoom, L = this.long, t = fresh ? 0 : this.t, was = ctx.globalAlpha, n = dugCols(h);
    const soft = (q: number) => { const u = Math.max(0, Math.min(1, q)); return u * u * (3 - 2 * u); }, crack = soft(t / (L * FALLS.crack)), open = Math.max(0, (t / L - FALLS.open) / (1 - FALLS.open));
    // (from the picture's place to the hall's own, as the stage is framed: square on bay)
    const R0 = look.rect(w, hh), dive = soft(open / FALLS.dive), mix = (q: number, k: number) => q + (k - q) * dive;
    const R = { x: mix(R0.x, (h.x0 - v.x) * v.zoom), y: mix(R0.y, (topOf(h, 0) - v.y) * v.zoom), w: mix(R0.w, n * BAY.w * v.zoom), h: mix(R0.h, h.rows.length * BAY.h * v.zoom) }, a = R.w / n, b = R.h / h.rows.length;
    // (him, on the top line and out there: his middle, and how big)
    const him = { x: mix(R0.x + ((p.x - h.x0) / BAY.w) * (R0.w / n), (p.x - v.x) * v.zoom), y: mix(R0.y + b / 2, (p.y - HIM * 0.44 - v.y) * v.zoom), s: mix(Math.min(R0.w / n, R0.h / h.rows.length), HIM * v.zoom) };
    ctx.save();
    // (this layer comes at the stage's own scale: from here on in the phone's px)
    ctx.scale(1 / v.zoom, 1 / v.zoom);
    if (open > FALLS.window) {
      const r = him.s * 0.7 + soft((open - FALLS.window) / (1 - FALLS.window)) * Math.hypot(Math.max(him.x, w - him.x), Math.max(him.y, hh - him.y));
      ctx.beginPath(); ctx.rect(0, 0, w, hh); ctx.moveTo(him.x + r, him.y); ctx.arc(him.x, him.y, r, 0, Math.PI * 2); ctx.clip('evenodd');
    }
    ctx.globalAlpha = was * (this.handed ? 1 : Math.min(1, t / 0.25));
    ctx.fillStyle = look.round; ctx.fillRect(0, 0, w, hh);
    // (each shaft that goes jolts it)
    const j = this.jolt < 0 ? 0 : Math.max(0, 1 - (t - this.jolt) / 0.22) * Math.min(4, a * 0.09);
    ctx.translate(Math.sin(t * 90) * j, Math.cos(t * 71) * j);
    look.draw(ctx, R.x, R.y, R.w, R.h, { since: (x) => (this.went.has(x) ? t - this.went.get(x)! : -1), wide: a / b });
    const his = this.dug.filter((q) => q.y > 0), top = ctx.globalAlpha;
    for (const q of his) {
      if (this.went.has(q.x)) continue;
      const x = R.x + q.x * a, y = R.y + q.y * b, s = (q.x * 7 + q.y * 5) % 4;
      ctx.globalAlpha = top * crack * 0.5; ctx.fillStyle = GRAY.rock; ctx.fillRect(x, y, a + 0.5, b + 0.5);
      // (the cracks run ahead of the gray: it is a floor that is about to go, not his dig taken back)
      ctx.globalAlpha = top; ctx.strokeStyle = GRAY.line; ctx.lineWidth = Math.max(1.2, a * 0.05); ctx.lineJoin = ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + a * (0.3 + s * 0.1), y + b * 0.12);
      for (const [k, d] of [[0.34, 0.16], [0.56, -0.12], [0.88, 0.1]] as const) if (crack >= k * 0.3) ctx.lineTo(x + a * (0.4 + s * 0.06 + (s % 2 ? d : -d)), y + b * k);
      ctx.stroke();
    }
    // (the way out, lit when the last of it has gone)
    const door = h.falls?.door;
    if (door && this.mode === 'fall' && !this.goes.size) { ctx.globalAlpha = top * soft((t - this.jolt) / 0.2); ctx.fillStyle = GRAY.door; ctx.fillRect(R.x + (door.c + 1) * a, R.y + door.r * b, R.w - (door.c + 1) * a, b); }
    // (the slabs: out of the picture's foot and gone)
    for (const q of his) {
      const at = this.went.get(q.x), u = at === undefined ? 1 : (t - at) / FALLS.slab;
      if (u >= 1) continue;
      ctx.globalAlpha = top * Math.min(1, (1 - u) * 2.5);
      const x = R.x + q.x * a, y = R.y + q.y * b + b * 6 * u * u;
      if (look.piece) look.piece(ctx, q, x + 1, y + 1, a - 2, b - 2); else { ctx.fillStyle = GRAY.rock; ctx.fillRect(x + 1, y + 1, a - 2, b - 2); }
      ctx.strokeStyle = GRAY.line; ctx.lineWidth = Math.max(1.2, a * 0.05); ctx.strokeRect(x + 2, y + 2, a - 4, b - 4);
    }
    // (there is one of him: gone from where he was before he is by his shaft)
    ctx.globalAlpha = top;
    const gone = t / (L * FALLS.crack), back = (t / L - FALLS.crack) / (FALLS.gone - FALLS.crack);
    if (this.mode !== 'fall') { if (gone < 1) { ctx.translate(R.x, R.y); ctx.scale(a, b); look.him?.(ctx, null, 1 - gone, gone > 0); } }
    else if (back > 0.4) { ctx.translate(him.x, him.y); ctx.scale(him.s, him.s); look.him?.(ctx, { x: 0, y: 0 }, Math.min(1, (back - 0.4) / 0.6), back < 1); }
    ctx.restore();
  }
  /** the thin squares: a crack across each, wider and shaking once he has trodden on it */
  private drawCracks(ctx: CanvasRenderingContext2D) {
    const h = this.hall;
    for (const [k, q] of this.thin) {
      if (q.gone) continue;
      const { c, r } = thinAt(h, k), u = q.t < 0 ? 0 : Math.min(1, q.t / this.breath), X = leftOf(h, c) + (u ? Math.sin(q.t * 60) * 2 * (0.4 + u) : 0), Y = topOf(h, r);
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
