/**
 * pieces/visitPiece — SOMEBODY WHO KNOCKS (visit.ts; World 9's 9-9, its last room; ENG-W5D): the twig under its glass, the table for two (no cups), the page, the door with no lock, and the one in the sock who
 * has come along. NAMED STAND-INS, code-drawn, for a gray toy.
 */
import { FONT_UI } from '../fonts.ts';
import { sound } from '../audio.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';
import { Visit, VISIT, VISIT_SAYS, type VisitEvent, type VisitRow } from '../visit.ts';
import { drawThing } from './twoHandsPiece.ts';
import { hoardPainted, paintDoor99, paintEyes99, paintLampLight, paintOuter, paintOutside, paintRoom99, paintRoomBeam, paintSpill } from '../hoardPaint.ts'; // (ART-W6: in paint)

const C = { iron: '#17171c', dark: '#3a3a42', stone: '#8d8a86', wood: '#6f6a70', pale: '#c3c3cf', paper: '#efe9da', ink: '#8a857c', leaf: '#7fae6a', light: '#fff1cf', glass: 'rgba(215, 226, 240, 0.28)' };
type G = CanvasRenderingContext2D;

export class VisitPiece implements StagePiece {
  readonly kind = 'visit';
  readonly layers: readonly PieceLayer[] = ['wall', 'world', 'front'];
  readonly it: Visit;
  private readonly ev: VisitEvent[] = [];
  private said = 0;
  private jolt = 0;
  private fallT = -1;
  constructor(readonly row: VisitRow, private readonly id: number) { this.it = new Visit(row); }
  private him(host: PieceHost) { const p = host.player; return { x: p.x, y: p.y, facing: p.facing, grounded: p.grounded }; }
  private hear() {
    for (const e of this.ev) {
      if (e === 'page' || e === 'in') sound.playPuzzle('wrap');
      else if (e === 'takes') sound.playPuzzle('pick');
      else if (e === 'puts') sound.playPuzzle('drop');
      else if (e === 'knocks') { this.jolt = 0.4; sound.playKnock(); }
      else if (e === 'thud') { this.jolt = 0.16; sound.playStep(); }
      else if (e === 'hops') sound.playStep();
      else if (e === 'speech') { this.jolt = 0.9; this.fallT = 0; sound.playRockFalls(); }
      else if (e === 'opens') sound.playStoneDoor();
      else if (e === 'hand') sound.playPuzzle('pick');
    }
    this.ev.length = 0;
  }
  tapSlides(host: PieceHost) { return this.it.taps(this.him(host)); }
  /** (going up to the door for his knock: his thumb does nothing for that breath) */
  holdsHim() { return this.it.auto >= 0; }
  /** the way out does not call him ("Touch the door!") while it is shut: the word stood behind the door's wall, a yellow T at its edge (SCOUT-W7) */
  exitWaits() { return this.it.opened < 1; }
  /** the general words are false in this level: what is said in it are its own (StagePiece.ownWords) */
  readonly ownWords = true;
  tap(host: PieceHost): boolean { const mine = this.it.tap(this.him(host), this.ev); this.hear(); return mine; }
  step(dt: number, host: PieceHost) {
    const it = this.it, D = this.row.door, was = it.opened;
    it.step(dt, this.him(host), this.ev);
    if (it.auto >= 0) { const p = host.player, far = D.x - p.x - VISIT.knocks; p.facing = 1; p.vx = far > 4 ? Math.min(210, 60 + far * 4) : 0; }
    if (this.ev.includes('knocks')) { host.fist?.(); for (const k of ['gives', 'now'] as const) host.helped?.(`visit:${k}`); }
    if (this.ev.includes('in')) host.helped?.('visit:gives');
    for (const k of ['gives', 'now'] as const) if (this.ev.includes(k)) host.help?.(VISIT_SAYS[k], { key: `visit:${k}`, about: `visit:${k}`, now: true });
    if (this.ev.includes('speech')) host.shake(0.35);
    this.hear();
    this.jolt = Math.max(0, this.jolt - dt); if (this.fallT >= 0) this.fallT += dt;
    // (the speech behind the door, till he knocks: a very low word, and a word)
    if (it.page !== 'no' && it.knocked < 0 && (this.said -= dt) <= 0) { this.said = 1.7; sound.playStoneWord(); }
    if (it.opened !== was || it.opened >= 1) { const q = host.platforms.find((k) => k.id === this.id) as Platform | undefined; if (q) { q.broken = it.opened >= 0.7; } }
    void D;
  }
  /** the wall to the left of his room: its beam rests there */
  private wall: number | null = null;
  draw(ctx: G, layer: PieceLayer, host: PieceHost) {
    if (layer === 'wall') { if (!hoardPainted()) return; const R = this.row, v = host.view; if (this.wall === null) { const L = host.platforms.filter((q) => q.width <= 30 && q.x < R.twig && q.x > R.twig - 900 && q.y < R.floor - 310 && q.y + q.height > R.floor - 270).map((q) => q.x + q.width / 2); this.wall = L.length ? Math.max(...L) : R.twig - 400; } if (R.door.x > v.x && this.wall < v.x + v.w) paintRoomBeam(ctx, this.wall, R.door.x, R.floor, v.x, v.x + v.w); if (R.table - 236 < v.x + v.w && R.table > v.x) paintLampLight(ctx, R.table - 100, R.floor, v.y); if (R.door.x < v.x + v.w) paintOuter(ctx, R.door.x + 11, R.floor, v, true); if (this.it.opened > 0) paintOutside(ctx, R.door.x + 4, R.floor, v); return; }
    ctx.save(); ctx.lineCap = ctx.lineJoin = 'round';
    if (layer === 'world') this.room(ctx); else this.front(ctx, host);
    ctx.restore();
  }
  private line(g: G, pts: ReadonlyArray<readonly [number, number]>, c: string, w: number) { g.strokeStyle = C.iron; g.lineWidth = w + 5; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
  /** a chair: its middle, how wide, its seat's height, its back's, which way it looks */
  private chair(g: G, x: number, w: number, seat: number, back: number, way: 1 | -1) { const f = this.row.floor; this.line(g, [[x - (way * w) / 2, f - back], [x - (way * w) / 2, f - 3]], C.wood, w * 0.14); this.line(g, [[x - (way * w) / 2, f - seat], [x + (way * w) / 2, f - seat], [x + (way * w) / 2, f - 3]], C.wood, w * 0.14); }
  private room(g: G) {
    const R = this.row, f = R.floor, it = this.it, paint = hoardPainted();
    if (paint) { paintRoom99(g, 'relic', R.twig, f); paintRoom99(g, 'big', R.table + 150, f, -1); paintRoom99(g, 'chair', R.table - 106, f); paintRoom99(g, 'table', R.table, f); }
    else {
    // the twig with its one green leaf, on a cushion, under a glass
    { const x = R.twig; g.fillStyle = C.iron; g.fillRect(x - 26, f - 46, 52, 46); g.fillStyle = C.stone; g.fillRect(x - 23, f - 43, 46, 43); g.fillStyle = C.iron; g.beginPath(); g.ellipse(x, f - 50, 27, 10, 0, 0, 7); g.fill(); g.fillStyle = C.pale; g.beginPath(); g.ellipse(x, f - 51, 24, 7.5, 0, 0, 7); g.fill();
      this.line(g, [[x - 13, f - 56], [x + 12, f - 68]], C.wood, 3.5); g.fillStyle = C.iron; g.beginPath(); g.ellipse(x + 8, f - 76, 9, 5.5, -0.7, 0, 7); g.fill(); g.fillStyle = C.leaf; g.beginPath(); g.ellipse(x + 8, f - 76, 7, 3.8, -0.7, 0, 7); g.fill();
      g.fillStyle = C.glass; g.strokeStyle = C.pale; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 24, f - 52); g.lineTo(x - 24, f - 84); g.arc(x, f - 84, 24, Math.PI, 0); g.lineTo(x + 24, f - 52); g.closePath(); g.fill(); g.stroke(); }
    // the table for two: a little chair that is new, a very large one, and no cups
    { const x = R.table; this.chair(g, x + 150, 96, 92, 236, -1); this.line(g, [[x - 62, f - 66], [x + 78, f - 66]], C.wood, 11); this.line(g, [[x + 8, f - 60], [x + 8, f - 4]], C.wood, 9); this.chair(g, x - 106, 50, 40, 104, 1); }
    }
    // the door: what was scratched out over the one word that is left; no lock
    const D = R.door, h = f - D.top, u = it.opened, j = this.jolt > 0 ? Math.sin(it.t * 70) * 5 * this.jolt : 0;
    if (paint) paintSpill(g, D.x, f, h, u); else if (u > 0) { g.globalAlpha = Math.min(1, u * 1.4); g.fillStyle = C.light; g.fillRect(D.x - 10, D.top, 96, h); g.globalAlpha = 1; }
    if (paint) paintDoor99(g, D.x + j, f, h, u); else { g.save(); g.translate(D.x + j, 0); g.fillStyle = C.iron; g.fillRect(-13, D.top, 26 * (1 - 0.7 * u), h); g.fillStyle = C.wood; g.fillRect(-9, D.top + 4, 18 * (1 - 0.7 * u), h - 14); g.restore(); }
    { const x = D.x - 96, y = D.top + 26; if (paint) { paintRoom99(g, 'sign', x, y + 9); g.fillStyle = '#3a2420'; g.font = `700 21px ${FONT_UI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('WELCOME', x, y - 5); } else { g.fillStyle = C.iron; g.beginPath(); g.roundRect(x - 62, y - 24, 124, 66, 5); g.fill(); g.fillStyle = C.paper; g.beginPath(); g.roundRect(x - 59, y - 21, 118, 60, 4); g.fill();
      g.fillStyle = C.iron; g.font = `700 21px ${FONT_UI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('WELCOME', x, y - 5); g.strokeStyle = C.ink; g.lineWidth = 3; for (const [a, b, r] of [[-46, 40, 13], [-46, 22, 25]] as const) { g.beginPath(); for (let q = a; q <= b; q += 7) g.lineTo(x + q, y + r + ((q / 7) & 1 ? 3 : -3)); g.stroke(); } } }
    // the page; and after his knock all the others, under the door
    if (it.page === 'out' || it.page === 'lies' || (it.page === 'in' && it.pageX < D.x + 4)) this.sheet(g, it.pageX, f - 3, 0);
    if (this.fallT >= 0) for (let i = 0; i < 7; i++) { const s = Math.min(1, Math.max(0, this.fallT * 2.2 - i * 0.12)); if (s > 0) this.sheet(g, D.x - 14 - s * (18 + ((i * 37) % 74)), f - 3 - (i % 3) * 2, ((i % 3) - 1) * 0.12); }
    if (it.guest.is === 'comes') this.sock(g, it.guest.x, f - it.guest.up, it.guest.face, it.guest.looks > 0, it.guest.up > 0);
  }
  private sheet(g: G, x: number, y: number, a: number) { g.save(); g.translate(x, y); g.rotate(a); if (hoardPainted()) { paintRoom99(g, 'page', 0, 0); g.restore(); return; } g.fillStyle = C.iron; g.beginPath(); g.moveTo(-26, 2); g.lineTo(-17, -9); g.lineTo(27, -9); g.lineTo(19, 2); g.closePath(); g.fill(); g.fillStyle = C.paper; g.beginPath(); g.moveTo(-21, 0); g.lineTo(-15, -7); g.lineTo(22, -7); g.lineTo(17, 0); g.closePath(); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-11, -5); g.lineTo(16, -5); g.moveTo(-14, -2.4); g.lineTo(12, -2.4); g.stroke(); g.restore(); }
  /** the sock and who is in it: two eyes over its rim */
  private sock(g: G, x: number, y: number, face: 1 | -1, looks: boolean, air: boolean) {
    const t = this.it.t, sq = air ? 1.08 : 1 + 0.03 * Math.sin(t * 6), shut = t % 3.1 < 0.13;
    g.save(); g.translate(x, y); g.scale(face / sq, sq); drawThing(g, 'sock'); if (hoardPainted()) { paintEyes99(g, -1.5, -42, 1, shut, looks ? -1.4 : 1.2, looks ? -1.6 : 0); g.restore(); return; }
    for (const q of [-6, 3]) { g.fillStyle = C.iron; g.beginPath(); g.arc(q, -41, 5.5, 0, 7); g.fill(); if (!shut) { g.fillStyle = C.light; g.beginPath(); g.arc(q, -41, 4, 0, 7); g.fill(); g.fillStyle = C.iron; g.beginPath(); g.arc(q + (looks ? -1.4 : 1.2), -41 - (looks ? 1.6 : 0), 1.7, 0, 7); g.fill(); } }
    g.restore();
  }
  private front(g: G, host: PieceHost) {
    const p = host.player, it = this.it, s = p.facing;
    // (what is behind the door is not seen till it opens)
    if (it.opened < 1) { const D = this.row.door, v = host.view; g.globalAlpha = 1 - it.opened; g.fillStyle = C.dark; if (hoardPainted()) paintOuter(g, D.x + 11, this.row.floor, v); else if (v.x + v.w > D.x + 13) g.fillRect(D.x + 13, v.y - 4, v.x + v.w - D.x, this.row.floor - v.y + 4); g.globalAlpha = 1; }
    if (it.page === 'held') { g.save(); g.translate(p.x + s * 25, p.y - 26); g.rotate(s * 0.2); if (hoardPainted()) { paintRoom99(g, 'held', 0, 0); g.restore(); } else { g.fillStyle = C.iron; g.fillRect(-13, -17, 26, 34); g.fillStyle = C.paper; g.fillRect(-11, -15, 22, 30); g.strokeStyle = C.ink; g.lineWidth = 1.4; g.beginPath(); for (const y of [-9, -4, 1, 6]) { g.moveTo(-7, y); g.lineTo(7, y); } g.stroke(); g.restore(); } }
    if (it.guest.is === 'hand') this.sock(g, p.x - s * 25, p.y - 14, s, false, false);
  }
}
export const VISIT_PIECE: PieceKind = { id: 'visit', start: (stage) => (stage.visit ? new VisitPiece(stage.visit.row, stage.visit.door) : null) };
