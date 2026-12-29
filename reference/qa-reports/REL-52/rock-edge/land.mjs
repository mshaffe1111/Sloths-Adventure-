// edge.mjs <port> <name> : the rock's edge on the page, by a real finger. At known ends of rocks he comes down fast, a few px over the end, while the finger already pushes in; many tries a spot. How often is he inside the rock?
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/tools/perf/')('playwright'), [port, name] = process.argv.slice(2), OUT = '/tmp/claude-0/s/814435744300/scratchpad/edge';
const SPOTS = [['3-1', 1045, 8096, 1], ['4-1', 3836, 4600, -1], ['4-6', 7860, 5200, 1], ['5-1', 11720, 630, -1], ['5-3', 5128, 936, -1], ['6-1', 5998, 888, -1]].filter((q) => !process.env.ONLY || process.env.ONLY.split(',').includes(q[0]));
const b = await chromium.launch(); let all = 0, inn = 0; const rows = [];
for (const [W, H] of [[390, 844], [844, 390]]) for (const [id, x, y, side] of SPOTS) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await ctx.newPage(), errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 120)));
  await p.goto(`http://127.0.0.1:${port}/?lessons=off`); await p.evaluate(() => { localStorage.setItem('sloth_howto_seen', '1'); localStorage.setItem('sloth_coach_done', '1'); });
  await p.goto(`http://127.0.0.1:${port}/?lessons=off`); await p.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 120000 }); await p.waitForTimeout(1500); await p.evaluate((id) => window.__play(id), id);
  const E = `(typeof window.__engine === 'function' ? window.__engine() : window.__engine)`;
  await p.waitForFunction((id) => { const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine; return e?.currentStage?.config?.id === id && e.player?.grounded; }, id, { timeout: 120000 }); await p.waitForTimeout(2500);
  for (let i = 0; i < 6; i++) { const q = p.locator('.sp-skip, button:has-text("Let\'s go!"), button:has-text("Resume")').first(); if (await q.isVisible().catch(() => false)) await q.click().catch(() => {}); await p.waitForTimeout(250); }
  const cdp = await ctx.newCDPSession(p), T = (type, X, Y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: X, y: Y, id: 1 }] }); let n = 0, k = 0, shot = false;
  for (let at = -14; at <= 12; at += 2) for (const vx of [-150, 0]) {
    const X = W * 0.3, Y = H * 0.75; await T('touchStart', X, Y); for (const d of [14, 28, 44]) await T('touchMove', X - side * d, Y); 
    const r = await p.evaluate(([x, y, side, at, vx]) => new Promise((res) => { const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine, q = e.player; e.lives = 5; q.hp = q.maxHp; e.isPaused = false;
      const rock = e.platforms.find((o) => Math.abs((side < 0 ? o.x : o.x + o.width) - x) < 3 && Math.abs(o.y - y) < 3 && o.type === 'solid'); if (!rock) return res('no rock');
      Object.assign(q, { x: x - side * at, y: y - 60, vx: side * -vx * 1, vy: 900, grounded: false, climbing: false, invincibleTimer: 0, isDoubleJumping: true }); e.camera.x = q.x - e.camera.viewportWidth / 2; e.camera.y = q.y - e.camera.viewportHeight / 2; const t0 = performance.now(); let deep = -99;
      const f = () => { const d = side < 0 ? q.x - rock.x : rock.x + rock.width - q.x; if (q.y > rock.y + 40 && q.y - q.height < rock.y + rock.height - 12 && d > 4 && d < rock.width - 4 && !q.climbing && !q.swim) deep = Math.max(deep, d); if (deep > 12) return res('fell in'); if (q.grounded && Math.abs(q.y - rock.y) < 4) return res('in top'); performance.now() - t0 > 900 ? res('out') : requestAnimationFrame(f); }; f(); }), [x, y, side, at, vx]);
    k++; if (r.startsWith('in')) { n++; if (!shot) { shot = true; await p.screenshot({ path: `${OUT}/land-${name}-${id}-${W > H ? 'side' : 'up'}.png` }); } } else if (r === 'no rock') { console.log(id, 'no rock'); break; }
    if (!shot && k === 13) await p.screenshot({ path: `${OUT}/land-${name}-${id}-${W > H ? 'side' : 'up'}-out.png` }); await T('touchEnd'); await p.waitForTimeout(150);
  }
  all += k; inn += n; rows.push(`${id} ${W > H ? 'sideways' : 'upright'}: on the top ${n} of ${k}${errs.length ? ' ERR ' + errs[0] : ''}`); console.log(name, rows.at(-1)); await ctx.close();
}
await b.close(); console.log(`${name}: ${inn} of ${all}`);
