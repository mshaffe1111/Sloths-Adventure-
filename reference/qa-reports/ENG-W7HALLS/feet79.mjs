import { createRequire } from 'node:module';
import fs from 'node:fs';
const E = 0; const { chromium } = createRequire('/home/user/Sloths-Adventure-/package.json')('playwright');
const S = '/tmp/claude-0/s/017655336675/scratchpad/app79h/'; fs.mkdirSync(S, { recursive: true });
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
await Promise.all([['up', 390, 844], ['side', 844, 390], ['small', 667, 375]].filter((q) => !process.argv[2] || process.argv[2].includes(q[0])).map(async ([n, W, H]) => {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), page = await ctx.newPage(); page.on('crash', () => console.log(n, 'CRASH')); page.on('close', () => console.log(n, 'closed')); page.on('pageerror', (e) => console.log(n, 'PAGEERROR', e.message.slice(0, 300)));
  await page.addInitScript(() => { window.ENG = () => (typeof window.__engine === 'function' ? window.__engine() : window.__engine); });
  await page.goto('http://127.0.0.1:5260/?fixture=brow');
  await page.waitForFunction(() => window.ENG?.()?.pieces?.some((q) => q.kind === 'hall') && window.ENG().player.grounded, null, { timeout: 60000 });
  await page.evaluate(async () => {
    const M = await import('/src/game/hall.ts'), B = await import('/src/game/brow.ts');
    const down = {}, key = (k, on) => { if (!!down[k] === on) return; down[k] = on; window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { key: k, code: k === ' ' ? 'Space' : k, bubbles: true })); };
    let hopAt = 0; window.__hist = [];
    const go = (d) => { key('ArrowRight', d > 0); key('ArrowLeft', d < 0); }; const hop = () => { if (performance.now() > hopAt) { hopAt = performance.now() + 700; key(' ', true); setTimeout(() => key(' ', false), 330); } };
    window.__m=[]; (function f(){ const e=window.ENG(), h=e?.pieces?.find((q)=>q.kind==='hall'); if(h?.inBrow){ const q=h.brow.run, z=e.zoom, p=e.player; const t=e.gameTime; if(!window.__m.length||window.__m.at(-1)[0]!==t) window.__m.push([t,q.n,q.rest,e.frameWide,(p.y-e.camera.y)*z,z,(h.brow.at.y+B.FLOOR-e.camera.y)*z,p.h??p.height??0]); } requestAnimationFrame(f); })(); window.__iv = setInterval(() => {
      const e = window.ENG(), h = e.pieces.find((q) => q.kind === 'hall'); if (!h) return;
      if (h.inBrow) { const q = h.brow.run, b0 = h.brow, x = e.player.x - b0.at.x; if (q.done) return go(0);
        const side = q.three.reduce((a, z) => a + Math.sign(z.x - x), 0) > 0 ? 1 : -1, t = q.part?.t ?? 0, w = B.breathOf(q), aim = !q.part || t < w - 0.7 ? 0 : q.y > q.n * B.BROW.notch + 6 ? B.levelAt(q.n, side, B.gripAt(q)) : B.levelAt(q.n, -B.PARTS[q.n][1]); return go(Math.abs(aim - x) < 12 ? 0 : aim - x); }
      const r = h.rows[h.now], s = h.runs[h.now]; if (!s) return; const x = e.player.x - r.x, w = M.wayOut(r, s.pieces, s.g, x), c = w?.next ?? null, on = M.hisPiece(r, s, x);
      if (s.ride) return go(0);
      if (r.stair && s.g === r.floors - 1 && w?.rides) return go(1); if (c === null) { const d = r.out[0]; if (e.player.grounded && x > 0 && x < M.wide(r) && M.wayAt(r, s, x + d * 34) === null) hop(); return go(d); }
      const mid = M.left(c) + M.HALL.piece / 2, here = on !== null && on.c === c;
      if (false && here && s.three.every((z) => Math.abs(z.x - x) < 130) && performance.now() > hopAt) { hopAt = performance.now() + 1500; key(' ', true); setTimeout(() => key(' ', false), 200); }
      go(Math.abs(mid + 30 - x) < 14 || (here && s.three.every((z) => Math.abs(z.x - x) < 130)) ? 0 : mid + 30 - x);
    }, 16);
  });
  const t0 = Date.now(); let k = 0, last = -1, end = 0;
  while (Date.now() - t0 < 200000) {
    const q = await page.evaluate(() => { const e = window.ENG(), h = e.pieces.find((q) => q.kind === 'hall'); return { t: e.gameTime, now: h?.inBrow ? 9 : h?.now, over: e.isGameOver || e.isVictory || e.over, done: h?.brow?.run.done ?? 0, text: [...document.querySelectorAll('#root *')].filter((q) => q.children.length === 0 && q.textContent.trim()).map((q) => q.textContent.trim()).join(' | ').slice(0, 160) }; });
    if (q.now !== last) { console.log(n, q.t.toFixed(1), 'hall', q.now, q.text); last = q.now; }
    if ((await page.evaluate(()=>{const q=window.ENG()?.pieces?.find((q)=>q.kind==='hall')?.brow?.run; return q&&q.rest>0&&!q.done;}))) await page.screenshot({ path: `${S}${n}-${String(k).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 80 }); k++;
    if (q.done && !end) { end = Date.now(); console.log(n, 'whole at', q.t); }
    if (end && Date.now() - end > 1000) { console.log(n, 'after the end:', q.text); break; }
    await page.waitForTimeout(60);
  }
  fs.writeFileSync(S+n+'.json', JSON.stringify(await page.evaluate(()=>window.__m)));
}));
await b.close();
