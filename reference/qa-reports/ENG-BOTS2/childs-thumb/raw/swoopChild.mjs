/** 8-6 on the real page, whole game, one real finger: does a second tap on a crown he has only just come down on send him off (ENG-BOTS2)?  PORT=n node tools/inspect/swoopChild.mjs <out> <up|side> <tap 0|1> <normal|easy> [max s] [seed] */
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const req = createRequire(import.meta.url), { chromium } = req('playwright'), { buildSync } = req('esbuild'), here = path.dirname(fileURLToPath(import.meta.url));
const [out, how, tap, set, max = '70', seed = '1'] = process.argv.slice(2), [w, h] = how === 'up' ? [390, 844] : [844, 390]; fs.mkdirSync(out, { recursive: true });
const people = buildSync({ entryPoints: [path.join(here, 'swoopPeople.ts')], bundle: true, write: false, format: 'iife', globalName: 'SWOOP_PEOPLE' }).outputFiles[0].text;
const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
await ctx.addInitScript(`${people};window.SWOOP_PEOPLE=SWOOP_PEOPLE;window.__fly=()=>typeof window.__engine==='function'?window.__engine():window.__engine;${set === 'easy' ? "localStorage.setItem('sloth_difficulty','easy');" : ''}`);
const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page); page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
await page.goto(`http://127.0.0.1:${process.env.PORT}/?lessons=off`, { timeout: 120000 }); await page.waitForFunction(() => !!window.__play, null, { timeout: 90000 }); await page.waitForTimeout(3000);
await page.evaluate(() => window.__play('8-6')); await page.waitForFunction(() => window.__fly()?.pieces?.some((q) => q.kind === 'swoop'), null, { timeout: 90000 }); await page.waitForTimeout(4000);
await page.evaluate((s) => { window.__fly().isPaused = true; window.__hand = window.SWOOP_PEOPLE.neverLearns(0.2, 0.45, s); }, Number(seed));
let mode = 'off', shots = 0, last = 0, was = '', crest = 0, two = -1, twos = [], lost = 0;
const at = (m) => (m === 'fly' ? [{ x: w * 0.78, y: h * 0.82, id: 1 }] : [{ x: w * 0.24 + 50, y: h * 0.82, id: 1 }]);
const touch = async (m) => { if (m === mode) return; if (mode !== 'off') await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); mode = m; if (m === 'off') return; if (m === 'walk') { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: w * 0.24, y: h * 0.82, id: 1 }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(m) }); } else await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(m) }); };
for (let k = 0; k < Number(max) * 30; k++) {
  const s = await page.evaluate(() => { const c = [...document.querySelectorAll('button')].find((q) => q.textContent.trim() === 'Close' && q.offsetParent); if (c) c.click(); const e = window.__fly(); e.isPaused = true; e.update(1 / 30); e.render(); const q = e.pieces.find((z) => z.kind === 'swoop'), fly = q.part === 'flies' && !q.done; return { fly, part: q.part, done: q.done, want: fly && window.__hand(q, e.gameTime), crest: q.crest, m: q.f.mode, lost: q.sentBack, x: Math.round(q.f.x) }; });
  const t = k / 30; if (s.done) { console.log('home', t); break; }
  // (he has just come down on a crown, his finger is up: the second tap, half a second after the last time it went down)
  if (s.fly && s.m === 'perch' && was !== 'perch' && s.crest > 0 && was !== 'down') { crest = s.crest; if (tap === '1') two = Math.max(last + 0.5, t + 0.1); twos.push({ t, crest, lost: s.lost, back: false }); if (shots < 6) await page.screenshot({ path: path.join(out, `${how}-${shots++}-down-on-${crest}.png`) }); }
  for (const q of twos) if (!q.back && s.lost > q.lost && t - q.t < 4) { q.back = true; }
  was = s.m; const forced = two >= 0 && t >= two && t < two + 0.14; if (two >= 0 && t >= two + 0.14) two = -1;
  const want = !s.fly ? (s.part === 'walks' ? 'walk' : 'off') : forced || s.want ? 'fly' : 'off'; if (want === 'fly' && mode !== 'fly') last = t; await touch(want); lost = s.lost;
}
console.log(how, set, tap === '1' ? 'second tap' : 'no second tap', `down on a crown ${twos.length}x, thrown back within 4 s ${twos.filter((q) => q.back).length}x; tries lost ${lost};`, twos.map((q) => `${q.crest}${q.back ? '!' : ''}`).join(' '));
await b.close();
