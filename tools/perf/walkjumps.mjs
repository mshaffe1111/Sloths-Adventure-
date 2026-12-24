/**
 * DID THE WALK SEE THE LEVEL? (roadwalk.mjs; the lead, 12-23.) A walk whose picture jumps away and back, because he was put back to a flag, has measured the flag. So every
 * step's picture is kept, its jumps are counted, and a walk with more than MOST of them gets no number.
 * A jump: from one step to the next the picture's corner moves more than AWAY.x world px across or AWAY.y up or down. (A run moves it 9.5 px, a glide 60; the smallest put-back
 * seen moved it 140 across.) Jumps within half a second of each other are ONE PLACE, a quick camera settling: 4-3 sideways jumps on 4 steps in a row at x 13,738, and nobody is
 * thrown back there. More than MOST places, and there is no number.
 * And he must be IN it: a picture that stands still while he walks on elsewhere never jumps (6-8, walked without its buttons). More than GONE of the steps without him: no number.
 */
export const AWAY = { x: 120, y: 200 };
export const MOST = 3;
/** half a second of steps */
export const TOGETHER = 15;
export const GONE = 0.1;
/** a road that is played: set back on it at more than this share of the steps, the level is no longer the one it was recorded on */
export const STRAYS = 0.02;
/** where it jumped. `at`: [camera x, camera y, his x] a step, in order; null where a new round begins (that one is no jump). A place: his x, how many jumps, how far in all */
export function jumpsOf(at, away = AWAY) {
  const places = [];
  let last = -Infinity;
  for (let i = 1; i < at.length; i++) {
    const a = at[i - 1], b = at[i];
    if (!a || !b) { last = -Infinity; continue; }
    if (Math.abs(b[0] - a[0]) <= away.x && Math.abs(b[1] - a[1]) <= away.y) continue;
    const by = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]));
    if (i - last <= TOGETHER) { const p = places.at(-1); p.n++; p.by += by; } else places.push({ x: b[2], n: 1, by });
    last = i;
  }
  return places;
}
/** the round with the most places: a level that goes round again shows its own jumps every time, and they are no more for that */
export function worstRound(at) {
  const rounds = [[]];
  for (const q of at) if (q) rounds.at(-1).push(q); else rounds.push([]);
  return rounds.map((r) => jumpsOf(r)).reduce((a, b) => (b.length > a.length ? b : a));
}
/** what the walk says of each side, and the sides that get no number. `gone`: steps he was not in the picture; `set`: steps he was set back on the road (a road that is played) */
export function readWalk(sides) {
  const lines = [], refused = [];
  for (const s of sides) {
    const j = worstRound(s.at), laps = s.at.filter((q) => !q).length + 1, n = j.reduce((a, q) => a + q.n, 0), steps = s.at.filter(Boolean).length, gone = (s.gone ?? 0) / Math.max(1, steps);
    lines.push(`${s.name} ${s.id}: the picture jumped ${n} times at ${j.length} places${laps > 1 ? ` a round (${laps} rounds)` : ''}${j.length ? ` (${j.slice(0, 6).map((q) => `x${q.x} by ${q.by}`).join(', ')}${j.length > 6 ? ', ...' : ''})` : ''}; not in the picture ${(100 * gone).toFixed(1)}% of ${steps} steps; would have cost a heart: ${s.lost} steps${s.played ? `; set back on the road ${s.set} times` : ''}`);
    const why = [...(j.length > MOST ? [`more than ${MOST} places where the picture jumps: this walk saw other places than the road`] : []), ...(gone > GONE ? ['he is not in the picture'] : []), ...(s.played && (s.set ?? 0) > STRAYS * steps ? [`he strays from the road: the level has changed since it was recorded (npx tsx tools/perf/roadof.mts ${s.id})`] : [])];
    if (why.length) { refused.push(s.name); lines.push(`${s.name} ${s.id} REFUSED: ${why.join('; ')}${s.played ? '' : `. Record a bot's road (roadof.mts ${s.id})`}`); }
  }
  return { lines, refused };
}
