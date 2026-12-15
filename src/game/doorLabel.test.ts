/**
 * The open door's "Touch the door!" (sanctuaryDoor.ts) on the screen (ENG-CAM39 job 22): sideways at a shrine the label came up into
 * the HUD band along the top and the score badge covered it (3-7 after a pickup); with its door off the screen it was slid in from the
 * edge and floated, pointing at nothing, under the score badge (3-8 upright). Read by BEHAVIOUR: the door drawn into a context that
 * records where its words are written, under the very transform a phone's view would set. (Imports only the door, so it runs on the
 * build before: there it is red.)
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { drawSanctuaryDoor } from './sanctuaryDoor.ts';

const G = globalThis as unknown as Record<string, unknown>;
// (the painted gate's sheet "loads" at once, so the gate is drawn and the label after it)
G.Image = class {
  onload: (() => void) | null = null;
  width = 4096; height = 4096; naturalWidth = 4096; naturalHeight = 4096; complete = true;
  src = '';
  decode() { return Promise.resolve(); }
  constructor() { setTimeout(() => this.onload?.(), 0); }
};

/** a context `cssW` x `cssH` css px at 2 device px each, the door's foot at css (`cx`, `cy`), world px drawn at `zoom`; it records text */
function phone(cssW: number, cssH: number, cx: number, cy: number, zoom: number) {
  const dpr = 2;
  let m = { a: dpr * zoom, d: dpr * zoom, e: cx * dpr, f: cy * dpr };
  const stack: Array<typeof m> = [];
  const said: Array<{ text: string; xCss: number; yCss: number }> = [];
  const canvas = { width: cssW * dpr, height: cssH * dpr, clientWidth: cssW, clientHeight: cssH };
  const known: Record<string, unknown> = {
    canvas,
    save: () => void stack.push({ ...m }),
    restore: () => void (m = stack.pop() ?? m),
    translate: (x: number, y: number) => void (m = { ...m, e: m.e + m.a * x, f: m.f + m.d * y }),
    scale: (x: number, y: number) => void (m = { ...m, a: m.a * x, d: m.d * y }),
    getTransform: () => ({ ...m, b: 0, c: 0 }),
    measureText: (t: string) => ({ width: t.length * 8 }),
    fillText: (text: string, x: number, y: number) => void said.push({ text, xCss: (m.a * x + m.e) / dpr, yCss: (m.d * y + m.f) / dpr }),
    createRadialGradient: () => ({ addColorStop: () => {} }),
    createLinearGradient: () => ({ addColorStop: () => {} }),
  };
  const ctx = new Proxy(known, { get: (o, k: string) => (k in o ? o[k] : () => {}), set: (o, k: string, v) => ((o[k] = v), true) }) as unknown as CanvasRenderingContext2D;
  return { ctx, said };
}

const label = (said: Array<{ text: string; yCss: number; xCss: number }>) => said.find((s) => s.text === 'Touch the door!');

test('the door\'s words keep under the HUD band (sideways, the door high on the screen: 3-7 after a pickup); low on the screen they stay put', async () => {
  // (first draw loads the sheet)
  drawSanctuaryDoor(phone(844, 390, 400, 300, 0.722).ctx, 0, false, 0, 3, false);
  await new Promise((r) => setTimeout(r, 5));
  // sideways, the gate's foot at css y 193 as at 3-7's shrine: the words would sit at css ~98, in the band (112)
  const high = phone(844, 390, 757, 193, 0.722);
  drawSanctuaryDoor(high.ctx, 0, false, 0, 3, false);
  const h = label(high.said);
  assert.ok(h, 'the open door says it');
  assert.ok(h.yCss - 11 >= 112, `sideways its words' top at css ${Math.round(h.yCss - 11)}, inside the HUD band (112)`);
  // upright, the gate low on the screen: the words where they always were (over his head in the way through)
  const low = phone(390, 844, 284, 438, 0.886);
  drawSanctuaryDoor(low.ctx, 0, false, 0, 3, false);
  const l = label(low.said);
  assert.ok(l && Math.abs(l.yCss - (438 + (24 - 250 * 0.62) * 0.886)) < 0.5, `upright, low: moved (${l && l.yCss})`);
});

test('a door off the screen says nothing (no words slid in from the edge pointing at nothing: 3-8 upright)', async () => {
  drawSanctuaryDoor(phone(390, 844, 200, 400, 0.542).ctx, 0, false, 0, 3, false);
  await new Promise((r) => setTimeout(r, 5));
  const off = phone(390, 844, 439 + 60, 180, 0.542);
  drawSanctuaryDoor(off.ctx, 0, false, 0, 3, false);
  assert.equal(label(off.said), undefined, `its words drawn at css ${JSON.stringify(label(off.said))}`);
  // (on the screen near the edge: still said, slid in, labelSafe's rule)
  const edge = phone(390, 844, 380, 400, 0.886);
  drawSanctuaryDoor(edge.ctx, 0, false, 0, 3, false);
  assert.ok(label(edge.said), 'a door on the screen near its edge still says it');
});
