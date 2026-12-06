/**
 * The draw check's SOURCE LOG (R-165.649, READY-31-a): which IMAGE each main-canvas drawImage comes from, how large it is drawn (device
 * px) and how far it is shrunk. Loaded beside instrument.js only when PERF_SRCLOG=1 (run.mjs); it changes no count the draw check judges.
 *
 * A baked canvas carries the names of the images drawn into it (and of the canvases drawn into it, so a bake of a bake keeps its source),
 * so a shrunk draw from a cached copy is still named by the shipped file it came from.
 * window.__srclog.dump() -> { [key]: { n, shrunk, downMax, downMin, devW, devH, srcW, srcH, rectW, rectH } }
 *   key       the image's file name (or 'canvas WxH <- name,name' for a bake)
 *   n         visible main-canvas draws counted (only inside a counted frame: window.__perf.inFrame)
 *   shrunk    of them, drawn shrunk more than 2.5x (source px per device px, the smaller side's ratio, as instrument.js counts it)
 *   downMin   the LEAST shrink of any draw (the largest draw relative to its source rect): the size its largest draw needs
 *   devW/devH the largest draw's device px; rectW/rectH that draw's source rect; srcW/srcH the whole image
 */
(() => {
  const P = CanvasRenderingContext2D.prototype;
  const orig = P.drawImage;
  const base = (s) => { try { return decodeURIComponent(new URL(s, location.href).pathname.split('/').pop()); } catch { return String(s).slice(-60); } };
  const tags = (img) => {
    if (img instanceof HTMLImageElement) return [base(img.currentSrc || img.src)];
    if (typeof ImageBitmap !== 'undefined' && img instanceof ImageBitmap) return img.__srcs ? [...img.__srcs] : [];
    return img && img.__srcs ? [...img.__srcs] : [];
  };
  const L = {};
  window.__srclog = { dump: () => L, reset: () => { for (const k of Object.keys(L)) delete L[k]; } };
  P.drawImage = function (img, ...a) {
    try {
      const target = this.canvas;
      const t = tags(img);
      const main = window.__perf && window.__perf.main === target;
      if (!main && target && t.length) {
        const s = target.__srcs || (target.__srcs = new Set());
        for (const x of t) if (s.size < 12) s.add(x);
      }
      if (main && window.__perf.inFrame) {
        const sw0 = img.naturalWidth || img.videoWidth || img.width || 0, sh0 = img.naturalHeight || img.videoHeight || img.height || 0;
        let dx, dy, dw, dh, sw = sw0, sh = sh0;
        if (a.length === 2) { [dx, dy] = a; dw = sw0; dh = sh0; }
        else if (a.length === 4) { [dx, dy, dw, dh] = a; }
        else { [, , sw, sh, dx, dy, dw, dh] = a; }
        const m = this.getTransform();
        const kx = Math.hypot(m.a, m.b), ky = Math.hypot(m.c, m.d);
        const W = Math.abs(dw) * kx, H = Math.abs(dh) * ky;
        // (visible: the transformed box's corners against the canvas)
        const xs = [], ys = [];
        for (const [u, v] of [[dx, dy], [dx + dw, dy], [dx, dy + dh], [dx + dw, dy + dh]]) { xs.push(m.a * u + m.c * v + m.e); ys.push(m.b * u + m.d * v + m.f); }
        const vis = Math.max(...xs) > 0 && Math.min(...xs) < target.width && Math.max(...ys) > 0 && Math.min(...ys) < target.height && W > 0 && H > 0;
        if (vis && sw0 > 0) {
          const key = img instanceof HTMLImageElement ? t[0] : `canvas ${sw0}x${sh0} <- ${t.join(',') || '(drawn in code)'}`;
          const down = Math.min(Math.abs(sw) / Math.max(1e-6, W), Math.abs(sh) / Math.max(1e-6, H));
          const r = L[key] || (L[key] = { n: 0, shrunk: 0, downMax: 0, downMin: Infinity, devW: 0, devH: 0, srcW: sw0, srcH: sh0, rectW: 0, rectH: 0 });
          r.n++;
          if (down > 2.5) r.shrunk++;
          if (down > r.downMax) r.downMax = down;
          if (down < r.downMin) { r.downMin = down; r.devW = Math.round(W); r.devH = Math.round(H); r.rectW = Math.round(Math.abs(sw)); r.rectH = Math.round(Math.abs(sh)); }
        }
      }
    } catch { /* the log never breaks a draw */ }
    return orig.call(this, img, ...a);
  };
})();
