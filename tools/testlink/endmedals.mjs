/**
 * NO MEDAL CARD OVER A GUARDIAN'S ENDING, ON THE PAGE ITSELF (medalShow.ts; ENG-W6MUD, 12-26): node tools/testlink/endmedals.mjs <dev server> <out dir> [7-10,8-10] [up|side] [taps,skip]      (10-10: skip alone, its story is over four minutes of taps; npx vite --port 3000)
 * Each level is won by hand of this script (its win is said, not played), then its ending is walked: once with every tap a player makes, once by Skip. Looked at 5 times a second: is the card that slides in on the page, and over
 * which screen? Then: what the stage-cleared card's own row names, and whether anything slides in after it. Exit 1: a card over an ending, medals nowhere, or the same twice.
 */
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), [url, out, which = '7-10,8-10', how = 'up', ways = 'taps,skip'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }), size = how === 'side' ? { width: 844, height: 390 } : { width: 390, height: 844 }; let bad = 0;
for (const id of which.split(',')) for (const way of ways.split(',')) {
  const ctx = await b.newContext({ viewport: size, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }), p = await ctx.newPage(); await ctx.route(/script\.google\.com/, (q) => q.abort()); p.on('pageerror', (e) => { bad++; console.log('PAGE ERROR', e.message.slice(0, 200)); });
  await p.addInitScript(() => { localStorage.setItem('sloth_howto_seen', '1'); localStorage.setItem('sloth_coach_done', '1'); localStorage.setItem('sloth_difficulty', 'normal'); });
  await p.goto(url, { timeout: 200000 }); await p.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 120000 }); await p.waitForTimeout(1500); await p.evaluate((q) => window.__play(q, 1), id);
  const engine = `(() => { const e = window.__engine; return typeof e === 'function' ? e() : e; })()`; await p.waitForFunction(`(${engine})?.gameTime > 1.5`, null, { timeout: 120000 });
  await p.evaluate(`(() => { const e = ${engine}; if (e.boss) e.boss.defeated = true; else e.fightWon = true; })()`);
  const over = new Set(), slid = new Set(); let row = null, after = false, shot = 0, mapped = 0; const t0 = Date.now();
  for (;;) {
    const s = await p.evaluate(() => ({ card: !!document.querySelector('.clr-hero'), play: !!document.querySelector('.sp-skip') || !!document.querySelector('[class^="sp-"]'), toast: document.querySelector('.tr-toast:not(.slow-tip)')?.innerText.replace(/\s+/g, ' ') ?? null, row: document.querySelector('.clr-medals')?.getAttribute('aria-label') ?? null, map: !!document.querySelector('.wm-card'), title: !!document.querySelector('.ttl-play'), end: [...document.querySelectorAll('button')].filter((q) => q.checkVisibility()).map((q) => q.innerText.trim()).join('/') }));
    if (s.toast) { slid.add(s.toast); if (s.play || s.card) over.add(s.toast); }
    if (s.play && shot === 0) { await p.waitForTimeout(500); await p.screenshot({ path: path.join(out, `${id}-${how}-${way}-ending.jpg`), type: 'jpeg', quality: 80 }); shot = 1; }
    if (s.card) { await p.waitForTimeout(4500); row = await p.evaluate(() => document.querySelector('.clr-medals')?.getAttribute('aria-label') ?? null); await p.screenshot({ path: path.join(out, `${id}-${how}-${way}-card.jpg`), type: 'jpeg', quality: 80 }); after = true; await p.locator('button:has-text("Map"):visible').first().evaluate((e) => e.click()); await p.waitForTimeout(1500); continue; }
    if (s.map || s.title) { if (!mapped) mapped = Date.now(); if (Date.now() - mapped > 3500) break; }
    else if (way === 'skip' && await p.locator('.sp-skip:visible').count()) await p.locator('.sp-skip').first().evaluate((e) => e.click()).catch(() => {});
    else if (s.play) await p.touchscreen.tap(size.width / 2, size.height * 0.5); else { const go = p.locator('button:has-text("Title"):visible, button:has-text("Map"):visible, button:has-text("Start Screen"):visible, button:has-text("Continue"):visible').first(); if (await go.count()) await go.evaluate((e) => e.click()).catch(() => {}); }
    if (s.play && way === 'taps') { const go = p.locator('button:visible').filter({ hasText: /^\s*(Next|Onward|The End)\s*$/ }).last(); /* (never the card's own "Next stage") */ if (await go.count()) await go.evaluate((e) => e.click()).catch(() => {}); }
    if (Date.now() - t0 > 240000) { console.log(`${id} ${way}: NOT through in 240 s; buttons ${s.end}`); bad++; break; } await p.waitForTimeout(200);
  }
  const twice = !!row && slid.size > 0, none = !row && !slid.size, wrong = over.size || twice || none; if (wrong) bad++;
  console.log(`${id} ${how} ${way}: ${wrong ? 'RED' : 'ok'} | over the ending: ${[...over].join(' ; ') || 'nothing'} | the card's row: ${row ?? 'no card'} | slid in elsewhere: ${[...slid].filter((q) => !over.has(q)).join(' ; ') || 'nothing'}`); await ctx.close();
}
await b.close(); process.exit(bad ? 1 : 0);
