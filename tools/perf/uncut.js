/**
 * Page-side, loaded by run.mjs with PERF_SHOT_SPOTS=1 (ENG-FALLDRAW): while window.__uncut is set, every draw onto the game's canvas
 * (window.__uncutCanvas) that ENG-FALLDRAW cut is put back as the base drew it, so one frame can be drawn both ways in the same page, from
 * the same state, and compared pixel for pixel:
 *   - a ground square (protoArt.ts squarePart: a square canvas ceil(260 s) wide, drawn at its scale s) drawn over its ink box: drawn whole,
 *     source (2 s, 2 s, 256 s, 256 s) to the world square (cx 256, cy 256, 256, 256), as the base did. (A square whose box was empty is
 *     not drawn at all and cannot be put back: such a square holds no paint by the box's own rule.)
 *   - a fall's faded body picture (w4FallsArt.ts fadedCols: a canvas the size of a body frame, 168, 233 or 355 x 598) drawn without its
 *     clear columns: drawn whole across, on the same mapping; so is a body drawn from its columns' own copy (bodyCols, ENG-FALLFRAME).
 *   - ENG-47DRAW's backdrop stop (scenery.ts setBackdropStop): a strip's foot, a mist puff or the lane's pool cut at the stop row, drawn
 *     whole; a fitted strip cut there, carried on down to the canvas's bottom.
 * window.__uncutCount counts the draws put back.
 */
(() => {
  const P = CanvasRenderingContext2D.prototype;
  const orig = P.drawImage;
  const BODY_W = new Set([168, 233, 355]);
  window.__uncutCount = 0;
  P.drawImage = function (img, ...a) {
    if (window.__uncut && this.canvas === window.__uncutCanvas && a.length === 8 && img && img.width && img.height) {
      const [sx, sy, sw, sh, dx, dy, dw, dh] = a;
      const W = img.width, H = img.height, s = sw / dw;
      if (W === H && s > 0 && Math.ceil(260 * s) === W && Math.abs(sh / dh - s) < 1e-9) {
        const cx = Math.round((dx - (sx - 2 * s) / s) / 256), cy = Math.round((dy - (sy - 2 * s) / s) / 256);
        if (sx !== 2 * s || sy !== 2 * s || sw !== 256 * s || sh !== 256 * s) {
          window.__uncutCount++;
          return orig.call(this, img, 2 * s, 2 * s, 256 * s, 256 * s, cx * 256, cy * 256, 256, 256);
        }
      } else if (window.__uncutStop !== false && ((W === 48 && H === 48) || (W === H && (W === 128 || W === 160))) && sx === 0 && sy === 0 && sw === W && sh < H) {
        // ENG-47DRAW's backdrop stop: a strip's foot (48 x 48), a mist puff (128) or the lane's pool (160) cut at the stop row, its rows
        // [0, sh): drawn whole, on the same mapping
        window.__uncutCount++;
        return orig.call(this, img, 0, 0, W, H, dx, dy, dw, (dh * H) / sh);
      } else if (window.__uncutStop !== false && img instanceof HTMLCanvasElement && W >= 1000 && (W & (W - 1)) !== 0 && sy + sh < H) {
        // ENG-47DRAW's backdrop stop: a fitted strip (scenery.ts drawFitted) cut short of the view's foot: its rows carried on down to the
        // canvas's bottom as drawFitted drew them (whole rows of the fit, at the same rate). A fit is never a power of two wide; the falls'
        // and other sheets are (2048)
        // (the backdrop is drawn before the world's camera move: no translation; a sprite sheet drawn in the world is not a fit)
        const m = this.getTransform(), k = m.d, per = dh / sh, want = Math.min(H - sy, Math.ceil((this.canvas.height / k - dy) / per - 1e-9));
        if (m.e === 0 && m.f === 0 && m.b === 0 && m.c === 0 && want > sh) {
          window.__uncutCount++;
          return orig.call(this, img, sx, sy, sw, want, dx, dy, dw, want * per);
        }
      } else if (img.fallWhole && H === 598) {
        // ENG-FALLFRAME: a faded body's visible columns drawn from their own copy (w4FallsArt.ts bodyCols): the whole faded picture they
        // were copied from, drawn across on the same mapping (its columns before fallC0 to the left)
        const k = dw / sw, Wp = img.fallWhole.width;
        window.__uncutCount++;
        return orig.call(this, img.fallWhole, 0, sy, Wp, sh, dx - (img.fallC0 + sx) * k, dy, Wp * k, dh);
      } else if (H === 598 && BODY_W.has(W) && (sx > 0 || sx + sw < W)) {
        const k = dw / sw;
        window.__uncutCount++;
        return orig.call(this, img, 0, sy, W, sh, dx - sx * k, dy, W * k, dh);
      }
    }
    return orig.call(this, img, ...a);
  };
})();
