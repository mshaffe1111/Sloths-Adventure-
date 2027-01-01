/**
 * The pictures on the How to Play pages that have no little scene of their own: each move done for real, on the running game, by a thumb, and photographed.
 *   node tools/menus/movePics.mjs <dev dist> <out> [ids]      writes <out>/<id>-<n>.png, a row of frames a move; the best one goes to src/assets/moves/<id>.webp at 640 x 400
 * The spots are those of tools/menus/movesProof.test.ts, which proves the words beside these pictures.
 */
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright'); const [, , D, O, only = ''] = process.argv; fs.mkdirSync(O, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html'; const f = path.join(D, u); if (!f.startsWith(D) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${srv.address().port}/?lessons=off`, b = await chromium.launch();
// a recipe: stage, where he stands, what the thumb does; `view` = world px across the picture, `at` = where he is in it (0..1), `n` frames `gap` ms apart. Steps: [what, ...]
const run = (d, until) => ['run', d, until], up = ['up'], lift = ['lift'], wait = (ms) => ['wait', ms], till = (c, ms = 8000) => ['till', c, ms], put = (x, y) => ['put', x, y], tap = ['tap'], slide = (x, y) => ['slide', x, y], hold = ['hold'];
const P = {
  net: { s: '4-5', go: [put(1480, 4200), wait(500), up, wait(800), slide(0, -60), wait(1200), lift] },
  moss: { s: '4-7', go: [put(13100, 3170), wait(400), run(1, 'p.x>13600')], gap: 130, at: [.4, .6] },
  feed: { s: '6-2', go: [put(6300, 734), wait(500), run(1, 'p.x>6405'), up], gap: 130 },
  basket: { s: '6-5', go: [put(4160, 1480), wait(400), run(1, "q('baskets').worn"), wait(500), lift], gap: 250 },
  wheel: { s: '6-7', go: [put(3980, 1500), wait(400), run(-1, 'p.x<3900||p.vx===0'), wait(200)], gap: 200 },
  cracked: { s: '7-1', go: [put(2120, 1780), wait(400), run(1, 'p.x>2290')], gap: 130 },
  head: { s: '7-4', go: [put(5510, 560), wait(900), slide(50, 0), wait(300), lift], gap: 250, sharp: 3 },
  push: { s: '7-7', go: [put(340, 840), wait(400), run(1, "q('stones').stones[0].r.phase==='roll'")], gap: 200 },
  bloom: { s: '8-2', go: [put(3250, 3498), wait(400), run(1, 'p.x>3290'), ['up2'], till("q('tapir').hangs", 2000), wait(500)], gap: 250, sharp: 3 },
  caught: { s: '8-3', go: [['js', "const t=q('chains'),m=t.row.monkeys[2],f=e.platforms.filter(a=>m.x>a.x&&m.x<a.x+a.width&&a.y>m.y).sort((a,b)=>a.y-b.y)[0];put(m.x-70,f.y)"], wait(400), run(1, "q('chains').by===2"), lift, wait(700)], gap: 220, view: 560, at: [.5, .65] },
  flowers: { s: '8-4', go: [wait(3500), put(12600, 2150), wait(3000), put(13900, 2200), wait(300), run(1, 'p.x>14020'), ['up2'], wait(900), lift, wait(3000), run(-1, "q('runs').runs[q('runs').at].lift>=0"), lift, wait(300)], gap: 250, view: 520 },
  moth: { s: '8-5', go: [wait(300), put(2480, 3300), wait(600), run(1, 'p.x>2500'), ['up2'], till("q('legs').legs.some(l=>l.on)", 2000), lift, wait(200)], gap: 250 },
  swoop: { s: '8-6', go: [wait(400), run(1, 'inp.thumbs'), lift, wait(1500), hold, till("q('crests').f.mode==='perch'&&q('crests').f.x>3300", 15000), lift, wait(700), hold, till("q('crests').f.x>3880"), lift], gap: 130, view: 560 },
  bridge: { s: '8-7', go: [wait(300), put(1560, 1500), wait(300), run(1, 'p.x>1640'), lift, wait(4000), run(-1, "q('land_').run.hangs"), lift, wait(700)], gap: 350, view: 480 },
  bump: { s: '8-8', go: [wait(300), put(760, 1200), wait(200), put(590, 1045), till("(b=>b.mode==='stroll'&&Math.abs(b.y-890)<3&&Math.abs(b.x-p.x)<30)(q('tree').tree.beasts[0])", 30000), up], gap: 120, at: [.5, .7] },
  call: { s: '8-9', go: [wait(500), run(1, 'p.x>800'), lift, wait(400), tap], gap: 250, view: 560 },
  stick: { s: '9-1', go: [put(700, 2820), wait(400), run(1, "q('trees').run.has"), lift, wait(500), ['upstay'], wait(900)], gap: 130, at: [.5, .6] },
  crust: { s: '9-2', go: [wait(1300), up], gap: 60, view: 440, at: [.5, .6] },
  over: { s: '9-3', go: [put(700, 760), wait(500), tap], gap: 200 },
  coals: { s: '9-4', go: [put(640, 1000), wait(200), run(1, 'p.x>690'), lift, till("q('flares').fires.list.some(c=>c.phase==='fly'&&c.x>p.x&&c.x-p.x<110)", 9000), up], gap: 60, view: 440, at: [.5, .4] },
  flip: { s: '9-5', go: [wait(300), put(2780, 6200), wait(300), run(1, 'inp.thumbs'), lift, wait(900), ['f', 60, 0], wait(700), ['f', 45, -45]], gap: 160, view: 480 },
  mud: { s: '9-6', go: [wait(300), put(300, 3946), wait(300), run(1, "q('splat').run.on")], gap: 200 },
  bend: { s: '9-7', go: [wait(300), put(1900, 12800), wait(300), run(1, "q('shots').state==='on'"), lift, wait(600), slide(-100, 0), wait(900)], gap: 200, view: 560, at: [.4, .6] },
  hands: { s: '9-9', go: [put(1240, 1000), wait(300), run(1, 'p.x>1370'), lift, put(1640, 770), wait(200), run(1, "q('rooms').now.it.held.length===2"), lift], gap: 200 },
};
const H = `const e=typeof window.__engine==='function'?window.__engine():window.__engine,p=e.player,inp=e.input,q=(h)=>e.pieces.find(z=>h in z),put=(x,y)=>{p.x=x;p.y=y;p.vx=0;p.vy=0;p.grounded=true};`;
const ids = only ? only.split(',') : Object.keys(P), jobs = [...ids], W = 844, V = 390; if (ids.some((i) => !P[i])) throw new Error('no such page');
await Promise.all([0, 1].map(async () => { for (let id; (id = jobs.shift());) { const r = P[id], ctx = await b.newContext({ viewport: { width: W, height: V }, deviceScaleFactor: r.sharp ?? 2, hasTouch: true, isMobile: true }), g = await ctx.newPage(), c = await ctx.newCDPSession(g);
  const js = (s) => g.evaluate(`(()=>{${H}${s}})()`), touch = (type, pts) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, i]) => ({ x, y, id: i })) }); let on = new Map();
  const down = (i, x, y) => { on.set(i, [x, y, i]); return touch('touchStart', [...on.values()]); }, move = (i, x, y) => { on.set(i, [x, y, i]); return touch('touchMove', [...on.values()]); }, off = (i) => { on.delete(i); return touch(on.size ? 'touchMove' : 'touchEnd', [...on.values()]).then(() => on.size ? null : null); };
  const flick = async (i, dx, dy, stay) => { await down(i, 590, 250); for (const k of [.4, .8, 1]) { await g.waitForTimeout(18); await move(i, 590 + dx * k, 250 + dy * k); } if (!stay) { await g.waitForTimeout(12); await off(i); } }, until = async (cond, ms) => { for (const t0 = Date.now(); Date.now() - t0 < ms; await g.waitForTimeout(16)) if (await js(`return !!(${cond})`)) return true; console.log(`${id}: never ${cond}`); return false; };
  try { await g.goto(base); await g.evaluate(() => { const L = localStorage; for (const k of ['howto_seen', 'coach_done']) L.setItem(`sloth_${k}`, '1'); L.setItem('sloth_difficulty', 'normal'); for (let w = 1; w < 11; w++) { L.setItem(`sloth_story_w${w}`, '1'); } L.setItem('sloth_skills', JSON.stringify(['shimmy', 'glide'])); }); await g.goto(base); await g.waitForFunction(() => window.__play); await g.evaluate((s) => window.__play(s), r.s);
    await g.waitForFunction(() => (typeof window.__engine==='function'?window.__engine():window.__engine)?.player); await g.waitForTimeout(2500); const bare = () => g.evaluate(() => { let c = [...document.querySelectorAll('canvas')].sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0]; for (; c && c !== document.body; c = c.parentElement) for (const s of c.parentElement.children) if (s !== c) s.style.setProperty('opacity', '0', 'important'); }); await bare(); // (see-through, not hidden: the thumb still finds the glass)
    for (const [what, a, z] of r.go) { if (what === 'put') await js(`put(${a},${z})`); else if (what === 'js') await js(a); else if (what === 'wait') await g.waitForTimeout(a); else if (what === 'till') await until(a, z); else if (what === 'lift') { for (const i of [...on.keys()]) await off(i); }
      else if (what === 'tap') { await down(1, 590, 200); await g.waitForTimeout(70); await off(1); } else if (what === 'hold') await down(1, 590, 200); else if (what === 'up') await flick(3, 0, -80); else if (what === 'up2') await flick(2, 0, -80); else if (what === 'upstay') await flick(1, 0, -80, true); else if (what === 'f') await flick(1, a, z);
      else if (what === 'slide') { await down(1, 250, 250); for (const k of [.3, .6, 1]) { await g.waitForTimeout(40); await move(1, 250 + a * k, 250 + z * k); } } else if (what === 'run') { await down(1, 200, 260); for (const k of [.3, .6, 1]) { await g.waitForTimeout(25); await move(1, 200 + 110 * a * k, 260); } await until(z, 9000); } }
    await bare(); for (let n = 0; n < (r.n ?? 8); n++) { const v = await js('return {x:p.x,y:p.y-24,cx:e.camera.x,cy:e.camera.y,z:e.zoom,vw:e.camera.viewportWidth}'), k = W / v.vw, w = Math.min(W, (r.view ?? 420) * k), h = Math.min(V, w / 1.6), ww = h * 1.6, [ax, ay] = r.at ?? [.5, .58], x = Math.max(0, Math.min(W - ww, (v.x - v.cx) * k - ax * ww)), y = Math.max(0, Math.min(V - h, (v.y - v.cy) * k - ay * h)); await g.screenshot({ path: path.join(O, `${id}-${n}.png`), clip: { x, y, width: ww, height: h } }); await g.waitForTimeout(r.gap ?? 200); }
    console.log(id, 'taken');
  } catch (err) { console.log(id, 'FAILED', String(err).slice(0, 200)); } await ctx.close(); } }));
await b.close(); srv.close();
