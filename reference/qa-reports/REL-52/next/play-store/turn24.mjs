// turncheck.mjs <port> <outdir>: 5-5 to 5-9 on the page: he stands past the second flag, the phone is turned both ways, the app goes to the background and comes back. Nothing of the run may move.
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/tools/perf/')('playwright'); const [port, out] = process.argv.slice(2);
const MED = JSON.parse(fs.readFileSync('/tmp/claude-0/s/814435744300/scratchpad/old77/src/game/fixtures/w5Medals-0.10.19.json', 'utf8'));
const b = await chromium.launch(); let bad = 0; const UP = { width: 390, height: 844 }, SIDE = { width: 844, height: 390 };
await Promise.all([...(process.env.IDS.split(','))].map(async (id, k) => { await new Promise((r) => setTimeout(r, k * 400));
  const ctx = await b.newContext({ viewport: UP, deviceScaleFactor: 1, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await ctx.newPage(), errs = []; await p.addInitScript(() => { const all = []; Object.defineProperty(window, '__engine', { configurable: true, get: () => all.filter((e) => e.currentStage).pop() ?? all[all.length - 1], set: (e) => { all.push(e); } }); }); p.on('pageerror', (e) => errs.push(String(e.message).slice(0, 160)));
  const cdp = await ctx.newCDPSession(p), turn = (q) => cdp.send('Emulation.setDeviceMetricsOverride', { width: q.width, height: q.height, deviceScaleFactor: 1, mobile: true, screenOrientation: q.width > q.height ? { type: 'landscapePrimary', angle: 90 } : { type: 'portraitPrimary', angle: 0 } }); p.setDefaultTimeout(90000);
  await p.goto(`http://127.0.0.1:${port}/?lessons=off`); await p.evaluate((all) => { for (const [a, v] of Object.entries(all)) localStorage.setItem(a, v); }, MED.all);
  await p.goto(`http://127.0.0.1:${port}/?lessons=off&autostart=1&level=${id}`);
  for (let i = 0; i < 90; i++) { if (await p.evaluate(() => { const e = window.__engine; return !!e?.currentStage && document.documentElement.dataset.hud === 'vine' && document.documentElement.dataset.hudCard !== '1'; })) break; if (await p.evaluate(() => !!document.querySelector('.sp-next'))) await p.keyboard.press('Escape'); await p.waitForTimeout(500); }
  await p.waitForTimeout(3500);
  if (await p.evaluate(() => window.__engine.isPaused)) { await p.locator('button:has-text("Resume")').first().click(); await p.waitForTimeout(1500); }
  const shot = async (f) => fs.writeFileSync(f, Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  for (let n = 0; n < 12 && (await p.evaluate(() => (window.__engine.collectibles ?? window.__engine.currentStage.collectibles).filter((c) => c.collected).length)) < 3; n++) { await p.evaluate((n) => { const e = window.__engine, q = e.collectibles.filter((c) => !c.collected && c.type === 'flower')[n]; if (q) Object.assign(e.player, { x: q.x, y: q.y + 20, vx: 0, vy: 0 }); }, n); await p.waitForTimeout(350); }
  const set = await p.evaluate(() => { const e = window.__engine, c = [...(e.currentStage.checkpoints ?? [])].filter((q) => !q.wilted).slice(0, 3).at(-1) ?? { x: e.player.x, y: e.player.y + 2 }; e.enemies = e.enemies.filter((m) => Math.abs(m.x - c.x) > 900); Object.assign(e.player, { x: c.x, y: c.y - 2, vx: 0, vy: 0 }); return { x: c.x, y: c.y }; });
  await p.waitForTimeout(2500);
  const read = () => p.evaluate(() => { const e = window.__engine; return { id: e.currentStage.config.id, x: Math.round(e.player.x), y: Math.round(e.player.y), lives: e.lives, hurt: e.statHeartsLost, lost: e.statLivesLost, score: e.runScore, flag: e.checkpoint && [Math.round(e.checkpoint.x), Math.round(e.checkpoint.y)], got: e.collectibles?.filter((c) => c.collected).length ?? e.currentStage.collectibles.filter((c) => c.collected).length, paused: e.isPaused, w: innerWidth }; });
  const same = (a, q) => ["id", "lives", "hurt", "lost", "score", "got"].every((f) => a[f] === q[f]) && JSON.stringify(a.flag) === JSON.stringify(q.flag) && Math.abs(a.x - q.x) <= 3 && Math.abs(a.y - q.y) <= 3;
  const a = await read(); await shot(`${out}/${id}-1-up.png`);
  await turn(SIDE); await p.waitForTimeout(2000); const s = await read(); await shot(`${out}/${id}-2-side.png`);
  await turn(UP); await p.waitForTimeout(2000); const u = await read();
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await p.waitForTimeout(1500); const h = await read();
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }); Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await p.waitForTimeout(1200); const v = await read(); await shot(`${out}/${id}-3-back.png`);
  const medals = await p.evaluate((raw) => { const now = JSON.parse(localStorage.getItem('sloth_badges')).earned, was = JSON.parse(raw).earned; return Object.keys(was).every((q) => now[q] === was[q]); }, MED.all.sloth_badges);
  const ok = same(a, s) && same(a, u) && same(a, v) && h.paused && medals && (a.got >= 2 || process.env.NOPETALS) && !errs.length; if (!ok) bad++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id} set at ${JSON.stringify(set)}\n  up   ${JSON.stringify(a)}\n  side ${JSON.stringify(s)}\n  up   ${JSON.stringify(u)}\n  away ${JSON.stringify(h)}\n  back ${JSON.stringify(v)}\n  medals of the 0.10.19 save kept ${medals}; page errors ${errs.length} ${errs[0] ?? ''}`); await ctx.close(); }));
await b.close(); console.log(bad ? `FAIL ${bad}` : 'PASS all'); process.exit(bad ? 1 : 0);
