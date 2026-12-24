/** A PIECE ASKS THAT NOTHING THAT MATTERS LIES UNDER THE DRAWN BUTTONS (stagePiece.types.ts PieceHost.clear; ENG-STEPFOOT for ENG-W7DIG's dug halls and its last floor). Upright the floor he is on stands clear
 *  over Kick; sideways he, and a box a piece frames, stand beside them, whichever way he looks.   npx tsx --test src/game/camClear.test.ts */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { GameEngine } from './engine.ts';
import { RealPlay } from './realPlay.ts';
import { setControlStyle, setPadSide } from './controlPrefs.ts';

type Size = readonly [number, number];
type Box = { x0: number; x1: number; y0: number; y1: number };
interface Cam { camera: { x: number; y: number; viewportWidth: number }; zoom: number; viewCssW: number; viewCssH: number; currentStage: { config: { levelHeight: number } }; applyZoom(): void; pieces: unknown[] }
interface Host { clear(): void; frame(b: Box): void; focus(b: Box): void; player: { x: number; y: number } }
const UP: Size[] = [[320, 568], [390, 844], [412, 915]], WIDE: Size[] = [[568, 320], [844, 390], [915, 412]];
/** what a piece says each step, on 1-1's ground; `side`: where the THUMB PAD is (the buttons are on the other) */
function rig([w, h]: Size, says: (host: Host) => void, side: 'left' | 'right' = 'left', style: 'pad' | 'screen' = 'pad') {
  setControlStyle(style); setPadSide(side);
  let dice = 7; const roll = () => (dice = (Math.imul(dice, 1664525) + 1013904223) >>> 0) / 4294967296, was = Math.random;
  Math.random = roll;
  const r = new RealPlay('1-1', 1), e = r.e as unknown as Cam, own = GameEngine.prototype as unknown as Record<string, (dt: number) => void>;
  Math.random = was;
  Object.assign(e, { viewCssW: w, viewCssH: h }); e.applyZoom();
  const say = { does: says };
  e.pieces.push({ kind: 'says', step: (_: number, host: Host) => say.does(host) });
  const floor = r.platforms.slice().sort((a, b) => b.width - a.width)[0];
  r.stand(floor.x + floor.width / 2, floor.y);
  const seen: Array<{ x: number; y: number; cx: number; cy: number }> = [];
  /** he stays between the two ends of a stretch, running as told */
  const go = (s: number, way: (t: number) => number = () => 0) => {
    Math.random = roll;
    try { for (let k = 0; k < s * 30; k++) { const d = way(k / 30); r.frame({ right: d > 0, left: d < 0 }); own.updateCamera.call(e, 1 / 30); seen.push({ x: (r.p.x - e.camera.x) * e.zoom, y: (r.p.y - e.camera.y) * e.zoom, cx: e.camera.x, cy: e.camera.y }); } } finally { Math.random = was; }
    return seen.splice(0);
  };
  return { r, e, say, go, floor };
}
const b = (h: number) => Math.max(54, Math.min(80, 0.15 * h)), kick = (h: number) => h - 2.45 * b(h) - 10, strip = (h: number) => 2.55 * b(h) + 10;
const turns = (t: number) => (Math.floor(t / 0.9) % 2 ? -1 : 1), clear = (host: Host) => host.clear();

test('upright: the floor he is on stands clear over Kick, running either way, where the level ends right under it, and with a tall box framed, or in focus, that he stands at the foot of, even one too tall for the view', () => {
  for (const size of UP) for (const [box, ask] of [[0, 'frame'], [640, 'frame'], [700, 'focus']] as const) {
    const q = rig(size, (host) => { host.clear(); if (box) host[ask]({ x0: host.player.x - 160, x1: host.player.x + 160, y0: q.floor.y - box, y1: q.floor.y + 4 }); });
    q.e.currentStage.config.levelHeight = q.floor.y + (box ? 900 : 60);
    q.go(5);
    for (const s of q.go(6, turns)) assert.ok(s.y <= kick(size[1]) && s.y > size[1] * 0.4, `${size.join(' x ')}${box ? `, ${ask} ${box} high` : ''}: his feet at ${s.y.toFixed(0)}, Kick from ${kick(size[1]).toFixed(0)}`);
  }
});

test('sideways: he is never behind the buttons, on whichever side they are, nor is a box a piece frames; and the view stands over by the same all the time: it turns with him no more than it always did', () => {
  for (const size of WIDE) for (const side of ['left', 'right'] as const) {
    const [w, h] = size, say = `${size.join(' x ')}, the thumb pad ${side}`, q = rig(size, clear, side), plain = rig(size, () => {}, side), under = (x: number, room: number) => (side === 'left' ? x + room > w - strip(h) : x - room < strip(h));
    q.go(3); plain.go(3);
    const a = q.go(6, turns), c = plain.go(6, turns), off = a.map((s, k) => s.cx - c[k].cx);
    for (const s of a) assert.ok(!under(s.x, 20), `${say}: he stands at ${s.x.toFixed(0)}`);
    assert.ok(Math.max(...off) - Math.min(...off) < 1, `${say}: ${Math.min(...off).toFixed(1)} to ${Math.max(...off).toFixed(1)} px over`);
    assert.ok(Math.abs(off[0]) > 60 && Math.sign(off[0]) === (side === 'left' ? 1 : -1), `${say}: ${off[0].toFixed(0)}`);
    assert.deepEqual(a.map((s) => s.cy), c.map((s) => s.cy), `${say}: no height is lost`);
    // (the last floor of 7-6: a box 520 wide that stays where it is, he at either end of it)
    for (const end of [-1, 1]) {
      const x = q.r.p.x - end * 220, y = q.floor.y; q.say.does = (host) => { host.clear(); host.frame({ x0: x - 260, x1: x + 260, y0: y - 325, y1: y + 60 }); };
      q.go(4); const z = q.e.zoom, l = (x - 260 - q.e.camera.x) * z, r = (x + 260 - q.e.camera.x) * z;
      assert.ok(side === 'left' ? r <= w - strip(h) && l >= 0 : l >= strip(h) && r <= w, `${say}, he at the ${end < 0 ? 'left' : 'right'} of it: the box from ${l.toFixed(0)} to ${r.toFixed(0)} of ${w}, the strip ${strip(h).toFixed(0)}`);
    }
  }
});

test('no buttons drawn, or no piece that asks: the view is what it was, to the pixel', () => {
  for (const size of [UP[1], WIDE[1]]) {
    const run = (says: (h: Host) => void, style: 'pad' | 'screen') => { const q = rig(size, says, 'left', style); return [...q.go(2), ...q.go(5, turns)]; }, was = run(() => {}, 'screen');
    assert.deepEqual(run(clear, 'screen'), was); assert.deepEqual(run(() => {}, 'pad'), was);
  }
});

test('it goes over slowly and comes back slowly: no frame moves the view by more than 11 px over what it does unasked, and a while after the last word it is what it was', () => {
  for (const size of [UP[0], UP[1], WIDE[0], WIDE[1]]) {
    const q = rig(size, () => {}), plain = rig(size, () => {}); let was = 0;
    for (const [says, s] of [[() => {}, 2], [clear, 2], [() => {}, 0.3], [clear, 2], [() => {}, 4]] as const) {
      q.say.does = says;
      const a = q.go(s, turns), c = plain.go(s, turns);
      a.forEach((v, k) => { const o = v.cx - c[k].cx + (v.cy - c[k].cy); assert.ok(Math.abs(o - was) <= 11.01, `${size.join(' x ')}: ${(o - was).toFixed(1)} px in one frame`); was = o; });
    }
    assert.ok(Math.abs(was) < 1, `${size.join(' x ')}: ${was.toFixed(1)} px off at the end`);
  }
});
