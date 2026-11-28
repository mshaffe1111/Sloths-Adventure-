// ENG-ROAR: BUILD-29-s's roar.mjs (reference/qa-reports/BUILD-29/stills-s/roar.mjs), fixed. Its miss: it set player.invincibleTimer: 30
// when it placed Pokey. That timer is in SECONDS (engine.ts:2110 counts it down by dt), and Dot's view reads any of it as hurt
// (engine.ts:7242); while he is hurt her clock stands still (DotGuide.tsx:945-948) and she is in danger (dotGuideWatch.ts:90), so her queue
// starts no plain line (dotGuide.ts:620). The engine raised the roar (shown=true) and her queue held it, unseen, for 30 s: past both shots.
// Also fixed: (1) 'seen' was the engine's own shown flag, which is set before the line is even queued (engine.ts:3359); it is now Dot's
// words in the page (her bubble is DOM text: document.body.innerText), with Dot's queue state logged; (2) the page is a phone (hasTouch,
// isMobile: the lesson words are picked by input mode, lessons.ts:287); (3) a FRESH context with default settings and no query (Normal
// is the fresh default; Easy is the one setting written, sloth_difficulty, as the menu does).
// Pokey is still placed on the bank before the tip with his feet in its band (no invincibility), every other tip marked said (so none is
// raised by the placement), the page's own touch input holds right and hops when he is held.
// node roar.mjs <port> <outdir> <normal|easy>   (PLANT=1: the old 30 s invincibility, must fail)
import path from 'node:path'; import fs from 'node:fs';
const pw = await import(process.env.PW ?? 'playwright'); const chromium = pw.chromium ?? pw.default.chromium;
const [port, out, diff] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const E = "(typeof window.__engine === 'function' ? window.__engine() : window.__engine)";
const ROAR = "That's the king";
const b = await chromium.launch();
let bad = 0;
for (const [tag, w, h] of [['upright', 412, 915], ['sideways', 915, 412]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  if (diff === 'easy') await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch {} });
  const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(`http://127.0.0.1:${port}/`); await p.waitForTimeout(2500);
  await p.evaluate(() => window.__play('2-9', 1)); await p.waitForTimeout(6000);
  const set = await p.evaluate(([E, ROAR, plant]) => {
    const e = eval(E); const hs = e.currentStage.proto.hints; const r = hs.find((q) => q.text.startsWith(ROAR));
    for (const q of hs) if (q !== r) q.shown = true;
    const H = e.player.height; const band = r.band ?? [-1e9, 1e9];
    for (let back = 380; back >= 60; back -= 20) {
      const x = r.x - back;
      const tops = e.platforms.filter((q) => !q.broken && !q.soil && !q.decorative && q.type !== 'bouncy' && x >= q.x && x + 40 <= q.x + q.width && q.y >= band[0] && q.y <= band[1]);
      if (!tops.length) continue;
      const t = tops.sort((a, c) => a.y - c.y)[0];
      // (no invincibleTimer: Dot reads any of it as hurt and holds every plain line until it runs out)
      // (PLANT=1 puts the old harness's 30 s back: this script must then report NOT SHOWN)
      Object.assign(e.player, { x, y: t.y - H, vx: 0, vy: 0, grounded: true, hanging: false, climbing: false, swim: false, facing: 1, ...(plant ? { invincibleTimer: 30 } : {}) });
      e.isPaused = false;
      return { tip: Math.round(r.x), band, teach: !!r.teach, from: Math.round(x), top: Math.round(t.y), difficulty: localStorage.getItem('sloth_difficulty') ?? '(default)' };
    }
    return { tip: Math.round(r.x), band, none: true };
  }, [E, ROAR, !!process.env.PLANT]);
  console.log(tag, 'set', JSON.stringify(set));
  await p.waitForTimeout(800);
  await p.evaluate((E) => eval(E).input.triggerTouchMove('right'), E);
  let raised = null; let t0 = 0;
  for (let i = 0; i < 120 && !raised; i++) {
    await p.waitForTimeout(100);
    if (i % 5 === 4) await p.evaluate((E) => { const e = eval(E); const x = e.player.x; if (window.__lastX !== undefined && Math.abs(x - window.__lastX) < 4 && e.player.grounded) e.input.triggerTouchUp(1, 300); window.__lastX = x; }, E);
    if (await p.evaluate(([E, ROAR]) => !!eval(E).currentStage.proto.hints.find((q) => q.text.startsWith(ROAR)).shown, [E, ROAR])) {
      t0 = Date.now();
      raised = await p.evaluate((E) => { const e = eval(E); return { x: Math.round(e.player.x), feet: Math.round(e.player.y + e.player.height), swim: !!e.player.swim }; }, E);
    }
  }
  await p.evaluate((E) => eval(E).input.triggerTouchMove('none'), E);
  // Dot's words in the page: up to 10 s (a stock lesson already up keeps the slot until it is read, readMs, then yields to a stage teach line)
  let wordsMs = -1;
  for (let i = 0; i < 100 && raised; i++) {
    if (await p.evaluate((ROAR) => document.body.innerText.includes(ROAR), ROAR)) { wordsMs = Date.now() - t0; break; }
    await p.waitForTimeout(100);
  }
  await p.waitForTimeout(600);
  const f = path.join(out, `roar-2-9-${diff}-${tag}.jpg`); await p.screenshot({ path: f, type: 'jpeg', quality: 85 });
  const st = await p.evaluate(([E, ROAR]) => { const e = eval(E); const q = window.__dotGuide?.().queue; return { x: Math.round(e.player.x), inPage: document.body.innerText.includes(ROAR), up: q?.cur?.line?.key ?? null, kind: q?.cur?.line?.kind ?? null, waiting: (q?.waiting ?? []).map((w) => w.line.key) }; }, [E, ROAR]);
  const ok = !!raised && wordsMs >= 0 && st.inPage;
  if (!ok) bad++;
  console.log(tag, ok ? 'SHOWN' : 'NOT SHOWN', 'raised', JSON.stringify(raised), 'words after', wordsMs, 'ms; at shot', JSON.stringify(st), f);
  await ctx.close();
}
await b.close();
process.exit(bad ? 1 : 0);
