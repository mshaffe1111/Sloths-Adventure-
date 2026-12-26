// bmpeq.mjs: the same draws from a plain <img> and from an ImageBitmap made as heldSheet.ts makes it: how many pixels differ
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(), p = await b.newPage(); await p.goto('http://127.0.0.1:5341/src/assets/props/w5-props.webp');
for (const u of ['props/w5-props.webp', 'proto/props-atlas.webp', 'characters/flicker-anim.webp', 'ground/w5.webp']) console.log(u, JSON.stringify(await p.evaluate(async (u) => {
  const url = '/src/assets/' + u, im = new Image(); im.src = url; await im.decode(); const bm = await createImageBitmap(await (await fetch(url)).blob()); const out = {};
  for (const q of ['low', 'medium', 'high']) for (const k of [0.37, 0.5, 0.66, 0.8, 1, 1.3]) { const D = []; for (const s of [im, bm]) { const c = document.createElement('canvas'); c.width = 780; c.height = 900; const g = c.getContext('2d'); g.imageSmoothingQuality = q; g.fillStyle = '#86a'; g.fillRect(0, 0, 780, 900);
      for (let i = 0; i < 9; i++) { g.save(); g.translate(40.3 + (i % 3) * 250, 30.7 + Math.floor(i / 3) * 280); g.rotate(i * 0.03); g.drawImage(s, 60 + i * 190, 80 + i * 110, 300, 340, 0, 0, 300 * k * 0.8, 340 * k * 0.8); g.restore(); } D.push(g.getImageData(0, 0, 780, 900).data); }
    let n = 0, m = 0; for (let i = 0; i < D[0].length; i += 4) { const d = Math.max(Math.abs(D[0][i] - D[1][i]), Math.abs(D[0][i + 1] - D[1][i + 1]), Math.abs(D[0][i + 2] - D[1][i + 2])); if (d) n++; if (d > m) m = d; } out[q + k] = n + '/' + m; }
  return out; }, u)));
await b.close();
