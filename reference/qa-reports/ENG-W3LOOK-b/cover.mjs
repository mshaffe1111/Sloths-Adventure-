// ENG-W3LOOK-b: the first card left UP (untapped, as TAIL-31-a's stills), every leg's entry and middle, both ways: does the card ever cover Pokey (his box, 12 px over his head)?
const { chromium } = await import('/opt/node-tools/node_modules/playwright/index.mjs');
const b = await chromium.launch();
const E = "(typeof window.__engine === 'function' ? window.__engine() : window.__engine)";
for (const [tag, W, H] of [['upright', 412, 915], ['sideways', 915, 412]]) {
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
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
const cover = () => p.evaluate(() => { const v = window.__dotGuide().view; const bub = document.querySelector('.dg-bub'); if (!bub || getComputedStyle(bub).visibility !== 'visible') return 'no card';
  const r = bub.getBoundingClientRect(); const x0 = (v.px - v.camX) * v.zoom, x1 = (v.px + v.pw - v.camX) * v.zoom, y1 = (v.py - v.camY) * v.zoom, y0 = (v.py - v.ph - v.camY) * v.zoom - 12;
  const ox = Math.min(r.right, x1) - Math.max(r.left, x0), oy = Math.min(r.bottom, y1) - Math.max(r.top - 14, y0);
  return (ox > 0 && oy > 0 ? 'ON HIM ' : 'clear ') + [r.left, r.top - 14, r.right, r.bottom].map(Math.round).join(',') + ' him ' + [x0, y0, x1, y1].map(Math.round).join(','); });
let on = 0, n = 0;
const legs = await p.evaluate((E) => eval(E).currentStage.gen2.tower.route.legs.map((g) => [Math.round(g.entry.x), Math.round(g.entry.y), Math.round(g.exit.x), Math.round(g.exit.y)]), E);
for (let i = 1; i < legs.length; i++) {
  const [x0, y0, x1, y1] = legs[i];
  for (const x of [x0, Math.round((x0 + x1) / 2)]) {
    await put(x, Math.min(y0, y1) - 40, Math.max(y0, y1) + 200);
    await p.waitForTimeout(1200);
    const c = await cover(); if (c !== 'no card') n++; if (c.startsWith('ON')) on++;
    console.log(tag, 'leg', i, x, c);
  }
}
console.log(tag, 'COUNTS: card up at', n, 'spots; on him at', on);
await ctx.close();
}
await b.close();
