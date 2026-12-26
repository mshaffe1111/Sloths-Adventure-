/**
 * WHOSE THUMB PLAYS 9-6 (ENG-W9HEAT): what a thumb wants to do now, from what stands on the screen. Used headless (src/game/coatThumbs.test.ts) and on the built page (coatplay.mjs), so both play alike.
 *   knows  has understood: hops over the greedy ones, goes to a big one, stands still and gives
 *   kind   the same, and gives to the small tired one first, and stays a moment
 *   child  has not: runs right, hops over half of what shivers, late; stops beside a big one now and then to look at him; at the wall tries the ledge, then stands and looks; no coat: back to the mud
 *   late   has understood, but stops 0.9 s now and then, and hops 0.35 s late
 *   never  holds right, always, and hops over nobody; only when the wall has stopped him and two tries did not help does he let go for a moment, and with no coat go back
 * It says { d: -1 | 0 | 1, hop: true | undefined }. `s`: { t, x, y, g, on, floors: [{ x0, x1, y }], shelf, puddles, hunters: [{ x, y, who, phase, gives, given }] }
 */
export function coatHand(who, rnd) {
  let last = -1, stop = 0, next = 2, hopAt = -1, hopped = -9, skip = new Set(), met = new Set(), tried = 0, back = false, pick = {};
  const free = who === 'child' || who === 'never';
  return (s) => {
    const dt = last < 0 ? 0 : s.t - last; last = s.t;
    const f = s.floors.find((q) => s.x >= q.x0 - 4 && s.x <= q.x1 + 4 && s.y <= q.y + 8 && s.y > q.y - 232) ?? s.floors[0], wall = f.x1;
    const mine = s.hunters.filter((h) => Math.abs(h.y - f.y) < 8), bigs = mine.filter((h) => h.who === 'big'), mud = s.puddles.filter((q) => Math.abs(q.y - f.y) < 8).sort((a, b) => Math.abs(a.x - s.x) - Math.abs(b.x - s.x))[0];
    const go = (x, near = 12) => (Math.abs(x - s.x) < near ? 0 : x > s.x ? 1 : -1), hop = (gap = 0.7) => (s.t - hopped > gap ? ((hopped = s.t), true) : undefined);
    const S = s.shelf, over = (q) => S && q.x > S.x0 && q.x < S.x1 && Math.abs(S.y - q.y) < 260 && S.y < q.y;
    if (!bigs.length) return { d: 1 };
    // on the shelf, or flying off it: over the gap to the ledge
    if (S && Math.abs(s.y - S.y) < 6 && s.g && s.x < S.x1 + 20) return s.x > S.x1 - 50 ? { d: 1, hop: hop() } : { d: 1 };
    if (S && S.x0 > f.x0 && S.x1 < wall && !s.g && s.y < S.y + 40 && s.y > S.y - 230 && s.x > S.x1 - 60 && s.x < wall) return { d: 1 };
    // somebody sleeps: from his back up (the nearest one)
    const step = bigs.filter((h) => h.phase === 'sleeps' && (over(h) || h.x + 100 > wall)).sort((a, b) => Math.abs(a.x - s.x) - Math.abs(b.x - s.x))[0];
    if (step) {
      const on = s.g && s.y < f.y - 80;
      if (!s.g) return { d: !over(step) && s.y < step.y - 150 ? 1 : go(step.x, 8), up: true };
      // (up to him, then straight up: a run and a hop go over him)
      if (Math.abs(s.x - step.x) > (on ? 74 : 52)) return leap(s.x < step.x ? 1 : -1);
      if (!on) return { d: 0, hop: s.still ? hop() : undefined, once: true, up: true };
      return over(step) ? { d: go(step.x, 30), hop: hop(), up: true } : s.x < step.x - 30 ? { d: 1 } : { d: 1, hop: hop(), up: true };
    }
    // somebody is just putting it on: he waits beside him, or looks on
    if (bigs.some((h) => h.phase === 'puts' && Math.abs(h.x - s.x) < 120) && !free) return { d: 0 };
    // a stop now and then, never by a greedy one
    if ((who === 'late' || who === 'child') && s.t > next && s.g && !mine.some((h) => h.who === 'small' && Math.abs(h.x - s.x) < 260)) { stop = s.t + (who === 'late' ? 0.9 : 0.3 + 0.8 * rnd()); next = stop + 1.8 + 2 * rnd(); }
    if (s.t < stop) return { d: 0 };
    if (s.on) {
      back = false;
      if (who === 'kind') { const w = bigs.find((h) => h.gives !== undefined && !h.given && h.phase === 'shy'); if (w) { met.add('kind'); return Math.abs(w.gives - 40 - s.x) < 20 ? { d: 0 } : leap(go(w.gives - 40)); } }
      if (!free) { const to = bigs.filter((h) => h.phase === 'shy'), k = (pick[f.y] ??= rnd() < 0.5 ? 0 : 9), h = to[Math.min(k, to.length - 1)]; if (!h) return { d: 0 }; return s.g && Math.abs(h.x - s.x) < 70 ? { d: 0 } : leap(go(h.x)); }
      // (a child stops to look at a big one, half the time)
      if (who === 'child') for (const h of bigs) if (h.phase === 'shy' && Math.abs(h.x - s.x) < 60 && !met.has(h.x)) { met.add(h.x); if (rnd() < 0.5) { stop = s.t + 1.2; next = stop + 2; return { d: 0 }; } }
      if (s.x > wall - 60) { tried += dt; if (tried > 3) { tried = 0; met.clear(); } if (tried > 1.5) return { d: 0 }; return { d: 1, hop: s.g ? hop(0.6) : undefined, up: true }; }
      tried = 0;
      return leap(1);
    }
    if (who === 'kind' && met.has('kind')) { met.delete('kind'); stop = s.t + 3.6; return { d: 0 }; }
    if (!free) return leap(go(mud.x));
    if (!back) { if (s.x > wall - 60) { tried += dt; if (tried > 1.5) { back = true; tried = 0; } return { d: 1, hop: s.g ? hop(0.6) : undefined, up: true }; } return leap(1); }
    return leap(go(mud.x));

    /** on his way `d`: who is about to pop out is hopped over (or not) */
    function leap(d) {
      if (!d || who === 'never') return { d };
      for (const h of mine) {
        if (h.who !== 'small' || (h.phase !== 'shivers' && h.phase !== 'up')) { skip.delete(h.x); continue; }
        const dx = (h.x - s.x) * d; if (dx < 0 || dx > 130) continue;
        if (!skip.has(h.x)) { skip.add(h.x); hopAt = who === 'child' && rnd() < 0.5 ? -1 : s.t + (who === 'late' ? 0.35 : who === 'child' ? 0.3 * rnd() : 0); }
      }
      if (hopAt >= 0 && s.t >= hopAt && s.g) { hopAt = -1; hopped = s.t; return { d, hop: true, high: true }; }
      return { d };
    }
  };
}
