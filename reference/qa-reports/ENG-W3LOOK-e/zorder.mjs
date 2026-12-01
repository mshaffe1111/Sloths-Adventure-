// ENG-W3LOOK-e (the lead's ruling (b)): prove the HUD draws OVER the game canvas (where the glowworm sky is painted), upright and sideways.
// The HUD (.vh, VineHud.tsx) is DOM over the canvas with pointer-events none, so hit-testing skips it; this turns its hit-testing on
// (paint order is what hit-testing follows) and asks, at the centre of every visible HUD piece in the top band, which element is on top.
// Pass: hudTop == pieces both ways (the HUD is topmost over the canvas and every layer above it). Plant: PLANT=1 puts the HUD at z-index -1:
// hudTop must fall (11-30: 0 of 42 upright, 0 of 45 sideways; the top is then the page layer over the canvas).
// Usage: node zorder.mjs <out.json>   (a vite dev server of the tree under test on :5199; imports nothing from src)
import fs from 'node:fs';
const { chromium } = await import('/opt/node-tools/node_modules/playwright/index.mjs');
const [out] = process.argv.slice(2);
const b = await chromium.launch(); const rows = [];
for (const [tag, w, h] of [['upright', 412, 915], ['sideways', 915, 412]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript((d) => { globalThis.__GEN2_DRAFT = d; try { localStorage.setItem('sloth_difficulty', 'normal'); } catch {} }, '3-1');
  await ctx.route(/\/src\/main\.tsx(\?.*)?$/, async (r) => { const resp = await r.fetch(); r.fulfill({ response: resp, body: `import "/tools/engine/draftBoot.ts";\n${await resp.text()}` }); });
  const p = await ctx.newPage();
  await p.goto('http://127.0.0.1:5199/?lessons=off'); await p.waitForTimeout(3000);
  await p.evaluate(() => window.__play('3-1', 1)); await p.waitForTimeout(6000);
  await p.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(1500);
  const r = await p.evaluate((plant) => {
    const st = document.createElement('style'); st.textContent = '.vh, .vh * { pointer-events: auto !important; }' + (plant ? ' .vh { z-index: -1 !important; }' : ''); document.head.appendChild(st);
    const canvas = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
    const hud = document.querySelector('.vh');
    let pieces = 0, hudTop = 0, canvasTop = 0, other = 0; const names = new Set();
    for (const el of hud ? hud.querySelectorAll('*') : []) {
      const q = el.getBoundingClientRect(); const cs = getComputedStyle(el);
      if (q.width < 4 || q.height < 4 || cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0 || q.top > 120) continue;
      const cx = q.left + q.width / 2, cy = q.top + q.height / 2; if (cx < 0 || cy < 0 || cx > innerWidth || cy > innerHeight) continue;
      pieces++; const top = document.elementFromPoint(cx, cy);
      if (top && hud.contains(top)) { hudTop++; names.add(String(el.className).split(' ')[0]); } else if (top === canvas) canvasTop++; else other++;
    }
    st.remove();
    return { canvas: canvas ? `${canvas.width}x${canvas.height}` : null, hudZ: hud ? getComputedStyle(hud).zIndex : null, pieces, hudTop, canvasTop, other, names: [...names].slice(0, 12) };
  }, !!process.env.PLANT);
  rows.push({ tag, ...r }); console.log(tag, JSON.stringify(r));
  await ctx.close();
}
await b.close(); fs.writeFileSync(out, JSON.stringify(rows, null, 1));
