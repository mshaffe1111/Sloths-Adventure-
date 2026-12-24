import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/Sloths-Adventure-/')('playwright');
const rate = +(process.argv[2] ?? 1), b = await chromium.launch(), p = await b.newPage(); await p.goto('http://127.0.0.1:5346/src/assets/backdrops/w6-mid.webp'); const cdp = await p.context().newCDPSession(p); if (rate > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate });
console.log('slowed', rate, JSON.stringify(await p.evaluate(async () => {
  const W = await import('/src/game/openWaterArt.ts'), H = await import('/src/game/skyHours.ts'), out = {}; const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, done = (g) => g.getImageData(0, 0, 1, 1), t = (f) => { const a = performance.now(); f(); return +(performance.now() - a).toFixed(1); }, mid = (n, f) => { const r = Array.from({ length: n }, f).sort((x, y) => x - y); return r[n >> 1]; };
  const stem = Object.keys(H.SKY_HOURS)[0]; out.hours = Object.keys(H.SKY_HOURS).join();
  // a square of ground, as large as upright makes them: the hour laid on it
  const sq = () => { const c = mk(461, 461), g = c.getContext('2d'); g.fillStyle = '#6b4a30'; g.fillRect(0, 0, 461, 461); done(g); return g; };
  H.setSkyHour(stem); const hour = H.skyHour();
  out.hourOnASquare = mid(9, () => { const g = sq(); return t(() => { H.layHour(g, hour.earth, 0, 0, 461, 461, hour.pale); done(g); }); });
  // the same after one large canvas has gone through it (a wide stilt row): its scratch stays that large
  const big = mk(2400, 900).getContext('2d'); H.layHour(big, hour.wood, 0, 0, 2400, 900); done(big);
  out.hourOnASquareAfterABigOne = mid(9, () => { const g = sq(); return t(() => { H.layHour(g, hour.earth, 0, 0, 461, 461, hour.pale); done(g); }); });
  H.setSkyHour(null);
  // the stage starts: baked; the trees' strip comes in; then the first gray water he sees
  const scr = mk(780, 1688).getContext('2d'); scr.setTransform(1.7725, 0, 0, 1.7725, 0, 0); scr.imageSmoothingQuality = 'high'; const v = { x0: 0, x1: 440, y0: 0, y1: 952 }, row = { kind: 'gray', x0: 60, x1: 1200, y: 300, bed: 640 };
  out.warmAtTheStart = t(() => { W.warmOpenWater(true); W.warmDeep(row.bed - row.y); }); await new Promise((r) => setTimeout(r, 4000));
  out.firstGrayInPlay = t(() => { W.drawGrayBody(scr, row, v, row.x0, row.x1); done(scr); }); out.secondFrame = t(() => { W.drawGrayBody(scr, row, v, row.x0, row.x1); done(scr); });
  W.snapWater(scr); const lamps = [{ x: 250, r: 120 }], deep = (l) => t(() => { W.drawDeep(scr, row, [], lamps, 1, v, { l, r: true }); done(scr); });
  out.firstLitGray = deep(true); out.litGrayAFrame = mid(9, () => deep(true)); out.firstWhereClearWaterMeetsIt = deep(false); out.thatAFrame = mid(9, () => deep(false));
  // what a changing depth would cost (a tide on it)
  let d = 0; out.litGrayWithAMovingTop = mid(5, () => { row.y = 300 + (++d) * 1.3; return deep(true); });
  scr.imageSmoothingQuality = 'low'; row.y = 300; out.litGrayAFramePlain = mid(9, () => deep(true));
  return out; }), null, 1)); await b.close();
