/**
 * THE TOUR OF THE MENUS: a picture of every menu, tab, page and pop-up, both ways up, on three saves, with what is wrong on each (MENUS, 1-1-2027).
 *   NODE_ENV=development VITE_STORE_BUILD=1 npx vite build --outDir <dist>      (a development build: it alone has __play, __win, __story)
 *   node tools/menus/tour.mjs <dist> <out> [new,w5,done] [up,side] [only these parts, comma-separated]
 * Saves: new (nothing kept), w5 (Worlds 1 to 4 and 5-1 to 5-4 done), done (every stage, find, scene, creature and medal).
 * Writes <out>/<save>-<way>/<nn>-<screen>.jpg (and -end: every box scrolled to its end) and <out>/<save>-<way>.json: for each screen its buttons, its faults and what moved as it opened.
 * LETTERING=ci: the letters as the build server's browser draws them, up to 4 % wider (clipcheck.mjs says why).
 * TOUR_ALONE=1: one page at a time, so that the opening times mean something (four at once share the machine), and the slowest are named. TOUR_NOTCH=1: with a notch.
 * TOUR_STRICT=1: exit 1 on any fault. TOUR_NO_PICTURES=1: judge only.
 * A fault: clipcheck's own judge (cut, overflow, small, here at 48 px), text under 14 px, a button with something lying on its middle, a row that goes on past the edge.
 */
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const [, , D, O, saves = 'new,w5,done', ways = 'up,side', only = ''] = process.argv;
const ONLY = only.split(',').filter(Boolean), PICS = !process.env.TOUR_NO_PICTURES;
const SIZE = { up: [412, 785], side: [844, 390] }, size = (w) => SIZE[w] ?? w.split('x').map(Number); // (or any size by its numbers: 360x640)
const src = fs.readFileSync(path.join(root, 'tools/perf/clipcheck.mjs'), 'utf8'), at = src.indexOf('\nfunction audit('), audit = src.slice(at + 1, src.indexOf('\n}\n', at) + 2);
const IDS = JSON.parse(execFileSync('npx', ['tsx', path.join(root, 'tools/perf/clipseed.ts')], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 26 }));
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html'; const f = path.join(D, u); if (!f.startsWith(D) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream', 'cache-control': 'max-age=3600' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${srv.address().port}`;

function seed({ kind, IDS }) {
  const L = localStorage; L.clear(); if (kind === 'new') return;
  for (const k of ['sloth_howto_seen', 'sloth_coach_done']) L.setItem(k, '1');
  L.setItem('sloth_difficulty', 'normal');
  const kinds = ['snake', 'boa', 'turtle', 'ocelot', 'jaguar']; let n = 0;
  for (let w = 1; w <= (kind === 'done' ? 10 : 5); w++) { for (let m = 1; m <= (kind === 'w5' && w === 5 ? 4 : 10); m++) { n++;
    const id = `${w}-${m}`, stars = kind === 'done' ? 3 : 1 + ((w * 7 + m * 3) % 3), ft = 30 + (n % 12), t = 80 + ((n * 41) % 230), ll = n % 3;
    L.setItem(`sloth_lvl_${id}`, JSON.stringify({ completed: true, stars, highScore: 3000 + n * 50, bestTime: t }));
    L.setItem(`sloth_play_${id}`, JSON.stringify({ v: 1, n: 1 + (n % 3), w: 1 + (n % 2), bt: t - 10, bs: stars, first: { t, ll, hl: ll + 1, fl: ft - (n % 5), ft, st: stars, k: 2 + (n % 6), kt: kinds[(w + m) % 5], ch: n % 4, fr: m === 6 ? 2 : 0, sw: n % 9, fd: [], md: [], d: 1793000000000 + n * 3600000 } })); }
    for (const k of ['w', 'm', 'n']) if (k === 'w' || kind === 'done' || w < 5) L.setItem(`sloth_story_${k}${w}`, '1'); }
  const part = (a) => (kind === 'done' ? a : a.slice(0, Math.ceil(a.length * 0.4)));
  L.setItem('sloth_finds', JSON.stringify({ v: 1, found: kind === 'done' ? IDS.finds : IDS.finds.filter((f) => /^w[1-4]_/.test(f)).filter((_, i) => i % 3) }));
  L.setItem('sloth_memories', JSON.stringify({ v: 1, seen: part(IDS.memories) }));
  const seen = part(IDS.creatures);
  L.setItem('sloth_badges', JSON.stringify({ v: 1, earned: Object.fromEntries(part(IDS.badges).map((b, i) => [b, 1793000000000 + i * 60000])), kills: Object.fromEntries(seen.map((s, i) => [s, 3 + i])), seen, counters: {}, quiet: [] }));
  if (kind === 'done') { L.setItem('sloth_secret_gate', '1'); L.setItem('sloth_thorn_heart', '1'); }
}
// what clipcheck's judge does not ask
function more() {
  const o = [], W = innerWidth, H = innerHeight, TAP = 'button, a[href], input:not([type=hidden]), select, textarea, [role=button], [role=slider]';
  const on = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.left < W && r.right > 0 && r.top < H && r.bottom > 0 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }); };
  // (the card that is really on top is the one a finger in the middle of the screen would touch, not the last one in the page's own order)
  const CARD = '.nv-scrim, .mf-scrim, .pm-scrim, .ui-scrim, .clr-scrim, .tr-screen, [role=dialog]', hit = document.elementFromPoint(W / 2, H / 2);
  const top = hit?.closest('.nv-scrim, .mf-scrim, .pm-scrim, .ui-scrim, .clr-scrim') ?? hit?.closest(CARD) ?? [...document.querySelectorAll(CARD)].filter(on).pop() ?? document.body;
  document.querySelector('[data-tour-top]')?.removeAttribute('data-tour-top'); top.setAttribute('data-tour-top', '');
  const word = (e) => (e.getAttribute('aria-label') || e.innerText || document.getElementById(e.getAttribute('aria-labelledby') ?? '')?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  const small = new Map();
  for (const e of top.querySelectorAll('*')) { if (e.closest('svg,script,style') || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || !on(e)) continue; const f = parseFloat(getComputedStyle(e).fontSize); if (f < 13.9) { const k = `${f}px .${[...e.classList].join('.') || e.tagName.toLowerCase()}`; if (!small.has(k)) small.set(k, word(e)); } }
  for (const [k, t] of small) o.push({ kind: 'tiny', sel: k, text: t, detail: 'under 14 px' });
  for (const e of top.querySelectorAll(TAP)) { if (!on(e)) continue; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 0 || y < 0 || x >= W || y >= H) continue; if ([...(function* () { for (let a = e.parentElement; a && a !== top; a = a.parentElement) yield a; })()].some((a) => { const c = getComputedStyle(a), q = a.getBoundingClientRect(); return /auto|scroll|hidden/.test(c.overflowY) && (y < q.top + 2 || y > q.bottom - 2) || /auto|scroll|hidden/.test(c.overflowX) && (x < q.left || x > q.right); })) continue; /* (only scrolled away) */ const h = document.elementFromPoint(x, y); if (h && !e.contains(h) && !h.contains(e)) o.push({ kind: 'covered', sel: `.${[...e.classList].join('.')}`, text: word(e), detail: `under ${h.tagName.toLowerCase()}.${String(h.className.baseVal ?? h.className).slice(0, 40)}` }); }
  for (const e of top.querySelectorAll('*')) { const c = getComputedStyle(e); if (/auto|scroll/.test(c.overflowX) && e.scrollWidth > e.clientWidth + 4 && on(e)) o.push({ kind: 'goes on sideways', sel: `.${[...e.classList].join('.')}`, text: '', detail: `${e.scrollWidth - e.clientWidth} px more, hidden at the right` }); }
  // (a badge or a corner's button lying on words: the eye found "60 NEW" on "How to Play" sideways, 1-1)
  const over = [...top.querySelectorAll('.pm-tile-badge, .mf-corner')].filter(on).map((e) => [e, e.getBoundingClientRect()]), walk = document.createTreeWalker(top, 4);
  for (let t; over.length && (t = walk.nextNode());) { const el = t.parentElement; if (!t.textContent.trim() || !on(el) || el.closest('.mf-title')) continue; const g = document.createRange(); g.selectNodeContents(t); for (const r of g.getClientRects()) for (const [e, q] of over) { if (e.contains(el)) continue; const w = Math.min(r.right, q.right) - Math.max(r.left, q.left), h = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top); let box = el.closest('.mf-page'); box = box && box.getBoundingClientRect(); /* (a line half scrolled away fades out at the top: that is not reading) */ if (box && el.closest('.mf-page').scrollTop > 6 && r.top < box.top + 20) continue; if (w > 3 && h > 3 && (!box || (r.bottom > box.top + 4 && r.top < box.bottom - 4))) o.push({ kind: 'lies on words', sel: `.${[...e.classList].join('.')}`, text: t.textContent.trim().slice(0, 40), detail: `${Math.round(w)}x${Math.round(h)} px` }); } }
  // (letters with a tail on a board whose box ends at the line: "Settings" read "Settinas", 1-1)
  const pen = document.createElement('canvas').getContext('2d');
  for (const e of top.querySelectorAll('.kit-plaque > span, .ui-btn, .pm-tile b, .mf-tab span, .st-row-t, h3')) { const c = getComputedStyle(e), t = e.textContent.trim(); if (!on(e) || c.overflowY === 'visible' || !/[gjpqyQ,]/.test(t) || e.children.length) continue; pen.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; const m = pen.measureText(t), L = parseFloat(c.lineHeight) || (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent), base = (L - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent, over = m.actualBoundingBoxDescent - (L - base) - parseFloat(c.paddingBottom); if (over > 0.4) o.push({ kind: 'tails cut', sel: `${e.parentElement.className.split(' ').slice(0, 2).join('.')} > ${e.tagName.toLowerCase()}`, text: t.slice(0, 40), detail: `${over.toFixed(1)} px` }); }
  const btns = [...top.querySelectorAll(TAP)].filter((e) => e.checkVisibility()).map((e) => word(e) + (e.disabled ? ' (off)' : ''));
  return { faults: o, buttons: btns, where: top.className || top.tagName };
}
const b = await chromium.launch(process.env.LETTERING === 'ci' ? { args: ['--font-render-hinting=full'] } : {});
const PARTS = ['title', 'settings', 'howto', 'map', 'satchel', 'start', 'story', 'pause', 'cards'], got = {};
// one part of one walk, in a page of its own: the parts do not lean on each other, so four run side by side
async function walk(save, way, which) {
  const [w, h] = size(way), dir = path.join(O, `${save}-${way}`), base0 = PARTS.indexOf(which) * 100; fs.mkdirSync(dir, { recursive: true });
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await c.newPage(); p.setDefaultTimeout(9000);
  // (TOUR_NOTCH=1: a phone with a notch and a bar at its foot, clipcheck's own numbers)
  const insets = !process.env.TOUR_NOTCH ? { top: 0, bottom: 0, left: 0, right: 0 } : h > w ? { top: 48, bottom: 34, left: 0, right: 0 } : { top: 0, bottom: 21, left: 48, right: 48 }; if (process.env.TOUR_NOTCH) await (await c.newCDPSession(p)).send('Emulation.setSafeAreaInsetsOverride', { insets });
  const list = []; let n = base0, first = true; const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
  await p.addInitScript(() => { window.__sh = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__sh.push({ t: e.startTime, v: e.value, who: e.sources.slice(0, 3).map((s) => (s.node?.className?.baseVal ?? s.node?.className ?? s.node?.nodeName ?? '?').toString().slice(0, 40)) }); }).observe({ type: 'layout-shift', buffered: true }); });
  const still = async (ms = 120) => { await p.waitForTimeout(ms); await p.waitForFunction(() => [...document.images].every((i) => i.complete || i.loading === 'lazy'), null, { timeout: 6000 }).catch(() => {}); await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 50))))); };
  const load = async () => { await p.goto(`${base}/?lessons=off`); if (first) { await p.evaluate(seed, { kind: save, IDS }); first = false; await p.goto(`${base}/?lessons=off`); } await p.locator(':is(.fr-play, .gx2-named .ttl-play)').waitFor({ timeout: 30000 }); await still(500); };
  let opened = null;
  // (press, and what it did: how long till something new stood there, and how far things jumped in the second after it)
  const press = async (q, nth = 0) => {
    const l = typeof q === 'string' ? p.locator(q).nth(nth) : q; await l.waitFor({ state: 'attached' });
    await l.evaluate((e) => { window.__sh.length = 0; const t0 = performance.now(); window.__op = { ms: null }; const m = new MutationObserver(() => { m.disconnect(); requestAnimationFrame(() => requestAnimationFrame(() => (window.__op.ms = Math.round(performance.now() - t0)))); }); m.observe(document.body, { subtree: true, childList: true, attributes: true }); e.click(); });
    await p.waitForTimeout(450); opened = await p.evaluate(() => ({ ms: window.__op?.ms ?? null, jump: +window.__sh.reduce((a, x) => a + x.v, 0).toFixed(3), who: [...new Set(window.__sh.flatMap((x) => x.who))].slice(0, 4) })).catch(() => null);
    await still(60);
  };
  const shot = async (name) => {
    await still(); const ask = async (tag) => {
      const m = await p.evaluate(more), /* (the card on top alone: what lies dimmed under it has its own turn) */ f = await p.evaluate(`(${audit})({ minTap: 48, insets: ${JSON.stringify(insets)}, scope: '[data-tour-top]' })`), file = `${String(n).padStart(3, '0')}-${name.replace(/[^\w]+/g, '-')}${tag}.jpg`;
      if (PICS) await p.screenshot({ path: path.join(dir, file), type: 'jpeg', quality: 80 }); return { file, faults: [...f.map(({ kind, sel, text, detail }) => ({ kind, sel, text, detail })), ...m.faults], buttons: m.buttons };
    };
    n++; const a = await ask(''); const ended = await p.evaluate(() => { let k = 0; for (const e of document.querySelectorAll('*')) { const s = getComputedStyle(e); if (/auto|scroll/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 4 && e.clientHeight > 40) { e.scrollTop = 1e6; k = Math.max(k, +(e.scrollHeight / e.clientHeight).toFixed(1)); } if (/auto|scroll/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 4) { e.scrollLeft = 1e6; k = Math.max(k, 1); } } return k; });
    let z = null; if (ended) { z = await ask('-end'); await p.evaluate(() => { for (const e of document.querySelectorAll('*')) if (e.scrollTop || e.scrollLeft) { e.scrollTop = 0; e.scrollLeft = 0; } }); }
    list.push({ name, file: a.file, end: z?.file, pages: ended || 1, opened, buttons: a.buttons, faults: [...new Map([...a.faults, ...(z?.faults ?? [])].map((x) => [`${x.kind}|${x.sel}|${x.text}`, x])).values()] }); opened = null;
  };
  // (the tabs by their names, on the old cards and on the one page; none at all is an error, not an empty tour)
  const TAB = '.mf-tab, .st-tab, .sh-tab', tabs = async () => { const a = await p.locator(TAB).evaluateAll((l) => l.map((e) => (e.innerText || e.getAttribute('aria-label')).trim())); if (!a.length) throw new Error('no tabs'); return a; }, tabBy = (t) => p.locator(TAB).filter({ hasText: t }).first();
  const esc = async () => { await p.keyboard.press('Escape'); await still(160); };
  const has = (q) => p.locator(q).count();
  const part = async (name, f) => { if (name !== which) return; try { await f(); } catch (e) { console.log(`${save} ${way} ${name}: MISSED ${String(e).split('\n')[0].slice(0, 160)}`); await p.screenshot({ path: path.join(dir, `MISSED-${name}.jpg`), type: 'jpeg', quality: 70 }).catch(() => {}); list.push({ name: `${name} MISSED`, missed: String(e).slice(0, 300), faults: [], buttons: [] }); } };

  await part('title', async () => { await load(); await shot('title'); });
  await part('settings', async () => { await load(); await press(':is(.fr-token, .ttl-token)[aria-label="Settings"]');
    for (const t of await tabs()) { await press(tabBy(t)); await shot(`settings ${t}`);
      if (t === 'Saves') { await press('.st-row:has-text("Save / Load") .st-btn'); await shot('save load'); const o = p.locator('.mf-save .mf-tab'); for (let i = 0; i < (await o.count()); i++) { const x = ((await o.nth(i).getAttribute('aria-label')) || (await o.nth(i).innerText())).trim(); if (/^(sound|game|saves|trophies|about)$/i.test(x)) continue; await press(o.nth(i)); await shot(`save load ${x}`); } await esc();
        await press('.st-row:has-text("New Game") .st-btn'); await shot('new game question'); if (await has('.nv-confirm-go')) { await press('.nv-confirm-go'); await shot('new game'); } await load(); await press(':is(.fr-token, .ttl-token)[aria-label="Settings"]'); }
      if (t === 'About') { await press('.ab-link', 0); await shot('about our story'); await esc(); await press('.ab-link', 1); await shot('about games'); await esc(); await press('.st-btn:has-text("New")'); await shot('whats new'); await esc(); } } });
  await part('howto', async () => { await load(); await press(':is([data-do="howto"], .ttl-leaf:has-text("How to Play"))');
    for (const [i, ch] of (await tabs()).entries()) { await press(tabBy(ch)); await shot(`howto ${ch}`); if (!(await has('.jr-tile'))) continue;
      const open = '.jr-tile:not(.locked)', shut = '.jr-tile.locked'; if (await has(open)) { await press(open); await shot(`howto ${ch} page`); const on = '.mf-foot .ui-btn-gold:not([disabled])'; for (let n = 2; n < 30 && (await has(on)); n++) { await press(on); await shot(`howto ${ch} page ${n}`); } await esc(); } if (i < 2 && (await has(shut))) { await press(shut); await shot(`howto ${ch} page to come`); await esc(); } } });
  await part('map', async () => { await load(); if (save === 'new') { await press(':is([data-do="map"], .ttl-leaf)', 0); if (await has('.mp-card')) { await shot('mode pick'); await press('.mp-row button', 1); } } else await press(':is([data-do="map"], .ttl-leaf)', 0);
    await p.locator('.wm-head').waitFor(); await shot('map here'); await press('.wm-name'); await shot('map worlds'); await esc();
    if (await has('.ttl-token[aria-label="Settings"]')) { await press(':is(.fr-token, .ttl-token)[aria-label="Settings"]'); await shot('map settings'); await esc(); }
    for (let i = 0; i < 12 && (await has('.wm-arrow[aria-label="Previous world"]:not([disabled])')); i++) await press('.wm-arrow[aria-label="Previous world"]');
    for (let i = 1; i < 12; i++) { await shot(`map world ${i}`); if (!(await has('.wm-arrow[aria-label="Next world"]:not([disabled])')) || (await has('.wm-arrow[aria-label="Next world"][data-locked]')) ) break; await press('.wm-arrow[aria-label="Next world"]'); } });
  await part('satchel', async () => { await load(); await press(':is([data-do="satchel"], .ttl-leaf-satchel)');
    for (const t of await tabs()) { await press(tabBy(t)); await shot(`satchel ${t}`);
      // (a long page shows one part at a time, and its row of boards turns to the others: every one of them is turned to)
      const boards = async (f) => { const q = '.mf-page .jump button', k = await has(q); if (!k) throw new Error(`${t}: no boards`); const at = await p.locator(q).evaluateAll((l) => l.findIndex((e) => e.getAttribute('aria-current'))); for (let i = 0; i < k; i++) { await press(q, i); const n = (await p.locator(q).nth(i).getAttribute('aria-label')).slice(0, 16); await shot(`satchel ${t} ${n}`); if (f) await f(n); } await press(q, at); };
      if (t === 'Finds') await boards(async (n) => { if (await has('.tr-find.open')) { await press('.tr-find.open'); await shot(`find ${n}`); await esc(); } });
      if (t === 'Scenes') { await boards(); await press('.sh-link'); await shot('satchel games'); await esc(); }
      if (t === 'Trophies') { await boards(); for (const q of ['.st-medal.got', '.st-medal:not(.got)']) if (await has(q)) { await press(q); await shot(q.includes('not') ? 'medal to earn' : 'medal earned'); await esc(); } }
      if (t === 'Creatures') { await boards(); await press('.mf-page .jump button', 0); const k = await has('.tr-card.sc-tap'); await press('.tr-card.sc-tap', 0); await shot('friend first'); await esc(); await press('.tr-card.sc-tap', k - 1); await shot('friend last'); await esc(); if (save !== 'new') { await press('.mf-page .jump button', 1); await press('.tr-card.sc-tap', 0); await shot('creature first'); await esc(); } }
      if (t === 'Journal') { const nx = '.jb-arrow[aria-label="Turn the page"]:not([disabled])', bk = '.jb-arrow[aria-label="Turn back a page"]:not([disabled])'; for (let i = 0; i < 40 && (await has(bk)); i++) await press(bk); await shot('journal first'); if (await has(nx)) { await press(nx); await shot('journal second'); } } } });
  await part('start', async () => { if (save !== 'new') return; await load(); await p.evaluate(() => ['sloth_howto_seen', 'sloth_difficulty'].forEach((k) => localStorage.removeItem(k))); await press(':is(.fr-play, .ttl-play)'); await shot('before you start 1'); for (const i of [1, 2]) { await press(TAB, i); await shot(`before you start ${i + 1}`); } await press('.mf-foot .ui-btn-gold'); await shot('mode pick at start'); });
  await part('story', async () => { await load(); await press(':is([data-do="story"], .ttl-leaf:has-text("Story"))'); await p.waitForTimeout(2500); await shot('story first'); for (let i = 0; i < 3; i++) { await press('.sp-next'); } await p.waitForTimeout(1500); await shot('story later'); });
  await part('pause', async () => { await load(); await p.evaluate(() => window.__play('1-3')); await p.waitForFunction(() => document.documentElement.dataset.hud === 'vine' && document.documentElement.dataset.hudCard !== '1', null, { timeout: 40000 }); await p.waitForTimeout(600); await esc(); await p.locator('.pm-card').waitFor(); await shot('pause'); await press('.pm-tile:has-text("Settings")'); for (const t of await tabs()) { if (!/Sound|Game|Saves|Trophies|About/.test(t)) continue; await press(p.locator('.mf-tab').filter({ hasText: t }).last()); await shot(`pause settings ${t}`); } await esc(); await press('.pm-tile:has-text("Satchel")'); await shot('pause satchel'); await esc(); await press('.pm-tile:has-text("Start Screen"), .pm-tile:has-text("World Map")'); await shot('leave question'); });
  await part('cards', async () => { await load(); const ev = (f, a) => p.evaluate(f, a);
    await ev(() => window.__story('5-10', 'boss_card')); await p.locator('.boss-card').waitFor(); await shot('guardian card');
    await ev((m) => window.__win('5-4', 3, m), IDS.badges.slice(0, 2)); await p.locator('.clr-card').first().waitFor(); await p.waitForTimeout(3500); await shot('stage cleared'); 
    await ev(() => window.__story('10-10', 'story_ending')); await p.locator('.ending-card').waitFor(); await p.waitForTimeout(900); await shot('the end');
    await ev(() => window.__play('1-3')); for (let k = 0; k < 14 && !(await has('.clr-card.lost')); k++) { await p.waitForTimeout(1600); await ev(() => window.__kill?.()); } await p.locator('.clr-card.lost').waitFor(); await shot('game over'); });
  (got[`${save}-${way}`] ??= { save, way, size: [w, h], errs: [], list: [] }).errs.push(...errs); got[`${save}-${way}`].list.push(...list); await c.close();
}
const jobs = PARTS.filter((x) => !ONLY.length || ONLY.includes(x)).flatMap((x) => saves.split(',').flatMap((s) => ways.split(',').map((w) => [s, w, x])).filter(([s]) => x !== 'start' || s === 'new'));
await Promise.all((process.env.TOUR_ALONE ? [0] : [0, 1, 2, 3]).map(async () => { for (let j; (j = jobs.shift());) { const t = Date.now(); await walk(...j); console.log(`${j.join(' ')}: ${Math.round((Date.now() - t) / 1000)} s`); } }));
for (const [k, v] of Object.entries(got)) { v.list.sort((a, b) => String(a.file).localeCompare(String(b.file))); fs.writeFileSync(path.join(O, `${k}${ONLY.length ? `-${ONLY.join('-')}` : ''}.json`), JSON.stringify(v, null, 1)); console.log(`${k}: ${v.list.length} screens, ${v.list.filter((x) => x.missed).length} missed, ${v.list.reduce((a, x) => a + x.faults.length, 0)} faults, ${v.errs.length} errors on the page`); }
await b.close(); srv.close();
// (TOUR_STRICT=1: a gate. Anything cut, covered, under 14 px or under 48 px is red, and so is a screen that could not be opened. The front page is judged by its own lane)
if (process.env.TOUR_STRICT) { const red = Object.entries(got).flatMap(([k, v]) => v.list.filter((x) => x.name !== 'title').flatMap((x) => [...(x.missed ? [`${k} ${x.missed.slice(0, 120)}`] : []), ...x.faults.map((f) => `${k} ${x.name}: ${f.kind} ${f.sel} "${f.text}" ${f.detail}`)])); for (const r of red) console.log(`RED ${r}`); console.log(`${Object.keys(got).length} walks: ${red.length ? `${red.length} RED` : 'green'}`); process.exitCode = red.length ? 1 : 0; }
if (process.env.TOUR_ALONE) for (const [k, v] of Object.entries(got)) { const o = v.list.filter((x) => x.opened?.ms != null && x.name !== 'title'), ms = o.map((x) => x.opened.ms).sort((a, b) => a - b); console.log(`${k}: ${o.length} openings, middle ${ms[ms.length >> 1]} ms, slowest: ${[...o].sort((a, b) => b.opened.ms - a.opened.ms).slice(0, 8).map((x) => `${x.name} ${x.opened.ms}`).join(', ')}; moved after opening: ${o.filter((x) => x.opened.jump > 0.01).map((x) => `${x.name} ${x.opened.jump} (${x.opened.who.join(', ')})`).join('; ') || 'nothing'}`); }
