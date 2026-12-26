/**
 * dig — THE CARVING THAT IS DUG (ENG-W7DIG): a cut through earth. He moves four ways and digs as he goes, and his tunnels stay. Round
 * stones sit in the earth: dig out what is under one and it wobbles for a breath, then falls down the tunnel. Beasts follow him down the
 * tunnels; one that no tunnel leads from to him comes straight through the earth as a pair of eyes, slowly. A stone that lands on a beast sends it off the picture.
 * Nobody is hurt: touched, he is rubbed out and drawn again at the edge, his tunnels kept. Pure rules (picture.ts); drawn by digArt.ts.
 *
 * Places are in cells, a cell's middle at whole numbers. Everyone walks from middle to middle and turns only there; a turn asked a little
 * late is still taken (DIG.late), since a thumb is.
 */
import { BACK, BOARD, DX, DY, WAYS, dice, type Square, type Stand, type Way } from './picture.ts';

export const DIG = {
  /** cells a second: him digging and in an open tunnel, a beast walking and as eyes, a stone falling */
  dig: 4, walk: 5, beast: 2.6, eyes: 1.1, fall: 9,
  /** a turn asked this far past a middle still takes it (cells) */
  late: 0.4,
  /** he calls no oftener than this; and whoever yawns has shut its mouth and comes this soon after (s) */
  call: 0.6, heard: 0.25,
  /** he stands right under a stone and holds it up; come up to from below, or held this long (s), it comes down `let` s after he steps out. One he only
   *  ran across under shivers for `wobble` first. It lies `lie` where it lands */
  held: 0.3, let: 0.5, wobble: 1.2, lie: 0.9,
  /** while a beast is left there are always this many stones to use: a new one is carved this long after there are fewer (s) */
  keep: 2, recarve: 0.6,
  /** a beast no tunnel leads from to him goes through the earth as eyes, after this long in its own (s, least and most) */
  roam: [4, 7] as const,
  /** they touch closer than this (cells); rubbed out and drawn again take this long (s), and nothing touches him this long after */
  /** rubbed out this many times: where the beasts are what ends it, the one that caught him is TIRED (and more so after as many more), and never goes away by itself: he is to win it with a stone (READ-1 was
   *  crossed off a win for being caught; the lead, 12-23). Where he only has to get past them, it stays away */
  mercy: 3,
  /** and one tires when none has gone for this long, with one left and with more (s). Tired it is this much slower each time, never under `least` of its speed, and yawns so much longer (s), `yawns` times at most */
  alone: 35, together: 75, tired: 0.72, least: 0.4, yawns: 3, longer: 1.5,
  /** pushing on out of the edge he came in at this long takes him out of the picture (s) */
  leave: 0.45,
  /** as it opens he waves this long, if he does nothing else (s) */
  wave: 1.1,
  /** pushed at too early, the face frowns this long and shows what it still waits for, and a stone gives a shrug (s) */
  answer: 1.4, shrug: 0.25,
  touch: 0.6, rub: 0.7, drawn: 0.7, safe: 1.5,
} as const;

/** how a dug carving is laid: `.` earth, `#` hard rock (never dug), `=` a hollow, `Z` a beast asleep in one till its room is opened, `B` one
 *  awake there, `@` a face asleep, `O` a stone, `s` a seed, `r` the one thing somebody lost (a ribbon), `P` the edge he comes in at. What ends it: the beasts all gone, or his standing in
 *  the hollow beside the face, whoever is left. How many stones there always are to use (0: only the ones laid) */
export interface DigSpec { rows: readonly string[]; end: DigEnd; keep: number; /** a beast woken, or sent home, yawns this long before it comes (s) */ yawn: number }
/** the first (SCOUT-W7, reference/design/v2/w7-carvings/, all three): open air along the top, one stone, two sleepers in their little rooms. Down the
 *  side, open one room, along the bottom to the other, up under the stone and out sideways: they follow, and it comes down on them */
export const DIG_FIRST: DigSpec = { end: 'beasts', keep: 1, yawn: 3, rows: [
  'P========',
  '#........',
  '.........',
  '....O....',
  '.........',
  '.........',
  '.=Z...Z=@',
  '.........',
  '.........',
] };
/** the first one again for 7-6's first hall, four rows deep instead of six (DIRECT-58's plan, the lead's yes, 12-23): the same lesson, a shorter climb after it, and
 *  a lower board, 9 by 6 (the lead, 6:18 PM: the same one both ways up as ever, no dead rock, and sideways its squares are half as big again).
 *  The two sleep as far from each other as they can, or in so little room they were on him too soon (digHand.ts: put out as seldom as by the deeper one) */
export const DIG_SHORT: DigSpec = { end: 'beasts', keep: 1, yawn: 3, rows: [
  'P========',
  '#........',
  '....O....',
  '.........',
  '=Z.....Z@',
  '.........',
] };
/** the second: two in one room, across the only way to the face, and one stone for the two of them; the lone one on the left shows it first, and
 *  sleeps over what Dot lost, off every way to the face (the lead, 12-24) */
export const DIG_SECOND: DigSpec = { end: 'face', keep: 0, yawn: 2, rows: [
  'P========',
  '#........',
  '.........',
  '..O......',
  '.....O...',
  '.........',
  '=Z.......',
  '......ZZ@',
  'r........',
] };
/** the deep one: the stone under the little hole beside the face is its lock, and the stone he drops for the door drops on whoever followed him in */
export const DIG_DEEP: DigSpec = { end: 'face', keep: 0, yawn: 1.5, rows: [
  'P========',
  '#.....s##',
  '.sO...#=@',
  '......#O.',
  '.=Z.s.#..',
  '.....O#s.',
  '..#...#..',
  's...Z=.=Z',
  '#.......#',
] };

export type DigEvent = 'dig' | 'seed' | 'wobble' | 'fall' | 'land' | 'one' | 'two' | 'rub' | 'drawn' | 'eyes' | 'out' | 'wake' | 'carve' | 'away' | 'leave' | 'done' | 'face' | 'bump' | 'call' | 'tired';
export type DigEnd = 'beasts' | 'face';
interface Mover { x: number; y: number; way: Way | null }
export interface Beast extends Mover { state: 'sleep' | 'yawn' | 'walk' | 'eyes' | 'home' | 'gone'; until: number; fromX: number; fromY: number; /** its own room */ readonly homeX: number; readonly homeY: number; /** under a stone: which */ under: number; /** how often it has tired (DIG.mercy) */ tired?: number; /** a stone shivers right over it: it stands still and looks up */ look?: boolean }
export interface Stone { x: number; y: number; state: 'still' | 'wobble' | 'fall' | 'lie' | 'gone'; t: number; hit: number; /** how long he has held it up, and how long it shivers before it falls (s) */ hold: number; wait: number }
/** what stands on the hall over a column (the top line shows it), and since when it is falling, as he hollowed under it (-1: it stands) */
export interface Standing { x: number; what: NonNullable<Stand>; fell: number }
export interface Seed { x: number; y: number; got: boolean; /** not a seed: the one thing somebody lost */ prize?: true; /** when he dug it up (s) */ at?: number }

/** the moment he let go of the first stone he held up */
export const DIG_HELD = 'dig:held';
export class DigGame {
  readonly cols: number;
  readonly rows: number;
  /** dug cells, and the open ways between them: right of a cell, and down from it */
  readonly dug: Uint8Array;
  readonly right: Uint8Array;
  readonly down: Uint8Array;
  readonly him: Mover & { state: 'in' | 'rub' | 'drawn'; t: number; safe: number; facing: Way };
  readonly beasts: Beast[] = [];
  readonly stones: Stone[] = [];
  /** when he last pushed at the face, and at which stone (s; -9: never) */
  asked = -9;
  shrug: { at: number; s: Stone | null } = { at: -9, s: null };
  readonly seeds: Seed[] = [];
  readonly stands: Standing[] = [];
  readonly start: { x: number; y: number };
  done = false;
  /** he has held a stone up and gone (DIG_HELD) */
  readonly moments: string[] = [];
  readonly squares: Square[] = [];
  readonly spec: DigSpec;
  /** the sleeping face, if there is one, and the hollow beside it */
  face: Square | null = null;
  readonly door: Square | null;
  /** he is out at the edge and not pushing: only a push begun here takes him out */
  private fresh = false;
  /** squares that are not his: the open air he starts in; and those already handed out */
  readonly given: Uint8Array;
  readonly end: DigEnd;
  /** the turn he asked for in the middle of a square, still to take at the next one */
  private next: Way | null = null;
  private push = 0;
  /** what was hollow as it was laid */
  readonly hollow: Uint8Array;
  /** hard rock */
  readonly rock: Uint8Array;
  t = 0;
  /** beasts sent off, two at once, times rubbed out (the log) */
  sent = 0;
  pairs = 0;
  rubs = 0;
  private none = 0;
  private lone = 0;
  private leftWas = 0;
  private readonly rnd: () => number;
  private out: DigEvent[] = [];

  constructor(spec: DigSpec, seed = 1, stands: readonly Stand[] = []) {
    const layout = spec.rows;
    this.end = spec.end;
    this.spec = spec;
    this.rnd = dice(seed);
    this.rows = layout.length;
    this.cols = layout[0].length;
    this.dug = new Uint8Array(this.rows * this.cols);
    this.rock = new Uint8Array(this.rows * this.cols);
    this.right = new Uint8Array(this.rows * this.cols);
    this.down = new Uint8Array(this.rows * this.cols);
    let start = { x: 0, y: 0 };
    layout.forEach((line, y) => [...line].forEach((c, x) => {
      if (this.rows > BOARD || line.length !== this.cols || this.cols > BOARD) throw new Error(`dig: row ${y} is ${line.length} wide, not ${this.cols}`);
      if ('P=BZ'.includes(c)) this.dug[this.at(x, y)] = 1;
      if (c === '#' || c === '@') this.rock[this.at(x, y)] = 1;
      if (c === 'P') start = { x, y };
      if (c === '@') this.face = { x, y };
      if (c === 'O') this.stones.push({ x, y, state: 'still', t: 0, hit: 0, hold: 0, wait: 0 });
      if (c === 's' || c === 'r') this.seeds.push({ x, y, got: false, ...(c === 'r' ? { prize: true as const } : {}) });
      if (c === 'B' || c === 'Z') this.beasts.push({ x, y, way: null, state: c === 'Z' ? 'sleep' : 'walk', until: this.roam() + 5, fromX: x, fromY: y, homeX: x, homeY: y, under: -1 });
    }));
    // (cells laid open side by side are one tunnel)
    for (let y = 0; y < this.rows; y++) for (let x = 0; x + 1 < this.cols; x++) if (this.dug[this.at(x, y)] && this.dug[this.at(x + 1, y)]) this.right[this.at(x, y)] = 1;
    for (let y = 0; y + 1 < this.rows; y++) for (let x = 0; x < this.cols; x++) if (this.dug[this.at(x, y)] && this.dug[this.at(x, y + 1)]) this.down[this.at(x, y)] = 1;
    this.hollow = this.dug.slice();
    const f = this.face as Square | null, by = f && WAYS.find((w) => this.inside(f.x + DX[w], f.y + DY[w]) && this.hollow[this.at(f.x + DX[w], f.y + DY[w])]);
    this.door = f && by ? { x: f.x + DX[by], y: f.y + DY[by] } : null;
    if (this.end === 'face' && !this.door) throw new Error('dig: no hollow beside the face to end in');
    this.start = start;
    stands.forEach((what, x) => { if (what && x < this.cols) this.stands.push({ x, what, fell: -1 }); });
    this.given = new Uint8Array(this.rows * this.cols);
    for (const q of this.room(start.x, start.y)) this.given[this.at(q.x, q.y)] = 1;
    this.him = { ...start, way: null, state: 'in', t: 0, safe: 0, facing: 'right' };
  }

  private roam(): number { return this.t + DIG.roam[0] + this.rnd() * (DIG.roam[1] - DIG.roam[0]); }
  at(x: number, y: number): number { return y * this.cols + x; }
  inside(x: number, y: number): boolean { return x >= 0 && y >= 0 && x < this.cols && y < this.rows; }
  /** is the way out of this cell open (both ends dug, and dug through) */
  open(x: number, y: number, w: Way): boolean {
    const nx = x + DX[w], ny = y + DY[w];
    if (!this.inside(nx, ny)) return false;
    return !!(w === 'right' ? this.right[this.at(x, y)] : w === 'left' ? this.right[this.at(nx, ny)] : w === 'down' ? this.down[this.at(x, y)] : this.down[this.at(nx, ny)]);
  }
  private cut(x: number, y: number, w: Way) {
    const nx = x + DX[w], ny = y + DY[w], fresh = !this.dug[this.at(nx, ny)];
    this.dug[this.at(nx, ny)] = 1;
    if (w === 'right') this.right[this.at(x, y)] = 1;
    else if (w === 'left') this.right[this.at(nx, ny)] = 1;
    else if (w === 'down') this.down[this.at(x, y)] = 1;
    else this.down[this.at(nx, ny)] = 1;
    this.hollowed(nx, ny);
    if (fresh) this.out.push('dig');
  }
  /** this square is hollow by his doing: handed out as his, and a room beside it is open (the wall falls in), every square of it his too, in the
   *  order he would come to them */
  private hollowed(nx: number, ny: number) {
    const his = [{ x: nx, y: ny }];
    for (const v of WAYS) {
      const x = nx + DX[v], y = ny + DY[v];
      if (!this.inside(x, y) || !this.hollow[this.at(x, y)] || this.given[this.at(x, y)]) continue;
      his.push(...this.room(x, y));
      if (v === 'right') this.right[this.at(nx, ny)] = 1; else if (v === 'left') this.right[this.at(x, y)] = 1; else if (v === 'down') this.down[this.at(nx, ny)] = 1; else this.down[this.at(x, y)] = 1;
    }
    for (const q of his) if (!this.given[this.at(q.x, q.y)]) { this.given[this.at(q.x, q.y)] = 1; this.squares.push(q); }
    // (dug away right under it: what stood there goes down the hole, here as it will out there)
    for (const s of this.stands) if (s.fell < 0 && his.some((q) => q.x === s.x && q.y === this.start.y + 1)) s.fell = this.t;
  }
  /** the squares joined to this one that were hollow as it was laid */
  private room(x0: number, y0: number): Square[] {
    const all: Square[] = [{ x: x0, y: y0 }];
    for (let i = 0; i < all.length; i++) for (const w of WAYS) {
      const x = all[i].x + DX[w], y = all[i].y + DY[w];
      if (this.open(all[i].x, all[i].y, w) && this.hollow[this.at(x, y)] && !all.some((q) => q.x === x && q.y === y)) all.push({ x, y });
    }
    return all;
  }
  /** when he last called (s; -9: never), and is there a call to be heard this step */
  called = -9;
  private calls = false;
  /** HE CALLS THEM (a tap; DIRECT-52's plan for 7-6): with a stone held up over his head he may be sick of waiting. Whoever is awake and yawning yawns no more and comes. One still asleep in its
   *  shut room hears nothing, and anywhere else a tap is only a tap, so that a child's tapping never brings them on */
  call() { this.calls = true; }
  /** the stone he is holding up, standing still right under it */
  get holding(): Stone | undefined { const h = this.him; return h.state === 'in' ? this.stones.find((s) => s.state === 'still' && Math.abs(h.x - s.x) < 0.2 && Math.abs(h.y - s.y - 1) < 0.2) : undefined; }
  /** a stone that is there to bump into, in this cell */
  stoneAt(x: number, y: number): Stone | undefined { return this.stones.find((s) => s.state !== 'gone' && s.x === x && Math.abs(s.y - y) < 0.6); }
  /** nobody gets past one who lies there, asleep or yawning */
  private lies(x: number, y: number): boolean { return this.beasts.some((b) => (b.state === 'sleep' || b.state === 'yawn') && b.under < 0 && b.x === x && b.y === y); }
  /** may he go this way from this cell: inside, and no hard rock, no stone, nobody lying in it */
  free(x: number, y: number, w: Way): boolean {
    const nx = x + DX[w], ny = y + DY[w];
    return this.inside(nx, ny) && !this.rock[this.at(nx, ny)] && !this.stoneAt(nx, ny) && !this.lies(nx, ny);
  }
  get left(): number { return this.beasts.filter((b) => b.state !== 'gone').length; }

  step(dt: number, way: Way | null): readonly DigEvent[] {
    this.out = [];
    if (this.done) return this.out;
    this.t += dt;
    if (this.calls && this.holding && this.t - this.called > DIG.call) {
      this.called = this.t;
      this.out.push('call');
      for (const b of this.beasts) if (b.state === 'yawn' && b.under < 0) b.until = Math.min(b.until, this.t + DIG.heard);
    }
    this.calls = false;
    this.stepHim(dt, way);
    this.stepStones(dt);
    for (const b of this.beasts) this.stepBeast(b, dt);
    this.touches();
    // (they and he do not meet, or no stone will do: after a while one goes home)
    const up = this.beasts.filter((q) => q.state !== 'gone' && q.state !== 'sleep' && q.under < 0), left = this.left;
    this.lone = this.end === 'beasts' && up.length && left === this.leftWas ? this.lone + dt : 0;
    this.leftWas = left;
    if (this.lone > (left === 1 && this.beasts.length > 1 ? DIG.alone : DIG.together)) { this.tire(up[0]); this.lone = 0; }
    const h = this.him, there = this.end === 'beasts' ? this.left === 0 : !!this.door && Math.hypot(h.x - this.door.x, h.y - this.door.y) < 0.2;
    // (never while he is rubbed out: caught is not how a picture is won)
    if (h.state === 'in' && there) { this.done = true; this.out.push('done'); }
    return this.out;
  }

  private stepHim(dt: number, way: Way | null) {
    const h = this.him;
    h.safe = Math.max(0, h.safe - dt);
    if (h.state === 'rub') {
      if ((h.t += dt) >= DIG.rub) { Object.assign(h, { x: this.start.x, y: this.start.y, way: null, state: 'drawn', t: 0 }); this.out.push('drawn'); }
      return;
    }
    if (h.state === 'drawn') {
      if ((h.t += dt) >= DIG.drawn) { h.state = 'in'; h.safe = DIG.safe; }
      return;
    }
    // (out by the edge he came in at: pushed on for a moment, so a slip of the thumb does not)
    const home = Math.abs(h.x - this.start.x) < 1e-6 && Math.abs(h.y - this.start.y) < 1e-6;
    // (and only by a push begun there: a thumb still held from before, or from when he was rubbed out, is not one)
    const outward = home && !!way && !this.inside(this.start.x + DX[way], this.start.y + DY[way]);
    this.fresh = home && (this.fresh || !outward);
    this.push = outward && this.fresh ? this.push + dt : 0;
    if (this.push >= DIG.leave) { this.push = 0; this.fresh = false; h.safe = DIG.safe; this.out.push('leave'); }
    // (a turn said and over in the middle of a square is taken at the next; a way let go is only let go)
    if (way) this.next = way; else if (this.next === h.way) this.next = null;
    let left = dt;
    for (let guard = 0; left > 1e-9 && guard < 8; guard++) {
      const mx = Math.round(h.x), my = Math.round(h.y), ox = h.x - mx, oy = h.y - my;
      if (Math.abs(ox) < 1e-6 && Math.abs(oy) < 1e-6) {
        // at a middle: the only place he starts, turns aside, picks up
        h.x = mx; h.y = my;
        const s = this.seeds.find((q) => !q.got && q.x === mx && q.y === my);
        if (s) { s.got = true; s.at = this.t; this.out.push('seed'); }
        way ??= this.next;
        this.next = null;
        if (way) h.facing = way;
        if (!way || !this.free(mx, my, way)) { if (way) this.pushed(mx + DX[way], my + DY[way]); h.way = null; return; }
        this.through = h.way === way;
        h.way = way;
        // (across an open tunnel he goes quicker than through earth)
        this.pace = this.open(mx, my, way) ? DIG.walk : DIG.dig;
        if (this.pace === DIG.dig) this.cut(mx, my, way);
        const d = Math.min(this.pace * left, 1);
        h.x += DX[way] * d; h.y += DY[way] * d;
        left -= d / this.pace;
        continue;
      }
      // between two middles: straight back at once; aside at the middle he has only just passed, else at the next one. `along`: how far
      // past the nearest middle he is, the way he goes
      let w = h.way!;
      const past = ox * DX[w] + oy * DY[w];
      // (let go a little late as he ran on under a stone: he meant to stand there and hold it. Set off from there, he meant to go)
      if (!way && this.through && past > 0 && past <= DIG.late && this.stones.some((s) => s.state === 'still' && s.x === mx && s.y === my - 1)) { w = BACK[w]; h.way = w; }
      if (way === BACK[w] || (way && way !== w && past > 0 && past <= DIG.late && this.free(mx, my, way))) { w = BACK[w]; h.way = w; }
      if (way) h.facing = way === w || way === BACK[w] ? w : way;
      const along = ox * DX[w] + oy * DY[w], nx = along > 0 ? mx + DX[w] : mx, ny = along > 0 ? my + DY[w] : my;
      // (a stone has come to lie there: he turns back)
      if (this.stoneAt(nx, ny)) { h.way = BACK[w]; if (this.stoneAt(nx - DX[w], ny - DY[w])) return; if (guard > 5) return; continue; }
      const need = Math.abs(nx - h.x) + Math.abs(ny - h.y), d = Math.min(this.pace * left, need);
      h.x += DX[w] * d; h.y += DY[w] * d;
      if (need - d < 1e-6) { h.x = nx; h.y = ny; }
      left -= d / this.pace;
    }
  }
  /** WHERE HE MAY BEGIN: the two squares down from the one beside him, while nothing is dug yet (what lies under him is the hall's sill, hard rock) */
  get scratched(): readonly Square[] {
    // (caught once, by a cat or a stone, he is shown how the two go together: the earth under the nearest stone is scratched open too, dig here. The first time, not the third: the lead, 12-24)
    if (this.rubs && this.end === 'beasts' && this.beasts.some((b) => b.state !== 'gone')) {
      const s = this.stones.filter((q) => q.state === 'still' && this.inside(q.x, q.y + 1) && !this.dug[this.at(q.x, q.y + 1)] && !this.rock[this.at(q.x, q.y + 1)]).sort((a, b) => Math.hypot(a.x - this.him.x, a.y - this.him.y) - Math.hypot(b.x - this.him.x, b.y - this.him.y))[0];
      return s && !this.holding ? [{ x: s.x, y: s.y + 1 }] : [];
    }
    if (this.squares.length) return [];
    const { x, y } = this.start, out: Square[] = [];
    for (const k of [1, 2]) { if (!this.inside(x + 1, y + k) || this.rock[this.at(x + 1, y + k)] || this.dug[this.at(x + 1, y + k)] || this.stoneAt(x + 1, y + k)) break; out.push({ x: x + 1, y: y + k }); }
    return out;
  }
  /** WHAT THE FACE WAITS FOR, a mark for each on its brow: every beast, still there or gone; or him, beside it (DigEnd) */
  get marks(): ReadonlyArray<{ who: 'beast' | 'him'; left: boolean }> { return this.end === 'beasts' ? this.beasts.map((b) => ({ who: 'beast', left: b.state !== 'gone' })) : [{ who: 'him', left: !this.done }]; }
  /** it was pushed at too early, and frowns: how far through it (0 to 1), 1 when it does not */
  get frown(): number { return this.done ? 1 : Math.min(1, (this.t - this.asked) / DIG.answer); }
  /** he pushes at something that does not give way: the face frowns at him, a stone shrugs */
  private pushed(x: number, y: number) {
    if (this.face && this.face.x === x && this.face.y === y) { if (this.t - this.asked > DIG.answer) { this.asked = this.t; this.out.push('face'); } return; }
    const s = this.stoneAt(x, y);
    if (s && s.state === 'still' && this.t - this.shrug.at > 1) { this.shrug = { at: this.t, s }; this.out.push('bump'); }
  }
  /** the stone he held up and let go of, right over this place, shivering or on its way, nothing between (one he only ran by under is nothing to look up at) */
  private over(x: number, y: number): Stone | undefined {
    const cx = Math.round(x), cy = Math.round(y);
    return this.stones.find((s) => { if ((s.state !== 'wobble' && s.state !== 'fall') || s.hold < DIG.held || s.x !== cx || s.y >= y) return false; for (let k = Math.floor(s.y) + 1; k <= cy; k++) if (!this.dug[this.at(cx, k)]) return false; return true; });
  }
  /** he came to the last middle running, and ran straight on */
  private through = false;
  /** how fast he goes between these two middles (cells a second) */
  private pace: number = DIG.walk;

  private stepStones(dt: number) {
    for (const s of this.stones) {
      if (s.state === 'gone') continue;
      s.t += dt;
      const under = (y: number) => this.inside(s.x, y + 1) && !!this.dug[this.at(s.x, y + 1)] && !this.stones.some((q) => q !== s && q.state !== 'gone' && q.x === s.x && Math.abs(q.y - y - 1) < 0.6);
      // (it waits while he is below it, or on his way in or out of the place under it: it never starts to go before he has gone by)
      const h = this.him, below = h.state === 'in' && ((Math.abs(h.x - s.x) < 0.75 && h.y > s.y) || Math.hypot(h.x - s.x, h.y - s.y - 1) < 0.98);
      // (come up to it from below, he has it in his paws at once)
      if (s === this.holding) s.hold = Math.max(s.hold + dt, h.way === 'up' ? DIG.held : 0);
      if (s.state === 'still' && under(s.y) && !below) { s.state = 'wobble'; s.t = 0; s.wait = s.hold >= DIG.held ? DIG.let : DIG.wobble; this.out.push('wobble'); if (s.hold >= DIG.held && !this.moments.length) this.moments.push(DIG_HELD); }
      else if (s.state === 'wobble' && s.t >= s.wait) {
        s.state = 'fall'; s.t = 0; s.hit = 0;
        this.dug[this.at(s.x, s.y)] = 1;
        this.down[this.at(s.x, s.y)] = 1;
        this.hollowed(s.x, s.y);
        this.out.push('fall');
      } else if (s.state === 'fall') {
        let go = DIG.fall * dt;
        while (go > 0) {
          const cell = Math.floor(s.y + 1e-6);
          if (Math.abs(s.y - cell) < 1e-6 && !under(cell)) { s.y = cell; s.state = 'lie'; s.t = 0; this.landed(s); break; }
          if (Math.abs(s.y - cell) < 1e-6) this.down[this.at(s.x, cell)] = 1;
          const d = Math.min(go, cell + 1 - s.y);
          s.y += d;
          if (cell + 1 - s.y < 1e-6) s.y = cell + 1;
          go -= d;
        }
      } else if (s.state === 'lie' && s.t >= DIG.lie) {
        s.state = 'gone';
        for (const b of this.beasts) if (b.under === this.stones.indexOf(s)) b.under = -1;
      }
    }
    // (while a beast is left there are always stones to use: a new one is carved in whole earth, not near him)
    if (this.left > 0 && this.stones.filter((s) => s.state !== 'gone').length < this.spec.keep) {
      if ((this.none += dt) >= DIG.recarve) {
        // (in whole earth over whole earth; when that has all been dug, in a tunnel with whole earth under it)
        const spots: Array<[number, number]> = [], poor: Array<[number, number]> = [];
        for (let y = 2; y < this.rows - 2; y++) for (let x = 1; x < this.cols - 1; x++) {
          if (this.dug[this.at(x, y + 1)] || this.rock[this.at(x, y)] || this.rock[this.at(x, y + 1)] || this.seeds.some((q) => !q.got && q.x === x && (q.y === y || q.y === y + 1)) || Math.abs(x - this.him.x) + Math.abs(y - this.him.y) <= 2) continue;
          if (!this.dug[this.at(x, y)]) spots.push([x, y]);
          else if (!this.beasts.some((b) => b.state !== 'gone' && (Math.hypot(b.x - x, b.y - y) < 1.5 || (b.homeX === x && b.homeY === y))) && !this.stoneAt(x, y)) poor.push([x, y]);
        }
        if (!spots.length) spots.push(...poor);
        if (!spots.length) spots.push(...this.closed());
        this.none = 0;
        if (spots.length) { const [x, y] = spots[Math.floor(this.rnd() * spots.length)]; this.fill(x, y + 1); this.stones.push({ x, y, state: 'still', t: 0, hit: 0, hold: 0, wait: 0 }); this.out.push('carve'); }
      }
    } else this.none = 0;
  }
  /** every tunnel left with no whole earth in it to carve one over (READ-1 waited, a child's hand up to 91 s): squares anywhere in them, clear of him, of every beast and its room, where the square under may be closed again */
  private closed(): Array<[number, number]> {
    const out: Array<[number, number]> = [], h = this.him, clear = (x: number, y: number) => !this.rock[this.at(x, y)] && !this.stoneAt(x, y) && Math.hypot(h.x - x, h.y - y) > 1.5 && !this.seeds.some((q) => !q.got && q.x === x && q.y === y) && !this.beasts.some((b) => b.state !== 'gone' && (Math.hypot(b.x - x, b.y - y) < 1.2 || (b.homeX === x && b.homeY === y)));
    for (let y = 1; y < this.rows - 1; y++) for (let x = 0; x < this.cols; x++) if (clear(x, y) && clear(x, y + 1) && !this.hollow[this.at(x, y)] && !this.hollow[this.at(x, y + 1)]) out.push([x, y]);
    return out;
  }
  /** this square is whole earth again, and no longer his (if it was dug) */
  private fill(x: number, y: number) {
    const i = this.at(x, y), k = this.squares.findIndex((q) => q.x === x && q.y === y);
    if (!this.dug[i]) return;
    this.dug[i] = this.right[i] = this.down[i] = this.given[i] = 0;
    if (x) this.right[i - 1] = 0;
    if (y) this.down[i - this.cols] = 0;
    if (k >= 0) this.squares.splice(k, 1);
  }
  /** it has run after him long enough: slower from now on, and longer about its yawn */
  private tire(b: Beast) { b.tired = Math.min(DIG.yawns, (b.tired ?? 0) + 1); this.out.push('tired'); }
  private yawns(b: Beast): number { return this.spec.yawn + DIG.longer * (b.tired ?? 0); }
  private landed(s: Stone) {
    this.out.push('land');
    if (!s.hit) return;
    this.sent += s.hit;
    if (s.hit > 1) this.pairs++;
    for (const b of this.beasts) if (b.under === this.stones.indexOf(s)) b.state = 'gone';
    this.out.push(s.hit > 1 ? 'two' : 'one');
  }

  private stepBeast(b: Beast, dt: number) {
    if (b.state === 'gone') return;
    if (b.under >= 0) { b.y = this.stones[b.under].y + 0.35; return; }
    const h = this.him;
    if (b.state === 'sleep') {
      // (his room is open when he has dug his way into any part of it)
      if (this.given[this.at(b.x, b.y)]) { b.state = 'yawn'; b.until = this.t + this.spec.yawn; this.out.push('wake'); }
      return;
    }
    if (b.state === 'home') {
      // (he was rubbed out: back through the earth to its own room, there as he is drawn again, and it yawns once more)
      const u = Math.max(0, (b.until - this.t) / (DIG.rub + DIG.drawn));
      b.x = b.homeX + (b.fromX - b.homeX) * u; b.y = b.homeY + (b.fromY - b.homeY) * u;
      if (u === 0) { b.state = 'yawn'; b.until = this.t + this.yawns(b); }
      return;
    }
    if (b.state === 'yawn') {
      if (this.t >= b.until) { b.state = 'walk'; b.until = this.roam(); }
      return;
    }
    if (b.state === 'eyes') {
      // (straight at him through the earth, slowly, and a beast again in the first tunnel that is not the one it left)
      const tx = this.tx, ty = this.ty, d = Math.hypot(tx - b.x, ty - b.y) || 1, go = Math.min(d, DIG.eyes * dt);
      b.x += ((tx - b.x) / d) * go; b.y += ((ty - b.y) / d) * go;
      const cx = Math.round(b.x), cy = Math.round(b.y);
      // (or it is where he is: next door, it sat on him as a pair of eyes and never came out)
      if ((d < 0.1 || Math.hypot(b.x - b.fromX, b.y - b.fromY) > 1.6) && Math.hypot(b.x - cx, b.y - cy) < 0.3 && this.dug[this.at(cx, cy)] && !this.stoneAt(cx, cy)) {
        b.x = cx; b.y = cy; b.state = 'walk'; b.way = null; b.until = this.roam();
        this.out.push('out');
      }
      return;
    }
    let go = DIG.beast * Math.max(DIG.least, DIG.tired ** (b.tired ?? 0)) * dt;
    // (a stone shivers right over it: it draws in under it, stands and looks up, and has no eyes for him)
    const s = this.over(b.x, b.y);
    b.look = !!s;
    if (s) { b.x += Math.max(-go, Math.min(go, s.x - b.x)); b.way = null; return; }
    for (let guard = 0; go > 1e-9 && guard < 4; guard++) {
      const cx = Math.round(b.x), cy = Math.round(b.y);
      if (Math.abs(b.x - cx) < 1e-6 && Math.abs(b.y - cy) < 1e-6) {
        b.x = cx; b.y = cy;
        const far = this.reach();
        if (this.t >= b.until && h.state === 'in' && far[this.at(cx, cy)] === 99) {
          b.state = 'eyes'; b.fromX = cx; b.fromY = cy; b.way = null;
          this.out.push('eyes');
          return;
        }
        const ways = WAYS.filter((w) => this.open(cx, cy, w) && !this.stoneAt(cx + DX[w], cy + DY[w]));
        if (!ways.length) { b.way = null; return; }
        // (the shortest road to him down his own tunnels, always, back the way it came too: he can count on it. With none, it wanders its room)
        const near = (w: Way) => { const nx = cx + DX[w], ny = cy + DY[w]; return far[this.at(nx, ny)] * 100 + Math.hypot(nx - this.tx, ny - this.ty); };
        const on = ways.filter((w) => !b.way || w !== BACK[b.way]), pick = on.length ? on : ways;
        b.way = far[this.at(cx, cy)] < 99 ? ways.reduce((a, w) => (near(w) < near(a) ? w : a)) : pick[Math.floor(this.rnd() * pick.length)];
      }
      const w = b.way!, f = w === 'left' || w === 'right' ? b.x * DX[w] : b.y * DY[w], next = Math.floor(f + 1 + 1e-6), d = Math.min(go, next - f);
      b.x += DX[w] * d; b.y += DY[w] * d;
      if (next - f - d < 1e-6) { b.x = Math.round(b.x); b.y = Math.round(b.y); }
      go -= d;
    }
  }
  /** squares by open tunnel from where a beast thinks he is, 99 where none goes. A stone in a tunnel stops it up: a beast behind one took the road through it, and went to and fro before it for ever */
  reach(): Uint8Array {
    const far = new Uint8Array(this.cols * this.rows).fill(99), x0 = Math.round(this.tx), y0 = Math.round(this.ty), todo = [[x0, y0]];
    far[this.at(x0, y0)] = 0;
    for (let i = 0; i < todo.length; i++) {
      const [x, y] = todo[i];
      for (const w of WAYS) { const k = this.at(x + DX[w], y + DY[w]); if (this.open(x, y, w) && far[k] === 99 && !this.stoneAt(x + DX[w], y + DY[w])) { far[k] = far[this.at(x, y)] + 1; todo.push([x + DX[w], y + DY[w]]); } }
    }
    return far;
  }
  /** where a beast thinks he is: him, or the edge while he is rubbed out */
  private get tx(): number { return this.him.state === 'in' ? this.him.x : this.start.x; }
  private get ty(): number { return this.him.state === 'in' ? this.him.y : this.start.y; }

  private touches() {
    const h = this.him;
    this.stones.forEach((s, i) => {
      if (s.state !== 'fall') return;
      for (const b of this.beasts) if (b.state !== 'gone' && b.state !== 'eyes' && b.state !== 'home' && b.under < 0 && Math.abs(b.x - s.x) < 0.55 && b.y - s.y > -0.3 && b.y - s.y < 0.8) { b.under = i; s.hit++; }
      if (h.state === 'in' && h.safe <= 0 && Math.abs(h.x - s.x) < 0.5 && h.y - s.y > -0.2 && h.y - s.y < 0.8) this.rubOut();
    });
    if (h.state !== 'in' || h.safe > 0) return;
    for (const b of this.beasts) if (b.state === 'walk' && !b.look && b.under < 0 && Math.hypot(b.x - h.x, b.y - h.y) < DIG.touch) { this.rubOut(b); return; }
  }
  /** `by`: the beast that caught him; none, a stone */
  private rubOut(by?: Beast) {
    const h = this.him;
    h.state = 'rub'; h.t = 0; h.way = null;
    this.next = null;
    this.rubs++;
    this.out.push('rub');
    for (const b of this.beasts) if (b.under < 0 && (b.state === 'walk' || b.state === 'eyes' || b.state === 'yawn')) Object.assign(b, { state: 'home', way: null, fromX: b.x, fromY: b.y, until: this.t + DIG.rub + DIG.drawn });
    // (kind: every so many times one beast is the slower for it, or stays away: the one that caught him)
    if (this.rubs % DIG.mercy === 0) {
      const b = by ?? this.beasts.find((q) => q.state !== 'gone' && q.state !== 'sleep' && q.under < 0) ?? this.beasts.find((q) => q.state !== 'gone' && q.under < 0);
      if (b && this.end === 'beasts') this.tire(b); else if (b) { b.state = 'gone'; this.out.push('away'); }
    }
  }
}
