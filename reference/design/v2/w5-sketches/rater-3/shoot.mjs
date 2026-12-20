// Renders each 5-N.html beside this file to 5-N.png at 390x844 (pre-installed Playwright).
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { fileURLToPath } from 'url';
import path from 'path';
const here = path.dirname(fileURLToPath(import.meta.url));
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
for (let n = 1; n <= 9; n++) {
  await p.goto('file://' + path.join(here, `5-${n}.html`));
  await p.screenshot({ path: path.join(here, `5-${n}.png`) });
}
await b.close();
console.log('shot 9');
