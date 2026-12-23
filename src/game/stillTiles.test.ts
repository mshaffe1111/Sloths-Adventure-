/** Still paint of the world kept in squares of the screen's own pixels (stillTiles.ts, REL-51 12-23): when it is stamped, when drawn live, what is held. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { StillTiles, TILE, type TileBox } from './stillTiles.ts';

interface Cv { width: number; height: number; at: number[]; lost: boolean; getContext(): unknown }
const made: Cv[] = [];
const canvas = (): Cv => {
  const cv: Cv = { width: 300, height: 150, at: [], lost: false, getContext: () => g };
  const g = { is: 'square', setTransform: (...m: number[]) => { cv.at = m; }, clearRect() {}, isContextLost: () => cv.lost };
  made.push(cv);
  return cv;
};
(globalThis as Record<string, unknown>).document = { createElement: canvas };
/** a screen 780 x 1688 whose camera stands at (x, y) world px, scale k; paint that fills x 0 to 3000, y 0 to 6000 of the world */
function screen() {
  made.length = 0;
  const seen = { live: 0, squares: 0, stamps: [] as number[][], ready: true }, cam = { x: 0, y: 0, k: 1.5, shake: 0 };
  const has = (b: TileBox) => b.x0 < 3000 && b.x1 > 0 && b.y0 < 6000 && b.y1 > 0;
  const tiles = new StillTiles({ has, paint: (c) => { if ((c as unknown as { is: string }).is === 'square') seen.squares++; else seen.live++; return seen.ready; } });
  const ctx = { is: 'screen', getTransform: () => ({ a: cam.k, b: 0, c: 0, d: cam.k, e: -Math.round(cam.x * cam.k) + cam.shake, f: -Math.round(cam.y * cam.k) }), save() {}, restore() {}, setTransform() {}, drawImage: (cv: Cv, x: number, y: number) => { seen.stamps.push([x, y]); assert.ok(made.includes(cv)); } };
  const frame = () => { const was = { ...seen }; seen.stamps = []; tiles.draw(ctx as never, { x0: cam.x, x1: cam.x + 780 / cam.k, y0: cam.y, y1: cam.y + 1688 / cam.k }); return { live: seen.live - was.live, squares: seen.squares - was.squares, stamps: seen.stamps }; };
  return { seen, cam, tiles, frame };
}
const settle = (s: ReturnType<typeof screen>, n = 60) => { for (let i = 0; i < n; i++) s.frame(); };

test('live until its squares are in, a few made a frame; then stamped, and never drawn live again while he walks', () => {
  const s = screen();
  s.cam.x = 700; s.cam.y = 2000;
  const first = Array.from({ length: 30 }, () => s.frame());
  assert.ok(first.every((f) => f.squares <= 3), 'never more than three in a frame');
  assert.deepEqual([first[0].live, first.at(-1)!.live], [1, 0]);
  settle(s);
  let live = 0, most = 0;
  for (let i = 0; i < 200; i++) { s.cam.x += 6.33; const f = s.frame(); live += f.live; most = Math.max(most, f.squares); }
  assert.equal(live, 0, 'walking: the squares ahead are in before they are seen');
  assert.ok(most <= 1, 'one a frame');
  assert.ok(s.tiles.held() < 90, `${s.tiles.held()} squares held`);
});

test('the squares lie on the whole pixels the camera stands on, edge to edge over the view, each once', () => {
  const s = screen();
  s.cam.x = 701.33; s.cam.y = 2000.67;
  settle(s);
  const { stamps } = s.frame(), ox = -Math.round(s.cam.x * 1.5), oy = -Math.round(s.cam.y * 1.5);
  assert.equal(new Set(stamps.map(String)).size, stamps.length);
  assert.ok(stamps.every(([x, y]) => (x - ox) % TILE === 0 && (y - oy) % TILE === 0));
  for (const [x, y] of [[0, 0], [779, 0], [0, 1687], [779, 1687], [400, 800]]) assert.ok(stamps.some(([l, t]) => x >= l && x < l + TILE && y >= t && y < t + TILE), `${x},${y} covered`);
});

test('while the zoom moves or the view shakes it is drawn live, and squares are made for a zoom only once it stands', () => {
  const s = screen();
  s.cam.x = 700; s.cam.y = 2000;
  settle(s);
  s.cam.shake = 0.4;
  assert.deepEqual([s.frame().live, s.frame().squares], [1, 0]);
  s.cam.shake = 0;
  assert.equal(s.frame().live, 0, 'the squares are still good');
  for (let i = 0; i < 20; i++) { s.cam.k -= 0.02; const f = s.frame(); assert.deepEqual([f.live, f.squares], [1, 0]); }
  const n = made.length;
  settle(s);
  assert.equal(s.frame().live, 0);
  assert.ok(made.length - n < 60, 'the canvases are used again');
});

test('a picture not in yet, or a square the phone took back: drawn live, then kept again', () => {
  const s = screen();
  s.cam.x = 700; s.cam.y = 2000;
  s.seen.ready = false;
  const waits = Array.from({ length: 40 }, () => s.frame());
  assert.ok(waits.every((f) => f.live === 1 && !f.stamps.length), 'nothing half painted is ever shown');
  assert.ok(waits.reduce((n, f) => n + f.squares, 0) < 20, 'and it is not tried again every frame');
  s.seen.ready = true;
  settle(s);
  assert.equal(s.frame().live, 0);
  for (const c of made) c.lost = true;
  assert.equal(s.frame().live, 1);
  for (const c of made) c.lost = false;
  settle(s);
  assert.equal(s.frame().live, 0);
});

test('air holds no square', () => {
  const s = screen();
  s.cam.x = 9000;
  settle(s);
  assert.deepEqual([s.tiles.held(), s.frame().stamps.length, s.frame().live], [0, 0, 0]);
});

test("a stage started again lets the last one's squares go", () => {
  const s = screen(), before = made;
  s.cam.x = 700; s.cam.y = 2000;
  settle(s);
  const old = [...before];
  assert.ok(old.length > 20 && old.every((c) => c.width === TILE));
  new StillTiles({ has: () => false, paint: () => true });
  assert.ok(old.every((c) => c.width === 0));
  settle(s);
  assert.equal(s.frame().live, 0, 'and one still drawn fills again');
});
