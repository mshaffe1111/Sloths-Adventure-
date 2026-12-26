// ENG-SPIREFOOT: both lower corners of the wall under solid cloud, at every turn of the tower and every drift, on the REAL painting (the
// page's own modules, vite dev). For 180 turns x 3 drifts, both shapes' scales: a magenta sheet, the bank drawn over it by drawSpireFoot, then
// the px at the wall's two side columns (8 device px each) read from where the wall stops (solidY) to 60 world px under: any magenta left is
// a corner showing. Also how the wall's side goes out of sight there: from the row the cloud half covers it to the row it is gone (world px).
//   node corners.mjs <port>          PLANT=1: the wall stopped at the spec's foot, as it was
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(), p = await b.newPage();
await p.goto(`http://127.0.0.1:${process.argv[2]}/index.html`, { timeout: 120000 });
const r = await p.evaluate(async (plant) => {
  const F = await import('/src/game/spire/spireFoot.ts'), { spire49 } = await import('/src/game/direct/level49.ts');
  const s = spire49(); F.warmSpireFoot();
  for (let i = 0; i < 100 && F.solidY(s) === Infinity; i++) await new Promise((q) => setTimeout(q, 100));
  const end = plant ? s.foot : F.solidY(s), out = { end: end - s.foot, views: 0, showing: 0, fadeMax: 0, halfMin: 1e9, halfMax: 0 };
  for (const [vw, k] of [[440, 1.772], [1169, 1.444]]) {
    const cv = document.createElement('canvas'); cv.width = Math.round(vw * k); cv.height = Math.round(180 * k);
    const g = cv.getContext('2d', { willReadFrequently: true }), camY = s.foot - 40;
    for (let n = 0; n < 180; n++) for (const t of [0, 41, 97]) {
      const camX = 200 + (n / 180) * 2 * Math.PI * s.r;
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgb(255,0,255)'; g.fillRect(0, 0, cv.width, cv.height);
      g.setTransform(k, 0, 0, k, 0, 0); F.drawSpireFoot(g, s, camX, camY, vw, 180, t, k);
      for (const x of [vw / 2 - s.r, vw / 2 + s.r - 8 / k]) {
        const d = g.getImageData(Math.round(x * k), 0, 8, cv.height).data; out.views++;
        const show = (y) => { let m = 0; for (let i = 0; i < 8; i++) { const j = (y * 8 + i) * 4; m = Math.max(m, (Math.min(d[j], d[j + 2]) - d[j + 1]) / 255); } return m; };
        const e = Math.ceil((end - camY) * k);
        for (let y = e; y < cv.height; y++) if (show(y) > 0.06) { out.showing++; break; }
        let half = 0, gone = 0; for (let y = 0; y < cv.height; y++) { if (show(y) > 0.5) half = y; if (show(y) > 0.06) gone = y; }
        out.fadeMax = Math.max(out.fadeMax, (gone - half) / k); out.halfMin = Math.min(out.halfMin, half / k - 40); out.halfMax = Math.max(out.halfMax, half / k - 40);
      }
    }
  }
  return out;
}, !!process.env.PLANT);
console.log(`${r.views} corners looked at; the wall stops ${r.end.toFixed(1)} px under its foot; corners showing there: ${r.showing}; the side goes out of sight between ${r.halfMin.toFixed(0)} and ${r.halfMax.toFixed(0)} px under the foot, its fade ${r.fadeMax.toFixed(0)} px at most`);
await b.close(); process.exit(r.showing ? 1 : 0);
