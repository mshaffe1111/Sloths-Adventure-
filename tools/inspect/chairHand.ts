/**
 * A HAND FOR THE WALL OF CHAIRS (ENG-W6LIGHTS; src/game/chairWall.ts): it fills a carving's chairs in any order it is told (pictures/cross.ts, by looking: a foot, a shadow), and climbs a wall
 * by what it sees: the next chair, a leaning flick from the one it stands on. One step at a time, the pad it wants, so it plays the headless engine and the page alike. No list of times.
 */
import type { CrossGame } from '../../src/game/pictures/cross.ts';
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
  t = -1; private second = false; private wide: boolean | undefined;
  constructor(readonly to: { x: number; y: number }, private readonly react = 0, private readonly off: 1 | -1 = 1, /** he does not look: one hop, and a second only where it is far, whatever is or is not there */ private readonly blind = false) {}
  pad(p: { x: number; y: number; vx: number; vy: number; grounded: boolean }): HopPad {
    this.t++;
    const dx = this.to.x - p.x, near = Math.abs(dx) < 12 + Math.abs(p.vx) * 0.06, go: HopPad = near ? {} : dx > 0 ? { right: true } : { left: true };
    if (this.t < this.react) return {};
    const u = this.t - this.react, up = p.y - this.to.y;
    if (p.grounded && u > 0 && Math.abs(p.y - this.to.y) < 6) return near ? {} : go;
    // (far across: a hop, even going down)
    if (this.to.y > p.y + 10 && p.grounded && Math.abs(dx) > 125) return { ...go, press: u % 20 === 0, jump: true };
    // (right over it on a ledge's end: off the end, and back to it as he falls)
    if (this.to.y > p.y + 10 && p.grounded) return near ? (this.off > 0 ? { right: true } : { left: true }) : go;
    if (u === 0) return { ...go, press: true, jump: true };
    if (this.blind) { this.wide ??= Math.abs(dx) > 150; if (!p.grounded && !this.second && this.wide && p.vy > -40) { this.second = true; return { ...go, press: true, jump: true }; } return { ...go, jump: p.vy < 0 }; }
    if (!p.grounded && !this.second && p.vy > -40 && (up > 4 || Math.abs(dx) > (up < -10 ? 150 : 90))) { this.second = true; return { ...go, press: true, jump: true }; }
    if (p.grounded && u % 20 === 19) { this.second = false; return { ...go, press: true, jump: true }; }
    return { ...go, jump: p.vy < 0 };
  }
}
