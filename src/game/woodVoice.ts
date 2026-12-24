/**
 * woodVoice — "COME... WAIT!" (8-9, a gray toy; reference/design/v2/w8-picks.md, pitches P2 and P4; ENG-W6BASKET). The rule alone, no drawing, no engine:
 *  - THE LITTLE ONES do exactly what his voice says, and nothing by themselves: one tap, they come after him; the next, they sit where they are.
 *  - DOT IS ASLEEP ON HIS HEAD and talks when he lands hard (WOOD.loud: a second hop, or a drop as deep; a plain hop is quiet).
 *  - A MOTH as big as a door flies to where she said it, listens there, and flies home. It sees who runs, and carries him back to the last leaf; who sits with his hands over his mouth it never sees.
 * So the same word is the danger and the way through: say it THERE, and call them through HERE. A moth that sits on their road never leaves it by itself: waiting opens nothing.
 */
import type { Platform } from './types.ts';

export const WOOD = {
  /** he lands harder than this (px/s, in the step before he touches down): a hop's 652 at the most is quiet; two flicks land at 697 to 865, a drop of 130 px at 720 */
  loud: 690,
  /** a little one: how fast it runs, climbs and slides down (px/s), how near behind him it stops, one behind the other this far apart, and how high a step it climbs (px) */
  kid: { run: 205, climb: 240, slide: 420, near: 52, gap: 34, step: 210, body: 40 },
  /** a moth: it lifts its feelers this long (s), flies so fast (px/s) but never quicker than this (s), listens this long (Easy longer); it sees a runner so near to each side of it on the ground and in the air, and so far under it (px); asleep on the road nobody gets nearer; it hears so far */
  moth: { feelers: 0.45, fly: 560, least: 0.75, listens: 3, easy: 4, sees: 150, flying: 115, under: 270, asleep: 95, hears: 1100, carry: 380 },
  /** Dot's next word no sooner than this (s), and how long it stands in the air */
  word: { again: 0.35, stands: 1.6 },
} as const;
/** what she says, one after the other */
export const MUMBLES = ['...next branch...', '...mind the gap...', '...left. No. Left...', '...hold on tight...', '...that one\u2019s a leaf...'] as const;

export interface WoodRow {
  /** the little ones, asleep to him till his first call: where each sits */
  kids: ReadonlyArray<{ x: number; floor: number }>;
  /** the leaves they are carried back to (the last one behind them) */
  leaves: ReadonlyArray<{ x: number; floor: number }>;
  /** each moth's own place; `road`: it sits on their way and nobody gets by it; else it hangs over it and harms nobody till it is called */
  moths: ReadonlyArray<{ x: number; floor: number; road?: true }>;
  /** the little door they go in at */
  door: { x: number; floor: number };
}
export type KidMode = 'sits' | 'comes' | 'carried' | 'home';
export interface Kid { x: number; y: number; face: 1 | -1; mode: KidMode; /** it walks, for the drawing (px gone) */ gone: number; t: number; /** the farthest leaf it has come to */ leaf: number }
export interface Moth { row: WoodRow['moths'][number]; x: number; y: number; face: 1 | -1; at: 'home' | 'feelers' | 'flies' | 'listens' | 'carries' | 'back'; t: number; long: number; from: [number, number]; to: [number, number]; kid: number; word: number }
export interface WoodEvent { what: 'come' | 'wait' | 'word' | 'feelers' | 'lands' | 'caught' | 'set down' | 'shoved' | 'home'; who: number; x: number; y: number }
export interface Him { x: number; y: number; vy: number; grounded: boolean }

/** the floor a little one at (x, y) stands on or comes down on at x, and whether something stands in its way there: a step up it climbs, or a wall */
export function footing(platforms: readonly Platform[], x: number, y: number): { y: number; wall: boolean } | null {
  let up = Infinity, down = Infinity, wall = false;
  for (const p of platforms) {
    if (p.broken || x < p.x || x > p.x + p.width) continue;
    if (p.y < y - 3 && p.y + p.height > y - 6) { if (y - p.y <= WOOD.kid.step) up = Math.min(up, p.y); else wall = true; } else if (p.y >= y - 3) down = Math.min(down, p.y);
  }
  if (wall) return { y, wall: true };
  if (up < Infinity) return { y: up, wall: false };
  return down < y + 320 ? { y: down, wall: false } : null;
}

export class Wood {
  kids: Kid[]; moths: Moth[];
  /** what he last told them; null: he has not called yet */
  told: 'come' | 'wait' | null = null;
  words: Array<{ x: number; y: number; t: number; text: string }> = [];
  said = 0; caught = 0; private t = 0; private lastWord = -9; private fell = 0;
  constructor(readonly row: WoodRow, readonly easy: boolean) {
    this.kids = row.kids.map((k) => ({ x: k.x, y: k.floor, face: -1, mode: 'sits', gone: 0, t: 0, leaf: 0 }));
    this.moths = row.moths.map((m) => ({ row: m, x: m.x, y: m.floor, face: -1, at: 'home', t: 0, long: 0, from: [m.x, m.floor], to: [m.x, m.floor], kid: -1, word: -1 }));
  }
  get listens(): number { return this.easy ? WOOD.moth.easy : WOOD.moth.listens; }
  /** his voice: one tap calls them, the next bids them sit */
  tap(him: Him): WoodEvent[] {
    this.told = this.told === 'come' ? 'wait' : 'come';
    for (const k of this.kids) if (k.mode === 'sits' || k.mode === 'comes') { k.mode = this.told === 'come' ? 'comes' : 'sits'; k.t = 0; }
    return [{ what: this.told, who: -1, x: him.x, y: him.y }];
  }
  private send(m: Moth, x: number, y: number, at: Moth['at'], speed: number = WOOD.moth.fly) { m.from = [m.x, m.y]; m.to = [x, y]; m.long = Math.max(WOOD.moth.least, Math.hypot(x - m.x, y - m.y) / speed); m.t = 0; m.at = at; m.face = x < m.x ? -1 : 1; }
  /** she says something at (x, y): every moth in hearing comes */
  say(x: number, y: number): WoodEvent[] {
    if (this.t - this.lastWord < WOOD.word.again) return [];
    this.lastWord = this.t; const n = this.said++, out: WoodEvent[] = [{ what: 'word', who: n, x, y }]; this.words.push({ x, y, t: 0, text: MUMBLES[n % MUMBLES.length] });
    this.moths.forEach((m, i) => { if (m.at === 'carries' || Math.hypot(m.x - x, m.y - y) > WOOD.moth.hears) return; m.at = 'feelers'; m.t = 0; m.to = [x, y]; m.word = n; out.push({ what: 'feelers', who: i, x: m.x, y: m.y }); });
    return out;
  }
  step(dt: number, him: Him, platforms: readonly Platform[]): WoodEvent[] {
    this.t += dt; const out: WoodEvent[] = [];
    if (him.grounded && this.fell > WOOD.loud) out.push(...this.say(him.x, him.y));
    this.fell = him.grounded ? 0 : Math.max(him.vy, 0);
    for (const w of this.words) w.t += dt; this.words = this.words.filter((w) => w.t < WOOD.word.stands);
    this.walk(dt, him, platforms, out);
    this.moths.forEach((m, i) => this.fly(m, i, dt, him, out));
    return out;
  }
  private walk(dt: number, him: Him, platforms: readonly Platform[], out: WoodEvent[]) {
    const K = WOOD.kid; let nth = 0;
    this.kids.forEach((k, i) => {
      k.t += dt; if (k.mode === 'home' || k.mode === 'carried') return;
      this.row.leaves.forEach((l, j) => { if (Math.abs(k.x - l.x) < 40 && Math.abs(k.y - l.floor) < 30) k.leaf = Math.max(k.leaf, j); });
      const D = this.row.door; if (Math.abs(k.x - D.x) < 26 && Math.abs(k.y - D.floor) < 30) { k.mode = 'home'; k.t = 0; out.push({ what: 'home', who: i, x: k.x, y: k.y }); return; }
      const here = footing(platforms, k.x, k.y); if (here && !here.wall && here.y > k.y + 1) { k.y = Math.min(here.y, k.y + K.slide * dt); return; } if (here && here.y < k.y - 1) { k.y = Math.max(here.y, k.y - K.climb * dt); return; }
      if (k.mode !== 'comes') return;
      // (near the little door it goes in by itself; else to him, one behind the other)
      const door = Math.abs(D.x - k.x) < 170 && Math.abs(D.floor - k.y) < 60, dx = (door ? D.x : him.x) - k.x, stop = door ? 4 : K.near + K.gap * nth++; if (Math.abs(dx) <= stop) return;
      const d = Math.sign(dx) as 1 | -1, n = k.x + d * Math.min(K.run * dt, Math.abs(dx) - stop + 0.01); k.face = d;
      const next = footing(platforms, n + d * 8, k.y); if (!next || next.wall) return; // (a drop too deep, or a wall: it stands and looks)
      if (next.y < k.y - 4) { k.y = Math.max(next.y, k.y - K.climb * dt); if (k.y <= next.y + 1) k.x = n + d * 8; k.gone += K.climb * dt; return; }
      k.gone += Math.abs(n - k.x); k.x = n;
    });
  }
  private fly(m: Moth, i: number, dt: number, him: Him, out: WoodEvent[]) {
    const M = WOOD.moth; m.t += dt;
    if (m.at === 'feelers' && m.t >= M.feelers) this.send(m, m.to[0], m.to[1], 'flies');
    else if (m.at === 'flies' || m.at === 'back' || m.at === 'carries') {
      const u = Math.min(1, m.t / m.long), e = u * u * (3 - 2 * u), high = 90 + 0.12 * Math.abs(m.to[0] - m.from[0]);
      m.x = m.from[0] + (m.to[0] - m.from[0]) * e; m.y = m.from[1] + (m.to[1] - m.from[1]) * e - Math.sin(Math.PI * u) * high;
      const k = this.kids[m.kid]; if (m.at === 'carries' && k) { k.x = m.x; k.y = m.y + 26; k.t = 0; }
      if (u >= 1) {
        if (m.at === 'carries' && k) { k.x = m.to[0]; k.y = m.to[1]; k.mode = 'sits'; k.t = 0; m.kid = -1; out.push({ what: 'set down', who: i, x: k.x, y: k.y }); if (this.kids.every((q) => q.mode !== 'comes')) this.told = 'wait'; this.send(m, m.row.x, m.row.floor, 'back'); return; }
        m.at = m.at === 'flies' ? 'listens' : 'home'; m.t = 0; if (m.at === 'listens') out.push({ what: 'lands', who: i, x: m.x, y: m.y });
      }
    } else if (m.at === 'listens' && m.t >= this.listens) this.send(m, m.row.x, m.row.floor, 'back');
    // (on the ground, in the air on its way, and asleep on their road: a different width of it each time)
    const down = m.at === 'listens', air = m.at === 'flies' || m.at === 'back', bed = (m.at === 'home' || m.at === 'feelers') && !!m.row.road; if (!down && !air && !bed) return;
    const w = down ? M.sees : air ? M.flying : M.asleep, j = this.kids.findIndex((k) => k.mode === 'comes' && Math.abs(k.x - m.x) < w && k.y - m.y > -60 && k.y - m.y < (air ? M.under : 60));
    if (j >= 0) { const k = this.kids[j], l = this.row.leaves[k.leaf]; k.mode = 'carried'; k.t = 0; m.kid = j; this.caught++; out.push({ what: 'caught', who: j, x: k.x, y: k.y }); this.send(m, l.x, l.floor, 'carries', M.carry); return; }
    if (!air && Math.abs(him.x - m.x) < 72 && him.y > m.y - 120 && him.y < m.y + 30) out.push({ what: 'shoved', who: i, x: m.x, y: m.y });
  }
}
export function woodFaults(r: WoodRow): string[] {
  const bad: string[] = []; if (!r.kids.length) bad.push('nobody to call'); if (!r.leaves.length) bad.push('no leaf to be carried back to');
  for (const m of r.moths) for (const l of r.leaves) if (m.road && Math.abs(m.x - l.x) < WOOD.moth.asleep + 40 && Math.abs(m.floor - l.floor) < 120) bad.push(`the leaf at x ${l.x} lies under the moth at x ${m.x}`);
  return bad;
}
