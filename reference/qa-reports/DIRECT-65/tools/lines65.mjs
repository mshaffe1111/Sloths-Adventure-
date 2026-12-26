/** every card of 6-5 from the start through beat 5 in real time: node lines65.mjs <port> <upright|sideways> <normal|easy>. He is caught once on purpose in beat 4 */
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/')('playwright');
const [port, how, set] = process.argv.slice(2), browser = await chromium.launch(), ctx = await browser.newContext({ viewport: how === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 }, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort()); await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); } catch { /* */ } }, set);
const page = await ctx.newPage(); page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 160)));
await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 100000 }); await page.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 100000 });
for (let i = 0, ok = false; i < 12 && !ok; i++) { await page.evaluate(() => window.__play('6-5', 1)).catch(() => {}); ok = await page.waitForFunction(() => window.__engine?.()?.currentStage?.config?.id === '6-5', null, { timeout: 5000 }).then(() => true, () => false); }
await page.waitForTimeout(3500);
const r = await page.evaluate(async () => { const e = window.__engine(), p = e.player, inp = e.input, w = e.pieces.find((q) => q.kind === 'basket'); e.isPaused = false; const log = []; let was = '', since = 0, up = 0, still = 0, got = 0; const t0 = performance.now();
  await new Promise((done) => { const id = setInterval(() => { const t = (performance.now() - t0) / 1000; e.lives = 9; p.hp = p.maxHp;
    const b = [...document.querySelectorAll('.dg-bub, .dg-bub-body')].find((q) => Number(getComputedStyle(q).opacity) > 0.05), c = b ? b.textContent.trim().replace(/\s+/g, ' ') : ''; if (c !== was) { if (was) log.push(`${since.toFixed(1)}-${t.toFixed(1)} s (${(t - since).toFixed(1)}) x ${Math.round(p.x)} g ${e.gameTime.toFixed(0)}: ${was}`); was = c; since = t; }
    const row = w.rows.find((q) => !Number.isNaN(q.clock) && !q.done), k = w.rows.indexOf(row), free = !row || row.phase === 'free', rash = k === 1 && !got; if (w.caught && !got) { got = 1; log.push(`  CAUGHT at ${Math.round(p.x)}, ${t.toFixed(1)} s`); }
    inp.triggerTouchMove(!w.caught && (!w.worn || free || rash) ? 'right' : 'none'); if (up && !--up) inp.releaseTouchUp();
    if (!w.worn && p.grounded && !up) { const F = e.platforms.filter((q) => q.type === 'solid' && !q.broken && !q.bed), on = F.some((q) => p.x + 26 > q.x && p.x + 26 < q.x + q.width && Math.abs(q.y - p.y) < 12), step = F.some((q) => q.x > p.x && q.x < p.x + 40 && q.y < p.y - 14 && q.y > p.y - 180); if (!on || step) { inp.triggerTouchUp(0); up = 9; } }
    still = w.worn && row && free && Math.abs(p.vx) < 3 ? still + 1 : 0; if (still > 5 && (row.since < 1.1 || !row) && !up) { inp.triggerTouchUp(0); up = 9; still = 0; }
    if (w.worn && (!row || p.x > row.row.x1) && Math.abs(p.vx) < 3 && !up && p.grounded) { inp.triggerTouchUp(0); up = 9; }
    if (t > 40 || p.x > 4300) { clearInterval(id); log.push(`end x ${Math.round(p.x)} at ${t.toFixed(0)} s, game ${e.gameTime.toFixed(0)} s`); done(); } }, 33); }); return log; });
console.log(how, set); console.log(r.join('\n')); await browser.close();
