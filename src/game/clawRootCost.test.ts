/** What a great trunk may cost (DIRECT-62: a third of a frame of 6-2 upright went into the air of its pictures): each picture is no bigger than its wood that shows. */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { barkLit, CLAW_ROOT_PIECE, dressOf, mossNow } from './pieces/clawRootPiece.ts';
import { SKY_HOURS, setSkyHour } from './skyHours.ts';

/** the trunk drawn once over this water: every picture put down (its canvas, and the smoothing it was put down with), and the smoothing after */
function drawn(water: { y: number; clear?: boolean } | undefined, how: 'gray' | 'clear') {
  const real = document.createElement, soft = { addColorStop() {} };
  (document as { createElement: unknown }).createElement = () => { const g: unknown = new Proxy({}, { get: (_t, k) => (k === 'canvas' ? c : k === 'getImageData' || k === 'createImageData' ? () => ({ data: new Uint8ClampedArray(1 << 16) }) : () => soft), set: () => true }), c = { width: 0, height: 0, getContext: () => g }; return c; };
  try {
    const wet = water && { ...water, clear: how === 'clear' };
    const stage = { clawRoots: [{ id: 1, x0: 1000, x1: 1700, y: 628, thick: 38, trunk: { x0: 1200, x1: 1380 }, stilts: [0.1, 0.5, 0.9].map((u) => ({ u, x: 1200 + 180 * u, y: 1020, water: wet })) }], openWater: [] };
    const view = { x: 1050, y: 0, w: 390, h: 844, zoom: 0.886 }, host = { view, t: 1, player: {}, platforms: [] } as never, piece = CLAW_ROOT_PIECE.start(stage as never, host)!;
    const put: Array<{ w: number; h: number; to: number[]; q: string }> = [], ctx = { globalAlpha: 1, imageSmoothingQuality: 'high', drawImage(c: { width: number; height: number }, ...a: number[]) { put.push({ w: c.width, h: c.height, to: a.length === 4 ? a : a.slice(4), q: this.imageSmoothingQuality }); }, save() {}, restore() {}, beginPath() {}, rect() {}, clip() {} };
    for (const l of piece.layers) piece.draw!(ctx as never, l, host);
    return { put, after: ctx.imageSmoothingQuality };
  } finally { (document as { createElement: unknown }).createElement = real; }
}

test('a great trunk\'s pictures: its length as wide as its wood, its stilts no deeper than gray water lets them be seen; smoothed plainly, and the smoothing put back', () => {
  const gray = drawn({ y: 752 }, 'gray'), clear = drawn({ y: 752 }, 'clear');
  assert.equal(gray.after, 'high');
  assert.ok(gray.put.length >= 4 && gray.put.every((p) => p.q === 'low'), JSON.stringify(gray.put));
  const runs = gray.put.filter((p) => p.to[3] === 340);
  assert.ok(runs.length >= 1 && runs.every((p) => p.to[2] <= 180 + 20), `a length of trunk 180 wide is ${runs.map((p) => p.to[2])} px of picture`);
  const stilts = (d: typeof gray) => d.put.find((p) => p.to[0] === 1200 - 110)!, foot = (d: typeof gray) => stilts(d).to[1] + stilts(d).to[3];
  assert.ok(foot(gray) <= 752 + 28, `down to ${foot(gray)}, the water's top at 752`);
  assert.ok(foot(clear) >= 1020, 'in clear water they are seen to the bed');
});

test('what grows on a great trunk: the same tree wears the same, never low enough to look like a way up, 190 to 300 px apart, more than one kind; nothing on a thin one', () => {
  for (let k = 0; k < 40; k++) {
    const r = { id: k, x0: 900 + k * 137, x1: 1900 + k * 137, y: 628, thick: 38 } as never as Parameters<typeof dressOf>[0], q = { x0: 1200 + k * 137, x1: 1380 + k * 137, up: k % 2 ? 1228 : Infinity }, d = dressOf(r, q);
    assert.deepEqual(d, dressOf(r, q));
    // (his best jump gets his feet 214 up; what hangs lowest on it is 66 px under its middle)
    assert.ok(d.length >= 3 && d.every((g) => 628 - g.y >= 214), JSON.stringify(d[0]));
    for (let i = 1; i < d.length; i++) assert.ok(d[i - 1].y - d[i].y >= 190 && d[i - 1].y - d[i].y <= 300);
    assert.ok(new Set(d.map((g) => g.kind)).size >= 2);
    assert.deepEqual(dressOf(r, { ...q, x1: q.x0 + 80 }), []);
  }
});

test('the bark fills the trunk as far as it leans out: no slit of sky inside its outline', () => {
  const real = document.createElement, soft = { addColorStop() {} }, seen: Array<{ out: [number, number]; fill: [number, number] }> = [];
  (document as { createElement: unknown }).createElement = () => {
    let path: number[] = [], clip: number[] | null = null;
    const own: Record<string, unknown> = { beginPath: () => { path = []; }, moveTo: (x: number) => path.push(x), lineTo: (x: number) => path.push(x), clip: () => { clip = path; }, restore: () => { clip = null; }, fillRect: (x: number, _y: number, w: number) => { if (clip?.length) seen.push({ out: [Math.min(...clip), Math.max(...clip)], fill: [x, x + w] }); clip = null; } };
    const g: unknown = new Proxy({}, { get: (_t, k) => own[k as string] ?? (k === 'getImageData' || k === 'createImageData' ? () => ({ data: new Uint8ClampedArray(1 << 16) }) : () => soft), set: () => true });
    return { width: 0, height: 0, getContext: () => g };
  };
  try {
    const stage = { clawRoots: [{ id: 1, x0: 1000, x1: 1700, y: 628, thick: 38, trunk: { x0: 1200, x1: 1380 } }], openWater: [] }, view = { x: 1050, y: 0, w: 440, h: 900, zoom: 0.886 }, host = { view, t: 1, player: {}, platforms: [] } as never, piece = CLAW_ROOT_PIECE.start(stage as never, host)!;
    for (const l of piece.layers) piece.draw!({ globalAlpha: 1, drawImage() {}, save() {}, restore() {} } as never, l, host);
  } finally { (document as { createElement: unknown }).createElement = real; }
  const trunk = seen.filter((q) => q.out[0] < 1203 && q.out[1] > 1377);
  assert.ok(trunk.length >= 2, `${trunk.length} lengths of trunk seen`);
  for (const q of trunk) assert.ok(q.fill[0] <= q.out[0] && q.fill[1] >= q.out[1], `it runs ${q.out.map(Math.round)}, filled ${q.fill.map(Math.round)}`);
});

test('in a dark hour the moss on a great trunk is no lighter than its bark, and green (6-9: a pale gray plume, like smoke stuck on; READ-2); by day it stands out light', () => {
  const rgb = (h: string) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)), light = (h: string) => { const [r, g, b] = rgb(h); return 0.3 * r + 0.59 * g + 0.11 * b; };
  let dark = 0;
  try {
    for (const stem of Object.keys(SKY_HOURS)) {
      setSkyHour(stem);
      if (!SKY_HOURS[stem].mark) { assert.ok(light(mossNow()[2]) > light(barkLit()), stem); continue; }
      dark++;
      for (const m of mossNow()) { const [r, g, b] = rgb(m); assert.ok(light(m) <= light(barkLit()) && g > r * 1.5 && g > b * 1.5, `${stem}: ${m}`); }
    }
  } finally { setSkyHour(null); }
  assert.ok(dark >= 2);
});

test('the lengths of a tall trunk lie over one another, and the lowest runs on under its foot: no hair of sky between two of them at any size of the view', () => {
  const lens = drawn(undefined, 'gray').put.filter((p) => p.to[0] >= 1180 && p.to[2] <= 180 + 20 && p.to[3] > 300).sort((a, b) => a.to[1] - b.to[1]);
  assert.ok(lens.length >= 2, `${lens.length} lengths in the picture`);
  for (let i = 1; i < lens.length; i++) { const over = lens[i - 1].to[1] + lens[i - 1].to[3] - lens[i].to[1]; assert.ok(over >= 2 && over <= 6, `${over} px`); }
  const foot = drawn(undefined, 'gray').put.find((p) => p.to[2] > 200 && Math.abs(p.to[1] - (628 - 160)) < 1);
  assert.ok(foot && lens.at(-1)!.to[1] + lens.at(-1)!.to[3] >= foot.to[1] + 2, 'under its foot');
});
