// ENG-W3LOOK-c: the glowworm SKY's first stills on the real 3-1 draft page (draftBoot), a scratch tree of t-eng-w3look-c + t-kit-w3a.
// The kit does not name the lip yet (skyLip is the kit's line to add), so this sets the sky on the roll's dark by hand: the lip is
// w3-31-sig-lip-fall's piece c (the hop-up lip, the signature's 'glowing lip'), the box exactly as gen2/dark.ts skyOn lays it.
// Pokey stands on the lip; frames stepped standing still; shots at named frame counts. Usage: node sky.mjs <outdir> normal|easy
import fs from 'node:fs'; import path from 'node:path';
const { chromium } = await import('/opt/node-tools/node_modules/playwright/index.mjs');
const [out, diff] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const E = "(typeof window.__engine === 'function' ? window.__engine() : window.__engine)";
// (name, total frames stood still from the placing; GLOW_STILL 0.7 s = 21 frames)
const SHOTS = [['a-lip-before', 12], ['b-woke-0.5s', 21 + 15], ['c-pulled-2s', 21 + 60], ['d-held-3.5s', 21 + 105], ['e-home-7s', 21 + 210]];
for (const [tag, w, h] of [['upright', 412, 915], ['sideways', 915, 412]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript(([d, diff]) => { globalThis.__GEN2_DRAFT = d; try { localStorage.setItem('sloth_difficulty', diff); } catch {} }, ['3-1', diff]);
  await ctx.route(/\/src\/main\.tsx(\?.*)?$/, async (r) => { const resp = await r.fetch(); r.fulfill({ response: resp, body: `import "/tools/engine/draftBoot.ts";\n${await resp.text()}` }); });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 200)));
  await p.goto('http://127.0.0.1:5199/?lessons=off'); await p.waitForTimeout(3000);
  await p.evaluate(() => window.__play('3-1', 1)); await p.waitForTimeout(6000);
  await p.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(1500);
  const set = await p.evaluate((E) => {
    const e = eval(E); e.isPaused = true; const st = e.currentStage;
    const sec = st.gen2.sections.find((s) => s.template === 'w3-31-sig-lip-fall');
    if (!sec) return { err: 'no lip-fall brick in this roll' };
    const g = st.gen2.tower.route.legs.find((l) => l.uid === sec.uid);
    const lo = Math.min(g.entry.y, g.exit.y), hi = Math.max(g.entry.y, g.exit.y);
    // (piece c: the shelf between a and d reached by the hop UP from b: the 2nd-highest solid piece in the leg's band)
    const ps = e.platforms.filter((q) => !q.decorative && !q.soil && q.x + q.width > sec.x0 && q.x < sec.x1 && q.y > lo - 5 && q.y < hi + 5).sort((a, c) => a.y - c.y);
    // (a: the highest; b: 185-205 px under it; c: 40-60 px over b, 140-160 wide: the brick's own bands, w3Sig31Lip.ts)
    const A = ps[0], B = ps.find((q) => q.y - A.y >= 185 && q.y - A.y <= 205), c = ps.find((q) => B && B.y - q.y >= 40 && B.y - q.y <= 60 && q.width >= 140 && q.width <= 160);
    if (!c) return { err: 'no lip piece', pieces: ps.map((q) => [q.x, q.y, q.width]) };
    const z = st.zones.find((q) => q.kind === 'dark' && q.glow && c.x < q.x1 && c.x + c.width > q.x0 && c.y >= q.top && c.y <= q.bottom);
    const lip = { x0: c.x, x1: c.x + c.width, y: c.y };
    z.sky = { lip, x0: z.x0, x1: z.x1, top: lip.y - 760, bottom: lip.y + 1500 };
    return { seed: st.gen2.seed, diff: e.easy ? 'easy' : 'normal', lip, pieces: ps.map((q) => [Math.round(q.x), Math.round(q.y), Math.round(q.width)]) };
  }, E);
  console.log(tag, 'SET', JSON.stringify(set));
  let done = 0;
  for (const [name, frames] of SHOTS) {
    const at = await p.evaluate(([frames, done, first, E]) => {
      const e = eval(E); const st = e.currentStage; const z = st.zones.find((q) => q.sky);
      if (first) {
        const L = z.sky.lip; const x = (L.x0 + L.x1) / 2;
        Object.assign(e.player, { x, y: L.y, vx: 0, vy: 0, grounded: true, hanging: false, climbing: false, facing: -1, invincibleTimer: 0 });
        e.glowStill = 0; e.glowWake.clear(); e.skyWoke.clear();
        for (let i = 0; i < 20; i++) { e.player.vx = 0; e.camera && e.update(1 / 30); }
        e.skyWoke.clear(); e.glowWake.clear(); e.glowStill = 0;
      }
      for (let i = done; i < frames; i++) { e.player.vx = 0; e.update(1 / 30); }
      const st2 = e.skyWoke.get(z);
      return { x: Math.round(e.player.x), y: Math.round(e.player.y), zoom: +e.zoom.toFixed(3), skyZ: +e.skyZ.toFixed(3), skyAt: st2?.at === undefined ? null : +st2.at.toFixed(2), t: +e.gameTime.toFixed(2), woke: e.glowWake.size, lights: z.lights.length, asleep: z.lights.filter((l) => l.sleep && !e.glowWake.has(l.id)).length };
    }, [frames, done, done === 0, E]);
    done = frames;
    for (let i = 0; i < 6; i++) { await p.evaluate((E) => { const e = eval(E); e.render(); }, E); await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => r(0)))); }
    const file = path.join(out, `${name}-${set.diff}-${tag}.jpg`);
    await p.screenshot({ path: file, type: 'jpeg', quality: 80 });
    console.log('wrote', path.basename(file), JSON.stringify(at));
  }
  await ctx.close();
}
await b.close();
