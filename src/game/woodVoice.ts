/**
 * woodVoice — WHOEVER SPEAKS, EVERYBODY COMES (8-9, a gray toy; reference/design/v2/w8-picks.md, as the lead changed it at 4:10 PM on 12-24; ENG-W6BASKET). The rule alone, no drawing, no engine:
 *  - A WORD is a place. The little ones in hearing run to it and sit down there; so does every moth. Nobody follows by himself, and nobody has to be told to wait: they wait when nobody speaks.
 *  - HIS CALL (a tap) carries a little way. DOT, ASLEEP ON HIS HEAD, talks when he lands hard (WOOD.loud: a second hop, or a drop as deep), and she carries right across the wood.
 *  - A MOTH as big as a door comes down on the word, looks who said it, and flies home. Who sits or runs in its reach there is carried back to the last leaf; it shoves Pokey off.
 *  - THE NIGHT BLOOM over a hole: he hangs from it as long as a thumb holds him there, and what he calls from it goes over the hole on him. This one time he must hold on.
 *  So where he speaks is everything: on the ground the moth comes down on the little ones; from up on a branch they sit below it, where it never looks. And then he has to be gone from there, softly.
 */
import type { Platform } from './types.ts';

export const WOOD = {
  /** he lands harder than this (px/s, in the step before he touches down): a hop's 652 at the most is quiet; two flicks land at 697 to 865, a drop of 130 px at 720 */
  loud: 690,
  /** how far a word is heard (px): his, and hers */
  hears: { him: 520, dot: 860 },
  /** the bloom: his feet hang so far under it (px); he catches it so near, sideways and up or down; with no thumb on it he slips off after this long (s), and catches it again no sooner than this */
  bloom: { feet: 128, near: [44, 118], slips: 0.4, again: 0.6 },
  /** a little one: how fast it runs, climbs and slides down (px/s), how high a step it climbs (px: no branch), and side by side so far apart */
  kid: { run: 215, climb: 200, slide: 420, step: 62, gap: 28 },
  /** a moth: it lifts its feelers this long (s), flies so fast (px/s) but never quicker than this (s), looks this long (Easy shorter); its reach to each side, up and down (px) */
  moth: { feelers: 0.45, fly: 520, least: 0.85, looks: 2.2, easy: 1.7, reach: 86, tall: 70, carry: 400, beside: 74 },
  /** the next word no sooner than this (s), and how long it stands in the air */
  word: { again: 0.3, stands: 1.25, /** called so near over a hollow, they gather in it (px); and who is so far off (times the hearing) has heard something, and asks */ hollow: 70, hm: 2.4, /** and who is on its feet already hears him this much further: nobody is lost for being the slowest */ running: 1.6 },
} as const;
/** what she says goes with what he has just done: over something with a second hop, down off something, or nothing at all (W8-PITCH-2, 12-24) */
export const MUMBLES = { hop: ['...mind the gap...', '...left. No. Left...', '...two hops, Pokey...'], drop: ['...next branch...', '...that one\u2019s a leaf...', '...hold on tight...'], dream: ['...next branch...'] } as const;

export interface WoodRow {
  /** the little ones: where each sits */
  kids: ReadonlyArray<{ x: number; floor: number; /** its legs: this much of `run` (1) */ legs?: number; /** the smallest: the night light he carries is hers */ light?: true }>;
  /** a night bloom over a hole in their road */
  bloom?: { x: number; y: number; hole: readonly [number, number]; floor: number };
  /** the leaves they are carried back to (the last one they came by) */
  leaves: ReadonlyArray<{ x: number; floor: number }>;
  /** each moth's own place: asleep on their road, nobody gets by it */
  moths: ReadonlyArray<{ x: number; floor: number }>;
  /** the first time he sits up on something from x0 to x1 she says a word in her sleep, all by herself */
  dreams?: { x0: number; x1: number };
  /** soft hollows in their road, out of every sleeping moth's reach: where they sit safe (to look at: nothing goes by them) */
  hollows?: readonly number[];
  /** the little door they go in at */
  door: { x: number; floor: number };
}
export type KidMode = 'sits' | 'comes' | 'carried' | 'home';
export interface Kid { legs: number; light: boolean; x: number; y: number; face: 1 | -1; mode: KidMode; /** the word it runs to */ to: number; gone: number; t: number; leaf: number; /** a word too far off: it cups its ear, so much longer (s) */ hm: number }
export interface Moth { row: WoodRow['moths'][number]; x: number; y: number; face: 1 | -1; at: 'home' | 'feelers' | 'flies' | 'looks' | 'carries' | 'back'; t: number; long: number; from: [number, number]; to: [number, number]; kid: number }
export interface Word { x: number; y: number; t: number; text: string; dot: boolean; far: number }
export interface WoodEvent { what: 'call' | 'word' | 'feelers' | 'lands' | 'caught' | 'set down' | 'shoved' | 'home' | 'hangs' | 'slips' | 'dropped'; who: number; x: number; y: number }
export interface Him { x: number; y: number; vy: number; grounded: boolean; /** a thumb holds him */ held?: boolean }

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
  /** he hangs from the bloom, for so long (s); and no thumb has held him for so long */
  hang: { t: number; off: number } | null = null; private slipped = -9;
  private dreamt = 0; private readonly uttered = { hop: 0, drop: 0, dream: 0 };
  said = 0; calls = 0; caught = 0; private t = 0; private last = -9; private fell = 0; private stood = 0;
  constructor(readonly row: WoodRow, readonly easy: boolean) {
    this.kids = row.kids.map((k) => ({ legs: k.legs ?? 1, light: !!k.light, x: k.x, y: k.floor, face: -1, mode: 'sits', to: k.x, gone: 0, t: 0, leaf: 0, hm: 0 }));
    this.moths = row.moths.map((m) => ({ row: m, x: m.x, y: m.floor, face: -1, at: 'home', t: 0, long: 0, from: [m.x, m.floor], to: [m.x, m.floor], kid: -1 }));
  }
  /** how near she is to saying something, as he falls (0..1: at 1 she does when he lands): she stirs, so it is seen coming */
  get stirs(): number { return Math.min(1, this.fell / WOOD.loud); }
  get looks(): number { return this.easy ? WOOD.moth.easy : WOOD.moth.looks; }
  /** his voice */
  tap(him: Him): WoodEvent[] { return this.speak(him.x, him.y, false); }
  /** a word at (x, y): who hears it comes */
  speak(x: number, y: number, dot: boolean, far: number = dot ? WOOD.hears.dot : WOOD.hears.him, why: keyof typeof MUMBLES = 'hop'): WoodEvent[] {
    if (this.t - this.last < WOOD.word.again) return [];
    this.last = this.t; const n = dot ? this.said++ : this.calls++, out: WoodEvent[] = [{ what: dot ? 'word' : 'call', who: n, x, y }], hears = (q: { x: number; y: number }) => Math.hypot(q.x - x, q.y - y) <= far;
    this.words.push({ x, y, t: 0, dot, far, text: dot ? MUMBLES[why][this.uttered[why]++ % MUMBLES[why].length] : 'Come!' });
    const nest = this.row.hollows?.find((h) => Math.abs(h - x) < WOOD.word.hollow) ?? x; // (they gather in the hollow, if there is one right there)
    let i = 0; for (const k of [...this.kids].sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))) if ((k.mode === 'sits' ? hears(k) : k.mode === 'comes' && Math.hypot(k.x - x, k.y - y) < far * WOOD.word.running)) { k.mode = 'comes'; k.t = 0; const B = this.row.bloom, over = this.hang && !dot && B; k.to = over ? (k.x < B.x ? B.hole[1] + 46 + WOOD.kid.gap * (this.kids.length - i++) : k.x) : nest + (k.x < nest ? -1 : 1) * WOOD.kid.gap * (i % 2 ? -1 : 1) * (1 + (i++ >> 1)); k.hm = 0; } /* (beside him, never behind him: on the side it came from, the next on the other) */ else if ((k.mode === 'sits') && Math.hypot(k.x - x, k.y - y) < far * WOOD.word.hm) k.hm = 1.3;
    let sat = 0; [...this.moths.entries()].sort((a, b) => Math.abs(a[1].x - x) - Math.abs(b[1].x - x)).forEach(([j, m]) => { if (m.at === 'carries' || !hears(m)) return; /* (one of them right there; the next beside it, on the side it comes from) */ const beside = sat++ * WOOD.moth.beside * (m.x < x ? -1 : 1), top = this.hang && this.row.bloom ? this.row.bloom.y - 6 : y; /* (on the bloom itself, over his head) */ m.to = [x + beside, top - (this.hang ? Math.abs(beside) / 2 : 0)]; if (m.at === 'flies' || m.at === 'back') this.send(m, m.to[0], m.to[1], 'flies'); else { m.at = 'feelers'; m.t = 0; } out.push({ what: 'feelers', who: j, x: m.x, y: m.y }); });
    return out;
  }
  private send(m: Moth, x: number, y: number, at: Moth['at'], speed: number = WOOD.moth.fly) { m.from = [m.x, m.y]; m.to = [x, y]; m.long = Math.max(WOOD.moth.least, Math.hypot(x - m.x, y - m.y) / speed); m.t = 0; m.at = at; m.face = x < m.x ? -1 : 1; }
  step(dt: number, him: Him, platforms: readonly Platform[]): WoodEvent[] {
    this.t += dt; const out: WoodEvent[] = [];
    if (him.grounded && this.fell > WOOD.loud) out.push(...this.speak(him.x, him.y, true, WOOD.hears.dot, him.y - this.stood > 90 ? 'drop' : 'hop')); if (him.grounded) this.stood = him.y;
    this.fell = him.grounded ? 0 : Math.max(him.vy, 0);
    const d = this.row.dreams; if (d && this.dreamt >= 0) { this.dreamt = him.grounded && him.x > d.x0 && him.x < d.x1 && him.y < this.row.door.floor - 40 ? this.dreamt + dt : 0; if (this.dreamt > 0.35) { this.dreamt = -1; out.push(...this.speak(him.x, him.y, true, WOOD.hears.him, 'dream')); /* (only a mumble) */ } }
    for (const w of this.words) w.t += dt; this.words = this.words.filter((w) => w.t < WOOD.word.stands);
    this.bloom(dt, him, out);
    this.kids.forEach((k, i) => this.walk(k, i, dt, platforms, out)); this.moths.forEach((m, i) => this.fly(m, i, dt, him, out));
    return out;
  }
  private bloom(dt: number, him: Him, out: WoodEvent[]) {
    const B = this.row.bloom, W = WOOD.bloom; if (!B) return;
    if (!this.hang) { if (!him.grounded && this.t - this.slipped > W.again && Math.abs(him.x - B.x) < W.near[0] && Math.abs(him.y - B.y - W.feet) < W.near[1]) { this.hang = { t: 0, off: 0 }; out.push({ what: 'hangs', who: -1, x: B.x, y: B.y }); } return; }
    this.hang.t += dt; this.hang.off = him.held ? 0 : this.hang.off + dt; if (this.hang.off < W.slips) return;
    // (he lets go: whoever is on him goes down with him, and the fireflies carry them back to their leaf)
    this.hang = null; this.slipped = this.t; out.push({ what: 'slips', who: -1, x: B.x, y: B.y });
    this.kids.forEach((k, i) => { if (k.x < B.hole[0] || k.x > B.hole[1] || k.mode === 'home' || k.mode === 'carried') return; out.push({ what: 'dropped', who: i, x: k.x, y: k.y }); this.caught++; const l = this.row.leaves[k.leaf]; k.x = k.to = l.x; k.y = l.floor; k.mode = 'sits'; k.t = 0; });
  }
  /** what they stand on: the floors, and he himself while he hangs over the hole */
  private under(platforms: readonly Platform[], x: number, y: number) { const B = this.row.bloom; return this.hang && B && x > B.hole[0] - 2 && x < B.hole[1] + 2 && Math.abs(y - B.floor) < 8 ? { y: B.floor, wall: false } : footing(platforms, x, y); }
  private walk(k: Kid, i: number, dt: number, platforms: readonly Platform[], out: WoodEvent[]) {
    const K = WOOD.kid, B = this.row.bloom; k.t += dt; k.hm = Math.max(0, k.hm - dt); if (k.mode === 'home' || k.mode === 'carried') return;
    this.row.leaves.forEach((l, j) => { if (Math.abs(k.x - l.x) < 40 && Math.abs(k.y - l.floor) < 30) k.leaf = Math.max(k.leaf, j); });
    const D = this.row.door; if (Math.abs(k.x - D.x) < 20 && Math.abs(k.y - D.floor) < 30) { k.mode = 'home'; k.t = 0; out.push({ what: 'home', who: i, x: k.x, y: k.y }); return; }
    // (near the little door it goes in by itself)
    if (Math.abs(k.x - D.x) < 200 && Math.abs(k.y - D.floor) < 60) { k.mode = 'comes'; k.to = D.x; }
    const here = this.under(platforms, k.x, k.y); if (here && !here.wall && here.y > k.y + 1) { k.y = Math.min(here.y, k.y + K.slide * dt); return; } if (here && here.y < k.y - 1) { k.y = Math.max(here.y, k.y - K.climb * dt); return; }
    if (k.mode !== 'comes') return;
    const dx = k.to - k.x; if (Math.abs(dx) < 2) { k.mode = 'sits'; k.t = 0; return; }
    const d = Math.sign(dx) as 1 | -1, n = k.x + d * Math.min(K.run * k.legs * dt, Math.abs(dx)), next = this.under(platforms, n + d * 8, k.y); k.face = d;
    if (B && !this.hang && next && next.y > k.y + 40 && n + d * 8 > B.hole[0] && n + d * 8 < B.hole[1]) { k.mode = 'sits'; k.t = 0; return; } // (never down into the hole)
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
