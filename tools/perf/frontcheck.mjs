/**
 * THE FRONT PAGE STANDS STILL (Matt, 1-1-2027: "kind of glitchy right now ... make it more stable"). On the built game:
 *   still     nine phone sizes, its files arriving in any order: from the moment a thing is seen it keeps its place and its size, to half a px,
 *             until long after the game and its style sheet are in; there is one name; nobody is seen before the ground he stands on
 *   back      from the map, the satchel, a pop-up and a level: the whole page in its first frame, every box where it was
 *   widths    every width from 320 to 430 (and short, tall and sideways phones, with a notch and without): each button whole on the screen and
 *             touching no other, its words inside it, 14 px or more, every button 44 px or more
 *   doors     NOTHING THAT WAS ON THE OLD TITLE IS GONE (Matt, 1-1: "just as long as it doesn't remove things"): each of its nine buttons does what it did, Space and Enter
 *             press Start, and the version stands there
 *   taps      a tap before the game is there is kept, and done once when it is
 *   planted   each of the first three must fail on a fault put in on purpose, or the check sees nothing
 *   node tools/perf/frontcheck.mjs [dist]    (about a minute; exit 1 on any fault)
 */
import { createRequire } from 'node:module';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), dist = path.resolve(process.argv[2] ?? path.join(root, 'dist'));
const need = createRequire(path.join(root, 'package.json')); let pw; try { pw = need('playwright'); } catch { pw = createRequire('/opt/node-tools/node_modules/')('playwright'); }
if (!fs.existsSync(path.join(dist, 'index.html'))) { console.log(`frontcheck: FAIL: no build in ${dist}`); process.exit(1); }
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png', woff2: 'font/woff2', json: 'application/json', mp3: 'audio/mpeg', webm: 'audio/webm' };
/** `order`: a seed; each file waits its own 0 to 260 ms, so they come in any order */
const srv = http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x'), rel = decodeURIComponent(u.pathname).replace(/^\/(Sloths-Adventure-\/)?/, '') || 'index.html', f = path.join(dist, rel), seed = Number(/order=(\d+)/.exec(q.headers.cookie ?? '')?.[1] ?? 0);
  if (!f.startsWith(dist) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  let h = seed; for (const ch of rel) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  setTimeout(() => { r.writeHead(200, { 'content-type': T[rel.split('.').pop()] ?? 'application/octet-stream', 'cache-control': 'max-age=600' }); fs.createReadStream(f).pipe(r); }, seed && rel !== 'index.html' ? h % 260 : 0);
}).listen(0);
const URL0 = `http://127.0.0.1:${srv.address().port}/Sloths-Adventure-/`, faults = [], say = (m) => { faults.push(m); console.log('  FAULT', m); };
const b = await pw.chromium.launch();
const WHO = { new: 0, mid: 42, done: 100 };
async function open(w, h, who, { order = 0, hash = '', plant = '', init = null } = {}) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  if (order) await c.addCookies([{ name: 'order', value: String(order), url: URL0 }]);
  const p = await c.newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message));
  if (init) await p.addInitScript(init);
  await p.addInitScript(([n, plant]) => {
    if (!location.host) return;
    if (n && !localStorage.getItem('sloth_lvl_1-1')) { let i = 0; for (let w = 1; w <= 10; w++) for (let j = 1; j <= 10; j++) if (i++ < n) localStorage.setItem(`sloth_lvl_${w}-${j}`, JSON.stringify({ completed: true, stars: 2, bestScore: 900, bestTime: 90 })); localStorage.setItem('sloth_difficulty', 'normal'); localStorage.setItem('sloth_howto_seen', '1'); }
    const W = (window.__w = { came: new Map(), seen: new Map(), moved: [], early: [], names: 0, frames: 0 });
    /** everything that stands on the page, and whether it is seen (its own light and every one's above it) */
    window.__stand = () => [...document.querySelectorAll('#front img, #front canvas, #front button, .fr-ver, .fr-lb, .fr-play-t, .fr-door-ic')].map((e, i) => { let o = 1, on = true; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n); o *= +s.opacity; if (s.display === 'none' || s.visibility === 'hidden') on = false; } const r = e.dataset.live ? { x: e.offsetLeft, y: e.offsetTop, width: e.offsetWidth, height: e.offsetHeight } : e.getBoundingClientRect(); /* (what drifts on purpose: the place it drifts about) */ return { k: e.dataset.front ?? e.dataset.do ?? `${String(e.className).split(' ')[0]}${e.id}${i}`, e, on: on && o > 0.03 && r.width > 0, o: e.dataset.live ? 1 : o, at: [r.x, r.y, r.width, r.height] }; });
    const look = () => {
      for (const e of document.querySelectorAll('#front .fr-soft.in[data-live]')) if (!W.came.has(e)) W.came.set(e, [performance.now(), W.frames]);
      W.frames++; const all = window.__stand(), ground = all.find((x) => x.k.startsWith('fr-ground')), held = document.querySelector('.held');
      for (const x of all) { if (!x.on || (held && held.contains(x.e))) continue; if (/^fr-play-t/.test(x.k)) { /* (its words change as the game names the stage; its box is the button's) */ } const was = W.seen.get(x.e); if (!was) { W.seen.set(x.e, x.at); if (x.e.dataset.front && !(ground && ground.on)) W.early.push(x.k); } else if (x.at.some((v, i) => Math.abs(v - was[i]) > 0.5)) { W.moved.push(`${x.k} from ${was.map(Math.round)} to ${x.at.map(Math.round)} at ${Math.round(performance.now())} ms`); W.seen.set(x.e, x.at); } }
      W.names = Math.max(W.names, document.querySelectorAll('[aria-label="Sloths: Rainforest Adventures"]').length);
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
    if (plant === 'move') setTimeout(() => { const s = document.createElement('style'); s.textContent = '#front [data-do=map] { transform: translateX(3px); }'; document.head.appendChild(s); }, 2500);
  }, [WHO[who], plant]);
  await p.goto(URL0 + hash, { waitUntil: 'commit' }); return p;
}
const ready = (p) => p.waitForFunction(() => window.__front?.ready, null, { timeout: 60000 });

async function still(w, h, who, order, plant) {
  const p = await open(w, h, who, { order, plant }); await ready(p); await p.waitForTimeout(plant ? 2600 : 1800);
  const r = await p.evaluate(() => ({ moved: __w.moved, early: __w.early, names: __w.names, seen: __w.seen.size, came: [...__w.came.values()] })), id = `${w}x${h} ${who}`; await p.context().close();
  if (plant) return r.moved.length;
  for (const m of r.moved.slice(0, 4)) say(`still ${id}: ${m}`); if (r.early.length) say(`still ${id}: seen before the ground: ${r.early}`); if (r.names !== 1) say(`still ${id}: ${r.names} names`); const f = r.came.map((x) => x[1]), n = new Set(f).size; if (n > 1) say(`still ${id}: the figures pop in one after the other, in ${n} goes over ${Math.round(Math.max(...r.came.map((x) => x[0])) - Math.min(...r.came.map((x) => x[0])))} ms`); if (r.seen < 30) say(`still ${id}: only ${r.seen} things were seen`); for (const e of p.errs) say(`still ${id}: ${e}`);
}
/** the page as it stood, and as it stands in the first frame it is back */
async function back(w, h, way, plant) {
  const p = await open(w, h, 'mid', { hash: way === 'level' ? '#autostart=1&level=1-1' : '' });
  let was = null; const snap = () => p.evaluate(() => window.__stand().filter((x) => x.on).map((x) => [x.k, x.o, ...x.at.map(Math.round)]));
  if (way !== 'level') { await ready(p); await p.waitForTimeout(1500); was = await snap(); }
  else { const pause = p.locator('[aria-label*="Pause" i]').first(); for (let i = 0; i < 60 && !(await pause.isVisible()); i++) { const skip = p.getByText(/^skip/i).first(); if (await skip.isVisible()) await skip.tap().catch(() => {}); await p.waitForTimeout(250); } await p.waitForTimeout(1500); }
  await p.evaluate(() => { const f = document.getElementById('front'); window.__first = null; window.__gone = way0(); function way0() { return getComputedStyle(f).display === 'none'; } const t = () => { const off = getComputedStyle(f).display === 'none'; if (off) window.__gone = true; else if (window.__gone && !window.__first) { window.__first = window.__stand().filter((x) => x.on).map((x) => [x.k, x.o, ...x.at.map(Math.round)]); } requestAnimationFrame(t); }; requestAnimationFrame(t); });
  if (way === 'map' || way === 'satchel') { await p.locator(`[data-do=${way}]`).tap(); await p.waitForFunction(() => window.__gone, null, { timeout: 20000 }); await p.waitForTimeout(700); if (plant) await p.addStyleTag({ content: '#front [data-do=story] { margin-left: 9px !important; }' }); await p.keyboard.press('Escape'); await p.waitForTimeout(300); if (!(await p.evaluate(() => !!window.__first))) await p.goBack().catch(() => {}); }
  else if (way === 'level') { await p.locator('[aria-label*="Pause" i]').first().tap(); await p.getByText('Start Screen').first().tap(); await p.waitForTimeout(400); await p.locator('.nv-scrim button, [role=dialog] button').filter({ hasText: /leave|yes|start screen|title/i }).last().tap(); }
  else { await p.locator('[data-do=settings]').tap(); await p.waitForTimeout(700); await p.keyboard.press('Escape'); await p.waitForTimeout(700); const now = await snap(); await p.context().close(); return diff(was, now, way); }
  await p.waitForFunction(() => window.__first, null, { timeout: 20000 }).catch(() => say(`back from ${way}: the page never came back`));
  const first = await p.evaluate(() => window.__first ?? []); await p.waitForTimeout(900); const then = await snap(); await p.context().close();
  const n = diff(was ?? then, first, way, !!plant); return n;
}
function diff(was, now, way, quiet) {
  const m = new Map(now.map((x) => [x[0], x])), out = [];
  for (const x of was) { const y = m.get(x[0]); if (!y) out.push(`${x[0]} is missing`); else if (x.slice(2).some((v, i) => Math.abs(v - y[i + 2]) > 1)) out.push(`${x[0]} at ${y.slice(2)}, was ${x.slice(2)}`); else if (y[1] < 0.98) out.push(`${x[0]} is still coming up (${y[1].toFixed(2)})`); }
  if (!quiet) for (const o of out.slice(0, 5)) say(`back from ${way}: ${o}`); return out.length;
}
/** every width in one page: turned to each size, the boxes read */
async function widths(from, to, step = 1, plant) {
  const p = await open(from, 740, 'mid'), cdp = await p.context().newCDPSession(p); await ready(p); await p.waitForTimeout(700); let n = 0, bad = 0;
  await p.evaluate(() => window.__front.say({ check: 'Offline? Try again' })); if (plant) await p.addStyleTag({ content: '#front [data-do=howto] { margin-left: 24px; }' });
  const none = { top: 0, bottom: 0, left: 0, right: 0 }, sizes = [];
  for (let w = from; w <= to; w += step) { const t = Math.round(w * 2.1); sizes.push([w, [568, 640, 664, 740, 785][w % 5], none], [w, t, w % 2 ? { ...none, top: 47, bottom: 34 } : none]); }
  if (from === 320) for (const [w, h] of [[568, 320], [640, 360], [667, 331], [667, 375], [732, 412], [780, 360], [844, 390], [915, 412], [932, 430]]) sizes.push([w, h, none], [w, h, { ...none, left: 47, right: 47, bottom: 21 }]);
  if (from === 320) sizes.push([768, 1024, none], [1024, 768, none], [1280, 800, none]);
  for (const [w, h, insets] of plant ? sizes.slice(0, 2) : sizes) {
    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets }); await p.setViewportSize({ width: w, height: h });
    const o = await p.evaluate(async ([w, h, i]) => {
      window.dispatchEvent(new Event('resize')); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); const L = window.__front.layout(); if (L.W !== w) return [`laid out for ${L.W}`];
      const out = [], B = [...document.querySelectorAll('.fr-ui button')].map((e) => [e.dataset.do, e.getBoundingClientRect(), e]), N = L.name; if (B.length !== 9) out.push(`${B.length} buttons`);
      const log = { left: N.x + N.w * 0.02, right: N.x + N.w * 0.98, top: N.y + N.h * 0.13, bottom: N.y + N.h * 0.95 };
      for (const [k, r, e] of B) {
        if (r.left < i.left - 0.5 || r.right > w - i.right + 0.5 || r.top < i.top - 0.5 || r.bottom > h - i.bottom + 0.5) out.push(`${k} over the edge (${[r.left, r.top, r.right, r.bottom].map(Math.round)})`);
        if (r.width < 44 || r.height < 44) out.push(`${k} is ${Math.round(r.width)}x${Math.round(r.height)}`);
        for (const [k2, q] of B) if (k < k2 && r.left < q.right - 0.5 && q.left < r.right - 0.5 && r.top < q.bottom - 0.5 && q.top < r.bottom - 0.5) out.push(`${k} lies on ${k2}`);
        if (k !== 'start' && r.left < log.right && log.left < r.right && r.top < log.bottom && log.top < r.bottom) out.push(`${k} lies on the name`);
        for (const t of e.querySelectorAll('.fr-lb, .fr-play-t, .fr-play-s')) { const g = document.createRange(); g.selectNodeContents(t); const q = g.getBoundingClientRect(); if (!q.width) continue; if (q.left < r.left - 4.5 || q.right > r.right + 4.5) out.push(`${k}: words wider than it (${Math.round(q.width)} in ${Math.round(r.width)})`); if (q.left < i.left || q.right > w - i.right) out.push(`${k}: words over the edge`); if (parseFloat(getComputedStyle(t).fontSize) < 14) out.push(`${k}: words ${getComputedStyle(t).fontSize}`); }
      }
      const lb = [...document.querySelectorAll('.fr-lb')].map((t) => { const g = document.createRange(); g.selectNodeContents(t); return g.getBoundingClientRect(); }); for (let j = 1; j < lb.length; j++) if (lb[j].left < lb[j - 1].right + 2) out.push(`door words ${j} and ${j + 1} touch`);
      const row = [...document.querySelectorAll('.fr-ver-l, .fr-ver-b')].map((t) => { const g = document.createRange(); g.selectNodeContents(t); return [g.getBoundingClientRect(), t.getBoundingClientRect()]; }); row.forEach(([q, r], j) => { if (q.left < r.left + 1 || q.right > r.right - 1) out.push(`row ${j + 1}: words ${Math.round(q.width)} in ${Math.round(r.width)}`); });
      return out;
    }, [w, h, insets]); n++; if (o.length) { bad++; if (!plant) for (const m of o.slice(0, 3)) say(`widths ${w}x${h}${insets.top || insets.left ? ' with a notch' : ''}: ${m}`); }
  }
  await p.context().close(); return plant ? bad : n;
}
/** the first stage is done: the page he comes back to is the one he would get by opening the game anew, whole (half of the first visit's picture stayed, 1-1); and back again after New Game */
async function first(w, h) {
  const p = await open(w, h, 'new'), snap = () => p.evaluate(() => [...window.__stand().filter((x) => x.on).map((x) => [x.k, x.o, ...x.at.map(Math.round)]), ['tilt', 1, document.querySelector('.fr-name').style.transform ? 1 : 0]]); await ready(p); await p.waitForTimeout(900);
  const turn = async (done) => { await p.evaluate((done) => { const f = window.__front; f.hide(); if (done) localStorage.setItem('sloth_lvl_1-1', JSON.stringify({ completed: true, stars: 3, bestScore: 900, bestTime: 90 })); else localStorage.removeItem('sloth_lvl_1-1'); f.refresh(); }, done); await p.waitForTimeout(700); await p.evaluate(() => window.__front.show()); await p.waitForTimeout(700); return snap(); };
  const at0 = await snap(), one = await turn(true), back0 = await turn(false); await turn(true); await p.reload({ waitUntil: 'commit' }); await ready(p); await p.waitForTimeout(900); const fresh = await snap(); await p.context().close();
  for (const [what, a, c] of [['after the first stage', fresh, one], ['after New Game', at0, back0]]) { diff(a, c, what); const k = new Set(a.map((x) => x[0])); for (const x of c) if (!k.has(x[0])) say(`${what}: ${x[0]} still stands there`); }
}
/** whoever blinks is still there after it (the crocodile was rubbed out by his own eyelids, 1-1): what each figure covers, over 9 s */
async function blink(w, h, who) {
  const p = await open(w, h, who); await ready(p); await p.waitForTimeout(900); const look = () => p.evaluate(() => [...document.querySelectorAll('#front canvas.fr-soft.in[data-live]')].filter((c) => c.width > 9 && !c.classList.contains('fr-name')).map((c) => { const k = document.createElement('canvas'); k.width = k.height = 24; const g = k.getContext('2d'); g.drawImage(c, 0, 0, 24, 24); const d = g.getImageData(0, 0, 24, 24).data; let n = 0; for (let i = 3; i < d.length; i += 4) n += d[i] > 60; return [c.dataset.t.split('|')[3], n]; }));
  const was = await look(), low = was.map((x) => x[1]); for (let i = 0; i < 30; i++) { await p.waitForTimeout(300); (await look()).forEach((x, j) => { low[j] = Math.min(low[j], x[1]); }); } await p.context().close();
  const least = JSON.parse(fs.readFileSync(path.join(root, 'src/assets/front/scene.json'), 'utf8'))[who].pair === false ? 8 : 1; if (was.length < least) say(`blink ${who}: only ${was.length} figures`); was.forEach(([k, n], i) => { if (low[i] < n * 0.85) say(`blink ${w}x${h} ${who}: ${k} lost ${n - low[i]} of its ${n} parts`); });
}
/** every scene's letters are cut where the name is scored (a picture cut on older strokes left the scored name standing beside it, 1-1): the same outline as name.webp, to 2 px */
async function letters() {
  const A = path.join(root, 'src/assets/front'), sc = JSON.parse(fs.readFileSync(path.join(A, 'scene.json'), 'utf8')), all = [...new Set(['name', ...['new', 'played', 'done'].map((k) => sc[k].name.letters)])], p = await b.newPage(), box = {};
  for (const n of all) box[n] = await p.evaluate(async (u) => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data, o = [c.width, c.height, 0, 0]; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 128) { o[0] = Math.min(o[0], x); o[1] = Math.min(o[1], y); o[2] = Math.max(o[2], x); o[3] = Math.max(o[3], y); } return o; }, `data:image/webp;base64,${fs.readFileSync(path.join(A, `${n}.webp`)).toString('base64')}`);
  await p.close(); for (const n of all) if (box[n].some((v, i) => Math.abs(v - box.name[i]) > 2)) say(`letters: ${n}.webp is cut at ${box[n]}, the name is scored for ${box.name}: tools/art/front/warm.py`);
}
/** the notch's space changes with no word from the phone (it does, a moment after a turn): the buttons step clear by themselves */
async function notch(plant) {
  const p = await open(412, 785, 'mid', { init: plant ? () => { delete window.ResizeObserver; } : null }), cdp = await p.context().newCDPSession(p); await ready(p); await p.waitForTimeout(400); const out = [];
  for (const i of [{ top: 47, bottom: 34, left: 0, right: 0 }, { top: 34, bottom: 47, left: 0, right: 0 }, { top: 0, bottom: 0, left: 47, right: 0 }, { top: 0, bottom: 0, left: 0, right: 47 }, { top: 0, bottom: 0, left: 0, right: 0 }]) {
    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: i }); await p.waitForTimeout(500);
    const [top, bottom, left, right] = await p.evaluate(() => { const B = [...document.querySelectorAll('.fr-ui button')].map((e) => e.getBoundingClientRect()), m = (f) => Math.min(...B.map(f)); return [m((r) => r.top), m((r) => innerHeight - r.bottom), m((r) => r.left), m((r) => innerWidth - r.right)]; });
    if (top < i.top || bottom < i.bottom || left < i.left || right < i.right) out.push(`${JSON.stringify(i)}: the nearest button is ${[top, bottom, left, right].map(Math.round)} from the edges (top, bottom, left, right)`);
    if (!i.top && !i.left && !i.right && top > 20) out.push('the buttons did not come back when the notch had gone');
  }
  await p.context().close(); if (!plant) for (const o of out) say(`notch: ${o}`); return out.length;
}
/** the first visit has no version and no repair buttons on it (they are in Settings, About); whoever has played has them */
async function row() {
  for (const who of ['new', 'mid']) { const p = await open(390, 844, who); await ready(p); await p.waitForTimeout(300); const on = await p.evaluate(() => ['check', 'refresh'].map((d) => { const e = document.querySelector(`[data-do=${d}]`); return !!e && e.getClientRects().length > 0; }).concat(document.querySelector('.fr-ver-l').getClientRects().length > 0)); await p.context().close(); if (on.some((v) => v !== (who === 'mid'))) say(`row: ${who}: ${on}`); }
}
const TITLE_HAD = {
  start: (p) => p.waitForFunction(() => document.getElementById('front').style.display === 'none', null, { timeout: 15000 }),
  map: (p) => p.waitForFunction(() => document.body.innerText.match(/world/i) && document.getElementById('front').style.display === 'none', null, { timeout: 15000 }),
  story: (p) => p.waitForFunction(() => document.getElementById('front').style.display === 'none' && /skip|next|chapter|story/i.test(document.body.innerText), null, { timeout: 15000 }),
  satchel: (p) => p.waitForFunction(() => document.getElementById('front').style.display === 'none' && /satchel/i.test(document.body.innerText), null, { timeout: 15000 }),
  howto: (p) => p.waitForFunction(() => /how to play/i.test(document.getElementById('root').innerText + [...document.querySelectorAll('[role=dialog]')].map((e) => e.innerText)), null, { timeout: 8000 }),
  settings: (p) => p.waitForFunction(() => /sound/i.test([...document.querySelectorAll('.ui-scrim, .pm-scrim, .nv-scrim, [role=dialog]')].map((e) => e.innerText).join()) && /about/i.test([...document.querySelectorAll('.ui-scrim, .pm-scrim, .nv-scrim, [role=dialog]')].map((e) => e.innerText).join()), null, { timeout: 8000 }),
  sound: (p) => p.waitForFunction(() => document.querySelector('[data-do=sound]').getAttribute('aria-label') !== window.__was, null, { timeout: 8000 }),
  check: (p) => p.waitForFunction(() => document.querySelector('[data-do=check]').innerText !== window.__was2, null, { timeout: 8000 }),
  refresh: (p) => p.waitForFunction(() => !window.__mark, null, { timeout: 15000 }),
};
async function doors(which) {
  const p = await open(412, 785, 'mid'); await ready(p); await p.waitForTimeout(500);
  for (const k of which) {
    if (k.startsWith('key')) { await p.keyboard.press(k.slice(3)); await TITLE_HAD.start(p).catch(() => say(`doors: ${k.slice(3)} does not press Start`)); }
    else { await p.evaluate(() => { window.__mark = true; window.__was = document.querySelector('[data-do=sound]').getAttribute('aria-label'); window.__was2 = document.querySelector('[data-do=check]').innerText; }); await p.locator(`[data-do=${k}]`).tap(); await TITLE_HAD[k](p).catch(() => say(`doors: ${k} does not do what it did`)); }
    await p.reload({ waitUntil: 'commit' }); await ready(p); await p.waitForTimeout(300);
  }
  const v = await p.evaluate(() => document.querySelector('.fr-ver-l').innerText); if (!/^\d+\.\d+\.\d+/.test(v)) say(`doors: the version reads "${v}"`); for (const e of p.errs) say(`doors: ${e}`); await p.context().close();
}
async function taps() {
  const p = await open(390, 844, 'mid', { order: 7 }); await p.waitForFunction(() => document.querySelector('.fr-ui.in')); const early = await p.evaluate(() => !window.__front.ready); await p.locator('[data-do=settings]').tap();
  await ready(p); await p.waitForTimeout(600); const n = await p.evaluate(() => document.querySelectorAll('.ui-scrim, .nv-scrim, .pm-scrim, [role=dialog]').length); await p.context().close(); if (!early) say('taps: the game was there before the buttons: nothing was proven'); if (!n) say('taps: a tap before the game was there was lost');
}
const t0 = Date.now(), J = (name, f) => ({ name, f }), jobs = [
  ...[[412, 915, 'new'], [412, 785, 'mid'], [390, 844, 'done'], [390, 664, 'new'], [375, 667, 'mid'], [360, 640, 'done'], [915, 412, 'new'], [844, 390, 'mid'], [667, 375, 'done']].map(([w, h, who], i) => J(`still ${w}x${h} ${who}`, () => still(w, h, who, i + 1))),
  ...[['map', 412, 785], ['satchel', 412, 785], ['settings', 412, 785], ['level', 412, 785], ['map', 844, 390], ['level', 844, 390]].map(([w, x, y]) => J(`back ${w} ${x}x${y}`, () => back(x, y, w))), J('taps', taps), J('row', row), J('letters', letters), J('blink 844x390 new', () => blink(844, 390, 'new')), J('blink 412x785 done', () => blink(412, 785, 'done')), J('first stage 412x785', () => first(412, 785)), J('first stage 844x390', () => first(844, 390)), J('notch', () => notch()), J('planted notch', async () => { if (!(await notch(true))) say('planted: a page deaf to the notch was not seen'); }), J('doors start story key', () => doors(['start', 'story', 'keySpace'])), J('doors map satchel refresh', () => doors(['map', 'satchel', 'refresh'])), J('doors howto settings sound check', () => doors(['howto', 'settings', 'sound', 'check', 'keyEnter'])),
  J('widths 320', () => widths(320, 356)), J('widths 357', () => widths(357, 393)), J('widths 394', () => widths(394, 430)),
  J('planted still', async () => { if (!(await still(390, 664, 'mid', 3, 'move'))) say('planted: a door that moved 3 px was not seen'); }), J('planted back', async () => { if (!(await back(412, 785, 'map', true))) say('planted: a door that came back 9 px off was not seen'); }), J('planted widths', async () => { if (!(await widths(360, 360, 1, true))) say('planted: a door over the edge was not seen'); }),
];
let count = 0; const only = process.env.ONLY;
const walk = async () => { while (jobs.length) { const { name, f } = jobs.shift(), t = Date.now(); if (only && !name.includes(only)) continue; let c; await Promise.race([f().catch((e) => say(`${name}: ${e.message.split('\n')[0]}`)), new Promise((r) => { c = setTimeout(() => { say(`${name}: not done in 45 s`); r(); }, 45000); })]); clearTimeout(c); count++; console.log(`  ${name}: ${((Date.now() - t) / 1000).toFixed(1)} s`); } };
await Promise.all([walk(), walk(), walk()]);
const how = `frontcheck: ${faults.length ? `FAIL: ${faults.length} faults` : 'PASS'} (${count} walks, ${Math.round((Date.now() - t0) / 1000)} s)`; console.log(how); process.exit(faults.length ? 1 : 0);
