// EVERY STORY PICTURE ON ONE SHEET (ENG-W5F, storyFaces.ts), on a dev page (npx vite --port 5601). DPR=1|2, PER and COLS a page, PART=i/n.
//   node tools/story-delivery/facesheet.mjs <port> <out dir> <tag> <screen> <scene|index list 'a:1,2;b:3' or 'all'> [boxes] : each picture through the game's own drawing, with the words box and buttons laid on as measured
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const DPR = Number(process.env.DPR ?? 2); const [port, out, tag, screen, which, boxes] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const SC = { upright: [390, 844, 594, [[12, 189, 17, 50], [250, 378, 10, 56]]], sideways: [844, 390, 246, [[20, 197, 17, 50], [696, 824, 10, 56]]], small: [667, 375, 236, [[20, 197, 17, 50], [519, 647, 10, 56]]], tablet: [1024, 768, 610, [[20, 197, 17, 50], [876, 1004, 10, 56]]] }[screen];
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 600, height: 400 } });
p.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 300)));
await p.goto(`http://127.0.0.1:${port}/story-reader.html`, { timeout: 120000 }); await p.waitForTimeout(1500);
await p.evaluate(async ([SC, boxes, DPR]) => {
  const L = await import('/src/game/sceneList.ts'), W = await import('/src/game/worldsData.ts'), F = await import('/src/game/finds.ts'), D = await import('/src/game/storyDirect.ts'), A = await import('/src/game/storyArt.ts');
  const Fc = boxes ? await import('/src/game/storyFaces.ts') : null;
  const [cw, ch, bot, btn] = SC, wide = cw / ch >= 1.3, w = Math.max(720, Math.min(1500, 540 * cw / ch)), k = cw / w, top = Math.max(0, ch / k - 540), H = cw >= 600 && ch < 600;
  const all = [...F.FINDS.map((f) => f.id), F.BONUS_FIND.id];
  window.S = Object.fromEntries(L.sceneList().map((e) => [e.id, L.scenePanels(e, { finds: all, thornHeart: true, bossName: (q) => W.WORLDS_DATA[q - 1].bossName })])); A.warmStoryCast(Object.values(window.S).flat(), Infinity); // (a story asks for its own cast: ENG-W6LEAF, 1-1)
  const c = document.createElement('canvas'); c.width = cw * DPR; c.height = ch * DPR; const x = c.getContext('2d', { alpha: false });
  const TW = cw > ch ? 300 : 150, TH = Math.round(TW * ch / cw);
  window.T = [TW, TH];
  window.draw = async (id, i, t) => {
    const ps = window.S[id], P = ps[i], d = D.directScene(ps)[i], sc = D.directedScene(P.scene, d, wide, P.speaker), chest = wide && !!d.noLift;
    const feet = wide ? Math.max(.5, Math.min(.95, (bot + 14) / ch - .06)) : Math.max(.5, Math.min(.95, (ch - 250) / ch - .02));
    A.preloadScenePlates([sc.plate]); A.preloadScenePhotos([sc.photo?.key]); A.preloadSceneCards([sc.card]);
    const free = { bottom: bot / k, buttons: btn.map((q) => ({ x0: q[0] / k, x1: q[1] / k, y0: q[2] / k, y1: q[3] / k })) };
    const go = () => { x.setTransform(1, 0, 0, 1, 0, 0); const s = c.width / w; x.setTransform(s, 0, 0, s, 0, top * s); A.drawStoryScene(x, sc, t, w, 540, wide && !chest ? .09 : 0, chest ? 1.5 : feet, top, feet, free); };
    go(); for (let q = 0; q < 12; q++) { await new Promise((r) => setTimeout(r, q < 2 ? 60 : 120)); if (!window.pending || q > 1) break; } if (!window.seen?.has(sc.plate + '')) { (window.seen ??= new Set()).add(sc.plate + ''); await new Promise((r) => setTimeout(r, 900)); } go();
    x.setTransform(DPR, 0, 0, DPR, 0, 0); x.fillStyle = 'rgba(12,28,18,.93)'; x.fillRect(12, bot + 14, cw - 24, ch - bot - 24); x.fillRect(20, bot, 90, 20); x.fillStyle = 'rgba(120,70,30,.95)'; for (const q of btn) x.fillRect(q[0], q[2], q[1] - q[0], q[3] - q[2]);
    if (Fc) { const o = { lift: wide && !chest ? .09 : 0, feetMax: chest ? 1.5 : feet, top, boxTop: feet, free, dev: DPR * k }; const pl = Fc.planPicture(sc, w, 540, o), v = Fc.storyView(sc, t, pl.w, 540, pl.o, pl.held), VH = 540 + pl.o.top; x.lineWidth = 2; for (const f of Fc.faceBoxes(sc, t, pl.w, 540)) { const q = Fc.inView(f, { z: v.z, fx: v.fx, cy: v.fy + v.lift * VH / v.z }, pl.w, VH), m = k / pl.back; x.strokeStyle = pl.held.includes(f.actor) ? '#4f4' : '#f33'; x.strokeRect(q.x0 * m, q.y0 * m, (q.x1 - q.x0) * m, (q.y1 - q.y0) * m); } }
    x.fillStyle = '#fff'; x.font = 'bold 26px sans-serif'; x.fillText(`${id} ${i} ${P.speaker}`, 26, ch - 40);
    const o = document.createElement('canvas'); o.width = TW * 1.5; o.height = TH * 1.5; const g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, o.width, o.height); return o;
  };
}, [SC, boxes, DPR]);
const jobs = await p.evaluate((which) => which === 'all' ? Object.entries(window.S).flatMap(([id, ps]) => ps.map((_, i) => [id, i])) : which.split(';').flatMap((q) => { const [id, l] = q.split(':'); return (l ? l.split(',').map(Number) : window.S[id].map((_, i) => i)).map((i) => [id, i]); }), which);
await p.evaluate(async () => { await window.draw('mid5', 1, 1); for (let q = 1; q <= 10; q++) for (const id of ['boss' + q, 'beaten' + q]) for (let i = 0; i < (window.S[id]?.length ?? 0); i += 2) await window.draw(id, i, 1); await new Promise((r) => setTimeout(r, 2500)); });
const [part, of] = (process.env.PART ?? '1/1').split('/').map(Number), PER = Number(process.env.PER ?? 40), COLS = Number(process.env.COLS ?? 5);
for (let n = 0, page = 0; n < jobs.length; n += PER, page++) {
  if (page % of !== part - 1) continue;
  const png = await p.evaluate(async ([list, COLS]) => {
    const [TW, TH] = window.T, W = Math.round(TW * 1.5) + 6, H = Math.round(TH * 1.5) + 6, s = document.createElement('canvas'); s.width = COLS * W; s.height = Math.ceil(list.length / COLS) * H; const g = s.getContext('2d');
    for (let q = 0; q < list.length; q++) g.drawImage(await window.draw(list[q][0], list[q][1], 4), (q % COLS) * W, Math.floor(q / COLS) * H);
    return s.toDataURL('image/jpeg', .82);
  }, [jobs.slice(n, n + PER), COLS]);
  fs.writeFileSync(`${out}/${tag}-${screen}-${String(page + 1).padStart(2, '0')}.jpg`, Buffer.from(png.split(',')[1], 'base64'));
}
await b.close(); console.log(tag, screen, jobs.length, 'pictures');
