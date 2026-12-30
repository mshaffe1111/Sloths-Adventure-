// THE CAT IN A REAL PLAY, step by step (the lead, 12-30): node tools/testlink/guardplay.mjs cat <out> who=ordinary ways=sideways sharp watch=reference/art/w3-cat/strips.js
// one whole run along the ground, one over Pokey, and one whole strike, in each facing: eight pictures of each, evenly over it, cut out of the page's own canvas round him. Nothing is set in the game
(() => {
  const S = {}, cv = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0], W = 400, H = 250; let now = null, was = '';
  const look = () => {
    requestAnimationFrame(look); const e = window.__toy.engine(), q = e?.pieces?.find((k) => k.kind === 'guardian'), C = q?.g.rounds[0].H; if (!C) return;
    const kind = C.mode === 'runs' ? 'run' : C.mode === 'leaps' || (C.mode === 'puzzled' && C.t < 1.2 && was === 'strike') ? 'strike' : ''; if (kind !== was) { if (now) { const k = now.high > 60 && now.k.startsWith('run') ? now.k.replace('run', 'over-him') : now.k; if (now.f.length >= 8 && (!S[k] || (k.startsWith('run') && now.f.length > S[k].length && S[k].length < 30))) S[k] = now.f; } now = kind ? { k: `${kind}-${C.d > 0 ? 'right' : 'left'}`, f: [], high: 0 } : null; was = kind; }
    if (!now || now.f.length > 90) return; now.high = Math.max(now.high, C.h); const z = cv.width / e.camera.viewportWidth, c = document.createElement('canvas'); c.width = W * z; c.height = H * z; c.getContext('2d').drawImage(cv, (C.x - W / 2 - e.camera.x) * z, (C.R.floor - H + 20 - Math.max(0, C.h - 60) - e.camera.y) * z, W * z, H * z, 0, 0, W * z, H * z); now.f.push(c);
  };
  look();
  window.__watched = () => Object.entries(S).map(([k, f]) => { const w = 640, h = 400, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w * 4 + 18; c.height = h * 2 + 6; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); for (let i = 0; i < 8; i++) g.drawImage(f[Math.round((i * (f.length - 1)) / 7)], (i % 4) * (w + 6), Math.floor(i / 4) * (h + 6), w, h); return [k, c.toDataURL('image/jpeg', 0.92)]; });
})();
