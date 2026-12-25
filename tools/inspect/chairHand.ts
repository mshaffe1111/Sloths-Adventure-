/**
 * A HAND FOR THE WALL OF CHAIRS (ENG-W6LIGHTS; src/game/chairWall.ts): it fills a carving's chairs in any order it is told (pictures/cross.ts, by looking: a foot, a shadow), and climbs a wall
 * by what it sees: the next chair, a leaning flick from the one it stands on. One step at a time, the pad it wants, so it plays the headless engine and the page alike. No list of times.
 */
import type { CrossGame } from '../../src/game/pictures/cross.ts';
import { PHYS } from '../../src/game/physics.ts';
import type { Way } from '../../src/game/pictures/picture.ts';

/** the way he wants now in the first crossing, `order` the chairs' columns on the board (0 2 4 6 8); null: wait */
export function crossWay(g: CrossGame, order: readonly number[]): Way | null {
  const h = g.him, chair = order[g.squares.length];
  if (h.state !== 'in' || h.hop < 1 || chair === undefined) return null;
  const bad = (x: number, y: number) => { const l = g.lane(y); return !g.free(x, y) || (!!l && (g.foot(l, x) || g.shadow(l, x))); }, side: Way | null = h.x === chair ? null : chair > h.x ? 'right' : 'left', sx = h.x + (side === 'right' ? 1 : side === 'left' ? -1 : 0);
  const lane = g.lane(h.y), want: Array<[Way, number, number]> = [];
  // (he goes along on the floor before the chairs' row, or any floor between; under the feet he only goes on, or gets out)
  if (side && !lane) want.push([side, sx, h.y]);
  if (h.y !== 2 || h.x === chair) if (h.y > 1 || h.x === chair) want.push(['up', h.x, h.y - 1]);
  if (lane && bad(h.x, h.y)) want.push(['down', h.x, h.y + 1]);
  const go = want.find(([, x, y]) => !bad(x, y));
  return go ? go[0] : null;
}

export interface HopPad { left?: boolean; right?: boolean; press?: boolean; jump?: boolean }
/** his hop to a seat: `t` steps since he set out. Up: he jumps at once, steering over; over his double jump's reach or far across, a second flick at the top. Down or level: he walks off and steers */
export class Hop {
  t = -1; private second = false; private wide: boolean | undefined; private side: 1 | -1 | undefined; private down = false; /** he set out for a lower one (not: he came down past a higher one) */ private lower: boolean | undefined;
  constructor(readonly to: { x: number; y: number }, private readonly react = 0, private readonly off: 1 | -1 = 1, /** he does not look: one hop, and a second only where it is far, whatever is or is not there */ private readonly blind = false) {}
  pad(p: { x: number; y: number; vx: number; vy: number; grounded: boolean }): HopPad {
    this.t++;
    this.lower ??= this.to.y > p.y + 10;
    const dx = this.to.x - p.x, near = Math.abs(dx) < 12 + Math.abs(p.vx) * 0.06, go: HopPad = near ? {} : dx > 0 ? { right: true } : { left: true };
    if (this.t < this.react) return {};
    const u = this.t - this.react, up = p.y - this.to.y;
    if (p.grounded && u > 0 && Math.abs(p.y - this.to.y) < 6) return near ? {} : go;
    // (in the air on his way to a lower one: as fast as brings him over it by the time he is down there, no faster)
    if ((this.side !== undefined || this.down) && !p.grounded) {
      let T = 0, y = p.y, v = p.vy;
      while ((v < 0 || y < this.to.y) && T < 90) { v = Math.min(PHYS.maxFall, v + (v < 0 ? PHYS.gravUp : PHYS.gravDown) / 30); y += v / 30; T++; }
      const want = (dx / Math.max(1, T)) * 30;
      // (too far for this hop: his second, at its top)
      if (this.down && !this.second && p.vy > -40 && Math.abs(want) > 290) { this.second = true; return { ...go, press: true, jump: true }; }
      return { ...(p.vx < want - 40 ? { right: true } : p.vx > want + 40 ? { left: true } : {}), jump: this.down && p.vy < 0 };
    }
    // (further across than he falls while he runs off: one hop, even going down)
    if (this.to.y > p.y + 10 && p.grounded && this.side === undefined && Math.abs(dx) > 105) { this.down = true; return { ...go, press: u % 20 === 0, jump: true }; }
    // (off the end on its side, and back to it as he falls; right over it, off either end: never to and fro over it)
    if (this.to.y > p.y + 10 && p.grounded && !this.lower) return near ? (this.off > 0 ? { right: true } : { left: true }) : go;
    if (this.to.y > p.y + 10 && p.grounded) { this.side ??= near ? this.off : dx > 0 ? 1 : -1; return this.side > 0 ? { right: true } : { left: true }; }
    if (u === 0) return { ...go, press: true, jump: true };
    if (this.blind) { this.wide ??= Math.abs(dx) > 150; if (!p.grounded && !this.second && this.wide && p.vy > -40) { this.second = true; return { ...go, press: true, jump: true }; } return { ...go, jump: p.vy < 0 }; }
    if (!p.grounded && !this.second && p.vy > -40 && (up > 4 || Math.abs(dx) > (up < -10 ? 150 : 70))) { this.second = true; return { ...go, press: true, jump: true }; }
    if (p.grounded && u % 20 === 19) { this.second = false; return { ...go, press: true, jump: true }; }
    return { ...go, jump: p.vy < 0 };
  }
}

/** what the hand for a wall that asks needs of it (pieces/chairWallPiece.ts) */
interface AskWall { laid: { row: { x: number; floor: number; beyond?: { x: number; y: number } }; seats: number[]; guest: number }; run: { got: number[]; ask: { at: number; other: number } | null }; seats: Array<{ x: number; y: number; width: number; broken?: boolean }>; guest?: { x: number; y: number; width: number; broken?: boolean } }
/**
 * A HAND FOR THE WALL THAT ASKS (chairWall.ts 'asks'): from the ground to the eleventh and the ledge behind it, by what is out. `knows` the chance it knows who was next; wrong once, it has learned
 * (`learns`). `react` steps it looks, each time. Counts how often it was wrong, and the longest from a fall till it stood at its question again (steps)
 */
export class AskHand {
  /** what it took for the wrong one: chairs it chose, not ones it came by */
  wrong = 0; misses = 0; back = 0; private goal = ''; private hop: Hop | null = null; private readonly known = new Set<number>(); private fell = -1; private at = -1; private t = 0; private asked = '';
  private take = 'right'; private seed: number;
  constructor(private readonly w: AskWall, private readonly react = 0, private readonly knows = 1, private readonly learns = true, seed = 1, /** the eleventh goes down with him: its seat, how deep it ends, and the ledge he steps on to there */ private readonly his?: { id: number; seat: { y: number }; end: number; to: { x: number; y: number } }) { this.seed = seed; }
  private rnd() { this.seed = (this.seed * 48271) % 2147483647; return this.seed / 2147483647; }
  done(p: { grounded: boolean; x?: number; y: number }): boolean { if (this.his) return p.grounded && Math.abs(p.y - this.his.to.y) < 4 && (p.x ?? 0) > this.his.to.x - 30; return p.grounded && p.y < this.w.laid.row.beyond!.y - 20; }
  pad(p: { x: number; y: number; vx: number; vy: number; grounded: boolean }, on: number): HopPad {
    const { w } = this, r = w.laid.row, b = r.beyond!, sillY = r.floor - 480; this.t++;
    if (!p.grounded) return this.hop?.pad(p) ?? {};
    // (he sits, and lets it take him down; then off it)
    if (this.his && on === this.his.id) { if (this.his.seat.y < this.his.end - 1) { this.goal = 'sits'; const d = b.x - p.x; return Math.abs(d) < 24 ? {} : d > 0 ? { right: true } : { left: true }; } return { right: true }; }
    const i = w.laid.seats.indexOf(on), wrong = on === w.laid.guest;
    // (come by it on its way to the right one: on)
    if (wrong && this.take === 'right' && this.hop) return this.hop.pad(p);
    if (wrong && this.goal !== 'wrong') { this.wrong++; if (this.learns) this.known.add(this.at); this.goal = 'wrong'; this.asked = ''; this.hop = null; }
    if (wrong) return {};
    const place = i >= 0 ? `${i}` : p.y > r.floor - 60 ? 'ground' : Math.abs(p.y - sillY) < 4 ? 'sill' : Math.abs(p.y - b.y) < 4 ? 'eleventh' : 'top';
    if (i >= 0 && i === this.at - 1 && this.fell >= 0) { this.back = Math.max(this.back, this.t - this.fell); this.fell = -1; }
    if ((place === 'ground' || place === 'sill') && this.at > 0 && this.fell < 0 && this.goal === 'wrong') this.fell = this.t;
    let to: { x: number; y: number } | null = null; const mid = (q: { x: number; y: number; width: number }) => ({ x: q.x + q.width / 2, y: q.y });
    const flight = i >= 0 ? Math.floor(i / 5) : -1, next = i + 1;
    if (place === 'ground' || place === 'sill') {
      const k = place === 'ground' ? 0 : 5, q = w.seats[k]; if (!q.broken) to = mid(q);
      // (it goes under it first)
      if (to && Math.abs(to.x - p.x) > 75) { this.goal = ''; this.hop = null; return to.x > p.x ? { right: true } : { left: true }; }
    } else if (place === 'eleventh') to = { x: b.x + 215, y: b.y - 40 };
    else if (place === 'top') return {};
    else if (i === 4) to = { x: r.x + 125, y: sillY };
    else if (i === 9) to = b;
    else if (next % 5 < w.run.got[flight]) { if (!w.seats[next].broken) to = mid(w.seats[next]); }
    else if (next % 5 === 4) { if (!w.seats[next].broken) to = mid(w.seats[next]); }
    else if (w.run.ask?.at === next && w.guest && !w.guest.broken && !w.seats[next].broken) {
      // (one choice each time it is asked)
      const key = `${next}`; if (this.asked !== key || this.goal !== place) { this.asked = key; this.take = this.known.has(next) || this.rnd() < this.knows ? 'right' : 'other'; }
      this.at = next; to = this.take === 'right' ? mid(w.seats[next]) : mid(w.guest);
    }
    if (place !== this.goal || (this.hop && this.hop.t > 90)) { if (this.hop && place === this.goal) this.misses++; this.goal = place; this.hop = to && new Hop(to, this.react); }
    if (!this.hop && to) this.hop = new Hop(to, this.react);
    return this.hop?.pad(p) ?? {};
  }
}
