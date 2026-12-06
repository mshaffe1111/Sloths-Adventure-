/**
 * TAPE-31, the headless half of tapeplay.mjs: for a listed stage, a setting and a layout number (?layout=N, as the built page reads it),
 * find the way to the exit with the finish probe (tools/engine/finishProbe.ts) on the roll Play builds for that layout, then play that way
 * straight through from the start with the thumbs only, through the game's OWN InputEngine (RealPlay.useRealInput: the touch layer's
 * triggerTouchMove / triggerTouchUp / releaseTouchUp / triggerTouchClimb, the calls TouchController.tsx makes for a thumb), and write:
 *   - the tape: one Pad per frame from the frame he is put at the spawn;
 *   - the track: his x, y every TRACK_EVERY frames (and the last frame), what the page run is held to.
 *
 *   npx tsx tools/testlink/tapeTrack.ts <stage> <normal|easy> <layout N> <out.json>
 *
 * Tools only: the game is not changed. The tape and the track come from the SAME run (the tape is replayed on a fresh engine and must
 * reach the door: the replay's track is the one written).
 */
import '../../src/game/headlessDom.ts';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
import { RealPlay, levelConfig, type Pad } from '../../src/game/realPlay.ts';
import { finishProbe } from '../engine/finishProbe.ts';
import { playSeedFor, provenPlan } from '../../src/game/gen2/seedList.ts';
import { DIFFICULTY_KEY, difficulty as settingNow, setDifficulty } from '../../src/game/difficulty.ts';

type Setting = 'normal' | 'easy';
export const TRACK_EVERY = 30;
/** the stage clock (s) the tape starts at, headless and on the page alike: World 3's spore clouds puff on that clock (zones.ts
 *  zoneEffect), so a tape started at another time meets a cloud at another strength (the first page run: 2.3 px at frames 1020-1200) */
export const START_T = 2;

/** the layout variant the built page plays for ?layout=N (stageGenerator.ts rollLayoutVariant: |N| + 1) */
export const variantForLayout = (n: number): number => Math.abs(n | 0) + 1;

/** one track point: the frame (from the tape's first frame), his x, y (rounded to 0.1 px) */
export interface TrackPt { f: number; x: number; y: number }
/** the pad as five letters a frame (L R U D J, P a new press), for a small tape file: '' is no thumbs */
export const packPad = (p: Pad): string => `${p.left ? 'L' : ''}${p.right ? 'R' : ''}${p.up ? 'U' : ''}${p.down ? 'D' : ''}${p.jump ? 'J' : ''}${p.press ? 'P' : ''}`;
export const unpackPad = (s: string): Pad => {
  const p: Pad = {};
  if (s.includes('L')) p.left = true;
  if (s.includes('R')) p.right = true;
  if (s.includes('U')) p.up = true;
  if (s.includes('D')) p.down = true;
  if (s.includes('J')) p.jump = true;
  if (s.includes('P')) p.press = true;
  return p;
};
/** the track point a run is at, every `every` frames and the last one */
export const tracked = (f: number, last: boolean, every = TRACK_EVERY): boolean => f % every === 0 || last;
/** the drift between two track points (px, the larger of the two axes) */
export const drift = (a: TrackPt, b: TrackPt): number => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
const r1 = (v: number) => Math.round(v * 10) / 10;

export interface Tape {
  stage: string; setting: Setting; layout: number; variant: number; seed: number;
  /** whose search found the way: the probe's own ('probe') or one run through the real input */
  searched: string;
  spawn: { x: number; y: number };
  /** the way, as the probe found it (move names) */
  way: string[];
  /** the stage clock the tape starts at */
  startT: number;
  frames: number; reached: boolean; seconds: number;
  tape: string[];
  track: TrackPt[];
}

/** play `pads` on a fresh real engine (the game's own input), from the spawn: the track, and whether the door was reached */
function replay(stage: string, variant: number, pads: Pad[]) {
  const rp = new RealPlay(stage, variant);
  rp.useRealInput();
  const e = rp.e as Record<string, any>;
  const st = rp.stage as unknown as { spawnX: number; spawnY: number };
  rp.t = START_T;
  rp.stand(st.spawnX, st.spawnY);
  const track: TrackPt[] = [];
  let f = 0;
  for (; f < pads.length; f++) {
    if (tracked(f, false)) track.push({ f, x: r1(rp.p.x), y: r1(rp.p.y) });
    rp.frame(pads[f]);
    if (e.exitTotemReached) { f++; break; }
  }
  track.push({ f, x: r1(rp.p.x), y: r1(rp.p.y) });
  return { track, reached: !!e.exitTotemReached, frames: f, spawn: { x: st.spawnX, y: st.spawnY } };
}

export function makeTape(stage: string, setting: Setting, layout: number): Tape {
  const variant = variantForLayout(layout);
  const seed = playSeedFor(stage, variant);
  const plan = provenPlan(stage, seed);
  if (!plan) throw new Error(`${stage}: seed ${seed} (layout ${layout}) has no proven plan`);
  const cfg = levelConfig(stage);
  const store = (globalThis as { localStorage?: Storage }).localStorage;
  const prev = settingNow();
  setDifficulty(setting);
  try {
    // (the way: the probe's search, the climb down allowed, a move of a down tower: finishProbe.ts THE VERDICT)
    // (followed with the thumbs only, through the game's own input; the tape is every frame's thumbs. A way the probe's FakeInput found
    // that the real input does not play to the door is searched again with the real input: `searched` says which)
    let found = finishProbe(cfg, plan, setting, { climbDown: true, startT: START_T });
    let pads: Pad[] = [];
    let fol = found.finished ? finishProbe(cfg, plan, setting, { climbDown: true, follow: found.way, tape: pads, realInput: true, startT: START_T }) : found;
    let searched = 'probe';
    if (!fol.finished) {
      found = finishProbe(cfg, plan, setting, { climbDown: true, realInput: true, startT: START_T });
      pads = [];
      fol = found.finished ? finishProbe(cfg, plan, setting, { climbDown: true, follow: found.way, tape: pads, realInput: true, startT: START_T }) : found;
      searched = 'real input';
    }
    if (!fol.finished) throw new Error(`${stage} ${setting} layout ${layout} (seed ${seed}): no way to the exit played through (${found.finished ? 'found, not followed' : 'none found'})`);
    // (the same tape on a fresh engine through the game's own InputEngine: what the page plays)
    const r = replay(stage, variant, pads);
    return {
      stage, setting, layout, variant, seed, searched, spawn: r.spawn, way: found.way.map((w) => w.move),
      startT: START_T, frames: r.frames, reached: r.reached && fol.finished, seconds: r1(r.frames / 30), tape: pads.slice(0, r.frames).map(packPad), track: r.track,
    };
  } finally {
    setDifficulty(prev);
    store?.setItem(DIFFICULTY_KEY, prev);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [stage, setting, n, out] = process.argv.slice(2);
  const t = makeTape(stage, setting as Setting, Number(n));
  fs.writeFileSync(out, JSON.stringify(t));
  console.log(`${stage} ${setting} layout ${n} (seed ${t.seed}): ${t.way.length} moves, ${t.frames} frames (${t.seconds} s), door ${t.reached ? 'REACHED' : 'NOT reached'} headless`);
  process.exit(t.reached ? 0 : 1);
}
