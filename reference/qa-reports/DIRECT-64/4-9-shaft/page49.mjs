import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/')('playwright');
const out = process.argv[2]; const b = await chromium.launch(); const page = await (await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })).newPage();
page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200))); await page.route(/script\.google\.com/, (r) => r.abort());
await page.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch {} });
await page.goto('http://127.0.0.1:5274/?lessons=off&layout=0', { timeout: 60000 }); await page.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 60000 }); await page.waitForTimeout(800);
await page.evaluate(() => window.__play('4-9', 1)); await page.waitForFunction(() => typeof window.__engine === 'function' && window.__engine()?.currentStage?.config?.id === '4-9', null, { timeout: 25000 }); await page.waitForTimeout(2500);
const at = () => page.evaluate(() => { const p = window.__engine().player; return [Math.round(p.x), Math.round(p.y), p.grounded, p.hp]; });
let n = 0; const shot = () => page.screenshot({ path: `${out}/${++n}.png` });
let got = false;
for (let k = 0; k < 12 && !got; k++) {
  await page.evaluate(() => Object.assign(window.__engine().player, { x: 14060, y: 1590, vx: 0, vy: 0, grounded: true })); await page.waitForTimeout(900); if (!k) { console.log('on the next storey', await at()); await shot(); }
  // (the keys the game itself takes, pressed on the page's own frames: Left held; Jump at the edge, let go, Jump again and held)
  const log = await page.evaluate(({ edge, gap }) => new Promise((done) => { const e = window.__engine(), key = (t, code) => window.dispatchEvent(new KeyboardEvent(t, { code, key: code === 'Space' ? ' ' : code, bubbles: true })); key('keydown', 'ArrowLeft'); let t0 = 0, st = 0, row = [], from = performance.now();
    const f = () => { const p = e.player, now = performance.now(); row.push([Math.round(p.x), Math.round(p.y)]); if (st === 0 && p.x < edge) row.unshift([Math.round(p.x * 10) / 10, 0]); if (st === 0 && p.x < edge) { key('keydown', 'Space'); st = 1; t0 = now; } else if (st === 1 && now - t0 > gap - 45) { key('keyup', 'Space'); st = 2; } else if (st === 2 && now - t0 > gap) { key('keydown', 'Space'); st = 3; }
      if (now - from > 7000) { key('keyup', 'Space'); key('keyup', 'ArrowLeft'); done(row.filter((q, i) => (q[0] < 13400 && q[0] > 13230 && i % 2 === 0 && q[1] < 1700) || i === 0).map((q) => q.join(',')).join(' ')); } else requestAnimationFrame(f); }; requestAnimationFrame(f); }), { edge: [13950, 13953, 13946][k % 3], gap: [640, 680, 720, 760][k >> 2 & 3] });
   console.log(log.slice(0, 330)); await page.waitForTimeout(500);
  const a = await at(); console.log('try', k + 1, a.join(' ')); got = a[0] > 13064 && a[0] < 13207 && a[1] > 2100;
}
if (got) { await shot(); let hi = 1e9; for (let k = 0; k < 24; k++) { const d = k % 4 < 2 ? 'ArrowRight' : 'ArrowLeft'; await page.keyboard.down(d); await page.keyboard.down('Space'); await page.waitForTimeout(300); await page.keyboard.up('Space'); await page.waitForTimeout(80); await page.keyboard.down('Space'); for (let q = 0; q < 6; q++) { await page.waitForTimeout(80); hi = Math.min(hi, (await at())[1]); } await page.keyboard.up('Space'); await page.keyboard.up(d); await page.waitForTimeout(500); } console.log('after 24 double jumps', (await at()).join(' '), 'highest', hi); await page.waitForTimeout(20000); console.log('20 s later', (await at()).join(' ')); await shot(); }
await b.close();
