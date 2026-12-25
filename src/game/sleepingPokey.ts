/**
 * sleepingPokey — HE LIES CURLED UP ASLEEP, himself, as the story has him (story/hd/pokey-3.webp, the frame `sleep`): for a level that ends with him in bed (nightTreeArt.ts; ENG-W6LIGHTS). One page of his
 * story pictures, not all of them. READ-2, cold, 12-24, at the last picture of 8-8, where a stand-in lay in his bed: "who is that?"
 */
import { trackAtlas } from './atlasLoader.ts';
import { HD_POKEY_FRAMES } from './storyHdData_pokey.ts';

const URL_ = new URL('../assets/story/hd/pokey-3.webp', import.meta.url).href, F = HD_POKEY_FRAMES.sleep;
let page: HTMLImageElement | null = null, ready = false;
/** start fetching him (cheap to call again) */
export function warmSleepingPokey(): void { if (page || typeof Image === 'undefined') return; const img = new Image(); page = img; trackAtlas(img, URL_, () => { ready = true; }, () => { page = null; }); }
/** he lies with his middle at x, the ground at y, `wide` px wide, his face to the side `d`; `breath` 0 to 1. False: his picture is not here yet */
export function drawSleepingPokey(c: CanvasRenderingContext2D, x: number, y: number, wide: number, d: -1 | 1, breath: number): boolean {
  warmSleepingPokey(); if (!ready || !page) return false;
  const k = wide / (F.w - 2 * F.m); c.save(); c.translate(x, y); c.scale(d, 1 + 0.025 * breath); c.drawImage(page, F.x, F.y, F.w, F.h, -F.w / 2 * k, -(F.h - F.m) * k, F.w * k, F.h * k); c.restore(); return true;
}
