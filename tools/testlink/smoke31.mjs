// 3-1 on the test link (KIT-W3a-ai, 12-01): the menu path a player takes, then the tower's moments, upright 390x844 and sideways 844x390.
//   node tools/testlink/smoke31.mjs built <dist folder> <out folder>     the shipping build (BASE_PATH=/Sloths-Adventure-/): title, the
//        tester's switch (ten taps on "Shaffer" in Settings), World Map, World 3, 3-1, Play: the stage starts, its first teach card shows,
//        no page error, no failed request; a still at the map and at the start
//   node tools/testlink/smoke31.mjs dev <port> <out folder>              the same tree on vite dev (its __engine hook): the same menu path,
//        then Pokey PINNED (draftshoot.mjs's pin: feet on the wood, still) at the top, in the first glow dark, on a shelf partway down,
//        and on the dark's sky lip, held past the wake; prints what the game BUILT (travel, flow, seed) and the lip it pinned (D62)
// Every page error, console error and failed request is printed; exit 1 on any of them, or on a step that did not happen.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const [mode, where, outArg] = process.argv.slice(2);
if (!['built', 'dev'].includes(mode) || !where || !outArg) { console.error('usage: node tools/testlink/smoke31.mjs built|dev <dist|port> <out>'); process.exit(2); }
const out = path.resolve(outArg);
fs.mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const STAGE = process.env.SMOKE_STAGE || '3-1';
const WORLD = Number(STAGE.split('-')[0]);

let base, server, vite;
if (mode === 'built') {
  const dist = path.resolve(where), PREFIX = '/Sloths-Adventure-/';
  const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webm': 'audio/webm', '.json': 'application/json', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
  server = http.createServer((req, res) => {
    let u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (u.startsWith(PREFIX)) u = '/' + u.slice(PREFIX.length);
    if (u === '/') u = '/index.html';
    const p = path.join(dist, u);
    if (!p.startsWith(dist) || !fs.existsSync(p) || !fs.statSync(p).isFile()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': TYPES[path.extname(p)] ?? 'application/octet-stream' });
    fs.createReadStream(p).pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${server.address().port}${PREFIX}`;
} else {
  vite = spawn('npx', ['vite', '--port', where, '--strictPort', '--host', '127.0.0.1'], { cwd: process.cwd(), stdio: ['ignore', 'pipe', 'pipe'] });
  let vout = '';
  vite.stdout.on('data', (d) => (vout += d));
  for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
  base = `http://127.0.0.1:${where}/`;
}

const browser = await chromium.launch();
let bad = 0;
const fail = (m) => { bad++; console.log('FAIL', m); };
const ORIENTS = [
  { id: 'up', viewport: { width: 390, height: 844 } },
  { id: 'side', viewport: { width: 844, height: 390 } },
];
for (const o of ORIENTS.filter((q) => !process.env.SMOKE_ORIENT || q.id === process.env.SMOKE_ORIENT)) {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  const page = await ctx.newPage();
  const problems = [];
  page.on('console', (m) => m.type() === 'error' && problems.push(`console: ${m.text().slice(0, 300)}`));
  page.on('pageerror', (e) => problems.push(`page error: ${e.message.slice(0, 300)}`));
  page.on('requestfailed', (r) => { if (!/script\.google\.com/.test(r.url())) problems.push(`failed: ${r.url()} ${r.failure()?.errorText}`); });
  let listChunk = '';
  page.on('response', (r) => { if (r.status() >= 400) problems.push(`HTTP ${r.status()}: ${r.url()}`); else if (new RegExp(`seeds-${STAGE}[-.]`).test(r.url())) listChunk = r.url().split('/').pop(); });
  const shot = async (name) => { const f = path.join(out, `${STAGE}-${o.id}-${name}.png`); await page.screenshot({ path: f }); console.log('  still', f); };
  const skipStory = async () => {
    for (let i = 0; i < 6; i++) {
      const skip = page.getByRole('button', { name: /^skip/i }).first();
      if (await skip.isVisible().catch(() => false)) { await skip.click().catch(() => {}); await sleep(1500); } else break;
    }
  };
  console.log(`== ${mode} ${o.id} ${o.viewport.width}x${o.viewport.height}`);
  await page.goto(base, { waitUntil: 'load', timeout: 300000 });
  await sleep(mode === 'dev' ? 15000 : 6000);
  // (the tester's switch, as Matt flips it: Settings, ten taps on "Shaffer" in the credit; testUnlock.ts)
  await page.getByRole('button', { name: 'Settings' }).first().click({ timeout: 20000 });
  await sleep(1200);
  await page.getByRole('tab', { name: 'About' }).first().click({ timeout: 10000 });
  await sleep(800);
  const credit = page.getByRole('button', { name: 'Shaffer' }).first();
  await credit.scrollIntoViewIfNeeded({ timeout: 10000 }).catch(() => {});
  for (let i = 0; i < 10; i++) { await credit.click({ timeout: 10000 }); await sleep(120); }
  const unlocked = await page.evaluate(() => localStorage.getItem('sloth_test_unlock'));
  console.log(`  tester switch: ${unlocked === '1' ? 'ON' : 'OFF'}`);
  if (unlocked !== '1') fail('the tester switch did not turn on');
  await page.keyboard.press('Escape');
  await sleep(800);
  if (await page.getByRole('button', { name: 'Shaffer' }).first().isVisible().catch(() => false)) { await page.mouse.click(5, 5); await sleep(800); }
  await page.getByRole('button', { name: /World Map/ }).first().click({ timeout: 20000 });
  await sleep(2500);
  // (a fresh save asks who is exploring first: Normal, the setting Matt plays; the setting the game BUILT is printed below, D62)
  const big = page.getByRole('button', { name: /Big explorer/i }).first();
  if (await big.isVisible().catch(() => false)) { await big.click(); await sleep(2000); }
  await skipStory();
  for (let i = 0; i < 12; i++) {
    const name = await page.locator('.wm-name').first().getAttribute('aria-label').catch(() => '');
    if (name?.startsWith(`World ${WORLD},`)) break;
    const dir = Number(name?.match(/World (\d+)/)?.[1] ?? 1) < WORLD ? 'Next world' : 'Previous world';
    await page.getByRole('button', { name: dir }).first().click({ timeout: 10000 });
    await sleep(1200);
  }
  const wname = await page.locator('.wm-name').first().getAttribute('aria-label').catch(() => '');
  console.log(`  map shows: ${wname}`);
  if (!wname?.startsWith(`World ${WORLD},`)) fail(`the map did not reach World ${WORLD}`);
  const node = page.locator(`[aria-label^="Stage ${STAGE}:"]`).first();
  console.log(`  stage node: ${await node.getAttribute('aria-label').catch(() => '(none)')}`);
  await node.click({ timeout: 10000 });
  await sleep(1500);
  await shot('0-map');
  // (a tap on the stage the card already shows opens it; else the card's Play)
  const play = page.locator('.wm-play').first();
  if (await play.isVisible().catch(() => false)) await play.click(); else console.log('  the node tap opened the stage');
  await sleep(4000);
  await skipStory();
  await sleep(4000);
  await shot('1-start');
  // (the stage's proven seed list, its own chunk: loaded when the stage starts, so Play replays a listed seed)
  console.log(`  the seed list chunk: ${listChunk || 'NOT LOADED'}`);
  if (!listChunk) fail(`${STAGE}'s seed list chunk did not load`);
  if (!(await page.evaluate(() => !!window.__engine))) {
    await sleep(15000);
    await shot('2-after15s');
  } else {
    const ok = await page.evaluate(() => { const e = window.__engine?.(); return !!(e && e.currentStage); });
    if (!ok) { fail('no engine after Play'); } else {
      const info = await page.evaluate(() => {
        const e = window.__engine(), s = e.currentStage;
        const darks = (s.zones || []).filter((z) => z.kind === 'dark');
        const sky = darks.find((z) => z.sky)?.sky;
        const plats = (s.platforms || []).filter((p) => p.type === 'solid' && p.width >= 100 && !p.broken);
        const ys = plats.map((p) => p.y);
        // (Pokey's start, then a shelf inside the first glow dark, a shelf halfway down, the sky's lip)
        const g = darks[0];
        const inDark = g && plats.filter((p) => p.x + p.width > g.x0 && p.x < g.x1 && p.y > g.top && p.y < g.bottom).sort((a, b) => a.y - b.y);
        const mid = [...plats].sort((a, b) => a.y - b.y)[Math.floor(plats.length * 0.55)];
        // (the lower tower: a bank of earth (90 tall or more) in the deepest third, not the lip's own)
        const top = Math.min(...ys), bot = Math.max(...ys);
        const deep = plats.filter((p) => p.height >= 90 && p.y > top + (bot - top) * 0.7 && !(sky && Math.abs(p.y - sky.lip.y) < 2)).sort((a, b) => a.y - b.y);
        const spot = (p) => p && ({ x: Math.round(p.x + Math.min(p.width / 2, 80)), y: p.y });
        const R = Object.getPrototypeOf(e).render;
        e.render = function () {
          const pin = window.__pin;
          if (pin && this.player) { const p = this.player; p.x = pin.x; p.y = pin.y; p.vx = 0; p.vy = 0; p.grounded = true; if (this.lives < 5) this.lives = 9; }
          R.call(this);
        };
        return {
          travel: s.config?.travel, flow: s.gen2?.graph?.flow, seed: s.gen2?.seed, graph: s.gen2?.graph?.id, darks: darks.length,
          span: Math.round(Math.max(...ys) - Math.min(...ys)), start: { x: Math.round(e.player.x), y: Math.round(e.player.y) },
          dark: inDark && spot(inDark[Math.min(1, inDark.length - 1)]), mid: spot(mid), deep: spot(deep[Math.floor(deep.length / 2)]),
          lip: sky && { x: Math.round((sky.lip.x0 + sky.lip.x1) / 2), y: sky.lip.y }, floor: Math.round(Math.max(...ys)),
          lipWood: sky && [...new Set([...(s.platforms || []), ...(e.platforms || [])])].filter((p) => Math.abs(p.y - sky.lip.y) < 2 && p.x <= sky.lip.x1 && p.x + p.width >= sky.lip.x0).map((p) => Object.fromEntries(Object.entries(p).filter(([, v]) => v === null || typeof v !== 'object').map(([k, v]) => [k, typeof v === 'number' ? Math.round(v) : v]))),
          // (what the kit drew at the lip: any decor or piece whose box holds the lip's middle)
          lipArt: sky && [...(s.proto?.kitDecor ?? []), ...(s.kit?.pieces ?? [])].filter((d) => d && typeof d.x === 'number' && Math.abs(d.x - (sky.lip.x0 + sky.lip.x1) / 2) < 260 && Math.abs((d.y ?? 0) - sky.lip.y) < 200).map((d) => ({ n: d.n ?? d.id, x: Math.round(d.x), y: Math.round(d.y ?? 0) })).slice(0, 12),
        };
      });
      console.log(`  the lip's wood: ${JSON.stringify(info.lipWood)}`);
      console.log(`  art near the lip: ${JSON.stringify(info.lipArt)}`);
      console.log(`  BUILT: travel ${info.travel}, flow ${info.flow}, graph ${info.graph}, seed ${info.seed}, ${info.span} px top to floor, ${info.darks} dark(s); start ${JSON.stringify(info.start)}; sky lip ${JSON.stringify(info.lip)} (floor y ${info.floor})`);
      if (info.travel !== 'down') fail(`3-1 travels ${info.travel}, not down`);
      if (!info.darks) fail('no dark in the built stage');
      if (!info.lip) fail('no sky lip in the built stage');
      // (Dot's teach card waits for a tap, as on the phone: shot once as it shows, then tapped away the way a player does)
      const card = async (name) => {
        const c = page.getByText(/Tap here when you/i).first();
        if (!(await c.isVisible().catch(() => false))) return;
        await shot(`teach-${name}`);
        await c.click().catch(() => {});
        await sleep(1500);
      };
      const moments = [['3-dark', info.dark, 4000], ['4-down', info.mid, 4000], ['4b-lower', info.deep, 4000], ['5a-lip-before', info.lip, 350], ['5-sky', info.lip, 2900], ['6-after', info.lip, 4500]];
      for (const [name, at, ms] of moments) {
        if (!at) { fail(`no spot for ${name}`); continue; }
        await page.evaluate((p) => { window.__pin = p; }, at);
        await sleep(ms);
        await card(name);
        await shot(name);
        if (process.env.SMOKE_SPY && name === '5a-lip-before') {
          // (a probe, not a check: one frame's canvas stamps over the lip; for each ground square stamped there, its own pixels at the lip)
          const spy = await page.evaluate(async (lip) => {
            const e = window.__engine(), s = e.currentStage;
            const L = s.platforms.find((p) => Math.abs(p.y - lip.y) < 2 && p.x <= lip.x && p.x + p.width >= lip.x);
            const P = CanvasRenderingContext2D.prototype, orig = P.drawImage, hits = [];
            P.drawImage = function (...a) {
              if (a.length === 9 && a[0] instanceof HTMLCanvasElement && this.canvas === document.querySelector('canvas')) {
                const [cv, sx, sy, sw, sh, dx, dy, dw, dh] = a;
                if (lip.x >= dx && lip.x <= dx + dw && lip.y + 20 >= dy && lip.y + 20 <= dy + dh) {
                  // (the square's pixel at the lip's middle, 20 under its top, and 10 over it)
                  const k = sw / dw, g = cv.getContext('2d');
                  const at = (wy) => Array.from(g.getImageData(Math.floor(sx + (lip.x - dx) * k), Math.floor(sy + (wy - dy) * k), 1, 1).data);
                  hits.push({ cv: `${cv.width}x${cv.height}`, dx, dy, dw, under: at(lip.y + 20), over: at(lip.y - 10) });
                }
              }
              return orig.apply(this, a);
            };
            await new Promise((r) => setTimeout(r, 300));
            P.drawImage = orig;
            return { inEngine: e.platforms.includes(L), inStage: !!L, paintedGround: e.paintedGround, cam: { x: Math.round(e.camera.x), y: Math.round(e.camera.y), w: e.camera.viewportWidth, h: e.camera.viewportHeight }, hits: hits.slice(0, 6), n: hits.length };
          }, info.lip);
          console.log('  SPY', JSON.stringify(spy));
        }
      }
      if (process.env.SMOKE_NODARK) {
        // (a probe, not a check: the same lip with the stage's darks taken away; does the bank draw at all?)
        await page.evaluate(() => { const e = window.__engine(); e.currentStage.zones = e.currentStage.zones.filter((z) => z.kind !== 'dark'); });
        await sleep(1500);
        await shot('7-nodark');
      }
      const woke = await page.evaluate(() => { const e = window.__engine(); let n = 0; for (const [, st] of e.skyWoke ?? []) if (st.at !== undefined) n++; return { sky: n, glow: e.glowWake?.size ?? 0 }; });
      console.log(`  woke: sky ${woke.sky}, glowworm lights ${woke.glow}`);
      if (!woke.sky) fail('the sky did not wake on its lip');
    }
  }
  for (const p of problems) console.log('  PROBLEM', p);
  if (problems.length) fail(`${problems.length} page problem(s) in ${o.id}`);
  await ctx.close();
}
await browser.close();
server?.close();
vite?.kill();
console.log(`smoke31 ${mode}: ${bad ? `FAIL (${bad})` : 'PASS'}`);
process.exit(bad ? 1 : 0);
