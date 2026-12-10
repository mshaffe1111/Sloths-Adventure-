/**
 * THE JOIN (ENG-36Z; 3-6's pieces on one line): ENG-36F's search ferns read ENG-36L's light query (PieceHost.lightAt, the veil as last
 * drawn) at the one threshold FERN.litAt (fernPiece.ts, where its value is argued). On the REAL engine, on the fern toy (3-88) laid with
 * Dot's lamp (direct/fernHarness.ts lampFrom), both settings, both ways up, the camera following him as in the game:
 *   - the right fern GLINTS from the step that first reads its heart at FERN.litAt in her light, and not one step before (a step reads
 *     the veil drawn the frame before: the one-frame lag both lanes named, hidden by the glint's 0.3 s fade);
 *   - the same fern, her light gone off it (he walks away), stops glinting;
 *   - a wrong fern's dew flashes as her light comes over it (the decoy still reads), and a wrong fern never glints;
 *   - in her stretch, on his floor, his own small glow never shows a fern her light does not.
 * Headless nothing draws the veil, so the query reads everything lit (ENG-36L's contract): each frame here fills the veil with the
 * engine's own fillVeil, the code render runs before it draws the dark. Planted: a threshold of 2 (nothing is ever lit) fails it.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { GameEngine } from './engine.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { FERNS, FERN_TOY, fernToyLayout } from './direct/fernHarness.ts';
import { FERN, MUSHROOM, type SearchFern } from './fernPiece.ts';
import { lightAt, type VeilLight } from './lightField.ts';
import type { Setting } from './direct/lay.ts';

type Run = { glint: number; dewAt: number };
type Eng = {
  fillVeil(): boolean;
  lightAt(x: number, y: number): number;
  fernRuns: Run[];
  currentStage: { searchFerns: SearchFern[]; zones: Array<{ kind: string; lights?: Array<{ x: number; id?: number }> }> };
  canvas: { getBoundingClientRect: () => object };
  resizeCanvas(): void;
  updateCamera: unknown;
  glowWake: Map<number, number>;
  gameTime: number;
  veil: { lights: VeilLight[]; cx0: number; cy0: number; strength: number; t: number; hero: VeilLight };
};

const Y = FERNS.y;
const heartY = Y - FERN.mid;
/** frames for the glint to come up or go down (its fade, and a frame) */
const FADE = Math.ceil(FERN.glintFade * 30) + 1;

/** one walk through the hall and back; every way the join failed, in words (empty: it held) */
function walkJoin(setting: Setting, upright: boolean): string[] {
  const bad: string[] = [];
  const id = FERN_TOY;
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: fernToyLayout('normal'), easy: fernToyLayout('easy') }] };
  setDifficulty(setting);
  try {
    withFixtureConfig(threadFixtureLevel(id), () => {
      const sim = new RealPlay(id, 1);
      const e = sim.e as unknown as Eng;
      // (the phone's way up, and the game's own camera: the veil holds the lights in and near the view, as on the phone)
      e.canvas.getBoundingClientRect = () => (upright ? { width: 390, height: 844, left: 0, top: 0 } : { width: 844, height: 390, left: 0, top: 0 });
      e.resizeCanvas();
      e.updateCamera = (GameEngine.prototype as unknown as { updateCamera: unknown }).updateCamera;
      const ferns = e.currentStage.searchFerns;
      const at = (x: number) => ferns.findIndex((f) => f.x === x);
      const door = at(FERNS.door), wrong = at(FERNS.wrong), rude = at(FERNS.rude);
      const step = (pad: { left?: boolean; right?: boolean }) => {
        sim.frame(pad);
        e.fillVeil();
      };
      const heart = (x: number) => e.lightAt(x, heartY);
      const mid = () => sim.p.x + sim.p.width / 2;
      const tag = `${setting} ${upright ? 'upright' : 'sideways'}`;
      // the cave mouth, before her light: the dark settles, him facing back (no stop of his wakes the hall's glowworms)
      sim.stand(200, Y);
      step({ left: true });
      for (let i = 0; i < 60; i++) step({});
      const hall = new Set<number>();
      for (const z of e.currentStage.zones) if (z.kind === 'dark') for (const l of z.lights ?? []) if (([FERNS.wrong, FERNS.rude, FERNS.door] as number[]).includes(l.x) && l.id !== undefined) hall.add(l.id);
      if ([...hall].some((g) => e.glowWake.has(g))) bad.push(`${tag}: a hall glowworm woke at the cave mouth (the walk would not test her light)`);
      if (heart(FERNS.door) >= FERN.litAt) bad.push(`${tag}: the door fern reads lit (${heart(FERNS.door).toFixed(2)}) with no light on it`);
      // walk in: her light comes over the wrong fern, then the right one
      let firstLit = -1, darkRun = 0, wrongLitAt = -1, frame = 0;
      const wasDew = e.fernRuns[wrong].dewAt;
      let ownOnly = '';
      for (; frame < 600 && mid() < FERNS.door - 30; frame++) {
        // (what this frame's step reads: the veil filled last frame)
        const L = heart(FERNS.door), Lw = heart(FERNS.wrong);
        const before = e.fernRuns[door].glint;
        step({ right: true });
        const g = e.fernRuns[door].glint;
        if (L < FERN.litAt) darkRun++;
        if (firstLit < 0 && L >= FERN.litAt) {
          firstLit = frame;
          if (before !== 0) bad.push(`${tag}: the door fern glinted (${before.toFixed(2)}) before its heart reached ${FERN.litAt}`);
          if (!(g > 0)) bad.push(`${tag}: the door fern's heart read ${L.toFixed(2)} (lit) and its glint did not start`);
        }
        if (firstLit < 0 && g !== 0) bad.push(`${tag}: the door fern glints (${g.toFixed(2)}) out of her light (heart ${L.toFixed(2)}, him ${(FERNS.door - mid()).toFixed(0)} px before it)`);
        if (firstLit >= 0 && frame - firstLit >= FADE && L >= FERN.litAt && g < 1) bad.push(`${tag}: the door fern in her light (heart ${L.toFixed(2)}) glints only ${g.toFixed(2)}`);
        if (wrongLitAt < 0 && Lw >= FERN.litAt) {
          wrongLitAt = frame;
          if (!(e.fernRuns[wrong].dewAt > wasDew && Math.abs(e.fernRuns[wrong].dewAt - e.gameTime) < 1e-9)) bad.push(`${tag}: her light came over the wrong fern and its dew did not flash that step`);
        }
        for (const i of [wrong, rude]) if (e.fernRuns[i].glint !== 0) bad.push(`${tag}: the fern at ${ferns[i].x} holds nothing and glints`);
        // his own glow alone against her lamp alone, at each hall fern's heart (the veil's own lights, strength and clock)
        const v = e.veil;
        const lamp = v.lights.filter((l) => l.edge === 'lamp');
        for (const f of [FERNS.wrong, FERNS.rude, FERNS.door]) {
          const own = lightAt(f - v.cx0, heartY - v.cy0, [], v.strength, v.t, undefined, v.hero);
          const hers = lightAt(f - v.cx0, heartY - v.cy0, lamp, v.strength, v.t);
          if (lamp.length && own >= FERN.litAt && hers < FERN.litAt && !ownOnly) ownOnly = `${tag}: his own glow shows the fern at ${f} (${own.toFixed(2)}) where her light does not (${hers.toFixed(2)})`;
        }
      }
      if (ownOnly) bad.push(ownOnly);
      if (firstLit < 0) bad.push(`${tag}: her light never reached the door fern (him at ${mid().toFixed(0)})`);
      if (darkRun < 15) bad.push(`${tag}: the door fern was dark for only ${darkRun} frames of the walk (no stretch out of her light to judge)`);
      if (wrongLitAt < 0) bad.push(`${tag}: her light never came over the wrong fern`);
      if (e.fernRuns[door].glint < 1) bad.push(`${tag}: beside the door fern in her light, its glint is ${e.fernRuns[door].glint.toFixed(2)}`);
      // walk away, facing away: her light leaves the same fern, and its glint goes
      let leftAt = -1;
      for (let i = 0; i < 600 && mid() > FERNS.door - 700; i++) {
        const L = heart(FERNS.door);
        step({ left: true });
        const g = e.fernRuns[door].glint;
        if (leftAt < 0 && L < FERN.litAt) leftAt = i;
        if (leftAt >= 0 && i - leftAt >= FADE && L < FERN.litAt && g !== 0) bad.push(`${tag}: her light is off the door fern (heart ${L.toFixed(2)}) and it still glints ${g.toFixed(2)}`);
      }
      if (leftAt < 0) bad.push(`${tag}: walking away, her light never left the door fern`);
      if (heart(FERNS.door) >= FERN.litAt || e.fernRuns[door].glint !== 0) bad.push(`${tag}: 700 px away, the door fern reads ${heart(FERNS.door).toFixed(2)} and glints ${e.fernRuns[door].glint.toFixed(2)}`);
    });
  } finally {
    delete DIRECT_LEVELS[id];
    setDifficulty('normal');
  }
  return bad;
}

test('THE JOIN: the right fern glints from the frame her light brings it to FERN.litAt and not before, stops when her light leaves it; the wrong fern\'s dew flashes as her light comes; both settings, both ways up', () => {
  for (const s of ['normal', 'easy'] as const) for (const up of [true, false]) assert.deepEqual(walkJoin(s, up), []);
});

test('planted: a threshold of 2 (no light is ever enough) and the join fails: the fern in her light never glints', () => {
  const was = FERN.litAt;
  (FERN as { litAt: number }).litAt = 2;
  try {
    const bad = walkJoin('normal', true);
    assert.ok(bad.some((b) => /never reached the door fern|glints only|glint is 0/.test(b)), bad.join(' | ') || '(it passed)');
  } finally {
    (FERN as { litAt: number }).litAt = was;
  }
});

/**
 * ENG-36G: the glowing mushrooms read LIT in the dark on their own light, on the real engine's veil (fillVeil, lightAt), both ways up:
 * him at the cave mouth before Dot's lamp, the veil's lights without her lamp and his own glow; and the same points with no mushrooms
 * laid read dark (so it is their light that shows them). `layout` lets the planted run swap the toy's rows.
 */
function trailLight(upright: boolean, withTrail: boolean): number[] {
  const id = FERN_TOY;
  const L = (s: Setting) => {
    const l = fernToyLayout(s);
    if (!withTrail) delete l.beats[0].dark![0].mushrooms;
    return l;
  };
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: L('normal'), easy: L('easy') }] };
  setDifficulty('normal');
  try {
    return withFixtureConfig(threadFixtureLevel(id), () => {
      const sim = new RealPlay(id, 1);
      const e = sim.e as unknown as Eng;
      e.canvas.getBoundingClientRect = () => (upright ? { width: 390, height: 844, left: 0, top: 0 } : { width: 844, height: 390, left: 0, top: 0 });
      e.resizeCanvas();
      e.updateCamera = (GameEngine.prototype as unknown as { updateCamera: unknown }).updateCamera;
      // (facing back, as the join's walk: no stop of his wakes the hall's glowworms, so only the trail lights it)
      sim.stand(220, Y);
      sim.frame({ left: true });
      for (let i = 0; i < 60; i++) { sim.frame({}); e.fillVeil(); }
      const v = e.veil;
      const own = v.lights.filter((l) => l.edge !== 'lamp');
      return FERNS.mushrooms.map((x) => lightAt(x - v.cx0, Y - MUSHROOM.h / 2 - v.cy0, own, v.strength, v.t));
    });
  } finally {
    delete DIRECT_LEVELS[id];
  }
}

test('ENG-36G the mushroom trail reads lit in the dark by its own light (the veil as drawn, no lamp, not his glow); laid without it, the same places are dark', () => {
  for (const up of [true, false]) {
    const lit = trailLight(up, true), dark = trailLight(up, false);
    lit.forEach((l, i) => assert.ok(l >= FERN.litAt, `${up ? 'upright' : 'sideways'}: the mushroom at x ${FERNS.mushrooms[i]} reads ${l.toFixed(2)} (under ${FERN.litAt})`));
    dark.forEach((l, i) => assert.ok(l < 0.3, `${up ? 'upright' : 'sideways'}: with no mushroom, x ${FERNS.mushrooms[i]} reads ${l.toFixed(2)} (not dark)`));
  }
});
