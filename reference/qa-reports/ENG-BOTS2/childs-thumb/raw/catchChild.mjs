/** 8-3 on the real page, the whole game, two real thumbs (ENG-BOTS2): the hand of catchHand.ts in the page's own steps; `wider`: from the first "wider!" on he holds to his friend's side everywhere; `second`: a second flick so
 *  long after each throw (s)   PORT=n node tools/inspect/catchChild.mjs <out> <up|side> <normal|easy> [react=0.3] [wider=0] [second=0] [max=150] */
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), [out, how, set, ...rest] = process.argv.slice(2), num = (k, d) => { const q = rest.find((r) => r.startsWith(`${k}=`)); return q ? Number(q.split('=')[1]) : d; };
const REACT = num('react', 0.3), WIDER = num('wider', 0), SECOND = num('second', 0), MAX = num('max', 150), [w, h] = how === 'up' ? [390, 844] : [844, 390]; fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }); await ctx.route(/script\.google\.com/, (r) => r.abort());
await ctx.addInitScript(`window.__E=()=>typeof window.__engine==='function'?window.__engine():window.__engine;${set === 'easy' ? "localStorage.setItem('sloth_difficulty','easy');" : ''}`);
const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page); page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
await page.goto(`http://127.0.0.1:${process.env.PORT}/?lessons=off`, { timeout: 120000 }); await page.waitForFunction(() => !!window.__play, null, { timeout: 90000 }); await page.waitForTimeout(3000);
await page.evaluate(() => window.__play('8-3')); await page.waitForFunction(() => window.__E()?.pieces?.some((q) => q.kind === 'troop'), null, { timeout: 90000 }); await page.waitForTimeout(4000);
await page.evaluate(() => { window.__E().isPaused = true; });
const L = (d) => ({ x: w * 0.24 + d * 52, y: h * 0.82, id: 1 }), R = (dy) => ({ x: w * 0.78, y: h * 0.82 - dy, id: 2 }); let held = null, up = null;
const all = () => [...(held !== null ? [L(held)] : []), ...(up !== null ? [R(up)] : [])], send = (type, t) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: t });
const steer = async (d) => { if ((held ?? 0) === d) return; if (held !== null) { if (d) { held = d; await send('touchMove', all()); return; } const q = L(held); held = null; /* (the browser is told the one that lifts) */ await send('touchEnd', [q]); return; } held = 0; await send('touchStart', all()); held = d; await send('touchMove', all()); };
let lift = -1; const flick = async (k) => { if (up !== null) return; up = 0; await send('touchStart', all()); up = 24; await send('touchMove', all()); up = 58; await send('touchMove', all()); lift = k + 4; };
let id = '', since = 0, due = 0, was = false, told = false, last = -9, two = 0, side = 0, n = 0, shots = 0, wait = 0; const said = [], secondLog = [];
for (let k = 0; k < MAX * 30; k++) {
  const s = await page.evaluate((draw) => { const c = [...document.querySelectorAll('button')].find((q) => q.textContent.trim() === 'Close' && q.offsetParent); if (c) c.click(); const e = window.__E(); e.isPaused = true; e.update(1 / 30); if (draw) e.render();
    const T = e.pieces.find((q) => q.kind === 'troop'), B = e.pieces.find((q) => q.kind === 'babies'), p = e.player, rows = T.row.monkeys, m = T.by >= 0 ? rows[T.by] : null, on = m ? (m.to ?? [1]).map((q) => T.by + q).filter((q) => q < rows.length && !rows[q].back) : [], his = ['throws', 'climb', 'slows'].includes(B.part), l = [...T.log].reverse().find((q) => q.what === 'down' || q.what === 'wins');
    const got = l ? rows.findIndex((q, i) => i > l.who && q.sits && Math.abs(p.y - q.y) < 30) : -1, next = rows.filter((q, i) => q.first && i > got && q.y < p.y && q.y > p.y - 420).sort((x, y) => Math.abs(x.x - p.x) - Math.abs(y.x - p.x))[0];
    return { t: e.gameTime, x: p.x, y: p.y, g: !!p.grounded, by: T.by, fly: !!T.fly, cue: T.cue, back: !!m?.back, chain: !!m?.chain, dx: on.length && m ? rows[on[0]].x - m.x : 0, his, asks: B.asks, open: B.open, bp: B.part, caught: B.caught, count: B.row.count, bl: B.log.length, tl: T.log.length, cat: T.log.filter((q) => ['catch', 'joins', 'pale', 'heave'].includes(q.what)).length, thr: T.log.filter((q) => q.what === 'throw').length, tells: !!T.tells, wd: (T.row.words ?? []).some((q) => q.at === T.by && /wider/i.test(q.text)), to: next ? next.x : B.part === 'wait' ? B.row.x : 1e9, exit: !!e.exitTotemReached, waits: T.holdsHim() === false, hearts: e.statHeartsLost, bad: T.log.filter((q) => q.what === 'set' || q.what === 'miss').map((q) => `${q.what} ${q.who + 1}`) }; }, k % 6 === 0);
  const now = k / 30; if (s.exit) { console.log('AT THE DOOR', now.toFixed(0)); break; }
  for (; n < s.bad.length; n++) { said.push(`${now.toFixed(1)} ${s.bad[n]}`); if (/set/.test(s.bad[n])) wait = k + 12; }
  if (lift >= 0 && k >= lift) { lift = -1; const q = R(up); up = null; await send('touchEnd', [q]); }
  const key = s.his ? `b${s.bl}` : s.by >= 0 ? `m${s.cat}` : ''; if (key !== id) { id = key; since = now; due = 0; was = false; if (WIDER && s.by >= 0 && shots < 8 && Math.abs(s.dx) > 300) await page.screenshot({ path: path.join(out, `${how}-${shots++}-by-${s.by + 1}.png`) }); }
  if (s.by >= 0 && now - since > 12 && now - since < 15 && k % 5 === 0) console.log(`HANGS LONG at ${s.by + 1}, ${(now - since).toFixed(1)} s: cue ${s.cue} due ${due.toFixed(1)} was ${was} up ${up} held ${held} throws ${s.thr}`);
  if (process.env.DBG && now > Number(process.env.DBG) && k % 10 === 0) console.log(now.toFixed(1), await page.evaluate(() => { const e = window.__E(), p = e.player, T = e.pieces.find((q) => q.kind === 'troop'); return `x ${Math.round(p.x)} y ${Math.round(p.y)} vx ${Math.round(p.vx)} gr ${p.grounded} hang ${p.hanging} fly ${!!T.fly} holds ${e.pieces.filter((q) => q.holdsHim?.()).map((q) => q.kind)} input ${JSON.stringify(e.input.state).slice(0, 150)} host ${e.pieceHost?.steer} ${JSON.stringify(e.pieceHost?.held ?? null)}`; }), `to ${Math.round(s.to)} held ${held} up ${up} id ${id}`);
  told ||= s.tells || s.wd; let d = 0, press = false;
  if (k < wait) { await steer(0); continue; }
  if (id) {
    const asks = s.his ? s.asks : s.cue; if (asks && !was && !due) due = now + REACT + 0.07; was = asks;
    if (s.his && s.caught === s.count - 1 && now - since > 1 && !due) due = now;
    d = s.his ? (s.open >= 2 && s.bp === 'throws' ? 1 : 0) : WIDER && told && !s.chain && !s.back && now - since > 0.25 ? (side = s.dx < 0 ? -1 : 1) : now - since > 2.2 && !asks && !s.back && !s.chain ? 1 : 0;
    if (due && now >= due) { press = true; due = 0; was = true; last = now; two = SECOND ? now + SECOND : 0; }
    else if (two && now >= two) { two = 0; press = true; secondLog.push(`${s.by + 1}`); }
  } else if (s.fly) d = WIDER && told ? side : 0; else if (s.g) { side = 0; two = 0; d = s.x < s.to - 10 ? 1 : s.x > s.to + 10 ? -1 : 0; }
  await steer(d); if (press) await flick(k);
  if (k % 900 === 899) console.log(how, set, `${now.toFixed(0)} s, x ${Math.round(s.x)}, held by ${s.by + 1}, falls: ${said.join(', ') || 'none'}`);
}
console.log(how, set, `react ${REACT}, ${WIDER ? 'holds wide everywhere' : 'as he is asked'}${SECOND ? `, a second flick ${SECOND} s after each` : ''}: falls ${said.join(', ') || 'none'}${SECOND ? `; second flicks while held by ${secondLog.join(' ')}` : ''}`); await b.close();
