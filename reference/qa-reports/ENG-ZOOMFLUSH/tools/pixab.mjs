// ENG-ZOOMFLUSH: does a sheet drawn from its ImageBitmap (fetch -> blob -> createImageBitmap, heldSheet.ts) give the very pixels the plain
// picture gave? Each sheet drawn whole, both ways, onto two canvases at each scale (smoothing 'high', as heroSprite draws), read back and
// compared. node pixab.mjs <dev server url>
// (PIXAB_OVER=<css colour>: each drawn over that opaque fill first, as the game draws him over the scene: what shows on screen. Without
//  it the readback of see-through edge pixels is un-premultiplied, where a 1-step difference in a nearly clear pixel reads as up to 255)
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/tools/perf/spireprof.mjs')('playwright');
const [url] = process.argv.slice(2);
const over = process.env.PIXAB_OVER ?? '';
const names = ['belly-scratch', 'cheer', 'hurt', 'idle-yawn', 'look-around', 'move-climb', 'move-cross', 'move-hook', 'move-jab', 'move-kick', 'move-kick2', 'move-mega', 'move-run', 'move-walk', 'push', 'step-back', 'teeter', 'wave'];
const urls = [...names.map((n) => `src/assets/hero/clips/${n}.webp`), 'src/assets/hero/hero-climb2.webp', 'src/assets/hud/hud-atlas.webp'];
const b = await chromium.launch();
const pg = await (await b.newContext({ deviceScaleFactor: 2 })).newPage();
await pg.goto(url, { timeout: 120000 });
let bad = 0;
for (const u of urls) {
  const r = await pg.evaluate(async ([u, over]) => {
    const im = new Image(); im.src = u; await im.decode();
    const bm = await createImageBitmap(await (await fetch(u)).blob());
    const out = [];
    for (const k of [1, 0.661, 0.37, 1.32]) {
      const w = Math.max(1, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k));
      const px = (src) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); if (over) { g.fillStyle = over; g.fillRect(0, 0, w, h); } g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.setTransform(k, 0, 0, k, 0.3, 0.7); g.drawImage(src, 0, 0); return g.getImageData(0, 0, w, h).data; };
      const a = px(im), c = px(bm);
      let n = 0, mx = 0, big = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - c[i]); if (d) { n++; if (d > mx) mx = d; if (d > 2) big++; } }
      out.push(`x${k}: ${n} of ${a.length} channel values differ (max ${mx}, ${big} by more than 2)`);
    }
    return { size: `${im.naturalWidth}x${im.naturalHeight} / bitmap ${bm.width}x${bm.height}`, out };
  }, [u, over]);
  if (r.out.some((s) => !s.startsWith('x') || !/: 0 of/.test(s))) bad++;
  console.log(`${u.split('/').pop()} ${r.size}: ${r.out.join('; ')}`);
}
console.log(`PIXAB${over ? ` over ${over}` : ''} ${urls.length} sheets, ${bad} with any difference`);
await b.close();
