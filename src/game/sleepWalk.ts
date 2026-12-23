/**
 * sleepWalk — HE GOES ON, ASLEEP (8-1, reference/design/v2/w8-1-plan.md): a night bloom's row may name a ROAD in place of boughs (sleepBloom.ts
 * BloomRow.walk). He gets up with his eyes shut and walks it by himself; a thumb does one thing, it hops him. The rule and its state, plain and
 * pure: no canvas, no engine, no stage. pieces/sleepPiece.ts runs it and places him; pieces/roadLook.ts draws it.
 *
 *   ROAD    storeys walked one after another, each from x0 to x1 at y, joined at their ends by a curl up (or down) round the side; HOLES in it
 *   HOP     any fresh touch: up off the road and HOP.px along it, whatever is under him
 *   MARK    on Easy at every hole, else at the row's first `waits`: he marks time at its near edge till a thumb hops him
 *   A MISS  he steps into a hole: the lights sink under him like a hand and set him on the soft floor below. Never frightening, never a heart
 *   THE END he stops on the last of it, on a floor, and his eyes open
 */
export interface Storey { x0: number; x1: number; y: number; holes?: ReadonlyArray<{ x: number; w: number }> }
export interface WalkRow {
  storeys: Storey[];
  /** the soft floor under all of it (its top): where a miss sets him */
  soft: number;
  /** holes he marks time at on Normal, from the first (and at every one up to one he has missed: nobody sleeps the same road three times for one hole) */
  waits?: number;
  /** GRAY STAND-IN for what it winds round: a trunk this wide, to this top; and two who talk on a limb by it (their feet) */
  round?: { x: number; w: number; top: number; /** in the evening's and the night's colours, for a row in paint */ paint?: true };
  talk?: { x: number; y: number };
  /** he wakes and what he saw asleep stays (the night has come) */
  stays?: true;
  /** two or three lines said as it ends, one after another, each by whom */
  closing?: ReadonlyArray<readonly [import('./speaker.ts').SayWho, string]>;
}
export const WALK = {
  /** along the road (px/s); in the black, then the picture coming back, then standing while the lights settle into the road, before he goes (s) */
  speed: 120, black: 1.3, clear: 0.6, look: 1.7,
  /** a hop: how long, how far along the road, how high */
  hop: { secs: 0.63, px: 150, up: 74 },
  /** a touch this long before he lands is kept (s); his feet hold this far over a hole's edge (px) */
  early: 0.18, foot: 10,
  /** set down by the lights at this speed (px/s) */
  sink: 230,
  /** woken on it, he stands and sees where he is this long before the lights are gone (s) */
  startle: 0.95,
  /** a curl's bulge past the storeys' ends (px) */
  curl: 30,
  /** the most a stretch of it hangs under its line (px) */
  sag: 9,
  /** THE END of a level that ends here: he stands a moment; the road rises light by light from its foot, over `rise`, each up for `up`; the lines, one
   *  each `line` (four or five words are read in 4 s, and nobody has to tap one away at an ending), from `first`; the last of it is held for `rest` (s) */
  close: { first: 0.9, line: 4.2, wait: 1.6, rise: 4.6, up: 2.6, rest: 1.2 },
} as const;

interface Pt { x: number; y: number }
export interface Road { pts: Pt[]; at: number[]; len: number; holes: Array<{ a: number; b: number }>; soft: number }

export function walkFaults(r: WalkRow, name: string): string[] {
  const out: string[] = [];
  if (!r.storeys.length) return [`${name}: a road of no storeys`];
  r.storeys.forEach((s, i) => {
    const lo = Math.min(s.x0, s.x1), hi = Math.max(s.x0, s.x1), next = r.storeys[i + 1];
    for (const h of s.holes ?? []) {
      if (h.x - h.w / 2 < lo + 20 || h.x + h.w / 2 > hi - 20) out.push(`${name}, storey ${i + 1}: the hole at ${h.x} is at its end`);
      if (h.w - 2 * WALK.foot > WALK.hop.px - 40) out.push(`${name}, storey ${i + 1}: the hole at ${h.x} is ${h.w} wide, a hop is ${WALK.hop.px}`);
    }
    if (next && Math.abs(next.x0 - s.x1) > 60) out.push(`${name}, storey ${i + 2} begins ${Math.abs(next.x0 - s.x1)} px from where the one before it ends`);
    if (s.y > r.soft - 40) out.push(`${name}, storey ${i + 1}: under its own soft floor`);
  });
  return out;
}

export function layRoad(r: WalkRow): Road {
  const pts: Pt[] = [], holes: Road['holes'] = [], at: number[] = [];
  let len = 0;
  const add = (p: Pt) => { const q = pts[pts.length - 1]; if (q) len += Math.hypot(p.x - q.x, p.y - q.y); pts.push(p); at.push(len); };
  r.storeys.forEach((s, i) => {
    const d = Math.sign(s.x1 - s.x0) || 1;
    add({ x: s.x0, y: s.y });
    for (const h of [...(s.holes ?? [])].sort((u, v) => (u.x - v.x) * d)) { const m = len + Math.abs(h.x - s.x0); holes.push({ a: m - h.w / 2, b: m + h.w / 2 }); }
    add({ x: s.x1, y: s.y });
    const n = r.storeys[i + 1];
    if (n) for (let k = 1; k < 10; k++) { const u = k / 10; add({ x: s.x1 + (n.x0 - s.x1) * u + d * WALK.curl * Math.sin(Math.PI * u), y: s.y + (n.y - s.y) * (u - Math.sin(2 * Math.PI * u) / (2 * Math.PI) * 0.6) }); }
  });
  return { pts, at, len, holes, soft: r.soft };
}
/** the place `s` px along the road, and which way he faces there */
/** how far the road hangs under its line at s (px): each stretch between two holes a little, like a rope laid for him; at its ends not at all */
export function sagAt(r: Road, s: number): number {
  let a = 0, z = r.len;
  for (const h of r.holes) { if (s >= h.b) a = h.b; else { if (s > h.a) return 0; z = h.a; break; } }
  const u = (s - a) / Math.max(1, z - a);
  return u <= 0 || u >= 1 ? 0 : Math.min(WALK.sag, (z - a) * 0.03) * Math.sin(Math.PI * u);
}
export function onRoad(r: Road, s: number): Pt & { dir: -1 | 1 } {
  let i = 1;
  while (i < r.at.length - 1 && r.at[i] < s) i++;
  const a = r.pts[i - 1], b = r.pts[i], u = Math.max(0, Math.min(1, (s - r.at[i - 1]) / Math.max(1e-6, r.at[i] - r.at[i - 1])));
  return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, dir: b.x < a.x ? -1 : 1 };
}

export type WalkPhase = 'look' | 'walk' | 'startle' | 'sink' | 'down' | 'end';
export type WalkEvent = 'go' | 'mark' | 'hop' | 'land' | 'step' | 'miss' | 'down' | 'end' | 'woken';
export interface WalkRun {
  phase: WalkPhase;
  t: number;
  /** along the road (px); in a hop for this long (s, under 0 on his feet), and so far over the road (px) */
  s: number;
  air: number;
  up: number;
  /** he marks time at a hole */
  marks: boolean;
  /** a touch kept for his landing (s left) */
  kept: number;
  /** holes hopped */
  over: number;
  /** where a miss took him, and how far down he is (px) */
  sunk: number;
  /** steps trodden (a note each) */
  steps: number;
  /** the longest he has marked time (s): what the play log tells */
  waited: number;
}
export const newWalk = (): WalkRun => ({ phase: 'look', t: 0, s: 0, air: -1, up: 0, marks: false, kept: 0, over: 0, sunk: 0, steps: 0, waited: 0 });
/** px of road to a step */
export const STEP = 40;

export function stepWalk(w: WalkRun, r: Road, dt: number, tap: boolean, waits: number): WalkEvent[] {
  const out: WalkEvent[] = [];
  w.t += dt;
  if (w.phase === 'look') { if (w.t >= WALK.look) { w.phase = 'walk'; w.t = 0; out.push('go'); } return out; }
  // (somebody has woken him: his eyes are open, and the lights hold a moment more)
  if (w.phase === 'startle') { if (w.t >= WALK.startle) out.push('woken'); return out; }
  if (w.phase === 'sink') {
    w.sunk += WALK.sink * dt;
    if (onRoad(r, w.s).y + w.sunk >= r.soft) { w.phase = 'down'; w.sunk = r.soft - onRoad(r, w.s).y; out.push('down'); }
    return out;
  }
  if (w.phase !== 'walk') return out;
  w.kept = tap ? WALK.early : Math.max(0, w.kept - dt);
  if (w.air >= 0) {
    w.air += dt;
    const u = Math.min(1, w.air / WALK.hop.secs), was = w.s;
    w.s = Math.min(r.len, w.s + (WALK.hop.px / WALK.hop.secs) * dt);
    w.up = 4 * WALK.hop.up * u * (1 - u);
    w.over += r.holes.filter((h) => was <= h.b - WALK.foot && w.s > h.b - WALK.foot).length;
    if (u >= 1) { w.air = -1; w.up = 0; out.push('land'); }
  }
  if (w.air < 0) {
    if (w.kept > 0) { Object.assign(w, { air: 0, kept: 0, marks: false }); out.push('hop'); return out; }
    const h = r.holes.find((q) => w.s < q.b - WALK.foot), i = h ? r.holes.indexOf(h) : -1;
    if (h && w.s > h.a + WALK.foot) { Object.assign(w, { phase: 'sink', t: 0, marks: false }); out.push('miss'); return out; }
    if (h && i < waits && w.s + WALK.speed * dt >= h.a - 4 && w.s <= h.a) {
      if (!w.marks) { w.marks = true; w.t = 0; out.push('mark'); }
      w.waited = Math.max(w.waited, w.t);
    } else { w.marks = false; w.s = Math.min(r.len, w.s + WALK.speed * dt); }
  }
  const n = Math.floor(w.s / STEP);
  if (n > w.steps && w.air < 0) { w.steps = n; out.push('step'); }
  if (w.s >= r.len) { w.phase = 'end'; w.t = 0; out.push('end'); }
  return out;
}
