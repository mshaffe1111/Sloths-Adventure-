/** 4-10's eagle where the story shows her (ENG-W5G): the level's own drawing (src/game/whosHigherHer.ts) of three poses (and beside her, after the level, the eaglet that has just hatched), in a real browser, cut and packed: npx tsx tools/art/w4-410/small.mts -> src/assets/w4-410/her-small.webp, and the numbers for whosHigherSmall.ts */
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), R = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../..') + '/', W = 1100, H = 960, SC = 2.3;
const js = await build({ stdin: { contents: `import { drawEgg, drawHer, herPic } from '${R}src/game/whosHigherHer.ts'; import { Sky, SKY } from '${R}src/game/whosHigher.ts'; window.go = async () => { while (!herPic()) await new Promise((q) => setTimeout(q, 30)); const row = { x0: 0, x1: 900, floor: 0, lanes: [170, 450, 730], nest: { x: 772, h: 385 } }; return ['flies', 'angry', 'sits'].map((n) => { const c = document.createElement('canvas'); c.width = ${W}; c.height = ${H}; const g = c.getContext('2d'); g.translate(${W / 2}, ${H - 280}); g.scale(${SC}, ${SC}); const S = new Sky(row, SKY.normal, false, 3); S.x = 0; S.d = 1; if (n === 'sits') { S.mode = 'down'; S.t = 11; S.h = SKY.sits; } else { S.h = 150; S.mode = n === 'angry' ? 'marks' : 'glides'; } drawHer(g, S, n === 'angry' ? 0.62 : 1.05); if (n === 'sits') drawEgg(g, 121, -24, 0.05, 1, 0); /* (just hatched, in its shell, under her far wing: ART-W6) */ return c.toDataURL('image/png'); }); };`, resolveDir: R, loader: 'ts' }, bundle: true, write: false, format: 'iife', define: { 'import.meta.url': '"http://x/src/game/a.ts"' } });
const b = await chromium.launch(), p = await b.newPage(); await p.route('**/*', (q: any) => { const u = new URL(q.request().url()), f = R + u.pathname.slice(1); return u.pathname === '/' ? q.fulfill({ contentType: 'text/html', body: '<body></body>' }) : fs.existsSync(f) ? q.fulfill({ body: fs.readFileSync(f) }) : q.fulfill({ status: 404 }); });
await p.goto('http://x/'); await p.addScriptTag({ content: js.outputFiles[0].text }); const pics: string[] = await p.evaluate(() => (window as any).go()); await b.close();
const dir = fs.mkdtempSync('/tmp/her-small-'); pics.forEach((u, i) => fs.writeFileSync(`${dir}/${i}.png`, Buffer.from(u.split(',')[1], 'base64')));
console.log(execFileSync('python3', ['-c', `
from PIL import Image, ImageChops, ImageEnhance
im=[Image.open('${dir}/%d.png'%i).convert('RGBA') for i in range(3)]; P={}; q=[]; x=0
# (she lies on a stone of 4-9's, and that runs out into the dark under it: in the talk her feet are always held over the words' card, and on nothing she lay in the air. The lead, 12-30)
def stone():
    A='${R}src/assets/w4-49/'; load=lambda n: Image.open(A+n+'.webp').convert('RGBA'); L,M,E=[load('ledge-lip-'+n) for n in ('capL','mid','capR')]; lip=Image.new('RGBA',(576,76)); lip.paste(L.crop((0,0,48,76)),(0,0)); lip.paste(M.crop((0,0,480,76)),(48,0)); lip.paste(E.crop((0,0,48,76)),(528,0)); lip=lip.resize((760,96),Image.LANCZOS)
    w=load('spire-wall').resize((360,722),Image.LANCZOS); o=Image.new('RGBA',(760,250)); body=Image.new('RGBA',(700,176)); [body.paste(w.crop((0,200,360,376)),(x,0)) for x in (0,360)]
    fade=Image.new('L',(700,176)); px=fade.load()
    for y in range(176):
        for x in range(700): px[x,y]=int(255*max(0,1-y/170)**1.2*min(1,min(x,699-x)/60))
    body=ImageEnhance.Brightness(body).enhance(0.5); body.putalpha(ImageChops.multiply(body.getchannel('A'),fade)); o.alpha_composite(body,(30,74)); lip=ImageEnhance.Brightness(lip).enhance(0.8); o.alpha_composite(lip,(0,0)); al=o.getchannel('A'); o=ImageEnhance.Color(o).enhance(0.55); o.putalpha(al); return o
q3=stone(); big=Image.new('RGBA',im[2].size); big.alpha_composite(q3,(${W / 2}-388,${H - 280}-9)); big.alpha_composite(im[2]); im[2]=big
for n,m in zip(['flies','angry','sits'],im):
    b=m.getbbox(); c=m.crop(b); P[n]=dict(x=x,y=0,w=c.width,h=c.height,footX=${W / 2}-b[0],footY=${H - 280}-b[1]); q.append((x,c)); x+=c.width+30
s=Image.new('RGBA',(x-30,max(c.height for _,c in q)))
for X,c in q: s.paste(c,(X,0))
s.save('${R}src/assets/w4-410/her-small.webp',quality=88,method=6); print(s.size,P)`]).toString());
