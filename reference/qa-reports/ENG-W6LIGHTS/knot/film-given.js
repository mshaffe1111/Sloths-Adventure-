(() => {
  const eng = () => { for (const c of document.querySelectorAll('canvas')) { const k = Object.keys(c).find((q) => q.startsWith('__reactFiber')); for (let f = c[k]; f; f = f.return) for (let h = f.memoizedState; h && typeof h === 'object' && 'next' in h; h = h.next) { const e = h.memoizedState?.current; if (e && e.currentStage && e.callbacks) return e; } } return null; };
  const e = eng(), keep = [], sheets = {}; let last = -1, i0 = -1;
  const tick = () => {
    requestAnimationFrame(tick); const q = e.pieces?.find((k) => k.kind === 'guardian'); if (!q) return; const g = q.g; if (g.i !== 1 || e.gameTime === last) return; last = e.gameTime;
    if (g.part === 'plays' && g.t > 2.5 && !g.count[1].given) g.stuck = 999;
    const cv = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0], s = 300 / Math.max(cv.width, cv.height) * (cv.width > cv.height ? 1.6 : 1), k = document.createElement('canvas'); k.width = cv.width * s; k.height = cv.height * s; k.getContext('2d').drawImage(cv, 0, 0, k.width, k.height);
    keep.push([e.gameTime, g.part + ' ' + g.round.part, k, g.count[1].given]); if (!g.count[1].given && keep.length > 4) keep.shift(); if (keep.length > 130) keep.pop();
  };
  tick(); window.__watched = () => keep.map((x, n) => [`film-${String(n).padStart(3, '0')}-${x[1].replace(/ /g, '-')}-${x[0].toFixed(2)}`, x[2].toDataURL('image/jpeg', 0.85)]);
})();
