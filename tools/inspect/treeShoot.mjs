/**
 * THE NIGHT TREE ON THE REAL PAGE, one step at a time, both ways up (8-8; ENG-W6LIGHTS): TOY=night-tree npx vite -c tools/testlink/vite.testlink.config.ts --port 5214, then
 *   node tools/inspect/treeShoot.mjs <out dir> [w88|quiet|light7|first] [seconds] [easy]      LOWEST=1 adds the lowest phone; EVERY=n a still every n steps besides those of the moments; DPR=1|2; ONLY=upright
 * The hand is treeHand.ts, by the page's own input. A still at each first moment (over, rolled, tucked, full, yawn, log, his). Fails on a page error, a tree not whole in the picture, or him under 40 px.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, what = 'w88', secs = '60', easy] = process.argv.slice(2), every = Number(process.env.EVERY || 0);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch(); let bad = 0;
await Promise.all([['upright', 390, 844], ['sideways', 844, 390], ['lowest', 782, 288]].filter(([n]) => (process.env.ONLY ? process.env.ONLY === n : n !== 'lowest' || process.env.LOWEST)).map(async ([name, width, height]) => {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: Number(process.env.DPR || 1), isMobile: true, hasTouch: true }), page = await ctx.newPage(), errors = []; let n = 0;
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 300)));
  const shot = async (say) => { await page.evaluate(() => window.__toy.engine().render()); await page.screenshot({ path: path.join(out, `${name}-${String(n++).padStart(3, '0')}-${say}.png`) }); };
  try {
    await page.goto(`http://127.0.0.1:${process.env.PORT || 5214}/`, { timeout: 180000 });
    const up = () => page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 180000 });
    await up();
    if (easy) { await page.tap('.ft-chip'); await page.getByText('Normal').tap(); await up(); }
    if (what !== 'w88') { await page.tap('.ft-chip'); await page.locator('.ft-pick > button').nth(['w88', 'quiet', 'crown', 'light7', 'nest', 'first'].indexOf(what)).tap(); await up(); }
    await page.waitForTimeout(400);
    const view = await page.evaluate(async () => {
      const m = await import('/tools/inspect/treeHand.ts'), e = window.__toy.engine(), i = e.input, P = e.pieces.find((q) => q.kind === 'nightTree'); e.isPaused = true;
      const hand = new m.TreeHand(P, 6), s = (window.__s = { e, P, held: false, step(q = {}) { i.triggerTouchMove(q.left ? 'left' : q.right ? 'right' : 'none'); if (q.press) { i.triggerTouchUp(0); s.held = true; } else if (s.held && !q.jump) { i.releaseTouchUp(); s.held = false; } e.update(1 / 30); },
        go(k, seen) { for (let f = 0; f < k; f++) { const l = P.log.length; s.step(hand.pad(e.player)); for (const x of P.log.slice(l)) if (!seen.includes(x.what)) return { what: x.what, f: f + 1 }; for (const [w, is] of [['peeks', P.tree.beasts.some((b) => b.peek > 0 && b.peek < 0.4)], ['petal', P.petals.some((q) => q.from && !q.it.collected)], ['great-tree', !P.tree.r.next && P.log.some((x) => x.what === 'night')]]) if (is && !seen.includes(w)) return { what: w, f: f + 1 }; } return { what: null, f: k }; } });
      s.look = () => { const b = P.oneScreen, c = e.camera; return { zoom: e.zoom, whole: c.x <= b.x0 + 1 && c.x + c.viewportWidth >= b.x1 - 1 && c.y <= b.y0 + 1 && c.y + c.viewportHeight >= b.y1 - 1 }; }; return s.look();
    });
    const tall = Math.round(89 * view.zoom); if (!view.whole || tall < 40) { bad++; console.log(`${name}: he is ${tall} px, the tree ${view.whole ? 'whole' : 'NOT WHOLE'}`); }
    await shot('first');
    const seen = []; let left = Number(secs) * 30, since = 0;
    while (left > 0) { const k = Math.min(left, every || left, 90), g = await page.evaluate(([k, seen]) => window.__s.go(k, seen), [k, seen]); left -= g.f; since += g.f; if (g.what) { seen.push(g.what); await page.evaluate(() => { for (let q = 0; q < 3; q++) window.__s.step(); }); await shot(g.what); if (g.what === 'great-tree') { const v = await page.evaluate(() => window.__s.look()), t = Math.round(89 * v.zoom); console.log(`${name}: the great tree: he is ${t} px, ${v.whole ? 'whole' : 'NOT WHOLE'}`); if (!v.whole || t < 40) bad++; } } else if (every && since >= every) { since = 0; await shot('play'); } }
    const log = await page.evaluate(() => { const o = {}; for (const e of window.__s.P.log) o[e.what] = (o[e.what] || 0) + 1; return JSON.stringify(o); });
    console.log(`${name}: ${what}${easy ? ' easy' : ''}, he is ${tall} px, ${secs} s: ${log}`);
  } catch (e) { bad++; await shot('STUCK').catch(() => {}); console.log(`${name}: ${e.message.slice(0, 400)}`); }
  if (errors.length) { bad++; console.log(name, errors.slice(0, 3)); }
  await ctx.close();
}));
await browser.close(); process.exit(bad ? 1 : 0);
