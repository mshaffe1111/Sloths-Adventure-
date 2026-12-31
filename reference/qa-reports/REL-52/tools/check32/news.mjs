import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/tools/perf/')('playwright'); const out = process.argv[2]; const b = await chromium.launch();
for (const [w, h] of [[320, 568], [360, 740], [390, 844], [568, 320], [844, 390]]) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, serviceWorkers: 'block' })).newPage();
  p.on('pageerror', (e) => console.log('ERR', e.message)); await p.goto('http://127.0.0.1:5432/'); await p.waitForSelector('.ttl-token[aria-label="Settings"]', { timeout: 120000 }); await p.click('.ttl-token[aria-label="Settings"]');
  await p.click('.st-tab[aria-label="About"]'); await p.waitForTimeout(400);
  const btn = p.locator('button:has-text("What"):visible').first(); await btn.click(); await p.waitForSelector('.wn-card'); await p.waitForTimeout(700);
  console.log(w + 'x' + h, JSON.stringify(await p.evaluate(() => { const l = document.querySelector('.wn-list'), it = [...document.querySelectorAll('.wn-rel.on .wn-items li')]; const lh = parseFloat(getComputedStyle(it[0]).lineHeight) || 0;
    return { sideways: l.scrollWidth - l.clientWidth, tall: l.scrollHeight, seen: l.clientHeight, over: it.filter((e) => e.scrollWidth > e.clientWidth + 1).length, lines: it.map((e) => { const r = document.createRange(); r.selectNodeContents(e); return new Set([...r.getClientRects()].map((q) => Math.round(q.top / 6))).size; }), lh }; })));
  await p.screenshot({ path: `${out}/news-${w}.png` });
  await p.evaluate(() => { const e = document.querySelector('.wn-rel.on .wn-items li:last-child'); e.scrollIntoView({ block: 'end' }); }); await p.waitForTimeout(200); await p.screenshot({ path: `${out}/news-${w}-end.png` }); await p.context().close();
}
await b.close();
