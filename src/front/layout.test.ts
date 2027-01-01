/** The front page's boxes (layout.ts) at every size a phone has: whole on the screen, none on another, the ground to every edge, and unmoved by a browser's bar that goes. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FIELD, fromName, layout, shrink, slide, stepIn, type Box, type Layout } from './layout.ts';

const NOTCH = { up: { t: 47, r: 0, b: 34, l: 0 }, side: { t: 0, r: 47, b: 21, l: 47 } }, NONE = { t: 0, r: 0, b: 0, l: 0 };
const sizes: Array<[number, number]> = [];
for (let w = 320; w <= 430; w++) for (const h of [568, 600, 640, 664, 700, 740, 785, 844, 915, 932]) if (h / w < 2.35) sizes.push([w, h], [h, w]);
sizes.push([768, 1024], [1024, 768], [820, 1180], [1180, 820], [1280, 800], [1920, 1080]);
const hit = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const boxes = (L: Layout): Array<[string, Box]> => [['sound', L.sound], ['gear', L.gear], ['sign', { ...L.sign, y: L.sign.y + L.sign.h - L.board, h: L.board }], ['row', L.row], ...L.doors.map((d, i) => [`door ${i}`, d] as [string, Box])];

test('every button whole on the screen, 44 px and more, none on another, none on the name; the group between them', () => {
  for (const [W, H] of sizes) for (const i of [NONE, NOTCH[H >= W ? 'up' : 'side']]) for (const row of [true, false]) {
    const L = layout(W, H, i, H, row), id = `${W}x${H}${i.t || i.l ? ' notch' : ''}${row ? '' : ' first visit'}`, B = boxes(L).filter(([k]) => row || k !== 'row'), log = { x: L.name.x + L.name.w * 0.02, y: L.name.y + L.name.h * 0.13, w: L.name.w * 0.96, h: L.name.h * 0.82 };
    for (const [k, b] of B) { assert.ok(b.x >= i.l && b.y >= i.t && b.x + b.w <= W - i.r && b.y + b.h <= H - i.b, `${id}: ${k} over the edge ${JSON.stringify(b)}`); assert.ok(b.w >= 44 && b.h >= 44, `${id}: ${k} ${b.w}x${b.h}`); assert.ok(!hit(b, log), `${id}: ${k} on the name`); for (const [k2, c] of B) if (k < k2) assert.ok(!hit(b, c), `${id}: ${k} on ${k2}`); }
    assert.ok(L.s > 0.38, `${id}: the group is ${L.s}`);
    const [fw, fh] = FIELD[L.way]; assert.ok(L.gx <= 0 && L.gy <= 0 && L.gx + fw * L.gs >= W && L.gy + fh * L.gs >= H, `${id}: the ground does not reach every edge`);
  }
});
test('sideways the vines of the board end behind the name log, never in the air', () => {
  for (const [W, H] of sizes) if (W > H) for (const i of [NONE, NOTCH.side]) for (const row of [true, false]) { const L = layout(W, H, i, H, row); assert.ok(L.sign.y <= L.name.y + L.name.w * 0.479 - 8, `${W}x${H} ${row}: the vines begin at ${L.sign.y}, the log ends at ${L.name.y + L.name.w * 0.479}`); }
});
test('a browser bar that goes (the screen gets higher) moves no box: only the ground reaches further', () => {
  for (const [W, H] of sizes) { const a = layout(W, H), b = layout(W, H, NONE, H + 90), cut = ({ gs, gx, gy, ...r }: Layout) => (void gs, void gx, void gy, r); assert.deepEqual(cut(a), cut(b)); assert.ok(b.gy + FIELD[b.way][1] * b.gs >= H + 90); }
});
test('the ground that slides clear of who hangs from the name still reaches every edge, and its point is free wherever it can be', () => {
  let moved = 0;
  for (const [W, H] of sizes) { const a = layout(W, H, NONE, H, false, false), free = { x: 48, to: a.way === 'side' ? -370 : -20 }, b = slide(a, free), [fw, fh, fl] = FIELD[a.way], N = fromName(a), id = `${W}x${H}`;
    assert.ok(b.gx <= 0 && b.gy <= 0.01 && b.gx + fw * b.gs >= W && b.gy + fh * b.gs >= H, `${id}: an edge shows`); assert.ok(Math.abs(b.gy + fl * b.gs - a.gy - fl * a.gs) < 0.01, `${id}: the ground line moved`);
    if (b !== a) { moved++; assert.ok(b.gx + (fw / 2 + free.x) * b.gs <= N.x + free.to * N.s + 0.01, id); } }
  assert.ok(moved > 50, `only ${moved} sizes moved: nothing was proven`);
});
test('what hangs from the name ends above the board on every phone, and is never made larger', () => {
  const fit = { room: 435, py: -97 };
  for (const [W, H] of sizes) if (H >= W) { const L = layout(W, H, NONE, H, false, false), N = fromName(L), k = shrink(L, fit), low = N.y + (fit.py + (fit.room - fit.py) * k) * N.s, board = L.sign.y + L.sign.h - L.board; assert.ok(k <= 1 && k > 0.8, `${W}x${H}: ${k}`); assert.ok(low <= board + 0.01, `${W}x${H}: it ends at ${low}, the board begins at ${board}`); }
  assert.equal(shrink(layout(412, 785), undefined), 1);
});
test('on a long phone the Queen steps in from the edge, and with her exactly those who belong to her: the cup she fills, and Dot beside her thread', () => {
  const up = (JSON.parse(readFileSync(new URL('../assets/front/scene.json', import.meta.url), 'utf8')) as { sets: { group: { up: Array<{ pic: string; step?: { room: number; by: number } }> } } }).sets.group.up, all = up.filter((l) => l.step);
  assert.deepEqual(all.map((l) => l.pic).sort(), ['g-dot', 'g-grandpa', 'g-queen', 'g-queen-arm']); for (const l of all) assert.deepEqual(l.step, all[0].step);
  for (const [W, H] of [[390, 844], [360, 780], [412, 915], [430, 932]]) assert.equal(stepIn(layout(W, H), all[0].step), all[0].step!.by, `${W}x${H}`);
  for (const [W, H] of [[412, 785], [360, 640], [390, 664]]) assert.equal(stepIn(layout(W, H), all[0].step), 0, `${W}x${H}`);
});
