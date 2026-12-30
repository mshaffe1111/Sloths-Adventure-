/**
 * World 9's big ones always have a belly (12-28: one who does not breathe lost it for the moment he was landed on; only legs and head lay there). Judged on what is drawn:
 *   npx tsx --test src/game/w9Belly.test.ts
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';

(globalThis as Record<string, unknown>).Image = class {
  onload: null | (() => void) = null; onerror: null | (() => void) = null;
  width = 2048; height = 2048; naturalWidth = 2048; naturalHeight = 2048; complete = true;
  set src(_u: string) { this.onload?.(); }
  decode() { return { then: (ok: () => void) => ok() }; }
};
/** a 2D context that keeps, of each picture, from where on its sheet it was taken and how full it was laid */
const recorder = () => { const drawn: Array<{ sx: number; sy: number; a: number; own: boolean }> = []; const g: Record<string, unknown> = { globalAlpha: 1, drawn, drawImage: (im: { mine?: unknown }, sx: number, sy: number) => drawn.push({ sx, sy, a: g.globalAlpha as number, own: !!im.mine }) };
  return new Proxy(g, { get: (o, k) => (k in o ? o[k as string] : () => undefined), set: (o, k, v) => { o[k as string] = v; return true; } }) as unknown as CanvasRenderingContext2D & { drawn: typeof drawn }; };
const own: Array<ReturnType<typeof recorder>> = [];
document.createElement = (() => { const c = recorder(); own.push(c); return { mine: true, width: 0, height: 0, getContext: () => c }; }) as unknown as typeof document.createElement;
const { drawJaguarBack, loadW9, wearW9 } = await import('./w9Paint.ts');
const { W9_PAINT } = await import('./w9PaintData.ts');
wearW9(true); for (const s of ['pepper', 'sleeper'] as const) loadW9(s);

test('a belly is there, whole, whoever breathes or not, struck or not, rolling or not', () => {
  const BELLIES = (['jag-flat', 'jag-belly', 'jag-full'] as const).map((n) => W9_PAINT[n]), isBelly = (d: { sx: number; sy: number }) => BELLIES.some((q) => d.sx >= q[1] && d.sx < q[1] + q[3] && d.sy === q[2]);
  for (const air of [undefined, 0, 0.2, 0.5, 0.7, 1]) for (const dent of [0, 12]) for (const rolls of [0, 1]) {
    const g = recorder(); for (const c of own) c.drawn.length = 0;
    drawJaguarBack(g, 0, 0, 1, 1, dent, air, false, rolls);
    const straight = g.drawn.filter((d) => !d.own && isBelly(d)), laid = own.flatMap((c) => c.drawn).filter(isBelly);
    assert.ok(straight.some((d) => d.a === 1) || laid.filter((d) => d.a === 1).length >= 18, `air ${air}, dent ${dent}, rolls ${rolls}: ${straight.length} straight, ${laid.length} laid, ${laid.filter((d) => d.a === 1).length} of them full`);
  }
});
