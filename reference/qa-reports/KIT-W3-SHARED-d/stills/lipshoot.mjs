// KIT-W3-SHARED-d LIP mode (R-165.647): the hollow's bricks pinned on the LIP of their entry bank (its far end), facing the drop, then let go (REAL);
// KIT-W3-SHARED-c (from box b's harness; adds the page console, CODE env, retries): stills of World 3's level bricks on 3-2's DRAFT row (ENG-LURE's toyshoot.mjs pattern, 6a3b68110): the probe's kit
// (probe/cbeat32.mts: W3_LEVEL + World 1-2's typed sections, CODE_32) built in the page, its plan planted as 3-2's one seed, played by the
// game's own build; Pokey pinned on each brick's first floor. node brickshoot.mjs <outDir> [seed] [normal|easy,...]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = '/home/user/Sloths-Adventure-';
const [outDir, seedArg, setArg] = process.argv.slice(2);
const seed = Number(seedArg ?? 3);
const port = Number(process.env.PORT ?? 5197);
const CODE_ARG = process.env.CODE ?? 'A Tc1< Pg1> Pf1< Xc1&<:&ocelot*1 R Pg1< Wf1&>:&ocelot*1 R Pc1&<:&ocelot*1 Cg1&>:&ocelot*2 R Sf1&<:&ocelot*3 E';
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const t0 = Date.now();
const log = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1), ...a);
const step = async (name, p, ms = 240000) => { log('>', name); const r = await Promise.race([p, sleep(ms).then(() => { throw new Error('TIMEOUT ' + name); })]); log('<', name); return r; };
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 240 && !/Local:|ready in/.test(vout); i++) await sleep(500);
log('vite up');
const browser = await chromium.launch();
const BRICK = /^w3-(fall-climb-hollow)(-dark)?$/;
try {
  for (const setting of (setArg ?? 'normal').split(',')) for (const o of [{ id: 'land', viewport: { width: 844, height: 390 } }, { id: 'port', viewport: { width: 390, height: 844 } }]) {
    const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await ctx.route(/script\.google\.com/, (r) => r.abort());
    await ctx.addInitScript((s) => { globalThis.__GEN2_DRAFT = '3-2'; globalThis.process ??= { env: {} }; try { localStorage.setItem('sloth_difficulty', s); } catch {} }, setting);
    await ctx.route(/\/src\/main\.tsx(\?.*)?$/, async (r) => { const resp = await r.fetch(); r.fulfill({ response: resp, body: `import "/tools/engine/draftBoot.ts";\n${await resp.text()}` }); });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => log('pageerror', e.message.slice(0, 300)));
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') log('console.' + m.type(), m.text().slice(0, 300)); });
    await step('goto', page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 400000 }), 400000);
    await step('__play', (async () => { while (!(await page.evaluate(() => typeof window.__play === 'function'))) await sleep(1000); })(), 400000);
    const planted = await step('plant', page.evaluate(async ({ seed, setting, code, nowide, drop }) => {
      const P = await import('/src/game/gen2/pipeline.ts');
      const SL = await import('/src/game/gen2/seedList.ts');
      const L = await import('/src/game/gen2/listed.ts');
      const { generateAllLevels } = await import('/src/game/worldsData.ts');
      const { parseCode } = await import('/src/game/gen2/nodeCode.ts');
      const { TYPE_OF_LETTER } = await import('/src/game/gen2/nodeAsks.ts');
      const { w1World } = await import('/src/game/gen2/worlds/w1.ts');
      const { w2World } = await import('/src/game/gen2/worlds/w2.ts');
      const { W3_LEVEL, w3Ledge, w3World } = await import('/src/game/gen2/worlds/w3.ts');
      const CODE = code;
      const config = generateAllLevels().find((c) => c.id === '3-2' && !c.secret);
      // (box c: DROP takes bricks out of the pool so a brick the roll rarely picks (the bounce up, the lit descents) is laid; the brick itself is unchanged)
      const out = new Set(drop);
      const fails = [];
      for (let s0 = seed; s0 < seed + 40; s0++) for (let tries = 0; tries < 60; tries++) {
        const k = w3World(), M = k.manifest, cap = 20;
        // (box c: the borrowed World 1-2 sections' own Dot tips need their words, or the play-time check refuses the roll: box b's TIMEOUT)
        const tips = { ...w1World().manifest.tips, ...w2World().manifest.tips, ...M.tips };
        const arrive = { ...w3Ledge, id: 'lv-arrive', jobs: ['arrive'], content: 'structural', phases: ['start'] };
        const rest = { ...w3Ledge, id: 'lv-rest', jobs: ['rest'], content: 'structural', phases: ['rest'], maxPerStage: cap };
        const exit = { ...w3Ledge, id: 'lv-exit', jobs: ['exit'], content: 'structural', phases: ['goal'] };
        const typed = (s) => !!s.jobs?.length && !!s.content && s.content !== 'structural';
        const wide = [...w1World().manifest.sections, ...w2World().manifest.sections].filter(typed).filter((s) => !nowide.includes(s.content)).map((s) => ({ ...s, feel: undefined, own: undefined, maxPerStage: cap, sockets: (s.sockets ?? []).filter((q) => q.role !== 'tip') }));
        const deal = {};
        for (const t of parseCode(CODE)) { const ty = t.content ? TYPE_OF_LETTER[t.content] : undefined; if (ty) deal[ty] = (deal[ty] ?? 0) + 1; }
        const brief = { ends: 'quiet', trend: 'level', branching: 'none', teaches: [], deal, dealExact: true };
        const kit = { ...k, manifest: { ...M, tips, sections: [arrive, rest, exit, ...W3_LEVEL, ...wide].filter((q) => !out.has(q.id)), required: {}, graphs: { list: [{ id: 'lv-3-2', archetype: 'stealth', code: CODE }], briefs: { '3-2': brief }, maxPerStage: cap } } };
        try {
          const st = P.buildGen2Stage({ config, kit, seed: s0, difficulty: setting });
          // (box c: a roll the game itself refuses never starts; walk to the next seed, as provenGen2Stage would, and plant only a clean one)
          if (st.gen2.errors?.length) { fails.push(`seed ${s0}: ${st.gen2.errors.join('; ').slice(0, 160)}`); break; }
          const dict = [];
          const packed = SL.packPlan({ seed: st.gen2.seed, rerolls: st.gen2.rerolls, plan: st.gen2.plan, foes: [...P.keptFoes(st)] }, dict);
          L.LISTED['3-2'].kit = () => kit;
          SL.plantSeedList('3-2', { dict, seeds: [s0], plans: [packed] });
          return { ok: true, used: s0, fails, secs: st.gen2.sections.map((s) => s.template) };
        } catch (e) {
          const m = String(e.message);
          const w = /^gen2 section (w[12]-\S+?):? |section (w[12]-\S+) is \d+ px wide, wider than the tower/.exec(m);
          if (!w) return { ok: false, m: m.slice(0, 300) };
          out.add(w[1] ?? w[2]);
        }
      }
      return { ok: false, m: 'tries', fails };
    }, { seed, setting, code: CODE_ARG, nowide: (process.env.NOWIDE ?? '').split(',').filter(Boolean), drop: (process.env.DROP ?? '').split(',').filter(Boolean) }));
    log('planted', JSON.stringify(planted).slice(0, 600));
    if (!planted.ok) { await ctx.close(); continue; }
    await step('play', page.evaluate(() => window.__play('3-2', 1)));
    await step('engine', (async () => { for (;;) { const ok = await page.evaluate(() => { const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine; return !!(e && e.currentStage && e.player); }); if (ok) return; await sleep(500); } })());
    const spots = await page.evaluate((src) => {
      const BR = new RegExp(src);
      const e = typeof window.__engine === 'function' ? window.__engine() : window.__engine;
      const s = e.currentStage;
      const R = Object.getPrototypeOf(e).render;
      e.render = function () {
        const pin = window.__pin;
        if (pin && this.player) { const p = this.player; p.x = pin.x; p.y = pin.y - (p.height ?? 40); p.vx = 0; p.vy = 0; p.grounded = true; if (this.camera && pin.cam) { this.camera.x = pin.cam; } p.invincibleTimer = 0; if (this.lives < 5) this.lives = 9; }
        // (box c: Dot's waiting card covers the brick; tap it through, as a player does, before the still)
        if (pin) { const seen = new Set(); const walk = (o, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 2) return; seen.add(o); if (typeof o.tap === 'function' && 'cur' in o && o.cur) { try { o.tap(performance.now()); } catch {} } for (const k of Object.keys(o)) { const v = o[k]; if (v && typeof v === 'object' && !Array.isArray(v)) walk(v, d + 1); } }; walk(this, 0); }
        R.call(this);
      };
      const plats = s.platforms.filter((p) => p.type === 'solid' || p.type === 'platform' || !p.type);
      const seen = new Set();
      const out = [];
      for (const sec of s.gen2.sections) {
        if (!BR.test(sec.template) || seen.has(sec.template)) continue;
        seen.add(sec.template);
        const x0 = sec.x0 ?? sec.x, x1 = sec.x1 ?? x0 + 800;
        const mid = (x0 + x1) / 2;
        const on = plats.filter((p) => p.x <= mid && p.x + p.width >= mid).sort((a, b) => b.y - a.y)[0] ?? plats.filter((p) => p.x >= x0 && p.x < x1).sort((a, b) => b.y - a.y)[0];
        // (box d: the hollow's lip: the entry bank (the solid that starts at the section's x0), Pokey 25 px short of its far end)
        const inb = plats.filter((p) => Math.abs(p.x - x0) < 60 || (p.x < x0 && p.x + p.width > x0 + 100)).sort((a, b) => a.y - b.y)[0];
        if (/hollow/.test(sec.template) && inb) { out.push({ t: sec.template + '-LIP', x: inb.x + inb.width - 25, y: inb.y, x0: Math.round(x0), x1: Math.round(x1) }); continue; }
        if (on) out.push({ t: sec.template, x: Math.max(on.x + 30, Math.min(on.x + on.width - 30, mid)), y: on.y, x0: Math.round(x0), x1: Math.round(x1) });
      }
      return { built: s.gen2.seed, diff: localStorage.getItem('sloth_difficulty'), out };
    }, BRICK.source);
    log('spots', JSON.stringify(spots).slice(0, 900));
    // (box c: the stage's title card covers the first second or so; the first still waits it out)
    await sleep(7000);
    for (const sp of spots.out) {
      await page.evaluate((p) => { window.__pin = p; }, sp);
      await sleep(1600);
      // (box c, REAL=1: let go of the pin so the game's own physics lands him on the floor; settles polish item 1 against the pin)
      if (process.env.REAL) { await page.evaluate(() => { window.__pin = null; }); await sleep(2500); }
      // (box c: Dot's cards are page elements (DotGuide.tsx); tap each through as a player does, so the still shows the brick)
      for (let i = 0; i < 4; i++) { const c = page.getByText(/Tap here when you|Stay where I can see you|Too dark\?/).first(); if (!(await c.isVisible().catch(() => false))) break; await c.click({ force: true, timeout: 1500 }).catch(() => {}); await sleep(700); }
      await step('shot', page.screenshot({ path: path.join(outDir, `${sp.t}-${setting}-${o.id}.png`) }), 60000);
    }
    await page.evaluate(() => { window.__pin = null; });
    await ctx.close();
  }
} finally {
  await browser.close();
  vite.kill();
}
log('done');
