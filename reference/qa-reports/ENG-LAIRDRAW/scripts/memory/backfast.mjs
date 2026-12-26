/** back.mjs <out> <stage> <port> [cpu]: from a stage to the map, map to title, and stage straight to the title: ms until each painting is on and whole, and stills on the way */
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(path.join(process.cwd(), 'x.js'))('playwright');
const [out, stage, port, cpu = '1'] = process.argv.slice(2), sleep = (ms) => new Promise((r) => setTimeout(r, ms)); fs.mkdirSync(out, { recursive: true });
const vite = spawn('npx', ['vite', '--port', port, '--host', '127.0.0.1', '--strictPort'], { cwd: process.cwd(), stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let v = ''; vite.stdout.on('data', (d) => (v += d)); for (let i = 0; i < 120 && !/ready in/.test(v); i++) await sleep(500);
const b = await chromium.launch(); const errors = [];
try {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await ctx.route(/script\.google\.com/, (r) => r.abort());
  const p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  await p.addInitScript(() => { const l = (window.__d = []); const d = CanvasRenderingContext2D.prototype.drawImage; CanvasRenderingContext2D.prototype.drawImage = function (s, ...a) { if (window.__on && this.canvas.className === 'ts-scene') { const n = s.src ? s.src.split('/').pop().split('?')[0] : s.width + 'x' + s.height; if (!l.some((q) => q.n === n)) l.push({ n, t: Math.round(performance.now() - window.__t0) }); } return d.call(this, s, ...a); }; });
  await p.addInitScript(() => { const see = () => { const q = document.querySelector('.gx2'); if (q && !window.__up && window.__on) window.__up = Math.round(performance.now() - window.__t0); }; new MutationObserver(see).observe(document, { childList: true, subtree: true }); });
  await p.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 }); await p.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 180000 });
  await p.waitForSelector('.gx2-named', { timeout: 60000 }); await sleep(3000);
  const play = async () => { for (let i = 0; i < 5; i++) { await p.evaluate((s) => window.__play(s), stage); await sleep(7000); if ((await p.evaluate(() => (typeof window.__engine === 'function' ? window.__engine() : window.__engine)?.currentStage.config.id)) === stage) return; } };
  if (cpu !== '1') await (await ctx.newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: Number(cpu) });
  const go = async (name, pick, whole) => {
    await p.evaluate(([re]) => { window.__d.length = 0; window.__up = 0; window.__t0 = performance.now(); window.__on = true; [...document.querySelectorAll('button')].find((q) => new RegExp(re, 'i').test(q.textContent + (q.getAttribute('aria-label') ?? ''))).click(); }, [pick]);
    for (const at of process.env.NOSHOT ? [] : [150, 400, 900, 2500]) { await sleep(at - (await p.evaluate(() => performance.now() - window.__t0))); await p.screenshot({ path: path.join(out, `${name}-${at}.jpg`), type: 'jpeg', quality: 75 }); }
    await sleep(4500); console.log(name, JSON.stringify(await p.evaluate(() => { window.__on = false; return { titleUp: window.__up, firstPainting: window.__d[0]?.t, trees: window.__d.find((q) => q.n === 'w1-mid.webp')?.t, pokey: window.__d.find((q) => q.n === '300x453' || q.n === '300x459')?.t }; })));
  };
  const pause = async () => { await p.keyboard.press('Escape'); await sleep(1500); console.log('buttons', await p.evaluate(() => [...document.querySelectorAll('button')].map((q) => (q.textContent || q.getAttribute('aria-label') || '').trim().slice(0, 24)).filter(Boolean).join(' | '))); };
  await play(); await pause();
  for (const [name, re] of JSON.parse(process.env.GO)) { if (name.startsWith('again')) { await play(); await pause(); } if (name.startsWith('ask')) { await p.evaluate((r) => [...document.querySelectorAll('button')].find((q) => new RegExp(r, 'i').test(q.textContent)).click(), re); await sleep(60); console.log('after ask', await p.evaluate(() => [...document.querySelectorAll('button')].map((q) => q.textContent.trim().slice(0, 24)).join(' | '))); continue; } if (!name.startsWith('again')) await go(name, re); }
  console.log('errors', errors.length, errors.slice(0, 2).join('|'));
} catch (e) { console.log('FAILED', String(e).slice(0, 500)); } finally { await b.close().catch(() => {}); try { process.kill(-vite.pid); } catch {} }
