/** crossPaint: the carved squares of 7-3's two pictures. They are looks: the rule (cross.ts) says what is where, and a square looks like what it is. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import AT from '../assets/w7/cross.json' with { type: 'json' };
import { CROSS_FIRST, CROSS_WATER, CrossGame, easier } from './pictures/cross.ts';
import { MATERIALS } from './pictures/materials.ts';

type Stamp = { n: string; x: number; y: number; w: number; h: number; a: number };
// (canvases that know which part they were cut from, and a pen that follows where it stands)
const name = (sx: number, sy: number) => Object.entries(AT).find(([, p]) => p[0] === sx && p[1] === sy)?.[0] ?? '';
class Cv { width = 0; height = 0; of = ''; /** rubbed out of it, line by line: [y, how much] */ rub: number[][] = []; private readonly g = pen(this).g; getContext() { return this.g; } }
const made: Cv[] = [];
function pen(cv?: Cv) {
  const out: Stamp[] = []; let m = [1, 1, 0, 0]; const kept: number[][] = [];
  const g: Record<string, unknown> = {
    globalAlpha: 1, save() { kept.push([...m]); }, restore() { m = kept.pop()!; }, scale(a: number, b: number) { m = [m[0] * a, m[1] * b, m[2], m[3]]; }, translate(x: number, y: number) { m = [m[0], m[1], m[2] + x * m[0], m[3] + y * m[1]]; },
    drawImage(c: { of?: string }, ...q: number[]) {
      if (cv && !c.of && q.length === 8) { cv.of = name(q[0], q[1]); return; }
      if (cv && c.of && q.length === 2) { cv.of = `${c.of} low`; made.push(cv); return; } // (a part laid whole on a canvas of its own, to be changed there)
      const [x, y, w, h] = q.length === 8 ? q.slice(4) : q; const X = x * m[0] + m[2], W = w * m[0];
      out.push({ n: c.of || 'floor', x: Math.min(X, X + W), y: y * m[1] + m[3], w: Math.abs(W), h: h * m[1], a: g.globalAlpha as number });
    },
  };
  if (cv) g.fillRect = (_x: number, y: number) => { cv.rub.push([y, g.globalAlpha as number]); };
  const any = new Proxy(g, { get: (t, k) => (k in t ? t[k as string] : () => {}), set: (t, k, v) => { t[k as string] = v; return true; } });
  return { g: any as unknown as CanvasRenderingContext2D, out };
}
class Pic { onload: (() => void) | null = null; onerror: (() => void) | null = null; set src(_: string) { queueMicrotask(() => this.onload?.()); } }
Object.assign(globalThis, { Image: Pic, document: { createElement: () => new Cv() } });
const { LOW, drawCarvedFrame, drawOnWall, loadCross } = await import('./pictures/crossPaint.ts');
const { drawCross } = await import('./pictures/crossArt.ts');
const shot = (q: CrossGame) => { const p = pen(); drawCross(p.g, q, 1, MATERIALS.stone); return p.out; };

test('every part lies inside the sheet', () => {
  const b = readFileSync(new URL('../assets/w7/cross.webp', import.meta.url)), at = b.indexOf('VP8X'), w = 1 + b.readUIntLE(at + 12, 3), h = 1 + b.readUIntLE(at + 15, 3);
  for (const [n, [x, y, pw, ph]] of Object.entries(AT)) assert.ok(x >= 0 && y >= 0 && x + pw <= w && y + ph <= h, n);
});
test('while the picture is not in, the flat look is drawn, frame and all', () => {
  assert.equal(shot(new CrossGame(CROSS_FIRST)).filter((s) => s.n in AT).length, 0); assert.equal(drawCarvedFrame(pen().g, 'cross', { x: 0, y: 0, w: 216, h: 216 }, 0), false);
});
test('carved: at every moment each foot, slab and turtle stands where the rule has it, and nothing stands where it has none', async () => {
  loadCross(); await new Promise((r) => setTimeout(r, 5)); assert.ok(loadCross());
  for (const spec of [CROSS_FIRST, CROSS_WATER, easier(CROSS_FIRST), easier(CROSS_WATER)]) for (const seed of [1, 7]) {
    const q = new CrossGame(spec, seed);
    for (let f = 0; f < 600; f++) {
      q.step(1 / 30, null); if (f % 23) continue;
      const out = shot(q);
      for (const l of q.lanes) {
        // (a thing on its way to its square is up to one square off, for a tenth of a second)
        const off = l.water && l.t < 0.1 ? 1 : 0.01, want = Array.from({ length: q.cols }, (_, x) => x).filter((x) => q.foot(l, x));
        if (l.who === 'slab') {
          const rafts = out.filter((s) => s.n === 'raft' && Math.abs(s.y + s.h / 2 - (l.y + 0.5)) < 0.3), on = (x: number) => rafts.some((s) => x + 0.5 > s.x - off && x + 0.5 < s.x + s.w + off);
          for (const x of want) assert.ok(on(x), `no slab at ${x},${l.y}`);
          if (off < 1) for (let x = 0; x < q.cols; x++) if (!q.foot(l, x)) assert.ok(!on(x), `a slab over open water at ${x},${l.y}`);
        } else {
          const parts = l.who === 'turtle' ? ['turtle', 'turtleIn', 'turtleUnder'] : [`foot_${l.who}`, 'stick'], got = out.filter((s) => parts.includes(s.n) && /* (a foot by its sole: it lands from a third of a square up) */ (l.who === 'turtle' ? Math.abs(s.y + s.h / 2 - (l.y + 0.5)) < 0.3 : Math.abs(s.y + s.h - (l.y + 1.04)) < 0.4) && s.x + s.w / 2 > (off < 1 ? 0 : -1) && s.x + s.w / 2 < q.cols + (off < 1 ? 0 : 1));
          for (const x of want) assert.ok(got.some((s) => Math.abs(s.x + s.w / 2 - (x + 0.5)) <= off + 0.12), `nothing at ${x},${l.y} (${l.who})`);
          if (off < 1) assert.equal(new Set(got.map((s) => Math.floor(s.x + s.w / 2))).size, want.length);
        }
      }
    }
  }
});
test('a chair says what it is: empty it glows, taken it does not, and the closed one shows its back till the others are filled', () => {
  const q = new CrossGame(CROSS_WATER), of = () => shot(q).filter((s) => s.n.startsWith('chair')).sort((a, b) => a.x - b.x).map((s) => s.n);
  assert.deepEqual(of(), ['chairEmpty', 'chairEmpty', 'chairEmpty', 'chairEmpty', 'chairShut']);
  q.squares.push({ x: 2, y: 0 }); assert.deepEqual(of(), ['chairEmpty', 'chairTaken', 'chairEmpty', 'chairEmpty', 'chairShut']);
  q.squares.push({ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 6, y: 0 }); assert.deepEqual(of(), ['chairTaken', 'chairTaken', 'chairTaken', 'chairTaken', 'chairEmpty']);
});
test('no giant\'s leg ends in a cut: the ones that walk right under the chairs fade before the chairs\' row begins, over nothing and behind nothing; everybody else\'s as ever, behind the chairs', () => {
  const q = new CrossGame(CROSS_FIRST, 1); let low = 0, plain = 0;
  for (let f = 0; f < 600; f++) {
    q.step(1 / 30, null); if (f % 7) continue;
    const out = shot(q), last = Math.max(...out.flatMap((s, i) => (s.n.startsWith('chair') ? [i] : [])));
    out.forEach((s, i) => { if (!s.n.startsWith('leg_')) return; if (s.n.endsWith(' low')) { low++; assert.equal(s.n, 'leg_oldest low'); assert.ok(i > last, 'nothing is drawn over it'); } else { plain++; assert.notEqual(s.n, 'leg_oldest'); assert.ok(i < last); } });
  }
  assert.ok(low > 50 && plain > 200, `${low}, ${plain}`); assert.equal(made.length, 1, 'made once');
  // (its lines, from the top: all gone where the chairs' row is, whole at the ankle, less and less between)
  const [, , , ph, , top, , h] = AT.leg_oldest, up = (y: number) => -(top + (y + 0.5) * (h / ph)) / 50, rub = made[0].rub;
  assert.ok(LOW.gone <= 0.5 && LOW.whole < LOW.gone); assert.ok(rub.filter(([y]) => up(y) >= 0.5).length > 60 && rub.every(([y, a]) => up(y) < 0.5 || a === 1)); assert.ok(rub.every(([y]) => up(y) > LOW.whole)); rub.forEach(([, a], i) => assert.ok(!i || a <= rub[i - 1][1]));
});
test('its frame: round the picture, never over it; the light in it runs up from its foot', () => {
  const r = { x: 100, y: 50, w: 216, h: 216 }, lit = (u: number) => { const p = pen(); assert.ok(drawCarvedFrame(p.g, 'cross-water', r, u)); return p.out; };
  assert.equal(lit(0).length, 1); const half = lit(0.5)[1], all = lit(1)[1]; assert.ok(Math.abs(half.h * 2 - all.h) < 1 && Math.abs(half.y + half.h - all.y - all.h) < 0.01);
  assert.equal(drawCarvedFrame(pen().g, 'dig', r, 1), false);
});
test('on its wall it is laid together once and stamped: again when he has been in it, or a bigger one is wanted, and never while he is in it', () => {
  const r = { x: 0, y: 0, w: 216, h: 216 }; let laid = 0, hung: ReturnType<typeof drawOnWall>; const see = (k: number, open: boolean) => { const p = pen(); (p.g as unknown as { getTransform: unknown }).getTransform = () => ({ a: k, b: 0 }); hung = drawOnWall(p.g, hung, r, open, () => { laid++; }); assert.equal(p.out.length, 1); return laid; };
  assert.deepEqual([see(1, false), see(1, false), see(0.98, false), see(1.9, false), see(1.9, false)], [1, 1, 1, 2, 2]);
  assert.deepEqual([see(1.9, true), see(3, true), see(1.9, false), see(1.9, false)], [2, 2, 3, 3]);
});
