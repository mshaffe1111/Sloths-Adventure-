import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/')('playwright');
const out = process.argv[2], easy = process.argv[3] === 'easy';
const b = await chromium.launch(); const page = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })).newPage();
page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200))); await page.route(/script\.google\.com/, (r) => r.abort());
if (easy) await page.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch {} });
await page.goto('http://127.0.0.1:5273/?lessons=off&layout=0', { timeout: 60000 }); await page.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 60000 }); await page.waitForTimeout(800);
await page.evaluate(() => window.__play('7-8', 1)); await page.waitForFunction(() => typeof window.__engine === 'function' && window.__engine()?.currentStage?.config?.id === '7-8', null, { timeout: 25000 }); await page.waitForTimeout(5500);
// (as a player stands there who has just come up storey 5: his friend still by the stone he pushed)
console.log(await page.evaluate(() => { const e = window.__engine(), w = e.pieces.find((q) => q.kind === 'ways'), r = w.rows[0], put = () => Object.assign(e.player, { x: 560, y: 4925, vx: 0, vy: 0, grounded: true });
  put(); w.respawn(e.pieceHost); const run = w.runs[0], from = r.stands.find((q) => q.id === 's5'); Object.assign(run, { at: 's5', doing: 'waits', x: from.x, y: from.floor }); run.stones.forEach((q, k) => { if (k < 6) q.good = true; }); run.shut = run.shut.map((_, k) => (k === 0 ? 1 : 0)); r.lifts.forEach((l, k) => { if (l.through.includes('s5')) run.liftY[k] = from.floor; }); r.treads.forEach((t, k) => { if (t.floor < 4955) Object.assign(run.treads[k], { done: false, heard: NaN, on: false }); }); put(); return JSON.stringify(run.liftY); }));
const at = () => page.evaluate(() => { const e = window.__engine(), p = e.player, s = e.pieces.find((q) => q.kind === 'ways').runs[0]; return `${Math.round(p.x)},${Math.round(p.y)} hp ${p.hp} friend ${s.at}/${s.doing}`; });
const key = async (k, ms) => { await page.keyboard.down(k); await page.waitForTimeout(ms); await page.keyboard.up(k); };
let n = 0; const shot = () => page.screenshot({ path: `${out}/${easy ? 'e' : 'n'}${++n}.png` });
await page.waitForTimeout(700); console.log('on the floor', await at()); await shot();
await key('ArrowRight', 1500); console.log('ran right', await at()); await shot();
await page.waitForTimeout(3500); console.log('waited', await at()); await shot();
await key('ArrowLeft', 900); await page.waitForTimeout(700); console.log('walked back', await at()); await shot();
let hi = 1e9; for (let k = 0; k < 14; k++) { const d = k % 4 < 2 ? 'ArrowRight' : 'ArrowLeft'; await page.keyboard.down(d); await page.keyboard.down('Space'); await page.waitForTimeout(300); await page.keyboard.up('Space'); await page.keyboard.down('Space'); await page.waitForTimeout(700); await page.keyboard.up('Space'); await page.keyboard.up(d); hi = Math.min(hi, await page.evaluate(() => window.__engine().player.y)); }
await page.waitForTimeout(800); console.log('after 14 double jumps', await at(), 'highest', Math.round(hi)); await shot();
await b.close();
