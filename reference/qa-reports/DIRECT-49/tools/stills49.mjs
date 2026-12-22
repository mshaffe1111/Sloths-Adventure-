// DIRECT-49: stills of 4-9's beats from the REAL game (vite dev page, ?autostart=1&level=4-9), each a moment set up by placing him and
// letting the page's own loop run: no drawing of our own. A beat is { name, x, y, wait (s), moves? } from a JSON file: he is stood at (x, y)
// (his feet), the page runs `wait` s (pressing `moves`, a list of [key, seconds]), then a still is saved as <name>.png. Dot's cards are
// tapped as a reader would (after their read time), a panel is let play (it needs no tap).
//   node stills49.mjs <beats.json> <outdir> <port> <WxH> [setting]
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const [beatsFile, out, port = '5260', size = '390x844', setting = 'normal'] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number);
const beats = JSON.parse(fs.readFileSync(beatsFile, 'utf8'));
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.addInitScript(([d]) => {
  try { localStorage.setItem('sloth_difficulty', d); localStorage.setItem('sloth_story_w3', '1'); } catch {}
  (async () => {
    for (let k = 0; k < 600; k++) {
      try {
        const em = await import('/src/game/engine.ts');
        const U = em.GameEngine.prototype.update;
        em.GameEngine.prototype.update = function (dt) { window.__E = this; return U.call(this, dt); };
        return;
      } catch { await new Promise((r) => setTimeout(r, 50)); }
    }
  })();
}, [setting]);
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
await page.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=4-9&lessons=off`, { timeout: 300000 });
for (let k = 0; k < 1500; k++) { if (await page.evaluate(() => !!window.__E && (window.__E.inputGrace ?? 0) <= 0).catch(() => false)) break; await sleep(200); }
const tapCards = async () => page.evaluate(() => { const c = document.querySelector('.dg-bub'); if (c) c.click(); const s = document.querySelector('.sp-next'); if (s) s.click(); }).catch(() => {});
await sleep(1500); await tapCards(); await sleep(500); await tapCards();
const press = async (key, s) => { await page.keyboard.down(key); await sleep(s * 1000); await page.keyboard.up(key); };
const log = [];
for (const bt of beats) {
  await page.evaluate(([x, y]) => { const e = window.__E, p = e.player; p.x = x; p.y = y; p.vx = 0; p.vy = 0; p.grounded = false; p.climbing = false; if (e.checkpoint) { e.checkpoint.x = x; e.checkpoint.y = y; } }, [bt.x, bt.y]);
  const t0 = Date.now();
  await sleep((bt.pre ?? 0) * 1000);
  for (const [key, s] of bt.moves ?? []) await press(key, s);
  const shots = [...(bt.shots ?? [])];
  while (Date.now() - t0 < (bt.wait ?? 1) * 1000) {
    await sleep(250); if (bt.tap) await tapCards();
    if (shots.length && Date.now() - t0 >= shots[0] * 1000) { const t = shots.shift(); await page.screenshot({ path: `${out}/${bt.name}-${t}s.png` }); }
  }
  await page.screenshot({ path: `${out}/${bt.name}.png` });
  const st = await page.evaluate(() => { const e = window.__E; return { x: Math.round(e.player.x), y: Math.round(e.player.y), g: +(e.gameTime ?? 0).toFixed(1), panel: !!document.querySelector('.stage-panel, .sp-text, [class*=anel]'), bub: [...document.querySelectorAll('.dg-bub')].map((q) => q.textContent.trim()).join(' | ') }; });
  log.push({ name: bt.name, ...st });
  console.log(JSON.stringify({ name: bt.name, ...st }));
}
fs.writeFileSync(`${out}/stills.json`, JSON.stringify({ log, errs }, null, 1));
console.log('ERRORS', errs.length);
await b.close();
