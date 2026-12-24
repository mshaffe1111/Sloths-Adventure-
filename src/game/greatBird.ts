/**
 * THE GREAT STONE BIRD (ENG-W6LEAF, for the top of 7-2; DIRECT-52's plan; the lead, 12-23: "it must not be a lift only: Pokey holds on, and we see the whole climb once from the
 * outside as it carries him up"). It sleeps on a stone gate over the last floor, a bar in its feet. The stage's exit lies on that floor, in the gate: the door's own rules are the
 * bird's. Goal not met: it sleeps on, and the door's line says why, down here. Met: he leaps up and hangs from the bar, it opens its eyes, one breath (faceStone.ts), and off it goes.
 *   `way`   the way it flies, a smooth line through these points (its feet's), each with its time from the start (s): a quick dive, a slow way up IN FRONT of the wall he climbed (the
 *           level is drawn cut open: nothing there stops a bird). The view goes with the two of them (StagePiece.layView). Unset: straight up `rise` px in GREAT.up seconds.
 * A played ending (StagePiece.exit, carry): it asks no thumb, nothing can happen to him in it, and a tap ends it at its end.
 */
import { HANG_DROP } from './rope.ts';

export interface GreatBirdRow { /** the middle of the gate; the floor it stands on (y) */ x: number; floor: number; /** straight up (px) */ rise?: number; way?: ReadonlyArray<{ x: number; y: number; t: number }> }
export const GREAT = {
  /** the bar: this high over the floor (his toes clear it by a hand), how wide, how thick */ bar: HANG_DROP + 52, w: 132, thin: 18,
  /** her head over the bar, her wing tips at the top of a beat, and to each side of her middle, wings out (px) */ tall: 350, tips: 396, span: 254,
  /** his leap to the bar (s), and how high over a straight line it arcs (px) */ leap: 0.42, arc: 26, /** straight up (s) */ up: 3,
  /** the quickest a flown way may go (px a second): four screens a second upright */ most: 3800,
  /** the view is all its own this long after his leap began (s) */ view: 1.3,
  /** she turns from the front to her side as she sets off, and round in the air where her way does (s); she turns for a stretch of this much sideways at least (px) */ turn: 0.24, turnFor: 120,
  /** hovering at its end: how far (px), how often */ bob: 6, bobHz: 0.7,
} as const;
export const barY = (b: GreatBirdRow): number => b.floor - GREAT.bar;

/** the points with the gate as the first, their times, and how fast it goes at each */
export interface Way { p: ReadonlyArray<{ x: number; y: number; t: number; vx: number; vy: number }>; secs: number; /** which way she looks, from when on (s) */ turns: ReadonlyArray<{ t: number; dir: 1 | -1 }> }
export function birdWay(b: GreatBirdRow): Way {
  const p = [{ x: b.x, y: barY(b), t: 0 }, ...(b.way ?? [{ x: b.x, y: barY(b) - (b.rise ?? 0), t: GREAT.up }])];
  // (at rest at both ends; between, as fast as from the point before to the one after)
  const w = { p: p.map((q, i) => { const a = p[i - 1], c = p[i + 1], v = a && c && c.t > a.t ? 1 / (c.t - a.t) : 0; return { ...q, vx: v ? (c.x - a.x) * v : 0, vy: v ? (c.y - a.y) * v : 0 }; }), secs: p[p.length - 1].t };
  // (a stretch to one side too short to turn for is flown backwards or not at all: she looks on the way she looked)
  const turns: Array<{ t: number; dir: 1 | -1 }> = [];
  let from = 0, x0 = b.x, side: 1 | -1 | 0 = 0;
  for (let t = 0; t <= w.secs + 1e-6; t += 1 / 60) {
    const q = onWay(w, t), s = q.vx > 0 ? 1 : q.vx < 0 ? -1 : 0;
    if (s !== side) { side = s; from = t; x0 = q.x; }
    if (side && Math.abs(q.x - x0) >= GREAT.turnFor && turns[turns.length - 1]?.dir !== side) turns.push({ t: turns.length ? from : 0, dir: side });
  }
  return { ...w, turns: turns.length ? turns : [{ t: 0, dir: 1 }] };
}
/** how she stands to us `t` s after she set off: the way she looks, and 0 from the front .. 1 from the side (0.5: her edge) */
export function turnAt(w: Pick<Way, 'turns'>, t: number): { dir: 1 | -1; side: number } {
  const i = w.turns.reduce((k, q, j) => (q.t <= t ? j : k), 0), q = w.turns[i], u = Math.max(0, Math.min(1, (t - q.t) / GREAT.turn));
  if (!i) return { dir: q.dir, side: u };
  return u < 0.5 ? { dir: -q.dir as 1 | -1, side: 1 - u } : { dir: q.dir, side: u };
}
/** its feet `t` s after it set off, and how fast they go (px a second) */
export function onWay(w: Pick<Way, 'p' | 'secs'>, t: number): { x: number; y: number; vx: number; vy: number } {
  const q = Math.max(0, Math.min(w.secs, t));
  let i = 1;
  while (i < w.p.length - 1 && w.p[i].t < q) i++;
  const a = w.p[i - 1], c = w.p[i], h = Math.max(1e-6, c.t - a.t), u = (q - a.t) / h, u2 = u * u, u3 = u2 * u;
  const f = (y0: number, v0: number, y1: number, v1: number) => (2 * u3 - 3 * u2 + 1) * y0 + (u3 - 2 * u2 + u) * h * v0 + (3 * u2 - 2 * u3) * y1 + (u3 - u2) * h * v1;
  const d = (y0: number, v0: number, y1: number, v1: number) => ((6 * u2 - 6 * u) * y0 + (3 * u2 - 4 * u + 1) * h * v0 + (6 * u - 6 * u2) * y1 + (3 * u2 - 2 * u) * h * v1) / h;
  return { x: f(a.x, a.vx, c.x, c.vx), y: f(a.y, a.vy, c.y, c.vy), vx: d(a.x, a.vx, c.x, c.vx), vy: d(a.y, a.vy, c.y, c.vy) };
}

/** the ending `e` seconds after it began, his feet at (x0, y0) then: the bar (x, y), his feet (hx, hy), whether he hangs; how awake it is, how hard it beats its wings (0..1, 0 gliding), how
 *  it leans (rad); the way she looks and how far she is turned (turnAt) */
export interface BirdUp { x: number; y: number; hx: number; hy: number; hangs: boolean; open: number; wings: number; beat: number; lean: number; dir: 1 | -1; side: number; phase: 'asleep' | 'leap' | 'breath' | 'fly' | 'top' }
export const asleepAt = (b: GreatBirdRow): BirdUp => ({ x: b.x, y: barY(b), hx: b.x, hy: b.floor, hangs: false, open: 0, wings: 0, beat: 0, lean: 0, dir: 1, side: 0, phase: 'asleep' });
export function birdUpAt(b: GreatBirdRow, w: Way, x0: number, y0: number, e: number, breath: number): BirdUp {
  const y = barY(b), hang = y + HANG_DROP, out = asleepAt(b), wake = e - GREAT.leap;
  if (wake < 0) { const s = Math.max(0, e) / GREAT.leap; out.hx = x0 + (b.x - x0) * s; out.hy = y0 + (hang - y0) * s - Math.sin(s * Math.PI) * GREAT.arc; out.phase = 'leap'; return out; }
  out.hangs = true; out.open = Math.min(1, wake / 0.35); out.hx = b.x; out.hy = hang;
  if (wake < breath) { out.phase = 'breath'; out.wings = Math.max(0, (wake - breath * 0.55) / (breath * 0.45)); return out; }
  const t = wake - breath, p = onWay(w, t);
  const top = t >= w.secs;
  out.phase = top ? 'top' : 'fly';
  // (it beats them to rise, lies on them to go down, and half shuts them in a dive)
  out.wings = 1 - 0.45 * Math.max(0, Math.min(1, (p.vy - 900) / 1200));
  out.beat = top ? 0.5 : Math.max(0.1, Math.min(1, 0.55 - p.vy / 500));
  const f = turnAt(w, t); out.dir = f.dir; out.side = f.side;
  // (she turns inside one great beat of her wings, thrown open: what changes, changes behind them)
  const mid = 1 - Math.abs(f.side * 2 - 1), turns = f.side > 0 && f.side < 1 ? mid : 0;
  out.wings += (1 - out.wings) * turns; out.beat += (1 - out.beat) * turns;
  // (her nose goes down in a dive, a little up as she climbs; none of it while she is on her edge)
  out.lean = Math.max(-0.45, Math.min(0.45, p.vx / 3000 + f.dir * Math.max(0, f.side * 2 - 1) * Math.max(-0.1, Math.min(0.4, p.vy / 5000))));
  out.x = p.x; out.y = p.y + (top ? Math.sin((t - w.secs) * Math.PI * 2 * GREAT.bobHz) * GREAT.bob : 0);
  // (he hangs a little behind)
  out.hx = out.x - Math.sin(out.lean) * HANG_DROP * 0.5; out.hy = out.y + HANG_DROP;
  return out;
}
/** how long it all takes (s) */
export const birdUpTime = (w: Way, breath: number): number => GREAT.leap + breath + w.secs;

/** what is wrong with the row, in words */
export function greatBirdFaults(b: GreatBirdRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number }>, L: { width: number; height: number; exit: { x: number; floor: number } }): string[] {
  const out: string[] = [], at = `the great bird at ${b.x}`;
  if (Math.abs(L.exit.x - b.x) > 1 || Math.abs(L.exit.floor - b.floor) > 1) out.push(`${at}: the level's exit has to lie in its gate (exit: { x: ${b.x}, floor: ${b.floor} })`);
  if (!floors.some((f) => Math.abs(f.y - b.floor) < 1 && f.x0 <= b.x - GREAT.w / 2 && f.x1 >= b.x + GREAT.w / 2)) out.push(`${at}: its gate stands on no floor of the level (y ${b.floor})`);
  const roof = floors.find((f) => f.y < b.floor - 20 && f.y > barY(b) - GREAT.tall && f.x0 < b.x + 100 && f.x1 > b.x - 100);
  if (roof) out.push(`${at}: a floor at y ${roof.y} runs through it`);
  if (!b.way && !((b.rise ?? 0) >= 200)) out.push(`${at}: neither a way nor a rise of 200 px at least`);
  if ((b.way ?? []).some((q, i, a) => !(q.t > (i ? a[i - 1].t : 0)))) return [...out, `${at}: the times along its way have to go up from point to point`];
  const w = birdWay(b);
  let quick = 0, when = 0, x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let t = 0; t <= w.secs; t += 0.05) { const q = onWay(w, t), v = Math.hypot(q.vx, q.vy); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); if (v > quick) { quick = v; when = t; } }
  if (y0 - GREAT.tall < 0) out.push(`${at}: it flies ${Math.ceil(GREAT.tall - y0)} px out of the world's top`);
  if (x0 < GREAT.w || x1 > L.width - GREAT.w || y1 + HANG_DROP > L.height) out.push(`${at}: its way runs out of the world`);
  if (quick > GREAT.most) out.push(`${at}: ${when.toFixed(1)} s in it goes ${Math.round(quick)} px a second, too quick to see (${GREAT.most} at most)`);
  return out;
}
