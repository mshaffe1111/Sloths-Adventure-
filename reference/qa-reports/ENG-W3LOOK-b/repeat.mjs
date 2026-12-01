// ENG-W3LOOK-b: is the still-teach card said AGAIN later (shaft, sky lip)? Lessons ON, the first card TAPPED for real, then every later leg
const { chromium } = await import('/opt/node-tools/node_modules/playwright/index.mjs');
const b = await chromium.launch();
const E = "(typeof window.__engine === 'function' ? window.__engine() : window.__engine)";
const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
await ctx.addInitScript(() => { globalThis.__GEN2_DRAFT = '3-1'; });
await ctx.route(/\/src\/main\.tsx(\?.*)?$/, async (r) => { const resp = await r.fetch(); r.fulfill({ response: resp, body: `import "/tools/engine/draftBoot.ts";\n${await resp.text()}` }); });
const p = await ctx.newPage();
await p.goto('http://127.0.0.1:5199/'); await p.waitForTimeout(3500);
await p.evaluate(() => window.__play('3-1', 1)); await p.waitForTimeout(6000);
await p.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
const put = (x, y0, y1) => p.evaluate(([x, y0, y1, E]) => { const e = eval(E);
  const under = e.platforms.filter((q) => !q.broken && !q.decorative && q.type !== 'bouncy' && x >= q.x && x <= q.x + q.width && q.y >= y0 && q.y <= y1).sort((a, c) => a.y - c.y)[0];
  Object.assign(e.player, { x, y: under ? under.y : y0, vx: 0, vy: 0, grounded: !!under, invincibleTimer: 0 }); if (e.lives < 3) e.lives = 5; return !!under; }, [x, y0, y1, E]);
const read = () => p.evaluate((E) => { const e = eval(E); const r = window.__dotGuide(); const q = r.queue; const bub = document.querySelector('.dg-bub');
  const heard = [...q.heard.entries()].filter(([k]) => /still/.test(k)).map(([k, v]) => `${k.slice(0, 20)}:${v.n}`).join(';');
  return { hint: e.stageHint?.text?.slice(0, 28) ?? null, guideN: e.guideN, card: bub && getComputedStyle(bub).visibility === 'visible' ? bub.textContent.slice(3, 40) : null, heardStill: heard, hints: e.currentStage.proto.hints.map((h) => (h.shown ? 1 : 0)).join('') }; }, E);
await put(705, 322, 805); await p.waitForTimeout(3500);
console.log('at still-teach', JSON.stringify(await read()));
const bb = await p.evaluate(() => { const r = document.querySelector('.dg-bub')?.getBoundingClientRect(); return r ? [r.x + r.width / 2, r.y + r.height / 2] : null; });
if (bb) { await p.touchscreen.tap(bb[0], bb[1]); await p.waitForTimeout(800); }
console.log('after tap', JSON.stringify(await read()));
const legs = await p.evaluate((E) => eval(E).currentStage.gen2.tower.route.legs.map((g) => [Math.round(g.entry.x), Math.round(g.entry.y), Math.round(g.exit.x), Math.round(g.exit.y)]), E);
for (let i = 1; i < legs.length; i++) {
  const [x0, y0, x1, y1] = legs[i];
  const ok = await put(Math.round((x0 + x1) / 2), Math.min(y0, y1) - 40, Math.max(y0, y1) + 200);
  await p.waitForTimeout(1800);
  console.log('leg', i, legs[i].join(','), ok, JSON.stringify(await read()));
}
await b.close();
