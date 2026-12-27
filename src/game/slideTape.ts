/**
 * THE SLIDE'S TAPE (7-4, ENG-W5D 12-23): one player through a whole stage with Matt's slide in it, on the real engine, every step written down: where he is, his hearts and
 * score, and the slide's own numbers. For the tests alone: w7SlideRow.test.ts holds the slide to the frame it had in its own stage, before it was a row.
 */
import { createHash } from 'node:crypto';
import { KINDS, SLIDE, type SlideSim } from './w7Slide.ts';
import type { RealPlay } from './realPlay.ts';

export type SlideHand = 'sure' | 'idle' | 'steers';
interface Run { phase: string; sim: SlideSim; say: { text: string; t: number } | null }
export interface SlideTape { /** the slide's own steps, and the whole run's */ slide: string[]; all: string[]; /** the flags he passed: when, and how far down */ flags: Array<{ t: number; z: number }>; /** seconds on the slide */ secs: number; out: { x: number; y: number; vx: number; vy: number; hp: number } }

const n = (v: number) => Math.round(v * 1e6) / 1e6;
export const digest = (rows: readonly string[]): string => createHash('sha1').update(rows.join('\n')).digest('hex').slice(0, 16);

export function slideTape(sim: RealPlay, hand: SlideHand): SlideTape {
  const run = (sim.e as unknown as { slideRun: Run }).slideRun, s = run.sim, c = s.c, out: SlideTape = { slide: [], all: [], flags: [], secs: 0, out: { x: 0, y: 0, vx: 0, vy: 0, hp: 0 } };
  let after = -1, hearts = 0;
  for (let f = 0; f < 30 * 240 && after < 60; f++) {
    const pad: { left?: boolean; right?: boolean; press?: boolean; jump?: boolean; down?: boolean } = {};
    if (run.phase === 'slide') {
      const ahead = s.sorted.filter((o) => o.z + o.len > s.z && o.z < s.z + c.speed * 1.3), block = ahead.find((o) => o.kind === 'head' || o.kind === 'column');
      let want = Math.round(s.x / SLIDE.lane) + 1;
      if (block?.lanes.includes(want)) want = [0, 1, 2].filter((l) => !block.lanes.includes(l)).sort((a, b) => Math.abs(a - want) - Math.abs(b - want))[0];
      const tx = (want - 1) * SLIDE.lane;
      if (hand !== 'idle') { pad.left = tx < s.x - 0.1; pad.right = tx > s.x + 0.1; }
      if (hand === 'sure') for (const o of ahead) {
        const dz = o.z - s.z;
        if ((KINDS[o.kind].beat === 'jump' || (o.kind === 'column' && o.lanes.includes(want))) && dz > 0 && dz < c.speed * 0.2) pad.press = true;
        if (o.kind === 'beam' && dz < c.speed * 0.35) pad.down = true;
      }
    } else if (run.phase === 'hall') {
      // (the hall: right, and a hop every second and a bit takes him over its blocks)
      pad.right = true; pad.press = f % 36 === 0; pad.jump = f % 36 < 12;
    }
    const was = run.phase, hp = sim.p.hp;
    sim.frame(pad);
    // (a heart lost is written down and given back, so that whoever does nothing at all is taken the whole way too)
    if (sim.p.hp < hp) { hearts++; sim.p.hp = hp; }
    const p = sim.p, row = [run.phase, n(p.x), n(p.y), n(p.vx), n(p.vy), hearts, (sim.e as unknown as { runScore: number }).runScore, run.say && run.say.t > 0 ? `${run.say.text} ${n(run.say.t)}` : ''].join(' ');
    out.all.push(row);
    if (was === 'slide') {
      out.secs += 1 / 30;
      for (const e of s.events) if (e.k === 'flag') out.flags.push({ t: n(s.clock), z: e.z });
      out.slide.push([n(s.z), n(s.x), n(s.y), n(s.vy), n(s.lean), n(s.duckT), n(s.safeT), n(s.outT), s.hits, s.stumbles, s.petalsGot.size, hearts, s.events.filter((e) => e.k !== 'flag').map((e) => JSON.stringify(e)).join('')].join(' '));
      if (run.phase === 'out') out.out = { x: n(p.x), y: n(p.y), vx: n(p.vx), vy: n(p.vy), hp: p.hp };
    }
    if (run.phase === 'out') after++;
  }
  return out;
}
