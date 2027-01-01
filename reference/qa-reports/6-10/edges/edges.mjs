// WHO OF THE CAST IS NEAR A SIDE EDGE: every story page drawn by the game's own drawing (dev page), every picture of a figure measured by its painted pixels
// node reference/qa-reports/6-10/edges/edges.mjs <port of a dev server: npx vite --port 5612> <s360|s390|s412|w844|w667> <out.jsonl> [regexp of scenes]
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port, screen, out, only = ''] = process.argv.slice(2);
const SC = { s360: [360, 800, 530, [[12, 189, 17, 50], [220, 348, 10, 56]]], s390: [390, 844, 594, [[12, 189, 17, 50], [250, 378, 10, 56]]], s412: [412, 915, 645, [[12, 189, 17, 50], [272, 400, 10, 56]]], w844: [844, 390, 246, [[20, 197, 17, 50], [696, 824, 10, 56]]], w667: [667, 375, 236, [[20, 197, 17, 50], [519, 647, 10, 56]]] }[screen];
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 600, height: 400 } }); p.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 200)));
await p.goto(`http://127.0.0.1:${port}/story-reader.html`, { timeout: 120000 }); await p.waitForTimeout(1500);
const ids = await p.evaluate(async ([SC, only]) => {
  const L = await import('/src/game/sceneList.ts'), W = await import('/src/game/worldsData.ts'), F = await import('/src/game/finds.ts'), D = await import('/src/game/storyDirect.ts'), A = await import('/src/game/storyArt.ts'), Fc = await import('/src/game/storyFaces.ts');
  const [cw, ch, bot, btn] = SC, { w, h, top, k, wide } = Fc.sceneSpace(cw, ch), all = [...F.FINDS.map((f) => f.id), F.BONUS_FIND.id];
  window.S = Object.fromEntries(L.sceneList().map((e) => [e.id, L.scenePanels(e, { finds: all, thornHeart: true, bossName: (q) => W.WORLDS_DATA[q - 1].bossName })])); A.warmStoryCast(Object.values(window.S).flat(), Infinity);
  const c = document.createElement('canvas'); c.width = cw * 2; c.height = ch * 2; const x = c.getContext('2d', { alpha: false });
  // what is opaque in a part of a picture (its own px), once for each part
  const opq = new Map(), tmp = document.createElement('canvas'), tx = tmp.getContext('2d', { willReadFrequently: true }), P = CanvasRenderingContext2D.prototype, di = P.drawImage; let rec = null;
  const name = (im) => (im.src ?? '').startsWith('data') ? 'data' : (im.src ?? '').split('?')[0].split('/').pop() || (im.__of ?? '');
  const part = (im, sx, sy, sw, sh) => { const key = `${name(im)}|${Math.round(sx)},${Math.round(sy)},${Math.round(sw)},${Math.round(sh)}`; let o = im.src ? opq.get(key) : null; if (!o) { const q = Math.min(1, 220 / Math.max(sw, sh)); tmp.width = Math.max(1, Math.round(sw * q)); tmp.height = Math.max(1, Math.round(sh * q)); di.call(tx, im, sx, sy, sw, sh, 0, 0, tmp.width, tmp.height); const d = tx.getImageData(0, 0, tmp.width, tmp.height).data; let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1; for (let i = 0, j = 3; j < d.length; i++, j += 4) if (d[j] > 110) { const X = i % tmp.width, Y = (i / tmp.width) | 0; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; } o = x1 < 0 ? [0, 0, 0, 0] : [x0 / tmp.width, (x1 + 1) / tmp.width, y0 / tmp.height, (y1 + 1) / tmp.height]; if (im.src) opq.set(key, o); } return o; };
  P.drawImage = function (im, ...a) { if (rec && this.canvas.width === rec.W && this.canvas.height === rec.H && this.globalAlpha > 0.3 && this.globalCompositeOperation === 'source-over') {
      const n = a.length, iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, [sx, sy, sw, sh, X, Y, WW, HH] = n === 8 ? a : n === 4 ? [0, 0, iw, ih, ...a] : [0, 0, iw, ih, a[0], a[1], iw, ih], m = this.getTransform();
      const box = (o) => { const xs = [], ys = []; for (const u of [o[0], o[1]]) for (const v of [o[2], o[3]]) { const px = X + u * WW, py = Y + v * HH; xs.push(m.a * px + m.c * py + m.e); ys.push(m.b * px + m.d * py + m.f); } return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; };
      const full = box([0, 1, 0, 1]); if (full[3] - full[2] > 28 && full[1] - full[0] < rec.W * 1.6 && iw * ih > 0 && !(im.width === rec.W && im.height === rec.H)) { try { const o = part(im, sx, sy, sw, sh); if (o[1] > o[0]) { const r = box(o); rec.L.push([name(im) || `canvas${iw}x${ih}`, ...r.map((v) => Math.round(v * 5) / 10)]); } } catch { rec.L.push(["?" + name(im), ...full.map((v) => v / 2)]); } } }
    return di.call(this, im, ...a); };
  window.go = (id, i, t, keep) => { const ps = window.S[id], Q = ps[i], d = D.directScene(ps)[i]; if (Q.closing || Q.scene.card || Q.scene.photo || Q.scene.lineup) return null; const sc = D.directedScene(Q.scene, d, wide, Q.speaker), chest = wide && !!d.noLift, feet = wide ? Math.max(.5, Math.min(.95, (bot + 14) / ch - .06)) : Math.max(.5, Math.min(.95, (ch - 250) / ch - .02));
    A.preloadScenePlates([sc.plate]); const free = { bottom: bot / k, buttons: btn.map((q) => ({ x0: q[0] / k, x1: q[1] / k, y0: q[2] / k, y1: q[3] / k })) }; rec = keep ? { W: c.width, H: c.height, L: [] } : null; x.setTransform(1 / k ** 0 * (c.width / w), 0, 0, c.width / w, 0, top * c.width / w); A.drawStoryScene(x, sc, t, w, 540, wide && !chest ? .09 : 0, chest ? 1.5 : feet, top, feet, free); const r = rec?.L; rec = null; return { L: r, cast: sc.actors.map((a) => `${a.kind}${a.cel ? ':' + a.cel : ''}${a.small ? ':' + a.small : ''}${a.world && a.kind === 'boss' ? a.world : ''}${a.portrait ? '(portrait)' : ''}@${a.x}`).join(' '), text: Q.text.slice(0, 50) }; };
  window.pic = () => c.toDataURL('image/jpeg', 0.8);
  return Object.entries(window.S).map(([id, ps]) => [id, ps.length]).filter(([id]) => !only || new RegExp(only).test(id));
}, [SC, only]);
const rows = []; for (const [id, n] of ids) {
  let was = 0; p.removeAllListeners('requestfinished'); let last = Date.now(); p.on('requestfinished', () => { last = Date.now(); });
  for (let q = 0; q < 2; q++) { await p.evaluate(([id, n]) => { for (let i = 0; i < n; i++) window.go(id, i, 1, false); }, [id, n]); last = Date.now(); while (Date.now() - last < 700) await p.waitForTimeout(150); }
  rows.push(...await p.evaluate(([id, n]) => { const out = []; for (let i = 0; i < n; i++) for (const t of [0.6, 2, 5, 9]) { const r = window.go(id, i, t, true); if (r) out.push({ id, i, t, ...r }); } return out; }, [id, n]));
}
fs.writeFileSync(out, rows.map((r) => JSON.stringify(r)).join('\n')); console.log(screen, rows.length); await b.close();
