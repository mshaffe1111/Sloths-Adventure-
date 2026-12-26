/**
 * A THUMB PUT DOWN ON A CARD (dotCardHit.ts; DIRECT-63's find, 12-23), by real touch events on the real page, both ways up, both control styles, on every kind of card Dot's guide shows (the butler's never comes on this stage; it is a story card with another name on it):
 *   npx vite --port 5390 --host 127.0.0.1 --strictPort      (another window)
 *   node tools/qa/cardThumb.mjs [port] [stills dir] [upright|sideways] [screen|pad]      (about 7 minutes each; the four go side by side)
 * For each: a tap closes the card and he does nothing; a slide begun on it walks him while the thumb is held and lets go as it lifts, the card still up; a thumb that rests on it
 * first, then slides, walks him; and one whose card goes away under it walks him all the same. Then her Skip tips button, the spot a card has just left, and the tip for a slow phone.
 * Exit 1 when anything is red.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port = '5390', out = '', onlyShape, onlyStyle] = process.argv.slice(2), STAGE = '4-3', wait = (p, ms) => p.waitForTimeout(ms);
const CARDS = [['info', 'Dot'], ['teach', 'Dot'], ['must', 'Dot'], ['danger', 'Dot'], ['goal', 'Dot'], ['struggle', 'Dot'], ['journal', 'Dot'], ['story', 'Dot'], ['story', 'Pokey'], ['story', 'Petal']]; // (Flicker's is put away here: since World 6 a voice needs its speaker on the stage, speaker.ts speakerOn, and he is not on 4-3)
let red = 0, all = 0;
const say = (ok, what) => { all++; if (!ok) { red++; console.log('  RED ', what); } };
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
for (const [shape, width, height] of [['upright', 390, 844], ['sideways', 844, 390]]) for (const style of ['screen', 'pad']) {
  if ((onlyShape && shape !== onlyShape) || (onlyStyle && style !== onlyStyle)) continue;
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), page = await ctx.newPage();
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await page.addInitScript((s) => { localStorage.setItem('sloth_ctl_style', s); }, style);
  page.on('pageerror', (e) => { if (!/AudioParam/.test(e.message)) { red++; console.log('  page error', e.message.slice(0, 160)); } });
  await page.goto(`http://127.0.0.1:${port}/?lessons=off&layout=1`, { timeout: 200000 });
  await page.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 200000 });
  for (let k = 0; k < 8; k++) { await page.evaluate((s) => window.__play?.(s, 1), STAGE).catch(() => {}); await wait(page, 3500); if (await page.evaluate((s) => window.__engine?.()?.currentStage?.config?.id === s, STAGE).catch(() => false)) break; await page.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 200000 }); }
  await page.waitForFunction(() => window.__engine?.()?.player?.grounded && window.__dotGuide?.(), null, { timeout: 60000 }); await wait(page, 2500);
  // (a flat stretch to walk on, him at its left end each time)
  const spot = await page.evaluate(() => { const e = window.__engine(), f = e.platforms.filter((q) => q.type === 'solid' && q.width > 700).sort((a, b) => Math.abs(a.x - e.player.x) - Math.abs(b.x - e.player.x))[0]; return { x: Math.max(f.x + 150, Math.min(e.player.x, f.x + f.width - 560)), y: f.y }; });
  const cdp = await ctx.newCDPSession(page), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ id: 1, x, y }] });
  const hero = () => page.evaluate(() => { const e = window.__engine(), p = e.player; return { x: p.x, y: p.y, vx: p.vx, acts: !!(p.punching || p.kicking || e.atk), g: p.grounded, left: e.input.state.left, right: e.input.state.right }; });
  let n = 0;
  /** a card of this kind up, him still at the spot; and a point on it: one a thumb can steer from (on the pad's half, with the pad) */
  const card = async (kind, who, more = {}) => {
    await page.evaluate((s) => { const g = window.__dotGuide(), e = window.__engine(); g.queue.clear(() => true, g.clock, true); e.lives = 9; Object.assign(e.player, { x: s.x, y: s.y, vx: 0, vy: 0 }); }, spot); await wait(page, 700);
    const key = `test:${++n}`;
    await page.evaluate(([key, kind, who, more]) => { const g = window.__dotGuide(); g.setHelp('teach'); g.storyOn = true; g.queue.starts.length = 0; g.queue.heard.clear(); g.queue.push({ key, kind, who, text: `Card ${key.slice(5)}: we all have something to read, and a thumb has to land somewhere.`, source: 'engine', ms: 20000, waitMs: 60000, ...more }, g.clock); }, [key, kind, who, more]);
    // (the level has lines of its own: one that comes first is put away)
    for (let k = 0; ; k++) {
      if (await page.waitForFunction((k) => window.__dotGuide().queue.cur?.line.key === k && document.querySelector('.dg-bub.in'), key, { timeout: 6000, polling: 60 }).then(() => true, () => false)) break;
      const q = await page.evaluate((key) => { const g = window.__dotGuide(), e = window.__engine(), o = { cur: g.queue.cur?.line.key, waits: g.queue.waiting?.map((z) => z.line.key), clock: Math.round(g.clock), x: Math.round(e.player.x), y: Math.round(e.player.y), g: e.player.grounded, down: !!e.down, lives: e.lives, over: e.isGameOver }; g.queue.clear((l) => l.key !== key, g.clock, true); return o; }, key);
      if (k > 3) { console.log('  no card:', kind, who, JSON.stringify(q)); await page.screenshot({ path: `/tmp/nocard.png` }); throw new Error('no card'); }
    }
    await wait(page, 900);
    const at = await page.evaluate(([style]) => { const r = document.querySelector('.dg-bub.in').getBoundingClientRect(), all = []; for (let x = r.left + 6; x < r.right - 6; x += 8) for (let y = r.top + 6; y < r.bottom - 6; y += 8) if (document.elementFromPoint(x, y)?.closest('.dg-bub') && !document.elementFromPoint(x, y).closest('button') && x > 8 && x < innerWidth - 90 && (style !== 'pad' || (x < innerWidth / 2 && y > innerHeight * 0.16))) all.push([x, y]); return all[Math.floor(all.length / 2)] ?? null; }, [style]);
    return { key, at };
  };
  const up = (key) => page.evaluate((k) => window.__dotGuide().queue.cur?.line.key === k, key);
  const walks = async (what, x, y, ms = 700) => { const a = await hero(); for (const d of [14, 30, 48, 62]) { await touch('touchMove', x + d, y); await wait(page, 45); } await wait(page, ms); const b = await hero(); say(b.right && b.x - a.x > 60, `${what}: held, he goes ${Math.round(b.x - a.x)} px, right ${b.right}`); await touch('touchEnd'); await wait(page, 90); const c = await hero(); say(!c.right && !c.left, `${what}: lifted, he is let go`); return b; };
  let off = 0;
  for (const [kind, who] of CARDS) {
    const name = `${shape}, ${style}, ${kind} ${who}`;
    let c = await card(kind, who);
    if (!c.at) { off++; continue; }
    const [x, y] = c.at;
    if (out && kind === 'info') { fs.mkdirSync(out, { recursive: true }); await page.screenshot({ path: `${out}/${shape}-${style}.jpg`, type: 'jpeg', quality: 80 }); }
    // 1. a tap
    const a = await hero(); await touch('touchStart', x, y); await wait(page, 90); const m = await hero(); await touch('touchEnd'); await wait(page, 260); const b = await hero();
    say(!(await up(c.key)), `${name}: a tap closes it`); say(!m.acts && !b.acts && Math.abs(b.x - a.x) < 4 && Math.abs(b.y - a.y) < 4, `${name}: and he does nothing`);
    // 2. a slide begun on it
    c = await card(kind, who); if (c.at) { await touch('touchStart', ...c.at); await wait(page, 30); await walks(`${name}: a slide`, ...c.at); say(await up(c.key), `${name}: the card is still up after a slide`); }
    // 3. a thumb that rests first
    c = await card(kind, who); if (c.at) { await touch('touchStart', ...c.at); await wait(page, 900); await walks(`${name}: rested, then slid`, ...c.at); say(await up(c.key), `${name}: a rest closes nothing`); }
    // 4. the card goes away under the thumb
    c = await card(kind, who); if (c.at) { await touch('touchStart', ...c.at); await wait(page, 120); await page.evaluate(() => { const g = window.__dotGuide(); g.queue.clear(() => true, g.clock, true); }); await page.waitForFunction(() => !document.querySelector('.dg-bub'), null, { timeout: 5000 }).catch(() => {}); await walks(`${name}: the card gone under it`, ...c.at); }
  }
  if (style === 'screen') {
    // the spot a card has just left (the touch layer gives such a finger to the card)
    const c = await card('info', 'Dot');
    if (c.at) { await page.evaluate(() => { const b = document.querySelector('.dg-bub'); b.style.pointerEvents = 'none'; }); await touch('touchStart', ...c.at); await wait(page, 30); await walks(`${shape}: on the trail`, ...c.at); }
    // her Skip tips button: a press of any length is the button's, a slide off it is a thumb
    for (const how of ['press', 'long press', 'slide']) {
      // (offered once per phone: this phone has not had it yet)
      await page.evaluate(() => localStorage.removeItem('sloth_dot_skip_offered')); await card('teach', 'Dot'); await page.waitForSelector('.dg-skip:not(.unarmed)', { timeout: 9000 }).catch(() => {});
      const r = await page.evaluate(() => { const q = document.querySelector('.dg-skip')?.getBoundingClientRect(); return q && [q.left + q.width / 2, q.top + q.height / 2]; });
      if (!r) { say(false, `${shape}: no Skip button to press`); continue; }
      await touch('touchStart', ...r); await wait(page, how === 'long press' ? 800 : 80);
      if (how === 'slide') { await walks(`${shape}: a slide off Skip tips`, r[0], r[1]); say((await page.evaluate(() => window.__dotGuide().help)) === 'teach', `${shape}: a slide skips nothing`); } else { await touch('touchEnd'); await wait(page, 300); say((await page.evaluate(() => window.__dotGuide().help)) === 'quiet', `${shape}: a ${how} on Skip tips skips them`); }
    }
    // the tip for a slow phone: its words let a thumb through, its OK does not
    const s = await page.evaluate(async () => { const d = document.createElement('div'); d.className = 'tr-toast slow-tip'; d.innerHTML = '<div><div class="tr-toast-k">A tip</div><div class="tr-toast-d">Close other apps for smooth play, please.</div></div><button type="button" class="ui-pill-gold slow-tip-ok">OK</button>'; document.querySelector('.dg-root').parentElement.appendChild(d); await new Promise((r) => setTimeout(r, 900)); const w = d.querySelector('.tr-toast-d').getBoundingClientRect(), b = d.querySelector('button').getBoundingClientRect(), at = (r) => document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); const o = [!!at(w)?.closest('.slow-tip'), !!at(b)?.closest('.slow-tip-ok'), Math.round(b.height), Math.round(b.width)]; d.remove(); return o; });
    say(!s[0] && s[1], `${shape}: the slow phone's tip: its words take the thumb ${s[0]}, its OK takes a tap ${s[1]}`);
    say(s[2] >= 44 && s[3] >= 44, `${shape}: that OK is ${s[3]} x ${s[2]} px, a thumb needs 44`);
  }
  console.log(`${shape}, ${style}: ${CARDS.length - off} kinds of card${off ? ` (${off} stood where this style has no steering)` : ''}`);
  await ctx.close();
}
await browser.close();
console.log(red ? `${red} of ${all} RED` : `all ${all} green`); process.exit(red ? 1 : 0);
