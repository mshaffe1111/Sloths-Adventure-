// Stills of the NEW SKILL! card (ENG-W4 1c): upright 390x844 and sideways 844x390 at 2x, touch, the card alone (skillcard.html), and the
// ribbon's and its heading's boxes. Needs the dev server: npx vite --port 5199 --strictPort, then
//   node tools/inspect/skillcard/shoot.cjs <out dir> <tag> [skill]
const { chromium } = require('playwright');
(async () => {
  const [out, tag = 'x', skill = 'glide'] = process.argv.slice(2);
  const b = await chromium.launch();
  for (const [w, h, name] of [[390, 844, 'upright'], [844, 390, 'sideways']]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    const p = await c.newPage();
    await p.goto(`http://localhost:5199/tools/inspect/skillcard/skillcard.html?skill=${skill}`);
    await p.waitForSelector('.sk-card'); await p.waitForTimeout(1500);
    const m = await p.evaluate(() => {
      const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; };
      return { heading: r('.clr-ribbon h2'), ribbon: r('.clr-ribbon'), svg: r('.clr-ribbon svg'), card: r('.sk-card') };
    });
    console.log(tag, name, JSON.stringify(m));
    await p.screenshot({ path: `${out}/${tag}-${name}.png` });
    await c.close();
  }
  await b.close();
})();
