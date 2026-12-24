/**
 * NO LEVEL'S NAME IS CUT ON THE MAP'S CARD (SCOUT-W7's find, 12-23: held upright on a 390 px phone 29 names ended in "...", all ten lairs' among them), on the real page and in the
 * real font: every level's name, and the ones still to come, laid on the card as it stands, at six sizes of phone.
 *   npx vite --port 5391 --host 127.0.0.1 --strictPort        (another window)
 *   node tools/perf/mapnames.mjs [port] [stills dir] [--table src/components/nav/mapNameWidths.json]
 * A line per size: names cut, names on two lines, the card's height (lowest to highest). Exit 1 on a name that is cut. `--table`: writes how wide each letter of the name's font is,
 * for the test that runs without a browser (mapNames.test.ts).
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const argv = process.argv.slice(2), ti = argv.indexOf('--table'), table = ti >= 0 ? argv.splice(ti, 2)[1] : '', [port = '5391', out = ''] = argv;
const { levels: LEVELS, worlds: WORLDS } = JSON.parse(execFileSync('npx', ['tsx', new URL('./mapnames.ts', import.meta.url).pathname], { encoding: 'utf8' }));
const SIZES = [['upright', 390, 844], ['upright', 360, 740], ['upright', 320, 640], ['sideways', 844, 390], ['sideways', 667, 375], ['sideways', 568, 320]];
const browser = await chromium.launch(); let bad = 0;
for (const [how, width, height] of SIZES) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), page = await ctx.newPage();
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await page.addInitScript(() => { for (let w = 1; w <= 10; w++) { for (let m = 1; m <= 10; m++) localStorage.setItem(`sloth_lvl_${w}-${m}`, JSON.stringify({ completed: true, stars: 2, highScore: 12340, bestTime: 143 })); for (const k of ['w', 'm', 'g', 'n']) localStorage.setItem(`sloth_story_${k}${w}`, '1'); } });
  await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 200000 });
  await page.waitForSelector('.ttl-leaf', { timeout: 200000 }); await page.waitForTimeout(1500);
  await page.locator('.ttl-leaf').first().evaluate((e) => e.click()); await page.waitForTimeout(900);
  if (await page.locator('.mp-card').count()) await page.locator('.mp-row button').nth(1).evaluate((e) => e.click());
  await page.waitForSelector('.wm-card', { timeout: 30000 }); await page.waitForTimeout(1500); await page.evaluate(() => document.fonts.ready);
  // (the stills first: the measuring writes over the card's own words, and React then no longer finds them)
  if (out) {
    fs.mkdirSync(out, { recursive: true });
    for (const id of ['1-10', '7-5', '4-3']) { while (Number((await page.locator('.wm-card-k span').innerText()).match(/(\d+)-/)?.[1]) !== Number(id.split('-')[0])) { const b = Number((await page.locator('.wm-card-k span').innerText()).match(/(\d+)-/)[1]) < Number(id.split('-')[0]) ? 'Next' : 'Previous'; await page.locator(`.wm-arrow[aria-label="${b} world"]`).evaluate((e) => e.click()); await page.waitForTimeout(700); } await page.locator('.map-node').nth(Number(id.split('-')[1]) - 1).evaluate((e) => { if (!e.classList.contains('sel')) e.click(); }); await page.waitForTimeout(900); await page.screenshot({ path: `${out}/${width}-${id}.png` });}
  }
  // (measured on a stage with a best time: the map opens on the next one to play, a hidden room, which has none)
  await page.locator('.map-node.done').first().evaluate((e) => { if (!e.classList.contains('sel')) e.click(); }); await page.waitForTimeout(700);
  const rows = await page.evaluate((levels) => {
    const card = document.querySelector('.wm-card'), n = card.querySelector('.wm-card-name'), k = card.querySelector('.wm-card-k span'), d = card.querySelector('.wm-card-desc'), keep = [n.textContent, k.textContent, d?.textContent], o = [];
    for (const l of levels) {
      card.querySelector('.map-card-crest')?.remove();
      if (l.lair) { const c = document.createElement('div'); c.className = 'map-card-crest'; c.style.cssText = 'width:50px;height:50px;border-radius:50%;background:#7a5'; card.prepend(c); }
      n.textContent = l.name; k.textContent = `Stage ${l.id} \u00b7 ${l.kind}`; if (d) d.textContent = l.goal;
      const line = parseFloat(getComputedStyle(n).lineHeight), r = n.getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(n);
      o.push({ id: l.id, name: l.name, cut: n.scrollWidth > n.clientWidth + 1 || n.scrollHeight > n.clientHeight + 3 || g.getBoundingClientRect().right > r.right + 1, lines: Math.round(r.height / line), h: Math.round(card.getBoundingClientRect().height), goal: l.goal, goalLines: d ? Math.round(d.getBoundingClientRect().height / parseFloat(getComputedStyle(d).lineHeight)) : 0, goalCut: d ? d.scrollHeight > d.clientHeight + 2 || d.scrollWidth > d.clientWidth + 1 : false });
    }
    card.querySelector('.map-card-crest')?.remove(); [n.textContent, k.textContent] = keep; if (d) d.textContent = keep[2];
    return o;
  }, LEVELS);
  // (and what stands beside Play never runs under it: the biggest best there could be)
  const under = await page.evaluate(() => { const c = document.querySelector('.wm-card'), p = c.querySelector('.wm-play').getBoundingClientRect(), m = [...c.querySelectorAll('.wm-card-meta > span:not(.map-cstars)')]; if (m[0]) m[0].textContent = 'Best 12:23'; if (m[1]) m[1].textContent = '1,234,000 pts'; return m.length < 2 ? 'no best shown' : m.filter((x) => { const r = x.getBoundingClientRect(); return r.right > p.left && r.bottom > p.top; }).map((x) => x.textContent).join(', '); });
  if (under) { bad++; console.log(`  ${how} ${width}: under Play: ${under}`); }
  const cut = rows.filter((r) => r.cut), two = rows.filter((r) => r.lines > 1), hs = rows.map((r) => r.h).sort((a, b) => a - b); bad += cut.length + rows.filter((r) => r.goalCut).length;
  console.log(`${how} ${width}x${height}: ${cut.length} of ${rows.length} names cut${cut.length ? ` (${cut.map((r) => r.id).join(' ')})` : ''}; ${two.length} on two lines${two.length ? ` (${two.map((r) => r.id).join(' ')})` : ''}, most ${Math.max(...rows.map((r) => r.lines))}; card ${hs[0]} to ${hs.at(-1)} px, middle ${hs[hs.length >> 1]}; goals cut ${rows.filter((r) => r.goalCut).length}, on ${[1, 2, 3, 4, 5, 6].map((k) => rows.filter((r) => r.goalLines === k).length).join('/')} lines (1/2/3/4/5/6)`);
  const long = rows.filter((r) => r.goalLines > 3); if (long.length) console.log(long.map((r) => `    ${r.goalLines} lines: ${r.id} "${r.goal}"`).join('\n'));
  const logs = await page.evaluate((names) => { const b = document.querySelector('.wm-name'), t = b.querySelector('.wm-plaque > span'), keep = t.textContent, o = []; for (const w of names) { b.style.setProperty('--n', w.length); t.textContent = w; const p = b.querySelector('.wm-plaque').getBoundingClientRect(), a = [...document.querySelectorAll('.wm-arrow')].map((x) => x.getBoundingClientRect()); o.push({ w, cut: t.scrollWidth > t.clientWidth + 1 || p.left < 0 || p.right > innerWidth || a.some((x) => x.width && x.right > p.left + 6 && x.left < p.right - 6), lines: Math.round(t.getBoundingClientRect().height / parseFloat(getComputedStyle(t).lineHeight)), px: Math.round(parseFloat(getComputedStyle(t).fontSize)) }); } t.textContent = keep; return o; }, WORLDS);
  const lc = logs.filter((l) => l.cut); bad += lc.length; console.log(`    worlds: ${lc.length} cut${lc.length ? ` (${lc.map((l) => l.w).join(', ')})` : ''}; ${logs.map((l) => `${l.w.split(' ')[0]} ${l.px}px${l.lines > 1 ? ` x${l.lines}` : ''}`).join(', ')}`);
  if (table && width === 390) { const w = await page.evaluate(() => { const c = document.createElement('canvas').getContext('2d'), f = getComputedStyle(document.querySelector('.wm-card-name')).fontFamily; c.font = `100px ${f}`; const o = {}; for (const ch of "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 '\u2019-.,!?&:") o[ch] = +(c.measureText(ch).width / 100).toFixed(4); return o; }); fs.writeFileSync(table, JSON.stringify(w)); }
  await ctx.close();
}
await browser.close(); process.exit(bad ? 1 : 0);
