// node lights.cjs <dev server port> <upright|sideways> <levels, 5-1,5-6..>: he is set down on floor after floor from the start to the door (by x; up a climb by height), and stays until the light DRAWN is the
// light his place ASKS for. Red: it is not within WAIT seconds. (READ-2's find, 12-23: 5-6's late light and 5-7's evening never came.)
const { chromium } = require('playwright'); const [port, how, levels] = process.argv.slice(2), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), WAIT = 9;
(async () => { const b = await chromium.launch(); let bad = 0;
for (const id of levels.split(',')) {
  const ctx = await b.newContext({ viewport: how === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort()); const p = await ctx.newPage();
  await p.goto(`http://127.0.0.1:${port}/?lessons=off&layout=0`, { timeout: 200000 });
  for (let i = 0; i < 600 && !(await p.evaluate(() => typeof window.__play === 'function').catch(() => false)); i++) await sleep(300);
  let ok = false; for (let k = 0; k < 10 && !ok; k++) { await p.evaluate((s) => window.__play(s, 1), id).catch(() => {}); await sleep(3500); ok = await p.evaluate((s) => window.__engine?.()?.currentStage?.config?.id === s, id).catch(() => false); }
  if (!ok) { console.log(`${id} ${how}: NOT BUILT`); bad++; continue; } await sleep(2000);
  const r = await p.evaluate(async (WAIT) => {
    const e = window.__engine(), st = e.currentStage, solid = e.platforms.filter((q) => q.type === 'solid' && q.width > 100), climb = st.exitTotemY < st.spawnY - 1500 && st.config.levelWidth < 6000;
    // (every place he is set: a floor each 350 px of height, or of x)
    const spots = []; if (climb) { for (let y = st.spawnY; y > st.exitTotemY; y -= 350) { const f = solid.slice().sort((a, c) => Math.abs(a.y - y) - Math.abs(c.y - y))[0]; spots.push([f.x + f.width / 2, f.y]); } }
    else for (let x = st.spawnX; x < st.exitTotemX; x += 350) { const f = solid.filter((q) => q.x <= x && q.x + q.width >= x).sort((a, c) => a.y - c.y)[0]; if (f) spots.push([x, f.y]); }
    const mix = (m) => { const w = {}; if (m) { w[m.a] = (w[m.a] ?? 0) + 1 - m.k; w[m.b] = (w[m.b] ?? 0) + m.k; } return w; }, off = (m, n) => { const a = mix(m), c = mix(n); return Math.max(...[...new Set([...Object.keys(a), ...Object.keys(c)])].map((k) => Math.abs((a[k] ?? 0) - (c[k] ?? 0)))); };
    const say = (m) => m && `${m.a}>${m.b} ${Math.round(m.k * 100)}%`, reds = [], moods = new Set(); let slow = 0, frames = 0; const t00 = performance.now(); e.isPaused = false;
    for (const [x, y] of spots) { const t0 = performance.now(); let n = 0, d, v;
      for (;;) { Object.assign(e.player, { x, y, vx: 0, vy: 0, grounded: true }); e.lives = 9; e.player.hp = e.player.maxHp; e.isPaused = false; await new Promise((q) => requestAnimationFrame(q)); n++; frames++; d = e.w5.lightDrawn; v = e.w5.lightView; const t = (performance.now() - t0) / 1000;
        if (n > 20 && off(d, v) < 0.03) { if (t > slow) slow = t; break; } if (t > WAIT) { reds.push(`at ${Math.round(x)},${Math.round(y)} asked ${say(v)}, drawn ${say(d)}`); break; } }
      if (v) { moods.add(v.a); if (v.k > 0.5) moods.add(v.b); } if (e.currentStage !== st) { reds.push('the stage ended'); break; } if (reds.length > 5) break; }
    return { spots: spots.length, moods: [...moods].join(' '), reds, slow: +slow.toFixed(1), fps: Math.round(frames / (performance.now() - t00) * 1000) }; }, WAIT);
  if (r.reds.length) bad++;
  console.log(`${r.reds.length ? 'RED ' : 'PASS'} ${id} ${how}: ${r.spots} places, lights ${r.moods}, slowest ${r.slow} s, ${r.fps} frames a second`); for (const q of r.reds) console.log('     ' + q); await ctx.close(); }
await b.close(); process.exit(bad ? 1 : 0); })();
