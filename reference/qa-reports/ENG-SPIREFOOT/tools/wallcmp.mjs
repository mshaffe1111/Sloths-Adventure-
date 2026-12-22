// ENG-SPIREFOOT job 3: the wall drawn by copies of one round tile (spireArt.ts drawWall) against the wall laid round whole, as it was (the
// same file at the commit before, served beside it as spireArtOld.ts), px by px, on the page's own modules and paintings. The old one is
// drawn with the view moved by under a px so its stone stands on the same px (the copies are held to whole px). 60 views a shape: all round,
// every height, the rock's top among them. For each: the px that differ by over 24 of 255 in any channel, and the worst row (a seam or a step
// would be a whole row of them). Also pictures: old, new, their difference x4, at six of 4-9's spots.
//   node wallcmp.mjs <port> <outdir>
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch(), p = await b.newPage();
p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
await p.goto(`http://127.0.0.1:${port}/index.html`, { timeout: 120000 });
const r = await p.evaluate(async () => {
  const N = await import('/src/game/spire/spireArt.ts'), O = await import('/src/game/spire/spireArtOld.ts'), F = await import('/src/game/spire/spireFoot.ts'), { spire49 } = await import('/src/game/direct/level49.ts');
  const s = spire49(); s.herLedge = undefined; N.warmSpireArt(); O.warmSpireArt(); await new Promise((q) => setTimeout(q, 4000));
  for (let i = 0; i < 50 && F.solidY(s) === Infinity; i++) await new Promise((q) => setTimeout(q, 100));
  const out = { rows: [], pics: [] }, mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d', { willReadFrequently: true }); };
  for (const [vw, vh, k, name] of [[440, 952, 1.7727, 'upright'], [1169, 540, 1.444, 'sideways']]) {
    const w = Math.round(vw * k), h = Math.round(vh * k), a = mk(w, h), c = mk(w, h), tile = Math.round(N.WALL_H * k);
    const shot = (centre, camY, align) => {
      const v = { centre, axis: vw / 2, vw, vh, k, t: 0 };
      // (the copies' line on its whole px: the old drawn from the view that puts the same line there)
      const line = s.ringY + Math.round((camY + vh / 2 - s.ringY) / N.WALL_H) * N.WALL_H, y = align ? line - Math.round((line - camY) * k) / k : camY;
      for (const [g, D, cy] of [[a, O, y], [c, N, camY]]) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgb(90,90,120)'; g.fillRect(0, 0, w, h); D.drawSpire(g, s, { ...v, camY: cy }, []); }
      return [a.getImageData(0, 0, w, h).data, c.getImageData(0, 0, w, h).data];
    };
    let px = 0, off = 0, worstRow = 0, worstAt = '', max = 0; const L = Math.round((vw / 2 - s.r) * k), R = Math.round((vw / 2 + s.r) * k);
    for (let n = 0; n < 60; n++) {
      const centre = 300 + n * 97.3, camY = n < 45 ? 700 + n * 31.37 : 80 + (n - 45) * 37.7, [A, B] = shot(centre, camY, true);
      const stop = Math.min(h, Math.round((s.foot - 30 - camY) * k));
      for (let y = 0; y < stop; y++) { let row = 0; for (let x = L; x < R; x++) { const i = (y * w + x) * 4; const d = Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2])); px++; if (d > max) max = d; if (d > 24) { off++; row++; } }
        if (row > worstRow) { worstRow = row; worstAt = `centre ${centre.toFixed(0)} camY ${camY.toFixed(1)} row ${y}`; } }
    }
    out.rows.push(`${name}: 60 views, the tile ${R - L} x ${tile} px; px over 24 off: ${off} of ${px} (${((100 * off) / px).toFixed(3)}%), the most in one row ${worstRow} of ${R - L} (${worstAt}), the worst px ${max}`);
    // (THE CRAWL: 2 s of a walk at 30 fps, 9.5 px a frame, across the strip's own seam, a jump's rise and fall in it: each frame new against old,
    //  and a strip of the 60, a crop where two copies meet at the wall's right side)
    { const cw = 150, ch = 110, sh = mk(cw * 15, ch * 8 + 10), C = 2 * Math.PI * s.r; let worst = 0, sum = 0;
      for (let f = 0; f < 60; f++) {
        const centre = s.x0 + 8 * C - 285 + f * 9.5, camY = 1300 - (f > 20 && f < 45 ? Math.sin(((f - 20) / 25) * Math.PI) * 90 : 0), [A, B] = shot(centre, camY, true); let n = 0;
        for (let i = 0; i < A.length; i += 4) if (Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2])) > 24) n++;
        worst = Math.max(worst, n); sum += n;
        const jy = Math.round((s.ringY + Math.round((camY + vh / 2 - s.ringY) / N.WALL_H) * N.WALL_H - camY) * k) - ch / 2, gx = (f % 15) * cw, gy = Math.floor(f / 15) * ch;
        sh.drawImage(a.canvas, R - cw + 10, jy, cw, ch, gx, gy, cw, ch); sh.drawImage(c.canvas, R - cw + 10, jy, cw, ch, gx, gy + ch * 4 + 10, cw, ch);
      }
      out.rows.push(`${name}: the walk, 60 frames: px over 24 off a frame ${(sum / 60).toFixed(0)} on average, ${worst} at most`);
      out.pics.push([`${name}-walk-60-frames-old-over-new`, sh.canvas.toDataURL('image/png').split(',')[1]]); }
    for (const [nm, x, y] of [['spawn', 500, 2400], ['ring2', 7500, 1860], ['ring3', 15000, 1590], ['ring5', 27500, 1050], ['look', 35200, 780], ['her-ledge', 35800, 510]]) {
      const [A, B] = shot(x, Math.max(0, y - vh * 0.55), false), d = mk(w * 3, h), im = (px) => new ImageData(new Uint8ClampedArray(px), w, h);
      const D = new Uint8ClampedArray(A.length); for (let i = 0; i < A.length; i += 4) { for (let j = 0; j < 3; j++) D[i + j] = Math.min(255, Math.abs(A[i + j] - B[i + j]) * 4); D[i + 3] = 255; }
      d.putImageData(im(A), 0, 0); d.putImageData(im(B), w, 0); d.putImageData(im(D), 2 * w, 0);
      out.pics.push([`${name}-${nm}`, d.canvas.toDataURL('image/png').split(',')[1]]);
    }
  }
  return out;
});
for (const [n, d] of r.pics) fs.writeFileSync(`${out}/wall-${n}.png`, Buffer.from(d, 'base64'));
for (const l of r.rows) console.log(l);
await b.close();
