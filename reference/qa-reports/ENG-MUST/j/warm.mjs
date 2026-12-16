// warm.mjs <port>: load the dev page once and wait, so the dev server's first dependency pass (and its reload) is done before a run
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/package.json')('playwright');
const b = await chromium.launch(); const p = await b.newPage();
await p.goto(`http://127.0.0.1:${process.argv[2]}/index.html`, { timeout: 300000 }).catch(() => {});
await new Promise((r) => setTimeout(r, 25000));
await p.reload({ timeout: 300000 }).catch(() => {});
await new Promise((r) => setTimeout(r, 10000));
await b.close();
