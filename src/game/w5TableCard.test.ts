/**
 * A TABLE'S CARD IS SHOWN TO WHOEVER STANDS AT THE TABLE (w5Play.ts drawFront). 5-9's cure for a card seen from the room under its table asked for his feet a
 * body too low, and Meeca's words went out of 5-1, 5-2 and 5-3, all live, with every test green (DIRECT-58, 2026-12-23: found by holding live beside the join).
 * Every table card laid, both settings: read where he stands at it, on either side and over a hop; never from under it.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';

interface Table { x: number; y: number; card: string }
type W5 = { w5: { tables?: Table[] }; player: unknown; drawFront(c: CanvasRenderingContext2D, t: number, v: object): void };
/** the words drawn over him with his feet at (x, y) */
function read(w: W5, p: { x: number; y: number }, x: number, y: number): string {
  const said: string[] = [], state: Record<string, unknown> = { globalAlpha: 1 };
  const ctx = new Proxy(state, {
    get: (o, k: string) => (k in o ? o[k] : k === 'fillText' ? (s: string) => void said.push(s) : k === 'measureText' ? (s: string) => ({ width: s.length * 8 }) : k === 'getTransform' ? () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }) : k.startsWith('create') ? () => ({ addColorStop() {} }) : () => undefined),
    set: (o, k: string, v) => { o[k] = v; return true; },
  }) as unknown as CanvasRenderingContext2D;
  const was = [p.x, p.y];
  [p.x, p.y] = [x, y];
  // (as the engine's first step gives him to it)
  w.player = p;
  w.drawFront(ctx, 1, { x0: x - 600, x1: x + 600, y0: y - 400, y1: y + 300, zoom: 1 });
  [p.x, p.y] = was;
  return said.join(' ');
}

test('every table card laid in World 5 is read by him where he stands at its table, on its own floor, and never from under it', (t) => {
  const seen: string[] = [];
  for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s);
    for (const id of Object.keys(DIRECT_LEVELS).filter((q) => /^5-\d$/.test(q))) {
      const sim = new RealPlay(id, 1), e = sim.e as unknown as { w5: W5; player: { x: number; y: number } };
      for (const tb of e.w5.w5.tables ?? []) {
        for (const [dx, dy] of [[-150, 0], [0, 0], [150, 0], [-120, -100]]) assert.ok(read(e.w5, e.player, tb.x + dx, tb.y + dy).includes(tb.card), `${id} ${s}: "${tb.card}" is not up with his feet at ${tb.x + dx}, ${tb.y + dy}`);
        for (const dy of [130, 260, 600]) assert.ok(!read(e.w5, e.player, tb.x + 40, tb.y + dy).includes(tb.card), `${id} ${s}: "${tb.card}" is up from ${dy} px under its floor`);
        if (s === 'normal') seen.push(`${id} "${tb.card}"`);
      }
    }
  }
  setDifficulty('normal');
  assert.ok(seen.length >= 5, seen.join(', '));
  t.diagnostic(seen.join(', '));
});
