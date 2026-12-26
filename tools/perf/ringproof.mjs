/**
 * THE GROUND'S RING, PROVED ON THE PAGE (ENG-STEPFOOT, 12-22; protoArt.ts ringQuota): one build's record, frame by frame, the engine's own
 * frames stepped by hand, of the ground squares: the pixels of every square painted (a hash), the squares missing on screen as each frame
 * starts, how many are painted in one frame, and with a throttle what a frame costs. Run it on two builds and compare with --compare.
 *   node tools/perf/ringproof.mjs <port> <out.json> <upright|sideways> <1-6,4-3,...> [throttle] [hash]
 *   node tools/perf/ringproof.mjs --compare <before.json> <after.json>
 * Runs a stage: 'run' (his run, 285 units a second, along the floors), 'roll' (600), 'fling' (900 across, 500 up), 'fall' (950 down), 'far'
 * (put back 6,000 units away, as a respawn), 'settle' (put at the next leg's start: a jump too), 'start' (the stage's own first 4 seconds, untouched: a carried start among them).
 * A square painted before one of its sheets is in is painted again when it comes: where two runs' first pictures differ, --compare prints how it stays.
 * On a run or a roll a floor more than a step off is walked to at 900 units a second, never jumped to: put straight onto the storey above
 * (2-7, 730 up in a frame) the view had jumped, and a square was missing that no run of his could miss. `miss` lists every missing square.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
if (process.argv[2] === '--compare') {
  const [a, b] = process.argv.slice(3, 5).map((f) => JSON.parse(fs.readFileSync(f, 'utf8')));
  let common = 0, differ = 0, worse = 0;
  for (const k of Object.keys(a)) {
    const A = a[k], B = b[k];
    if (!B) { console.log(`${k}: not in the second`); worse++; continue; }
    let c = 0, d = 0;
    for (const q of Object.keys(A.hash)) if (q in B.hash) { c++; if (A.hash[q] !== B.hash[q]) { d++; const l = [A.last?.[q], B.last?.[q]]; console.log(`  ${k} ${q}: first painted ${A.hash[q]} > ${B.hash[q]}, as it stays ${l[0]} > ${l[1]}`); } }
    common += c; differ += d;
    const legs = Object.keys(A.legs).map((l) => { const x = A.legs[l], y = B.legs[l]; if (y.missing > x.missing) worse++; return `${l} missing ${x.missing}>${y.missing} most ${x.most}>${y.most} frame ${x.paint}>${y.paint} ms, worst ${x.peak}>${y.peak} (quiet ${x.quiet}>${y.quiet})`; });
    console.log(`${k}: ${c ? `${c} squares in both, ${d} differ; ` : ''}${legs.join('; ')}`);
  }
  if (!common && Object.values(a).some((q) => Object.keys(q.hash).length)) { console.log('no square in both: nothing was compared'); worse++; }
  console.log(`ringproof: ${common} squares compared, ${differ} differ, legs worse ${worse}`);
  process.exit(differ || worse ? 1 : 0);
}
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, out, how, list, thr = '1', hash] = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch(), res = {};
const ctx = await browser.newContext({ viewport: how === 'upright' ? { width: 390, height: 844 } : { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await ctx.route(/script\.google\.com/, (r) => r.abort());
const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 160)));
await page.goto(`http://127.0.0.1:${port}/?lessons=off&layout=0`, { timeout: 200000 });
for (let i = 0; i < 400 && !(await page.evaluate(() => typeof window.__play === 'function').catch(() => false)); i++) await sleep(300);
for (const id of list.split(',')) {
  let ok = false;
  for (let k = 0; k < 8 && !ok; k++) {
    await page.evaluate((s) => window.__play(s, 1), id).catch(() => {});
    await sleep(3500);
    ok = await page.evaluate((s) => window.__engine?.()?.currentStage?.config?.id === s, id).catch(() => false);
  }
  if (!ok) { console.log(id, 'NOT BUILT'); process.exitCode = 1; continue; }
  await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 20000 }).catch(() => {});
  if (+thr > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: +thr });
  res[`${id} ${how}`] = await page.evaluate(async ([doHash]) => {
    const A = await import('/src/game/protoArt.ts'), e = window.__engine(), raf = window.requestAnimationFrame;
    window.requestAnimationFrame = () => 0; // (the engine's own loop held: every frame here is stepped)
    await new Promise((q) => setTimeout(q, 150));
    e.isPaused = false;
    const hashes = {}, legs = {}, known = new WeakSet(), miss = [], last = {}; let vx = e.camera.x, vy = e.camera.y;
    const fnv = (d) => { let h = 2166136261; const u = new Uint32Array(d.buffer); for (let i = 0; i < u.length; i++) h = Math.imul(h ^ u[i], 16777619); return h >>> 0; };
    const solid = e.platforms.filter((q) => q.type === 'solid' && q.width > 60);
    const floorAt = (x, y) => solid.filter((q) => q.x <= x && q.x + q.width >= x).sort((a, b) => Math.abs(a.y - y) - Math.abs(b.y - y))[0]?.y ?? y;
    const step = (leg, pin) => {
      if (e.lives < 9) e.lives = 9;
      if (pin) Object.assign(e.player, { x: pin.x, y: pin.y, vx: pin.vx ?? 0, vy: pin.vy ?? 0, grounded: !pin.vy, climbing: false, hanging: false });
      e.update(1 / 30);
      if (pin) Object.assign(e.player, { x: pin.x, y: pin.y });
      const had = new Set(A.groundSquaresInk().map((q) => q.k)), t0 = performance.now();
      e.render();
      const ms = performance.now() - t0, now = A.groundSquaresInk(), v = e.camera;
      let made = 0;
      for (const q of now) if (!known.has(q.cv)) { known.add(q.cv); made++; if (doHash && !e.camera.trauma) { const id = `${q.k}@${q.s.toFixed(4)}@${Math.round(v.viewportHeight)}`, h = fnv(q.cv.getContext('2d').getImageData(0, 0, q.cv.width, q.cv.height).data); hashes[id] ??= h; last[id] = h; } }
      // (on screen as the frame starts and not painted before it: painted under his eyes or drawn live; only squares that hold any paint)
      let missing = 0;
      for (const q of now) { if (had.has(q.k)) continue; const [cx, cy] = q.k.split(',').map(Number); if ((cx + 1) * 256 > v.x && cx * 256 < v.x + v.viewportWidth && (cy + 1) * 256 > v.y && cy * 256 < v.y + v.viewportHeight) { missing++; miss.push(`${leg}: ${q.k} at view ${Math.round(v.x)},${Math.round(v.y)}, moved ${Math.round(v.x - vx)},${Math.round(v.y - vy)}`); } }
      vx = v.x; vy = v.y;
      const L = (legs[leg] ??= { missing: 0, most: 0, p: [], q: [] });
      L.missing += missing; L.most = Math.max(L.most, made); (made ? L.p : L.q).push(ms);
    };
    const x0 = e.player.x, y0 = e.player.y, W = e.currentStage.config.levelWidth, H = e.currentStage.config.levelHeight;
    for (let i = 0; i < 120; i++) step('start');
    const settle = (x, y) => { for (let i = 0; i < 45; i++) step('settle', { x, y }); };
    const from = Math.min(W * 0.3, 9000), go = (leg, n, vx, vy, x, y) => { settle(x, y); for (let i = 0; i < n; i++) { x = Math.min(W - 700, x + vx / 30); const f = floorAt(x, y); y = vy ? Math.min(H - 100, Math.max(200, y + vy / 30)) : Math.abs(f - y) <= 90 ? f : y + Math.sign(f - y) * 30; step(leg, { x, y, vx, vy }); } return [x, y]; };
    let at = go('run', 240, 285, 0, from, floorAt(from, y0));
    at = go('roll', 90, 600, 0, at[0], at[1]);
    at = go('fling', 40, 900, -500, at[0], at[1]);
    at = go('fall', 60, 0, 950, at[0], Math.max(300, at[1] - 1400));
    settle(...at);
    const far = at[0] > W / 2 ? at[0] - 6000 : at[0] + 6000;
    for (let i = 0; i < 40; i++) step('far', { x: Math.max(300, Math.min(W - 700, far)), y: floorAt(far, at[1]) });
    void x0;
    const med = (a) => a.length ? +a.sort((p, q) => p - q)[a.length >> 1].toFixed(1) : 0;
    for (const L of Object.values(legs)) { L.paint = med(L.p); L.peak = L.p.length ? +Math.max(...L.p).toFixed(1) : 0; L.quiet = med(L.q); L.frames = [L.p.length, L.q.length]; delete L.p; delete L.q; }
    window.requestAnimationFrame = raf;
    // (no square seen at all: this read a second copy of protoArt.ts, a hot reload's, and proves nothing)
    if (!A.groundSquaresInk().length || !legs.run.frames[0]) throw new Error('no ground square seen: start the dev server afresh');
    return { hash: hashes, last, legs, miss };
  }, [!!hash]);
  if (+thr > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  if (!hash) delete res[`${id} ${how}`].hash, (res[`${id} ${how}`].hash = {});
  console.log(id, how, JSON.stringify(res[`${id} ${how}`].legs));
}
fs.writeFileSync(out, JSON.stringify(res));
await browser.close();
