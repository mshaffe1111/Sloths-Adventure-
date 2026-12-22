// ENG-ZOOMFLUSH (the lead's 5:00 PM): does the held set grow from stage to stage? One page: 1-1, then 4-9, then 1-1 again, switched in
// place by the dev build's window.__play (no reload, so every module's holdings carry over); after each, 10 s of play, then Chrome's memory
// dump (renderer private footprint, malloc, discardable) and how many times each clip sheet and the HUD sheet have been fetched so far
// (a held sheet is fetched once a session). node growth.mjs <url> <WxH>
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/tools/perf/spireprof.mjs')('playwright');
const [url, size = '915x412'] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const pg = await ctx.newPage();
await pg.addInitScript(() => { performance.setResourceTimingBufferSize(100000); window.__lives = 0; addEventListener('sloth-stage-live', () => { window.__lives++; }); });
await pg.goto(url, { timeout: 120000 }); await pg.waitForTimeout(2500);
await pg.evaluate(() => { for (let w = 1; w <= 11; w++) for (const k of ['w', 'm', 'g', 'n']) localStorage.setItem(`sloth_story_${k}${w}`, '1'); });
await pg.goto(`${url}?autostart=1&level=1-1`, { timeout: 180000 });
const cdp = await ctx.newCDPSession(pg);
const mb = (h) => (h ? Number(BigInt('0x' + h)) / 1e6 : 0);
async function dump(tag) {
  const ev = []; const on = (m) => ev.push(...m.value); cdp.on('Tracing.dataCollected', on);
  await cdp.send('Tracing.start', { traceConfig: { includedCategories: ['disabled-by-default-memory-infra'], memoryDumpConfig: { triggers: [] } } });
  await cdp.send('Tracing.requestMemoryDump', { deterministic: true, levelOfDetail: 'detailed' });
  const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); await done; cdp.off('Tracing.dataCollected', on);
  const procName = new Map(ev.filter((e) => e.ph === 'M' && e.name === 'process_name').map((e) => [e.pid, e.args.name]));
  const byPid = new Map();
  for (const d of ev.filter((e) => e.ph === 'v' && e.args?.dumps)) { if (!/Renderer/i.test(procName.get(d.pid) ?? '')) continue; const o = byPid.get(d.pid) ?? {}; const t = d.args.dumps.process_totals; if (t?.private_footprint_bytes) o.fp = mb(t.private_footprint_bytes); const al = d.args.dumps.allocators ?? {}; for (const k of ['malloc', 'partition_alloc', 'discardable', 'canvas']) if (al[k]?.attrs?.size) o[k] = mb(al[k].attrs.size.value); byPid.set(d.pid, o); }
  const f = await pg.evaluate(() => { const r = performance.getEntriesByType('resource').map((e) => e.name); const clips = r.filter((n) => /\/hero\/clips\//.test(n)); const per = {}; for (const n of clips) { const k = n.split('/').pop().split('?')[0]; per[k] = (per[k] ?? 0) + 1; } return { clipFetches: clips.length, sheets: Object.keys(per).length, most: Math.max(0, ...Object.values(per)), hud: r.filter((n) => /hud-atlas/.test(n)).length }; });
  for (const o of byPid.values()) console.log(`GROWTH ${size} ${tag}: renderer private footprint ${o.fp?.toFixed(0)} MB, malloc ${o.malloc?.toFixed(0)}, partition_alloc ${o.partition_alloc?.toFixed(0)}, discardable ${o.discardable?.toFixed(0)}, canvas ${o.canvas?.toFixed(0)} | clip sheet fetches ${f.clipFetches} (${f.sheets} sheets, most fetches of one ${f.most}), hud-atlas requests ${f.hud}`);
}
await pg.waitForFunction(() => window.__lives >= 1, null, { timeout: 120000, polling: 200 }); await pg.waitForTimeout(10000); await dump('1-1');
await pg.evaluate(() => window.__play('4-9')); await pg.waitForFunction(() => window.__lives >= 2, null, { timeout: 120000, polling: 200 }); await pg.waitForTimeout(10000); await dump('then 4-9');
await pg.evaluate(() => window.__play('1-1')); await pg.waitForFunction(() => window.__lives >= 3, null, { timeout: 120000, polling: 200 }); await pg.waitForTimeout(10000); await dump('then 1-1 again');
await b.close();
