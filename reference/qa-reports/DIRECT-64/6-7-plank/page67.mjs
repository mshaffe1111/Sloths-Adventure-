import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/')('playwright');
const [out, set, X, Y, port] = process.argv.slice(2);
const b = await chromium.launch(); await Promise.all([['up', 390, 844], ['side', 844, 390]].map(async ([id, width, height]) => {
const page = await (await b.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })).newPage();
page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200))); await page.route(/script\.google\.com/, (r) => r.abort());
if (set === 'easy') await page.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch {} });
await page.goto(`http://127.0.0.1:${port}/?lessons=off&layout=0`, { timeout: 60000 }); await page.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 60000 }); await page.waitForTimeout(800);
await page.evaluate(() => window.__play('6-7', 1)); await page.waitForFunction(() => typeof window.__engine === 'function' && window.__engine()?.currentStage?.config?.id === '6-7', null, { timeout: 30000 }); await page.waitForTimeout(5000);
const put = (x, y) => page.evaluate(([x, y]) => Object.assign(window.__engine().player, { x, y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false }), [x, y]);
const key = async (k, ms) => { await page.keyboard.down(k); await page.waitForTimeout(ms); await page.keyboard.up(k); };
const at = () => page.evaluate(() => { const e = window.__engine(), p = e.player; return `${Math.round(p.x)},${Math.round(p.y)} hp ${p.hp} ${e.easy ? 'easy' : 'normal'}`; });
// (the four wheels, turned by him)
for (const w of await page.evaluate(() => window.__engine().currentStage.wheels.map((q) => [q.x, q.floor]))) { await put(w[0] + 90, w[1]); await key('ArrowLeft', 1500); await page.waitForTimeout(2500); }
console.log(id, 'wheels', await page.evaluate(() => window.__engine().moments.filter((m) => m.startsWith('wheel:')).join(' ')));
await page.waitForTimeout(6000); await put(+X, +Y); await page.waitForTimeout(1500); await page.screenshot({ path: `${out}/${set}-${id}-1.png` }); console.log(id, 'on the board', await at());
await key('ArrowRight', 450); await page.waitForTimeout(1200); console.log(id, 'walked right', await at()); await page.screenshot({ path: `${out}/${set}-${id}-2.png` });
let hi = 1e9; for (let k = 0; k < 24; k++) { const d = k % 2 ? 'ArrowRight' : 'ArrowLeft'; await page.keyboard.down(d); await page.keyboard.down('Space'); await page.waitForTimeout(300); await page.keyboard.up('Space'); await page.keyboard.down('Space'); await page.waitForTimeout(700); await page.keyboard.up('Space'); await page.keyboard.up(d); hi = Math.min(hi, await page.evaluate(() => { const p = window.__engine().player; return p.grounded ? p.y : 1e9; })); }
await key('ArrowDown', 1500); await page.waitForTimeout(20000); console.log(id, 'after 24 double flicks, a duck and 20 s of waiting', await at(), 'highest stand', hi); await page.screenshot({ path: `${out}/${set}-${id}-3.png` });
})); await b.close();
