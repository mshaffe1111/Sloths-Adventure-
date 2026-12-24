/**
 * THE NINE LIT WORDS on the real page (ENG-W6HERD; litWord.ts, toy 7-73), on the smallest phone upright (320 x 568) and sideways, dark and lit: one picture of all nine, and the
 * measures no headless test has: the face is the game's, each slab fits the view beside him, how high a letter stands (css px).
 *   node tools/engine/litwords.mjs <out dir> [port]
 */
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), out = process.argv[2], port = Number(process.argv[3] || 5611), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(out, { recursive: true });
const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let log = ''; vite.stdout.on('data', (d) => (log += d)); for (let i = 0; i < 120 && !/Local:|ready in/.test(log); i++) await sleep(500);
const browser = await chromium.launch(); let bad = 0; const lines = [];
/** the toy open and standing: vite reloads the page once when it first meets new code, so it is asked for until it stays */
const open = async (page) => {
  await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
  for (let k = 0, stood = 0; k < 90; k++) {
    await sleep(1000);
    const s = await page.evaluate(() => (typeof window.__play !== 'function' ? 'no' : window.__engine?.()?.currentStage?.config?.id === '7-73' ? 'there' : 'play')).catch(() => 'no');
    if (s === 'there' && ++stood >= 6) return;
    if (s !== 'there') stood = 0;
    if (s === 'play' && k % 6 === 3) await page.evaluate(() => { window.__play('7-73'); }).catch(() => {});
  }
  throw new Error('the toy 7-73 does not open');
};
try {
  for (const [name, width, height] of [['upright', 320, 568], ['sideways', 568, 320]]) {
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errs = [];
    await ctx.route(/script\.google\.com/, (r) => r.abort()); page.on('pageerror', (e) => errs.push(e.message));
    await open(page); const words = await page.evaluate(() => window.__engine().pieces.find((q) => q.kind === 'litWord').rows.map((q) => ({ word: q.word, x: q.x, y: q.y })));
    const cut = async (q, i, state) => {
      const at = await page.evaluate(([x, y]) => { const e = window.__engine(), z = e.viewCssW / e.camera.viewportWidth; return { x: (x - e.camera.x) * z, y: (y - e.camera.y) * z, z }; }, [q.x, q.y]), half = [165 * at.z, 125 * at.z];
      await page.screenshot({ path: path.join(out, `w${i}-${state}-${name}.png`), clip: { x: Math.max(0, Math.min(width - 2 * half[0], at.x - half[0])), y: Math.max(0, at.y - 60 * at.z), width: Math.min(width, 2 * half[0]), height: Math.min(height - Math.max(0, at.y - 60 * at.z), 285 * at.z) } });
      // (is it IN the picture: how much of the slab's own place is the letters' light. The numbers alone once said that all nine read, and not one was drawn)
      at.light = Number(execFileSync('python3', ['-c', `
import sys
from PIL import Image
m = Image.open(sys.argv[1]).convert('RGB'); p = m.crop((0, 0, m.width, int(m.height * 0.42))).tobytes()
print(sum(1 for r, g, b in zip(p[0::3], p[1::3], p[2::3]) if r > 245 and 225 < g < 250 and 160 < b < 205) / (len(p) / 3))`, path.join(out, `w${i}-${state}-${name}.png`)]).toString());
      return at;
    };
    for (const [i, q] of words.entries()) {
      const stand = (x) => page.evaluate((x) => { const p = window.__engine().player; Object.assign(p, { x, vx: 0, facing: 1 }); }, x);
      await stand(q.x - 150); await sleep(900); const dark = i % 3 !== 2 ? await cut(q, i, 'dark') : null;
      await stand(q.x - 60); await sleep(4200); const at = await cut(q, i, 'lit');
      const m = await page.evaluate(async (word) => { const a = await import('/src/game/litWordArt.ts'), l = await import('/src/game/litWord.ts'), c = document.createElement('canvas').getContext('2d'); c.font = `800 ${l.LIT.size}px 'Outfit'`; const t = c.measureText(word.replace('.', '')); return { ...a.slabOf(word), cap: (t.actualBoundingBoxAscent + t.actualBoundingBoxDescent) / l.LIT.size, face: document.fonts.check(c.font), lit: window.__engine().pieces.find((z) => z.kind === 'litWord').runs.map((o) => o.u) }; }, q.word);
      const css = m.cap * 56 * at.z, left = at.x - (m.w / 2) * at.z, right = at.x + (m.w / 2) * at.z, ok = m.face && m.lit[i] === 1 && css >= 15 && left >= 0 && right <= width && at.light > 0.02 && (!dark || dark.light < 0.002); if (!ok) bad++;
      lines.push(`${ok ? 'ok ' : 'BAD'} ${name.padEnd(8)} ${q.word.padEnd(6)} slab ${Math.round(m.w)} x ${Math.round(m.h)} px, in the view ${Math.round(left)} to ${Math.round(right)} of ${width}; a letter ${css.toFixed(1)} css px (${m.cap.toFixed(2)} of its size); its light fills ${(at.light * 100).toFixed(1)} in 100 of the picture there${dark ? `, dark ${(dark.light * 100).toFixed(1)}` : ''}`);
    }
    if (errs.length) { bad++; lines.push(`page errors ${name}: ${errs.join(' | ').slice(0, 300)}`); }
    await ctx.close();
  }
} finally { await browser.close(); try { process.kill(-vite.pid); } catch { /* */ } }
console.log(lines.join('\n'), `\nlitwords: ${bad ? `${bad} BAD` : 'all nine read, both ways up'}`);
execFileSync('python3', ['-c', `
import sys, os
from PIL import Image
d = sys.argv[1]; W = Image.new('RGB', (3 * 500, 3 * 432 + 440), 'white')
for i in range(9): m = Image.open(os.path.join(d, f'w{i}-lit-upright.png')).convert('RGB'); W.paste(m.resize((490, int(490 * m.height / m.width))), ((i % 3) * 500, (i // 3) * 432))
for k, i in enumerate((0, 1, 4)): m = Image.open(os.path.join(d, f'w{i}-dark-upright.png')).convert('RGB'); W.paste(m.resize((490, int(490 * m.height / m.width))), (k * 500, 3 * 432 + 10))
W.save(os.path.join(d, 'nine-words.webp'), quality=84)`, out]);
process.exit(bad ? 1 : 0);
