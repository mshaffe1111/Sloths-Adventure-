/**
 * the hand of sleepplay.mjs and sleepsim.ts: what a thumb does next, from what is on the screen (s: him, gaps, vines, walkers). One answer a look: { do: 'stand' | 'run' | 'flick' | 'twice' (a flick and another) | 'down', dir }.
 * It asks one thing: who is in trouble first? A gap before one, or an open end. It goes there, over the gaps that stand one over the other; and it leaves a bridge once the last is well over his middle.
 */
export const plan = () => { let job = '', since = 0; return (s) => {
  const V = 106, px = s.x + (s.vx ?? 0) * 0.24, mid = (g) => (g.x0 + g.x1) / 2, on = (w, g) => Math.abs(w.y - g.y) < 60, solid = (x, y) => s.boxes.some((b) => x > b.x0 && x < b.x1 && Math.abs(b.y - y) < 12), wallAt = (x, y) => s.boxes.some((b) => x > b.x0 && x < b.x1 && b.y < y - 28 && b.bottom > y - 30);
  const trouble = [];
  for (const w of s.w) {
    if (w.how === 'home' || w.how === 'in' || w.how === 'falls') continue;
    // (the fireflies hold one: whenever nobody else needs him, he fetches it)
    if (w.how === 'floats') { const g = s.gaps.findIndex((q) => Math.abs(q.y - w.y) < 24); if (g >= 0) trouble.push({ t: 9, gap: g }); else if (solid(w.x, Math.round(w.y / 140) * 140)) trouble.push({ t: 9, edge: w.x + 120, y: Math.round(w.y / 140) * 140, dir: 1 }); continue; }
    // (one on a vine, or in the fireflies' arms: from where it is set down)
    const l = w.how === 'climbs' ? (s.ladders ?? []).find((q) => Math.abs(q.x - w.x) < 3 && w.y <= q.y0 + 2 && w.y > q.y1 - 2) : null; if (w.how === 'climbs' && !l) continue;
    let y = l ? l.y1 : w.y, dir = l ? l.dir : w.dir, t = l ? (w.y - l.y1) / (V * 0.62) : 0, fresh = !!l;
    for (let x = w.x, d = 0; d < 700; d += 6, x += dir * 6, t += 6 / V) {
      const g = s.gaps.findIndex((q) => x > q.x0 && x < q.x1 && Math.abs(q.y - y) < 60);
      if (g >= 0) { const far = dir > 0 ? x - s.gaps[g].x0 : s.gaps[g].x1 - x; if (d > 0 || fresh || far < 78) trouble.push({ t, gap: g }); break; }
      // (a vine: he sees where it leads, and looks along that floor too)
      const up = d > 6 && (s.ladders ?? []).find((q) => Math.abs(q.x - x) < 5 && Math.abs(q.y0 - y) < 40); if (up) { t += (up.y0 - up.y1) / (V * 0.62); y = up.y1; dir = up.dir; x = up.x; fresh = true; continue; }
      if (wallAt(x, y)) break;
      if (!solid(x, y)) { trouble.push({ t, edge: x - dir * 90, y, dir }); break; }
    }
  }
  trouble.sort((a, b) => a.t - b.t); const h = s.hangs === null ? null : s.gaps[s.hangs], here = trouble.find((q) => q.gap === s.hangs && q.t < 1.4), name = (q) => (q.gap !== undefined ? `g${q.gap}` : `e${q.y}`), held = trouble.find((q) => name(q) === job);
  // (what he has begun he ends, as people do: he does not run to and fro between two)
  const T = h && here ? here : held && s.t - since < 4 && !(trouble[0].t < 0.9 && held.t > 3) ? held : trouble[0]; if (T && name(T) !== job) { job = name(T); since = s.t; }
  // (somebody is on him, not yet over his middle: he stays)
  if (h && s.w.some((w) => w.how === 'walks' && on(w, h) && (w.dir > 0 ? w.x > h.x0 - 4 && w.x < h.x0 + 78 : w.x < h.x1 + 4 && w.x > h.x1 - 78))) return { do: 'stand' };
  if (!T) return { do: 'stand' };
  const ty = T.gap !== undefined ? s.gaps[T.gap].y : T.y;
  if (h) {
    if (T.gap === s.hangs) return { do: 'stand' };
    if (ty < h.y - 40) return { do: 'flick', dir: 0 }; if (ty > h.y + 40) return { do: 'down' };
    return { do: 'flick', dir: Math.sign((T.gap !== undefined ? mid(s.gaps[T.gap]) : T.edge) - s.x) };
  }
  if (!s.g) return T.edge !== undefined && Math.abs(ty - s.y) < 130 && Math.abs(T.edge - px) > 45 ? { do: 'run', dir: Math.sign(T.edge - px) } : { do: 'keep' };
  // (no gap on his floor: he gets up through the one over him, a hop and another)
  const own = s.gaps.some((q) => Math.abs(q.y - s.y) < 20); if (!own && T.gap !== undefined && ty < s.y - 20) { const o = s.gaps.filter((q) => q.y < s.y - 40).sort((a, b) => b.y - a.y)[0]; if (Math.abs(mid(o) - s.x) > 24) return { do: 'run', dir: Math.sign(mid(o) - s.x) }; return { do: 'twice', dir: 0 }; }
  if (T.edge !== undefined && Math.abs(ty - s.y) < 20) return Math.abs(T.edge - px) < 45 ? { do: 'stand' } : { do: 'run', dir: Math.sign(T.edge - px) };
  // (up or down goes by the gap on his own floor, or it is the one he wants)
  const g = s.gaps.filter((q) => Math.abs(q.y - s.y) < 20).sort((a, b) => Math.abs(mid(a) - s.x) - Math.abs(mid(b) - s.x)).find((q) => T.gap === undefined || Math.abs(ty - s.y) > 20 || q === s.gaps[T.gap]) ?? s.gaps[T.gap ?? 0];
  return { do: 'run', dir: Math.sign(mid(g) - s.x) };
}; };
