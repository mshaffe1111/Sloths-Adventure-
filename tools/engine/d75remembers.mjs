/** 7-5 INTO 7-8 (DIRECT-63, asked by the lead and REL-52, 12-24), on the real page with real touches: he taps the friend with the flower awake and stays for the thanks; then 7-8 in the same game: is that friend awake at
 *  his door? And for whoever never knocked: does he sleep?   PORT=n node tools/engine/d75remembers.mjs <out dir> <7-8's id>     exit 1 if either is wrong */
import { createRequire } from 'node:module'; import path from 'node:path'; const { chromium } = createRequire(import.meta.url)('playwright');
const port = Number(process.env.PORT || 5276), out = process.argv[2], tower = process.argv[3], sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }); let bad = 0;
for (const knocks of [false, true]) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), page = await ctx.newPage(); page.on('pageerror', (e) => { bad++; console.log('page error', e.message.slice(0, 160)); });
  await page.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'normal'); localStorage.setItem('sloth_ctl_style', 'screen'); } catch { /* none */ } });
  await page.goto(`http://127.0.0.1:${port}/?lessons=off&layout=1`, { timeout: 200000 });
  const play = async (id) => {
    for (let i = 0; i < 4; i++) {
      await page.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 60000 }); await sleep(2500);
      const said = await page.evaluate((q) => { window.__play(q, 1); }, id).then(() => '', (e) => e.message.slice(0, 200)); if (said) console.log('  __play:', said);
      for (let k = 0; k < 60; k++) { await sleep(500); if (await page.evaluate(() => (typeof window.__engine === 'function' ? window.__engine()?.currentStage?.config?.id : null)).catch(() => null) === id) return; }
      console.log(`  ${id} is not there after 30 s:`, await page.evaluate(() => String(window.__engine?.()?.currentStage?.config?.id)).catch((e) => e.message.slice(0, 100)));
    }
    throw new Error(`${id} was not built`);
  };
  await play('7-55'); await sleep(1500); const cdp = await ctx.newCDPSession(page), T = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  const men = () => page.evaluate(() => { const k = window.__engine().pieces.find((q) => q.kind === 'sentry'); return { first: k.men.men.find((m) => m.row.id === 'first').phase, said: k.log.map((q) => q.what).join(' '), key: localStorage.getItem('sloth_w7_thanked') }; });
  await page.evaluate(() => { const e = window.__engine(), m = e.pieces.find((q) => q.kind === 'sentry').men.men.find((q) => q.row.id === 'first'); Object.assign(e.player, { x: m.x - 40, y: 1000, vx: 0, vy: 0, facing: 1 }); }); await sleep(600);
  if (knocks) { await T('touchStart', [{ id: 1, x: 304, y: 608 }]); await sleep(60); await T('touchEnd', []); }
  await sleep(6000); const at75 = await men(); await page.screenshot({ path: path.join(out, `7-5-${knocks ? 'thanked' : 'no-knock'}.jpg`), type: 'jpeg', quality: 85 });
  await play(tower); await sleep(1200); const at78 = await page.evaluate(() => { const k = window.__engine().pieces.find((q) => q.kind === 'ways'); return { eyes: k.runs[0].eyes, x: Math.round(window.__engine().player.x) }; }); await page.screenshot({ path: path.join(out, `7-8-${knocks ? 'thanked' : 'no-knock'}.jpg`), type: 'jpeg', quality: 85 });
  const right = knocks ? at75.key === '1' && at78.eyes > 0.5 : at75.key === null && at78.eyes < 0.1; if (!right) bad++;
  console.log(`${knocks ? 'he knocked and stayed' : 'he never knocked'}: 7-5 friend ${at75.first} (${at75.said || 'nothing'}), save ${at75.key ?? 'empty'}; 7-8 friend's eyes ${at78.eyes} ${right ? 'RIGHT' : 'WRONG'}`); await ctx.close();
}
await b.close(); process.exit(bad ? 1 : 0);
