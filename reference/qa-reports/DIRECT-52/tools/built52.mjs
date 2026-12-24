/**
 * Stills of 5-2 "Manners" from the BUILT page (dist/, `BASE_PATH=/Sloths-Adventure-/ npx vite build` first), shot only once no picture is still
 * on its way (nothing in flight for 2 s, every <img> whole):
 *   node reference/qa-reports/DIRECT-52/tools/built52.mjs <out dir> <places.json> [port]
 * places.json: [{ name, x, y, face?: 'left'|'right', wait?: ms }] in world px, his feet's height (scratch: from MARKS_52)
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, places, port = '5660'] = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(out, { recursive: true });
const srv = spawn('npx', ['vite', 'preview', '--port', port, '--host', '127.0.0.1', '--strictPort', '--base', '/Sloths-Adventure-/'], { cwd: root, stdio: 'ignore', detached: true });
await sleep(4000);
const browser = await chromium.launch();
const bad = [];
// (the engine, found through React's tree: tools/testlink/tapeplay.mjs FIND)
const FIND = () => {
  const root = document.getElementById('root');
  const key = root && Object.keys(root).find((k) => k.startsWith('__reactContainer$'));
  if (!key) return false;
  const seen = new Set();
  const stack = [root[key]];
  while (stack.length) {
    const f = stack.pop();
    if (!f || seen.has(f)) continue;
    seen.add(f);
    let h = f.memoizedState;
    for (let n = 0; h && typeof h === 'object' && n < 400; n++, h = h.next) {
      const v = h.memoizedState;
      const c = v && typeof v === 'object' && 'current' in v ? v.current : null;
      if (c && c.player && c.currentStage && typeof c.update === 'function' && c.input) { window.__tapeEngine = c; return true; }
    }
    stack.push(f.child, f.sibling);
  }
  return false;
};

try {
  for (const o of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
    const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
    await ctx.route(/script\.google\.com/, (r) => r.abort());
    await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'normal'); localStorage.setItem('sloth_story_w5', '1'); } catch { /* */ } });
    const page = await ctx.newPage();
    let open = 0, last = Date.now();
    page.on('request', () => { open++; last = Date.now(); });
    for (const e of ['requestfinished', 'requestfailed']) page.on(e, () => { open--; last = Date.now(); });
    page.on('pageerror', (e) => bad.push(`${o.id}: ${e.message}`));
    page.on('response', (r) => { if (r.status() >= 400) bad.push(`${o.id}: ${r.status()} ${r.url()}`); });
    const loaded = async () => { for (const t0 = Date.now(); Date.now() - t0 < 90000; await sleep(200)) if (open <= 0 && Date.now() - last > 2000 && await page.evaluate(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0))) return true; bad.push(`${o.id}: pictures still on their way`); return false; };
    await page.goto(`http://127.0.0.1:${port}/Sloths-Adventure-/?autostart=1&level=5-2&layout=1&lessons=off`, { timeout: 90000 });
    for (const t0 = Date.now(); !(await page.evaluate(FIND)); await sleep(300)) if (Date.now() - t0 > 90000) throw new Error('no engine on the page');
    await sleep(5000); await loaded();
    for (const q of JSON.parse(fs.readFileSync(places, 'utf8'))) {
      const stand = () => page.evaluate((q) => { const e = window.__tapeEngine, p = e.player; Object.assign(p, { x: q.x, y: q.y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: q.face === 'left' ? -1 : 1, invincibleTimer: 0 }); e.w5?.calm(); }, q);
      await stand(); await sleep(3000); await loaded(); await stand(); await sleep(q.wait ?? 2500); await loaded();
      const f = path.join(out, `${q.name}-${o.id}.png`);
      await page.screenshot({ path: f });
      console.log(path.basename(f), JSON.stringify(await page.evaluate(() => { const p = window.__tapeEngine.player; return [Math.round(p.x), Math.round(p.y)]; })), performanceNote(await page.evaluate(() => performance.getEntriesByType('resource').map((r) => r.name).filter((n) => /w5dusk/.test(n)).map((n) => n.split('/').pop()))));
    }
    await ctx.close();
  }
} finally { await browser.close(); try { process.kill(-srv.pid); } catch { /* gone */ } }
function performanceNote(names) { return `backdrops: ${[...new Set(names)].join(' ')}`; }
console.log(bad.length ? `BAD: ${bad.join(' | ')}` : 'nothing missing, no page errors');
