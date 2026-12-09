/**
 * dripArt — a DRIP (barRows.ts 'drips': a pod with no vine, on a stage beat; podfall.ts), PAINTED (humArtData.ts DRIP_ART; the lead's
 * Hugging Face cut, 12-09). What it is doing comes from podfall.ts podAt alone (its timing is the pod's, untouched):
 *
 *   idle   a new drop at the stalactite's tip, at the swell's start (DRIP_ART.swell0 of its size), coming in over the beat's quiet;
 *   warn   the tell: the drop SWELLS from swell0 to its full size through the tell, trembling a little as it nears letting go;
 *   fall   the falling drop (drip-fall), its tip at the drop's bottom (podfall's y);
 *   burst  the splash (drip-splash-a or -b, and mirrored or not: both picked by the drip's index, never per frame), its foot where the
 *          drop lands, for DRIP_ART.splashFor s from the landing, fading out over its last part; then nothing until the beat's quiet.
 *
 * It hangs from World 3's painted STALACTITE (w3-props#stalactite, STALACTITE_ART; the lead's ruling 12-09): its tip DRIP_ART.hang over the
 * column's top (`p.top`, where podAt's fall starts), the drop's top at the tip, so the drop swells DOWN to where it lets go.
 * Every picture is baked at twice its drawn size (humArt.ts), never shrunk in a frame; no shape is drawn in code.
 */
import { dripPic } from './humArt.ts';
import { DRIP_ART, HUM_PIC, STALACTITE_ART } from './humArtData.ts';
import { POD, type PodColumn, type PodState } from './podfall.ts';

/** a drip's splash: which picture (a or b) and whether mirrored, from its index alone (the same every time it bursts) */
export function dripSplash(id: number): { pic: 'splashA' | 'splashB'; flip: boolean } {
  const h = (Math.imul(id + 1, 2654435761) >>> 0) % 4;
  return { pic: h & 1 ? 'splashB' : 'splashA', flip: (h & 2) !== 0 };
}

/** what a drip shows now: its picture, its size against its full size, and its alpha (none: nothing drawn). For the drawer and a test's eye */
export function dripLook(p: Pick<PodColumn, 'id'>, s: PodState): { pic: 'hang' | 'fall' | 'splashA' | 'splashB'; scale: number; alpha: number; flip: boolean } | null {
  if (s.phase === 'idle') return { pic: 'hang', scale: DRIP_ART.swell0, alpha: Math.min(1, s.u * 4), flip: false };
  if (s.phase === 'warn') return { pic: 'hang', scale: DRIP_ART.swell0 + (1 - DRIP_ART.swell0) * s.u, alpha: 1, flip: false };
  if (s.phase === 'fall') return { pic: 'fall', scale: 1, alpha: 1, flip: false };
  if (s.phase === 'burst') {
    const since = s.u * POD.burst;
    if (since >= DRIP_ART.splashFor) return null;
    const sp = dripSplash(p.id);
    // (full for its first half, then fading out to nothing at splashFor)
    const f = since / DRIP_ART.splashFor;
    return { pic: sp.pic, scale: 1, alpha: f < 0.5 ? 1 : Math.max(0, 1 - (f - 0.5) * 2), flip: sp.flip };
  }
  return null;
}

/** draw one drip at its phase (world px) */
export function drawDrip(ctx: CanvasRenderingContext2D, p: PodColumn, s: PodState, t: number): void {
  // the stalactite it hangs from, whatever the drop is doing: its tip right over the drop's top
  const st = dripPic('stalactite');
  if (st) {
    const S = HUM_PIC.stalactite, w = STALACTITE_ART.w, h = (w * S.h) / S.w;
    ctx.drawImage(st, p.x - w * STALACTITE_ART.tipX, p.top - DRIP_ART.hang - h, w, h);
  }
  const look = dripLook(p, s);
  if (!look || look.alpha <= 0.01) return;
  const pic = dripPic(look.pic);
  if (!pic) return;
  const P = HUM_PIC[look.pic];
  ctx.save();
  ctx.globalAlpha = look.alpha;
  if (look.pic === 'hang') {
    // (its top at the stalactite's tip, swelling down to the column's top at its full size; a tremble as the tell nears its end)
    const h = DRIP_ART.hang * look.scale, w = (h * P.w) / P.h;
    const shake = s.phase === 'warn' ? Math.sin(t * 34 + p.id) * 1.2 * s.u * s.u : 0;
    ctx.drawImage(pic, p.x - w / 2 + shake, p.top - DRIP_ART.hang, w, h);
  } else if (look.pic === 'fall') {
    const h = DRIP_ART.fall, w = (h * P.w) / P.h;
    ctx.drawImage(pic, p.x - w / 2, s.y - h, w, h);
  } else {
    const w = DRIP_ART.splash, h = (w * P.h) / P.w;
    if (look.flip) {
      ctx.translate(p.x, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(pic, -w / 2, p.land - h, w, h);
    } else ctx.drawImage(pic, p.x - w / 2, p.land - h, w, h);
  }
  ctx.restore();
}
