/**
 * THE GOLEM'S HAND, HELD TO ITS WORD (copyHand.ts; SCOUT-W7's w7-10-minute.txt, "CHECK, by machine"; ENG-W7DIG): the real engine, real physics, a thumb that tries anything.
 *   npx tsx tools/inspect/golemPlays.ts [plays, a setting] [first seed]
 * Its own book of where he was is kept here, frame by frame, from the player alone; the hand's landings are held against it, not against the hand's own log.
 */
import '../../src/game/headlessDom.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { GOLEM_ROW, GOLEM_TOY, golemToyLayout } from '../../src/game/direct/golemHarness.ts';
import type { CopyHandPiece } from '../../src/game/pieces/copyHandPiece.ts';
import { COPY, type CopyEvent, type CopyHim } from '../../src/game/copyHand.ts';
import type { Pad } from '../../src/game/realPlay.ts';

const DT = 1 / 30;
export interface GolemPlay { red: string[]; hops: number; punches: number; back: number; oofs: number; climbs: number; /** frames it scratched the giant's belly */ itch: number; /** the longest it was over him with nothing to do there (s) */ brush: number; left: number }
const dice = (seed: number) => { let s = (seed * 2654435761) >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/** one play of `secs`, then the walk to both walls. `loop`: the frames come from the page's own loop, slow and uneven, with a pause of some seconds in the middle */
export function golemPlay(seed: number, setting: 'normal' | 'easy', secs = 24, loop = false): GolemPlay {
  const r = chairToy(GOLEM_TOY, golemToyLayout, setting), p = r.p, R = GOLEM_ROW, H = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'copyHand') as CopyHandPiece, it = H.it, d = dice(seed), breath = setting === 'easy' ? 2.5 : 2;
  const out: GolemPlay = { red: [], hops: 0, punches: 0, back: 0, oofs: 0, climbs: 0, itch: 0, brush: 0, left: 0 }, red = (s: string) => { if (out.red.length < 6) out.red.push(`${setting} ${seed} at ${(n * DT).toFixed(2)}: ${s}`); };
  const book: Array<{ x: number; y: number; f: number }> = [], deeds: Array<{ k: string; n: number; x: number; y: number; f: number }> = [], came: Array<CopyEvent & { what: 'landed' }> = [];
  let n = 0, swings = 0, top: number | null = null, rose = false, mine = true, rolled = 0, brush = 0, was: CopyHim | null = null, reach = [9e9, -9e9];
  // (what the hand is told each step is seen here too, and what it says it did)
  const step = it.step.bind(it);
  it.step = (dt, him) => {
    n++;
    book[n] = { x: him.x, y: him.y, f: him.facing };
    const free = rolled <= 1e-9;
    if (was) {
      const flies = !him.grounded && !him.climbing;
      if (flies && top === null) { top = was.y; rose = false; mine = free; }
      if (top !== null) { top = Math.min(top, him.y); rose ||= flies && him.vy < 0; if (!flies) { if (him.grounded && mine && (rose || him.y - top >= COPY.drop)) deeds.push({ k: 'hop', n, x: him.x, y: him.y, f: him.facing }); top = null; } }
      for (; swings < him.swings; swings++) if (free) deeds.push({ k: 'punch', n, x: him.x, y: him.y, f: him.facing });
    } else swings = him.swings;
    was = { ...him };
    if (him.climbing) out.climbs++;
    rolled = Math.max(0, rolled - dt);
    const ev = step(dt, him);
    const last = ev.filter((q) => q.what === 'landed').at(-1);
    for (const e of ev) if (e.what === 'landed') {
      came.push(e);
      const q = deeds[came.length - 1];
      if (!q) { red(`the hand did a thing nobody had done (${e.k})`); continue; }
      // it lands only where he was one breath ago, to the frame, and does what he did there, the same way round, in the order he did it
      if (q.k !== e.k) red(`he did a ${q.k}, the hand a ${e.k}`);
      if (Math.abs((n - q.n) * dt - breath) > dt + 1e-6) red(`it came ${((n - q.n) * dt).toFixed(3)} s after`);
      const b = book[q.n], x = e.k === 'punch' ? b.x + b.f * COPY.fist : b.x;
      if (Math.hypot(e.x - x, e.y - b.y) > 0.01 || e.f !== b.f) red(`it landed at ${e.x.toFixed(0)}, ${e.y.toFixed(0)}; he had been at ${x.toFixed(0)}, ${b.y.toFixed(0)}`);
      if (e === last && Math.hypot(it.hand.x - e.x, it.hand.y - it.hand.up - e.y) > 0.01) red('the hand is not where it landed');
      if (e.hit) { rolled = COPY.roll; out.oofs++; }
    }
    // it never comes at him: but for a landing it keeps off him, or goes over his head
    const h = it.hand, q = it.todo[0], goes = q && q.at - it.t < COPY.goes, stays = it.t - it.landedAt < 0.34;
    if (h.act === 'scratch') { out.itch++; if (it.todo.length) red('it scratches while something is due'); }
    // (scratching it lies on the giant's belly, behind him: he may walk past before it)
    const over = it.awake > 0 && h.act !== 'scratch' && !goes && !stays && h.y - h.up > him.y - 80 && h.y - h.up < him.y + 60 && Math.abs(h.x - him.x) < 40;
    brush = over ? brush + dt : 0;
    out.brush = Math.max(out.brush, brush);
    return ev;
  };
  // (the page's own loop: slow and uneven frames, and nothing drawn)
  const e = r.e as unknown as { loop(now: number): void; render(): void; isRunning: boolean; lastRenderTime: number; pause(): void; resume(): void };
  // (and there the thumb goes through the game's own InputEngine, as on the phone)
  if (loop) r.useRealInput(undefined, true);
  let now = 1000, first = true;
  const frame = (pad: Pad) => {
    if (loop) {
      const s = r as unknown as { e: { update(dt: number): void } }, own = Object.prototype.hasOwnProperty.call(s.e, 'update');
      if (own) throw new Error('someone else holds update')
      // (RealPlay sets the thumb and calls update once: here the loop calls it as often as is due)
      let set = false;
      const cry = console.error;
      console.error = (...q: unknown[]) => red(`the page cried out: ${q.map(String).join(' ').slice(0, 160)}`);
      s.e.update = () => { set = true; };
      r.frame(pad);
      delete (s.e as { update?: unknown }).update;
      if (!set) throw new Error('RealPlay did not come to its update');
      if (first) { first = false; e.isRunning = true; e.render = () => {}; e.lastRenderTime = now; }
      now += d() < 0.15 ? 60 + d() * 90 : 16 + d() * 24;
      e.loop(now);
      console.error = cry;
    } else r.frame(pad);
    // he is never off the floor, never through a wall
    if (p.y > R.floor + 1) red(`he is under the floor (${p.y.toFixed(0)})`);
    if (p.x < R.x0 || p.x > R.x1) red(`he is in the wall (${p.x.toFixed(0)})`);
  };
  let pad: Pad = {}, till = 0;
  const frames = Math.round(secs / DT);
  for (let i = 0; i < frames; i++) {
    let press = false, punch = false;
    if (i >= till) {
      const q = d();
      till = i + 2 + Math.floor(d() * 26);
      pad = q < 0.28 ? { left: true } : q < 0.6 ? { right: true } : q < 0.7 ? { up: true } : q < 0.74 ? { down: true } : {};
    }
    if (d() < 0.045) press = true;
    if (d() < 0.04) punch = true;
    if (loop && i === Math.floor(frames / 2)) {
      const t = it.t, x = it.hand.x;
      e.pause();
      for (let k = 0; k < 90; k++) { now += 33; e.loop(now); }
      if (it.t !== t || it.hand.x !== x) red('it went on in the pause');
      e.resume();
      e.lastRenderTime = now;
    }
    frame({ ...pad, ...(press ? { press: true, jump: true } : {}), ...(punch ? { punch: true } : {}) });
  }
  // he does no more, and everything comes back; then he walks from wall to wall, past the hand
  for (let i = 0; i < 40 + breath / DT + 12; i++) frame({});
  out.left = deeds.length - came.length;
  if (out.left) red(`${out.left} of ${deeds.length} never came back`);
  for (const go of ['left', 'right', 'left'] as const) { for (let i = 0; i < 150; i++) { frame({ [go]: true }); reach = [Math.min(reach[0], p.x), Math.max(reach[1], p.x)]; } if (go === 'left' ? p.x > R.x0 + 40 : p.x < R.x1 - 40) red(`he cannot get to the ${go}-hand wall (${p.x.toFixed(0)}), the hand at ${it.hand.x.toFixed(0)}`); }
  out.hops = deeds.filter((q) => q.k === 'hop').length; out.punches = deeds.length - out.hops; out.back = came.length;
  return out;
}

if (process.argv[1]?.endsWith('golemPlays.ts')) {
  const plays = Number(process.argv[2] ?? 100), from = Number(process.argv[3] ?? 1), sum = { plays: 0, hops: 0, punches: 0, back: 0, oofs: 0, climbs: 0, itch: 0, red: 0 };
  let brush = 0;
  for (const s of ['normal', 'easy'] as const) for (let k = 0; k < plays; k++) {
    const q = golemPlay(from + k, s, 24, k % 2 === 1);
    sum.plays++; sum.hops += q.hops; sum.punches += q.punches; sum.back += q.back; sum.oofs += q.oofs; sum.climbs += q.climbs > 0 ? 1 : 0; sum.itch += q.itch > 0 ? 1 : 0; sum.red += q.red.length ? 1 : 0; brush = Math.max(brush, q.brush);
    if (q.red.length && sum.red < 8) console.log(q.red.join('\n'));
  }
  console.log(JSON.stringify({ ...sum, brush: Number(brush.toFixed(2)) }));
  process.exit(sum.red ? 1 : 0);
}
