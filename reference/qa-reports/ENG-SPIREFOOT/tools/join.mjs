// ENG-SPIREFOOT job 4: the crown's join on the wall, on the page's own modules and paintings. The spire over a magenta sheet, at 180 turns
// (and 8 of them as pictures, old over new): any magenta inside the tower's sides (the crown's own, spireArt.ts CROWN.limb) from 40 px over
// the wall's top to 30 under it, along the curve, is sky showing through. OLD=1 judges the old join (spireArtOld.ts, the commit before).
//   node join.mjs <port> <outdir>
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch(), p = await b.newPage();
p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
await p.goto(`http://127.0.0.1:${port}/index.html`, { timeout: 120000 });
const r = await p.evaluate(async (old) => {
  const N = await import('/src/game/spire/spireArt.ts'), O = await import('/src/game/spire/spireArtOld.ts'), { spire49 } = await import('/src/game/direct/level49.ts');
  const s = spire49(); s.herLedge = undefined; N.warmSpireArt(); O.warmSpireArt(); await new Promise((q) => setTimeout(q, 4000));
  const vw = 440, vh = 460, k = 2, w = vw * k, h = vh * k, camY = s.top - 330, C = 2 * Math.PI * s.r, g = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true });
  const shot = (D, n, of, back) => { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = back; g.fillRect(0, 0, w, h); D.drawSpire(g, s, { centre: 400 + (n / of) * C, camY, axis: vw / 2, vw, vh, k, t: 0 }, []); };
  let leaks = 0, turns = 0, most = 0; const lim = N.CROWN.limb - 0.02, sin = Math.sin(N.SPIRE_TILT);
  for (let n = 0; n < 180; n++) {
    shot(old ? O : N, n, 180, 'rgb(255,0,255)'); const d = g.getImageData(0, 0, w, h).data; let here = 0;
    for (let x = Math.ceil((vw / 2 - s.r * Math.sin(lim)) * k); x < (vw / 2 + s.r * Math.sin(lim)) * k; x++) {
      const a = Math.asin((x / k - vw / 2) / s.r), top = (s.top - camY - s.r * (1 - Math.cos(a)) * sin) * k;
      for (let y = Math.round(top - 40 * k); y < top + 30 * k; y++) { const i = (y * w + x) * 4; if ((Math.min(d[i], d[i + 2]) - d[i + 1]) / 255 > 0.08) here++; }
    }
    leaks += here; most = Math.max(most, here); if (here) turns++;
  }
  const cw = w, chh = 300, sh = Object.assign(document.createElement('canvas'), { width: cw * 4, height: chh * 4 + 20 }).getContext('2d');
  for (let n = 0; n < 8; n++) for (const [j, D] of [O, N].entries()) { shot(D, n, 8, 'rgb(226,140,70)'); sh.drawImage(g.canvas, 0, 500, cw, chh, (n % 4) * cw, (Math.floor(n / 4) * 2 + j) * chh + Math.floor(n / 4) * 20, cw, chh); }
  return { leaks, turns, most, pic: sh.canvas.toDataURL('image/png').split(',')[1] };
}, !!process.env.OLD);
fs.writeFileSync(`${out}/join-8-turns-old-over-new.png`, Buffer.from(r.pic, 'base64'));
console.log(`${process.env.OLD ? 'OLD' : 'NEW'} join, 180 turns: ${r.leaks} px see-through, at ${r.turns} turns, ${r.most} at the most`);
await b.close(); process.exit(r.leaks ? 1 : 0);
