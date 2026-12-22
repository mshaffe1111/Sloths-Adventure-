/**
 * WORLD 5'S DRAW ORDER for ENG-W5B's pieces (the lead 12-21: a shy orchid draws BEHIND Pokey, always). A check of the code's order, since
 * the engine's frame needs a browser: in engine.ts render(), World 5's back layer (w5.drawBack) comes before Pokey (his drawing reads
 * w5.wobble) and its front layer (w5.drawFront) after him; in w5Play.ts the shy orchids, the trolleys and the hop props are drawn from
 * drawBack and never from drawFront.
 * Planted: the shy orchids' draw moved into drawFront: the check fails (RED).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { drawLapThreads } from './w5ChairsLook.ts';
import { TROLLEY } from './w5Kit.ts';
import { TROLLEY_GRASS } from './w5Play.ts';
import { W5_FRAMES } from './w5PropsData.ts';

const read = (f: string) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
/** a method's body: from its head to the next method head at the same indent */
function body(src: string, head: RegExp): string {
  const m = head.exec(src);
  if (!m) return '';
  const rest = src.slice(m.index + m[0].length);
  const end = rest.search(/\n {2}(?:private |public |get |async )?[a-zA-Z]+\(.*\)(?:: [^{]+)? \{\n/);
  return end < 0 ? rest : rest.slice(0, end);
}

/** the faults in the order (none: it holds) */
export function drawOrderFaults(engine: string, w5: string): string[] {
  const out: string[] = [];
  const r = body(engine, /\n {2}public render\(\) \{/);
  const back = r.indexOf('this.w5?.drawBack('), hero = r.indexOf('this.w5?.wobble('), front = r.indexOf('this.w5?.drawFront(');
  if (!(back >= 0 && hero > back && front > hero)) out.push(`render(): back ${back}, Pokey ${hero}, front ${front} (back < Pokey < front)`);
  const b = body(w5, /\n {2}drawBack\(ctx[^)]*\) \{/), f = body(w5, /\n {2}drawFront\(ctx[^)]*\) \{/);
  for (const [name, call] of [['the shy orchids', 'this.drawShy('], ['the trolleys', 'this.drawTrolley('], ['the hop props', 'PROP_PIECE(']] as const) {
    if (!b.includes(call)) out.push(`${name} are not drawn from drawBack`);
    if (f.includes(call)) out.push(`${name} are drawn from drawFront (over Pokey)`);
  }
  return out;
}

test('World 5: the back layer before Pokey, the front after; the shy orchids, trolleys and props from the back layer only', () => {
  assert.deepEqual(drawOrderFaults(read('./engine.ts'), read('./w5Play.ts')), []);
});

test('planted: the shy orchids drawn from drawFront: RED', () => {
  const w5 = read('./w5Play.ts');
  const planted = w5.replace(/(\n {2}drawFront\(ctx[^)]*\) \{\n)/, '$1    this.drawShy(ctx, () => true);\n');
  assert.notEqual(planted, w5);
  assert.match(drawOrderFaults(read('./engine.ts'), planted).join(), /shy orchids are drawn from drawFront/);
});

test("ENG-W5C: sat on soft, a few threads over his lap and never a wrap: the wrap's drawing is gone, the threads are drawn from the front layer for every soft sit", () => {
  const play = read('./w5Play.ts'), look = read('./w5Look.ts');
  const front = body(play, /\n {2}drawFront\(ctx[^)]*\) \{/);
  assert.match(front, /if \(p && this\.soft\.phase !== 'free'\) \{[^}]*drawLapThreads\(/);
  for (const src of [play, look]) assert.ok(!/drawSilkOnPokey|webSplat/.test(src));
});

test('ENG-W5C: four threads once he is in, one fewer for each wiggle, the one just gone springing apart in two for a moment; none creeping before he sinks; every one under his chin', () => {
  const count = (silk: number, left: number, since: number) => {
    const ys: number[] = [];
    const ctx = new Proxy({ globalAlpha: 1, translate: (_x: number, y: number) => ys.push(y) } as Record<string, unknown>, { get: (o, k) => o[k as string] ?? (() => undefined), set: (o, k, v) => { o[k as string] = v; return true; } });
    drawLapThreads(ctx as unknown as CanvasRenderingContext2D, 100, 900, silk, left, since);
    for (const y of ys) assert.ok(y < 900 && y > 900 - 36, `a thread at ${900 - y} px up`);
    return ys.length;
  };
  assert.deepEqual([0, 0.26, 0.6, 1].map((k) => count(k, 4, 9)), [0, 2, 3, 4], 'they creep over him one after another');
  assert.deepEqual([4, 3, 2, 1, 0].map((n) => count(1, n, 9)), [4, 3, 2, 1, 0]);
  assert.equal(count(1, 3, 0.1), 5, 'three, and the snapped one in two');
});

// ── nothing tall of the engine's own in front of a piece that acts (the lead, 12-22: "no tall dressing within a piece's whole path plus 40
//    px, small grass stays"; ENG-W5T). The one such dressing was the trolley's own hedge: two ferns 80 px tall over the last 90 px of its road
/** as tall as grass may stand in front of a piece (px): under the trolley's cushion, so its seat, its tray and its cup are always seen */
const GRASS = TROLLEY.seatUp;
const fernTall = (w: number) => (w * W5_FRAMES.fern.h) / W5_FRAMES.fern.w;

test('the grass at a parked trolley\'s wheels stands under its cushion; planted (the old hedge, 110 and 96 wide): RED', () => {
  const over = (row: ReadonlyArray<{ w: number }>) => row.filter((k) => fernTall(k.w) > GRASS);
  assert.ok(TROLLEY_GRASS.length > 0);
  assert.deepEqual(over(TROLLEY_GRASS), []);
  assert.equal(over([{ w: 110 }, { w: 96 }]).length, 2);
});

test('and it is the only plant the engine puts there itself: every other one w5Play.ts draws is a row of the stage\'s data', () => {
  const calls = read('./w5Play.ts').split('\n').filter((l) => /\bdraw(Fern|Blossom)\(ctx/.test(l)).map((l) => l.trim());
  assert.equal(calls.filter((l) => !/\bd\.x, d\.b, d\.w\b/.test(l)).length, 1, calls.join('\n'));
  assert.ok(calls.some((l) => l.includes('of TROLLEY_GRASS')));
});

/** a hollow's back wall (ENG-W5D; w5FeastLook.ts layWalls) behind everything: the faults in the order (none: it holds) */
export function wallOrderFaults(engine: string, w5: string, look: string): string[] {
  const out: string[] = [], r = body(engine, /\n {2}public render\(\) \{/);
  const far = r.indexOf('this.w5?.drawDrift('), ground = r.indexOf('drawProtoScene(ctx, this.platforms'), back = r.indexOf('this.w5?.drawBack(');
  if (!(far >= 0 && ground > far && back > ground)) out.push(`render(): the far things ${far}, the engine's own ground ${ground}, World 5's back layer ${back} (in that order)`);
  if (!body(w5, /\n {2}drawDrift\(ctx[^)]*\) \{/).includes('drawFeastFar(')) out.push('the feast\'s far things are not drawn with the drift, before the ground');
  const fn = (name: string) => { const i = look.indexOf(`function ${name}(`); return i < 0 ? '' : look.slice(i, look.indexOf('\n}\n', i) < 0 ? undefined : look.indexOf('\n}\n', i)).split('\n\n')[0]; };
  const paints = /notchOf\(|recessShade\(/;
  if (!/layWalls\(/.test(fn('drawFeastFar')) || !paints.test(fn('layWalls'))) out.push('the hollows\' back walls are not laid with the far things');
  for (const name of ['drawFeastGround', 'layGround', 'drawFeastBack', 'drawFeastFront', 'drawCoats']) if (paints.test(fn(name))) out.push(`${name} lays a back wall: over the boughs the engine has drawn`);
  return out;
}

test("ENG-W5D: a hollow's back wall is laid before the engine's own ground, so it never covers a bough he stands on (5-3, x 2240 to 2730: he ran on nothing)", () => {
  const engine = read('./engine.ts'), w5 = read('./w5Play.ts'), look = read('./w5FeastLook.ts');
  assert.deepEqual(wallOrderFaults(engine, w5, look), []);
  // (planted: the wall laid with the cloths again, as it was)
  const planted = look.replace(/(function layGround\([^)]*\): void \{\n)/, '$1  if (notchOf(f.row.cloths[0], f.row.cloths)) recessShade();\n');
  assert.notEqual(planted, look);
  assert.match(wallOrderFaults(engine, w5, planted).join(), /layGround lays a back wall/);
});
