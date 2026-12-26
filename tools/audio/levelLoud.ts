/**
 * WHAT A LEVEL SOUNDS LIKE, whole (ENG-W6LIGHTS, 12-26; the lead: how loud are 8-8's music and sounds beside its neighbours'): each level is played by its own test hand (wayPace.ts paceOf) and every call the game makes on
 * its sound is written down with its time. levelLoud.mjs plays that through the game's real mixer and measures it where it leaves the game.
 *   npx tsx tools/audio/levelLoud.ts <out folder> <stage> [normal|easy] [seed 1]
 */
import '../../src/game/headlessDom.ts';
import fs from 'node:fs';
import { sound } from '../../src/game/audio.ts';
import { RealPlay } from '../../src/game/realPlay.ts';
import { generateAllLevels, WORLDS_DATA } from '../../src/game/worldsData.ts';
import { paceOf } from '../inspect/wayPace.ts';

const [out, stage, setting = 'normal', seed = '1'] = process.argv.slice(2), proto = Object.getPrototypeOf(sound) as Record<string, unknown>;
const ASK = new Set(['constructor', 'isMuted', 'locked', 'musicVolume', 'sfxVolume', 'report', 'debug', 'onInput', 'screen', 'unlock', 'toggleMute', 'setMusicVolume', 'setSfxVolume', 'appHidden', 'appDucked', 'warmVoices', 'warmQuiet', 'speak', 'playUiButton']);
let runs: Array<{ frames: number; calls: Array<[number, string, unknown[]]> }> = [], now: (typeof runs)[number] | null = null, of: RealPlay | null = null, deep = 0;
for (const k of Object.getOwnPropertyNames(proto)) {
  const was = Object.getOwnPropertyDescriptor(proto, k)?.value; if (ASK.has(k) || typeof was !== 'function') continue;
  // (only what the game itself asks for: a call from inside another is made again when that one is)
  proto[k] = function (this: unknown, ...a: unknown[]) { if (!deep) now?.calls.push([now.frames, k, a]); deep++; try { return was.apply(this, a); } finally { deep--; } };
}
const step = RealPlay.prototype.frame;
RealPlay.prototype.frame = function (this: RealPlay, pad) {
  // (the test player leaves out footsteps, landings and what the music is told, to be quick: here they are what is asked for)
  if (of !== this) { of = this; now = { frames: 0, calls: [] }; runs.push(now); delete (this.e as unknown as Record<string, unknown>).updateSound; }
  now!.frames++; return step.call(this, pad);
};
const q = paceOf(stage, setting as 'normal' | 'easy', Number(seed)), run = runs.sort((a, b) => b.frames - a.frames)[0], l = generateAllLevels().find((x) => x.id === stage)!, by: Record<string, number> = {};
for (const c of run.calls) by[c[1]] = (by[c[1]] ?? 0) + 1;
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(`${out}/${stage}.json`, JSON.stringify({ stage, world: l.worldIndex, mini: l.miniIndex, objective: l.objectiveType, air: WORLDS_DATA[l.worldIndex - 1].ambientType, setting, end: q.end, frames: run.frames, calls: run.calls }));
console.log(`${stage} ${setting}: ends ${q.end}, ${(run.frames / 30).toFixed(0)} s, ${run.calls.length} calls: ${Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', ')}`);
