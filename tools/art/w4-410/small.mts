/** 4-10's eagle where the story shows her (ENG-W5G): the level's own drawing (src/game/whosHigherHer.ts) of three poses, in a real browser, cut and packed: npx tsx tools/art/w4-410/small.mts -> src/assets/w4-410/her-small.webp, and the numbers for whosHigherSmall.ts */
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), R = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../..') + '/', W = 1100, H = 800, SC = 2.3;
const js = await build({ stdin: { contents: `import { drawHer, herPic } from '${R}src/game/whosHigherHer.ts'; import { Sky, SKY } from '${R}src/game/whosHigher.ts'; window.go = async () => { while (!herPic()) await new Promise((q) => setTimeout(q, 30)); const row = { x0: 0, x1: 900, floor: 0, lanes: [170, 450, 730], nest: { x: 772, h: 385 } }; return ['flies', 'angry', 'sits'].map((n) => { const c = document.createElement('canvas'); c.width = ${W}; c.height = ${H}; const g = c.getContext('2d'); g.translate(${W / 2}, ${H - 120}); g.scale(${SC}, ${SC}); const S = new Sky(row, SKY.normal, false, 3); S.x = 0; S.d = 1; if (n === 'sits') { S.mode = 'down'; S.t = 11; S.h = SKY.sits; } else { S.h = 150; S.mode = n === 'angry' ? 'marks' : 'glides'; } drawHer(g, S, n === 'angry' ? 0.62 : 1.05); return c.toDataURL('image/png'); }); };`, resolveDir: R, loader: 'ts' }, bundle: true, write: false, format: 'iife', define: { 'import.meta.url': '"http://x/src/game/a.ts"' } });
const b = await chromium.launch(), p = await b.newPage(); await p.route('**/*', (q: any) => { const u = new URL(q.request().url()), f = R + u.pathname.slice(1); return u.pathname === '/' ? q.fulfill({ contentType: 'text/html', body: '<body></body>' }) : fs.existsSync(f) ? q.fulfill({ body: fs.readFileSync(f) }) : q.fulfill({ status: 404 }); });
await p.goto('http://x/'); await p.addScriptTag({ content: js.outputFiles[0].text }); const pics: string[] = await p.evaluate(() => (window as any).go()); await b.close();
const dir = fs.mkdtempSync('/tmp/her-small-'); pics.forEach((u, i) => fs.writeFileSync(`${dir}/${i}.png`, Buffer.from(u.split(',')[1], 'base64')));
console.log(execFileSync('python3', ['-c', `
from PIL import Image
im=[Image.open('${dir}/%d.png'%i).convert('RGBA') for i in range(3)]; P={}; q=[]; x=0
for n,m in zip(['flies','angry','sits'],im):
    b=m.getbbox(); c=m.crop(b); P[n]=dict(x=x,y=0,w=c.width,h=c.height,footX=${W / 2}-b[0],footY=${H - 120}-b[1]); q.append((x,c)); x+=c.width+30
s=Image.new('RGBA',(x-30,max(c.height for _,c in q)))
for X,c in q: s.paste(c,(X,0))
s.save('${R}src/assets/w4-410/her-small.webp',quality=88,method=6); print(s.size,P)`]).toString());
