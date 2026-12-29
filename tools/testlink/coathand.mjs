/**
 * WHOSE THUMB PLAYS 9-6 (ENG-W9HEAT): what a thumb wants to do now, from what stands on the screen. Used headless (src/game/coatThumbs.test.ts) and on the built page (coatplay.mjs), so both play alike.
 *   knows  has understood: hops over the greedy ones, leads who follows to the ledge, goes to a big one, stands still and gives
 *   kind   the same, and gives to the small tired one first, and stays a moment
 *   child  has not: runs right, hops over half of what shivers, late; stops beside a big one now and then to look at him; at the wall tries the ledge; no coat: back to the mud
 *   late   has understood, but stops 0.9 s now and then, and hops 0.35 s late
 *   hops   a child who hops over every greedy one, and so stands at the bare wall of the fifth place with his coat
 *   impatient  has understood; but when nothing has happened for a second where he stands, he does something: a hop, and on
 *   blind  right held for ever, a tap every 1.5 to 4 s: he looks at nothing
 *   never  holds right, always, and hops over nobody; only when a wall has stopped him and two tries did not help does he go back for mud
 * It says { d: -1 | 0 | 1, hop: true | undefined, climb: true | undefined (straight up) }. `s`: { t, x, y, g, c (he climbs), still, on, floors: [{ x0, x1, y }], shelves, puddles, hunters: [{ x, y, who, phase, gives, given, follows }] }
 */
export function coatHand(who, rnd) {
  let last = -1, stop = 0, next = 2, hopAt = -1, hopped = -9, skip = new Set(), met = new Set(), tried = 0, back = false, pick = {}, kind = false;
  const free = who === 'child' || who === 'never' || who === 'hops';
  let climbed = -9, tap = 1, idle = 0, was = -1e9;
  if (who === 'blind') return (s) => { if (s.t < tap) return { d: 1 }; tap = s.t + 1.5 + 2.5 * rnd(); return { d: 1, hop: true, tap: 0.08 + 0.3 * rnd(), once: true }; };
  if (who === 'impatient') { const sure = coatHand('knows', rnd); let till = -1; return (s) => { const m = sure(s); if (s.t < till) return { d: 1 }; if (Math.abs(s.x - was) > 6 || m.d) { was = s.x; idle = s.t; } if (s.t - idle > 1) { idle = s.t; till = s.t + 0.25; return { d: 1, hop: true, once: true }; } return m; }; }
  return (s) => {
    const dt = last < 0 ? 0 : s.t - last; last = s.t;
    const in_ = s.floors.map((q, i) => i).filter((i) => s.x >= s.floors[i].x0 - 4 && s.x <= s.floors[i].x1 + 4), n = Math.max(0, in_.findLast((i) => s.floors[i].y >= s.y - 8) ?? in_[0] ?? 0), f = s.floors[n], wall = f.x1, up = s.floors[n + 1];
    const at = (y) => Math.abs(y - f.y) < 8, mine = s.hunters.filter((h) => at(h.y)), bigs = s.hunters.filter((h) => h.who === 'big' && (h.tail ? Math.abs(h.tail.bottom + 18 - f.y) < 8 : at(h.y))).map((h) => (h.tail ? { ...h, x: h.tail.x } : h)), pile = mine.filter((h) => h.pile !== undefined), muds = (q) => s.puddles.filter((p) => Math.abs(p.y - q.y) < 8);
    const mud = muds(f).sort((a, b) => Math.abs(a.x - s.x) - Math.abs(b.x - s.x))[0];
    const go = (x, near = 12) => (Math.abs(x - s.x) < near ? 0 : x > s.x ? 1 : -1), hop = (gap = 0.7) => (s.t - hopped > gap ? ((hopped = s.t), true) : undefined);
    const S = s.shelves.find((q) => q.x0 >= f.x0 && q.x1 <= f.x1), deck = up && up.x0 < f.x1 - 8 ? up : null, over = (q) => (S && q.x > S.x0 && q.x < S.x1) || (deck && q.x > deck.x0 - 30);
    if (s.c) { climbed = s.t; return { d: 0, climb: true }; }
    // (off the top of a tail he has only to come down on the ledge)
    if (up && !s.g && s.t - climbed < 1 && s.y < up.y + 24 && bigs.some((h) => h.tail)) return { d: 1 };
    if (!bigs.length && !pile.length) return { d: 1 };
    // two greedy ones, and nobody by the ledge: they are to have it, one after the other
    if (pile.length && !pile.every((h) => h.phase === 'sleeps')) {
      if (stop > s.t) return { d: 0 };
      const next = pile.filter((h) => !['puts', 'trots', 'sleeps'].includes(h.phase)).sort((a, b) => Math.abs(a.x - s.x) - Math.abs(b.x - s.x))[0];
      if (free) { if (s.on && !back) { if (s.x < wall - 60) return leap(1); tried += dt; if (tried < 1.5) return { d: 1, hop: s.g ? hop(0.6) : undefined, up: true }; back = true; tried = 0; } if (s.on && next) return { d: go(next.x) }; }
      if (s.on) return next ? { d: go(next.x) } : { d: go(wall - 200) };
      if (!next) return leap(go(wall - 200, 30));
      if (free && !back) { if (s.x < wall - 60) return leap(1); tried += dt; if (tried < 1.5) return { d: 1, hop: s.g ? hop(0.6) : undefined, up: true }; tried = 0; back = true; }
      return leap(go(mud.x));
    }
    // on the shelf, or flying off it: over the gap to the ledge
    if (S && Math.abs(s.y - S.y) < 6 && s.g && s.x < S.x1 + 20) return s.x > S.x1 - 50 ? { d: 1, hop: hop() } : { d: 1 };
    if (S && !s.g && s.y < S.y + 40 && s.x > S.x1 - 60) return { d: 1 };
    // somebody sleeps where he is a step: from his back up (the nearest one); but upstairs has no mud, and somebody there waits: first for a coat
    const step = bigs.filter((h) => h.phase === 'sleeps' && !h.tail && (over(h) || h.x + 100 > wall)).sort((a, b) => Math.abs(a.x - s.x) - Math.abs(b.x - s.x))[0] ?? (pile.length ? { x: wall - 54, y: f.y - 36 } : undefined);
    // his tail is down: up it, straight
    const tail = bigs.find((h) => h.tail && h.phase === 'sleeps');
    const upstairs = up && !muds(up).length && s.hunters.some((h) => Math.abs(h.y - up.y) < 8 && h.who === 'big' && !h.tail && !['sleeps', 'offers', 'lifts'].includes(h.phase));
    if (tail && !(upstairs && !s.on && (!free || back))) return Math.abs(tail.x - s.x) > 14 ? leap(go(tail.x)) : { d: 0, hop: s.g ? hop() : undefined, once: true, up: true };
    if (step && !(upstairs && !s.on && (!free || back))) {
      const on = s.g && s.y < f.y - 80;
      if (!s.g) return { d: !over(step) && s.y < step.y - 150 ? 1 : go(step.x, 8), up: true };
      // (up to him, then straight up: a run and a hop go over him)
      if (Math.abs(s.x - step.x) > (on ? 74 : 52)) return leap(s.x < step.x ? 1 : -1);
      if (!on) return { d: 0, hop: s.still ? hop() : undefined, once: true, up: true };
      return over(step) ? { d: go(step.x, 30), hop: hop(), up: true } : s.x < step.x - 30 ? { d: 1 } : { d: 1, hop: hop(), up: true };
    }
    // somebody is just putting it on: he waits beside him
    if (bigs.some((h) => h.phase === 'puts' && Math.abs(h.x - s.x) < 150) && !free) return { d: 0 };
    // a stop now and then, never by a greedy one
    if ((who === 'late' || who === 'child') && s.t > next && s.g && !mine.some((h) => h.who === 'small' && Math.abs(h.x - s.x) < 260)) { stop = s.t + (who === 'late' ? 0.9 : 0.3 + 0.8 * rnd()); next = stop + 1.8 + 2 * rnd(); }
    if (s.t < stop) return { d: 0 };
    if (s.on) {
      back = false;
      if (who === 'kind' || who === 'knows') { const w = bigs.find((h) => who === 'kind' || h.lifts) && bigs.find((h) => h.gives !== undefined && !h.given && (h.phase === 'shy' || h.phase === 'follows')); if (w) { kind = true; return Math.abs(w.gives - 40 - s.x) < 20 ? { d: 0 } : leap(go(w.gives - 40)); } }
      if (!free) {
        const to = bigs.filter((h) => !['puts', 'trots', 'sleeps'].includes(h.phase) || (h.phase === 'sleeps' && h.follows && h.follows[1] - h.x > 4)), k = (pick[f.y] ??= rnd() < 0.5 ? 0 : 9), h = to[Math.min(k, to.length - 1)];
        if (!h || ['looks', 'brings', 'comes'].includes(h.phase)) return { d: 0 };
        // (who follows: on ahead to the ledge, never so far that he loses sight, and there stand still)
        if (h.follows && h.phase !== 'sleeps' && (h.gives === undefined || h.given)) { if (h.x - s.x > 330) return leap(1); if (s.x - h.x > 330) return h.phase === 'follows' ? { d: 0 } : leap(-1); return s.x < h.follows[1] + 30 ? leap(1) : { d: 0 }; }
        return s.g && Math.abs(h.x - s.x) < 70 ? { d: 0 } : leap(go(h.x));
      }
      // (a child stops to look at a big one, half the time)
      if (who === 'child') for (const h of bigs) if ((h.phase === 'shy' || h.phase === 'follows') && Math.abs(h.x - s.x) < 60 && !met.has(h.x)) { met.add(h.x); if (rnd() < 0.5) { stop = s.t + 1.2; next = stop + 2; return { d: 0 }; } }
      if (s.x > wall - 60) return { d: 1, hop: s.g ? hop(0.6) : undefined, up: true };
      return leap(1);
    }
    if (kind) { kind = false; stop = s.t + 3.6; return { d: 0 }; }
    // his small one has it, or is about to: to him, and stay there
    const lifts = bigs.find((h) => h.lifts && h.phase !== 'shy'); if (lifts && !free) return { d: go(lifts.x - 30, 24) };
    // no coat: to the mud; none on this floor: down again
    if (!free) return leap(mud ? go(mud.x) : -1);
    // (somebody here lifts him, or will in a moment: to him)
    if (bigs.some((h) => h.lifts && h.phase !== 'shy' && h.phase !== 'puts')) back = false; else if (!mud) back = true;
    if (!back) { if (s.x > wall - 60) { tried += dt; if (tried > 1.5) { back = true; tried = 0; } return { d: 1, hop: s.g ? hop(0.6) : undefined, up: true }; } return leap(1); }
    return leap(mud ? go(mud.x) : -1);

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
