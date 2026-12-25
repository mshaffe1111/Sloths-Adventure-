/** THE MAP'S SMALL PICTURES OF THE WORLDS (VistaCanvas.tsx: renderVista at time 0) fetch no sheet of the bosses': World 10's was painted in the very blink of its lightning, and everybody who opened the map
 *  fetched 507 KB for the bolt (ENG-W6MUD, 12-25) */
import './headlessDom.ts';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

/** a drawing surface that takes everything (weatherDrift.test.ts has the same) */
const sheet = (): CanvasRenderingContext2D => new Proxy({ globalAlpha: 1, globalCompositeOperation: 'source-over', fillStyle: '#000', strokeStyle: '#000', lineWidth: 1 } as Record<string | symbol, unknown>, {
  get: (t, k) => (k === 'canvas' ? { width: 128, height: 128 } : k === 'getTransform' ? () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }) : /^create/.test(String(k)) ? () => ({ addColorStop() {} }) : k in t ? t[k] : () => {}),
  set: (t, k, v) => { t[k] = v; return true; },
}) as unknown as CanvasRenderingContext2D;
const asked: string[] = [];
class Watched extends EventTarget { width = 0; height = 0; naturalWidth = 0; naturalHeight = 0; complete = false; decoding = ''; #src = ''; get src() { return this.#src; } set src(u: string) { this.#src = u; asked.push(String(u)); } decode() { return new Promise<void>(() => {}); } }
(globalThis as unknown as { Image: unknown }).Image = Watched;
const { renderOverlayWeather } = await import('./scenery.ts');
/** the last and topmost thing of a picture, the world's weather with its lightning, at `time` */
const picture = (world: number, time: number): boolean => { asked.length = 0; renderOverlayWeather(sheet(), world, 900, 190, 128, time, true, true); return asked.some((u) => /boss-fx/.test(u)); };

test('no world\'s small picture on the map asks for the bosses\' sheet; the lightning a moment later does', () => {
  assert.match(readFileSync(new URL('../components/VistaCanvas.tsx', import.meta.url), 'utf8'), /renderVista\(c, world, 900, 190, 128, 0, true/, 'they are taken at time 0');
  for (let w = 1; w <= 10; w++) assert.equal(picture(w, 0), false, `World ${w}`);
  assert.equal(picture(10, 0.05), true, 'the flash itself has its bolt');
});
