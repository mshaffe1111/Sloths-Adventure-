/**
 * A HAND FOR THE SUN AND ITS LEAVES (8-1; ENG-W5T; src/game/sunLeaves.ts): it sees what the screen showed `react` steps ago, and plays by the pad. Three ways to play it, to ask if there is more to it than
 * walking along:   middle  he goes on when the next leaf is open     front  he leaps as it is about to open, to be thrown     back  he waits till his own folds, and leaps off it
 *   new  nobody has told him anything: he goes on when the next leaf lies open, and where he cannot get up he hops at it again and again
 */
import type { SunPiece } from '../../src/game/pieces/sunPiece.ts';
import { SUN, sunAt, type LeafIs } from '../../src/game/sunLeaves.ts';
export interface Pad { left?: boolean; right?: boolean; press?: boolean; jump?: boolean }
interface Me { x: number; y: number; vx: number; vy: number; grounded: boolean; jumpsLeft: number }
export type Style = 'middle' | 'front' | 'back' | 'new';
export class SunHand {
  private past: Array<{ s: number; is: LeafIs[]; t: number[] }> = [];
  private to = -1; private held = 0; private seed: number; private off = 0;
  /** steps it did nothing, the longest of them */
  still = 0; most = 0;
  constructor(private readonly P: SunPiece, private readonly react = 9, readonly style: Style = 'middle', seed = 1) { this.seed = seed * 7919 + 13; }
  private rnd(): number { this.seed = (this.seed * 48271) % 2147483647; return this.seed / 2147483647; }
  pad(p: Me): Pad {
    const q = this.think(p); if (q.left || q.right || q.press || q.jump) this.still = 0; else this.most = Math.max(this.most, ++this.still);
    return q;
  }
  private think(p: Me): Pad {
    const S = this.P.sun, L = S.row.leaves;
    this.past.push({ s: S.s, is: S.leaves.map((l) => l.is), t: S.leaves.map((l) => l.t) }); while (this.past.length > this.react + 1) this.past.shift();
    const seen = this.past[0], half = (i: number) => (L[i].w ?? SUN.wide) / 2;
    if (p.grounded) {
      this.held = 0;
      const on = L.findIndex((l, i) => Math.abs(l.x - p.x) < half(i) + 20 && Math.abs(l.y - p.y) < 6);
      const next = L.findIndex((l) => l.x > p.x + (on >= 0 ? half(on) * 0.9 : 40));
      if (next < 0) { const last = L[L.length - 1]; if (on >= 0 && p.x > last.x + half(L.length - 1) - 24) { this.held = 1; return { right: true, press: true, jump: true }; } return { right: true }; }
      if (this.to !== next) { this.to = next; this.off = (this.rnd() - 0.5) * 24; }
      // when will its light be on it: from where the sun was seen, and how it goes
      let opens = 0; const v = S.row.road[sunAt(S.row.road, seen.s).leg]?.v ?? SUN.v;
      if (seen.is[next] === 'bud') { const a = sunAt(S.row.road, seen.s); opens = Math.max(0, (L[next].x - SUN.r * a.big - a.x) / v) + 0.0; if (!S.on) opens = 9; }
      const edge = on >= 0 ? L[on].x + half(on) - 16 : 500, air = 0.6 + (p.y - L[next].y) / 900;
      // (a storey up: his own jumps are too low; he has tried. It is off his own as it folds)
      if (this.style === 'new' && on >= 0 && L[next].y < p.y - 185) { this.held = 1; if (this.rnd() < 0.09) return { press: true, jump: true }; return Math.abs(p.x - L[on].x) > 24 ? (p.x < L[on].x ? { right: true } : { left: true }) : {}; }
      if (on >= 0 && L[next].y < p.y - 185) { if (seen.is[on] === 'folds') { this.held = 1; return { press: true, jump: true, ...(L[next].x > p.x + 60 ? { right: true } : {}) }; } const rest = L[on].x + 14; return Math.abs(p.x - rest) < 14 ? {} : p.x < rest ? { right: true } : { left: true }; }
      const go = this.style === 'middle' || this.style === 'new' ? seen.is[next] === 'open' && L[next].x < sunAt(S.row.road, seen.s).x + SUN.r * 0.6 : this.style === 'front' ? opens < air - 0.1 + (this.rnd() - 0.5) * 0.12 : on < 0 ? seen.is[next] === 'open' : seen.is[on] === 'folds' || (seen.is[on] === 'open' && this.past[0].t[on] > 9);
      if (!S.on && on < 0) return { right: true };
      if (this.style === 'back' && on >= 0) { if (go) { this.held = 1; return { right: true, press: true, jump: true }; } return p.x < edge - 20 ? { right: true } : {}; }
      if (!go) { const rest = on >= 0 ? L[on].x + half(on) - 44 : 440; return p.x < rest - 8 ? { right: true } : p.x > rest + 22 ? { left: true } : {}; }
      if (p.x < edge) return { right: true };
      this.held = 1; return { right: true, press: true, jump: true };
    }
    // in the air: over to the leaf that will lie open where he can come down: the one its way of playing likes best; once more if it would fall short
    const falls = (y: number) => (p.vy < 0 ? -p.vy / 1900 + Math.sqrt((2 * Math.max(0, y - p.y + (p.vy * p.vy) / 3800)) / 2500) : (-p.vy + Math.sqrt(p.vy * p.vy + 5000 * Math.max(0, y - p.y))) / 2500);
    const a = sunAt(S.row.road, seen.s + (S.on ? (this.react / 30) * SUN.v : 0)), v = S.row.road[a.leg]?.v ?? SUN.v, R = SUN.r * a.big;
    let to = -1, best = -Infinity;
    L.forEach((l, k) => {
      const t = falls(l.y), far = Math.abs(l.x - p.x) - half(k) + 14, sun = a.x + v * t;
      const high = p.y - (p.vy < 0 ? (p.vy * p.vy) / 3800 : 0) - (p.jumpsLeft > 0 ? 70 : 0); if (l.y < high) return;
      if (far > 270 * (t + (p.jumpsLeft > 0 ? 0.45 : 0)) || l.x > sun + R + 14 || l.x < sun - R - v * SUN.droop + 20 || (p.vy > -100 && p.y > l.y + 20 && !p.jumpsLeft)) return;
      const like = this.style === 'front' ? l.x : this.style === 'back' ? -Math.abs(l.x - (sun - R * 0.35)) : -Math.abs(l.x - (sun + R * 0.1));
      if (like > best) { best = like; to = k; }
    });
    if (to < 0) to = L.findIndex((l) => l.x > p.x - 20);
    if (to < 0) return { right: true };
    const time = falls(L[to].y);
    const x = L[to].x + this.off, need = Math.abs(x - p.x) - half(to) + 12, y = L[to].y;
    const press = p.jumpsLeft > 0 && p.vy > -60 && (need > 270 * time || p.y > y - 14) && this.held > 6;
    this.held++;
    const way = p.x < x - 10 ? { right: true } : p.x > x + 10 ? { left: true } : {};
    return { ...way, press, jump: press || this.held < 9 };
  }
}
