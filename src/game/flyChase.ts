/**
 * flyChase: SHE FORGETS THAT SHE IS CROSS (8-5, the walk home; ENG-W5F, the lead's yes 12-26). A firefly crosses their way, and she goes after it with him in tow: on, over what is in the way, round once, round once
 * more and wider, and on again; then it goes out, and she remembers. The way alone, from where they are to where she sets him down. World px, y down; pieces/alongPiece.ts runs it.
 */
export interface ChaseRow { /** it comes once he has walked so far with her (x) */ from: number; /** the middle of its rounds */ mid: number; floor: number }
export const CHASE = {
  /** she sees it (s); from there into the first round (s); each round: how long (s), how wide and how high from its middle (px); and on, down to the ground again (s, px) */
  sees: 0.5, into: 0.8, rounds: [{ s: 1.9, rx: 118, ry: 58 }, { s: 2.5, rx: 168, ry: 84 }], on: 0.85, far: 250,
  /** her height over the floor at a round's foot (his feet clear a stump), and as he walks under her (px) */
  low: 206, walks: 120, /** slower at the top, faster at the foot (0..1) */ sways: 0.36, /** it flies so long before her (s) and so much higher (px) */ leads: 0.4, over: 34,
  /** how far his body lags behind her (s of her way), at most (px) */ lags: 0.13, most: 46,
  /** pushed off her he goes up so fast (px/s): lower than elsewhere, so that all of it is in the picture; the petal is his from this near (px) */ up: 800, petal: 60, /** sideways the picture goes no wider than this (times): he stays large enough */ wide: 1.42,
} as const;
/** from the moment she goes till she sets him down (s) */
export const chaseLasts = CHASE.into + CHASE.rounds.reduce((s, r) => s + r.s, 0) + CHASE.on;
const soft = (u: number) => u * u * (3 - 2 * u);
/** where she is `t` s after she went for it, who began over (x0, y0) */
export function chaseAt(R: ChaseRow, x0: number, y0: number, t: number): { x: number; y: number } {
  const low = R.floor - CHASE.low, C = CHASE;
  if (t <= C.into) { const u = Math.max(0, t / C.into); return { x: x0 + (R.mid - x0) * u * (0.8 + 0.2 * u), y: y0 + (low - y0) * soft(u) }; }
  t -= C.into;
  for (const r of C.rounds) { if (t <= r.s) { const a = (2 * Math.PI * t) / r.s, q = a + C.sways * Math.sin(a); return { x: R.mid + r.rx * Math.sin(q), y: low - r.ry + r.ry * Math.cos(q) }; } t -= r.s; }
  const u = Math.min(1, t / C.on); return { x: R.mid + C.far * (1 - (1 - u) * (1 - u)), y: low + (R.floor - C.walks - low) * soft(u) };
}
