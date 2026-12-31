// The journal's drawn cards, saved (studio.ts says what): node tools/art/journal/studio.mjs [ids...]   (its own dev server; then frames.mts and pack.py)
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), PORT = 5391, only = process.argv.slice(2), out = 'tools/art/journal/drawn'; fs.mkdirSync(out, { recursive: true });
const srv = spawn('npx', ['vite', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore', detached: true });
try {
  for (let i = 0; i < 120; i++) { try { if ((await fetch(`http://127.0.0.1:${PORT}/tools/art/journal/studio.html`)).ok) break; } catch { /* not up yet */ } await new Promise((r) => setTimeout(r, 500)); }
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', (e) => console.log('page:', e.message));
  await p.goto(`http://127.0.0.1:${PORT}/tools/art/journal/studio.html`); await p.waitForFunction(() => window.studio?.warm(), null, { timeout: 60000 }).catch(() => console.log('some sheets are not in'));
  const ids = only.length ? only : await p.evaluate(() => window.studio.ids);
  for (const id of ids) { let u = ''; try { await p.evaluate((q) => window.studio.shot(q), id); await p.waitForTimeout(900); u = await p.evaluate((q) => window.studio.shot(q), id); } catch (e) { console.log(id, 'ERROR', String(e.message).split('\n').slice(0, 3).join(' | ').slice(0, 300)); continue; } if (!u) { console.log(id, 'EMPTY'); continue; } const f = Buffer.from(u.split(',')[1], 'base64'); fs.writeFileSync(`${out}/${id}.png`, f); console.log(id, f.length); }
  await b.close();
} finally { try { process.kill(-srv.pid); } catch { /* gone */ } }
