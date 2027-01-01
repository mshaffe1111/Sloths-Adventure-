// The front page's name, cut by the title's own knife, as one still: node tools/art/front/name.mjs  (writes src/assets/front/name.webp; the letters alone, on nothing)
// (the cutting itself, chisel.ts, was drawn on every phone at every start; the still is laid over the log stroke by stroke, src/front/front.ts)
import { createRequire } from 'node:module';import fs from 'node:fs';import { execFileSync } from 'node:child_process';
const { chromium } = createRequire('/opt/node-tools/node_modules/')('playwright');
const js = execFileSync('node_modules/.bin/esbuild', ['tools/art/front/chisel.ts', '--bundle', '--format=iife', '--global-name=C'], { maxBuffer: 1e8 }).toString();
const b = await chromium.launch(), p = await b.newPage(); await p.setContent('<canvas id=c></canvas>'); await p.addScriptTag({ content: js });
const d = await p.evaluate(() => C.bake(document.getElementById('c'), 900)); fs.writeFileSync('/tmp/name.png', Buffer.from(d.split(',')[1], 'base64')); await b.close();
execFileSync('python3', ['-c', "from PIL import Image;im=Image.open('/tmp/name.png');im.save('src/assets/front/name.webp',quality=58,method=6,alpha_quality=60);print(im.size,im.getbbox())"], { stdio: 'inherit' });
console.log(fs.statSync('src/assets/front/name.webp').size);
