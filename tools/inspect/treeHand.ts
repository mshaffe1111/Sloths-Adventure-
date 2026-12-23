/**
 * A HAND FOR THE NIGHT TREE (8-8; ENG-W6LIGHTS; src/game/nightTree.ts): it sees what the screen shows, and plays by the phone's own pad. `react` steps pass between what it sees and what it does.
 * It picks one: on its back, it goes up by the gap and rolls it to an end that is open; up and about, it goes under it and hops. `blind` hops wherever it stands and never looks.
 */
import type { NightTreePiece } from '../../src/game/pieces/nightTreePiece.ts';
import { BEASTS, boughY, TREE, topOf, type Beast, type Hollow } from '../../src/game/nightTree.ts';
export interface Pad { left?: boolean; right?: boolean; press?: boolean; jump?: boolean }
interface Me { x: number; y: number; vx: number; vy: number; grounded: boolean }

export class TreeHand {
  private air = 0; private second = false; private wait = 0; private past: Array<{ beasts: Beast[] }> = [];
  private going: { gap: number; side: number } | null = null;
  constructor(private readonly P: NightTreePiece, private readonly react = 6, private readonly blind = false) {}
  private storey(p: Me): number { const r = this.P.tree.r; for (let k = topOf(r); k > 0; k--) if (p.y <= boughY(r, k) + 3) return k; return 0; }
  /** the gap of storey `up`, its middle and half its width */
  private gap(up: number): { x: number; half: number; x0: number; x1: number } { const r = this.P.tree.r, row = r.boughs.filter((b) => b.up === up).sort((a, b) => a.x0 - b.x0); let best = { x: 0, half: 0, x0: 0, x1: 0 }; row.slice(1).forEach((b, i) => { const a = row[i].x1; if ((b.x0 - a) / 2 > best.half) best = { x: r.x + (a + b.x0) / 2, half: (b.x0 - a) / 2, x0: r.x + a, x1: r.x + b.x0 }; }); return best; }
  private to(p: Me, x: number, near = 8): Pad { return Math.abs(p.x - x) < near ? {} : p.x < x ? { right: true } : { left: true }; }
  /** up through the gap of the storey over him, and over to its `side` */
  private climb(p: Me, up: number, side: number): Pad {
    const g = this.gap(up);
    if (p.grounded) { this.air = 0; this.second = false; const at = g.x + side * Math.min(20, g.half - 26); if (Math.abs(p.x - at) > 12) return this.to(p, at, 6); return { press: true, jump: true }; }
    this.air++;
    const y = boughY(this.P.tree.r, up), lean = p.y < y + 30 ? (side > 0 ? { right: true } : { left: true }) : this.to(p, g.x + side * (g.half - 24), 5);
    if (!this.second && p.vy > -260) { this.second = true; return { press: true, jump: true, ...lean }; }
    return { jump: true, ...lean };
  }
  pad(p: Me): Pad {
    const T = this.P.tree, r = T.r;
    this.past.push({ beasts: T.beasts.map((b) => ({ ...b })) }); while (this.past.length > this.react + 1) this.past.shift();
    if (this.blind) { this.wait = (this.wait + 1) % 24; return this.wait === 0 ? { press: true, jump: true } : this.wait < 6 ? { jump: true } : {}; }
    const seen = this.past[0].beasts, me = this.storey(p);
    if (this.going) { const g = this.going; if (me >= g.gap) this.going = null; else if (!p.grounded) return this.climb(p, g.gap, g.side); else this.going = null; }
    if (!p.grounded) { this.air++; return { jump: this.air < 5 }; }
    this.air = 0;
    const open = T.hollows.filter((h) => h.full === null);
    if (T.calm >= 0) { const h = open[0]; if (!h) return {}; if (h.up === me) return Math.abs(p.x - h.x) < TREE.his - 8 ? {} : this.to(p, h.x); return this.travel(p, me, h.up, h.x); }
    // the one on its back it can still reach; else the nearest who is up
    const ends = (b: Beast, up = b.up): Hollow[] => { const h = open.filter((q) => q.up === up); return h.length || up <= 0 ? h : ends(b, up - 1); };
    const over = seen.map((b, i) => ({ b, i })).filter(({ b, i }) => b.mode === 'over' && T.beasts[i].mode === 'over' && b.up >= 0 && b.t > 0.6).sort((a, b) => Math.abs(a.b.up - me) - Math.abs(b.b.up - me))[0];
    if (over) {
      const { b } = over, h = ends(b).sort((q, k) => Math.abs(q.x - b.x) - Math.abs(k.x - b.x))[0];
      if (b.up !== me) return this.travel(p, me, b.up, b.x);
      // (which end: one that is open on this storey, or down by the gap)
      const side = h && h.up === b.up ? h.end : b.up > 0 ? Math.sign(this.gap(b.up).x - b.x) || 1 : 1;
      // (on the wrong side of it: over it first)
      if ((b.x - p.x) * side < 0) { if (Math.abs(b.x - p.x) < 80 && Math.abs(b.x - p.x) > 30) return { press: true, jump: true, ...(side > 0 ? { left: true } : { right: true }) }; return side > 0 ? { left: true } : { right: true }; }
      return side > 0 ? { right: true } : { left: true };
    }
    const upNow = seen.filter((b) => b.mode === 'stroll' && b.up > 0).sort((a, b) => Math.abs(a.up - 1 - me) - Math.abs(b.up - 1 - me) || Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
    if (!upNow) { const low = seen.find((b) => b.mode === 'stroll' && b.up === 0); if (low && r.log && T.log.left > 0 && me === 0) { const x = r.x + r.log.x; return Math.abs(p.x - x) < 14 ? { press: true, jump: true } : this.dodge(p, seen, this.to(p, x, 10)); } return this.dodge(p, seen, this.to(p, r.x + r.w * 0.55, 20)); }
    if (upNow.up - 1 !== me) return this.travel(p, me, upNow.up - 1, upNow.x);
    const lead = upNow.x + upNow.d * (BEASTS[upNow.kind].v || 90) * (this.react / 30 + 0.1), here = upNow.hop < 0;
    if (Math.abs(p.x - lead) < 26 && here) { const g = r.boughs.some((b) => b.up === upNow.up && p.x > r.x + b.x0 + 10 && p.x < r.x + b.x1 - 10); if (g) return { press: true, jump: true }; }
    return this.dodge(p, seen, this.to(p, lead, 14));
  }
  /** one who is up comes at him on his own storey: over it */
  private dodge(p: Me, seen: Beast[], go: Pad): Pad {
    const near = seen.find((b) => b.mode === 'stroll' && Math.abs(b.y - p.y) < 10 && Math.abs(b.x - p.x) < 95 && Math.abs(b.x - p.x) > 45);
    if (!near) return go; const side = Math.sign(near.x - p.x); return { press: true, jump: true, ...(side > 0 ? { right: true } : { left: true }) };
  }
  private travel(p: Me, me: number, to: number, x: number): Pad {
    if (to > me) { const g = this.gap(me + 1), side = x < g.x ? -1 : 1, q = this.climb(p, me + 1, side); if (q.press) this.going = { gap: me + 1, side }; return q; }
    return this.to(p, this.gap(me).x, 4);
  }
}
