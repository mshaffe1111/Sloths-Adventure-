/** the hand of sleepplay.mjs: what a thumb does next, from what is on the screen (s: him, the gaps, the walkers). One answer a look: { do: 'run' | 'stand' | 'flick', dir } */
export const plan = () => (s) => {
  const walks = s.w.filter((w) => w.how === 'walks'), h = s.hangs !== null ? s.gaps[s.hangs] : null,
    // (he lets go once the last one is well over his middle)
    over = h && walks.some((w) => Math.abs(w.y - h.y) < 60 && (w.dir > 0 ? w.x > h.x0 - 60 && w.x < h.x0 + 80 : w.x < h.x1 + 60 && w.x > h.x1 - 80));
  // the next gap somebody walks to
  const next = s.gaps.map((g, i) => ({ g, i, near: Math.min(...s.w.filter((w) => w.how !== 'home' && w.x < g.x0 + 8).map((w) => g.x0 - w.x)) })).filter((q) => q.near < Infinity).sort((a, b) => a.near - b.near);
  if (s.hangs !== null) { if (over || next[0]?.i === s.hangs) return { do: 'stand' }; const to = next[0] ? Math.sign(next[0].g.x0 - s.x) : 1; return { do: 'flick', dir: to }; }
  const g = next[0]?.g; if (!g) return { do: 'stand' };
  return { do: 'run', dir: Math.sign((g.x0 + g.x1) / 2 - s.x) };
};
