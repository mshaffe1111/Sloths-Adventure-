/**
 * THE PAGE BOT on 4-7's toys (ENG-47A piece 7): the dev server's real page, the toy played by a bot's hands on the keyboard (Right,
 * Space), upright 390x844 and sideways 844x390 at 2x, on the setting asked. Its rules are the bots' own (firsttimer.ts rideMoss): Right
 * on ground and on a level stop, nothing on a slope; a tap held a moment as a rock across the slope comes within 0.22-0.3 s of him; at a
 * lip over a drop, Jump pressed as it throws him and held to the ground. Stills at the moments named for the toy (`--moments`), and the
 * run's end: the hearts lost, the shrine reached, and the frame gaps over the whole run (rAF to rAF, as frameprof.cjs keeps them).
 *   npx tsx tools/inspect/pageSlideBot.mts <stage> <out dir> <normal|easy> [rocks|edge|roads|spray]
 *   STILLS=0 …: no stills (the frame gaps with no capture in them; the moments are not asked for), and every gap over 50 ms listed with
 *   where he was (x, on the moss or not, seconds into the run).
 * Prints one line a still, the run's line, then EXIT n (1: the shrine not reached, a heart or life lost, or a moment not reached).
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { mossPath, mossStep, type MossRun } from '../../src/game/mossSlide.ts';
const { chromium } = createRequire(import.meta.url)('playwright');

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const [stage, outDir, setting, kind = 'rocks'] = process.argv.slice(2);
if (!stage || !outDir || !['normal', 'easy'].includes(setting)) { console.error('usage: npx tsx tools/inspect/pageSlideBot.mts <stage> <out dir> <normal|easy> [rocks|edge|roads|spray]'); process.exit(2); }
const port = Number(process.env.PORT || 5201);
const stills = process.env.STILLS !== '0';
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);

type Rk = { x: number; land: number; phase: string; hit: boolean };
type S = { lip: number; x: number; y: number; vx: number; grounded: boolean; ride: { run: number; s: number; v: number } | null; rocks: Rk[]; reached: boolean; carried: boolean; over: boolean; hp: number; lives: number; cx: number; cy: number; vw: number; vh: number; floorUnder: number };
/** the stills to take: a name and its test on the page's state */
const MOMENTS: Record<string, Array<{ name: string; test: (s: S) => boolean }>> = {
  rocks: [
    { name: 'shadow', test: (s) => s.rocks.some((k) => k.phase === 'warn' && k.x > s.cx && k.x < s.cx + s.vw) },
    { name: 'rock-lies', test: (s) => s.rocks.some((k) => k.phase === 'lie' && (k.x - s.x) / (s.vx || 1) < 0.5 && k.x > s.x) },
    { name: 'over-rock', test: (s) => !s.grounded && s.rocks.some((k) => Math.abs(k.x - s.x) < 30) },
  ],
  // (the two roads: riding up to the run's first lip, and past it on whichever road he took)
  roads: [
    { name: 'at-lip', test: (s) => !!s.ride && s.x > s.lip - 160 && s.x < s.lip - 20 },
    { name: 'past-lip', test: (s) => s.x > s.lip + 160 },
  ],
  // (the side fall's spray: riding up to the lip, and out over the spray off it)
  spray: [
    { name: 'at-lip', test: (s) => !!s.ride && s.x > s.lip - 160 && s.x < s.lip - 20 },
    { name: 'in-spray', test: (s) => !s.ride && !s.grounded && s.x > s.lip + 120 },
  ],
  edge: [
    { name: 'at-shrine', test: (s) => s.reached && s.grounded },
    { name: 'sailing', test: (s) => s.carried && !s.grounded && s.y > s.floorUnder + 150 },
    { name: 'into-white', test: (s) => s.carried && s.y > s.floorUnder + 520 },
  ],
};

const browser = await chromium.launch();
let bad = 0;
for (const o of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r: { abort: () => void }) => r.abort());
  await ctx.addInitScript((d: string) => { try { localStorage.setItem('sloth_difficulty', d); } catch { /* none */ } }, setting);
  // (tsx names the functions this file hands the page with a helper of its own, __name: the page gets a do-nothing one)
  await ctx.addInitScript('globalThis.__name = (f) => f;');
  const page = await ctx.newPage();
  page.on('pageerror', (e: Error) => console.log('pageerror', e.message.slice(0, 200)));
  await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000; await sleep(1000)) if (await page.evaluate(() => typeof (window as any).__play === 'function').catch(() => false)) break;
  await sleep(2500);
  let ok = false;
  for (let tries = 0; tries < 10 && !ok; tries++) {
    await page.evaluate((s: string) => (window as any).__play(s, 1), stage).catch(() => {});
    await sleep(5000);
    ok = await page.evaluate((s: string) => { const e = (window as any).__engine?.(); return !!(e && e.currentStage?.config?.id === s && e.currentStage.moss?.length); }, stage).catch(() => false);
  }
  if (!ok) { console.log(stage, setting, o.id, 'NOT BUILT'); bad++; await ctx.close(); continue; }
  await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  const skip = page.getByText('Skip tips');
  if (await skip.count().catch(() => 0)) await skip.first().click({ timeout: 3000 }).catch(() => {});
  await sleep(1500);
  const runs: MossRun[] = await page.evaluate(() => (window as any).__engine().currentStage.moss);
  const paths = runs.map(mossPath);
  // (the first lip of the first run: an inner lip (two roads) or its lip end; the stills' lip moments read it)
  const r0 = runs[0], lipX = r0.lips?.length ? r0.pts[r0.lips[0]].x : r0.ends[1] === 'lip' ? r0.pts[r0.pts.length - 1].x : Infinity;
  const easy = setting === 'easy';
  // (the frame gaps, as frameprof.cjs keeps them)
  await page.evaluate(() => { const w = window as any; w.__g = []; w.__gl = []; let last = -1, t0 = -1; const f = (t: number) => { if (t0 < 0) t0 = t; if (last >= 0) { w.__g.push(t - last); if (t - last > 50) { const e = w.__engine(); w.__gl.push({ ms: Math.round(t - last), at: +((t - t0) / 1000).toFixed(2), x: Math.round(e.player.x), moss: !!e.mossRide, rocks: (e.pieces.find((k: { kind: string }) => k.kind === 'moss')?.rocksNow?.(e.gameTime, e.easy) ?? []).map((k: { phase: string }) => k.phase).join('/') }); } } last = t; requestAnimationFrame(f); }; requestAnimationFrame(f); const e = w.__engine(); if (e.lives < 5) e.lives = 9; });
  const read = (): Promise<S> => page.evaluate(() => {
    const e = (window as any).__engine(), p = e.player, c = e.camera;
    const pc = e.pieces.find((k: { kind: string }) => k.kind === 'moss');
    const under = e.platforms.filter((q: { x: number; width: number; y: number; broken?: boolean }) => !q.broken && p.x >= q.x - 40 && p.x <= q.x + q.width + 40 && q.y >= p.y - 2).sort((a: { y: number }, b: { y: number }) => a.y - b.y)[0];
    return { lip: 0, x: p.x, y: p.y, vx: p.vx, grounded: p.grounded, ride: e.mossRide ? { ...e.mossRide } : null, rocks: pc?.rocksNow?.(e.gameTime, e.easy) ?? [], reached: e.exitTotemReached, carried: e.heroCarried, over: e.isGameOver, hp: p.hp, lives: e.lives, cx: c.x, cy: c.y, vw: c.viewportWidth, vh: c.viewportHeight, floorUnder: e.currentStage.edgeExit?.floor ?? under?.y ?? p.y };
  });
  const readLip = async (): Promise<S> => ({ ...(await read()), lip: lipX });
  const s0 = await readLip();
  const moments = stills ? [...(MOMENTS[kind] ?? [])] : [];
  let right = false, space = false, holdTill = 0, leaf = false;
  const key = async (k: 'ArrowRight' | 'Space', down: boolean) => {
    if (k === 'ArrowRight' && right !== down) { right = down; await (down ? page.keyboard.down(k) : page.keyboard.up(k)); }
    if (k === 'Space' && space !== down) { space = down; await (down ? page.keyboard.down(k) : page.keyboard.up(k)); }
  };
  const t0 = Date.now();
  let s = s0;
  while (Date.now() - t0 < 60000 && !s.over) {
    s = await readLip();
    // (the hands: Right on ground and on a level stop; nothing on a slope)
    await key('ArrowRight', !s.reached && (!s.ride ? s.grounded : s.ride.v === 0));
    // (a rock coming: a tap held a moment)
    for (const k of s.rocks) {
      const tta = (k.x - s.x) / (s.vx || 1e-9);
      if (s.ride && !k.hit && ['warn', 'fall', 'lie'].includes(k.phase) && tta >= 0.22 && tta <= 0.3 && Date.now() > holdTill) { await key('Space', true); holdTill = Date.now() + 300; }
    }
    // (a lip over a drop: pressed as it throws him, held to the ground)
    if (s.ride && !leaf) {
      const c = { ...s.ride };
      const o2 = mossStep(paths, c, { dir: 0, easy }, 1 / 30);
      if (o2.kind === 'air' && s.floorUnder > s.y + 180) { await key('Space', true); leaf = true; }
    }
    if (leaf && s.grounded && !s.ride) leaf = false;
    if (!leaf && Date.now() > holdTill) await key('Space', false);
    const m = moments[0];
    if (m && m.test(s)) {
      moments.shift();
      await page.evaluate(() => (window as any).__engine().clearGuide?.());
      const f = path.join(outDir, `${stage}-${setting}-${m.name}-${o.id}.jpg`);
      await page.screenshot({ path: f, type: 'jpeg', quality: 75 });
      console.log('shot', f, JSON.stringify({ x: Math.round(s.x), y: Math.round(s.y), vx: Math.round(s.vx), rocks: s.rocks.map((k) => k.phase) }));
    }
    await sleep(8);
  }
  await key('ArrowRight', false);
  await key('Space', false);
  const g: number[] = await page.evaluate(() => (window as any).__g);
  const gl: unknown[] = await page.evaluate(() => (window as any).__gl);
  const sorted = [...g].sort((a, b) => a - b);
  const q = (k: number) => Math.round(sorted[Math.min(sorted.length - 1, Math.floor(k * sorted.length))]);
  const lost = s0.hp - s.hp, lives = s0.lives - s.lives;
  console.log(`run ${stage} ${setting} ${o.id}: shrine ${s.reached ? 'reached' : 'NOT reached'}, hearts lost ${lost}, lives lost ${lives}, moments missed ${moments.map((m) => m.name).join(',') || 'none'}; frame gaps n ${g.length} median ${q(0.5)} p95 ${q(0.95)} max ${Math.round(sorted[sorted.length - 1])} ms, over 50 ms ${g.filter((x) => x > 50).length} ${stills ? "(stills' captures included)" : '(NO stills)'}`);
  for (const k of gl) console.log('  gap over 50 ms', JSON.stringify(k));
  if (!s.reached || lost > 0 || lives > 0 || moments.length) bad++;
  await ctx.close();
}
await browser.close();
try { process.kill(-(vite.pid as number), 'SIGTERM'); } catch { vite.kill(); }
console.log(`EXIT ${bad ? 1 : 0}`);
process.exit(bad ? 1 : 0);
