import { breathOf, BROW, newBrow, PARTS, slopeOf, stepBrow, waits } from './wt-3/src/game/brow.ts';
for (const easy of [false, true]) for (const moves of [true, false]) for (let n = 0; n < 5; n++) {
  let all = 0, never = 0, worst = 0, slides = 0, longest = 0; const bad: string[] = [];
  for (let here = 0; here < 5; here++) for (let to = -216; to <= 216; to += 12) for (const wait of moves ? [0, 1.6, 3] : [0]) {
    let x = moves ? PARTS[n][1] * 200 : to, there = !moves, t0 = 0;
    const s = newBrow(easy, x), d = x < 0 ? 1 : -1, dt = 1 / 30;
    s.n = n; s.y = n * BROW.notch; s.here = here; s.three.forEach((q, i) => { q.x = Math.max(-224, Math.min(224, x + d * BROW.gap * (i + 1))); });
    all++;
    while (s.t < 90 && !waits(s) && s.n === n && !s.done) {
      let dir = 0;
      if (!there && s.part && s.part.t > breathOf(s) + wait) { dir = Math.sign(to - x); if (Math.abs(to - x) < 10) { there = true; dir = 0; t0 = s.t; s.lost = 0; } }
      x = Math.max(-BROW.edge, Math.min(BROW.edge, x + (dir * 285 + slopeOf(s)) * dt));
      stepBrow(s, dt, x, false, dir !== 0);
    }
    if (s.n === n) { never++; if (bad.length < 6) bad.push(`${here}/${to}/${wait}`); worst = Math.max(worst, s.lost); } else { longest = Math.max(longest, s.t - t0); slides = Math.max(slides, s.lost); }
  }
  console.log(easy ? 'easy' : 'normal', moves ? 'moved, then stands' : 'never moves', PARTS[n][0], `${never} of ${all} never in 90 s (up to ${worst} slides); the others at the latest ${longest.toFixed(0)} s, ${slides} slides`, bad.join(' '));
}
