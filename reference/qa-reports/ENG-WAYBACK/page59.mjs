import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/')('playwright');
const [out, set, port] = process.argv.slice(2), F = set === 'easy' ? 50 : 0;
const b = await chromium.launch(); await Promise.all([['up', 390, 844], ['side', 844, 390]].map(async ([id, width, height]) => {
const page = await (await b.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })).newPage();
page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200))); await page.route(/script\.google\.com/, (r) => r.abort());
if (set === 'easy') await page.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch {} });
await page.goto(`http://127.0.0.1:${port}/?lessons=off&layout=0`, { timeout: 90000 }); await page.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 90000 }); await page.waitForTimeout(800);
await page.evaluate(() => window.__play('5-9', 1)); await page.waitForFunction(() => typeof window.__engine === 'function' && window.__engine()?.currentStage?.config?.id === '5-9', null, { timeout: 60000 }); await page.waitForTimeout(4000);
const put = (x, y) => page.evaluate(([x, y]) => Object.assign(window.__engine().player, { x, y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false }), [x, y]);
const key = async (k, ms) => { await page.keyboard.down(k); await page.waitForTimeout(ms); await page.keyboard.up(k); };
const at = () => page.evaluate(() => { const e = window.__engine(), p = e.player; return { x: Math.round(p.x), y: Math.round(p.y), hp: p.hp, g: p.grounded, t: e.easy ? 'easy' : 'normal', c: e.player.lives }; });
let hits = 0; for (let k = 0; k < 14 && !hits; k++) { await put(3122, 3739); await page.waitForTimeout(500); await page.keyboard.down('ArrowRight'); await page.keyboard.down('Space'); await page.waitForTimeout(240 + (k % 3) * 40); await page.keyboard.up('Space'); await page.waitForTimeout(660 - 240 - (k % 3) * 40 + (k % 5) * 25 - 50); await page.keyboard.down('Space'); await page.waitForTimeout(3800); await page.keyboard.up('Space'); await page.keyboard.up('ArrowRight'); const a = await at(); if (a.y > 4400 && a.x > 3730 && a.x < 4120) { hits++; console.log(id, 'by his own jump, try', k + 1, JSON.stringify(a)); } }
if (!hits) console.log(id, 'by his own jump: 0 of 14', JSON.stringify(await at()));
if (!hits) { await put(3860, 4476 + F); await page.waitForTimeout(1200); await page.screenshot({ path: `${out}/${set}-${id}-1.png` }); console.log(id, 'on the cliff', JSON.stringify(await at())); await key('ArrowRight', 700); await page.waitForTimeout(1500); }
console.log(id, 'then', JSON.stringify(await at())); await page.screenshot({ path: `${out}/${set}-${id}-2.png` });
let hi = 1e9; for (let k = 0; k < 24; k++) { const d = k % 2 ? 'ArrowRight' : 'ArrowLeft'; await page.keyboard.down(d); await page.keyboard.down('Space'); await page.waitForTimeout(300); await page.keyboard.up('Space'); await page.keyboard.down('Space'); await page.waitForTimeout(700); await page.keyboard.up('Space'); await page.keyboard.up(d); hi = Math.min(hi, await page.evaluate(() => { const p = window.__engine().player; return p.grounded ? p.y : 1e9; })); }
await page.waitForTimeout(8000); console.log(id, 'after 24 double flicks and 8 s', JSON.stringify(await at()), 'highest stand', Math.round(hi)); await page.screenshot({ path: `${out}/${set}-${id}-3.png` });
})); await b.close();
