/**
 * riseHeat — EVERY HOLE LETS THE HEAT IN (9-2; ENG-W5G, 12-25; direct/lay.ts Beat.rises lays it, pieces/risePiece.ts plays it, riseArt.ts draws it). A shaft of thin crusts, floor over floor, and heat
 * under all of them.
 *
 *   HE KNOCKS a crust with his head from below: it breaks at once, a round hole, and he is up through it with the next hop.
 *   ONE HOLE A FLOOR. The heat goes for the new one, and the old one crusts over. So he can never break a floor to pieces, and any hole he does not want is shut by making another.
 *   THE HEAT COMES AFTER HIM, a moment later (RISE.fill). Out of one hole it floats him up to a low crust and his head knocks on it: that hole is then in one line with the one he stepped into.
 *   TWO IN ONE LINE ARE A CHIMNEY: it throws him up through both and through the crust over them, however high that is. A third in the line, and the lowest crusts over: he falls two floors, never more.
 *   A HIGH STOREY (RISE.high) is out of reach of hop and second hop, and of one hole's heat: that carries him up, short of the roof, tires (RISE.tires) and lets him down through its hole. Only a
 *   chimney gets there. So he looks up. And so NOBODY IS STUCK: under a high roof the hole on his own floor would else blow him back each time, and the line is made from the floor below.
 *   Each new hole takes the heat's breath: it still holds him a moment (RISE.holds), so he can step off, and is gone till it has found its way again.
 *
 * Pure: no engine, no drawing. Floors are counted from the ground, 0, up; `holes[f]` is the column of floor f's hole, or -1.
 */
export const RISE = {
  /** a cell of crust, the hole in it, how thick (px): ceilingStone.ts CEIL's own, whose edges and paws these are */
  w: 140, hole: 120, thick: 30,
  /** floor to floor: a low storey (two hops), and a high one: his second hop puts his head 278 over the floor (physics.ts, flown), the roof's underside is 290 over it */
  low: 135, high: 320,
  /** a new hole to the heat in it (s), Normal and Easy; how long the last breath still holds him (s); an old hole to its crust (s) */
  fill: 1.1, fillEasy: 0.9, holds: 0.7, close: 0.45,
  /** the column of heat, either side of a hole's middle, and how far under the hole it begins to draw (px) */
  half: 54, under: 74,
  /** one hole: how fast it floats him (px/s), and how high over its floor he hangs with no roof there (px) */
  float: 300, hang: 92,
  /** so long it holds him where there is nothing for his head to break (s); then it has no more for him till he has stood */
  tires: 0.8,
  /** a chimney: how fast (px/s), and how far over the new floor his feet come out (px) */
  throws: 1000, pop: 52,
} as const;
/** t thin crust, p plain rock (never breaks) */
export type RiseCell = 't' | 'p';
/** a shaft: its left end, the ground's y, and its floors from the lowest up: how high over the last one, and its cells ('ttt') */
export interface RiseRow { x: number; y: number; floors: ReadonlyArray<{ up: number; cells: string }> }
/** each floor's y; [0] the ground */
export const riseYs = (r: RiseRow): number[] => r.floors.reduce<number[]>((a, f) => [...a, a[a.length - 1] - f.up], [r.y]);

export interface RiseRun { holes: number[]; /** old holes crusting over */ shuts: Array<{ f: number; c: number; t: number }>; /** since the last hole was made (s), and its column */ since: number; last: number }
export const newRise = (floors: number): RiseRun => ({ holes: Array(floors + 1).fill(-1), shuts: [], since: Infinity, last: -1 });
/** is there a hole in floor f at column c (one crusting over is one still) */
export const openAt = (r: RiseRun, f: number, c: number): boolean => r.holes[f] === c || r.shuts.some((q) => q.f === f && q.c === c);
/** he has broken floor f's crust at column c */
export function breakAt(r: RiseRun, f: number, c: number): void {
  const old = r.holes[f];
  if (old >= 0 && old !== c) r.shuts.push({ f, c: old, t: 0 });
  r.shuts = r.shuts.filter((q) => !(q.f === f && q.c === c));
  r.holes[f] = c;
  // (three in one line: the lowest goes)
  for (let k = f - 2; k <= f; k++) if (k > 0 && r.holes[k] === c && r.holes[k + 1] === c && r.holes[k + 2] === c) { r.shuts.push({ f: k, c, t: 0 }); r.holes[k] = -1; }
  r.since = 0; r.last = c;
}
/** one step; `inIt`: he is in that hole now, so it waits for him. The holes that have just crusted over */
export function stepRise(r: RiseRun, dt: number, inIt: (f: number, c: number) => boolean): Array<{ f: number; c: number }> {
  r.since += dt;
  for (const q of r.shuts) q.t += dt;
  const done = r.shuts.filter((q) => q.t >= RISE.close && !inIt(q.f, q.c));
  if (done.length) r.shuts = r.shuts.filter((q) => !done.includes(q));
  return done;
}
/** the lines of holes: column, the highest floor of it, how many (1, 2) */
export function linesOf(r: RiseRun): Array<{ c: number; top: number; n: number }> {
  const out: Array<{ c: number; top: number; n: number }> = [];
  for (let f = 1; f < r.holes.length; f++) { const c = r.holes[f]; if (c >= 0 && r.holes[f + 1] !== c) out.push({ c, top: f, n: r.holes[f - 1] === c && f > 1 ? 2 : 1 }); }
  return out;
}
/** how full of heat the holes are, 0..1; at 1 it blows */
export const fullOf = (r: RiseRun, easy: boolean): number => Math.min(1, r.since / (easy ? RISE.fillEasy : RISE.fill));
/** the line of heat he is in (x, his feet y), or null. `last`: only its last breath, which holds him and lifts him no more */
export function heatAt(row: RiseRow, ys: readonly number[], r: RiseRun, x: number, y: number, easy: boolean): { c: number; top: number; n: number; last: boolean } | null {
  const c = Math.floor((x - row.x) / RISE.w), full = fullOf(r, easy) >= 1, last = !full && r.since < RISE.holds && r.last === c;
  if ((!full && !last) || Math.abs(x - row.x - (c + 0.5) * RISE.w) > RISE.half) return null;
  for (const q of linesOf(r)) {
    if (q.c !== c || y > ys[q.top - q.n + 1] + RISE.thick + RISE.under || (ys[q.top + 1] !== undefined && y < ys[q.top + 1] + RISE.thick)) continue;
    return { ...q, last };
  }
  return null;
}
/** how fast he goes (px/s) in it, `vy` as he comes */
export function riseV(row: RiseRow, ys: readonly number[], q: { top: number; n: number; last: boolean }, y: number, vy: number, dt: number): number {
  if (q.last) return Math.min(vy, 0);
  if (q.n > 1) return -RISE.throws;
  // (under a low roof he is held against it; under a high one, or none, he hangs short of it)
  const roof = ys[q.top + 1], low = roof !== undefined && ys[q.top] - roof < RISE.high, to = low ? -Infinity : ys[q.top] - RISE.hang;
  return y > to + 20 ? -RISE.float : Math.max(-RISE.float, Math.min(60, (to - y) * 5)) - 40 * dt;
}
/** may a knock from below break floor f here: thin, and in reach, or he is thrown at it */
export const breaks = (row: RiseRow, f: number, c: number, thrown: boolean): boolean => row.floors[f - 1]?.cells[c] === 't' && (row.floors[f - 1].up < RISE.high || thrown);

/** what is wrong with a shaft, in words (lay.ts throws them) */
export function riseFaults(r: RiseRow): string[] {
  const bad: string[] = [], at = `the shaft at x ${r.x}`, n = r.floors[0]?.cells.length ?? 0;
  if (!r.floors.length || n < 3 || n > 6) bad.push(`${at}: ${n} cells wide: 3 to 6 (upright he sees three)`);
  r.floors.forEach((f, i) => {
    const me = `${at}, floor ${i + 1}`;
    if (/[^tp]/.test(f.cells) || f.cells.length !== n) bad.push(`${me}: cells '${f.cells}': ${n} letters, t thin, p plain`);
    if (!f.cells.includes('t')) bad.push(`${me}: nothing thin in it: no way up`);
    if (f.up !== RISE.low && f.up !== RISE.high) bad.push(`${me}: ${f.up} high: ${RISE.low} he can knock, ${RISE.high} only a chimney`);
    // (a high one: one column thin in it and in the two under it, or no chimney ever stands there)
    if (f.up === RISE.high && (i < 2 || ![...f.cells].some((q, c) => q === 't' && r.floors[i - 1].cells[c] === 't' && r.floors[i - 2].cells[c] === 't'))) bad.push(`${me}: high, and no two holes in one line can be made under it`);
    if (f.up === RISE.high && (r.floors[i - 1]?.up === RISE.high)) bad.push(`${me}: two high ones, one on the other: the line for the second cannot be made from the floor between`);
  });
  return bad;
}
