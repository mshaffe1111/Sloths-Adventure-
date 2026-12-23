/**
 * DOT'S ROUND (8-1's beat 5): she flies out over the gap and back by the clock, and near him asleep on his lights she wakes him. Pure: no canvas, no engine, no stage;
 * pieces/sleepPiece.ts runs it. The first time she is out already and comes back when he is half way over: she has found something, she is only glad to see him. He
 * wakes, the lights go, he drops soft. After that she sits by the flower, quite still, wings folded, until he hangs on it again; then she goes, and he has `gone` s.
 */
export interface RoundRow {
  /** where she sits by his flower, and where she flies to and comes back from, out of his picture (world px) */
  perch: { x: number; y: number };
  out: { x: number; y: number };
  /** she is away this long, from her perch until she is back over the far edge of his gap (s); Easy */
  gone: number;
  easy: number;
  /** what she calls as she finds him the first time (her words) */
  calls?: string;
}
export const ROUND = {
  /** how fast she flies (px/s); how near she must be to wake him on his road, and by his flower (px); how far into his road she comes back the first time (a share of it) */
  speed: 430, near: 120, by: 260, first: 0.2,
  /** she goes when he has had hold of the flower this long (s), and has sat this long herself */
  sees: 1.2, sits: 1,
  /** how high over his feet she flies along his way (px) */
  high: 78,
  /** each time she has woken him by the clock she is away this much longer the next, `most` at most (s): nobody is told */
  longer: 3, most: 12,
} as const;
export type RoundPhase = 'gone' | 'comes' | 'finds' | 'home' | 'here' | 'goes' | 'done';
export interface RoundRun { phase: RoundPhase; t: number; x: number; y: number; face: -1 | 1; /** how often she has woken him */ woke: number; /** she has not been back yet: out since before he came */ early: boolean }
export const newRound = (r: RoundRow): RoundRun => ({ phase: 'gone', t: 0, x: r.out.x, y: r.out.y, face: -1, woke: 0, early: true });

export interface RoundIn {
  easy: boolean;
  /** he hangs on the flower: how long (s), else -1 */
  holds: number;
  /** he is falling asleep, or asleep on the flower (she wakes him from that too, if she is by him) */
  nods: boolean;
  /** he walks asleep: how much of his road is behind him (0..1), else -1 */
  walks: number;
  /** he is over, awake on the far side */
  over: boolean;
  /** the far edge of his gap (x) */
  far: number;
  x: number; y: number;
}
export type RoundEvent = 'back' | 'wakes' | 'leaves';
const toward = (q: RoundRun, x: number, y: number, step: number): boolean => {
  const dx = x - q.x, dy = y - q.y, d = Math.hypot(dx, dy);
  if (Math.abs(dx) > 1) q.face = dx < 0 ? -1 : 1;
  if (d <= step) { q.x = x; q.y = y; return true; }
  q.x += (dx / d) * step; q.y += (dy / d) * step;
  return false;
};
/** how long she is away this time (s) */
export const goneFor = (q: Pick<RoundRun, 'woke'>, r: RoundRow, easy: boolean): number => (easy ? r.easy : r.gone) + Math.min(ROUND.most, ROUND.longer * Math.max(0, q.woke - 1));
export function stepRound(q: RoundRun, r: RoundRow, dt: number, i: RoundIn): RoundEvent[] {
  const out: RoundEvent[] = [], step = ROUND.speed * dt, close = Math.hypot(q.x - i.x, q.y - (i.y - ROUND.high)) < (q.phase === 'here' ? ROUND.by : ROUND.near);
  const to = (phase: RoundPhase) => { q.phase = phase; q.t = 0; };
  q.t += dt;
  if (i.over && q.phase !== 'done' && q.phase !== 'finds') { to('done'); return out; }
  // (her voice: near him she never lets him sleep)
  if (close && (i.walks >= 0 || i.nods) && (q.phase === 'comes' || q.phase === 'here' || q.phase === 'home')) { q.woke++; q.early = false; q.face = i.x < q.x ? -1 : 1; out.push('wakes'); if (i.walks >= 0) to('finds'); return out; }
  if (q.phase === 'gone') {
    if (q.early ? i.walks >= ROUND.first : q.t >= goneFor(q, r, i.easy) - Math.abs(r.out.x - i.far) / ROUND.speed) { to('comes'); q.x = r.out.x; q.y = r.out.y; out.push('back'); }
  } else if (q.phase === 'comes') {
    // (along his road, to him if he is on it)
    if (toward(q, i.walks >= 0 ? i.x : r.perch.x, i.walks >= 0 ? i.y - ROUND.high : r.perch.y, step)) to('here');
  } else if (q.phase === 'finds') {
    // (she stays in the air where she found him until he has gone from under her)
    if (i.walks < 0 && q.t > 1.6) to('home');
  } else if (q.phase === 'home') {
    if (toward(q, r.perch.x, r.perch.y, step * 0.6)) to('here');
  } else if (q.phase === 'here') {
    // (she does not go before he can see her go)
    if (i.holds >= ROUND.sees && q.t >= ROUND.sits) { to('goes'); out.push('leaves'); }
  } else if (q.phase === 'goes') {
    // (out of the picture: the clock runs from the perch)
    if (toward(q, r.out.x, r.out.y, step)) { const t = q.t; to('gone'); q.t = t; }
  }
  return out;
}
/** what is wrong with a round over a road this long, or '': he must be able to let go as she leaves, and get over with this much to spare (s) */
export function roundFault(r: RoundRow, crossing: number, spare = 3): string {
  const short = Math.min(r.gone, r.easy - 0.5) - ROUND.near / ROUND.speed;
  return short < crossing + spare ? `she is gone ${short.toFixed(1)} s and he needs ${crossing.toFixed(1)}: ${(short - crossing).toFixed(1)} to spare, under ${spare}` : '';
}
