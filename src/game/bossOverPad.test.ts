/** A boss fight with the drawn buttons, the phone upright: its floor stands clear over Kick, the highest of them (READ-1 on 7-10; ENG-STEPFOOT looked at 1-10 to 6-10: all of them lay under it).
 *  Sideways, and with no buttons drawn, the view is what it was.   npx tsx --test src/game/bossOverPad.test.ts */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameEngine } from './engine.ts';
import { RealPlay } from './realPlay.ts';
import { setControlStyle } from './controlPrefs.ts';
import { setDifficulty } from './difficulty.ts';
import { padClear } from './padControl.ts';

const DICE = { seed: 7 };
const /** (the arenas; 1-10, 2-10, 3-10, 4-10, 5-10, 6-10, 7-10, 8-10 and 9-10 are no arenas and clear the buttons by their own sums: level110.test.ts, level210.test.ts, level310.test.ts, level410.test.ts, level510.test.ts, level610.test.ts, golemFight.test.ts, level810.test.ts, level910.test.ts) */ BOSSES = Array.from({ length: 10 }, (_, k) => `${k + 1}-10`).filter((id) => id !== '1-10' && id !== '2-10' && id !== '3-10' && id !== '4-10' && id !== '5-10' && id !== '6-10' && id !== '7-10' && id !== '8-10' && id !== '9-10'), SIZES = [[320, 568], [360, 640], [375, 667], [390, 844], [412, 915]] as const, STEP = 20; // (the last, px a frame: engine.ts CAM_RISE_STEP is 11, the view's own ease goes on from there; with no buttons drawn it steps up to 55 as he leaves 4-10)
interface Cam { camera: { x: number; y: number; viewportHeight: number }; zoom: number; viewCssW: number; viewCssH: number; applyZoom(): void; updateCamera(dt: number): void; bossFrame(dt: number): void; introT: number; currentStage: { arena?: { left: number; right: number; floor: number }; config: { levelHeight: number } } }
/** the fight's view after `s` seconds, he at `at` of the way across: the floor's height on the screen (css px), and every step of it */
function view(id: string, w: number, h: number, pad: boolean, at = 0.3, s = 6) {
  setControlStyle(pad ? 'pad' : 'screen');
  // (the same dice for every view, or no two fights are the same)
  let dice = DICE.seed; const was = Math.random, roll = () => (dice = (Math.imul(dice, 1664525) + 1013904223) >>> 0) / 4294967296;
  Math.random = roll;
  const r = new RealPlay(id, 1), e = r.e as unknown as Cam, own = GameEngine.prototype as unknown as Record<string, (dt: number) => void>, a = e.currentStage.arena!;
  assert.ok(a, `${id} has no arena`);
  Object.assign(e, { viewCssW: w, viewCssH: h, introT: 99 }); e.applyZoom();
  r.stand(a.left + (a.right - a.left) * at, a.floor);
  const ys: number[] = [], xs: number[] = [], hs: number[] = [], fs: number[] = [];
  const go = (n: number) => { Math.random = roll; try { for (let k = 0; k < n; k++) { r.frame({}); own.updateCamera.call(e, 1 / 30); ys.push(e.camera.y); xs.push(e.camera.x); hs.push(e.camera.viewportHeight); fs.push((a.floor - e.camera.y) * e.zoom); } } finally { Math.random = was; } };
  go(s * 30);
  return { r, e, a, go, ys, xs, hs, floorAt: () => (a.floor - e.camera.y) * e.zoom, /** the floor over the last two seconds: in the middle, and at its lowest */ stood: () => { const q = fs.slice(-60).sort((c, d) => c - d); return { mid: q[30], low: q[59] }; } };
}

test('the floor of every boss fight stands clear over the drawn buttons, upright, on every size of phone, on both settings, wherever he stands', () => {
  for (const set of ['normal', 'easy'] as const) for (const id of BOSSES) for (const [w, h] of SIZES) for (const at of set === 'easy' ? [0.5] : [0.1, 0.9]) {
    setDifficulty(set);
    // (Kick as PadController.tsx puts it: 1.45 of a button from the foot, one tall, 10 px of edge)
    const b = Math.max(54, Math.min(80, 0.15 * h)), kick = h - 2.45 * b - 10, { mid: y, low } = view(id, w, h, true, at).stood();
    // (as the view's zoom changes it may dip a few px for a moment)
    assert.ok(low <= kick + 20, `${set} ${id} at ${w} x ${h}: down to ${low.toFixed(0)}, Kick from ${kick.toFixed(0)}`);
    assert.ok(y <= kick, `${set} ${id} at ${w} x ${h}: his feet at ${y.toFixed(0)}, Kick from ${kick.toFixed(0)}`);
    assert.ok(y >= h * 0.5, `${id} at ${w} x ${h}: the floor at ${y.toFixed(0)}, half the screen under it`);
  }
  setDifficulty('normal');
});

test('sideways the buttons change nothing; upright with none drawn the floor stands where the level\'s foot leaves it', () => {
  for (const id of BOSSES) {
    const a = view(id, 844, 390, true, 0.3, 4), b = view(id, 844, 390, false, 0.3, 4);
    assert.deepEqual(a.ys, b.ys, id); assert.deepEqual(a.xs, b.xs, id);
    const c = view(id, 390, 844, false); assert.ok(c.e.camera.y <= c.e.currentStage.config.levelHeight - c.e.camera.viewportHeight + 0.01, `${id}: past the level's foot`);
  }
});

// (over and above what the view's own zoom changes its height by)
test('the view never snaps: not as he comes into the arena, nor as he leaves it, nor as the buttons are put away in the middle of a fight', () => {
  for (const id of ['10-10']) {
    const v = view(id, 320, 568, true), { r, a } = v, from = v.ys.length - 1;
    const least = (say: string) => { for (let k = from + 1; k < v.ys.length; k++) assert.ok(Math.abs(v.ys[k] - v.ys[k - 1]) <= STEP + Math.abs(v.hs[k] - v.hs[k - 1]), `${id}, ${say}: ${(v.ys[k] - v.ys[k - 1]).toFixed(1)} px in one frame`); };
    setControlStyle('screen'); v.go(60); least('put away'); const low = v.floorAt();
    setControlStyle('pad'); v.go(60); least('drawn again'); assert.ok(v.floorAt() < low - 10, `${id}: ${v.floorAt().toFixed(0)}, ${low.toFixed(0)}`);
    r.p.x = a.left - 90; v.go(60); least('out of the arena');
  }
});

test('the sums are the buttons\' own (PadController.tsx)', () => {
  const src = readFileSync(new URL('../components/PadController.tsx', import.meta.url), 'utf8');
  assert.match(src, /clamp\(54px, 15vh, 80px\)/);
  assert.match(src, /label="Kick"[^\n]*size="1"[^\n]*calc\(var\(--b\) \* 1\.45\)/);
  for (const [, h] of SIZES) assert.ok(padClear(h) > 0.55 && padClear(h) < 0.76, `${h}: ${padClear(h)}`);
});
