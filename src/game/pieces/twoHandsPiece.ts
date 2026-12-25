/**
 * pieces/twoHandsPiece — A THING IN EACH HAND (twoHands.ts; World 9; ENG-W5D): what lies about, what he carries, the shapes in the dust and the doors they work. NAMED STAND-INS, code-drawn, for a
 * gray toy. Each thing is known by its SHAPE, never by a colour.
 */
import { sound } from '../audio.ts';
import { HANDS2, TwoHands, type HandsEvent, type HoardRow, type ThingKind } from '../twoHands.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';

const C = { iron: '#17171c', bar: '#c3c3cf', dust: '#8d8a86', hole: '#3a3a42', lid: '#b9bcc9', stick: '#a58f78', sock: '#d9d2c4', rim: '#26262c', lit: '#fff6dc', cord: '#17171c' };

/** a thing, standing on (0, 0), about 34 high; `one`: all of it in this one colour (its shape in the dust) */
export function drawThing(ctx: CanvasRenderingContext2D, kind: ThingKind, one?: string) {
  ctx.lineCap = ctx.lineJoin = 'round';
  const part = (make: () => void, c: string, w = 3) => { ctx.beginPath(); make(); ctx.strokeStyle = one ?? C.rim; ctx.lineWidth = one ? 1 : w; ctx.fillStyle = one ?? c; ctx.fill(); ctx.stroke(); };
  if (kind === 'lid') {
    part(() => ctx.arc(0, -15, 15, 0, 7), C.lid);
    part(() => ctx.arc(0, -15, 5, 0, 7), one ?? '#6d7080');
  } else if (kind === 'stick') {
    part(() => { ctx.moveTo(-15, -2); ctx.lineTo(-10, 0); ctx.lineTo(15, -33); ctx.lineTo(9, -36); ctx.closePath(); }, C.stick);
    part(() => { ctx.moveTo(0, -18); ctx.lineTo(-8, -25); ctx.lineTo(-5, -28); ctx.lineTo(4, -22); ctx.closePath(); }, C.stick);
  } else {
    part(() => { ctx.moveTo(-9, -36); ctx.lineTo(5, -36); ctx.lineTo(5, -14); ctx.quadraticCurveTo(18, -12, 18, -5); ctx.quadraticCurveTo(18, 0, 11, 0); ctx.lineTo(-3, 0); ctx.quadraticCurveTo(-10, -1, -9, -10); ctx.closePath(); }, C.sock);
    if (!one) { ctx.strokeStyle = '#6c6a75'; ctx.lineWidth = 3; for (const y of [-29, -22]) { ctx.beginPath(); ctx.moveTo(-8, y); ctx.lineTo(4, y); ctx.stroke(); } }
  }
}

export class TwoHandsPiece implements StagePiece {
  readonly kind = 'twoHands';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly it: TwoHands;
  /** how far up each door is (0..1) */
  readonly up: number[];
  private readonly glow: number[];
  private plats: Platform[] = [];
  /** the way he last went, for the hand on a vine */
  private open = 0;
  readonly told: Array<{ t: number; what: string; n?: number }> = [];

  constructor(readonly row: HoardRow, private readonly ids: readonly number[], private readonly floors: readonly Platform[]) {
    // (loose boards over a shaft let a thing through, not him)
    const own = new Set(ids);
    this.it = new TwoHands(row, (x, y) => floors.reduce((a, q) => (own.has(q.id) || q.broken || q.height <= 16 || x < q.x || x > q.x + q.width || q.y < y || q.y >= a ? a : q.y), Infinity), (x, to, y) => floors.reduce((a, q) => {
      // (stone as tall as a wall, and a door that is not all the way up)
      if (q.broken || (q.height < 50 && !own.has(q.id)) || y <= q.y || y >= q.y + q.height) return a;
      if (x <= q.x && a > q.x - 14) return Math.max(x, q.x - 14);
      return x >= q.x + q.width && a < q.x + q.width + 14 ? Math.min(x, q.x + q.width + 14) : a;
    }, to));
    this.up = row.doors.map(() => 0);
    this.glow = row.shapes.map(() => 0);
  }
  private him(host: PieceHost) { const p = host.player; return { x: p.x, y: p.y, facing: p.facing, climbing: !!p.climbing }; }
  private tell(e: HandsEvent) {
    this.told.push({ t: this.it.t, what: e.what, n: 'thing' in e ? e.thing : e.door });
    if (e.what === 'takes' || e.what === 'out') sound.playPuzzle('pick');
    else if (e.what === 'puts' || e.what === 'throws') { this.open = 0.35; sound.playPuzzle('throw'); }
    else if (e.what === 'lands') sound.playPuzzle('drop');
    else if (e.what === 'fits') { this.glow[this.it.things[e.thing].shape] = 1; sound.playPuzzle('snap'); }
    else if (e.what === 'lost') sound.playPuzzle('lost');
    else if (e.what === 'home') sound.playPuzzle('pop');
    else sound.playPuzzle('gate');
  }
  tap(host: PieceHost): boolean {
    const e = this.it.tap(this.him(host));
    if (!e) return false;
    e.forEach((q) => this.tell(q));
    return true;
  }
  step(dt: number, host: PieceHost) {
    if (!this.plats.length || !host.platforms.includes(this.plats[0])) this.plats = this.ids.map((id) => host.platforms.find((q) => q.id === id)!);
    this.open = Math.max(0, this.open - dt);
    for (let k = 0; k < this.glow.length; k++) this.glow[k] = Math.max(0, this.glow[k] - dt * 1.4);
    for (const e of this.it.step(dt, this.him(host))) this.tell(e);
    const p = host.player, B = this.row.sees;
    // (sideways the usual view is lower than two rooms are high; upright it holds them as it is)
    if (B && host.view.w > host.view.h) host.frame({ ...B, still: 'both', wide: 1.16 });
    this.row.doors.forEach((d, k) => {
      const q = this.plats[k], open = this.it.open(k), under = Math.abs(p.x - d.x) < HANDS2.door / 2 + 26 && p.y > d.top && p.y < d.floor + 8;
      this.up[k] = open ? Math.min(1, this.up[k] + dt / HANDS2.moves) : under ? this.up[k] : Math.max(0, this.up[k] - dt / HANDS2.moves);
      q.broken = this.up[k] >= 1;
      q.height = Math.max(1, (d.floor - d.top) * (1 - this.up[k]));
    });
  }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    ctx.save();
    if (layer === 'world') this.room(ctx); else this.hands(ctx, host);
    ctx.restore();
  }
  private at(ctx: CanvasRenderingContext2D, kind: ThingKind, x: number, y: number, o: { one?: string; turn?: number; k?: number } = {}) {
    ctx.save(); ctx.translate(x, y); if (o.turn) { ctx.translate(0, -16); ctx.rotate(o.turn); ctx.translate(0, 16); } if (o.k) ctx.scale(o.k, o.k);
    drawThing(ctx, kind, o.one);
    ctx.restore();
  }
  private room(ctx: CanvasRenderingContext2D) {
    const it = this.it, R = this.row;
    for (const c of R.cracks ?? []) { ctx.fillStyle = C.iron; ctx.beginPath(); ctx.moveTo(c.x0, c.floor); ctx.lineTo(c.x1, c.floor); ctx.lineTo(c.x1 - 7, c.floor + 26); ctx.lineTo(c.x0 + 5, c.floor + 26); ctx.closePath(); ctx.fill(); }
    R.doors.forEach((d, k) => {
      // (a cord from each shape to its door)
      ctx.strokeStyle = it.open(k) ? C.lit : C.cord; ctx.lineWidth = 3;
      for (const n of d.by) { const s = R.shapes[n]; ctx.beginPath(); ctx.moveTo(s.x, s.floor - 58); ctx.lineTo(s.x, d.top + 8); ctx.lineTo(d.x, d.top + 8); ctx.stroke(); }
      const h = (d.floor - d.top) * (1 - this.up[k]), w = HANDS2.door;
      if (h < 2) return;
      ctx.fillStyle = C.iron; ctx.fillRect(d.x - w / 2, d.top, w, h);
      ctx.fillStyle = C.bar; for (const x of [-6, 0, 6]) ctx.fillRect(d.x + x - 1.5, d.top, 3, Math.max(0, h - 5));
      ctx.fillRect(d.x - w / 2, d.top + h - 6, w, 4);
    });
    // THE SHAPES: a dusty slab against the wall, and the place where the thing always lay
    R.shapes.forEach((s, k) => {
      const inIt = it.filled(k);
      ctx.fillStyle = C.iron; ctx.beginPath(); ctx.roundRect(s.x - 28, s.floor - 58, 56, 58, 7); ctx.fill();
      ctx.fillStyle = C.dust; ctx.beginPath(); ctx.roundRect(s.x - 25, s.floor - 55, 50, 52, 5); ctx.fill();
      this.at(ctx, s.kind, s.x, s.floor - 11, { one: C.hole });
      if (inIt >= 0) this.at(ctx, s.kind, s.x, s.floor - 11);
      if (this.glow[k] > 0) { ctx.globalAlpha = this.glow[k]; ctx.strokeStyle = C.lit; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(s.x - 28, s.floor - 58, 56, 58, 7); ctx.stroke(); ctx.globalAlpha = 1; }
    });
    for (const q of it.things) if (q.is === 'lies' || q.is === 'falls') this.at(ctx, q.kind, q.x, q.y, { turn: q.is === 'falls' ? q.vy * 0.004 : 0 });
  }
  /** one in each hand: before him the last he took, behind him the other; on a vine the one hangs from his free hand */
  private hands(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const p = host.player, it = this.it, bob = p.grounded && Math.abs(p.vx) > 20 ? Math.sin(host.t * 18) * 2.5 : 0;
    it.held.forEach((i, n) => { const side = p.climbing ? -p.facing : n ? p.facing : -p.facing; this.at(ctx, it.things[i].kind, p.x + side * (p.climbing ? 24 : 25), p.y - 14 + (n ? bob : -bob), { k: 0.92, turn: side * 0.12 }); });
  }
}
export const TWO_HANDS_PIECE: PieceKind = { id: 'twoHands', start: (stage, host) => (stage.hoard ? new TwoHandsPiece(stage.hoard.row, stage.hoard.doors, host.platforms) : null) };
