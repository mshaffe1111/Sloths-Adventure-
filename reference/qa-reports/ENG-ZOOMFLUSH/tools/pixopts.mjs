// ENG-ZOOMFLUSH: which way of making the bitmap gives the plain picture's pixels? One sheet, drawn 1:1 over grey and over clear, each
// bitmap option against the <img>. node pixopts.mjs <dev server url> <asset path>
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/tools/perf/spireprof.mjs')('playwright');
const [url, u = 'src/assets/hero/clips/idle-yawn.webp'] = process.argv.slice(2);
const b = await chromium.launch();
const pg = await (await b.newContext({ deviceScaleFactor: 2 })).newPage();
await pg.goto(url, { timeout: 120000 });
console.log((await pg.evaluate(async (u) => {
  const im = new Image(); im.src = u; await im.decode();
  const blob = await (await fetch(u)).blob();
  const ways = {
    'blob default': () => createImageBitmap(blob),
    'blob premultiply': () => createImageBitmap(blob, { premultiplyAlpha: 'premultiply' }),
    'blob no colour conversion': () => createImageBitmap(blob, { colorSpaceConversion: 'none' }),
    'blob premultiply none': () => createImageBitmap(blob, { premultiplyAlpha: 'none' }),
    'img element': () => createImageBitmap(im),
    'img element premultiply': () => createImageBitmap(im, { premultiplyAlpha: 'premultiply' }),
  };
  const W = im.naturalWidth, H = im.naturalHeight;
  const px = (src, over) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); if (over) { g.fillStyle = over; g.fillRect(0, 0, W, H); } g.drawImage(src, 0, 0); return g.getImageData(0, 0, W, H).data; };
  const out = [];
  for (const over of ['#808080', '']) {
    const a = px(im, over);
    for (const [k, f] of Object.entries(ways)) { const bm = await f(); const c = px(bm, over); let n = 0, mx = 0, op = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - c[i]); if (d) { n++; if (d > mx) mx = d; if (a[i - (i % 4) + 3] === 255 && !over) op++; } } out.push(`${over || 'clear'} | ${k}: ${n} values differ, max ${mx}${over ? '' : `, in fully opaque pixels ${op}`}`); bm.close(); }
  }
  return out.join('\n');
}, u)));
await b.close();
