// Render each sketch HTML to a 390x844 PNG (deviceScaleFactor 1: rough sketches, sized exactly as the brief asks).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
(async () => {
  const [src, out] = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  for (const f of fs.readdirSync(src).filter((n) => n.endsWith('.html')).sort()) {
    await page.goto('file://' + path.join(src, f));
    const png = path.join(out, f.replace('.html', '.png'));
    await page.screenshot({ path: png });
    console.log(png);
  }
  await browser.close();
})();
