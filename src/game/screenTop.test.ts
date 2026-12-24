/** What hangs in front of the camera from the screen's top edge (life.ts renderLifeFront): nothing in World 7 (the lead, 12-23) and nothing in World 6 (0.10.22, 1b4c1f8b1: its lines came down out of an open sky), in every other world as ever.  npx tsx --test src/game/screenTop.test.ts */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { renderLifeFront } from './life.ts';
import { lookFor } from './scenery.ts';

test('Worlds 6 and 7 hang nothing from the top of the screen, wherever the view is; the other eight as many as ever', () => {
  // (canvases that take any call: only what is put on the screen is counted)
  const any = (): unknown => new Proxy({} as Record<string, unknown>, { get: (o, k) => (k === Symbol.toPrimitive ? () => 0 : k in o ? o[k as string] : () => any()), set: (o, k, v) => { o[k as string] = v; return true; } });
  const doc = document as unknown as { createElement: unknown }, was = doc.createElement;
  doc.createElement = () => ({ width: 0, height: 0, getContext: any });
  const drawn = (w: number) => { let n = 0; const g = new Proxy({} as Record<string, unknown>, { get: (o, k) => (k === 'drawImage' ? () => { n++; } : k in o ? o[k as string] : () => {}), set: (o, k, v) => { o[k as string] = v; return true; } }); for (let x = 0; x < 9000; x += 300) renderLifeFront(g as never, lookFor(w), w, x, 844, 390, x / 100); return n; };
  const all = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(drawn);
  doc.createElement = was;
  assert.deepEqual([all[5], all[6]], [0, 0]);
  assert.ok(all.every((n, i) => i === 5 || i === 6 || (n > 20 && n === all[0])), JSON.stringify(all));
});
