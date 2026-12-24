import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/package.json')('playwright');
const S = '/tmp/claude-0/s/017655336675/scratchpad/look79/'; fs.mkdirSync(S, { recursive: true });
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const run = async (n, W, H, fix, f) => {
  const page = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage(); page.on('pageerror', (e) => console.log(n, 'ERR', e.message.slice(0, 300)));
  await page.addInitScript(() => { window.ENG = () => (typeof window.__engine === 'function' ? window.__engine() : window.__engine); });
  await page.goto('http://127.0.0.1:5260/?fixture=' + fix);
  await page.waitForFunction(() => window.ENG?.()?.pieces?.some((q) => q.kind === 'hall') && window.ENG().player.grounded && window.ENG().gameTime > 0.3, null, { timeout: 60000 });
  const st = () => page.evaluate(() => { const e = window.ENG(), h = e.pieces.find((q) => q.kind === 'hall'), r = h.rows[h.now], s = h.runs[h.now], br = h.brow?.run; return { t: e.gameTime, x: e.player.x - (h.inBrow ? h.brow.at.x : r.x), f: h.palms.f, g: s?.g, ride: s?.ride?.ph, palms: h.palms.list.map((q) => q.ph), ups: s?.pieces.map((q) => q.up.filter((u) => u > 0.5).length), tilt: br?.tilt, back: br?.back, n: br?.n, lost: br?.lost, begun: h.brow?.log?.length }; });
  const key = async (k, on) => (on ? page.keyboard.down(k) : page.keyboard.up(k)), to = async (x) => { for (let i = 0; i < 400; i++) { const q = await st(), d = x - q.x; if (Math.abs(d) < 12) break; await key('ArrowRight', d > 0); await key('ArrowLeft', d < 0); await page.waitForTimeout(16); } await key('ArrowRight', false); await key('ArrowLeft', false); };
  const shot = (k) => page.screenshot({ path: `${S}${n}-${k}.jpg`, type: 'jpeg', quality: 85 }), till = async (g, s = 12) => { for (const e = Date.now() + s * 1000; Date.now() < e; await page.waitForTimeout(16)) { const q = await st(); if (g(q)) return q; } console.log(n, 'never', JSON.stringify(await st())); };
  try { await f({ page, st, to, shot, till, key }); } catch (e) { console.log(n, e.message.slice(0, 200)); }
  await page.close();
};
const six = async ({ to, shot, till, page }) => { await to(117); await till((q) => q.ups?.[0] >= 2 && q.x > 100); await shot('1-breath'); await till((q) => q.ride === 'down'); await page.waitForTimeout(500); await shot('2-ride'); await till((q) => !q.ride && q.g === 1); await page.waitForTimeout(300);
  await to(500); await till((q) => q.f > q.g); await page.waitForTimeout(500); await shot('3-below'); await till((q) => q.palms.includes('lifts')); await page.waitForTimeout(600); await shot('4-lifts'); await till((q) => q.f === q.g); await page.waitForTimeout(500); await shot('5-back'); };
const brow = async ({ to, shot, till, page }) => { await page.waitForTimeout(800); await shot('0-ledge'); await to(0); await till((q) => q.begun); await to(120); await till((q) => Math.abs(q.tilt) > 0.75); await shot('1-lean'); await till((q) => q.back > 0); await page.waitForTimeout(450); await shot('2-soft'); await page.waitForTimeout(800); await shot('3-eye'); };
await Promise.all([run('u6', 390, 844, 'hall6', six), run('s6', 844, 390, 'hall6', six), run('ub', 390, 844, 'brow', brow), run('sb', 844, 390, 'brow', brow)]);
await b.close();
