/**
 * chairLeaves — HOW AN ANIMAL GETS UP AND GOES (7-3's way down; ENG-W6LIGHTS; the lead's condition, DIRECT-61's draft, reference/qa-reports/DIRECT-61/7-3/PAGE.md): he lands, and it opens one eye. In the last
 * of his breath it does one small thing of its own (MOODS). Then his seat is gone, as it always was, and the animal leaves (LEAVES): out of the wall and down past him, on the side he does not hop to.
 * A PICTURE ONLY: nothing here is stood on, hurts, or knows how long a breath is. An animal with no way of its own hops off as the frog does. To add one: a row in LEAVES, and one in MOODS if it has a
 * small thing to do first. Code-drawn stand-ins in gray, by animalArt.ts, till their paint.
 */
import { AWAKE, drawChair } from './chairArt.ts';
import { drawAnimal, type AnimalLook } from './animalArt.ts';
import { loadFriends, stoneBack, stoneBehind, stoneKnob, stoneLimb, stoneSeat, stoneTrunk } from './friendStone.ts';

type C = CanvasRenderingContext2D;
/** whose fur is being drawn: carved, it is that one's own stone (friendStone.ts) */
let who = 0;
const TAU = Math.PI * 2, HEAD = 58, SHUT: AnimalLook = { open: 0 };
const ease = (u: number) => { const q = Math.max(0, Math.min(1, u)); return q * q * (3 - 2 * q); };
const oval = (c: C, x: number, y: number, a: number, b: number, f: string, turn = 0) => { if (f === AWAKE.fur && stoneKnob(c, who, x, y, Math.max(0.1, a), Math.max(0.1, b), turn)) return; const soft = f === AWAKE.pale && who === 5 && loadFriends(); if (soft) c.globalAlpha *= 0.35; c.fillStyle = f; c.beginPath(); c.ellipse(x, y, Math.max(0.1, a), Math.max(0.1, b), turn, 0, TAU); c.fill(); if (soft) c.globalAlpha /= 0.35; };
const stroke = (c: C, s: string, w: number, ...p: number[]) => { if (s === AWAKE.fur && stoneLimb(c, who, w, p)) return; c.strokeStyle = s; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
/** falling from `from` on (s): so far down (px); a little slower than he falls, so it is seen */
const fall = (t: number, from = 0, g = 1500) => { const q = Math.max(0, t - from); return 0.5 * g * q * q; };
const chair = (c: C) => (stoneBack(c, 0, 0, 1, false) && stoneSeat(c, 0, 0, 1)) || drawChair(c, 0, 0, null, 1, 0, { x: 0, y: 0 }, { lean: 0, side: 1 });
/** the back of a head that has turned away: fur, and its ears */
const behind = (c: C, size: number) => { if (stoneBehind(c, size)) return; oval(c, 0, 0.03 * size, 0.4 * size, 0.4 * size, AWAKE.fur); for (const d of [-1, 1]) { c.fillStyle = AWAKE.fur; c.beginPath(); c.moveTo(0.38 * d * size, -0.46 * size); c.lineTo(0.06 * d * size, -0.26 * size); c.lineTo(0.38 * d * size, -0.04 * size); c.fill(); } };
/** round its upright axis, `u` turns: its face, then its back, then its face */
const round = (c: C, u: number, face: () => void, back: () => void) => { const q = Math.cos(u * TAU); c.save(); c.scale(Math.max(0.12, Math.abs(q)), 1); if (q >= 0) face(); else back(); c.restore(); };

/** THE SMALL THING IT DOES FIRST, while he still stands there: `v` 0 to 1 over the last of his breath. `turn`, `sx`, `sy`, `up`: its head's; `shut`: the eye again; `more`: drawn over it, in its head's
 *  place; `seat`: by the seat, whose middle is 0, 0 */
export interface Mood { turn?: number; sx?: number; sy?: number; up?: number; shut?: boolean; spin?: number; /** its head over the edge of its seat, so far (0 to 1), on this side */ peek?: { k: number; side: 1 | -1 }; more?(c: C): void; seat?(c: C): void }
const MOODS: Record<number, (v: number, side: 1 | -1) => Mood> = {
  // the crocodile yawns, wide
  0: (v, side) => { const u = Math.sin(Math.PI * v); return { sy: 1 + 0.5 * u, turn: -side * 0.3 * u, shut: v > 0.25 && v < 0.75 }; },
  // the hare thumps with one foot, twice
  1: (v) => { const at = (q: number) => Math.max(0, 1 - Math.abs(v - q) / 0.13), lift = Math.max(at(0.3), at(0.72)), hit = [0.44, 0.86].some((q) => v >= q && v < q + 0.12); return { up: hit ? -3 : 0, seat: (c) => { stroke(c, AWAKE.fur, 13, 24, -18, 26, -5 - 20 * lift, 40, -5 - 20 * lift); if (hit) for (const [x, y] of [[54, -14], [58, -3], [44, -22]]) stroke(c, AWAKE.light, 4, x, y, x + 10, y - 5); } }; },
  // the owl shuts the eye again and turns its head right round
  2: (v) => ({ shut: true, spin: ease(v) }),
  // the bear begins to roll over, asleep
  3: (v, side) => ({ shut: v > 0.15, turn: side * 0.55 * ease(v) }),
  // the cat stretches, long
  4: (v) => { const u = Math.sin(Math.PI * Math.min(1, v * 1.15)); return { sy: 1 + 0.4 * u, sx: 1 - 0.12 * u, up: 16 * u, shut: true }; },
  // the frog puffs up its cheeks
  5: (v) => ({ sx: 1 + 0.12 * v, more: (c) => { for (const d of [-1, 1]) { oval(c, 27 * d, 8, 17 * v, 15 * v, AWAKE.fur); oval(c, 28 * d, 8, 12 * v, 11 * v, AWAKE.pale); } } }),
  // the elephant gets up, politely, one foot after the other
  6: (v, side) => ({ up: 10 * ease(v), turn: side * 0.12 * Math.sin(v * TAU), seat: (c) => { for (const [d, q] of [[-1, 0], [1, 0.5]] as const) { const u = Math.sin(Math.PI * Math.max(0, Math.min(1, (v - q) * 2))); stroke(c, AWAKE.fur, 17, 26 * d, -14, 26 * d, 2 - 12 * u); } } }),
};
/** and what can be heard of it: when (of its `v`) */
export const KNOCKS: Readonly<Record<number, readonly number[]>> = { 1: [0.44, 0.86] };
export const moodOf = (animal: number, v: number, side: 1 | -1): Mood => ((who = animal), v <= 0 ? {} : (MOODS[animal] ?? ((u: number): Mood => ({ up: 7 * u })))(Math.min(1, v), side));

/** one thing that goes: where it is `t` s after his seat went, from the seat's middle (`side`: which way it goes); and its picture there. `till`: gone by then, wherever it is (s) */
interface Part { at(t: number, side: 1 | -1): { x: number; y: number; turn?: number }; draw(c: C, t: number, side: 1 | -1, look: AnimalLook): void; till?: number }
interface Leave { parts: Part[]; /** in the water: what is still seen of it, `t` s after it came down there, from where it did */ wet?(c: C, t: number, side: 1 | -1, look: AnimalLook): void }
/** its chair, when it has gone off it: tips to a side and falls after it */
const tips = (from: number, way: 1 | -1): Part => ({ at: (t, side) => ({ x: way * side * 34 * ease((t - from) * 2), y: fall(t, from), turn: way * side * 2.4 * ease((t - from) * 1.4) }), draw: (c) => chair(c) });
const body = (c: C, w: number, h: number, y: number) => { if (stoneTrunk(c, who, 0, y, w, h)) return; oval(c, 0, y, w, h, AWAKE.fur); oval(c, 0, y + 3, w * 0.6, h * 0.66, AWAKE.pale); };

const HOP: Leave = {
  parts: [{
    at: (t, side) => ({ x: side * 150 * Math.min(1, t * 1.25), y: -430 * t + fall(t, 0, 2000), turn: side * 0.25 * Math.sin(t * 5) }),
    draw: (c, t, _s, look) => { const u = Math.min(1, t * 6); for (const d of [-1, 1]) stroke(c, AWAKE.fur, 12, 16 * d, -14, (26 + 8 * u) * d, 6 + 6 * u, (20 - 6 * u) * d, 18 + 20 * u); body(c, 27, 22, -16); drawAnimal(c, 5, 0, -46, HEAD, AWAKE, look); },
  }, tips(0.1, 1)],
};
const LEAVES: Record<number, Leave> = {
  // the crocodile slides under backward, its eyes on him till the last
  0: {
    parts: [{ at: (t, side) => ({ x: side * 26 * ease(t * 2), y: fall(t, 0, 1400), turn: -side * 0.7 * ease(t * 2.6) }), draw: (c, _t, side, look) => { chair(c); c.save(); c.scale(-side, 1); for (const d of [-1, 1]) stroke(c, AWAKE.fur, 12, 18 * d, -10, 30 * d, 12); drawAnimal(c, 0, 0, -36, HEAD * 1.1, AWAKE, { ...look, open: 1 }); c.restore(); } }],
    wet: (c, t, _s, look) => { const down = 15 * ease((t - 0.55) / 0.3); if (t > 0.85) return; for (const d of [-1, 1]) { oval(c, 12 * d, -7 + down, 9.5, 9.5, AWAKE.fur); oval(c, 12 * d, -8 + down, 6.5, t > 0.4 && t < 0.5 ? 0.8 : 6.5, AWAKE.light); if (!(t > 0.4 && t < 0.5)) oval(c, 12 * d + (look.x ?? 0) * 2.5, -8 + (look.y ?? 0) * 2.5 + down, 3.2, 3.2, AWAKE.ink); } },
  },
  // the hare is gone: two streaks, and a chair that has not noticed yet
  1: { parts: [{ till: 0.34, at: (t, side) => ({ x: side * (30 + 1250 * t), y: -30 - 260 * t + fall(t, 0, 700) }), draw: (c, t, side, look) => { c.save(); c.scale(side, 1); for (const [y, l] of [[-34, 90], [-12, 120], [6, 70]]) stroke(c, AWAKE.pale, 4, -34, y, -34 - l * Math.min(1, t * 8), y); oval(c, -14, -8, 32, 15, AWAKE.fur, 0.08); stroke(c, AWAKE.fur, 10, -38, -4, -60, 6); c.rotate(0.5); drawAnimal(c, 1, 12, -26, HEAD, AWAKE, look); c.restore(); } }, tips(0.07, -1)] },
  // the owl: and then the rest follows
  2: { parts: [{ at: (t, side) => ({ x: side * 20 * Math.sin(t * 5), y: 170 * t + fall(t, 0, 1400) }), draw: (c, t) => { round(c, t * 2.6, () => { chair(c); body(c, 22, 24, -24); drawAnimal(c, 2, 0, -46, HEAD, AWAKE, SHUT); }, () => { chair(c); oval(c, 0, -26, 27, 27, AWAKE.fur); c.save(); c.translate(0, -56); behind(c, HEAD); c.restore(); }); } }] },
  // the bear turns over in its sleep, and the chair turns with it
  3: { parts: [{ at: (t, side) => ({ x: side * 40 * ease(t * 1.6), y: fall(t, 0.06, 1300), turn: side * Math.PI * 1.05 * ease(t * 1.9) }), draw: (c, t) => { chair(c); for (const d of [-1, 1]) stroke(c, AWAKE.fur, 14, 20 * d, -12, 34 * d, -2 + 6 * Math.sin(t * 6)); body(c, 30, 24, -18); drawAnimal(c, 3, 0, -42, HEAD * 1.08, AWAKE, SHUT); } }] },
  // the cat pours itself off the side
  4: {
    parts: [{
      at: (t, side) => (t < 0.2 ? { x: side * 58 * ease(t / 0.2), y: -30 + 14 * ease(t / 0.2) } : { x: side * (58 + 10 * Math.sin((t - 0.2) * 5)), y: -16 + 170 * (t - 0.2) + fall(t, 0.2, 1200) }),
      draw(c, t, side) {
        // (all of it is where its head was a moment ago)
        const here = this.at(t, side), p = [0, 0]; for (let k = 1; k <= 9; k++) { const q = this.at(Math.max(0, t - k * 0.028), side); p.push(q.x - here.x, q.y - here.y + 8); }
        stroke(c, AWAKE.fur, 30, ...p.slice(0, 14)); stroke(c, AWAKE.fur, 11, ...p.slice(12));
        c.save(); c.rotate(side * 0.35); drawAnimal(c, 4, 0, 0, HEAD * 0.95, AWAKE, SHUT); c.restore();
      },
    }, tips(0.14, 1)],
  },
  5: HOP,
  // the elephant wades off with its chair stuck to it; its ears hold it up a little on the way
  6: {
    parts: [{ at: (t, side) => ({ x: side * 70 * t, y: 90 * t + fall(t, 0, 760), turn: side * 0.08 * Math.sin(t * 9) }), draw: (c, t, _s, look) => { const flap = 0.5 + 0.5 * Math.sin(t * 22); c.save(); c.translate(0, 6); chair(c); c.restore(); for (const d of [-1, 1]) { stroke(c, AWAKE.fur, 18, 20 * d, -8, 24 * d, 26 + 6 * Math.sin(t * 14 + d)); oval(c, 38 * d, -56 - 8 * flap, 25, 13 + 9 * flap, AWAKE.fur, -0.5 * d * flap); } body(c, 34, 27, -20); drawAnimal(c, 6, 0, -52, HEAD * 1.12, AWAKE, look); } }],
    wet: (c, t, side, look) => { const a = Math.max(0, Math.min(1, (1.15 - t) * 3)); c.globalAlpha = a; c.save(); c.translate(side * 130 * t, 4 * Math.sin(t * 11)); oval(c, 0, -14, 34, 17, AWAKE.fur); drawAnimal(c, 6, side * 8, -40, HEAD, AWAKE, look); c.restore(); c.globalAlpha = 1; },
  },
};
const wayOf = (animal: number): Leave => LEAVES[animal] ?? { ...HOP, parts: [{ ...HOP.parts[0], draw: (c, t, _s, look) => { const u = Math.min(1, t * 6); for (const d of [-1, 1]) stroke(c, AWAKE.fur, 12, 16 * d, -14, (22 + 4 * u) * d, 6 + 14 * u); body(c, 27, 22, -16); drawAnimal(c, animal, 0, -46, HEAD, AWAKE, look); } }, HOP.parts[1]] };
/** which animals have a way of their own */
export const hasWay = (animal: number): boolean => animal in LEAVES;

/** one that has gone, as it runs: from the seat's middle and top; `land` what is under it, `wet` if that is water; when each part of it comes down there (s; past its `till`: never) */
export interface Leaving { animal: number; x: number; y: number; side: 1 | -1; land: number; wet: boolean; t: number; readonly hits: readonly number[]; readonly ends: number }
/** this long after the last of it is down it is over (s): the rings, the eyes */
const AFTER = { wet: 1.2, dry: 0.3 } as const;
export function leaves(animal: number, x: number, y: number, side: 1 | -1, land: number, wet: boolean): Leaving {
  const hits = wayOf(animal).parts.map((p) => { for (let t = 0; t < 4; t += 1 / 60) { if (p.till !== undefined && t > p.till) return Infinity; if (p.at(t, side).y >= land - y) return t; } return Infinity; });
  return { animal, x, y, side, land, wet, t: 0, hits, ends: Math.max(...hits.map((q, i) => (q === Infinity ? wayOf(animal).parts[i].till ?? 4 : q))) + (wet ? AFTER.wet : AFTER.dry) };
}
/** one step: true on the step a part of it comes down */
export function stepLeaving(l: Leaving, dt: number): boolean { const was = l.t; l.t += dt; return l.hits.some((h) => was < h && l.t >= h); }
export const isGone = (l: Leaving): boolean => l.t >= l.ends;

export function drawLeaving(c: C, l: Leaving, him: { x: number; y: number }): void {
  who = l.animal;
  const w = wayOf(l.animal), look = (x: number, y: number): AnimalLook => { const dx = him.x - x, dy = him.y - 40 - y, far = Math.max(1, Math.hypot(dx, dy)); return { open: 1, x: dx / far, y: dy / far }; };
  c.save();
  // (into the water, and not seen through it)
  if (l.wet) { c.beginPath(); c.rect(l.x - 900, l.y - 500, 1800, l.land - l.y + 500); c.clip(); }
  // (what it leaves behind it first, so it is over its chair)
  for (let i = w.parts.length - 1; i >= 0; i--) {
    const p = w.parts[i], since = l.t - l.hits[i];
    if ((p.till !== undefined && l.t > p.till) || (l.wet && since > 0.35) || since > AFTER.dry) continue;
    const t = l.wet ? l.t : Math.min(l.t, l.hits[i]), q = p.at(t, l.side);
    c.save(); c.globalAlpha = !l.wet && since > 0 ? 1 - since / AFTER.dry : p.till !== undefined ? Math.min(1, (p.till - l.t) * 12) : 1;
    c.translate(l.x + q.x, l.y + q.y); if (q.turn) { c.translate(0, -26); c.rotate(q.turn); c.translate(0, 26); }
    p.draw(c, t, l.side, look(l.x + q.x, l.y + q.y)); c.restore();
  }
  if (l.wet && w.wet && l.t >= l.hits[0]) { const q = w.parts[0].at(l.hits[0], l.side); c.save(); c.translate(l.x + q.x, l.land); w.wet(c, l.t - l.hits[0], l.side, look(l.x + q.x, l.land)); c.restore(); }
  c.restore();
  w.parts.forEach((p, i) => { const s = l.t - l.hits[i]; if (l.wet && s >= 0 && s < 0.8) plop(c, l.x + p.at(l.hits[i], l.side).x, l.land, s); });
}
/** a plop: rings that widen on the water, and drops up and down again */
function plop(c: C, x: number, y: number, s: number): void {
  const u = s / 0.8; c.globalAlpha = 1 - u; c.strokeStyle = AWAKE.pale; c.lineWidth = 4;
  for (const k of [0, 0.25]) if (u > k) { c.beginPath(); c.ellipse(x, y + 3, 20 + 80 * (u - k), 4 + 9 * (u - k), 0, 0, TAU); c.stroke(); }
  for (const [vx, vy] of [[-90, -300], [-35, -390], [40, -370], [95, -280]]) { const h = vy * s + 700 * s * s; if (h < 4) oval(c, x + vx * s, y + h, 5, 6, AWAKE.pale); }
  c.globalAlpha = 1;
}
