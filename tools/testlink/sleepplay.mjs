/**
 * THE SLEEP TOY'S PAGE, PLAYED WITH REAL TOUCHES by touch-sized Chromium in real time, both ways up (ENG-W8SLEEP):
 *   node tools/testlink/sleepplay.mjs <out dir> [--url <a running page>] [--pick normal:2.0] [--never] [--rest]
 * It serves tools/testlink/dist-toy-sleep, picks the length on the switch, and plays the three blooms to the way out by the browser's own touch
 * events: two fingers down, one up, both up; a third finger; a finger on a light of the dream. `--never`: one finger never leaves the glass, by
 * the 14 s rule. `--rest`: "Rest a thumb to sleep" on. It turns the phone, hides the page and pauses in no play (the tests do). Prints the
 * page's own log of the play and any page error. Exit 1 when the way out was not reached or an error came.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist-toy-sleep');
const out = process.argv[2], arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; }, has = (k) => process.argv.includes(`--${k}`);
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webm': 'audio/webm' };
const srv = http.createServer((q, r) => {
  const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html'));
  if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const url = arg('url', `http://127.0.0.1:${srv.address().port}/`), [setting, seconds] = arg('pick', 'normal:2.0').split(':'), never = has('never'), rest = has('rest');
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
let bad = 0;
await Promise.all([['upright', 390, 844], ['sideways', 844, 390]].map(async ([name, W, H]) => {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage(), errors = [], tag = `${name}-${setting}-${seconds}${never ? '-never' : ''}${rest ? '-rest' : ''}`;
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  await page.goto(url);
  const cdp = await ctx.newCDPSession(page), F = new Map(), pts = () => [...F.values()], send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts() });
  const down = async (id, x, y) => { F.set(id, { x, y, id }); await send('touchStart'); }, move = async (id, x, y) => { F.set(id, { x, y, id }); await send('touchMove'); }, 
    // (a touchEnd names the finger that ended, not the ones that stay)
    lift = async (id) => { const q = F.get(id); F.delete(id); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [q] }); };
  const S = () => page.evaluate(() => { const e = window.__toy.engine(), p = e.player, f = e.pieces.find((q) => q.kind === 'sleep'); return { x: p.x, y: p.y, g: p.grounded, vx: p.vx, t: e.gameTime, r: f.runs.map((r) => ({ phase: r.phase, ready: r.ready, count: r.count, rest: r.rest, lit: r.lit })), wakes: f.rows.map((l) => l.wakes), stem: f.rows.map((l) => l.x), done: !!document.querySelector('.ft-again') }; });
  const until = async (fn, s = 15) => { for (const end = Date.now() + s * 1000; Date.now() < end; await page.waitForTimeout(12)) { const q = await S(); if (fn(q)) return q; } throw new Error(`stuck: ${JSON.stringify({ ...(await S()), wakes: 0 })}`); };
  const shot = (n) => page.screenshot({ path: path.join(out, `${tag}-${n}.jpg`), type: 'jpeg', quality: 84 });
  const ax = W * 0.24, ay = H * 0.8, bx = W * 0.8;
  let way = 0;
  /** the left thumb, already down: slide it to run that way, or back to where it rests (a fresh touch, so the slide has a middle) */
  const steer = async (d) => {
    if (d === way) return;
    way = d;
    if (d === 0) { await lift(1); await down(1, ax, ay); return; }
    await lift(1); await down(1, ax, ay);
    for (let k = 1; k <= 5; k++) await move(1, ax + d * 11 * k, ay);
  };
  /** a jump: the other thumb flicks up and holds */
  const flick = async (ms = 140) => { await down(2, bx, ay); for (let k = 1; k <= 2; k++) await move(2, bx, ay - 50 * k); await page.waitForTimeout(ms); await lift(2); };
  try {
    await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 90000 });
    await page.waitForTimeout(400); await shot('0-start');
    await page.tap('.ft-chip'); await page.waitForTimeout(150); await shot('0-switch');
    if (rest) { await page.getByText('Rest a thumb to sleep').tap(); await page.waitForTimeout(300); await page.tap('.ft-chip'); await page.waitForTimeout(150); }
    await page.locator('.ft-row', { hasText: setting === 'easy' ? 'Easy' : 'Normal' }).getByText(Number(seconds).toFixed(1), { exact: true }).tap();
    await until((q) => q.g && q.x < 290);
    await down(1, ax, ay);
    for (let n = 0; n < 3; n++) {
      way = 9; await steer(1);
      const stem = (await S()).stem[n];
      await until((q) => q.x > stem - 85, 25);
      await steer(0);
      await until((q) => q.r[n].ready, 4);
      if (never || rest) {
        if (n === 0 && never) { for (const [a, b] of [[7.35, 'bow-a'], [8, 'bow-b'], [8.5, 'bow-c']]) { await until((q) => q.r[0].rest > a, 14); await shot(`1-${b}`); } await until((q) => q.r[0].rest > 10.3, 14); await shot(`${n + 1}-the-words`); }
        await until((q) => q.r[n].phase === 'asleep', 18);
        await page.waitForTimeout(500);
        // (the finger that never left moves)
        for (let k = 1; k <= 3; k++) await move(1, ax + 9 * k, ay);
      } else {
        await down(2, bx, ay); if (n === 1) await down(3, W * 0.5, H * 0.3);
        await page.waitForTimeout(350);
        await shot(`${n + 1}-near`);
        await lift(1); await page.waitForTimeout(150);
        if (n === 1) { await lift(3); await page.waitForTimeout(150); }
        if ((await S()).r[n].count > 0) throw new Error('it counts with a finger on');
        await lift(2);
        await until((q) => q.r[n].count > 0 || q.r[n].phase !== 'awake', 2);
        await until((q) => q.r[n].count > Number(seconds) * 0.8 || q.r[n].phase !== 'awake', 4); await shot(`${n + 1}-yawn`);
        await until((q) => q.r[n].phase === 'asleep', 4);
        await page.waitForTimeout(1500); await shot(`${n + 1}-black`);
        const at = await page.evaluate(([row, k]) => { const e = window.__toy.engine(), f = e.pieces.find((q) => q.kind === 'sleep'), q = f.lights(f.rows[row], e.pieceHost, 0).at[k], z = e.zoom; return { x: q.x * z + e.viewCssX, y: q.y * z + e.viewCssY }; }, [n, n + 1]);
        await down(1, at.x, at.y);
        await until((q) => q.r[n].lit >= 1, 1); await page.waitForTimeout(60);
        const first = await page.evaluate(() => window.__toy.engine().pieces.find((q) => q.kind === 'sleep').order[0]);
        if (first !== n + 1) throw new Error(`light ${first} answered, the finger was on ${n + 1}`);
        await shot(`${n + 1}-answers`);
      }
      await until((q) => q.r[n].phase === 'done', 5);
      await page.waitForTimeout(1200); await shot(`${n + 1}-awake`);
    }
    // up the stair of lights
    const stair = (await S()).wakes[2];
    for (let tries = 0; ; tries++) {
      let q = await until((k) => k.g && Math.abs(k.vx) < 20, 5);
      const b = stair.filter((w) => w.y < q.y - 4).sort((m, n) => n.y - m.y)[0];
      if (!b) break;
      if (tries > 24) throw new Error(`not up on the step at ${b.y}: ${Math.round(q.x)}, ${Math.round(q.y)}`);
      // (under it from the floor's side, then two flicks, steering on to it)
      if (Math.abs(q.x - b.x) > 130) { await steer(q.x < b.x ? 1 : -1); await until((k) => Math.abs(k.x - b.x) < 100, 4); await steer(0); await until((k) => Math.abs(k.vx) < 20, 3); }
      await flick(90); await flick(60);
      for (const end = Date.now() + 2500; Date.now() < end;) { q = await S(); if (q.g) break; await steer(q.x < b.x - 16 ? 1 : q.x > b.x + 16 ? -1 : 0); await page.waitForTimeout(8); }
      await steer(0);
    }
    await shot('4-stair');
    await steer(1);
    await until((q) => q.done, 12);
    await shot('5-end');
  } catch (e) { bad = 1; console.log(`FAIL ${tag}: ${e.message}`); await shot('FAIL'); }
  const said = await page.evaluate(() => JSON.parse(localStorage.getItem('sleep-toy-plays') ?? '[]').at(-1)?.lines ?? window.__toy.watch().say());
  if (errors.length) bad = 1;
  console.log(`${tag}: ${errors.length ? `PAGE ERRORS ${errors.join(' | ')}` : 'no page error'}\n${said.map((l) => `  ${l}`).join('\n')}`);
  await ctx.close();
}));
await browser.close(); srv.close();
process.exit(bad);
