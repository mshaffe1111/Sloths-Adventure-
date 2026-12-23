/**
 * NO EMPTY SKY (REL-51, 12-23): a level opens, he dies far on and comes back, he is set down far away: in no frame he can see is the painted forest missing.
 *   node tools/perf/opencheck.mjs <port of a dev server just started> <upright|sideways> <cpu slowed by> <loads> <stage> ...
 * Every load is a fresh browser and an empty cache; from the moment the level is live each screen frame asks whether the strip set shown stands
 * (paintedBackdrops.ts setIn, of the light's sets or the world's own); then, at far places of the level and back, by a fall to his death and by being set down,
 * 3 s each. And that nothing moved behind the card: his place, his hearts and the level's clock as it goes live. PASS: 0 frames without. (Red before the cure: 5-9 slowed 4 times, 4 s of bare sky.) It says too how long from the tap to the level.
 *   LATE=9000: every strip's file is that many ms on its way (past the card's READY_MS and FOREST_MS the level opens on the drawn layers, and is only reported)
 */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, how, rate, loads, ...ids] = process.argv.slice(2), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let bad = 0;
for (const id of ids) for (let n = 0; n < +loads; n++) {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: how === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  if (process.env.LATE) await ctx.route(/backdrops\/.*webp/, async (r) => { await sleep(+process.env.LATE); await r.continue().catch(() => {}); });
  await ctx.addInitScript(() => {
    const W = window.__w = { live: 0, ask: 0, part: 'open', f: {}, t: {} };
    addEventListener('sloth-stage-live', () => { if (!W.ask || W.live) return; W.live = performance.now(); try { const e = window.__engine(); W.at = [Math.round(e.player.x - (e.currentStage.spawnX ?? e.player.x)), e.lives, +(e.gameTime ?? 0).toFixed(2)]; } catch { /* no engine yet */ } let last = W.live;
      const f = () => { const t = performance.now(); try { const c = window.__engine().currentStage.config, now = W.S.lightBackdropNow(), stems = now ? [now.a, now.b] : [W.P.shownStem(c.worldIndex)], has = stems.some((s) => W.P.setIn(s) || W.P.setFailed(s)); const q = W.f[W.part] ??= { n: 0, bare: 0, ms: 0 }; q.n++; if (!has) { q.bare++; q.ms += t - last; } } catch { /* not built */ } last = t; requestAnimationFrame(f); }; requestAnimationFrame(f); });
  });
  const p = await ctx.newPage(), cdp = await ctx.newCDPSession(p);
  await p.goto(`http://127.0.0.1:${port}/?lessons=off&layout=0`, { timeout: 200000 });
  for (let i = 0; i < 600 && !(await p.evaluate(() => typeof window.__play === 'function').catch(() => false)); i++) await sleep(300);
  await sleep(1500);
  await p.evaluate(async () => { window.__w.P = await import('/src/game/paintedBackdrops.ts'); window.__w.S = await import('/src/game/scenery.ts'); });
  if (+rate > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: +rate });
  let live = false;
  for (let k = 0; k < 6 && !live; k++) { await p.evaluate((s) => { window.__w.ask = performance.now(); window.__play(s, 1); }, id).catch(() => {}); live = await p.waitForFunction(() => window.__w.live, null, { timeout: 40000, polling: 100 }).then(() => true, () => false); }
  await sleep(4000);
  // far on, a fall to his death there, and back; then set down at four far places in turn
  const go = (part, x) => p.evaluate(([part, x]) => { const e = window.__engine(), W = e.currentStage.config.levelWidth, H = e.currentStage.config.levelHeight; window.__w.part = part; e.lives = 9; if (x < 0) { e.player.y = H + 900; e.player.grounded = false; return; } const q = e.platforms.filter((o) => o.type === 'solid' && o.width > 60).sort((a, c) => Math.abs(a.x / W + (H - a.y) / H - x * (W > H * 1.7 ? 1 : 2)) - Math.abs(c.x / W + (H - c.y) / H - x * (W > H * 1.7 ? 1 : 2)))[0]; Object.assign(e.player, { x: q.x + q.width / 2, y: q.y, vx: 0, vy: 0, grounded: true }); }, [part, x]);
  if (live) { await go('far on', 0.9); await sleep(3000); await go('death', -1); await sleep(4000); for (const x of [0.6, 0.1, 0.95, 0.3]) { await go('set down', x); await sleep(3000); } }
  const r = await p.evaluate(() => ({ start: Math.round(window.__w.live - window.__w.ask), f: window.__w.f, at: window.__w.at }));
  await b.close();
  const moved = r.at && (r.at[0] !== 0 || r.at[2] > 0.1), late = +(process.env.LATE ?? 0) > 6500;
  const some = !live || moved || (late && r.start < 40000 ? false : Object.values(r.f).some((q) => q.bare) || !r.f['set down']); bad += some ? 1 : 0;
  console.log(`opencheck ${id} ${how}, slowed ${rate} times, load ${n + 1}: ${live ? `live ${(r.start / 1000).toFixed(1)} s after the tap, ${r.at ? `${r.at[0]} px from the start, ${r.at[1]} lives, clock ${r.at[2]} s` : 'place not read'}; frames without the forest: ${Object.entries(r.f).map(([k, q]) => `${k} ${q.bare} of ${q.n}${q.bare ? ` (${Math.round(q.ms)} ms)` : ''}`).join(', ')}` : 'NEVER LIVE'}: ${some ? 'FAIL' : 'PASS'}`);
}
process.exit(bad ? 1 : 0);
