/**
 * A LATE THUMB ON 7-4's SLIDE (DIRECT-58; the lead, 12-23): npx tsx tools/difficulty/slide74Thumb.ts [plays]
 * Plays the slide itself (w7Slide.ts SlideSim), the whole course and the level's own half of it (direct/level74.ts CUTS_74), both settings, five hearts, a life lost goes back to its last flag.
 * HOW HE PLAYS: he aims each jump and duck at the middle of the window there is (tools/art/slide74/jumps.ts, which finds it on the slide itself) and presses `mu` s late, `sd` s either way; he
 * steers round a statue or a crate pile half a second after he can read it, and as late again. The first two thumbs are jumps.ts's own (the house's, and 70 ms of misjudging); the late one is
 * a GUESS: 150 ms behind his own eye, every time. None of them ever does the wrong thing, nor learns.
 */
import { pathToFileURL } from 'node:url';
import { buildCourse, cutCourse, KINDS, SLIDE, SlideSim, type SlideCourse } from '../../src/game/w7Slide.ts';
import { measure, THUMB } from '../art/slide74/jumps.ts';
import { CUTS_74 } from '../../src/game/direct/level74.ts';

export const THUMBS = { grown: { mu: THUMB.normal.mu, sd: THUMB.normal.sd }, child: { mu: THUMB.easy.mu, sd: THUMB.easy.sd }, late: { mu: 0.15, sd: 0.1 } } as const;
export interface Slid { hearts: number; lives: number; stumbles: number; s: number; by: Record<string, number>; done: boolean }
export function slides(c: SlideCourse, who: keyof typeof THUMBS, seed: number, rows = measure(c)): Slid {
  let z = seed * 7919; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647, gauss = () => Math.sqrt(-2 * Math.log(rnd() || 1e-9)) * Math.cos(2 * Math.PI * rnd()), T = THUMBS[who], v = c.speed, s = new SlideSim(c);
  const obs = [...c.obstacles].sort((a, b) => a.z - b.z), readable = (SLIDE.far - SLIDE.fade - 4.2) / v, q: Slid = { hearts: 0, lives: 0, stumbles: 0, s: 0, by: {}, done: false };
  const plan = () => obs.map((o, i) => { const r = rows.find((k) => k.i === i), late = T.mu + T.sd * gauss(), steer = KINDS[o.kind].beat === 'dodge' || o.kind === 'column'; const mid = r ? Math.min(r.early, r.late + r.left) / 2 + r.late / 2 : 0; return { o, steer, at: o.z - v * (steer ? readable - 0.5 : mid) + v * late, used: false }; });
  let todo = plan(), want = 1, duck = -1, hp = 5, n = 0;
  for (; n < 600 * 30 && !s.done; n++) {
    const inp = { left: false, right: false, jumpPressed: false, down: false };
    for (const k of todo) if (!k.used && s.z >= k.at) {
      k.used = true;
      if (k.steer) { if (k.o.lanes.includes(want)) want = [0, 1, 2].filter((l) => !k.o.lanes.includes(l)).sort((a, b) => Math.abs(a - want) - Math.abs(b - want))[0]; }
      else if (KINDS[k.o.kind].beat === 'duck') duck = n + 18; else inp.jumpPressed = true;
    }
    inp.down = n <= duck; const tx = (want - 1) * SLIDE.lane; inp.left = tx < s.x - 0.1; inp.right = tx > s.x + 0.1;
    s.step(1 / 30, inp);
    for (const e of s.events) if (e.k === 'fall' || (e.k === 'hit' && !e.taught)) { const what = e.k === 'fall' ? 'gap' : e.kind; q.hearts++; hp--; q.by[what] = (q.by[what] ?? 0) + 1; } else if (e.k === 'hit') q.stumbles++;
    if (hp <= 0) { q.lives++; hp = 5; s.respawn(); todo = plan(); for (const k of todo) if (k.o.z < s.z) k.used = true; want = Math.round(s.x / SLIDE.lane) + 1; }
  }
  return { ...q, s: n / 30, done: s.done };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const N = Number(process.argv[2] ?? 400);
  for (const easy of [false, true]) for (const short of [false, true]) {
    const all = buildCourse(1, easy), c = short ? cutCourse(all, CUTS_74[easy ? 'easy' : 'normal']) : all, rows = measure(c);
    for (const who of Object.keys(THUMBS) as Array<keyof typeof THUMBS>) {
      const R = Array.from({ length: N }, (_, i) => slides(c, who, i + 1, rows)), m = (f: (q: Slid) => number) => (R.reduce((a, q) => a + f(q), 0) / N).toFixed(2), by: Record<string, number> = {}; for (const q of R) for (const [k, n] of Object.entries(q.by)) by[k] = (by[k] ?? 0) + n;
      console.log(`${easy ? 'Easy  ' : 'Normal'} ${short ? 'half ' : 'whole'} ${who.padEnd(6)} hearts ${m((q) => q.hearts)}, a life in ${(R.filter((q) => q.lives).length / N * 100).toFixed(0)} of 100, no heart in ${(R.filter((q) => !q.hearts).length / N * 100).toFixed(0)}, ${m((q) => q.s)} s, out ${R.filter((q) => q.done).length} of ${N}; ${Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${(n / N).toFixed(2)}`).join(', ')}`);
    }
  }
}
