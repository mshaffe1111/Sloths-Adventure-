/**
 * woodVoice — WHOEVER SPEAKS, EVERYBODY COMES (8-9, a gray toy; reference/design/v2/w8-picks.md, as the lead changed it at 4:10 PM on 12-24; ENG-W6BASKET). The rule alone, no drawing, no engine:
 *  - A WORD is a place. The little ones in hearing run to it and sit down there; so does every moth. Nobody follows by himself, and nobody has to be told to wait: they wait when nobody speaks.
 *  - HIS CALL (a tap) carries a little way. DOT, ASLEEP ON HIS HEAD, talks when he lands hard (WOOD.loud: a second hop, or a drop as deep), and she carries right across the wood.
 *  - A MOTH as big as a door comes down on the word, looks who said it, and flies home. Who sits or runs in its reach there is carried back to the last leaf; it shoves Pokey off.
 *  So where he speaks is everything: on the ground the moth comes down on the little ones; from up on a branch they sit below it, where it never looks. And then he has to be gone from there, softly.
 */
import type { Platform } from './types.ts';

export const WOOD = {
  /** he lands harder than this (px/s, in the step before he touches down): a hop's 652 at the most is quiet; two flicks land at 697 to 865, a drop of 130 px at 720 */
  loud: 690,
  /** how far a word is heard (px): his, and hers */
  hears: { him: 640, dot: 1500 },
  /** a little one: how fast it runs, climbs and slides down (px/s), how high a step it climbs (px: no branch), and side by side so far apart */
  kid: { run: 215, climb: 200, slide: 420, step: 62, gap: 30 },
  /** a moth: it lifts its feelers this long (s), flies so fast (px/s) but never quicker than this (s), looks this long (Easy shorter); its reach to each side, up and down (px) */
  moth: { feelers: 0.45, fly: 520, least: 0.85, looks: 2.2, easy: 1.7, reach: 92, tall: 70, carry: 400 },
  /** the next word no sooner than this (s), and how long it stands in the air */
  word: { again: 0.3, stands: 1.5 },
} as const;
/** what she says, one after the other */
export const MUMBLES = ['...next branch...', '...mind the gap...', '...left. No. Left...', '...hold on tight...', '...that one\u2019s a leaf...'] as const;

export interface WoodRow {
  /** the little ones: where each sits */
  kids: ReadonlyArray<{ x: number; floor: number }>;
  /** the leaves they are carried back to (the last one they came by) */
  leaves: ReadonlyArray<{ x: number; floor: number }>;
  /** each moth's own place: asleep on their road, nobody gets by it */
  moths: ReadonlyArray<{ x: number; floor: number }>;
  /** the little door they go in at */
  door: { x: number; floor: number };
}
export type KidMode = 'sits' | 'comes' | 'carried' | 'home';
export interface Kid { x: number; y: number; face: 1 | -1; mode: KidMode; /** the word it runs to */ to: number; gone: number; t: number; leaf: number }
export interface Moth { row: WoodRow['moths'][number]; x: number; y: number; face: 1 | -1; at: 'home' | 'feelers' | 'flies' | 'looks' | 'carries' | 'back'; t: number; long: number; from: [number, number]; to: [number, number]; kid: number }
export interface Word { x: number; y: number; t: number; text: string; dot: boolean }
export interface WoodEvent { what: 'call' | 'word' | 'feelers' | 'lands' | 'caught' | 'set down' | 'shoved' | 'home'; who: number; x: number; y: number }
export interface Him { x: number; y: number; vy: number; grounded: boolean }

/** the floor a little one at (x, y) stands on or comes down on at x; `wall`: something too high for it stands there; null: a drop too deep */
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
  kids: Kid[]; moths: Moth[]; words: Word[] = [];
  said = 0; calls = 0; caught = 0; private t = 0; private last = -9; private fell = 0;
  constructor(readonly row: WoodRow, readonly easy: boolean) {
    this.kids = row.kids.map((k) => ({ x: k.x, y: k.floor, face: -1, mode: 'sits', to: k.x, gone: 0, t: 0, leaf: 0 }));
    this.moths = row.moths.map((m) => ({ row: m, x: m.x, y: m.floor, face: -1, at: 'home', t: 0, long: 0, from: [m.x, m.floor], to: [m.x, m.floor], kid: -1 }));
  }
  get looks(): number { return this.easy ? WOOD.moth.easy : WOOD.moth.looks; }
  /** his voice */
  tap(him: Him): WoodEvent[] { return this.speak(him.x, him.y, false); }
  /** a word at (x, y): who hears it comes */
  speak(x: number, y: number, dot: boolean): WoodEvent[] {
    if (this.t - this.last < WOOD.word.again) return [];
    this.last = this.t; const far = dot ? WOOD.hears.dot : WOOD.hears.him, n = dot ? this.said++ : this.calls++, out: WoodEvent[] = [{ what: dot ? 'word' : 'call', who: n, x, y }], hears = (q: { x: number; y: number }) => Math.hypot(q.x - x, q.y - y) <= far;
    this.words.push({ x, y, t: 0, dot, text: dot ? MUMBLES[n % MUMBLES.length] : 'Come!' });
    let i = 0; for (const k of [...this.kids].sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))) if ((k.mode === 'sits' || k.mode === 'comes') && hears(k)) { k.mode = 'comes'; k.t = 0; k.to = x + (k.x < x ? -1 : 1) * WOOD.kid.gap * i++; }
    this.moths.forEach((m, j) => { if (m.at === 'carries' || !hears(m)) return; m.to = [x, y]; if (m.at === 'flies' || m.at === 'back') this.send(m, x, y, 'flies'); else { m.at = 'feelers'; m.t = 0; } out.push({ what: 'feelers', who: j, x: m.x, y: m.y }); });
    return out;
  }
  private send(m: Moth, x: number, y: number, at: Moth['at'], speed: number = WOOD.moth.fly) { m.from = [m.x, m.y]; m.to = [x, y]; m.long = Math.max(WOOD.moth.least, Math.hypot(x - m.x, y - m.y) / speed); m.t = 0; m.at = at; m.face = x < m.x ? -1 : 1; }
  step(dt: number, him: Him, platforms: readonly Platform[]): WoodEvent[] {
    this.t += dt; const out: WoodEvent[] = [];
    if (him.grounded && this.fell > WOOD.loud) out.push(...this.speak(him.x, him.y, true));
    this.fell = him.grounded ? 0 : Math.max(him.vy, 0);
    for (const w of this.words) w.t += dt; this.words = this.words.filter((w) => w.t < WOOD.word.stands);
    this.kids.forEach((k, i) => this.walk(k, i, dt, platforms, out)); this.moths.forEach((m, i) => this.fly(m, i, dt, him, out));
    return out;
  }
  private walk(k: Kid, i: number, dt: number, platforms: readonly Platform[], out: WoodEvent[]) {
    const K = WOOD.kid; k.t += dt; if (k.mode === 'home' || k.mode === 'carried') return;
    this.row.leaves.forEach((l, j) => { if (Math.abs(k.x - l.x) < 40 && Math.abs(k.y - l.floor) < 30) k.leaf = Math.max(k.leaf, j); });
    const D = this.row.door; if (Math.abs(k.x - D.x) < 20 && Math.abs(k.y - D.floor) < 30) { k.mode = 'home'; k.t = 0; out.push({ what: 'home', who: i, x: k.x, y: k.y }); return; }
    // (near the little door it goes in by itself)
    if (Math.abs(k.x - D.x) < 200 && Math.abs(k.y - D.floor) < 60) { k.mode = 'comes'; k.to = D.x; }
    const here = footing(platforms, k.x, k.y); if (here && !here.wall && here.y > k.y + 1) { k.y = Math.min(here.y, k.y + K.slide * dt); return; } if (here && here.y < k.y - 1) { k.y = Math.max(here.y, k.y - K.climb * dt); return; }
    if (k.mode !== 'comes') return;
    const dx = k.to - k.x; if (Math.abs(dx) < 2) { k.mode = 'sits'; k.t = 0; return; }
    const d = Math.sign(dx) as 1 | -1, n = k.x + d * Math.min(K.run * dt, Math.abs(dx)), next = footing(platforms, n + d * 8, k.y); k.face = d;
    if (!next || next.wall) { k.mode = 'sits'; k.t = 0; return; } // (as near as it can come)
    if (next.y < k.y - 4) { k.y = Math.max(next.y, k.y - K.climb * dt); if (k.y <= next.y + 1) k.x = n + d * 8; k.gone += K.climb * dt; return; }
    k.gone += Math.abs(n - k.x); k.x = n;
  }
  private fly(m: Moth, i: number, dt: number, him: Him, out: WoodEvent[]) {
    const M = WOOD.moth, shove = () => { if (Math.abs(him.x - m.x) < 72 && him.y > m.y - 110 && him.y < m.y + 30) out.push({ what: 'shoved', who: i, x: m.x, y: m.y }); }; m.t += dt;
    if (m.at === 'feelers' && m.t >= M.feelers) this.send(m, m.to[0], m.to[1], 'flies');
    else if (m.at === 'flies' || m.at === 'back' || m.at === 'carries') {
      const u = Math.min(1, m.t / m.long), e = u * u * (3 - 2 * u), high = 80 + 0.1 * Math.abs(m.to[0] - m.from[0]);
      m.x = m.from[0] + (m.to[0] - m.from[0]) * e; m.y = m.from[1] + (m.to[1] - m.from[1]) * e - Math.sin(Math.PI * u) * high;
      const k = this.kids[m.kid]; if (m.at === 'carries' && k) { k.x = m.x; k.y = m.y + 26; k.t = 0; }
      if (u >= 1) {
        if (m.at === 'carries' && k) { k.x = k.to = m.to[0]; k.y = m.to[1]; k.mode = 'sits'; k.t = 0; m.kid = -1; out.push({ what: 'set down', who: i, x: k.x, y: k.y }); this.send(m, m.row.x, m.row.floor, 'back'); return; }
        m.at = m.at === 'flies' ? 'looks' : 'home'; m.t = 0; if (m.at === 'looks') out.push({ what: 'lands', who: i, x: m.x, y: m.y });
      }
    } else if (m.at === 'looks' && m.t >= this.looks) this.send(m, m.row.x, m.row.floor, 'back');
    // (in the air, and with its feelers up for the next word, it takes nobody; where it sits, nobody gets by it)
    if (m.at !== 'looks' && m.at !== 'home') { if (m.at === 'feelers') shove(); return; }
    const D = this.row.door, j = this.kids.findIndex((k) => (k.mode === 'comes' || k.mode === 'sits') && Math.abs(k.x - m.x) < M.reach && Math.abs(k.y - m.y) < M.tall && Math.abs(k.x - D.x) > 60); // (on its mother's step nobody is taken)
    if (j >= 0) { const k = this.kids[j], l = this.row.leaves[k.leaf]; k.mode = 'carried'; k.t = 0; m.kid = j; this.caught++; out.push({ what: 'caught', who: j, x: k.x, y: k.y }); this.send(m, l.x, l.floor, 'carries', M.carry); return; }
    shove();
  }
}
export function woodFaults(r: WoodRow): string[] {
  const bad: string[] = []; if (!r.kids.length) bad.push('nobody to call'); if (!r.leaves.length) bad.push('no leaf to be carried back to');
  for (const m of r.moths) for (const l of r.leaves) if (Math.abs(m.x - l.x) < WOOD.moth.reach + 40 && Math.abs(m.floor - l.floor) < 120) bad.push(`the leaf at x ${l.x} lies under the moth at x ${m.x}`);
  return bad;
}
