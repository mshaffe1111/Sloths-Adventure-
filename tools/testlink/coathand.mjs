/**
 * WHOSE THUMB PLAYS 9-6 (ENG-W9HEAT): what a thumb wants to do now, from what stands on the screen. Used headless (src/game/coatThumbs.test.ts) and on the built page (coatplay.mjs), so both play alike.
 *   knows  has understood: hops over the greedy ones, brings the coat to the one under the ledge
 *   child  has not: runs right, hops over half of what shivers, late; tries the ledge; when that is no use he goes and rolls in the mud again
 *   late   has understood, but stops 0.9 s now and then, and hops 0.35 s late
 *   never  never stands still and never hops over anybody: right till a wall stops him, then back to the mud
 * It says { d: -1 | 0 | 1, hop: true | undefined }. `s`: { t, x, y, g, on, floors: [{ x0, x1, y }], puddles, hunters: [{ x, y, big, phase, gives, given }], exit }
 */
export function coatHand(who, rnd) {
  let tried = 0, back = false, stop = 0, next = 1.5, hopAt = -1, last = -1, skip = new Set(), lastX = 0, stuck = 0, hopped = -9, road = -1;
  return (s) => {
    const dt = last < 0 ? 0 : s.t - last; last = s.t;
    stuck = Math.abs(s.x - lastX) < 0.6 ? stuck + dt : 0; lastX = s.x;
    const f = s.floors.find((q) => s.x >= q.x0 - 4 && s.x <= q.x1 + 4 && s.y <= q.y + 8 && s.y > q.y - 250) ?? s.floors[0];
    const mine = s.hunters.filter((h) => Math.abs(h.y - f.y) < 8), step = mine.find((h) => h.who === 'big'), mud = s.puddles.filter((q) => Math.abs(q.y - f.y) < 8).sort((a, b) => Math.abs(a.x - s.x) - Math.abs(b.x - s.x))[0];
    // (on the shelf: over the gap to the ledge)
    if (s.shelf && s.g && Math.abs(s.y - s.shelf.y) < 6 && s.x < s.shelf.x1 + 20) return s.x > s.shelf.x1 - 50 ? { d: 1, hop: s.t - hopped > 0.7 ? (hopped = s.t, true) : undefined } : { d: 1 };
    if (!s.g && s.shelf && s.y < s.shelf.y + 30 && s.x > s.shelf.x0 && s.x < s.shelf.x1 + 260 && s.y > s.shelf.y - 230) return { d: s.x > s.shelf.x1 - 60 ? 1 : 0 };
    if (!step) return { d: 1 };
    const open = step.phase === 'sleeps', wall = f.x1, near = who === 'child' || who === 'never';
    // (a stop now and then, never over a hump)
    if ((who === 'late' || who === 'child') && s.t > next && s.g && !mine.some((h) => Math.abs(h.x - s.x) < 170 && h.phase !== 'sleeps')) { stop = s.t + (who === 'late' ? 0.9 : 0.4 + 0.9 * rnd()); next = stop + 1.5 + 2 * rnd(); }
    if (s.t < stop) return { d: 0 };
    // up: from his back to the ledge
    if (open) {
      const on = s.g && s.y < f.y - 60;
      if (s.x < step.x - 100) return over(1);
      if (!on && s.g && s.y > f.y - 20) { if (s.x > step.x + 96) return { d: -1 }; return { d: Math.abs(s.x - step.x) < 14 ? 0 : s.x < step.x ? 1 : -1, hop: s.t - hopped > 0.7 ? (hopped = s.t, true) : undefined, up: true }; }
      const under = s.shelf && step.x > s.shelf.x0 && step.x < s.shelf.x1 && Math.abs(s.shelf.y + 252 - step.y) < 8;
      if (on && under) return { d: 0, hop: s.t - hopped > 0.7 ? (hopped = s.t, true) : undefined, up: true };
      if (under && !s.g) return { d: go(step.x), up: true };
      if (on && s.x > step.x + 10) return { d: 1, hop: s.t - hopped > 0.7 ? (hopped = s.t, true) : undefined, up: true };
      // (in the air: on to his back first, then to the ledge)
      return { d: on || s.y < step.y - 150 ? 1 : go(step.x), up: true };
    }
    // he waits out the scene of the coat that is handed on
    if (['puts', 'looks', 'brings', 'comes'].includes(step.phase) && !(near && !s.on)) return { d: step.gives !== undefined && !s.on ? go(mud.x) : 0 };
    // (the fork: with a coat, who has understood goes over the top; a child now and then; who never stops runs straight on)
    const k = s.fork, there = k && Math.abs(k.y + 108 - f.y) < 8;
    if (there && s.on && s.g && s.y > f.y - 20 && s.x > k.x0 - 95 && s.x < k.x0 - 20 && who !== 'never') { if (road < 0) road = who === 'child' ? rnd() : 1; if (road > 0.5 && s.t - hopped > 0.5) { hopped = s.t; return { d: 1, hop: true, high: true }; } }
    if (!there || s.x < k.x0 - 120 || s.x > k.x1) road = -1;
    if (s.on) { back = false; if (step.phase === 'shy') return { d: go(step.x) }; return Math.abs(s.x - step.x) < 26 && s.g ? { d: 0 } : over(go(step.x)); }
    // no coat. Who knows goes and gets one; who does not runs right, tries the ledge, and then goes back
    if (!near) return over(go(mud.x));
    if (!back && s.x > wall - 60) { tried += dt; if (tried > 1.6) { back = true; tried = 0; } return { d: 1, hop: s.g && s.t - hopped > 0.6 ? (hopped = s.t, true) : undefined, up: true }; }
    if (!back && step.phase !== 'ash' && Math.abs(s.x - step.x) < 100 && s.x < step.x) return over(1);
    return over(back ? go(mud.x) : 1);

    function go(x) { return Math.abs(x - s.x) < 12 ? 0 : x > s.x ? 1 : -1; }
    /** on his way: who is about to pop out is hopped over (or not) */
    function over(d) {
      if (!d || who === 'never') return { d };
      for (const h of mine) {
        if (h.phase !== 'shivers' && h.phase !== 'up') { skip.delete(h.x); continue; }
        if (h === step && s.on) continue;
        if (s.y < h.y - 90) continue; // (he is up there, over them)
        const dx = (h.x - s.x) * d; if (dx < 0 || dx > 130) continue;
        if (!skip.has(h.x)) { skip.add(h.x); hopAt = who === 'child' && rnd() < 0.5 ? -1 : s.t + (who === 'late' ? 0.35 : who === 'child' ? 0.3 * rnd() : 0); }
      }
      if (hopAt >= 0 && s.t >= hopAt && s.g) { hopAt = -1; hopped = s.t; return { d, hop: true, high: true }; }
      return { d };
    }
  };
}
