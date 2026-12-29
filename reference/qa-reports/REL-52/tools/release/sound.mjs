// soundaway.mjs <port>: IDS levels on the page with the sound woken by a touch: every audio context runs while he plays, none does while the app is away; back again, after Resume, it plays on
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/tools/perf/')('playwright'); const [port] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] }); let bad = 0;
for (const id of process.env.IDS.split(',')) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await ctx.newPage(), errs = []; p.setDefaultTimeout(90000); p.on('pageerror', (e) => errs.push(e.message.slice(0, 120)));
  await p.addInitScript(() => { const eng = []; Object.defineProperty(window, '__engine', { configurable: true, get: () => { const live = eng.filter((e) => e && typeof e === 'object' && e.currentStage).pop(); if (live) return live; for (const f of eng) if (typeof f === 'function') { const e = f(); if (e?.currentStage) return e; } return eng[eng.length - 1]; }, set: (e) => { eng.push(e); } }); const all = (window.__ac = []); for (const n of ['AudioContext', 'webkitAudioContext']) if (window[n]) { const C = window[n]; window[n] = class extends C { constructor(...a) { super(...a); all.push(this); } }; }
    const el = (window.__el = new Set()), play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { el.add(this); return play.call(this); }; });
  await p.goto(`http://127.0.0.1:${port}/?lessons=off`); await p.evaluate(() => { localStorage.setItem('sloth_howto_seen', '1'); localStorage.setItem('sloth_coach_done', '1'); for (let w = 1; w < 11; w++) localStorage.setItem('sloth_story_w' + w, '1'); });
  await p.goto(`http://127.0.0.1:${port}/?lessons=off&autostart=1&level=${id}`);
  for (let i = 0; i < 90; i++) { if (await p.evaluate(() => !!window.__engine?.currentStage && document.documentElement.dataset.hud === 'vine')) break; await p.evaluate(() => (document.querySelector('.sp-skip') ?? [...document.querySelectorAll('button')].find((e) => /^(Let.s go|FIGHT)/.test(e.textContent.trim())))?.click()); await p.waitForTimeout(500); }
  await p.touchscreen.tap(300, 500); await p.waitForTimeout(2500); if (await p.evaluate(() => window.__engine.isPaused)) { await p.locator('button:has-text("Resume")').first().click(); } await p.touchscreen.tap(300, 500); await p.waitForTimeout(2500);
  const st = () => p.evaluate(() => ({ ctx: window.__ac.map((c) => c.state), playing: [...window.__el].filter((e) => !e.paused && !e.muted && e.volume > 0).length, paused: window.__engine.isPaused }));
  const vis = (h) => p.evaluate((h) => { Object.defineProperty(document, 'hidden', { value: h, configurable: true }); Object.defineProperty(document, 'visibilityState', { value: h ? 'hidden' : 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, h);
  const a = await st(); await vis(true); await p.waitForTimeout(2500); const h = await st(); await vis(false); await p.waitForTimeout(1200); const v = await st(); await p.locator('button:has-text("Resume")').first().click(); await p.waitForTimeout(2000); const r = await st();
  const ok = a.ctx.includes('running') && !h.ctx.includes('running') && h.playing === 0 && h.paused && r.ctx.includes('running') && !r.paused && !errs.length; if (!ok) bad++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id} plays ${JSON.stringify(a)} | away ${JSON.stringify(h)} | back ${JSON.stringify(v)} | resumed ${JSON.stringify(r)} | page errors ${errs.length} ${errs[0] ?? ''}`); await ctx.close();
}
await b.close(); process.exit(bad ? 1 : 0);
