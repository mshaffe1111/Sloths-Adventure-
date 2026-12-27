// node draw.mjs: both walls as the page has them, every face lit, for wall.png
import { createRequire } from 'node:module'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/x.js')('playwright'); const here = path.dirname(fileURLToPath(import.meta.url)), out = process.argv[2];
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 720, height: 1000 } });
for (const w of [1, 2]) { await p.goto(`file://${here}/page/index.html?wall=${w}&fit`); await p.evaluate(() => { document.getElementById('c').style.height = '990px'; window.__wall.G.forEach((g) => { g.dim = 0; g.st.forEach((s) => (s.lit = 1)); }); }); await p.waitForTimeout(1500); await p.locator('#c').screenshot({ path: `${out}/wall${w}.png` }); }
await b.close();
