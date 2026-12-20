// one upright still of toy 4-51's first net knot with Dot's teach showing (netshoot.mjs's setup, without its clearGuide)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn } from 'node:child_process';
const [root, out] = process.argv.slice(2);
const port = 5198, toy = '4-51';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = ''; vite.stdout.on('data', (d) => (vout += d)); vite.stderr.on('data', () => {});
console.log('vite pid', vite.pid);
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch {} });
const page = await ctx.newPage();
await page.goto(`http://127.0.0.1:${port}/${process.env.Q || "?lessons=off"}`, { timeout: 300000 });
for (let t = Date.now(); Date.now() - t < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(1000); }
await sleep(2500);
let ok = false;
for (let tries = 0; tries < 6 && !ok; tries++) {
  await page.evaluate((s) => window.__play(s, 1), toy).catch(() => {});
  await sleep(5000);
  ok = await page.evaluate((s) => window.__engine?.()?.currentStage?.config?.id === s, toy).catch(() => false);
}
if (!ok) { console.log('NOT PLAYED'); process.exit(1); }
await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
await sleep(10000);
await page.evaluate((m) => { globalThis.__mode = m;
  const e = window.__engine(), R = Object.getPrototypeOf(e).render, G = Object.getPrototypeOf(e).guide;
  window.__said = []; e.guide = function (text, ...rest) { window.__said.push(text); return G.call(this, text, ...rest); };
  e.render = function () { const pin = window.__pin; if (pin) Object.assign(this.player, { x: pin.x, y: pin.y, vx: 0, vy: 0, grounded: false, climbing: true, netId: pin.net, hanging: false, facing: 1 }); R.call(this); };
  if (globalThis.__mode === 'plain') { window.__pin = { x: 700, y: 300, net: 1 }; Object.assign(e.player, { x: 700, y: 300 }); setTimeout(() => e.guide("Hang still under the knot. I'll untie it.", 4), 300); }
  else { window.__pin = { x: 880, y: 300, net: 1 }; Object.assign(e.player, { x: 880, y: 300 }); }
}, process.env.MODE || 'knot');
const want = "Hang still under the knot. I'll untie it.";
let seen = false;
for (let t = Date.now(); Date.now() - t < 8000 && !seen; ) { seen = await page.evaluate((w) => window.__said.includes(w), want); if (!seen) await sleep(50); }
console.log('engine said:', JSON.stringify(await page.evaluate(() => window.__said)));
for (let i = 0; i < 6; i++) {
  console.log(i * 200, JSON.stringify(await page.evaluate(() => { const r = document.querySelector('.dg-root'); return r ? { attrs: [...r.attributes].map((a) => a.name + '=' + a.value).join(' '), text: r.textContent.slice(0, 80), knot: window.__engine().w4?.knots?.[0]?.phase, view: (() => { const v = {}; window.__engine().guideView(v); return JSON.stringify(v).slice(0, 160); })() } : 'no dg-root'; })));
  await sleep(200);
}
console.log('on page now:', await page.evaluate((w) => document.body.innerText.includes(w), want), '| knot', await page.evaluate(() => window.__engine().w4?.knots?.[0]?.phase));
const text = await page.evaluate(() => document.body.innerText);
await page.screenshot({ path: out });
console.log('guide dot els:', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('[class*="dg-"]')].filter((el) => /dot|bird|av/i.test(el.className) && el.getBoundingClientRect().width > 0).map((el) => el.className + '@' + Math.round(el.getBoundingClientRect().x) + ',' + Math.round(el.getBoundingClientRect().y)))));
await page.evaluate(() => { window.__engine().isPaused = true; });
await page.screenshot({ path: out.replace('.png', '-paused-guide.png') });
await page.evaluate(() => { document.querySelector('.dg-root').style.display = 'none'; });
await page.screenshot({ path: out.replace('.png', '-paused-noguide.png') });
console.log('tip on page:', seen, '| vine words on page:', text.includes('That vine is tied up too high'));

console.log('shot', out);
await browser.close(); try { process.kill(-vite.pid, 'SIGTERM'); } catch {} process.exit(0);
