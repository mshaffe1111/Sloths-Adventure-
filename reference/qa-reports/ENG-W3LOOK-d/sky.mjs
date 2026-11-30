// ENG-W3LOOK-d (pass 2, from ENG-W3LOOK-c's sky.mjs): the glowworm SKY's stills, plus the descent (shelf 1 and 3 after the wake) and per-shot
// numbers (lights on screen and their top-third share, the view, the footings' screen rects for luminance). Run with tsx.
// ENG-W3LOOK-c: the glowworm SKY's first stills on the real 3-1 draft page (draftBoot), a scratch tree of t-eng-w3look-c + t-kit-w3a.
// The kit does not name the lip yet (skyLip is the kit's line to add), so this sets the sky on the roll's dark by hand: the lip is
// w3-31-sig-lip-fall's piece c (the hop-up lip, the signature's 'glowing lip'), the box exactly as gen2/dark.ts skyOn lays it.
// Pokey stands on the lip; frames stepped standing still; shots at named frame counts. Usage: node sky.mjs <outdir> normal|easy
// ENG-W3LOOK-e: DSF=1 in the environment shoots at 1x (the lead asked for 1x; default 2).
import fs from 'node:fs'; import path from 'node:path';
import { skyStars, roofShare, SKY } from '../../../src/game/glowSky.ts';
const { chromium } = await import('/opt/node-tools/node_modules/playwright/index.mjs');
const [out, diff] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch(); const rows = [];
const E = "(typeof window.__engine === 'function' ? window.__engine() : window.__engine)";
// (name, total frames stood still from the placing; GLOW_STILL 0.7 s = 21 frames)
const SHOTS = [['a-lip-before', 12], ['b-woke-0.5s', 21 + 15], ['c-pulled-2s', 21 + 60], ['d-held-3.5s', 21 + 105], ['e-home-7s', 21 + 210], ['f-shelf1', 21 + 270, 1], ['g-shelf3', 21 + 330, 3]];
for (const [tag, w, h] of [['upright', 412, 915], ['sideways', 915, 412]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +(process.env.DSF || 2), isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript(([d, diff]) => { globalThis.__GEN2_DRAFT = d; try { localStorage.setItem('sloth_difficulty', diff); } catch {} }, ['3-1', diff]);
  await ctx.route(/\/src\/main\.tsx(\?.*)?$/, async (r) => { const resp = await r.fetch(); r.fulfill({ response: resp, body: `import "/tools/engine/draftBoot.ts";\n${await resp.text()}` }); });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 200)));
  await p.goto('http://127.0.0.1:5199/?lessons=off'); await p.waitForTimeout(3000);
  await p.evaluate(() => window.__play('3-1', 1)); await p.waitForTimeout(6000);
  await p.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(1500);
  const set = await p.evaluate((arg) => {
    const [E, sa, sb] = arg.split('|'); const ABOVE = +sa, BELOW = +sb; const e = eval(E); e.isPaused = true; const st = e.currentStage;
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
    z.sky = { lip, x0: z.x0, x1: z.x1, top: lip.y - ABOVE, bottom: lip.y + BELOW };
    return { seed: st.gen2.seed, diff: e.easy ? 'easy' : 'normal', lip, sky: z.sky, pieces: ps.map((q) => [Math.round(q.x), Math.round(q.y), Math.round(q.width)]) };
  }, [E, SKY.above, SKY.below].join('|'));
  console.log(tag, 'SET', JSON.stringify(set));
  let done = 0; rows.push({ tag, set });
  for (const [name, frames, shelf] of SHOTS) {
    const at = await p.evaluate(([frames, done, first, E, shelf]) => {
      const e = eval(E); const st = e.currentStage; const z = st.zones.find((q) => q.sky);
      if (shelf) {
        // (the descent: the standable shelves under the lip inside the sky's box, grouped by height; him set on the n-th, centred)
        const L = z.sky.lip; const ps = e.platforms.filter((q) => !q.decorative && !q.soil && q.width >= 60 && q.x < z.sky.x1 && q.x + q.width > z.sky.x0 && q.y > L.y + 100 && q.y < L.y + 1500).sort((a, c) => a.y - c.y);
        const lv = []; for (const q of ps) if (!lv.length || q.y - lv[lv.length - 1].y > 100) lv.push(q);
        const q = lv[Math.min(shelf, lv.length) - 1]; if (q) Object.assign(e.player, { x: q.x + q.width / 2, y: q.y, vx: 0, vy: 0, grounded: true });
      }
      if (first) {
        const L = z.sky.lip; const x = (L.x0 + L.x1) / 2;
        Object.assign(e.player, { x, y: L.y, vx: 0, vy: 0, grounded: true, hanging: false, climbing: false, facing: -1, invincibleTimer: 0 });
        e.glowStill = 0; e.glowWake.clear(); e.skyWoke.clear();
        for (let i = 0; i < 20; i++) { e.player.vx = 0; e.camera && e.update(1 / 30); }
        e.skyWoke.clear(); e.glowWake.clear(); e.glowStill = 0;
      }
      for (let i = done; i < frames; i++) { e.player.vx = 0; e.update(1 / 30); }
      const st2 = e.skyWoke.get(z);
      const foot = e.platforms.filter((q) => !q.decorative && !q.soil && q.x + q.width > e.camera.x && q.x < e.camera.x + e.camera.viewportWidth && q.y > e.camera.y && q.y < e.camera.y + e.camera.viewportHeight).map((q) => [Math.round(q.x), Math.round(q.y), Math.round(q.width)]);
      return { view: [e.camera.x, e.camera.y, e.camera.viewportWidth, e.camera.viewportHeight], foot, x: Math.round(e.player.x), y: Math.round(e.player.y), zoom: +e.zoom.toFixed(3), skyZ: +e.skyZ.toFixed(3), skyAt: st2?.at === undefined ? null : +st2.at.toFixed(2), t: +e.gameTime.toFixed(2), woke: e.glowWake.size, lights: z.lights.length, asleep: z.lights.filter((l) => l.sleep && !e.glowWake.has(l.id)).length };
    }, [frames, done, done === 0, E, shelf ?? 0]);
    done = frames;
    for (let i = 0; i < 6; i++) { await p.evaluate((E) => { const e = eval(E); e.render(); }, E); await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => r(0)))); }
    const file = path.join(out, `${name}-${set.diff}-${tag}.jpg`);
    await p.screenshot({ path: file, type: 'jpeg', quality: 80 });
    const [vx, vy, vw, vh] = at.view; const stars = skyStars(set.sky); let on = 0; for (let i = 0; i < stars.length; i += 3) if (stars[i] >= vx && stars[i] <= vx + vw && stars[i + 1] >= vy && stars[i + 1] <= vy + vh) on++;
    let hud = 0; for (let i = 0; i < stars.length; i += 3) if (stars[i] >= vx && stars[i] <= vx + vw && stars[i + 1] >= vy && stars[i + 1] < vy + 85 / at.zoom) hud++; at.hud = hud;
    at.on = on; at.share = +roofShare(stars, { x: vx, y: vy, w: vw, h: vh }).toFixed(3); at.feetUp = +((vy + vh - at.y) / vh).toFixed(3);
    rows.push({ shot: `${name}-${set.diff}-${tag}`, ...at });
    console.log('wrote', path.basename(file), JSON.stringify({ ...at, foot: at.foot.length }));
  }
  await ctx.close();
}
await b.close(); fs.writeFileSync(path.join(out, 'shots.json'), JSON.stringify(rows, null, 1));
