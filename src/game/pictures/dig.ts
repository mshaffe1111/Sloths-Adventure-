/**
 * dig — THE CARVING THAT IS DUG (ENG-W7DIG): a cut through earth. He moves four ways and digs as he goes, and his tunnels stay. Round
 * stones sit in the earth: dig out what is under one and it wobbles for a breath, then falls down the tunnel. Two beasts walk the tunnels,
 * and now and then one goes straight through the earth as a pair of eyes, slowly. A stone that lands on a beast sends it off the picture.
 * Nobody is hurt: touched, he is rubbed out and drawn again at the edge, his tunnels kept. Pure rules (picture.ts); drawn by digArt.ts.
 *
 * Places are in cells, a cell's middle at whole numbers. Everyone walks from middle to middle and turns only there; a turn asked a little
 * late is still taken (DIG.late), since a thumb is.
 */
import { BACK, BOARD, DX, DY, WAYS, dice, type Square, type Way } from './picture.ts';

export const DIG = {
  /** cells a second: him digging and in an open tunnel, a beast walking and as eyes, a stone falling */
  dig: 4, walk: 5, beast: 2.6, eyes: 1.1, fall: 9,
  /** a turn asked this far past a middle still takes it (cells) */
  late: 0.4,
  /** a stone wobbles this long before it falls, and lies this long where it lands (s) */
  wobble: 1.2, lie: 0.9,
  /** while a beast is left there are always this many stones to use: a new one is carved this long after there are fewer (s) */
  keep: 2, recarve: 2.5,
  /** one asleep wakes when its room is opened, and yawns this long before it comes (s) */
  yawn: 3,
  /** a beast goes as eyes after this long in its tunnels (s, least and most) */
  roam: [7, 13] as const,
  /** they touch closer than this (cells); rubbed out and drawn again take this long (s), and nothing touches him this long after */
  /** rubbed out this many times, a beast stays away (and the next after as many more) */
  mercy: 3,
  /** a beast awake goes home by itself when none has gone for this long, with one left and with more (s): a picture never goes on for ever */
  alone: 35, together: 75,
  /** a beast at a corner takes the shortest tunnel to him this often, else any but back */
  follow: 0.8,
  /** pushing on out of the edge he came in at this long takes him out of the picture (s) */
  leave: 0.45,
  touch: 0.6, rub: 0.7, drawn: 0.7, safe: 1.5,
} as const;

/** how a dug carving is laid: `.` earth, `#` hard rock (never dug), `=` a hollow, `B` a beast in one, `Z` one asleep there till its room is
 *  opened, `O` a stone, `s` a seed, `P` the edge he comes in at; what ends it; how many stones there always are to use */
export interface DigSpec { rows: readonly string[]; end: DigEnd; keep: number }
/** the first (SCOUT-W7, w7-carvings/): open air along the top, one stone, two sleepers in their little rooms. Down the side, open one room,
 *  along the bottom to the other, up under the stone and out sideways: they follow, and it comes down on them */
export const DIG_SMALL: DigSpec = { end: 'beasts', keep: 1, rows: [
  'P========',
  '.........',
  '.........',
  '....O....',
  '.........',
  '.........',
  '.=Z...Z=.',
  '.........',
  '.........',
] };
/** a harder one: two beasts awake, three stones, four seeds. The only way in runs right under the first stone to the first seed, and once he
 *  has gone by the stone comes down behind him into an empty hollow */
export const DIG_BIG: DigSpec = { end: 'beasts', keep: 2, rows: [
  '##O##....',
  'P....s...',
  '##=##....',
  '##=##.O..',
  '.........',
  '==B.O..s.',
  '.s.......',
  '.....B==.',
  '...s.....',
] };

export type DigEvent = 'dig' | 'seed' | 'wobble' | 'fall' | 'land' | 'one' | 'two' | 'rub' | 'drawn' | 'eyes' | 'out' | 'wake' | 'carve' | 'away' | 'leave' | 'done';
export type DigEnd = 'either' | 'beasts' | 'seeds';
interface Mover { x: number; y: number; way: Way | null }
export interface Beast extends Mover { state: 'sleep' | 'yawn' | 'walk' | 'eyes' | 'gone'; until: number; fromX: number; fromY: number; /** under a stone: which */ under: number }
export interface Stone { x: number; y: number; state: 'still' | 'wobble' | 'fall' | 'lie' | 'gone'; t: number; hit: number }
export interface Seed { x: number; y: number; got: boolean }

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
  readonly seeds: Seed[] = [];
  readonly start: { x: number; y: number };
  done = false;
  readonly squares: Square[] = [];
  private readonly keep: number;
  readonly end: DigEnd;
  /** the turn he asked for in the middle of a square, still to take at the next one */
  private next: Way | null = null;
  private push = 0;
  /** what was hollow as it was laid */
  private readonly hollow: Uint8Array;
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

  constructor(spec: DigSpec, seed = 1) {
    const layout = spec.rows;
    this.end = spec.end;
    this.keep = spec.keep;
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
      if (c === '#') this.rock[this.at(x, y)] = 1;
      if (c === 'P') start = { x, y };
      if (c === 'O') this.stones.push({ x, y, state: 'still', t: 0, hit: 0 });
      if (c === 's') this.seeds.push({ x, y, got: false });
      if (c === 'B' || c === 'Z') this.beasts.push({ x, y, way: null, state: c === 'Z' ? 'sleep' : 'walk', until: this.roam() + 5, fromX: x, fromY: y, under: -1 });
    }));
    // (cells laid open side by side are one tunnel)
    for (let y = 0; y < this.rows; y++) for (let x = 0; x + 1 < this.cols; x++) if (this.dug[this.at(x, y)] && this.dug[this.at(x + 1, y)]) this.right[this.at(x, y)] = 1;
    for (let y = 0; y + 1 < this.rows; y++) for (let x = 0; x < this.cols; x++) if (this.dug[this.at(x, y)] && this.dug[this.at(x, y + 1)]) this.down[this.at(x, y)] = 1;
    this.hollow = this.dug.slice();
    this.start = start;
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
    if (fresh) { this.squares.push({ x: nx, y: ny }); this.out.push('dig'); }
  }
  /** a stone that is there to bump into, in this cell */
  stoneAt(x: number, y: number): Stone | undefined { return this.stones.find((s) => s.state !== 'gone' && s.x === x && Math.abs(s.y - y) < 0.6); }
  /** may he go this way from this cell: inside, and no hard rock, no stone in it */
  free(x: number, y: number, w: Way): boolean {
    const nx = x + DX[w], ny = y + DY[w];
    return this.inside(nx, ny) && !this.rock[this.at(nx, ny)] && !this.stoneAt(nx, ny);
  }
  get left(): number { return this.beasts.filter((b) => b.state !== 'gone').length; }

  step(dt: number, way: Way | null): readonly DigEvent[] {
    this.out = [];
    if (this.done) return this.out;
    this.t += dt;
    this.stepHim(dt, way);
    this.stepStones(dt);
    for (const b of this.beasts) this.stepBeast(b, dt);
    this.touches();
    // (they and he do not meet, or no stone will do: after a while one goes home)
    const up = this.beasts.filter((q) => (q.state === 'walk' || q.state === 'eyes') && q.under < 0), left = this.left;
    this.lone = up.length && left === this.leftWas ? this.lone + dt : 0;
    this.leftWas = left;
    if (this.lone > (left === 1 && this.beasts.length > 1 ? DIG.alone : DIG.together)) { up[0].state = 'gone'; this.out.push('away'); }
    const seeds = this.seeds.every((s) => s.got), beasts = this.left === 0;
    if ((beasts && this.end !== 'seeds') || (seeds && this.end !== 'beasts')) { this.done = true; this.out.push('done'); }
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
    this.push = home && way && !this.inside(this.start.x + DX[way], this.start.y + DY[way]) ? this.push + dt : 0;
    if (this.push >= DIG.leave) { this.push = 0; h.safe = DIG.safe; this.out.push('leave'); }
    // (a turn said and over in the middle of a square is taken at the next; a way let go is only let go)
    if (way) this.next = way; else if (this.next === h.way) this.next = null;
    let left = dt;
    for (let guard = 0; left > 1e-9 && guard < 8; guard++) {
      const mx = Math.round(h.x), my = Math.round(h.y), ox = h.x - mx, oy = h.y - my;
      if (Math.abs(ox) < 1e-6 && Math.abs(oy) < 1e-6) {
        // at a middle: the only place he starts, turns aside, picks up
        h.x = mx; h.y = my;
        const s = this.seeds.find((q) => !q.got && q.x === mx && q.y === my);
        if (s) { s.got = true; this.out.push('seed'); }
        way ??= this.next;
        this.next = null;
        if (way) h.facing = way;
        if (!way || !this.free(mx, my, way)) { h.way = null; return; }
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
  /** how fast he goes between these two middles (cells a second) */
  private pace: number = DIG.walk;

  private stepStones(dt: number) {
    for (const s of this.stones) {
      if (s.state === 'gone') continue;
      s.t += dt;
      const under = (y: number) => this.inside(s.x, y + 1) && !!this.dug[this.at(s.x, y + 1)] && !this.stones.some((q) => q !== s && q.state !== 'gone' && q.x === s.x && Math.abs(q.y - y - 1) < 0.6);
      // (it waits while he is below it, or on his way in or out of the place under it: it never starts to go before he has gone by)
      const h = this.him, below = h.state === 'in' && ((Math.abs(h.x - s.x) < 0.75 && h.y > s.y) || Math.hypot(h.x - s.x, h.y - s.y - 1) < 0.98);
      if (s.state === 'still' && under(s.y) && !below) { s.state = 'wobble'; s.t = 0; this.out.push('wobble'); }
      else if (s.state === 'wobble' && s.t >= DIG.wobble) {
        s.state = 'fall'; s.t = 0; s.hit = 0;
        this.dug[this.at(s.x, s.y)] = 1;
        this.down[this.at(s.x, s.y)] = 1;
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
    if (this.left > 0 && this.stones.filter((s) => s.state !== 'gone').length < this.keep) {
      if ((this.none += dt) >= DIG.recarve) {
        // (in whole earth over whole earth; when that has all been dug, in a tunnel with whole earth under it)
        const spots: Array<[number, number]> = [], poor: Array<[number, number]> = [];
        for (let y = 2; y < this.rows - 2; y++) for (let x = 1; x < this.cols - 1; x++) {
          if (this.dug[this.at(x, y + 1)] || this.rock[this.at(x, y)] || this.rock[this.at(x, y + 1)] || this.seeds.some((q) => !q.got && q.x === x && (q.y === y || q.y === y + 1)) || Math.abs(x - this.him.x) + Math.abs(y - this.him.y) <= 2) continue;
          if (!this.dug[this.at(x, y)]) spots.push([x, y]);
          else if (!this.beasts.some((b) => b.state !== 'gone' && Math.hypot(b.x - x, b.y - y) < 1.5) && !this.stoneAt(x, y)) poor.push([x, y]);
        }
        if (!spots.length) spots.push(...poor);
        this.none = 0;
        if (spots.length) { const [x, y] = spots[Math.floor(this.rnd() * spots.length)]; this.stones.push({ x, y, state: 'still', t: 0, hit: 0 }); this.out.push('carve'); }
      }
    } else this.none = 0;
  }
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
      if (this.opened(b)) { b.state = 'yawn'; b.until = this.t + DIG.yawn; this.out.push('wake'); }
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
      if (Math.hypot(b.x - b.fromX, b.y - b.fromY) > 1.6 && Math.hypot(b.x - cx, b.y - cy) < 0.3 && this.dug[this.at(cx, cy)] && !this.stoneAt(cx, cy)) {
        b.x = cx; b.y = cy; b.state = 'walk'; b.way = null; b.until = this.roam();
        this.out.push('out');
      }
      return;
    }
    let go = DIG.beast * dt;
    for (let guard = 0; go > 1e-9 && guard < 4; guard++) {
      const cx = Math.round(b.x), cy = Math.round(b.y);
      if (Math.abs(b.x - cx) < 1e-6 && Math.abs(b.y - cy) < 1e-6) {
        b.x = cx; b.y = cy;
        if (this.t >= b.until && h.state === 'in' && cy > 0) {
          b.state = 'eyes'; b.fromX = cx; b.fromY = cy; b.way = null;
          this.out.push('eyes');
          return;
        }
        const ways = WAYS.filter((w) => this.open(cx, cy, w) && !this.stoneAt(cx + DX[w], cy + DY[w]));
        if (!ways.length) { b.way = null; return; }
        const on = ways.filter((w) => !b.way || w !== BACK[b.way]), pick = on.length ? on : ways;
        // (mostly after him down his own tunnels, not always: it can be led, and it can be lost)
        const far = this.reach(), near = (w: Way) => { const nx = cx + DX[w], ny = cy + DY[w]; return far[this.at(nx, ny)] * 100 + Math.hypot(nx - this.tx, ny - this.ty); };
        b.way = this.rnd() < DIG.follow ? pick.reduce((a, w) => (near(w) < near(a) ? w : a)) : pick[Math.floor(this.rnd() * pick.length)];
      }
      const w = b.way!, f = w === 'left' || w === 'right' ? b.x * DX[w] : b.y * DY[w], next = Math.floor(f + 1 + 1e-6), d = Math.min(go, next - f);
      b.x += DX[w] * d; b.y += DY[w] * d;
      if (next - f - d < 1e-6) { b.x = Math.round(b.x); b.y = Math.round(b.y); }
      go -= d;
    }
  }
  /** is a sleeper's room joined to more than it was laid with */
  private opened(b: Beast): boolean {
    const seen = new Set([this.at(b.x, b.y)]), todo = [[b.x, b.y]];
    while (todo.length) {
      const [x, y] = todo.pop()!;
      for (const w of WAYS) {
        const nx = x + DX[w], ny = y + DY[w];
        if (!this.open(x, y, w) || seen.has(this.at(nx, ny))) continue;
        if (!this.hollow[this.at(nx, ny)]) return true;
        seen.add(this.at(nx, ny)); todo.push([nx, ny]);
      }
    }
    return false;
  }
  /** squares by open tunnel from where a beast thinks he is, 99 where none goes */
  private reach(): Uint8Array {
    const far = new Uint8Array(this.cols * this.rows).fill(99), x0 = Math.round(this.tx), y0 = Math.round(this.ty), todo = [[x0, y0]];
    far[this.at(x0, y0)] = 0;
    for (let i = 0; i < todo.length; i++) {
      const [x, y] = todo[i];
      for (const w of WAYS) { const k = this.at(x + DX[w], y + DY[w]); if (this.open(x, y, w) && far[k] === 99) { far[k] = far[this.at(x, y)] + 1; todo.push([x + DX[w], y + DY[w]]); } }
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
      for (const b of this.beasts) if (b.state !== 'gone' && b.state !== 'eyes' && b.under < 0 && Math.abs(b.x - s.x) < 0.55 && b.y - s.y > -0.3 && b.y - s.y < 0.8) { b.under = i; s.hit++; }
      if (h.state === 'in' && h.safe <= 0 && Math.abs(h.x - s.x) < 0.5 && h.y - s.y > -0.2 && h.y - s.y < 0.8) this.rubOut();
    });
    if (h.state !== 'in' || h.safe > 0) return;
    for (const b of this.beasts) if (b.state === 'walk' && b.under < 0 && Math.hypot(b.x - h.x, b.y - h.y) < DIG.touch) { this.rubOut(); return; }
  }
  private rubOut() {
    const h = this.him;
    h.state = 'rub'; h.t = 0; h.way = null;
    this.rubs++;
    this.out.push('rub');
    // (kind: every so many times one beast stays away)
    if (this.rubs % DIG.mercy === 0) {
      const b = this.beasts.find((q) => q.state !== 'gone' && q.under < 0);
      if (b) { b.state = 'gone'; this.out.push('away'); }
    }
  }
}
