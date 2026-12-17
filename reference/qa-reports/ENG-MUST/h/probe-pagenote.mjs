// probe: 4-3 Normal on the real dev page; pin Pokey and step him toward the door; log Dot's queue. Never taps.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/package.json')('playwright');
const [root, port, vw, vh, out, setting = 'normal'] = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', port, '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = ''; vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: +vw, height: +vh }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
await ctx.addInitScript((SETTING) => { try { localStorage.setItem('sloth_difficulty', SETTING); } catch {} }, setting);
const page = await ctx.newPage();
page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 300000 });
for (let t = Date.now(); Date.now() - t < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(1000); }
await sleep(2500);
let ok = false;
for (let i = 0; i < 6 && !ok; i++) { await page.evaluate(() => window.__play('4-3', 1)).catch(() => {}); await sleep(5000); ok = await page.evaluate(() => window.__engine()?.currentStage?.config?.id === '4-3').catch(() => false); }
console.log('built', ok, await page.evaluate(() => JSON.stringify({ exit: window.__engine().currentStage.exitTotemX, help: window.__dotGuide?.().help, fadeK: window.__dotGuide?.().queue.fadeK, readDone: window.__dotGuide?.().queue.readDone })));
await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
await page.evaluate(() => {
  const e = window.__engine();
  const R = Object.getPrototypeOf(e).update;
  e.update = function (...a) { const pin = window.__pin, p = this.player; if (pin && p) { p.x = pin.x; p.y = pin.y; p.vx = 0; p.vy = 0; window.__pin = null; } return R.apply(this, a); };
  const G = e.callbacks.onGuide; window.__sent = [];
  e.callbacks.onGuide = (t, s, pa, o) => { window.__sent.push({ t, o: o ? JSON.stringify(o) : '', at: Math.round(e.gameTime * 10) / 10, x: Math.round(e.player.x) }); return G(t, s, pa, o); };
});
await page.evaluate(() => { const q = window.__dotGuide().queue; window.__ev = []; const P = q.events.push; const hook = (arr) => { arr.push = function (...a) { for (const ev of a) window.__ev.push(`${Math.round(window.__dotGuide().clock)} ${ev.type} ${ev.show.line.key.slice(0, 30)}${ev.why ? ' ' + ev.why : ''}`); return Array.prototype.push.apply(this, a); }; }; hook(q.events); const D = q.drain.bind(q); q.drain = () => { const r = D(); hook(q.events); return r; }; });
const snap = async (tag) => console.log(tag, await page.evaluate(() => { const r = window.__dotGuide(), q = r.queue, e = window.__engine(); const v = r.view; return JSON.stringify({ live: v?.live, hurt: v?.hurt, panel: !!document.querySelector('[data-stage-panel]'), hud: document.documentElement.dataset.hudCard, x: Math.round(e.player.x), y: Math.round(e.player.y), g: Math.round(e.gameTime * 10) / 10, clock: Math.round(r.clock), cur: q.cur && { k: q.cur.line.key.slice(0, 40), kind: q.cur.line.kind, up: Math.round(r.clock - q.cur.startedAt) }, show: r.show?.line.key.slice(0, 40), n: q.size, shut: e.w4?.exitShut?.(), ev: window.__ev.splice(0), sent: window.__sent.splice(0).map((s) => `${s.at}@${s.x}:${s.t.slice(0, 30)}${s.o}`) }); }));
const spots = await page.evaluate(() => { const e = window.__engine(); const sp = e.proto?.w4?.patience ?? []; return sp.map((q) => ({ x0: q.x0, x1: q.x1, y: q.y, look: q.look, exit: !!q.exit })); });
console.log('spots', JSON.stringify(spots));
const leaf = spots.find((q) => q.look === 'leaf'), great = spots.find((q) => q.exit);
const pin = (x, y) => page.evaluate(([x, y]) => { window.__pin = { x, y: y - 1 }; }, [x, y]);
const cur = () => page.evaluate(() => window.__dotGuide().queue.cur?.line.key ?? '');
await pin(leaf.x0 + 60, leaf.y); await sleep(800);
for (let i = 0; i < 60; i++) { await snap('at-leaf'); if ((await cur()).includes('soldiers')) break; await sleep(500); }
await sleep(2000); await snap('note-up');
await page.screenshot({ path: `${out}-note.png` });
await pin(great.x0 - 30, great.y); await sleep(1000); await snap('by-bud');
await pin(great.x0 + 30, great.y);
for (let i = 1; i <= 8; i++) { await sleep(250); await snap(`in-box-${i * 250}`); if (i % 2 === 0) await page.screenshot({ path: `${out}-box${i * 250}.png` }); }
try { process.kill(-vite.pid, 'SIGTERM'); } catch {} await Promise.race([browser.close(), sleep(5000)]); process.exit(0);
