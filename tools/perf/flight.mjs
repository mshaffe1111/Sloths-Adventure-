/**
 * A LEVEL HE FLIES, for the draw check (run.mjs; ENG-SWIM, 12-25): the harness stands Pokey on floors and pins him there, and a flight (src/game/pieces/swoopPiece.ts; 8-6) has none between its first crown and its last. These two
 * run in the page: where to look, and how he gets up there. src/game/swoop.test.ts flies the real piece from every such spot. No imports: each is handed to the page as its own text.
 */
/** `n` crowns all along the way, the first and the last among them. `x`, `y`: the crown's; `flight`: its number */
export function flightSpots(crests, n) {
  const last = crests.length - 1, out = [];
  for (let i = 0; i < n; i++) { const w = Math.round((i * last) / Math.max(1, n - 1)); if (!out.some((q) => q.flight === w)) out.push({ x: Math.round(crests[w].x), y: Math.round(crests[w].y), flight: w }); }
  return out;
}
/** `q`, the piece: in the air over crown `w`, just past its far edge, his leaf open and a thumb on the glass; on the last one he comes down in its bed */
export function setAloft(q, w) {
  const c = q.crests[w], end = w === q.crests.length - 1;
  q.part = 'flies'; q.took = true; q.back = null; q.missed = q.backs = 0; q.home = NaN; q.camY = NaN; q.crest = end ? w - 1 : w;
  q.thumb.up(1); q.thumb.down(1);
  Object.assign(q.f, { mode: 'glide', x: end ? c.x - c.flat[0] - 40 : c.x + c.flat[1] + 10, y: c.y - (end ? 330 : 130), vx: 170, vy: 40, t: 0, dove: 0, dropped: true, stale: false, lifted: false, spill: 0 });
}
