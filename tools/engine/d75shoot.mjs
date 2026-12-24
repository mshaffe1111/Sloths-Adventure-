/**
 * 7-5's gray hall in the real page (DIRECT-63, toy 7-55): a plain pilot runs it, hops the blocks and knocks on the sleepers named; a still at each named place, upright and sideways.
 *   node tools/engine/d75shoot.mjs <out dir> [normal|easy]     PORT=n  DPR=1|2
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, setting = 'normal'] = process.argv.slice(2), port = Number(process.env.PORT || 5275), dpr = Number(process.env.DPR || 1);
fs.mkdirSync(out, { recursive: true });
const up = async () => { try { return (await fetch(`http://127.0.0.1:${port}/`)).ok; } catch { return false; } };
const vite = (await up()) ? null : spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore', detached: true });
for (let i = 0; i < 120 && !(await up()); i++) await new Promise((r) => setTimeout(r, 500));
const browser = await chromium.launch();
await Promise.all([['upright', 390, 844], ['sideways', 844, 390]].map(async ([id, width, height]) => {
  const page = await (await browser.newContext({ viewport: { width, height }, deviceScaleFactor: dpr, isMobile: true, hasTouch: true })).newPage();
  page.on('pageerror', (e) => console.log(id, 'pageerror', e.message.slice(0, 200)));
  await page.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); } catch { /* none */ } }, setting);
  await page.goto(`http://127.0.0.1:${port}/?lessons=off&layout=1`, { timeout: 200000 });
  await page.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 200000 });
  // (a cold server reloads the page once: asked again then)
  let ok = false;
  for (let n = 0; n < 6 && !ok; n++) {
    await page.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 200000 }).catch(() => {}); await page.waitForTimeout(2500);
    await page.evaluate(() => window.__play('7-55', 1)).catch(() => {});
    ok = await page.waitForFunction(() => typeof window.__engine === 'function' && window.__engine()?.currentStage?.config?.id === '7-55', null, { timeout: 40000 }).then(() => true, (e) => { console.log(id, 'again:', String(e.message).slice(0, 90)); return false; });
  }
  if (!ok) { console.log(id, 'NOT BUILT'); return; }
  await page.waitForTimeout(1500);
  const far = await page.evaluate(async (set) => {
    const { pilot } = await import('/tools/engine/d75pilot.mjs'), { MARKS_75 } = await import('/src/game/direct/hall75Harness.ts');
    const e = window.__engine(), i = e.input, p = e.player, k = e.pieces.find((q) => q.kind === 'sentry'), go = pilot(MARKS_75[set], { looks: 4 }); e.isPaused = true; let held = 0;
    window.__marks = MARKS_75[set];
    window.__go = (n) => {
      let w;
      for (let f = 0; f < n; f++) {
        w = { x: p.x, y: p.y, vy: p.vy, g: p.grounded, heavy: !!k.halls?.length || !!k.hall, doors: k.halls ?? (k.hall ? [k.hall] : []), men: k.men.men.map((m) => ({ x: m.x, id: m.row.id, dust: m.row.dust, comes: !!m.row.comes, phase: m.phase, moss: m.moss, given: m.given })) };
        const pad = go(w); i.triggerTouchMove(pad.right ? 'right' : pad.left ? 'left' : 'none');
        if (pad.press) { i.releaseTouchUp(); i.triggerTouchUp(0); held = 1; } else if (held && !pad.jump) { i.releaseTouchUp(); held = 0; }
        if (pad.punch) i.triggerTouchPunch();
        e.update(1 / 30);
      }
      e.render(); return { x: Math.round(p.x), up: Math.round(1000 - p.y), hp: p.hp, men: w.men.map((m) => m.phase), moss: w.men.some((m) => m.moss > 0.9), gift: w.men[0].given, back: p.y < 500 && p.x < window.__marks.sill + 60, end: p.y < 430 && p.x > window.__marks.exit.x - 60, bye: k.log.some((q) => q.what === 'goodbye') && w.men.filter((m) => m.moss > 0.6).length >= 3 };
    };
    return MARKS_75[set].exit.x;
  }, setting);
  const marks = await page.evaluate(() => { const M = window.__marks; return { holes: M.holes, doors: M.doors.map((d) => d.door), beats: M.beats.map((b) => b.x0), pits: M.pits.map((q) => q.x0), walls: M.walls.map((q) => q.x), windows: M.windows, sill: M.sill }; });
  const H = marks.holes, B = marks.beats;
  const want = [['1-line', 500], ['1-letters', 2080], ['2-tip', B[1] + 60], ['2-present', 'gift'], ['3-cracks', B[2] + 420], ['3-sand', marks.pits[0] + 150], ['4-look-there', B[3] + 380], ['4-sand', marks.pits[1] + 190], ['5-pair', B[4] + 130], ['5-moss', 'moss'], ['6-tile', B[5] + 330], ['6-wall', marks.walls[0] - 60], ['6-wall-over', marks.walls[0] + 30], ['6-hole-stair', H[0][0] + 330], ['6-door', marks.doors[0] - 60], ['7-three', B[6] + 200], ['7-hole-hill', H[1][0] + 400],
    ['7-hole-valley', H[2][0] + 220], ['7-hole-valley-up', H[2][0] + 480], ['7-door', marks.doors[1] - 60], ['8-window', marks.windows[0] + 60], ['8-prints', marks.windows[0] + 500], ['8-judged', B[7] + 1300], ['8-hole-wide', H[3][0] + 120], ['8-hole-wide-end', H[3][0] + 420], ['8-hole-zigzag', H[4][0] + 400], ['9-hole-back', H[5][0] + 180], ['9-hole-back-over', H[5][0] + 330], ['9-one-by-one', H[5][1] + 215], ['9-hole-slabs', H[6][0] + 420], ['9-door', marks.doors[2] - 60], ['10-sill', marks.sill - 30], ['10-goodbye', 'bye'], ['10-back-over-them', 'back'], ['10-end', 'end']].filter((q) => !process.env.WHAT || process.env.WHAT.split(',').some((z) => q[0].startsWith(z)));
  let t = 0, still = 0, most = 0, was = 0; const film = !!process.env.CLIP; let k = 0;
  for (let n = 0; t < 400 && (n < want.length || film); t += 2 / 30) {
    const r = await page.evaluate(() => window.__go(2)); still = Math.abs(r.x - was) < 2 ? still + 2 / 30 : 0; most = Math.max(most, still); was = r.x;
    if (process.env.WHAT === 'end' && r.x < marks.sill - 40) continue;
    if (film) { await page.screenshot({ path: path.join(out, `${id}-${String(k++).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 75 }); if (r.x > far - 70 && r.up > 560) break; continue; }
    const w = want[n][1]; if (typeof w === 'number' ? r.x >= w : r[w]) { await page.waitForTimeout(w === 'bye' ? 0 : 300); await page.screenshot({ path: path.join(out, `${id}-${String(n).padStart(2, '0')}-${want[n][0]}.png`) }); n++; }
    if (r.x > far - 40 && r.up > 560) break;
  }
  console.log(id, setting, `${was > far - 90 ? 'OUT' : 'at x ' + was} after ${t.toFixed(1)} s, thumb still at most ${most.toFixed(1)} s`);
}));
await browser.close(); if (vite) { try { process.kill(-vite.pid); } catch { /* gone */ } }
