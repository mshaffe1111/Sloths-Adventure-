// the halls' pieces read while they ride with all four on them (floorsee.page.js look at the live place): node ride.cjs <dir> <port> <up|side> <stage> ...
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const fs = require('fs');
(async () => {
  const [dir, port, way, ...stages] = process.argv.slice(2), S = '/tmp/claude-0/s/193650173721/scratchpad', v = spawn('npx', ['vite', '--port', port, '--host', '127.0.0.1', '--strictPort'], { cwd: dir, stdio: 'ignore', detached: true });
  const sl = (m) => new Promise((r) => setTimeout(r, m));
  for (let i = 0; i < 100; i++) { try { if ((await fetch(`http://127.0.0.1:${port}/`)).ok) break; } catch {} await sl(300); }
  const b = await chromium.launch({ args: ['--disable-accelerated-2d-canvas'] });
  try { for (const stage of stages) {
    const c = await b.newContext({ viewport: way === 'up' ? { width: 400, height: 880 } : { width: 880, height: 400 }, isMobile: true, hasTouch: true }), p = await c.newPage(); await p.route(/script\.google\.com/, (r) => r.abort());
    const T = Date.UTC(2026, 9, 30, 12); await p.clock.install({ time: T }); await p.clock.pauseAt(T + 1000);
    await p.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
    for (let i = 0; i < 200 && !(await p.evaluate(() => typeof window.__play === 'function')); i++) { await p.clock.runFor(200); await sl(250); }
    for (let i = 0; i < 6; i++) { await p.clock.runFor(500); await sl(150); }
    for (let k = 0; k < 5; k++) { if ((await p.evaluate(() => (typeof window.__engine === 'function' ? window.__engine()?.currentStage?.config?.id : null)).catch(() => null)) === stage) break; await p.evaluate((q) => window.__play(q), stage); for (let i = 0; i < 12; i++) { await p.clock.runFor(250); await sl(250); } }
    await p.evaluate(async () => { window.__restFrame = (await import('/src/game/cameraFollow.ts')).restFrame; window.__StillTiles = (await import('/src/game/stillTiles.ts')).StillTiles; });
    await p.addScriptTag({ path: dir + '/tools/perf/floorsee.page.js' });
    const pieces = await p.evaluate(() => window.__engine().platforms.filter((q) => q.art === 'kit' && q.width === 190 && q.height === 50 && !q.broken).map((q) => [q.id, q.x, q.y]));
    // (he walks in by the door himself: the three follow only one who walks)
    const key = await p.evaluate((q) => { const g = window.__engine(); return q[0][1] + 95 > g.player.x ? 'ArrowRight' : 'ArrowLeft'; }, pieces);
    await p.keyboard.down(key);
    let last = new Map(pieces.map(([i, , y]) => [i, y])), reads = 0, low = 9, moved = 0, held = true, sayN = 0;
    for (let i = 0; i < 260; i++) {
      await p.clock.runFor(100);
      const now = await p.evaluate(() => { const g = window.__engine(), q = g.platforms.find((z) => z.id === g.standingOnId); return { id: g.standingOnId, x: g.player.x, y: g.player.y, px: q?.x, w: q?.width, vy: q ? q.y : 0, ps: g.platforms.filter((z) => z.art === 'kit' && z.width === 190 && z.height === 50 && !z.broken).map((z) => [z.id, z.x, z.y]) }; });
      const mine = last.has(now.id), mid = mine && Math.abs(now.x - now.px - now.w / 2) < 60;
      if (held && mid) { await p.keyboard.up(key); held = false; sayN = i; }
      if (!held && (i - sayN) % 35 === 30) await p.keyboard.down("Space"); if (!held && (i - sayN) % 35 === 32) await p.keyboard.up("Space");
      for (const [id, x, y] of now.ps) if (last.has(id) && Math.abs(last.get(id) - y) > 2) {
        moved++;
        if (moved % 2) {
          const r = await p.evaluate(([id, x, y]) => window.__floorsee.look({ i: 0, id, x0: x + 3, x1: x + 187, y, px: x, w: 190, h: 50, type: 'solid', art: 'kit', listed: false, shut: false }, true), [id, x, y]);
          reads++; const s = r.seen + r.loose; low = Math.min(low, s); console.log(stage, way, `piece ${id} y ${Math.round(y)} on it ${now.id === id}: ${s.toFixed(2)} ${r.under[0]}`);
          if (reads <= 6) { const u = await p.evaluate(() => { const g = window.__engine(); g.render(); return g.canvas.toDataURL('image/jpeg', 0.88); }); fs.writeFileSync(`${S}/fs/ride-${stage}-${way}-${reads}.jpg`, Buffer.from(u.split(',')[1], 'base64')); }
        }
      }
      for (const [id, , y] of now.ps) last.set(id, y);
      if (reads >= 14) break;
    }
    console.log('==', stage, way, `${reads} readings in motion, lowest ${low === 9 ? '-' : low.toFixed(2)}`); await c.close();
  } } finally { await b.close(); process.kill(-v.pid); }
})();
